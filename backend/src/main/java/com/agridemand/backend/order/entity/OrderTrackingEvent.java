package com.agridemand.backend.order.entity;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.Instant;

@Entity
@Table(name = "order_tracking_events")
@Getter @NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OrderTrackingEvent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private PurchaseOrder order;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PurchaseOrder.Status status;
    @Column(nullable = false, updatable = false)
    private Instant recordedAt = Instant.now();

    OrderTrackingEvent(PurchaseOrder order, PurchaseOrder.Status status) {
        this.order = order;
        this.status = status;
    }
}
