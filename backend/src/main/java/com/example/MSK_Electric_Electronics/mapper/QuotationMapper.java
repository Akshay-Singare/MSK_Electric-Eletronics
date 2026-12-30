package com.example.MSK_Electric_Electronics.mapper;

import com.example.MSK_Electric_Electronics.dto.QuotationResponse;
import com.example.MSK_Electric_Electronics.entity.Quotation;
import com.example.MSK_Electric_Electronics.entity.QuotationItem;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class QuotationMapper {

    public QuotationResponse toResponse(Quotation quotation) {
        List<QuotationResponse.QuotationItemResponse> itemResponses = quotation.getItems().stream()
                .map(this::toItemResponse)
                .toList();

        return new QuotationResponse(
                quotation.getId(),
                quotation.getQuotationNumber(),
                quotation.getCustomerName(),
                quotation.getCustomerMobile(),
                quotation.getCustomerAddress(),
                quotation.getQuotationDate(),
                quotation.getTotalAmount(),
                quotation.getStatus(),
                quotation.getConvertedBillNumber(),
                quotation.getNotes(),
                quotation.getShareToken(),
                itemResponses
        );
    }

    /**
     * Public-safe customer quotation view: strips private wholesale purchasePrice.
     */
    public QuotationResponse toPublicResponse(Quotation quotation) {
        List<QuotationResponse.QuotationItemResponse> itemResponses = quotation.getItems().stream()
                .map(item -> new QuotationResponse.QuotationItemResponse(
                        item.getId(),
                        null,
                        item.getItemName(),
                        item.getUnit(),
                        item.getQuantity(),
                        item.getUnitPrice(),
                        null,
                        item.getLineTotal(),
                        item.getProduct() == null
                ))
                .toList();

        return new QuotationResponse(
                null,
                quotation.getQuotationNumber(),
                quotation.getCustomerName(),
                quotation.getCustomerMobile(),
                quotation.getCustomerAddress(),
                quotation.getQuotationDate(),
                quotation.getTotalAmount(),
                quotation.getStatus(),
                quotation.getConvertedBillNumber(),
                quotation.getNotes(),
                quotation.getShareToken(),
                itemResponses
        );
    }

    private QuotationResponse.QuotationItemResponse toItemResponse(QuotationItem item) {
        return new QuotationResponse.QuotationItemResponse(
                item.getId(),
                item.getProduct() != null ? item.getProduct().getId() : null,
                item.getItemName(),
                item.getUnit(),
                item.getQuantity(),
                item.getUnitPrice(),
                item.getProduct() != null ? item.getProduct().getPurchasePrice() : null,
                item.getLineTotal(),
                item.getProduct() == null
        );
    }
}
