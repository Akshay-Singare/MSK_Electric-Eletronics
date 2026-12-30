package com.example.MSK_Electric_Electronics.mapper;

import com.example.MSK_Electric_Electronics.dto.SaleResponse;
import com.example.MSK_Electric_Electronics.entity.Payment;
import com.example.MSK_Electric_Electronics.entity.Sale;
import com.example.MSK_Electric_Electronics.entity.SaleItem;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class SaleMapper {

    public SaleResponse toResponse(Sale sale) {
        String status = resolvePaymentStatus(sale.getPaidAmount(), sale.getPendingAmount());
        List<SaleResponse.SaleItemResponse> itemResponses = sale.getItems().stream()
                .map(this::toItemResponse)
                .toList();
        List<SaleResponse.PaymentResponse> paymentResponses = sale.getPayments().stream()
                .map(this::toPaymentResponse)
                .toList();

        return new SaleResponse(
                sale.getId(),
                sale.getBillNumber(),
                sale.getCustomer().getId(),
                sale.getCustomer().getName(),
                sale.getCustomer().getMobile(),
                sale.getCustomer().getAddress(),
                sale.getSaleDate(),
                sale.getTotalAmount(),
                sale.getPaidAmount(),
                sale.getPendingAmount(),
                sale.getPaymentMode(),
                status,
                sale.getNotes(),
                sale.getShareToken(),
                itemResponses,
                paymentResponses
        );
    }

    /**
     * Public-safe customer receipt view: strips internal stock counts & shortage actions.
     */
    public SaleResponse toPublicResponse(Sale sale) {
        String status = resolvePaymentStatus(sale.getPaidAmount(), sale.getPendingAmount());
        List<SaleResponse.SaleItemResponse> itemResponses = sale.getItems().stream()
                .map(item -> new SaleResponse.SaleItemResponse(
                        item.getId(),
                        null,
                        item.getProductName(),
                        item.getUnit(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        item.getLineTotal(),
                        null,
                        null,
                        null
                ))
                .toList();
        List<SaleResponse.PaymentResponse> paymentResponses = sale.getPayments().stream()
                .map(this::toPaymentResponse)
                .toList();

        return new SaleResponse(
                null,
                sale.getBillNumber(),
                null,
                sale.getCustomer().getName(),
                sale.getCustomer().getMobile(),
                sale.getCustomer().getAddress(),
                sale.getSaleDate(),
                sale.getTotalAmount(),
                sale.getPaidAmount(),
                sale.getPendingAmount(),
                sale.getPaymentMode(),
                status,
                sale.getNotes(),
                sale.getShareToken(),
                itemResponses,
                paymentResponses
        );
    }

    private SaleResponse.SaleItemResponse toItemResponse(SaleItem item) {
        return new SaleResponse.SaleItemResponse(
                item.getId(),
                item.getProduct().getId(),
                item.getProductName(),
                item.getUnit(),
                item.getQuantity(),
                item.getUnitPrice(),
                item.getLineTotal(),
                item.getShortageAction(),
                item.getStockBefore(),
                item.getStockAfter()
        );
    }

    private SaleResponse.PaymentResponse toPaymentResponse(Payment payment) {
        return new SaleResponse.PaymentResponse(
                payment.getId(),
                payment.getAmount(),
                payment.getPaymentMode(),
                payment.getPaidAt(),
                payment.getNote()
        );
    }

    private String resolvePaymentStatus(BigDecimal paidAmount, BigDecimal pendingAmount) {
        if (pendingAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return "PAID";
        }
        if (paidAmount.compareTo(BigDecimal.ZERO) > 0) {
            return "PARTIAL";
        }
        return "UNPAID";
    }
}
