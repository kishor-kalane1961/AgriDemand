package com.agridemand.backend.contact.entity;

import com.agridemand.backend.contact.dto.ContactRequest;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "contact_messages")
public class ContactMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(nullable = false, length = 30)
    private String role;

    @Column(nullable = false, length = 160)
    private String subject;

    @Column(nullable = false, length = 3000)
    private String message;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    protected ContactMessage() {
    }

    public ContactMessage(ContactRequest request) {
        this.name = request.name().trim();
        this.email = request.email().trim();
        this.role = request.role();
        this.subject = request.subject().trim();
        this.message = request.message().trim();
        this.createdAt = Instant.now();
    }
}
