package com.agridemand.backend.notification.entity;

import com.agridemand.backend.user.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import java.time.Instant;

@Entity
@Table(name = "user_notifications",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "event_key"}),
        indexes = {@Index(columnList = "user_id,id"), @Index(columnList = "user_id,read_at")})
@Getter
public class UserNotification {
    public enum Type { ORDER_RECEIVED, ORDER_STATUS, ENQUIRY_RECEIVED, SHOP_VERIFICATION, LOW_STOCK, EXPIRY }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User recipient;
    @Column(nullable = false, length = 100)
    private String eventKey;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private Type type;
    @Column(nullable = false, length = 190)
    private String title;
    @Column(nullable = false, length = 500)
    private String message;
    @Column(nullable = false, length = 150)
    private String destination;
    @Column(nullable = false)
    private Instant createdAt;
    private Instant readAt;
}
