package com.example.MSK_Electric_Electronics.validator;

import com.example.MSK_Electric_Electronics.dto.QuotationRequest;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class QuotationValidator {

    private final CustomerValidator customerValidator;

    public QuotationValidator(CustomerValidator customerValidator) {
        this.customerValidator = customerValidator;
    }

    public void validate(QuotationRequest request) {
        if (request == null) {
            throw new BadRequestException("Quotation details are required");
        }
        customerValidator.validateNameAndMobile(request.customerName(), request.customerMobile());

        if (request.customerAddress() != null && request.customerAddress().trim().length() > 260) {
            throw new BadRequestException("Address cannot exceed 260 characters");
        }
        if (request.notes() != null && request.notes().trim().length() > 400) {
            throw new BadRequestException("Note cannot exceed 400 characters");
        }
        if (request.items() == null || request.items().isEmpty()) {
            throw new BadRequestException("At least one item is required for a quotation");
        }
        for (QuotationRequest.QuotationItemRequest item : request.items()) {
            String name = StringUtils.trimToNull(item.itemName());
            if (item.productId() == null && name == null) {
                throw new BadRequestException("Item name is required for custom quotation items");
            }
            if (item.quantity() == null || item.quantity().compareTo(BigDecimal.ZERO) <= 0) {
                throw new BadRequestException("Item quantity must be greater than 0");
            }
            if (item.unitPrice() == null || item.unitPrice().compareTo(BigDecimal.ZERO) <= 0) {
                throw new BadRequestException("Item rate must be greater than ₹0");
            }
        }
    }
}
