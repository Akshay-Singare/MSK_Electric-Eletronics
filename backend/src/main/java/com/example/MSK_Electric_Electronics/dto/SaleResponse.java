package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import com.example.MSK_Electric_Electronics.enums.StockShortageAction;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record SaleResponse(
        Long id,
        String billNumber,
        Long customerId,
        String customerName,
        String customerMobile,
        String customerAddress,
        LocalDateTime saleDate,
        BigDecimal totalAmount,
        BigDecimal paidAmount,
        BigDecimal pendingAmount,
        PaymentMode paymentMode,
        String paymentStatus,
        String notes,
        String shareToken,
        List<SaleItemResponse> items,
        List<PaymentResponse> payments
) {
    public record SaleItemResponse(
            Long id,
            Long productId,
            String productName,
            String unit,
            BigDecimal quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal,
            StockShortageAction shortageAction,
            BigDecimal stockBefore,
            BigDecimal stockAfter
    ) {
    }

    public record PaymentResponse(
            Long id,
            BigDecimal amount,
            PaymentMode paymentMode,
            LocalDateTime paidAt,
            String note
    ) {
    }
}
