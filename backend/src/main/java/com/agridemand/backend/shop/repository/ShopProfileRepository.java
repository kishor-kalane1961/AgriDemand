package com.agridemand.backend.shop.repository;

import com.agridemand.backend.shop.entity.ShopProfile;
import com.agridemand.backend.shop.entity.ShopProfile.VerificationStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ShopProfileRepository
        extends JpaRepository<ShopProfile, Long> {

    Optional<ShopProfile> findByUserId(Long userId);

    @Query("select shop.verificationStatus from ShopProfile shop where shop.user.id = :userId")
    Optional<VerificationStatus> findVerificationStatusByUserId(@Param("userId") Long userId);

    List<ShopProfile> findByUserIdIn(Collection<Long> userIds);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select shop from ShopProfile shop where shop.user.id = :userId")
    Optional<ShopProfile> findByUserIdForUpdate(@Param("userId") Long userId);

    boolean existsByDealerLicenseNumberAndIdNot(String dealerLicenseNumber, Long id);

    boolean existsByDealerLicenseNumber(String dealerLicenseNumber);
}
