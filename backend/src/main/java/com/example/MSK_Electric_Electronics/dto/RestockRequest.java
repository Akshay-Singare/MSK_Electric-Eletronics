package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.PaymentMode;

import java.math.BigDecimal;

public record RestockRequest(
        BigDecimal quantity,
        BigDecimal purchasePrice,
        String referenceNo,
        String note,
        Long distributorId,
        BigDecimal paidAmount,
        PaymentMode paymentMode
) {
}
