package com.example.MSK_Electric_Electronics.dto;

public record UpdateAdminProfileResponse(
        AdminProfileDto profile,
        String token
) {
}
