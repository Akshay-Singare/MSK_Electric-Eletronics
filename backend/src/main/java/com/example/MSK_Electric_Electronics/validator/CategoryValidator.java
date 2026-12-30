package com.example.MSK_Electric_Electronics.validator;

import com.example.MSK_Electric_Electronics.dto.CategoryRequest;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import org.springframework.stereotype.Component;

@Component
public class CategoryValidator {

    public String validateAndNormalizeName(CategoryRequest request) {
        String name = request != null ? StringUtils.trimToNull(request.name()) : null;
        if (name == null || name.length() < 2) {
            throw new BadRequestException("Category name must be at least 2 characters");
        }
        if (name.length() > 100) {
            throw new BadRequestException("Category name cannot exceed 100 characters");
        }
        if (request.description() != null && request.description().trim().length() > 250) {
            throw new BadRequestException("Category description cannot exceed 250 characters");
        }
        return name;
    }
}
