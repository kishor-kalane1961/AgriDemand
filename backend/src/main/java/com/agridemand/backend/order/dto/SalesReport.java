package com.agridemand.backend.order.dto;

import com.agridemand.backend.order.entity.PurchaseOrder.Status;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

public record SalesReport(BigDecimal today, BigDecimal week, BigDecimal month, BigDecimal financialYear,
                          Map<String, BigDecimal> categorySales, List<OrderDto> orders) {
    private static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");

    public static SalesReport from(List<OrderDto> completed) {
        LocalDate today = LocalDate.now(INDIA);
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate monthStart = today.withDayOfMonth(1);
        LocalDate financialYearStart = today.withMonth(4).withDayOfMonth(1);
        if (today.isBefore(financialYearStart)) financialYearStart = financialYearStart.minusYears(1);

        BigDecimal dailyTotal = BigDecimal.ZERO;
        BigDecimal weeklyTotal = BigDecimal.ZERO;
        BigDecimal monthlyTotal = BigDecimal.ZERO;
        BigDecimal yearlyTotal = BigDecimal.ZERO;
        Map<String, BigDecimal> categories = new TreeMap<>();
        for (var order : completed) {
            var date = order.trackingSteps().stream().filter(step -> step.status() == Status.COMPLETED)
                    .findFirst().orElseThrow().recordedAt().atZone(INDIA).toLocalDate();
            if (date.equals(today)) dailyTotal = dailyTotal.add(order.totalAmount());
            if (!date.isBefore(weekStart)) weeklyTotal = weeklyTotal.add(order.totalAmount());
            if (!date.isBefore(monthStart)) {
                monthlyTotal = monthlyTotal.add(order.totalAmount());
                order.items().forEach(item -> categories.merge(item.category(), item.total(), BigDecimal::add));
            }
            if (!date.isBefore(financialYearStart)) yearlyTotal = yearlyTotal.add(order.totalAmount());
        }
        return new SalesReport(dailyTotal, weeklyTotal, monthlyTotal, yearlyTotal, categories, completed);
    }
}
