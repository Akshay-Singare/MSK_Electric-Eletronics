package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.dto.PaymentRequest;
import com.example.MSK_Electric_Electronics.dto.SaleRequest;
import com.example.MSK_Electric_Electronics.dto.SaleResponse;
import com.example.MSK_Electric_Electronics.entity.Customer;
import com.example.MSK_Electric_Electronics.entity.Payment;
import com.example.MSK_Electric_Electronics.entity.Product;
import com.example.MSK_Electric_Electronics.entity.Sale;
import com.example.MSK_Electric_Electronics.entity.SaleItem;
import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import com.example.MSK_Electric_Electronics.enums.StockShortageAction;
import com.example.MSK_Electric_Electronics.enums.StockTransactionType;
import com.example.MSK_Electric_Electronics.exception.InsufficientStockException;
import com.example.MSK_Electric_Electronics.exception.ResourceNotFoundException;
import com.example.MSK_Electric_Electronics.mapper.SaleMapper;
import com.example.MSK_Electric_Electronics.repository.ProductRepository;
import com.example.MSK_Electric_Electronics.repository.SaleRepository;
import com.example.MSK_Electric_Electronics.util.PageUtils;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import com.example.MSK_Electric_Electronics.validator.SaleValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SaleService {

    private static final DateTimeFormatter BILL_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final String SHORTAGE_MESSAGE_MR =
            "काही वस्तूंचा उपलब्ध साठा कमी आहे. कृपया ऋण मूल्य ठेवायचे की 0 सेव्ह करायचे ते निवडा.";

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;
    private final CustomerService customerService;
    private final SaleMapper saleMapper;
    private final SaleValidator saleValidator;

    @Transactional(readOnly = true)
    public List<SaleResponse> getSales(
            String query,
            boolean pendingOnly,
            LocalDate fromDate,
            LocalDate toDate,
            PaymentMode paymentMode
    ) {
        saleValidator.validateDateRange(fromDate, toDate);
        String normalized = StringUtils.trimToNull(query);
        LocalDateTime start = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime endExclusive = toDate != null ? toDate.plusDays(1).atStartOfDay() : null;
        boolean hasFilters = normalized != null || pendingOnly || start != null || endExclusive != null || paymentMode != null;
        List<Sale> sales = !hasFilters
                ? saleRepository.findAllByOrderBySaleDateDescIdDesc()
                : saleRepository.search(normalized, pendingOnly, start, endExclusive, paymentMode);
        return sales.stream().map(saleMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<SaleResponse> getSalesPaged(
            String query,
            boolean pendingOnly,
            LocalDate fromDate,
            LocalDate toDate,
            PaymentMode paymentMode,
            int page,
            int size
    ) {
        saleValidator.validateDateRange(fromDate, toDate);
        LocalDateTime start = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime endExclusive = toDate != null ? toDate.plusDays(1).atStartOfDay() : null;
        Page<Sale> pageData = saleRepository.searchPaged(
                StringUtils.trimToNull(query),
                pendingOnly,
                start,
                endExclusive,
                paymentMode,
                PageUtils.of(page, size)
        );
        return PageResponse.from(pageData, pageData.getContent().stream().map(saleMapper::toResponse).toList());
    }

    @Transactional(readOnly = true)
    public SaleResponse getPublicBillByToken(String token) {
        String normalized = StringUtils.trimToNull(token);
        if (normalized == null) {
            throw new ResourceNotFoundException("Bill link is invalid");
        }
        Sale sale = saleRepository.findByShareToken(normalized)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found or link expired"));
        return saleMapper.toPublicResponse(sale);
    }

    @Transactional(readOnly = true)
    public List<SaleResponse> getSalesByCustomer(Long customerId) {
        customerService.findCustomer(customerId);
        return saleRepository.findByCustomerIdOrderBySaleDateDescIdDesc(customerId)
                .stream()
                .map(saleMapper::toResponse)
                .toList();
    }

    @Transactional
    public SaleResponse createSale(SaleRequest request) {
        saleValidator.validateSaleRequest(request);

        Customer customer = customerService.resolveOrCreateCustomer(
                request.customerId(),
                request.customerName(),
                request.customerMobile(),
                request.customerAddress(),
                Boolean.TRUE.equals(request.updateCustomerDetails())
        );

        List<PreparedLine> preparedLines = prepareAndValidateItems(request.items());
        PaymentMode paymentMode = request.paymentMode() != null ? request.paymentMode() : PaymentMode.CASH;

        Sale sale = Sale.builder()
                .billNumber(generateBillNumber())
                .customer(customer)
                .paymentMode(paymentMode)
                .notes(StringUtils.trimToNull(request.notes()))
                .build();

        BigDecimal totalAmount = applyLineItemsAndDeductStock(sale, customer, preparedLines);
        applyInitialPayment(sale, customer, paymentMode, totalAmount, request.paidAmount());

        return saleMapper.toResponse(saleRepository.save(sale));
    }

    @Transactional
    public SaleResponse recordPayment(Long saleId, PaymentRequest request) {
        Sale sale = findSale(saleId);
        saleValidator.validateRecordPayment(request, sale.getPendingAmount());
        BigDecimal amount = request.amount().setScale(2, RoundingMode.HALF_UP);

        Payment payment = Payment.builder()
                .customer(sale.getCustomer())
                .amount(amount)
                .paymentMode(request.paymentMode() != null ? request.paymentMode() : PaymentMode.CASH)
                .note(StringUtils.trimOrDefault(request.note(), "Pending balance payment"))
                .build();

        sale.addPayment(payment);
        sale.setPaidAmount(sale.getPaidAmount().add(amount).setScale(2, RoundingMode.HALF_UP));
        sale.setPendingAmount(sale.getPendingAmount().subtract(amount).setScale(2, RoundingMode.HALF_UP));

        return saleMapper.toResponse(saleRepository.save(sale));
    }

    public Sale findSale(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found: " + id));
    }

    private List<PreparedLine> prepareAndValidateItems(List<SaleRequest.SaleItemRequest> itemRequests) {
        List<InsufficientStockException.ShortageItem> shortages = new ArrayList<>();
        List<PreparedLine> prepared = new ArrayList<>();

        for (SaleRequest.SaleItemRequest itemReq : itemRequests) {
            saleValidator.validateItemRequest(itemReq);

            Product product = productService.findActiveProduct(itemReq.productId());
            BigDecimal qty = itemReq.quantity().setScale(3, RoundingMode.HALF_UP);
            BigDecimal unitPrice = (itemReq.unitPrice() != null ? itemReq.unitPrice() : product.getSellingPrice())
                    .setScale(2, RoundingMode.HALF_UP);

            saleValidator.validateUnitPrice(unitPrice, product.getName());

            BigDecimal available = product.getStockQty();
            BigDecimal remaining = available.subtract(qty);
            StockShortageAction action = itemReq.shortageAction() != null
                    ? itemReq.shortageAction()
                    : StockShortageAction.NONE;

            if (remaining.compareTo(BigDecimal.ZERO) < 0 && action == StockShortageAction.NONE) {
                shortages.add(new InsufficientStockException.ShortageItem(
                        product.getId(),
                        product.getName(),
                        product.getUnit(),
                        available,
                        qty,
                        remaining
                ));
            }

            prepared.add(new PreparedLine(product, qty, unitPrice, available, remaining, action));
        }

        if (!shortages.isEmpty()) {
            throw new InsufficientStockException(SHORTAGE_MESSAGE_MR, shortages);
        }

        return prepared;
    }

    private BigDecimal applyLineItemsAndDeductStock(
            Sale sale,
            Customer customer,
            List<PreparedLine> preparedLines
    ) {
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (PreparedLine line : preparedLines) {
            Product product = line.product();
            BigDecimal lineTotal = line.qty().multiply(line.unitPrice()).setScale(2, RoundingMode.HALF_UP);
            totalAmount = totalAmount.add(lineTotal);

            BigDecimal newStock = line.remaining();
            StockShortageAction appliedAction = StockShortageAction.NONE;

            if (line.remaining().compareTo(BigDecimal.ZERO) < 0) {
                appliedAction = line.action();
                if (appliedAction == StockShortageAction.CLAMP_ZERO) {
                    newStock = BigDecimal.ZERO.setScale(3, RoundingMode.HALF_UP);
                }
            }

            product.setStockQty(newStock);
            productRepository.save(product);

            sale.addItem(SaleItem.builder()
                    .product(product)
                    .productName(product.getName())
                    .unit(product.getUnit())
                    .quantity(line.qty())
                    .unitPrice(line.unitPrice())
                    .unitCost(product.getPurchasePrice())
                    .lineTotal(lineTotal)
                    .shortageAction(appliedAction)
                    .stockBefore(line.available())
                    .stockAfter(newStock)
                    .build());

            String note = switch (appliedAction) {
                case ALLOW_NEGATIVE -> "Sold with negative stock allowed";
                case CLAMP_ZERO -> "Sold short; stock clamped to 0";
                case NONE -> "Sold to " + customer.getName();
            };

            productService.recordTransaction(
                    product,
                    StockTransactionType.SALE_OUT,
                    line.qty(),
                    line.available(),
                    newStock,
                    line.unitPrice(),
                    lineTotal,
                    sale.getBillNumber(),
                    note
            );
        }

        return totalAmount;
    }

    private void applyInitialPayment(
            Sale sale,
            Customer customer,
            PaymentMode paymentMode,
            BigDecimal totalAmount,
            BigDecimal requestedPaidAmount
    ) {
        BigDecimal paidAmount = requestedPaidAmount != null
                ? requestedPaidAmount.setScale(2, RoundingMode.HALF_UP)
                : (paymentMode == PaymentMode.CREDIT ? BigDecimal.ZERO : totalAmount);

        saleValidator.validateInitialPayment(paidAmount, totalAmount);

        sale.setTotalAmount(totalAmount);
        sale.setPaidAmount(paidAmount);
        sale.setPendingAmount(totalAmount.subtract(paidAmount).setScale(2, RoundingMode.HALF_UP));

        if (paidAmount.compareTo(BigDecimal.ZERO) > 0) {
            sale.addPayment(Payment.builder()
                    .customer(customer)
                    .amount(paidAmount)
                    .paymentMode(paymentMode == PaymentMode.CREDIT ? PaymentMode.CASH : paymentMode)
                    .note("Initial payment on bill " + sale.getBillNumber())
                    .build());
        }
    }

    private String generateBillNumber() {
        String prefix = "MSK-" + LocalDate.now().format(BILL_DATE_FORMAT) + "-";
        List<String> existing = saleRepository.findBillNumbersByPrefix(prefix);
        int maxSeq = 0;
        for (String billNo : existing) {
            if (billNo == null || billNo.length() <= prefix.length()) continue;
            String suffix = billNo.substring(prefix.length());
            // Safely ignore legacy random hex bill numbers; only advance numeric sequences.
            if (suffix.matches("\\d{1,6}")) {
                maxSeq = Math.max(maxSeq, Integer.parseInt(suffix));
            }
        }
        return prefix + String.format("%03d", maxSeq + 1);
    }

    private record PreparedLine(
            Product product,
            BigDecimal qty,
            BigDecimal unitPrice,
            BigDecimal available,
            BigDecimal remaining,
            StockShortageAction action
    ) {
    }
}
