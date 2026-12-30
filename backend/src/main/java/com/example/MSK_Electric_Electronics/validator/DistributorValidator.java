package com.example.MSK_Electric_Electronics.validator;

import com.example.MSK_Electric_Electronics.dto.DistributorPaymentRequest;
import com.example.MSK_Electric_Electronics.dto.DistributorRequest;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class DistributorValidator {

    public void validateDistributor(DistributorRequest request) {
        if (request == null || request.name() == null || request.name().trim().isEmpty()) {
            throw new BadRequestException("Distributor name is required (वितरकाचे नाव आवश्यक आहे)");
        }
        String name = request.name().trim();
        if (name.length() < 2) {
            throw new BadRequestException("Distributor name must be at least 2 characters");
        }
        if (name.length() > 140) {
            throw new BadRequestException("Distributor name cannot exceed 140 characters");
        }
        if (request.phone() != null && !request.phone().trim().isEmpty()) {
            String phone = request.phone().trim();
            if (!ValidationConstants.INDIAN_MOBILE_PATTERN.matcher(phone).matches()) {
                throw new BadRequestException("Enter a valid 10-digit Indian mobile number (starts with 6–9)");
            }
        }
        if (request.gstNumber() != null && !request.gstNumber().trim().isEmpty()) {
            String gst = request.gstNumber().trim().toUpperCase();
            if (!ValidationConstants.GST_PATTERN.matcher(gst).matches()) {
                throw new BadRequestException("Enter a valid 15-character GST number (e.g. 27ABCDE1234F1Z5)");
            }
        }
        if (request.address() != null && request.address().trim().length() > 300) {
            throw new BadRequestException("Address cannot exceed 300 characters");
        }
        if (request.notes() != null && request.notes().trim().length() > 300) {
            throw new BadRequestException("Notes cannot exceed 300 characters");
        }
    }

    public void validatePayment(DistributorPaymentRequest request) {
        if (request == null || request.amount() == null || request.amount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than ₹0");
        }
        if (request.referenceNo() != null && request.referenceNo().trim().length() > 80) {
            throw new BadRequestException("Reference / bill number cannot exceed 80 characters");
        }
        if (request.note() != null && request.note().trim().length() > 260) {
            throw new BadRequestException("Note cannot exceed 260 characters");
        }
    }
}
