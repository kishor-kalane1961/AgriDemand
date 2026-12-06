package com.agridemand.backend.admin.dto;

import com.agridemand.backend.farmer.dto.FarmerProfileResponse;
import java.util.List;

public record AdminFarmerResponse(
        Long userId, String fullName, String email, String mobileNumber, boolean enabled,
        FarmerProfileResponse profile, List<CropSummary> crops) {

    public record CropSummary(Long id, String name, Double landArea) {
    }
}
