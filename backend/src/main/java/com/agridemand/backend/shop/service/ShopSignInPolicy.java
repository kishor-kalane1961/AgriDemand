package com.agridemand.backend.shop.service;

import com.agridemand.backend.shop.entity.ShopProfile.VerificationStatus;
import com.agridemand.backend.shop.repository.ShopProfileRepository;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.enums.Role;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class ShopSignInPolicy {

    private final ShopProfileRepository shops;

    public ShopSignInPolicy(ShopProfileRepository shops) {
        this.shops = shops;
    }

    public Optional<String> denialReason(User user) {
        if (user.getRole() != Role.SHOP_OWNER) {
            return Optional.empty();
        }

        return switch (shops.findVerificationStatusByUserId(user.getId()).orElse(VerificationStatus.PENDING)) {
            case APPROVED -> Optional.empty();
            case PENDING -> Optional.of("Your account is pending admin verification.");
            case REJECTED -> Optional.of("Your shop verification was rejected. Contact support for help.");
        };
    }
}
