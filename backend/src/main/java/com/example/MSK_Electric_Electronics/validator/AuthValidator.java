package com.example.MSK_Electric_Electronics.validator;

import com.example.MSK_Electric_Electronics.dto.ChangePasswordRequest;
import com.example.MSK_Electric_Electronics.dto.UpdateAdminProfileRequest;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import org.springframework.stereotype.Component;

@Component
public class AuthValidator {

    public String validateProfileUpdate(UpdateAdminProfileRequest request) {
        String username = request != null ? StringUtils.trimToNull(request.username()) : null;
        if (username == null || username.length() < 3) {
            throw new BadRequestException("Username must be at least 3 characters");
        }
        if (!ValidationConstants.USERNAME_PATTERN.matcher(username).matches()) {
            throw new BadRequestException("Username may only contain letters, numbers, dot, underscore, or hyphen");
        }
        if (request.fullName() != null && request.fullName().trim().length() > 120) {
            throw new BadRequestException("Full name cannot exceed 120 characters");
        }
        String phone = StringUtils.trimToNull(request.phone());
        if (phone != null) {
            String digits = StringUtils.normalizeDigits(phone);
            if (!ValidationConstants.INDIAN_MOBILE_PATTERN.matcher(digits).matches()) {
                throw new BadRequestException("Enter a valid 10-digit Indian mobile number");
            }
        }
        String email = StringUtils.trimToNull(request.email());
        if (email != null && !ValidationConstants.EMAIL_PATTERN.matcher(email).matches()) {
            throw new BadRequestException("Enter a valid email address");
        }
        return username;
    }

    public void validatePasswordChange(ChangePasswordRequest request) {
        if (request == null
                || request.currentPassword() == null || request.currentPassword().isEmpty()
                || request.newPassword() == null || request.newPassword().isEmpty()) {
            throw new BadRequestException("Current password and new password are required");
        }
        if (request.newPassword().length() < ValidationConstants.MIN_PASSWORD_LENGTH) {
            throw new BadRequestException(
                    "New password must be at least " + ValidationConstants.MIN_PASSWORD_LENGTH + " characters"
            );
        }
        if (request.newPassword().equals(request.currentPassword())) {
            throw new BadRequestException("New password must be different from current password");
        }
        if (request.confirmPassword() != null && !request.newPassword().equals(request.confirmPassword())) {
            throw new BadRequestException("New password and confirm password do not match");
        }
    }
}
