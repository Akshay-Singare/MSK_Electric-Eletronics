package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.QuotationStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record QuotationResponse(
        Long id,
        String quotationNumber,
        String customerName,
        String customerMobile,
        String customerAddress,
        LocalDateTime quotationDate,
        BigDecimal totalAmount,
        QuotationStatus status,
        String convertedBillNumber,
        String notes,
        String shareToken,
        List<QuotationItemResponse> items
) {
    public record QuotationItemResponse(
            Long id,
            Long productId,
            String itemName,
            String unit,
            BigDecimal quantity,
            BigDecimal unitPrice,
            BigDecimal purchasePrice,
            BigDecimal lineTotal,
            boolean customItem
    ) {
    }
}
