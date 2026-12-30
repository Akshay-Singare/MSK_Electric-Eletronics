package com.example.MSK_Electric_Electronics.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CustomerDto(
        Long id,
        String name,
        String mobile,
        String address,
        String notes,
        long totalBills,
        BigDecimal totalPurchased,
        BigDecimal pendingBalance,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
