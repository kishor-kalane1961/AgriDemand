package com.agridemand.backend.user.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "password_rate_limits")
public class PasswordRateLimit {
    @Id
    @Column(length = 64)
    private String bucketKey;

    @Column(nullable = false)
    private long windowStart;

    @Column(nullable = false)
    private int requestCount;

    protected PasswordRateLimit() {}
}
