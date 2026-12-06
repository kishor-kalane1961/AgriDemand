package com.agridemand.backend.contact.dto;

import com.agridemand.backend.contact.entity.ContactMessage;
import com.agridemand.backend.contact.entity.ContactReply;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class SupportMessages {
    private SupportMessages() {}

    public record Summary(long id, String name, String email, String role, String subject,
                          ContactMessage.Status status, Instant createdAt, Instant statusUpdatedAt) {
        public static Summary from(ContactMessage message) {
            return new Summary(message.getId(), message.getName(), message.getEmail(), message.getRole(),
                    message.getSubject(), message.getStatus(), message.getCreatedAt(), message.getStatusUpdatedAt());
        }
    }

    public record Detail(Summary summary, String message, List<Reply> replies) {}

    public record Reply(long id, String authorEmail, String body, ContactReply.Delivery delivery,
                        Instant createdAt, Instant deliveryUpdatedAt) {
        public static Reply from(ContactReply reply) {
            return new Reply(reply.getId(), reply.getAuthorEmail(), reply.getBody(), reply.getDelivery(),
                    reply.getCreatedAt(), reply.getDeliveryUpdatedAt());
        }
    }

    public record ListPage(List<Summary> items, int page, int totalPages) {}
    public record SendReply(@NotBlank @Size(max = 3000) String body) {}
    public record ChangeStatus(@NotNull ContactMessage.Status status) {}
}
