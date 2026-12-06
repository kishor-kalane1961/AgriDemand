package com.agridemand.backend.user.dto;

import com.agridemand.backend.user.enums.Role;

public record SessionResponse(Long userId, String fullName, String email, Role role) {
}
