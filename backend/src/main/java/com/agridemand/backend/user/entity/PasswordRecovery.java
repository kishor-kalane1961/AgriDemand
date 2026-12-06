package com.agridemand.backend.user.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;

@Entity
@Table(name = "password_recovery")
@Getter
@Setter
public class PasswordRecovery {
    @Id
    private Long id;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    private Instant issuedAt;
    private Instant otpExpiresAt;
    @Column(length = 64)
    private String otpHash;
    @Column(nullable = false)
    private int failures;

    private Instant resetExpiresAt;
    @Column(length = 64)
    private String resetHash;

    protected PasswordRecovery() {}

    public PasswordRecovery(User user) {
        this.user = user;
    }

    public void clearOtp() {
        otpHash = null;
        otpExpiresAt = null;
        failures = 0;
    }

    public void clearReset() {
        resetHash = null;
        resetExpiresAt = null;
    }
}
