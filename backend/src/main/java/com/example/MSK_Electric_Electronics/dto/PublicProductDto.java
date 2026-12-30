package com.example.MSK_Electric_Electronics.dto;

import java.math.BigDecimal;

/**
 * Public-safe product catalog DTO for HomePage.
 * Never exposes purchasePrice, exact stockQty, distributor info, or internal notes.
 */
public record PublicProductDto(
        Long id,
        String name,
        String categoryName,
        String brand,
        String unit,
        BigDecimal sellingPrice,
        boolean available
) {
}
