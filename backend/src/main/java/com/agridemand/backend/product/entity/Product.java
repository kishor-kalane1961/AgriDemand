package com.agridemand.backend.product.entity;

import com.agridemand.backend.shop.entity.ShopProfile;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "products")
@Getter @Setter @NoArgsConstructor
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private ProductCategory category;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shop_id", nullable = false)
    private ShopProfile shop;

    @Column(nullable = false, length = 150)
    private String name;
    @Column(length = 2000)
    private String description;
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;
    @Column(nullable = false)
    private int availableQuantity;
    @Column(nullable = false)
    private int minStockThreshold;
    @Column(nullable = false, length = 40)
    private String unit;
    private LocalDate expiryDate;
    @Column(length = 1000)
    private String image;
    @Column(length = 500)
    private String suitableCrops;
    @Column(length = 150)
    private String manufacturer;
}
