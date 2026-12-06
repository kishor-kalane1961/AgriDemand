package com.agridemand.backend.dashboard.service;

import com.agridemand.backend.dashboard.dto.DashboardDto.*;
import com.agridemand.backend.dashboard.repository.DashboardRepository;
import com.agridemand.backend.dashboard.repository.DashboardRepository.Scope;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.stream.IntStream;

@Service
@Transactional(readOnly = true)
public class DashboardService {
    public enum Period { DAILY, WEEKLY, MONTHLY, YEARLY }
    private static final ZoneId REPORT_ZONE = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter MONTH = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);
    private static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("dd MMM", Locale.ENGLISH);
    private static final DateTimeFormatter HOUR = DateTimeFormatter.ofPattern("HH:mm", Locale.ENGLISH);
    private final DashboardRepository data;

    public DashboardService(DashboardRepository data) {
        this.data = data;
    }

    public Farmer farmer(String email) {
        return new Farmer(data.farm(email), data.cropStats(email), data.recentCrops(email), data.marketplace(LocalDate.now()),
                data.requirements(email), data.enquiries(email, Scope.FARMER), data.orders(email, Scope.FARMER, null, null),
                data.recentOrders(email, Scope.FARMER));
    }

    public Shop shop(String email) {
        var today = LocalDate.now(REPORT_ZONE);
        var range = Range.forPeriod(Period.MONTHLY, today);
        var sales = sales(email, range);
        return new Shop(data.inventory(email, LocalDate.now()), data.enquiries(email, Scope.SHOP),
                data.orders(email, Scope.SHOP, null, null), sales.total(),
                data.categorySales(email, range.start(), range.end()), sales.trend(), data.restock(email),
                data.recentOrders(email, Scope.SHOP));
    }

    public ShopAnalytics shopAnalytics(String email, Period period) {
        var today = LocalDate.now(REPORT_ZONE);
        var range = Range.forPeriod(period, today);
        var sales = sales(email, range);
        return new ShopAnalytics(range.from(), today, sales.total(), sales.trend(),
                data.productSales(email, range.start(), range.end()), data.categorySales(email, range.start(), range.end()),
                data.orders(email, Scope.SHOP, range.start(), range.end()), data.stockByCategory(email),
                data.inventory(email, LocalDate.now()));
    }

    public Admin admin() {
        return new Admin(data.accounts(), data.verifications(), data.categories(), data.products(), data.crops(),
                data.orders(null, Scope.ADMIN, null, null), data.completedTrade(), data.cropAcreage(), data.regionalAcreage(),
                data.productsByCategory(), activity(), data.pendingShops(), data.recentRegistrations());
    }

    private Sales sales(String email, Range range) {
        var totals = new LinkedHashMap<String, BigDecimal>();
        for (var time = range.from.atStartOfDay(REPORT_ZONE); time.toInstant().isBefore(range.end); time = range.next(time)) {
            totals.put(range.bucket(time), BigDecimal.ZERO);
        }
        try (var results = data.completedSales(email, range.start(), range.end())) {
            results.forEach(row -> totals.merge(range.bucket(row.instant().atZone(REPORT_ZONE)), row.amount(), BigDecimal::add));
        }
        return new Sales(totals.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add),
                totals.entrySet().stream().map(entry -> new Measure(entry.getKey(), entry.getValue())).toList());
    }

    private List<Activity> activity() {
        var today = LocalDate.now(REPORT_ZONE);
        var first = YearMonth.from(today).minusMonths(5);
        var start = first.atDay(1).atStartOfDay(REPORT_ZONE);
        var end = today.plusDays(1).atStartOfDay(REPORT_ZONE);
        var registrations = new long[6];
        var orders = new long[6];
        try (var records = data.registrationTimes(start.toLocalDateTime(), end.toLocalDateTime())) {
            records.forEach(date -> registrations[(int) ChronoUnit.MONTHS.between(first, YearMonth.from(date))]++);
        }
        try (var records = data.orderTimes(start.toInstant(), end.toInstant())) {
            records.forEach(date -> orders[(int) ChronoUnit.MONTHS.between(first, YearMonth.from(date.atZone(REPORT_ZONE)))]++);
        }
        return IntStream.range(0, 6).mapToObj(index -> new Activity(first.plusMonths(index).format(MONTH),
                registrations[index], orders[index])).toList();
    }

    private record Sales(BigDecimal total, List<Measure> trend) {}

    private record Range(Period period, LocalDate from, Instant start, Instant end) {
        static Range forPeriod(Period period, LocalDate today) {
            var from = switch (period) {
                case DAILY -> today;
                case WEEKLY -> today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
                case MONTHLY -> today.withDayOfMonth(1);
                case YEARLY -> today.withDayOfYear(1);
            };
            return new Range(period, from, from.atStartOfDay(REPORT_ZONE).toInstant(),
                    today.plusDays(1).atStartOfDay(REPORT_ZONE).toInstant());
        }

        ZonedDateTime next(ZonedDateTime time) {
            return switch (period) {
                case DAILY -> time.plusHours(1);
                case WEEKLY, MONTHLY -> time.plusDays(1);
                case YEARLY -> time.plusMonths(1);
            };
        }

        String bucket(ZonedDateTime time) {
            return switch (period) {
                case DAILY -> time.truncatedTo(ChronoUnit.HOURS).format(HOUR);
                case WEEKLY, MONTHLY -> time.format(DAY);
                case YEARLY -> time.format(MONTH);
            };
        }
    }
}
