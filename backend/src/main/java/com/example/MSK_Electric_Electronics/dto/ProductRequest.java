package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.PaymentMode;

import java.math.BigDecimal;

public record ProductRequest(
        String name,
        Long categoryId,
        String brand,
        String unit,
        BigDecimal stockQty,
        BigDecimal lowStockThreshold,
        BigDecimal purchasePrice,
        BigDecimal sellingPrice,
        String notes,
        Long distributorId,
        BigDecimal paidAmount,
        PaymentMode paymentMode
) {
}
