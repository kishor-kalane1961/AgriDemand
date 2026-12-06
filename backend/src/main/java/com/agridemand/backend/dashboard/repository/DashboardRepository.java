package com.agridemand.backend.dashboard.repository;

import com.agridemand.backend.dashboard.dto.DashboardDto.*;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Stream;

@Repository
public class DashboardRepository {
    public enum Scope {
        FARMER("o.farmer.email = :email"), SHOP("o.shop.user.email = :email"), ADMIN("1 = 1");
        private final String condition;

        Scope(String condition) {
            this.condition = condition;
        }
    }

    private static final String PRODUCT_PREVIEW = """
            select p.id, p.name, p.category.name, p.shop.shopName, p.image, p.price, p.availableQuantity,
                   p.unit, p.minStockThreshold from Product p
            """;
    private static final String COMPLETED_SALES = """
            where o.shop.user.email = :email and o.status = COMPLETED and e.status = COMPLETED
            and e.recordedAt >= :start and e.recordedAt < :end
            """;
    private final EntityManager em;

    public DashboardRepository(EntityManager em) {
        this.em = em;
    }

    public Farm farm(String email) {
        return em.createQuery("""
                select u.fullName, f.village, f.district, f.state, f.landholdingAcres
                from User u left join FarmerProfile f on f.user.id = u.id where u.email = :email
                """, Farm.class).setParameter("email", email).getSingleResult();
    }

    public CropStats cropStats(String email) {
        return em.createQuery("""
                select count(c), count(case when lower(c.cropStage) <> 'harvested' then 1 else null end),
                       coalesce(sum(c.farmAreaAcres), 0.0)
                from FarmerCrop c where c.farmer.email = :email
                """, CropStats.class).setParameter("email", email).getSingleResult();
    }

    public List<Crop> recentCrops(String email) {
        return em.createQuery("""
                select c.id, c.cropName, c.seedVariety, c.season, c.cropStage, c.farmAreaAcres, c.expectedHarvestDate, c.health
                from FarmerCrop c where c.farmer.email = :email order by c.createdAt desc, c.id desc
                """, Crop.class).setParameter("email", email).setMaxResults(4).getResultList();
    }

    public List<ProductPreview> marketplace(LocalDate today) {
        return em.createQuery(PRODUCT_PREVIEW + """
                where p.shop.user.enabled = true and p.availableQuantity > 0
                and (p.expiryDate is null or p.expiryDate >= :today) order by p.name, p.id
                """, ProductPreview.class).setParameter("today", today).setMaxResults(3).getResultList();
    }

    public List<ProductPreview> restock(String email) {
        return em.createQuery(PRODUCT_PREVIEW + """
                where p.shop.user.email = :email and p.availableQuantity <= p.minStockThreshold
                order by p.availableQuantity, p.name, p.id
                """, ProductPreview.class).setParameter("email", email).setMaxResults(3).getResultList();
    }

    public List<RequirementCount> requirements(String email) {
        return em.createQuery("""
                select r.status, count(r) from FarmerRequirement r where r.farmer.email = :email group by r.status
                """, RequirementCount.class).setParameter("email", email).getResultList();
    }

    public List<EnquiryCount> enquiries(String email, Scope scope) {
        String account = scope == Scope.FARMER ? "e.farmer.email" : "e.shop.user.email";
        return em.createQuery("select e.status, count(e) from Enquiry e where " + account
                + " = :email group by e.status", EnquiryCount.class).setParameter("email", email).getResultList();
    }

    public List<OrderCount> orders(String email, Scope scope, Instant start, Instant end) {
        String range = start == null ? "" : " and o.createdAt >= :start and o.createdAt < :end";
        var query = scoped("select o.status, count(o) from PurchaseOrder o where " + scope.condition
                + range + " group by o.status", OrderCount.class, scope, email);
        if (start != null) query.setParameter("start", start).setParameter("end", end);
        return query.getResultList();
    }

    public List<RecentOrder> recentOrders(String email, Scope scope) {
        return scoped("""
                select o.id, o.farmerName, o.shopName,
                       coalesce((select min(i.productName) from OrderItem i where i.order.id = o.id), ''),
                       o.status, o.totalAmount, o.createdAt
                from PurchaseOrder o where
                """ + scope.condition + " order by o.createdAt desc, o.id desc", RecentOrder.class, scope, email)
                .setMaxResults(5).getResultList();
    }

    public Inventory inventory(String email, LocalDate today) {
        return em.createQuery("""
                select count(p), count(case when p.availableQuantity <= p.minStockThreshold then 1 else null end),
                       count(case when p.availableQuantity = 0 then 1 else null end),
                       count(case when p.expiryDate >= :today and p.expiryDate <= :deadline then 1 else null end),
                       count(case when p.expiryDate < :today then 1 else null end),
                       coalesce(sum(p.price * p.availableQuantity), 0)
                from Product p where p.shop.user.email = :email
                """, Inventory.class).setParameter("email", email).setParameter("today", today)
                .setParameter("deadline", today.plusDays(30)).getSingleResult();
    }

