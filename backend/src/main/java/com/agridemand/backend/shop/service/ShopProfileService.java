package com.agridemand.backend.shop.service;

import com.agridemand.backend.shop.dto.ShopProfileResponse;
import com.agridemand.backend.shop.dto.ShopProfileUpdateRequest;
import com.agridemand.backend.shop.repository.ShopProfileRepository;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.enums.Role;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
public class ShopProfileService {

    private final UserRepository userRepository;
    private final ShopProfileRepository shopProfileRepository;

    public ShopProfileService(UserRepository userRepository, ShopProfileRepository shopProfileRepository) {
        this.userRepository = userRepository;
        this.shopProfileRepository = shopProfileRepository;
    }

    @Transactional(readOnly = true)
    public ShopProfileResponse getMyProfile(String email) {
        User owner = getOwner(email);
        var profile = shopProfileRepository.findByUserId(owner.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop profile not found"));
        return ShopProfileResponse.from(owner, profile);
    }

    @Transactional
    public ShopProfileResponse updateMyProfile(String email, ShopProfileUpdateRequest request) {
        User owner = getOwner(email);
        var profile = shopProfileRepository.findByUserIdForUpdate(owner.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop profile not found"));

        String dealerLicense = request.dealerLicenseNumber().trim();
        if (shopProfileRepository.existsByDealerLicenseNumberAndIdNot(dealerLicense, profile.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Dealer license number is already registered");
        }

        owner.setFullName(request.fullName().trim());
        owner.setMobileNumber(optionalText(request.mobileNumber()));
        profile.setShopName(request.shopName().trim());
        profile.setShopAddress(request.shopAddress().trim());
        profile.setCity(request.city().trim());
        profile.setDistrict(request.district().trim());
        profile.setState(request.state().trim());
        profile.setDealerLicenseNumber(dealerLicense);
        String gstin = optionalText(request.gstin());
        profile.setGstin(gstin == null ? null : gstin.toUpperCase(Locale.ROOT));
        return ShopProfileResponse.from(owner, profile);
    }

    private User getOwner(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() != Role.SHOP_OWNER) {
            throw new AccessDeniedException("Only shop owners can access this profile");
        }
        return user;
    }

    private static String optionalText(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
