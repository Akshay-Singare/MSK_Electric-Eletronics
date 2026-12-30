package com.example.MSK_Electric_Electronics.service.report;

import com.example.MSK_Electric_Electronics.entity.Sale;
import com.example.MSK_Electric_Electronics.entity.SaleItem;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;

public final class ReportMath {

    private static final DateTimeFormatter DAILY_LABEL = DateTimeFormatter.ofPattern("dd MMM yyyy");
    private static final DateTimeFormatter WEEK_PART = DateTimeFormatter.ofPattern("dd MMM");
    private static final DateTimeFormatter MONTHLY_LABEL = DateTimeFormatter.ofPattern("MMM yyyy");
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private ReportMath() {
    }

    public static BigDecimal safe(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    public static BigDecimal scale(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal computeSaleCogs(Sale sale) {
        BigDecimal sum = BigDecimal.ZERO;
        for (SaleItem item : sale.getItems()) {
            BigDecimal unitCost = item.getUnitCost() != null
                    ? item.getUnitCost()
                    : (item.getProduct() != null ? safe(item.getProduct().getPurchasePrice()) : BigDecimal.ZERO);
            sum = sum.add(safe(item.getQuantity()).multiply(unitCost));
        }
        return sum;
    }

    public static BigDecimal calcGrowthPct(BigDecimal current, BigDecimal previous) {
        if (previous == null || previous.compareTo(BigDecimal.ZERO) == 0) {
            return null;
        }
        return current.subtract(previous)
                .multiply(HUNDRED)
                .divide(previous.abs(), 1, RoundingMode.HALF_UP);
    }

    public static String normalizePeriod(String periodParam) {
        if ("WEEKLY".equalsIgnoreCase(periodParam)) return "WEEKLY";
        if ("MONTHLY".equalsIgnoreCase(periodParam)) return "MONTHLY";
        return "DAILY";
    }

    public static LocalDate defaultFromDate(String period, LocalDate toDate) {
        return switch (period) {
            case "WEEKLY" -> toDate.minusWeeks(11).with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
            case "MONTHLY" -> toDate.minusMonths(5).withDayOfMonth(1);
            default -> toDate.minusDays(29);
        };
    }

    public static String bucketKey(LocalDate date, String period) {
        return switch (period) {
            case "WEEKLY" -> date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).toString();
            case "MONTHLY" -> YearMonth.from(date).toString();
            default -> date.toString();
        };
    }

    public static String formatLabel(String key, String period) {
        return switch (period) {
            case "WEEKLY" -> {
                LocalDate start = LocalDate.parse(key);
                yield start.format(WEEK_PART) + " – " + start.plusDays(6).format(WEEK_PART);
            }
            case "MONTHLY" -> YearMonth.parse(key).atDay(1).format(MONTHLY_LABEL);
            default -> LocalDate.parse(key).format(DAILY_LABEL);
        };
    }
}
