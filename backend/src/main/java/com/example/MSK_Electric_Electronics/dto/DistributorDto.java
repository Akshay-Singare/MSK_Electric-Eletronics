package com.example.MSK_Electric_Electronics.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record DistributorDto(
        Long id,
        String name,
        String phone,
        String address,
        String gstNumber,
        String notes,
        long stockEntriesCount,
        BigDecimal totalPurchased,
        BigDecimal totalPaid,
        BigDecimal remainingBalance,
        LocalDateTime createdAt
) {
}
