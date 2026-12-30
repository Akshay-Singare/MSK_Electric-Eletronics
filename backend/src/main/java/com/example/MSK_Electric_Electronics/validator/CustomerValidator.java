package com.example.MSK_Electric_Electronics.validator;

import com.example.MSK_Electric_Electronics.dto.CustomerRequest;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import org.springframework.stereotype.Component;

@Component
public class CustomerValidator {

    public void validate(CustomerRequest request) {
        if (request == null) {
            throw new BadRequestException("Customer details are required");
        }
        validateNameAndMobile(request.name(), request.mobile());

        if (request.address() != null && request.address().trim().length() > 260) {
            throw new BadRequestException("Address cannot exceed 260 characters");
        }
        if (request.notes() != null && request.notes().trim().length() > 300) {
            throw new BadRequestException("Notes cannot exceed 300 characters");
        }
    }

    public void validateNameAndMobile(String rawName, String rawMobile) {
        String name = StringUtils.trimToNull(rawName);
        if (name == null || name.length() < 2) {
            throw new BadRequestException("Customer name must be at least 2 characters");
        }
        if (name.length() > 140) {
            throw new BadRequestException("Customer name cannot exceed 140 characters");
        }
        String digits = StringUtils.normalizeDigits(rawMobile);
        if (!ValidationConstants.INDIAN_MOBILE_PATTERN.matcher(digits).matches()) {
            throw new BadRequestException("Please enter a valid 10-digit Indian mobile number");
        }
    }
}
