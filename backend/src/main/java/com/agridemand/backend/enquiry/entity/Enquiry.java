package com.agridemand.backend.enquiry.entity;

import com.agridemand.backend.product.entity.Product;
import com.agridemand.backend.shop.entity.ShopProfile;
import com.agridemand.backend.user.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import java.time.Instant;

@Entity
@Table(name = "enquiries", uniqueConstraints = @UniqueConstraint(columnNames = {"farmer_id", "request_key"}), indexes = {@Index(columnList = "farmer_id,created_at"), @Index(columnList = "shop_id,created_at")})
@Getter @Setter @NoArgsConstructor
public class Enquiry {
    public enum Status { PENDING, RESPONDED, CONVERTED_TO_ORDER }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shop_id", nullable = false)
    private ShopProfile shop;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    @OnDelete(action = OnDeleteAction.SET_NULL)
    private Product product;
    @Column(length = 36, updatable = false)
    private String requestKey;
    @Column(nullable = false, length = 150)
    private String productName;
    @Column(nullable = false, length = 40)
    private String unit;
    @Column(nullable = false)
    private int quantity;
    @Column(nullable = false, length = 1000)
    private String message;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 25)
    private Status status = Status.PENDING;
    @Column(length = 1000)
    private String responseMessage;
    private Instant responseDate;
    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
