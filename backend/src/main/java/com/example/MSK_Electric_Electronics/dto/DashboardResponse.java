package com.example.MSK_Electric_Electronics.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        BigDecimal todaySales,
        long todayBillCount,
        BigDecimal todayStockExpense,
        BigDecimal totalStockExpense,
        BigDecimal inventoryValueAtCost,
        BigDecimal totalPendingAmount,
        long totalProducts,
        long totalCustomers,
        long lowStockCount,
        long negativeStockCount,
        List<ProductDto> lowStockProducts,
        List<SaleResponse> recentSales
) {
}
