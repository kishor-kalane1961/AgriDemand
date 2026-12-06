package com.agridemand.backend.preference.dto;

import com.agridemand.backend.preference.entity.UserPreferences.Language;
import jakarta.validation.constraints.NotNull;

public final class PreferencesDto {
    private PreferencesDto() {}

    public record Farmer(@NotNull Boolean smsAlerts, @NotNull Boolean whatsappAlerts, @NotNull Language language) {
    }

    public record Shop(@NotNull Boolean autoReorderAlert, @NotNull Boolean whatsappEnquiry, @NotNull Boolean gstAutoPrint) {
    }
}
