package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.StockTransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record StockTransactionResponse(
        Long id,
        Long productId,
        String productName,
        String productBrand,
        String categoryName,
        String unit,
        Long distributorId,
        String distributorName,
        StockTransactionType type,
        BigDecimal quantity,
        BigDecimal stockBefore,
        BigDecimal stockAfter,
        BigDecimal unitPrice,
        BigDecimal totalAmount,
        String referenceNo,
        String note,
        LocalDateTime transactionDate
) {
}
