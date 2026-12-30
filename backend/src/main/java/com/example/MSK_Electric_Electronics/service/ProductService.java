package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.DistributorPaymentRequest;
import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.dto.ProductDto;
import com.example.MSK_Electric_Electronics.dto.ProductRequest;
import com.example.MSK_Electric_Electronics.dto.PublicProductDto;
import com.example.MSK_Electric_Electronics.dto.RestockRequest;
import com.example.MSK_Electric_Electronics.dto.StockTransactionResponse;
import com.example.MSK_Electric_Electronics.entity.Category;
import com.example.MSK_Electric_Electronics.entity.Distributor;
import com.example.MSK_Electric_Electronics.entity.Product;
import com.example.MSK_Electric_Electronics.entity.StockTransaction;
import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import com.example.MSK_Electric_Electronics.enums.StockTransactionType;
import com.example.MSK_Electric_Electronics.exception.ResourceNotFoundException;
import com.example.MSK_Electric_Electronics.mapper.ProductMapper;
import com.example.MSK_Electric_Electronics.repository.ProductRepository;
import com.example.MSK_Electric_Electronics.repository.StockTransactionRepository;
import com.example.MSK_Electric_Electronics.util.PageUtils;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import com.example.MSK_Electric_Electronics.validator.ProductValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final StockTransactionRepository stockTransactionRepository;
    private final CategoryService categoryService;
    private final DistributorService distributorService;
    private final ProductMapper productMapper;
    private final ProductValidator productValidator;

    @Transactional(readOnly = true)
    public List<PublicProductDto> getPublicProducts(int limit) {
        int safeLimit = Math.max(1, Math.min(limit <= 0 ? 8 : limit, 24));
        return productRepository.searchActiveLimited(null, null, PageRequest.of(0, safeLimit))
                .stream()
                .map(productMapper::toPublicDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getAllProducts(String query, Long categoryId, String stockStatus) {
        String normalizedQuery = StringUtils.trimToNull(query);
        String normalizedStatus = StringUtils.trimToNull(stockStatus);
        List<Product> products = (normalizedQuery == null && categoryId == null)
                ? productRepository.findByActiveTrueOrderByNameAsc()
                : productRepository.searchActive(normalizedQuery, categoryId);
        return products.stream()
                .filter(p -> matchesStockStatus(p, normalizedStatus))
                .map(productMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductDto> getProductsPaged(
            String query,
            Long categoryId,
            String stockStatus,
            int page,
            int size
    ) {
        String normalizedStatus = StringUtils.trimToNull(stockStatus);
        Page<Product> pageData = productRepository.searchActivePaged(
                StringUtils.trimToNull(query),
                categoryId,
                normalizedStatus != null ? normalizedStatus.toUpperCase() : null,
                PageUtils.of(page, size)
        );
        return PageResponse.from(pageData, pageData.getContent().stream().map(productMapper::toDto).toList());
    }

    @Transactional(readOnly = true)
    public PageResponse<StockTransactionResponse> getTransactionsPaged(
            Long productId,
            StockTransactionType type,
            int page,
            int size
    ) {
        Page<StockTransaction> pageData = stockTransactionRepository.findPaged(
                productId,
                type,
                PageUtils.of(page, size)
        );
        return PageResponse.from(
                pageData,
                pageData.getContent().stream().map(productMapper::toTransactionResponse).toList()
        );
    }

    @Transactional(readOnly = true)
    public List<ProductDto> searchProducts(String query, Long categoryId, int limit) {
        String normalizedQuery = StringUtils.trimToNull(query);
        if (normalizedQuery == null && categoryId == null) {
            return List.of();
        }
        int safeLimit = Math.max(1, Math.min(limit, 50));
        return productRepository
                .searchActiveLimited(normalizedQuery, categoryId, PageRequest.of(0, safeLimit))
                .stream()
                .map(productMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getProductsByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        return productRepository.findByActiveTrueAndIdIn(ids).stream()
                .map(productMapper::toDto)
                .toList();
    }

    private boolean matchesStockStatus(Product p, String status) {
        if (status == null) {
            return true;
        }
        int cmpZero = p.getStockQty().compareTo(BigDecimal.ZERO);
        int cmpThreshold = p.getStockQty().compareTo(p.getLowStockThreshold());
        return switch (status.toUpperCase()) {
            case "IN_STOCK" -> cmpThreshold > 0;
            case "LOW" -> cmpZero > 0 && cmpThreshold <= 0;
            case "OUT" -> cmpZero <= 0;
            default -> true;
        };
    }

    @Transactional
    public ProductDto createProduct(ProductRequest request) {
        productValidator.validateProduct(request, false);

        BigDecimal initialStock = defaultZero(request.stockQty()).setScale(3, RoundingMode.HALF_UP);
        BigDecimal purchasePrice = defaultZero(request.purchasePrice()).setScale(2, RoundingMode.HALF_UP);
        BigDecimal sellingPrice = defaultZero(request.sellingPrice()).setScale(2, RoundingMode.HALF_UP);
        BigDecimal threshold = request.lowStockThreshold() != null
                ? request.lowStockThreshold().setScale(3, RoundingMode.HALF_UP)
                : BigDecimal.valueOf(5);

        Category category = request.categoryId() != null
                ? categoryService.findCategory(request.categoryId())
                : null;
        Distributor distributor = request.distributorId() != null
                ? distributorService.findActiveDistributor(request.distributorId())
                : null;

        Product product = Product.builder()
                .name(request.name().trim())
                .category(category)
                .distributor(distributor)
                .brand(StringUtils.trimToNull(request.brand()))
                .unit(StringUtils.trimOrDefault(request.unit(), "pcs"))
                .stockQty(initialStock)
                .lowStockThreshold(threshold)
                .purchasePrice(purchasePrice)
                .sellingPrice(sellingPrice)
                .notes(StringUtils.trimToNull(request.notes()))
                .active(true)
                .build();

        Product saved = productRepository.save(product);

        if (initialStock.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal openingTotal = initialStock.multiply(purchasePrice).setScale(2, RoundingMode.HALF_UP);
            recordTransaction(
                    saved,
                    distributor,
                    StockTransactionType.PURCHASE_IN,
                    initialStock,
                    BigDecimal.ZERO,
                    initialStock,
                    purchasePrice,
                    openingTotal,
                    "OPENING",
                    "Opening stock expense"
            );
            recordDistributorPurchasePayment(
                    distributor,
                    request.paidAmount(),
                    request.paymentMode(),
                    openingTotal,
                    "OPENING",
                    "Opening stock payment — " + saved.getName()
            );
        }

        return productMapper.toDto(saved);
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductRequest request) {
        productValidator.validateProduct(request, true);

        Product product = findActiveProduct(id);
        BigDecimal oldStock = product.getStockQty();
        BigDecimal newStock = request.stockQty() != null
                ? request.stockQty().setScale(3, RoundingMode.HALF_UP)
                : oldStock;

        Category category = request.categoryId() != null
                ? categoryService.findCategory(request.categoryId())
                : null;
        Distributor distributor = request.distributorId() != null
                ? distributorService.findActiveDistributor(request.distributorId())
                : null;

        product.setName(request.name().trim());
        product.setCategory(category);
        product.setDistributor(distributor);
        product.setBrand(StringUtils.trimToNull(request.brand()));
        product.setUnit(StringUtils.trimOrDefault(request.unit(), "pcs"));
        product.setLowStockThreshold(
                request.lowStockThreshold() != null
                        ? request.lowStockThreshold().setScale(3, RoundingMode.HALF_UP)
                        : product.getLowStockThreshold()
        );
        product.setPurchasePrice(defaultZero(request.purchasePrice()).setScale(2, RoundingMode.HALF_UP));
        product.setSellingPrice(defaultZero(request.sellingPrice()).setScale(2, RoundingMode.HALF_UP));
        product.setNotes(StringUtils.trimToNull(request.notes()));
        product.setStockQty(newStock);

        Product saved = productRepository.save(product);

        if (distributor != null) {
            linkUnassignedOpeningPurchases(saved.getId(), distributor);
        }

        if (newStock.compareTo(oldStock) != 0) {
            BigDecimal diff = newStock.subtract(oldStock).abs();
            recordTransaction(
                    saved,
                    StockTransactionType.MANUAL_ADJUST,
                    diff,
                    oldStock,
                    newStock,
                    saved.getPurchasePrice(),
                    BigDecimal.ZERO,
                    "EDIT",
                    "Manual stock adjustment"
            );
        }

        return productMapper.toDto(saved);
    }

    @Transactional
    public ProductDto restockProduct(Long id, RestockRequest request) {
        productValidator.validateRestock(request);

        Product product = findActiveProduct(id);
        BigDecimal qtyToAdd = request.quantity().setScale(3, RoundingMode.HALF_UP);
        BigDecimal unitCost = (request.purchasePrice() != null ? request.purchasePrice() : product.getPurchasePrice())
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal before = product.getStockQty();
        BigDecimal after = before.add(qtyToAdd);

        product.setStockQty(after);
        product.setPurchasePrice(unitCost);
        Product saved = productRepository.save(product);

        Distributor distributor = request.distributorId() != null
                ? distributorService.findActiveDistributor(request.distributorId())
                : null;
        if (distributor != null && product.getDistributor() == null) {
            product.setDistributor(distributor);
        }
        String referenceNo = StringUtils.trimToNull(request.referenceNo());
        BigDecimal totalCost = qtyToAdd.multiply(unitCost).setScale(2, RoundingMode.HALF_UP);
        recordTransaction(
                saved,
                distributor,
                StockTransactionType.PURCHASE_IN,
                qtyToAdd,
                before,
                after,
                unitCost,
                totalCost,
                referenceNo,
                StringUtils.trimOrDefault(request.note(), "Stock purchase added")
        );
        recordDistributorPurchasePayment(
                distributor,
                request.paidAmount(),
                request.paymentMode(),
                totalCost,
                referenceNo,
                StringUtils.trimOrDefault(request.note(), "Stock purchase payment — " + saved.getName())
        );

        return productMapper.toDto(saved);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = findActiveProduct(id);
        product.setActive(false);
        productRepository.save(product);
    }

    @Transactional(readOnly = true)
    public List<StockTransactionResponse> getTransactions(Long productId, StockTransactionType type) {
        List<StockTransaction> list;
        if (productId != null) {
            list = stockTransactionRepository.findByProductIdOrderByTransactionDateDescIdDesc(productId);
        } else if (type != null) {
            list = stockTransactionRepository.findByTypeOrderByTransactionDateDescIdDesc(type);
        } else {
            list = stockTransactionRepository.findTop100ByOrderByTransactionDateDescIdDesc();
        }
        return list.stream().map(productMapper::toTransactionResponse).toList();
    }

    public Product findActiveProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
        if (Boolean.FALSE.equals(product.getActive())) {
            throw new ResourceNotFoundException("Product is inactive or deleted: " + id);
        }
        return product;
    }

    public void recordTransaction(
            Product product,
            StockTransactionType type,
            BigDecimal quantity,
            BigDecimal stockBefore,
            BigDecimal stockAfter,
            BigDecimal unitPrice,
            BigDecimal totalAmount,
            String referenceNo,
            String note
    ) {
        recordTransaction(product, null, type, quantity, stockBefore, stockAfter, unitPrice, totalAmount, referenceNo, note);
    }

    public void recordTransaction(
            Product product,
            Distributor distributor,
            StockTransactionType type,
            BigDecimal quantity,
            BigDecimal stockBefore,
            BigDecimal stockAfter,
            BigDecimal unitPrice,
            BigDecimal totalAmount,
            String referenceNo,
            String note
    ) {
        StockTransaction tx = StockTransaction.builder()
                .product(product)
                .distributor(distributor)
                .type(type)
                .quantity(quantity)
                .stockBefore(stockBefore)
                .stockAfter(stockAfter)
                .unitPrice(unitPrice)
                .totalAmount(totalAmount)
                .referenceNo(referenceNo)
                .note(note)
                .build();
        stockTransactionRepository.save(tx);
    }

    private void recordDistributorPurchasePayment(
            Distributor distributor,
            BigDecimal paidAmount,
            PaymentMode paymentMode,
            BigDecimal purchaseTotal,
            String referenceNo,
            String note
    ) {
        if (distributor == null) {
            return;
        }
        productValidator.validateDistributorPurchasePayment(paidAmount, purchaseTotal);
        if (paidAmount == null || paidAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }
        distributorService.recordPayment(
                distributor.getId(),
                new DistributorPaymentRequest(paidAmount, paymentMode, referenceNo, note)
        );
    }

    private void linkUnassignedOpeningPurchases(Long productId, Distributor distributor) {
        List<StockTransaction> txs =
                stockTransactionRepository.findByProductIdOrderByTransactionDateDescIdDesc(productId);
        for (StockTransaction tx : txs) {
            if (tx.getType() == StockTransactionType.PURCHASE_IN && tx.getDistributor() == null) {
                tx.setDistributor(distributor);
                stockTransactionRepository.save(tx);
            }
        }
    }

    private BigDecimal defaultZero(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }
}
