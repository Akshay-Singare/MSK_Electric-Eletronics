package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.dto.QuotationRequest;
import com.example.MSK_Electric_Electronics.dto.QuotationResponse;
import com.example.MSK_Electric_Electronics.entity.Product;
import com.example.MSK_Electric_Electronics.entity.Quotation;
import com.example.MSK_Electric_Electronics.entity.QuotationItem;
import com.example.MSK_Electric_Electronics.enums.QuotationStatus;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.exception.ResourceNotFoundException;
import com.example.MSK_Electric_Electronics.mapper.QuotationMapper;
import com.example.MSK_Electric_Electronics.repository.QuotationRepository;
import com.example.MSK_Electric_Electronics.util.PageUtils;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import com.example.MSK_Electric_Electronics.validator.QuotationValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class QuotationService {

    private static final DateTimeFormatter QTN_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final QuotationRepository quotationRepository;
    private final ProductService productService;
    private final QuotationMapper quotationMapper;
    private final QuotationValidator quotationValidator;

    @Transactional(readOnly = true)
    public List<QuotationResponse> getAll(String query) {
        String normalized = StringUtils.trimToNull(query);
        List<Quotation> list = normalized == null
                ? quotationRepository.findAllByOrderByQuotationDateDescIdDesc()
                : quotationRepository.search(normalized);
        return list.stream().map(quotationMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<QuotationResponse> getPaged(String query, int page, int size) {
        Page<Quotation> pageData = quotationRepository.searchPaged(
                StringUtils.trimToNull(query),
                PageUtils.of(page, size)
        );
        return PageResponse.from(pageData, pageData.getContent().stream().map(quotationMapper::toResponse).toList());
    }

    @Transactional(readOnly = true)
    public QuotationResponse getPublicByToken(String token) {
        String normalized = StringUtils.trimToNull(token);
        if (normalized == null) {
            throw new ResourceNotFoundException("Quotation link is invalid");
        }
        Quotation quotation = quotationRepository.findByShareToken(normalized)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found or link expired"));
        return quotationMapper.toPublicResponse(quotation);
    }

    @Transactional
    public QuotationResponse create(QuotationRequest request) {
        quotationValidator.validate(request);

        Quotation quotation = Quotation.builder()
                .quotationNumber(generateQuotationNumber())
                .customerName(request.customerName().trim())
                .customerMobile(StringUtils.normalizeDigits(request.customerMobile()))
                .customerAddress(StringUtils.trimToNull(request.customerAddress()))
                .notes(StringUtils.trimToNull(request.notes()))
                .status(QuotationStatus.OPEN)
                .build();

        applyItems(quotation, request.items());
        return quotationMapper.toResponse(quotationRepository.save(quotation));
    }

    @Transactional
    public QuotationResponse update(Long id, QuotationRequest request) {
        quotationValidator.validate(request);
        Quotation quotation = findQuotation(id);
        if (quotation.getStatus() == QuotationStatus.CONVERTED) {
            throw new BadRequestException("Cannot edit a quotation that has already been converted to a bill");
        }

        quotation.setCustomerName(request.customerName().trim());
        quotation.setCustomerMobile(StringUtils.normalizeDigits(request.customerMobile()));
        quotation.setCustomerAddress(StringUtils.trimToNull(request.customerAddress()));
        quotation.setNotes(StringUtils.trimToNull(request.notes()));
        quotation.getItems().clear();

        applyItems(quotation, request.items());
        return quotationMapper.toResponse(quotationRepository.save(quotation));
    }

    @Transactional
    public QuotationResponse markConverted(Long id, String billNumber) {
        Quotation quotation = findQuotation(id);
        quotation.setStatus(QuotationStatus.CONVERTED);
        quotation.setConvertedBillNumber(StringUtils.trimToNull(billNumber));
        return quotationMapper.toResponse(quotationRepository.save(quotation));
    }

    @Transactional
    public void delete(Long id) {
        quotationRepository.delete(findQuotation(id));
    }

    public Quotation findQuotation(Long id) {
        return quotationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found: " + id));
    }

    private void applyItems(Quotation quotation, List<QuotationRequest.QuotationItemRequest> itemRequests) {
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (QuotationRequest.QuotationItemRequest req : itemRequests) {
            Product product = req.productId() != null ? productService.findActiveProduct(req.productId()) : null;
            String itemName = product != null
                    ? (StringUtils.trimToNull(req.itemName()) != null ? req.itemName().trim() : product.getName())
                    : req.itemName().trim();
            String unit = product != null
                    ? StringUtils.trimOrDefault(req.unit(), product.getUnit())
                    : StringUtils.trimOrDefault(req.unit(), "pcs");

            BigDecimal qty = req.quantity().setScale(3, RoundingMode.HALF_UP);
            BigDecimal rate = req.unitPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = qty.multiply(rate).setScale(2, RoundingMode.HALF_UP);
            totalAmount = totalAmount.add(lineTotal);

            quotation.addItem(QuotationItem.builder()
                    .product(product)
                    .itemName(itemName)
                    .unit(unit)
                    .quantity(qty)
                    .unitPrice(rate)
                    .lineTotal(lineTotal)
                    .build());
        }

        quotation.setTotalAmount(totalAmount.setScale(2, RoundingMode.HALF_UP));
    }

    private String generateQuotationNumber() {
        String prefix = "QTN-" + LocalDate.now().format(QTN_DATE_FORMAT) + "-";
        List<String> existing = quotationRepository.findQuotationNumbersByPrefix(prefix);
        int maxSeq = 0;
        for (String qtnNo : existing) {
            if (qtnNo == null || qtnNo.length() <= prefix.length()) continue;
            String suffix = qtnNo.substring(prefix.length());
            if (suffix.matches("\\d{1,6}")) {
                maxSeq = Math.max(maxSeq, Integer.parseInt(suffix));
            }
        }
        return prefix + String.format("%03d", maxSeq + 1);
    }
}
