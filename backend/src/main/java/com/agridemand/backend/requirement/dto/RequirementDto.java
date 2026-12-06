package com.agridemand.backend.requirement.dto;

import com.agridemand.backend.requirement.entity.FarmerRequirement;
import com.agridemand.backend.requirement.entity.RequirementResponse;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record RequirementDto(Long id, String product, String category, BigDecimal requiredQuantity, String unit,
                             LocalDate requiredDate, String crop, String additionalMessage,
                             FarmerRequirement.Status status, Instant createdAt) {
    public record Create(@NotBlank @Size(max = 150) String product, @NotNull @Positive Long categoryId,
                         @NotNull @Positive @Digits(integer = 9, fraction = 0) BigDecimal requiredQuantity,
                         @NotBlank @Size(max = 40) String unit, @NotNull LocalDate requiredDate,
                         @NotBlank @Size(max = 150) String crop, @Size(max = 1000) String additionalMessage) {
    }

    public record Quote(Long id, String shopName, BigDecimal quotePrice, LocalDate availableDate, String notes, Instant date) {
        public static Quote from(RequirementResponse response) {
            return new Quote(response.getId(), response.getShop().getShopName(), response.getQuotePrice(),
                    response.getAvailableDate(), response.getNotes(), response.getCreatedAt());
        }
    }

    public static RequirementDto from(FarmerRequirement requirement) {
        return new RequirementDto(requirement.getId(), requirement.getProduct(), requirement.getCategory(),
                requirement.getRequiredQuantity(), requirement.getUnit(), requirement.getRequiredDate(),
                requirement.getCrop(), requirement.getAdditionalMessage(), requirement.getStatus(), requirement.getCreatedAt());
    }
}
