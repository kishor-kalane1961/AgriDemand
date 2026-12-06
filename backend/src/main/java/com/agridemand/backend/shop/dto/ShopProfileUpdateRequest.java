package com.agridemand.backend.shop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ShopProfileUpdateRequest(
        @NotBlank @Size(max = 100) String fullName,
        @Size(max = 20)
        @Pattern(regexp = "\\+?(?:[ ]*[0-9]){10,15}|\\s*", message = "Enter a valid mobile number")
        String mobileNumber,
        @NotBlank @Size(max = 150) String shopName,
        @NotBlank @Size(max = 255) String shopAddress,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 100) String district,
        @NotBlank @Size(max = 100) String state,
        @NotBlank @Size(max = 100) String dealerLicenseNumber,
        @Pattern(regexp = "[0-9A-Za-z]{15}|\\s*", message = "GSTIN must contain 15 alphanumeric characters")
        String gstin) {
}
