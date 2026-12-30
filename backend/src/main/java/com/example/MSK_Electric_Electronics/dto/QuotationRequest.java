package com.example.MSK_Electric_Electronics.dto;

import java.math.BigDecimal;
import java.util.List;

public record QuotationRequest(
        String customerName,
        String customerMobile,
        String customerAddress,
        String notes,
        List<QuotationItemRequest> items
) {
    public record QuotationItemRequest(
            Long productId,
            String itemName,
            String unit,
            BigDecimal quantity,
            BigDecimal unitPrice
    ) {
    }
}
