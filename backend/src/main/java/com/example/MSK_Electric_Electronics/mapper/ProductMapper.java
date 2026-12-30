package com.example.MSK_Electric_Electronics.mapper;

import com.example.MSK_Electric_Electronics.dto.ProductDto;
import com.example.MSK_Electric_Electronics.dto.PublicProductDto;
import com.example.MSK_Electric_Electronics.dto.StockTransactionResponse;
import com.example.MSK_Electric_Electronics.entity.Product;
import com.example.MSK_Electric_Electronics.entity.StockTransaction;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class ProductMapper {

    public ProductDto toDto(Product p) {
        boolean lowStock = p.getStockQty().compareTo(p.getLowStockThreshold()) <= 0;
        Long categoryId = p.getCategory() != null ? p.getCategory().getId() : null;
        String categoryName = p.getCategory() != null ? p.getCategory().getName() : null;
        Long distributorId = p.getDistributor() != null ? p.getDistributor().getId() : null;
        String distributorName = p.getDistributor() != null ? p.getDistributor().getName() : null;
        return new ProductDto(
                p.getId(),
                p.getName(),
                categoryId,
                categoryName,
                distributorId,
                distributorName,
                p.getBrand(),
                p.getUnit(),
                p.getStockQty(),
                p.getLowStockThreshold(),
                p.getPurchasePrice(),
                p.getSellingPrice(),
                p.getNotes(),
                lowStock,
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }

    public PublicProductDto toPublicDto(Product p) {
        String categoryName = p.getCategory() != null ? p.getCategory().getName() : null;
        boolean available = p.getStockQty() != null && p.getStockQty().compareTo(BigDecimal.ZERO) > 0;
        return new PublicProductDto(
                p.getId(),
                p.getName(),
                categoryName,
                p.getBrand(),
                p.getUnit(),
                p.getSellingPrice(),
                available
        );
    }

    public StockTransactionResponse toTransactionResponse(StockTransaction tx) {
        Long distributorId = tx.getDistributor() != null ? tx.getDistributor().getId() : null;
        String distributorName = tx.getDistributor() != null ? tx.getDistributor().getName() : null;
        String categoryName = tx.getProduct().getCategory() != null
                ? tx.getProduct().getCategory().getName()
                : null;
        return new StockTransactionResponse(
                tx.getId(),
                tx.getProduct().getId(),
                tx.getProduct().getName(),
                tx.getProduct().getBrand(),
                categoryName,
                tx.getProduct().getUnit(),
                distributorId,
                distributorName,
                tx.getType(),
                tx.getQuantity(),
                tx.getStockBefore(),
                tx.getStockAfter(),
                tx.getUnitPrice(),
                tx.getTotalAmount(),
                tx.getReferenceNo(),
                tx.getNote(),
                tx.getTransactionDate()
        );
    }
}
