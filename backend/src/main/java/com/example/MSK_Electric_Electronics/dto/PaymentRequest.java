package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.PaymentMode;

import java.math.BigDecimal;

public record PaymentRequest(
        BigDecimal amount,
        PaymentMode paymentMode,
        String note
) {
}
