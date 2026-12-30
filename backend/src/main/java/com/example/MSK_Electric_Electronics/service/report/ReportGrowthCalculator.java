package com.example.MSK_Electric_Electronics.service.report;

import com.example.MSK_Electric_Electronics.dto.ReportResponse;
import com.example.MSK_Electric_Electronics.entity.Product;
import com.example.MSK_Electric_Electronics.entity.Sale;
import com.example.MSK_Electric_Electronics.repository.ProductRepository;
import com.example.MSK_Electric_Electronics.repository.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import static com.example.MSK_Electric_Electronics.service.report.ReportMath.calcGrowthPct;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.computeSaleCogs;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.safe;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.scale;

@Component
@RequiredArgsConstructor
public class ReportGrowthCalculator {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;

    public ReportResponse.GrowthSummary computeGrowthSummary(LocalDate today) {
        LocalDate thisWeekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate lastWeekStart = thisWeekStart.minusWeeks(1);
        LocalDate thisMonthStart = today.withDayOfMonth(1);
        LocalDate lastMonthStart = thisMonthStart.minusMonths(1);

        ReportResponse.PeriodGrowth daily = comparePeriods(
                "Today vs Yesterday",
                today, today,
                today.minusDays(1), today.minusDays(1)
        );
        ReportResponse.PeriodGrowth weekly = comparePeriods(
                "This Week vs Last Week",
                thisWeekStart, thisWeekStart.plusDays(6),
                lastWeekStart, lastWeekStart.plusDays(6)
        );
        ReportResponse.PeriodGrowth monthly = comparePeriods(
                "This Month vs Last Month",
                thisMonthStart, today,
                lastMonthStart, thisMonthStart.minusDays(1)
        );

        return new ReportResponse.GrowthSummary(daily, weekly, monthly);
    }

    public ReportResponse.RemainingStockSummary computeRemainingStock() {
        List<Product> products = productRepository.findByActiveTrueOrderByNameAsc();
        BigDecimal unitsRemaining = BigDecimal.ZERO;
        BigDecimal valueAtCost = BigDecimal.ZERO;
        BigDecimal potentialSalesValue = BigDecimal.ZERO;
        long lowStockCount = 0;
        long outOrNegativeCount = 0;

        for (Product p : products) {
            BigDecimal qty = safe(p.getStockQty());
            if (qty.compareTo(BigDecimal.ZERO) > 0) {
                unitsRemaining = unitsRemaining.add(qty);
                valueAtCost = valueAtCost.add(qty.multiply(safe(p.getPurchasePrice())));
                potentialSalesValue = potentialSalesValue.add(qty.multiply(safe(p.getSellingPrice())));
            }
            if (qty.compareTo(BigDecimal.ZERO) <= 0) {
                outOrNegativeCount++;
            } else if (qty.compareTo(safe(p.getLowStockThreshold())) <= 0) {
                lowStockCount++;
            }
        }

        return new ReportResponse.RemainingStockSummary(
                products.size(),
                unitsRemaining.setScale(3, RoundingMode.HALF_UP).stripTrailingZeros(),
                scale(valueAtCost),
                scale(potentialSalesValue),
                scale(potentialSalesValue.subtract(valueAtCost)),
                lowStockCount,
                outOrNegativeCount
        );
    }

    private ReportResponse.PeriodGrowth comparePeriods(
            String label,
            LocalDate currentFrom,
            LocalDate currentTo,
            LocalDate previousFrom,
            LocalDate previousTo
    ) {
        SalesProfit current = sumSalesAndProfit(currentFrom, currentTo);
        SalesProfit previous = sumSalesAndProfit(previousFrom, previousTo);

        return new ReportResponse.PeriodGrowth(
                label,
                current.sales(),
                previous.sales(),
                calcGrowthPct(current.sales(), previous.sales()),
                current.profit(),
                previous.profit(),
                calcGrowthPct(current.profit(), previous.profit())
        );
    }

    private SalesProfit sumSalesAndProfit(LocalDate from, LocalDate to) {
        List<Sale> sales = saleRepository
                .findBySaleDateGreaterThanEqualAndSaleDateLessThanOrderBySaleDateAsc(
                        from.atStartOfDay(), to.plusDays(1).atStartOfDay()
                );
        BigDecimal totalSales = BigDecimal.ZERO;
        BigDecimal totalCogs = BigDecimal.ZERO;
        for (Sale sale : sales) {
            totalSales = totalSales.add(safe(sale.getTotalAmount()));
            totalCogs = totalCogs.add(computeSaleCogs(sale));
        }
        return new SalesProfit(scale(totalSales), scale(totalSales.subtract(totalCogs)));
    }

    private record SalesProfit(BigDecimal sales, BigDecimal profit) {
    }
}
