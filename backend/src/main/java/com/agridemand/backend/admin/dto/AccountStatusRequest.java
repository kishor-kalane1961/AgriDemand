package com.agridemand.backend.admin.dto;

import jakarta.validation.constraints.NotNull;

public record AccountStatusRequest(@NotNull Boolean enabled) {
}
