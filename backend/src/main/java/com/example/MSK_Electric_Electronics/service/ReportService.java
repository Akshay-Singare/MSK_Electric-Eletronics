package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.ReportResponse;
import com.example.MSK_Electric_Electronics.entity.Sale;
import com.example.MSK_Electric_Electronics.entity.StockTransaction;
import com.example.MSK_Electric_Electronics.enums.StockTransactionType;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.repository.SaleRepository;
import com.example.MSK_Electric_Electronics.repository.StockTransactionRepository;
import com.example.MSK_Electric_Electronics.service.report.ReportBreakdownAggregator;
import com.example.MSK_Electric_Electronics.service.report.ReportGrowthCalculator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static com.example.MSK_Electric_Electronics.service.report.ReportMath.defaultFromDate;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.normalizePeriod;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.scale;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final SaleRepository saleRepository;
    private final StockTransactionRepository stockTransactionRepository;
    private final ReportBreakdownAggregator breakdownAggregator;
    private final ReportGrowthCalculator growthCalculator;

    @Transactional(readOnly = true)
    public ReportResponse getReport(String periodParam, LocalDate fromParam, LocalDate toParam) {
        String period = normalizePeriod(periodParam);
        LocalDate today = LocalDate.now();
        LocalDate toDate = toParam != null ? toParam : today;
        LocalDate fromDate = fromParam != null ? fromParam : defaultFromDate(period, toDate);

        if (fromDate.isAfter(toDate)) {
            throw new BadRequestException("'From' date cannot be after 'To' date");
        }

        LocalDateTime start = fromDate.atStartOfDay();
        LocalDateTime endExclusive = toDate.plusDays(1).atStartOfDay();

        List<Sale> sales = saleRepository
                .findBySaleDateGreaterThanEqualAndSaleDateLessThanOrderBySaleDateAsc(start, endExclusive);
        List<StockTransaction> purchases = stockTransactionRepository
                .findByTypeAndTransactionDateGreaterThanEqualAndTransactionDateLessThanOrderByTransactionDateAsc(
                        StockTransactionType.PURCHASE_IN, start, endExclusive
                );

        ReportBreakdownAggregator.PeriodTotals totals = breakdownAggregator.aggregatePeriods(sales, purchases, period);
        ReportBreakdownAggregator.PaymentAndCustomerAggregates aggregates =
                breakdownAggregator.aggregatePaymentsAndCustomers(sales, totals.totalPending());

        return new ReportResponse(
                period,
                fromDate,
                toDate,
                totals.totalBills(),
                totals.totalSales(),
                totals.totalCollected(),
                totals.totalPending(),
                totals.totalStockExpense(),
                totals.totalCogs(),
                scale(totals.totalSales().subtract(totals.totalCogs())),
                scale(totals.totalCollected().subtract(totals.totalStockExpense())),
                growthCalculator.computeGrowthSummary(today),
                growthCalculator.computeRemainingStock(),
                aggregates.paymentBreakdown(),
                aggregates.customerRows(),
                totals.rows()
        );
    }
}
