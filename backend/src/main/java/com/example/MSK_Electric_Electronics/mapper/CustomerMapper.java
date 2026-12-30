package com.example.MSK_Electric_Electronics.mapper;

import com.example.MSK_Electric_Electronics.dto.CustomerDto;
import com.example.MSK_Electric_Electronics.entity.Customer;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class CustomerMapper {

    public CustomerDto toDto(
            Customer c,
            long totalBills,
            BigDecimal totalPurchased,
            BigDecimal pendingBalance
    ) {
        return new CustomerDto(
                c.getId(),
                c.getName(),
                c.getMobile(),
                c.getAddress(),
                c.getNotes(),
                totalBills,
                totalPurchased != null ? totalPurchased : BigDecimal.ZERO,
                pendingBalance != null ? pendingBalance : BigDecimal.ZERO,
                c.getCreatedAt(),
                c.getUpdatedAt()
        );
    }
}
