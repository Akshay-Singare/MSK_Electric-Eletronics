package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.PaymentMode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DistributorPaymentDto(
        Long id,
        Long distributorId,
        String distributorName,
        BigDecimal amount,
        PaymentMode paymentMode,
        LocalDateTime paidAt,
        String referenceNo,
        String note
) {
}
