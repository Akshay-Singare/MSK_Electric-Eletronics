package com.example.MSK_Electric_Electronics.service.report;

import com.example.MSK_Electric_Electronics.dto.ReportResponse;
import com.example.MSK_Electric_Electronics.entity.Customer;
import com.example.MSK_Electric_Electronics.entity.Payment;
import com.example.MSK_Electric_Electronics.entity.Sale;
import com.example.MSK_Electric_Electronics.entity.StockTransaction;
import com.example.MSK_Electric_Electronics.enums.PaymentMode;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import static com.example.MSK_Electric_Electronics.service.report.ReportMath.bucketKey;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.calcGrowthPct;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.computeSaleCogs;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.formatLabel;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.safe;
import static com.example.MSK_Electric_Electronics.service.report.ReportMath.scale;

@Component
public class ReportBreakdownAggregator {

    public PeriodTotals aggregatePeriods(
            List<Sale> sales,
            List<StockTransaction> purchases,
            String period
    ) {
        Map<String, BucketAccumulator> buckets = new TreeMap<>();

        for (Sale sale : sales) {
            String key = bucketKey(sale.getSaleDate().toLocalDate(), period);
            BucketAccumulator acc = buckets.computeIfAbsent(key, k -> new BucketAccumulator(formatLabel(k, period)));
            acc.billCount++;
            acc.sales = acc.sales.add(safe(sale.getTotalAmount()));
            acc.collected = acc.collected.add(safe(sale.getPaidAmount()));
            acc.pending = acc.pending.add(safe(sale.getPendingAmount()));
            acc.cogs = acc.cogs.add(computeSaleCogs(sale));
        }

        for (StockTransaction tx : purchases) {
            String key = bucketKey(tx.getTransactionDate().toLocalDate(), period);
            BucketAccumulator acc = buckets.computeIfAbsent(key, k -> new BucketAccumulator(formatLabel(k, period)));
            acc.stockExpense = acc.stockExpense.add(safe(tx.getTotalAmount()));
        }

        long totalBills = 0;
        BigDecimal totalSales = BigDecimal.ZERO;
        BigDecimal totalCollected = BigDecimal.ZERO;
        BigDecimal totalPending = BigDecimal.ZERO;
        BigDecimal totalStockExpense = BigDecimal.ZERO;
        BigDecimal totalCogs = BigDecimal.ZERO;
        BigDecimal prevSales = null;
        BigDecimal prevProfit = null;

        List<ReportResponse.ReportRow> rows = new ArrayList<>();
        for (Map.Entry<String, BucketAccumulator> entry : buckets.entrySet()) {
            BucketAccumulator acc = entry.getValue();
            BigDecimal rowSales = scale(acc.sales);
            BigDecimal rowCollected = scale(acc.collected);
            BigDecimal rowPending = scale(acc.pending);
            BigDecimal rowExpense = scale(acc.stockExpense);
            BigDecimal rowCogs = scale(acc.cogs);
            BigDecimal rowGrossProfit = scale(rowSales.subtract(rowCogs));
            BigDecimal rowNetCash = scale(rowCollected.subtract(rowExpense));

            rows.add(new ReportResponse.ReportRow(
                    entry.getKey(),
                    acc.label,
                    acc.billCount,
                    rowSales,
                    rowCollected,
                    rowPending,
                    rowExpense,
                    rowCogs,
                    rowGrossProfit,
                    rowNetCash,
                    calcGrowthPct(rowSales, prevSales),
                    calcGrowthPct(rowGrossProfit, prevProfit)
            ));

            prevSales = rowSales;
            prevProfit = rowGrossProfit;
            totalBills += acc.billCount;
            totalSales = totalSales.add(rowSales);
            totalCollected = totalCollected.add(rowCollected);
            totalPending = totalPending.add(rowPending);
            totalStockExpense = totalStockExpense.add(rowExpense);
            totalCogs = totalCogs.add(rowCogs);
        }

        return new PeriodTotals(
                totalBills,
                scale(totalSales),
                scale(totalCollected),
                scale(totalPending),
                scale(totalStockExpense),
                scale(totalCogs),
                rows
        );
    }

