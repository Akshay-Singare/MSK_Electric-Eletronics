package com.example.MSK_Electric_Electronics.dto;

public record DistributorRequest(
        String name,
        String phone,
        String address,
        String gstNumber,
        String notes
) {
}
