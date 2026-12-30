package com.example.MSK_Electric_Electronics.dto;

import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import com.example.MSK_Electric_Electronics.enums.StockShortageAction;

import java.math.BigDecimal;
import java.util.List;

public record SaleRequest(
        Long customerId,
        String customerName,
        String customerMobile,
        String customerAddress,
        Boolean updateCustomerDetails,
        PaymentMode paymentMode,
        BigDecimal paidAmount,
        String notes,
        List<SaleItemRequest> items
) {
    public record SaleItemRequest(
            Long productId,
            BigDecimal quantity,
            BigDecimal unitPrice,
            StockShortageAction shortageAction
    ) {
    }
}
