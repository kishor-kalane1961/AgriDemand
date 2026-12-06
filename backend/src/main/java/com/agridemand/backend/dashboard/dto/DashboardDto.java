package com.agridemand.backend.dashboard.dto;

import com.agridemand.backend.enquiry.entity.Enquiry;
import com.agridemand.backend.order.entity.PurchaseOrder.Status;
import com.agridemand.backend.requirement.entity.FarmerRequirement;
import com.agridemand.backend.shop.entity.ShopProfile.VerificationStatus;
import com.agridemand.backend.user.enums.Role;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class DashboardDto {
    private DashboardDto() {}

    public record Measure(String label, Number value) {}
    public record AccountGroup(Role role, Boolean enabled, Long total) {}
    public record CropStats(Long crops, Long active, Double acreage) {}
    public record Crop(Long id, String name, String variety, String season, String stage, Double acres, LocalDate harvest, String health) {}
    public record Farm(String name, String village, String district, String state, Double acres) {}
    public record ProductPreview(Long id, String name, String category, String shopName, String image,
                                 BigDecimal price, Integer quantity, String unit, Integer threshold) {}
    public record Inventory(Long products, Long lowStock, Long outOfStock, Long expiring, Long expired, BigDecimal value) {}
    public record OrderCount(Status status, Long total) {}
    public record EnquiryCount(Enquiry.Status status, Long total) {}
    public record RequirementCount(FarmerRequirement.Status status, Long total) {}
    public record VerificationCount(VerificationStatus status, Long total) {}
    public record RecentOrder(Long id, String farmer, String shop, String product, Status status, BigDecimal amount, Instant date) {}
    public record RecentRegistration(Long id, String name, Role role, LocalDateTime date) {}
    public record PendingShop(Long id, String name, String district) {}
    public record Sale(Instant instant, BigDecimal amount) {}
    public record Activity(String label, long registrations, long orders) {}

    public record Farmer(Farm profile, CropStats cropStats, List<Crop> crops, List<ProductPreview> products,
                         List<RequirementCount> requirements, List<EnquiryCount> enquiries, List<OrderCount> orders,
                         List<RecentOrder> recentOrders) {}

    public record Shop(Inventory inventory, List<EnquiryCount> enquiries, List<OrderCount> orders, BigDecimal monthlySales,
                       List<Measure> monthlyCategorySales, List<Measure> salesTrend,
                       List<ProductPreview> restock, List<RecentOrder> recentOrders) {}

    public record ShopAnalytics(LocalDate from, LocalDate through, BigDecimal completedSales, List<Measure> salesTrend,
                                List<Measure> productSales, List<Measure> categorySales, List<OrderCount> orders,
                                List<Measure> stockByCategory, Inventory inventory) {}

    public record Admin(List<AccountGroup> accounts, List<VerificationCount> verification, long categories, long products,
                        long crops, List<OrderCount> orders, BigDecimal completedTrade, List<Measure> cropAcreage,
                        List<Measure> regionalAcreage, List<Measure> productsByCategory, List<Activity> activity,
                        List<PendingShop> pendingShops, List<RecentRegistration> recentRegistrations) {}
}
