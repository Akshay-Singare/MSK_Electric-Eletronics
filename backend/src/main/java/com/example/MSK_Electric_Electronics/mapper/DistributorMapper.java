package com.example.MSK_Electric_Electronics.mapper;

import com.example.MSK_Electric_Electronics.dto.DistributorDto;
import com.example.MSK_Electric_Electronics.dto.DistributorPaymentDto;
import com.example.MSK_Electric_Electronics.entity.Distributor;
import com.example.MSK_Electric_Electronics.entity.DistributorPayment;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class DistributorMapper {

    public DistributorDto toDto(
            Distributor d,
            long stockEntriesCount,
            BigDecimal totalPurchased,
            BigDecimal totalPaid
    ) {
        BigDecimal purchased = scale(totalPurchased);
        BigDecimal paid = scale(totalPaid);
        BigDecimal remaining = scale(purchased.subtract(paid));

        return new DistributorDto(
                d.getId(),
                d.getName(),
                d.getPhone(),
                d.getAddress(),
                d.getGstNumber(),
                d.getNotes(),
                stockEntriesCount,
                purchased,
                paid,
                remaining,
                d.getCreatedAt()
        );
    }

    public DistributorPaymentDto toPaymentDto(DistributorPayment p) {
        return new DistributorPaymentDto(
                p.getId(),
                p.getDistributor().getId(),
                p.getDistributor().getName(),
                scale(p.getAmount()),
                p.getPaymentMode(),
                p.getPaidAt(),
                p.getReferenceNo(),
                p.getNote()
        );
    }

    private BigDecimal scale(BigDecimal value) {
        return (value != null ? value : BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }
}
