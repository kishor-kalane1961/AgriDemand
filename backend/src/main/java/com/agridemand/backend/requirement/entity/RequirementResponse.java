package com.agridemand.backend.requirement.entity;

import com.agridemand.backend.shop.entity.ShopProfile;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "requirement_responses")
@Getter @NoArgsConstructor
public class RequirementResponse {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "requirement_id", nullable = false)
    private FarmerRequirement requirement;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shop_id", nullable = false)
    private ShopProfile shop;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal quotePrice;
    @Column(nullable = false)
    private LocalDate availableDate;
    @Column(length = 1000)
    private String notes;
    @Column(nullable = false)
    private Instant createdAt;
}
