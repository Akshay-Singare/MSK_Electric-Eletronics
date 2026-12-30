package com.example.MSK_Electric_Electronics.dto;

public record UpdateAdminProfileRequest(
        String username,
        String fullName,
        String phone,
        String email
) {
}
