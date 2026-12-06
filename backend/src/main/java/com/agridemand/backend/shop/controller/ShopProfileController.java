package com.agridemand.backend.shop.controller;

import com.agridemand.backend.shop.dto.ShopProfileResponse;
import com.agridemand.backend.shop.dto.ShopProfileUpdateRequest;
import com.agridemand.backend.shop.service.ShopProfileService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shop")
public class ShopProfileController {

    private final ShopProfileService shopProfileService;

    public ShopProfileController(ShopProfileService shopProfileService) {
        this.shopProfileService = shopProfileService;
    }

    @GetMapping("/me")
    public ShopProfileResponse getMyProfile(Authentication authentication) {
        return shopProfileService.getMyProfile(authentication.getName());
    }

    @PutMapping("/me")
    public ShopProfileResponse updateMyProfile(
            Authentication authentication, @Valid @RequestBody ShopProfileUpdateRequest request) {
        return shopProfileService.updateMyProfile(authentication.getName(), request);
    }
}
