package com.agridemand.backend.contact.repository;

import com.agridemand.backend.contact.entity.ContactMessage;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
    @Query("""
            select m from ContactMessage m
            where (:status is null or m.status = :status)
                and (lower(m.name) like :term escape '!' or lower(m.email) like :term escape '!'
                or lower(m.subject) like :term escape '!' or lower(m.message) like :term escape '!')
            order by m.createdAt desc, m.id desc
            """)
    Page<ContactMessage> search(@Param("status") ContactMessage.Status status,
                                @Param("term") String term, Pageable page);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select m from ContactMessage m where m.id = :id")
    Optional<ContactMessage> findForUpdate(@Param("id") Long id);
}