    public PaymentAndCustomerAggregates aggregatePaymentsAndCustomers(
            List<Sale> sales,
            BigDecimal totalPending
    ) {
        PaymentTotals paymentTotals = new PaymentTotals();
        Map<Long, CustomerAccumulator> byCustomer = new LinkedHashMap<>();

        for (Sale sale : sales) {
            Customer customer = sale.getCustomer();
            CustomerAccumulator ca = byCustomer.computeIfAbsent(customer.getId(), id -> new CustomerAccumulator(customer));

            BigDecimal saleTotal = safe(sale.getTotalAmount());
            BigDecimal salePaid = safe(sale.getPaidAmount());
            BigDecimal salePending = safe(sale.getPendingAmount());
            BigDecimal saleProfit = saleTotal.subtract(computeSaleCogs(sale));

            ca.billCount++;
            ca.totalSales = ca.totalSales.add(saleTotal);
            ca.totalPaid = ca.totalPaid.add(salePaid);
            ca.pendingAmount = ca.pendingAmount.add(salePending);
            ca.profit = ca.profit.add(saleProfit);
            ca.billNumbers.add(sale.getBillNumber());

            if (sale.getPayments() != null && !sale.getPayments().isEmpty()) {
                for (Payment payment : sale.getPayments()) {
                    recordPaymentAmount(payment.getPaymentMode(), safe(payment.getAmount()), paymentTotals, ca);
                }
            } else if (salePaid.compareTo(BigDecimal.ZERO) > 0) {
                recordPaymentAmount(sale.getPaymentMode(), salePaid, paymentTotals, ca);
            }
        }

        List<ReportResponse.CustomerReportRow> customerRows = byCustomer.values().stream()
                .map(ca -> new ReportResponse.CustomerReportRow(
                        ca.customerId,
                        ca.customerName,
                        ca.customerMobile,
                        ca.customerAddress,
                        ca.billCount,
                        scale(ca.totalSales),
                        scale(ca.cashPaid),
                        scale(ca.upiPaid),
                        scale(ca.cardPaid),
                        scale(ca.otherPaid),
                        scale(ca.totalPaid),
                        scale(ca.pendingAmount),
                        scale(ca.profit),
                        ca.billNumbers
                ))
                .sorted(Comparator.comparing(ReportResponse.CustomerReportRow::totalSales).reversed())
                .toList();

        ReportResponse.PaymentModeBreakdown breakdown = new ReportResponse.PaymentModeBreakdown(
                scale(paymentTotals.cash),
                scale(paymentTotals.upi),
                scale(paymentTotals.card),
                scale(paymentTotals.other),
                scale(totalPending)
        );

        return new PaymentAndCustomerAggregates(breakdown, customerRows);
    }

    private void recordPaymentAmount(
            PaymentMode mode,
            BigDecimal amount,
            PaymentTotals paymentTotals,
            CustomerAccumulator customerAccumulator
    ) {
        if (mode == PaymentMode.UPI) {
            paymentTotals.upi = paymentTotals.upi.add(amount);
            customerAccumulator.upiPaid = customerAccumulator.upiPaid.add(amount);
        } else if (mode == PaymentMode.CARD) {
            paymentTotals.card = paymentTotals.card.add(amount);
            customerAccumulator.cardPaid = customerAccumulator.cardPaid.add(amount);
        } else if (mode == PaymentMode.OTHER) {
            paymentTotals.other = paymentTotals.other.add(amount);
            customerAccumulator.otherPaid = customerAccumulator.otherPaid.add(amount);
        } else {
            paymentTotals.cash = paymentTotals.cash.add(amount);
            customerAccumulator.cashPaid = customerAccumulator.cashPaid.add(amount);
        }
    }

    public record PeriodTotals(
            long totalBills,
            BigDecimal totalSales,
            BigDecimal totalCollected,
            BigDecimal totalPending,
            BigDecimal totalStockExpense,
            BigDecimal totalCogs,
            List<ReportResponse.ReportRow> rows
    ) {
    }

    public record PaymentAndCustomerAggregates(
            ReportResponse.PaymentModeBreakdown paymentBreakdown,
            List<ReportResponse.CustomerReportRow> customerRows
    ) {
    }

    private static final class PaymentTotals {
        BigDecimal cash = BigDecimal.ZERO;
        BigDecimal upi = BigDecimal.ZERO;
        BigDecimal card = BigDecimal.ZERO;
        BigDecimal other = BigDecimal.ZERO;
    }

    private static final class BucketAccumulator {
        final String label;
        long billCount = 0;
        BigDecimal sales = BigDecimal.ZERO;
        BigDecimal collected = BigDecimal.ZERO;
        BigDecimal pending = BigDecimal.ZERO;
        BigDecimal stockExpense = BigDecimal.ZERO;
        BigDecimal cogs = BigDecimal.ZERO;

        BucketAccumulator(String label) {
            this.label = label;
        }
    }

    private static final class CustomerAccumulator {
        final Long customerId;
        final String customerName;
        final String customerMobile;
        final String customerAddress;
        long billCount = 0;
        BigDecimal totalSales = BigDecimal.ZERO;
        BigDecimal cashPaid = BigDecimal.ZERO;
        BigDecimal upiPaid = BigDecimal.ZERO;
        BigDecimal cardPaid = BigDecimal.ZERO;
        BigDecimal otherPaid = BigDecimal.ZERO;
        BigDecimal totalPaid = BigDecimal.ZERO;
        BigDecimal pendingAmount = BigDecimal.ZERO;
        BigDecimal profit = BigDecimal.ZERO;
        final List<String> billNumbers = new ArrayList<>();

        CustomerAccumulator(Customer c) {
            this.customerId = c.getId();
            this.customerName = c.getName();
            this.customerMobile = c.getMobile();
            this.customerAddress = c.getAddress();
        }
    }
}
