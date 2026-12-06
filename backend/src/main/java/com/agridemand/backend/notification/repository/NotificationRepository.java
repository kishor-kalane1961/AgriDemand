package com.agridemand.backend.notification.repository;

import com.agridemand.backend.notification.entity.UserNotification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.List;

public interface NotificationRepository extends JpaRepository<UserNotification, Long> {
    long countByRecipientEmailAndReadAtIsNull(String email);

    @Query("""
        select n from UserNotification n where n.recipient.email = :email and n.id < :before order by n.id desc
        """)
    List<UserNotification> inbox(@Param("email") String email, @Param("before") long before, Pageable size);

    boolean existsByIdAndRecipientEmail(Long id, String email);

    @Modifying
    @Query("""
        update UserNotification n set n.readAt = :at
        where n.id = :id and n.recipient.id = (select u.id from User u where u.email = :email) and n.readAt is null
        """)
    int markRead(@Param("email") String email, @Param("id") Long id, @Param("at") Instant at);

    @Modifying
    @Query(value = """
        insert into user_notifications (user_id, event_key, type, title, message, destination, created_at)
        values (:userId, :eventKey, :type, :title, :message, :destination, :createdAt)
        on duplicate key update id = id
        """, nativeQuery = true)
    void insertIfAbsent(@Param("userId") long userId, @Param("eventKey") String eventKey,
                        @Param("type") String type, @Param("title") String title, @Param("message") String message,
                        @Param("destination") String destination, @Param("createdAt") Instant createdAt);
}
