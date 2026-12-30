package com.example.MSK_Electric_Electronics.validator;

import com.example.MSK_Electric_Electronics.dto.PaymentRequest;
import com.example.MSK_Electric_Electronics.dto.SaleRequest;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class SaleValidator {

    public void validateDateRange(LocalDate fromDate, LocalDate toDate) {
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BadRequestException("'From' date cannot be after 'To' date");
        }
    }

    public void validateSaleRequest(SaleRequest request) {
        if (request == null || request.items() == null || request.items().isEmpty()) {
            throw new BadRequestException("At least one item is required to create a bill");
        }
        if (request.notes() != null && request.notes().trim().length() > 400) {
            throw new BadRequestException("Bill note cannot exceed 400 characters");
        }
    }

    public void validateItemRequest(SaleRequest.SaleItemRequest itemReq) {
        if (itemReq.productId() == null) {
            throw new BadRequestException("Product ID is required for each bill item");
        }
        if (itemReq.quantity() == null || itemReq.quantity().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Item quantity must be greater than 0");
        }
    }

    public void validateUnitPrice(BigDecimal unitPrice, String productName) {
        if (unitPrice.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Selling price must be greater than ₹0 for " + productName);
        }
    }

    public void validateInitialPayment(BigDecimal paidAmount, BigDecimal totalAmount) {
        if (paidAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Paid amount cannot be negative");
        }
        if (paidAmount.compareTo(totalAmount) > 0) {
            throw new BadRequestException("Paid amount cannot exceed total bill amount");
        }
    }

    public void validateRecordPayment(PaymentRequest request, BigDecimal pendingAmount) {
        if (request == null || request.amount() == null || request.amount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than ₹0");
        }
        if (request.amount().compareTo(pendingAmount) > 0) {
            throw new BadRequestException("Payment amount exceeds pending balance of ₹" + pendingAmount);
        }
    }
}
