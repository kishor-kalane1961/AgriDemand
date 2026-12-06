package com.agridemand.backend.admin.dto;

import com.agridemand.backend.shop.entity.ShopProfile.VerificationStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ShopVerificationRequest(@NotNull VerificationStatus status, @Size(max = 500) String notes) {
}
