package com.agridemand.backend.contact.entity;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.Instant;

@Entity
@Table(name = "contact_replies")
@Getter
public class ContactReply {
    public enum Delivery { QUEUED, SENT, FAILED }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "message_id", nullable = false)
    private ContactMessage contact;

    @Column(nullable = false, length = 150)
    private String authorEmail;

    @Column(nullable = false, length = 3000)
    private String body;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Delivery delivery = Delivery.QUEUED;

    private Instant deliveryUpdatedAt;

    protected ContactReply() {}

    public ContactReply(ContactMessage contact, String authorEmail, String body) {
        this.contact = contact;
        this.authorEmail = authorEmail;
        this.body = body;
        this.createdAt = Instant.now();
    }
}
