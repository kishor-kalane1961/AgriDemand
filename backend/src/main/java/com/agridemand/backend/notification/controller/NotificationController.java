package com.agridemand.backend.notification.controller;

import com.agridemand.backend.notification.dto.NotificationDto;
import com.agridemand.backend.notification.service.NotificationService;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/api/farmer/notifications", "/api/shop/notifications"})
public class NotificationController {
    private final NotificationService notifications;

    public NotificationController(NotificationService notifications) {
        this.notifications = notifications;
    }

    @GetMapping
    public NotificationDto.Inbox inbox(Authentication auth, @RequestParam(required = false) @Positive Long before) {
        if (before == null && auth.getAuthorities().stream().anyMatch(role -> role.getAuthority().equals("ROLE_SHOP_OWNER"))) {
            notifications.refreshExpiry(auth.getName());
        }
        return notifications.inbox(auth.getName(), before);
    }

    @PatchMapping("/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void read(Authentication auth, @PathVariable @Positive Long id) {
        notifications.markRead(auth.getName(), id);
    }
}
