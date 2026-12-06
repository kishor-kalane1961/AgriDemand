package com.agridemand.backend.enquiry.repository;

import com.agridemand.backend.enquiry.entity.Enquiry;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    @EntityGraph(attributePaths = {"farmer", "shop"})
    List<Enquiry> findByFarmerEmailOrderByCreatedAtDescIdDesc(String email);
    @EntityGraph(attributePaths = {"farmer", "shop"})
    List<Enquiry> findByShopUserEmailOrderByCreatedAtDescIdDesc(String email);
    Optional<Enquiry> findByIdAndShopUserEmail(Long id, String email);
    Optional<Enquiry> findByFarmerEmailAndRequestKey(String email, String requestKey);

    @Query("select p.id from Enquiry e left join e.product p where e.id = :id and e.shop.user.email = :email")
    Optional<Long> findProductId(@Param("id") Long id, @Param("email") String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select e from Enquiry e where e.id = :id")
    Optional<Enquiry> findForUpdate(@Param("id") Long id);
}
