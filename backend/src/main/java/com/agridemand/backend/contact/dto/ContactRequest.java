package com.agridemand.backend.contact.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        @NotBlank @Size(max = 100) String name,
        @NotBlank @Email @Size(max = 150) String email,
        @NotBlank @Pattern(regexp = "Farmer|Shop Owner|FPO / Govt|Distributor") String role,
        @NotBlank @Size(max = 160) String subject,
        @NotBlank @Size(max = 3000) String message,
        @Pattern(regexp = "en|mr") String language) {
}
