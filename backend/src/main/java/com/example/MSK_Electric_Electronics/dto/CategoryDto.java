package com.example.MSK_Electric_Electronics.dto;

import java.time.LocalDateTime;

public record CategoryDto(
        Long id,
        String name,
        String description,
        long productCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
