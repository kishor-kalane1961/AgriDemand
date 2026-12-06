package com.agridemand.backend.requirement.entity;

import com.agridemand.backend.product.entity.ProductCategory;
import com.agridemand.backend.user.entity.User;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "farmer_requirements", indexes = @Index(columnList = "farmer_id,created_at"))
@Getter @Setter @NoArgsConstructor
public class FarmerRequirement {
    public enum Status { PENDING, RESPONDED, FULFILLED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;
    @Column(nullable = false, length = 150)
    private String product;
    @Column(nullable = false, length = 100)
    private String category;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private ProductCategory productCategory;
    @Column(nullable = false, precision = 9, scale = 0)
    private BigDecimal requiredQuantity;
    @Column(nullable = false, length = 40)
    private String unit;
    @Column(nullable = false)
    private LocalDate requiredDate;
    @Column(length = 150)
    private String crop;
    @Column(length = 1000)
    private String additionalMessage;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Status status = Status.PENDING;
    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
