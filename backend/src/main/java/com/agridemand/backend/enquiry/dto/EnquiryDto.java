package com.agridemand.backend.enquiry.dto;

import com.agridemand.backend.enquiry.entity.Enquiry;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record EnquiryDto(Long id, Long productId, String productName, String farmerName, String farmerPhone,
                         String shopName, int quantity, String unit, String message, Enquiry.Status status,
                         String responseMessage, Instant responseDate, Instant date) {
    public record Create(@NotNull @Positive Long productId,
                         @NotNull @Positive @Max(2147483647) @Digits(integer = 10, fraction = 0) BigDecimal quantity,
                         @NotBlank @Size(max = 1000) String message, UUID requestKey) {
    }

    public record Reply(@NotBlank @Size(max = 1000) String message) {
    }

    public static EnquiryDto from(Enquiry enquiry) {
        return new EnquiryDto(enquiry.getId(), enquiry.getProduct() == null ? null : enquiry.getProduct().getId(),
                enquiry.getProductName(), enquiry.getFarmer().getFullName(), enquiry.getFarmer().getMobileNumber(),
                enquiry.getShop().getShopName(), enquiry.getQuantity(), enquiry.getUnit(), enquiry.getMessage(),
                enquiry.getStatus(), enquiry.getResponseMessage(), enquiry.getResponseDate(), enquiry.getCreatedAt());
    }
}
