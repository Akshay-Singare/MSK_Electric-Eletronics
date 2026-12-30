package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.DistributorDto;
import com.example.MSK_Electric_Electronics.dto.DistributorLedgerResponse;
import com.example.MSK_Electric_Electronics.dto.DistributorPaymentDto;
import com.example.MSK_Electric_Electronics.dto.DistributorPaymentRequest;
import com.example.MSK_Electric_Electronics.dto.DistributorRequest;
import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.dto.StockTransactionResponse;
import com.example.MSK_Electric_Electronics.entity.Distributor;
import com.example.MSK_Electric_Electronics.entity.DistributorPayment;
import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import com.example.MSK_Electric_Electronics.enums.StockTransactionType;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.exception.ResourceNotFoundException;
import com.example.MSK_Electric_Electronics.mapper.DistributorMapper;
import com.example.MSK_Electric_Electronics.mapper.ProductMapper;
import com.example.MSK_Electric_Electronics.repository.DistributorPaymentRepository;
import com.example.MSK_Electric_Electronics.repository.DistributorRepository;
import com.example.MSK_Electric_Electronics.repository.StockTransactionRepository;
import com.example.MSK_Electric_Electronics.util.PageUtils;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import com.example.MSK_Electric_Electronics.validator.DistributorValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DistributorService {

    private final DistributorRepository distributorRepository;
    private final DistributorPaymentRepository distributorPaymentRepository;
    private final StockTransactionRepository stockTransactionRepository;
    private final DistributorMapper distributorMapper;
    private final ProductMapper productMapper;
    private final DistributorValidator distributorValidator;

    @Transactional(readOnly = true)
    public List<DistributorDto> getAll(String query, boolean pendingOnly) {
        String normalized = StringUtils.trimToNull(query);
        List<Distributor> list = normalized == null
                ? distributorRepository.findByActiveTrueOrderByNameAsc()
                : distributorRepository.searchActive(normalized);

        return list.stream()
                .map(this::buildSummaryDto)
                .filter(dto -> !pendingOnly || dto.remainingBalance().compareTo(BigDecimal.ZERO) > 0)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DistributorDto> search(String query, int limit) {
        String normalized = StringUtils.trimToNull(query);
        if (normalized == null) {
            return List.of();
        }
        return distributorRepository.searchActiveLimited(normalized, PageUtils.limit(limit))
                .stream()
                .map(this::buildSummaryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<DistributorDto> getPaged(String query, boolean pendingOnly, int page, int size) {
        Page<Distributor> pageData = distributorRepository.searchActivePaged(
                StringUtils.trimToNull(query),
                pendingOnly,
                PageUtils.of(page, size)
        );
        return PageResponse.from(pageData, pageData.getContent().stream().map(this::buildSummaryDto).toList());
    }

    @Transactional(readOnly = true)
    public DistributorLedgerResponse getLedger(Long id) {
        Distributor distributor = findActiveDistributor(id);
        DistributorDto summary = buildSummaryDto(distributor);

        List<StockTransactionResponse> stockEntries = stockTransactionRepository
                .findByDistributorIdAndTypeOrderByTransactionDateDescIdDesc(id, StockTransactionType.PURCHASE_IN)
                .stream()
                .map(productMapper::toTransactionResponse)
                .toList();

        List<DistributorPaymentDto> payments = distributorPaymentRepository
                .findByDistributorIdOrderByPaidAtDescIdDesc(id)
                .stream()
                .map(distributorMapper::toPaymentDto)
                .toList();

        return new DistributorLedgerResponse(summary, stockEntries, payments);
    }

    @Transactional
    public DistributorDto create(DistributorRequest request) {
        distributorValidator.validateDistributor(request);
        Distributor distributor = Distributor.builder()
                .name(request.name().trim())
                .phone(StringUtils.trimToNull(request.phone()))
                .address(StringUtils.trimToNull(request.address()))
                .gstNumber(normalizeGst(request.gstNumber()))
                .notes(StringUtils.trimToNull(request.notes()))
                .active(true)
                .build();
        return buildSummaryDto(distributorRepository.save(distributor));
    }

    @Transactional
    public DistributorDto update(Long id, DistributorRequest request) {
        distributorValidator.validateDistributor(request);
        Distributor distributor = findActiveDistributor(id);
        distributor.setName(request.name().trim());
        distributor.setPhone(StringUtils.trimToNull(request.phone()));
        distributor.setAddress(StringUtils.trimToNull(request.address()));
        distributor.setGstNumber(normalizeGst(request.gstNumber()));
        distributor.setNotes(StringUtils.trimToNull(request.notes()));
        return buildSummaryDto(distributorRepository.save(distributor));
    }

    @Transactional
    public void delete(Long id) {
        Distributor distributor = findActiveDistributor(id);
        DistributorDto summary = buildSummaryDto(distributor);
        if (summary.remainingBalance().compareTo(BigDecimal.ZERO) > 0) {
            throw new BadRequestException(
                    "Cannot delete distributor with remaining balance of ₹" + summary.remainingBalance()
            );
        }
        distributor.setActive(false);
        distributorRepository.save(distributor);
    }

    @Transactional
    public DistributorPaymentDto recordPayment(Long id, DistributorPaymentRequest request) {
        distributorValidator.validatePayment(request);
        Distributor distributor = findActiveDistributor(id);
        PaymentMode mode = request.paymentMode() != null && request.paymentMode() != PaymentMode.CREDIT
                ? request.paymentMode()
                : PaymentMode.CASH;

        DistributorPayment payment = DistributorPayment.builder()
                .distributor(distributor)
                .amount(request.amount().setScale(2, RoundingMode.HALF_UP))
                .paymentMode(mode)
                .referenceNo(StringUtils.trimToNull(request.referenceNo()))
                .note(StringUtils.trimOrDefault(request.note(), "Payment to distributor"))
                .build();

        return distributorMapper.toPaymentDto(distributorPaymentRepository.save(payment));
    }

    public Distributor findActiveDistributor(Long id) {
        Distributor distributor = distributorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Distributor not found: " + id));
        if (Boolean.FALSE.equals(distributor.getActive())) {
            throw new ResourceNotFoundException("Distributor is inactive or deleted: " + id);
        }
        return distributor;
    }

    private String normalizeGst(String gstNumber) {
        String trimmed = StringUtils.trimToNull(gstNumber);
        return trimmed != null ? trimmed.toUpperCase() : null;
    }

    private DistributorDto buildSummaryDto(Distributor d) {
        long count = stockTransactionRepository.countByDistributorIdAndType(
                d.getId(), StockTransactionType.PURCHASE_IN
        );
        BigDecimal totalPurchased = stockTransactionRepository.sumTotalAmountByDistributorIdAndType(
                d.getId(), StockTransactionType.PURCHASE_IN
        );
        BigDecimal totalPaid = distributorPaymentRepository.sumAmountByDistributorId(d.getId());
        return distributorMapper.toDto(d, count, totalPurchased, totalPaid);
    }
}
