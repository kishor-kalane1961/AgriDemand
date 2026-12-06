package com.agridemand.backend.notification.dto;

import com.agridemand.backend.notification.entity.UserNotification;
import java.time.Instant;
import java.util.List;

public record NotificationDto(Long id, UserNotification.Type type, String title, String message,
                              String destination, Instant createdAt, Instant readAt) {
    public record Inbox(List<NotificationDto> items, long unread, Long nextBefore) {}

    public static NotificationDto from(UserNotification entity) {
        return new NotificationDto(entity.getId(), entity.getType(), entity.getTitle(), entity.getMessage(),
                entity.getDestination(), entity.getCreatedAt(), entity.getReadAt());
    }
}
