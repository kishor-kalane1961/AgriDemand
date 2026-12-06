package com.agridemand.backend.user.repository;

import com.agridemand.backend.user.entity.PasswordRecovery;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordRecoveryRepository extends JpaRepository<PasswordRecovery, Long> {
}