    public List<Measure> stockByCategory(String email) {
        return em.createQuery("""
                select p.category.name, sum(p.price * p.availableQuantity)
                from Product p where p.shop.user.email = :email group by p.category.name order by 2 desc, 1
                """, Measure.class).setParameter("email", email).setMaxResults(10).getResultList();
    }

    public Stream<Sale> completedSales(String email, Instant start, Instant end) {
        return saleQuery("select e.recordedAt, o.totalAmount from OrderTrackingEvent e join e.order o "
                + COMPLETED_SALES, Sale.class, email, start, end).getResultStream();
    }

    public List<Measure> categorySales(String email, Instant start, Instant end) {
        return salesBreakdown("i.category", email, start, end);
    }

    public List<Measure> productSales(String email, Instant start, Instant end) {
        return salesBreakdown("i.productName", email, start, end);
    }

    private List<Measure> salesBreakdown(String label, String email, Instant start, Instant end) {
        return saleQuery("select " + label + ", sum(i.unitPrice * i.quantity) from OrderTrackingEvent e join e.order o join o.items i "
                + COMPLETED_SALES + " group by " + label + " order by 2 desc, 1", Measure.class, email, start, end)
                .setMaxResults(10).getResultList();
    }

    public List<AccountGroup> accounts() {
        return em.createQuery("""
                select u.role, u.enabled, count(u) from User u
                where u.role in (FARMER, SHOP_OWNER) group by u.role, u.enabled
                """, AccountGroup.class).getResultList();
    }

    public List<VerificationCount> verifications() {
        return em.createQuery("""
                select s.verificationStatus, count(s) from ShopProfile s group by s.verificationStatus
                """, VerificationCount.class).getResultList();
    }

    public List<PendingShop> pendingShops() {
        return em.createQuery("""
                select s.user.id, s.shopName, s.district from ShopProfile s
                where s.verificationStatus = PENDING order by s.user.createdAt, s.id
                """, PendingShop.class).setMaxResults(3).getResultList();
    }

    public long categories() {
        return em.createQuery("select count(c) from ProductCategory c", Long.class).getSingleResult();
    }

    public long products() {
        return em.createQuery("select count(p) from Product p", Long.class).getSingleResult();
    }

    public long crops() {
        return em.createQuery("select count(c) from FarmerCrop c", Long.class).getSingleResult();
    }

    public BigDecimal completedTrade() {
        return em.createQuery("""
                select coalesce(sum(o.totalAmount), 0) from PurchaseOrder o where o.status = COMPLETED
                """, BigDecimal.class).getSingleResult();
    }

    public List<Measure> cropAcreage() {
        return em.createQuery("""
                select c.cropName, sum(c.farmAreaAcres) from FarmerCrop c
                group by c.cropName order by 2 desc, 1
                """, Measure.class).setMaxResults(10).getResultList();
    }

    public List<Measure> regionalAcreage() {
        return em.createQuery("""
                select coalesce(f.district, 'Unknown district'), sum(c.farmAreaAcres) from FarmerCrop c
                left join FarmerProfile f on f.user.id = c.farmer.id
                group by coalesce(f.district, 'Unknown district') order by 2 desc, 1
                """, Measure.class).setMaxResults(10).getResultList();
    }

    public List<Measure> productsByCategory() {
        return em.createQuery("""
                select c.name, count(p) from ProductCategory c left join Product p on p.category.id = c.id
                group by c.id, c.name order by 2 desc, 1
                """, Measure.class).setMaxResults(10).getResultList();
    }

    public List<RecentRegistration> recentRegistrations() {
        return em.createQuery("""
                select u.id, u.fullName, u.role, u.createdAt from User u
                where u.role in (FARMER, SHOP_OWNER) order by u.createdAt desc, u.id desc
                """, RecentRegistration.class).setMaxResults(5).getResultList();
    }

    public Stream<LocalDateTime> registrationTimes(LocalDateTime start, LocalDateTime end) {
        return em.createQuery("""
                select u.createdAt from User u where u.role in (FARMER, SHOP_OWNER)
                and u.createdAt >= :start and u.createdAt < :end
                """, LocalDateTime.class).setParameter("start", start).setParameter("end", end).getResultStream();
    }

    public Stream<Instant> orderTimes(Instant start, Instant end) {
        return em.createQuery("""
                select o.createdAt from PurchaseOrder o where o.createdAt >= :start and o.createdAt < :end
                """, Instant.class).setParameter("start", start).setParameter("end", end).getResultStream();
    }

    private <T> TypedQuery<T> scoped(String jpql, Class<T> rowType, Scope scope, String email) {
        var query = em.createQuery(jpql, rowType);
        if (scope != Scope.ADMIN) query.setParameter("email", email);
        return query;
    }

    private <T> TypedQuery<T> saleQuery(String jpql, Class<T> rowType, String email, Instant start, Instant end) {
        return em.createQuery(jpql, rowType).setParameter("email", email)
                .setParameter("start", start).setParameter("end", end);
    }
}
