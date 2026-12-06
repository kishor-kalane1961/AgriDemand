package com.agridemand.backend.order.entity;

import com.agridemand.backend.enquiry.entity.Enquiry;
import com.agridemand.backend.shop.entity.ShopProfile;
import com.agridemand.backend.user.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.BatchSize;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders", indexes = {@Index(columnList = "farmer_id,created_at"), @Index(columnList = "shop_id,created_at")},
       uniqueConstraints = @UniqueConstraint(columnNames = {"farmer_id", "request_key"}))
@Getter @Setter
public class PurchaseOrder {
    public enum Status {
        PENDING, CONFIRMED, PROCESSING, READY, COMPLETED, CANCELLED;

        public boolean permits(Status next) {
            return switch (this) {
                case PENDING -> next == CONFIRMED || next == CANCELLED;
                case CONFIRMED -> next == PROCESSING || next == CANCELLED;
                case PROCESSING -> next == READY || next == CANCELLED;
                case READY -> next == COMPLETED || next == CANCELLED;
                case COMPLETED, CANCELLED -> false;
            };
        }
    }

    public enum Delivery { SHOP_PICKUP, FARM_DELIVERY }
    public enum PaymentMethod { CASH_ON_DELIVERY, UPI_ONLINE, KISAN_CREDIT_CARD }
    public enum PaymentStatus { PENDING, PAID }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shop_id", nullable = false)
    private ShopProfile shop;
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "enquiry_id", unique = true)
    private Enquiry enquiry;
    @Column(length = 36, updatable = false)
    private String requestKey;
    @Column(nullable = false, length = 100)
    private String farmerName;
    @Column(length = 20)
    private String farmerPhone;
    @Column(nullable = false, length = 150)
    private String shopName;
    @Column(nullable = false, length = 600)
    private String deliveryAddress;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status = Status.PENDING;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Delivery deliveryType;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 25)
    private PaymentMethod paymentMethod;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;
    @Column(nullable = false, precision = 23, scale = 2)
    private BigDecimal subtotal;
    @Column(nullable = false, precision = 8, scale = 2)
    private BigDecimal deliveryFee;
    @Column(nullable = false, precision = 23, scale = 2)
    private BigDecimal totalAmount;
    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @OneToMany(mappedBy = "order", cascade = CascadeType.PERSIST)
    @OrderBy("id ASC")
    @BatchSize(size = 64)
    private final List<OrderItem> items = new ArrayList<>();
    @OneToMany(mappedBy = "order", cascade = CascadeType.PERSIST)
    @OrderBy("id ASC")
    @BatchSize(size = 64)
    private final List<OrderTrackingEvent> tracking = new ArrayList<>();

    public void recordStatus(Status next) {
        status = next;
        tracking.add(new OrderTrackingEvent(this, next));
    }
}
