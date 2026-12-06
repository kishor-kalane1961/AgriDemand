package com.agridemand.backend.user.dto;

import jakarta.validation.constraints.*;

public final class PasswordRequests {
    private PasswordRequests() {}

    public record Recovery(
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") @Size(max = 150) String email,
            @Pattern(regexp = "en|mr") String language) {}

    public record Verify(
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") @Size(max = 150) String email,
            @NotBlank(message = "Enter the six-digit code.") @Pattern(regexp = "[0-9]{6}", message = "Enter the six-digit code.") String otp) {}

    public record Reset(
            @NotBlank(message = "Email is required") @Email(message = "Enter a valid email address") @Size(max = 150) String email,
            @NotBlank(message = "The password reset code has expired or is invalid.")
            @Pattern(regexp = "[A-Za-z0-9_-]{43}", message = "The password reset code has expired or is invalid.") String resetToken,
            @NotBlank(message = "Password is required") @Size(max = 72) String password,
            @NotBlank(message = "Confirm password is required") @Size(max = 72) String confirmPassword,
            @Pattern(regexp = "en|mr") String language) {}

    public record Change(
            @NotBlank(message = "Current password is required.") @Size(max = 255) String currentPassword,
            @NotBlank(message = "Password is required") @Size(max = 72) String password,
            @NotBlank(message = "Confirm password is required") @Size(max = 72) String confirmPassword,
            @Pattern(regexp = "en|mr") String language) {}
}
