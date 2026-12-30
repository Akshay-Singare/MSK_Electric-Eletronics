package com.example.MSK_Electric_Electronics.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ProductDto(
        Long id,
        String name,
        Long categoryId,
        String categoryName,
        Long distributorId,
        String distributorName,
        String brand,
        String unit,
        BigDecimal stockQty,
        BigDecimal lowStockThreshold,
        BigDecimal purchasePrice,
        BigDecimal sellingPrice,
        String notes,
        boolean lowStock,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
