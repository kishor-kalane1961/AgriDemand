package com.agridemand.backend.requirement.repository;

import com.agridemand.backend.requirement.entity.RequirementResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RequirementResponseRepository extends JpaRepository<RequirementResponse, Long> {
    List<RequirementResponse> findByRequirementIdOrderByCreatedAtDesc(Long requirementId);
}
