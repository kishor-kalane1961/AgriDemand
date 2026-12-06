package com.agridemand.backend.contact.repository;

import com.agridemand.backend.contact.entity.ContactReply;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

public interface ContactReplyRepository extends JpaRepository<ContactReply, Long> {
    List<ContactReply> findByContactIdOrderByCreatedAtAscIdAsc(Long contactId);

    @Modifying
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    @Query("""
            update ContactReply r set r.delivery = :delivery, r.deliveryUpdatedAt = :updated
            where r.id = :id
            """)
    void recordDelivery(@Param("id") Long id, @Param("delivery") ContactReply.Delivery delivery,
                        @Param("updated") Instant updated);
}
