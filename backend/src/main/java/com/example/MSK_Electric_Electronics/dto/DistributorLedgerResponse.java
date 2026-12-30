package com.example.MSK_Electric_Electronics.dto;

import java.util.List;

public record DistributorLedgerResponse(
        DistributorDto distributor,
        List<StockTransactionResponse> stockEntries,
        List<DistributorPaymentDto> payments
) {
}
