package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.PaymentMode;

import java.math.BigDecimal;

public record DistributorPaymentRequest(
        BigDecimal amount,
        PaymentMode paymentMode,
        String referenceNo,
        String note
) {
}
