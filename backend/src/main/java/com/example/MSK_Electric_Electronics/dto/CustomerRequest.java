package com.example.MSK_Electric_Electronics.dto;

public record CustomerRequest(
        String name,
        String mobile,
        String address,
        String notes
) {
}
