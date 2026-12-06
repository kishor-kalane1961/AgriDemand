package com.agridemand.backend.contact.entity;

import com.agridemand.backend.contact.dto.ContactRequest;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;

import java.time.Instant;

@Entity
@Table(name = "contact_messages")
@Getter
public class ContactMessage {
    public enum Status { PENDING, RESOLVED }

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

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, columnDefinition = "varchar(16) default 'PENDING'")
    private Status status = Status.PENDING;

    @Column(nullable = false, columnDefinition = "varchar(2) default 'en'")
    private String language = "en";

    private Instant statusUpdatedAt;

    protected ContactMessage() {
    }

    public ContactMessage(ContactRequest request) {
        this.name = request.name().trim();
        this.email = request.email().trim();
        this.role = request.role();
        this.subject = request.subject().trim();
        this.message = request.message().trim();
        this.createdAt = Instant.now();
        this.language = "mr".equals(request.language()) ? "mr" : "en";
    }

    public void updateStatus(Status next) {
        if (status != next) {
            status = next;
            statusUpdatedAt = Instant.now();
        }
    }
}
