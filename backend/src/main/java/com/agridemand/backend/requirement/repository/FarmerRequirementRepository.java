package com.agridemand.backend.requirement.repository;

import com.agridemand.backend.requirement.entity.FarmerRequirement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface FarmerRequirementRepository extends JpaRepository<FarmerRequirement, Long> {
    List<FarmerRequirement> findByFarmerEmailOrderByCreatedAtDescIdDesc(String email);
    Optional<FarmerRequirement> findByIdAndFarmerEmail(Long id, String email);
}
