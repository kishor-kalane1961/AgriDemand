package com.agridemand.backend.notification.service;

import com.agridemand.backend.notification.dto.NotificationDto;
import com.agridemand.backend.notification.entity.UserNotification.Type;
import com.agridemand.backend.notification.repository.NotificationRepository;
import com.agridemand.backend.product.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.time.LocalDate;

@Service
public class NotificationService {
    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);
    private static final int PAGE_SIZE = 20;
    private final NotificationRepository notifications;
    private final ProductRepository products;
    private final TransactionTemplate independentWrite;

    public NotificationService(NotificationRepository notifications, ProductRepository products,
                               PlatformTransactionManager transactions) {
        this.notifications = notifications;
        this.products = products;
        this.independentWrite = new TransactionTemplate(transactions);
        independentWrite.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    @TransactionalEventListener
    public void recordCommittedEvent(NotificationEvents.Alert event) {
        try {
            independentWrite.executeWithoutResult(status -> insert(event));
        } catch (RuntimeException failure) {
            log.error("Unable to record committed notification {}", event.type(), failure);
        }
    }

    public void refreshExpiry(String email) {
        LocalDate today = LocalDate.now();
        Instant now = Instant.now();
        try {
            independentWrite.executeWithoutResult(status -> {
                for (var product : products.expiryAlerts(email, today.plusDays(30))) {
                    boolean expired = product.getExpiryDate().isBefore(today);
                    var event = new NotificationEvents.Alert(product.getOwnerId(),
                            "expiry:" + product.getId() + ":" + product.getExpiryDate() + ":" + expired, Type.EXPIRY,
                            (expired ? "Expired Stock: " : "Expiry Alert: ") + product.getName(),
                            product.getName() + (expired ? " expired on " : " expires on ") + product.getExpiryDate() + ".",
                            "/shop/expiry", now);
                    insert(event);
                }
            });
        } catch (RuntimeException failure) {
            log.error("Unable to refresh expiry notifications", failure);
        }
    }

    @Transactional(readOnly = true)
    public NotificationDto.Inbox inbox(String email, Long before) {
        var rows = notifications.inbox(email, before == null ? Long.MAX_VALUE : before, PageRequest.ofSize(PAGE_SIZE + 1));
        var items = rows.stream().limit(PAGE_SIZE).map(NotificationDto::from).toList();
        Long next = rows.size() > PAGE_SIZE ? items.get(items.size() - 1).id() : null;
        return new NotificationDto.Inbox(items, notifications.countByRecipientEmailAndReadAtIsNull(email), next);
    }

    @Transactional
    public void markRead(String email, Long id) {
        if (notifications.markRead(email, id, Instant.now()) == 0 && !notifications.existsByIdAndRecipientEmail(id, email)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found");
        }
    }

    private void insert(NotificationEvents.Alert event) {
        notifications.insertIfAbsent(event.userId(), event.key(), event.type().name(), event.title(), event.message(),
                event.destination(), event.at());
    }
}
