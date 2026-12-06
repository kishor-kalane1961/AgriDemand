package com.agridemand.backend.preference.entity;

import com.agridemand.backend.user.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "user_preferences")
@Getter @Setter
public class UserPreferences {
    public enum Language { ENGLISH, MARATHI, HINDI }

    @Id
    private Long id;
    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @Column(nullable = false)
    private boolean smsAlerts = true;
    @Column(nullable = false)
    private boolean whatsappAlerts = true;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Language language = Language.ENGLISH;
    @Column(nullable = false)
    private boolean autoReorderAlert = true;
    @Column(nullable = false)
    private boolean whatsappEnquiry = true;
    @Column(nullable = false)
    private boolean gstAutoPrint = true;
}
