package com.example.MSK_Electric_Electronics.dto;

public record AdminProfileDto(
        Long id,
        String username,
        String role,
        String fullName,
        String phone,
        String email
) {
}
