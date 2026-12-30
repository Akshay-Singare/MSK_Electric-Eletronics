package com.example.MSK_Electric_Electronics.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record ReportResponse(
        String period,
        LocalDate fromDate,
        LocalDate toDate,
        long totalBills,
        BigDecimal totalSales,
        BigDecimal totalCollected,
        BigDecimal totalPending,
        BigDecimal totalStockExpense,
        BigDecimal totalCogs,
        BigDecimal grossProfit,
        BigDecimal netCashFlow,
        GrowthSummary growthSummary,
        RemainingStockSummary remainingStock,
        PaymentModeBreakdown paymentBreakdown,
        List<CustomerReportRow> customerRows,
        List<ReportRow> rows
) {
    public record ReportRow(
            String key,
            String label,
            long billCount,
            BigDecimal sales,
            BigDecimal collected,
            BigDecimal pending,
            BigDecimal stockExpense,
            BigDecimal cogs,
            BigDecimal grossProfit,
            BigDecimal netCashFlow,
            BigDecimal salesGrowthPct,
            BigDecimal profitGrowthPct
    ) {
    }

    public record PeriodGrowth(
            String label,
            BigDecimal currentSales,
            BigDecimal previousSales,
            BigDecimal salesGrowthPct,
            BigDecimal currentProfit,
            BigDecimal previousProfit,
            BigDecimal profitGrowthPct
    ) {
    }

    public record GrowthSummary(
            PeriodGrowth daily,
            PeriodGrowth weekly,
            PeriodGrowth monthly
    ) {
    }

    public record RemainingStockSummary(
            long totalActiveItems,
            BigDecimal totalUnitsRemaining,
            BigDecimal valueAtCost,
            BigDecimal potentialSalesValue,
            BigDecimal potentialProfit,
            long lowStockCount,
            long outOrNegativeCount
    ) {
    }

    public record PaymentModeBreakdown(
            BigDecimal cash,
            BigDecimal upi,
            BigDecimal card,
            BigDecimal other,
            BigDecimal creditPending
    ) {
    }

    public record CustomerReportRow(
            Long customerId,
            String customerName,
            String customerMobile,
            String customerAddress,
            long billCount,
            BigDecimal totalSales,
            BigDecimal cashPaid,
            BigDecimal upiPaid,
            BigDecimal cardPaid,
            BigDecimal otherPaid,
            BigDecimal totalPaid,
            BigDecimal pendingAmount,
            BigDecimal profit,
            List<String> billNumbers
    ) {
    }
}
