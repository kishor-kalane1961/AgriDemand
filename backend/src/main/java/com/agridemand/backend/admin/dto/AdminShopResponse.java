package com.agridemand.backend.admin.dto;

import com.agridemand.backend.shop.dto.ShopProfileResponse;

public record AdminShopResponse(
        Long userId, String fullName, String email, String mobileNumber, boolean enabled, ShopProfileResponse profile) {
}
