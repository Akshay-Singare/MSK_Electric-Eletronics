package com.example.MSK_Electric_Electronics.validator;

import com.example.MSK_Electric_Electronics.dto.ProductRequest;
import com.example.MSK_Electric_Electronics.dto.RestockRequest;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class ProductValidator {

    public void validateProduct(ProductRequest request, boolean isUpdate) {
        String name = request != null ? StringUtils.trimToNull(request.name()) : null;
        if (name == null || name.length() < 2) {
            throw new BadRequestException("Product name must be at least 2 characters");
        }
        if (name.length() > 160) {
            throw new BadRequestException("Product name cannot exceed 160 characters");
        }
        if (request.brand() != null && request.brand().trim().length() > 80) {
            throw new BadRequestException("Brand name cannot exceed 80 characters");
        }
        if (request.notes() != null && request.notes().trim().length() > 300) {
            throw new BadRequestException("Notes cannot exceed 300 characters");
        }
        if (request.purchasePrice() != null && request.purchasePrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Purchase price must be greater than ₹0");
        }
        if (request.sellingPrice() != null && request.sellingPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Selling price must be greater than ₹0");
        }
        if (request.lowStockThreshold() != null && request.lowStockThreshold().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Low stock threshold cannot be negative");
        }
        if (!isUpdate && request.stockQty() != null && request.stockQty().compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Opening stock quantity cannot be negative");
        }
    }

    public void validateRestock(RestockRequest request) {
        if (request == null || request.quantity() == null || request.quantity().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Restock quantity must be greater than 0");
        }
        if (request.purchasePrice() != null && request.purchasePrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Purchase price must be greater than ₹0");
        }
        if (request.referenceNo() != null && request.referenceNo().trim().length() > 80) {
            throw new BadRequestException("Reference bill number cannot exceed 80 characters");
        }
        if (request.note() != null && request.note().trim().length() > 300) {
            throw new BadRequestException("Note cannot exceed 300 characters");
        }
    }

    public void validateDistributorPurchasePayment(BigDecimal paidAmount, BigDecimal purchaseTotal) {
        if (paidAmount == null) {
            return;
        }
        if (paidAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("Paid amount cannot be negative");
        }
        if (paidAmount.compareTo(purchaseTotal) > 0) {
            throw new BadRequestException("Paid amount cannot exceed stock purchase total of ₹" + purchaseTotal);
        }
    }
}
