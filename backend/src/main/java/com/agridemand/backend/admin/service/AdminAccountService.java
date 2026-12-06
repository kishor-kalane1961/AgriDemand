package com.agridemand.backend.admin.service;

import com.agridemand.backend.admin.dto.AdminFarmerResponse;
import com.agridemand.backend.admin.dto.AdminFarmerResponse.CropSummary;
import com.agridemand.backend.admin.dto.AdminShopResponse;
import com.agridemand.backend.admin.dto.ShopVerificationRequest;
import com.agridemand.backend.farmer.dto.FarmerProfileResponse;
import com.agridemand.backend.farmer.entity.FarmerCrop;
import com.agridemand.backend.farmer.entity.FarmerProfile;
import com.agridemand.backend.farmer.repository.FarmerCropRepository;
import com.agridemand.backend.farmer.repository.FarmerProfileRepository;
import com.agridemand.backend.shop.dto.ShopProfileResponse;
import com.agridemand.backend.shop.entity.ShopProfile;
import com.agridemand.backend.shop.entity.ShopProfile.VerificationStatus;
import com.agridemand.backend.notification.service.NotificationEvents;
import com.agridemand.backend.shop.repository.ShopProfileRepository;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.enums.Role;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdminAccountService {

    private final UserRepository users;
    private final FarmerProfileRepository farmers;
    private final FarmerCropRepository crops;
    private final ShopProfileRepository shops;
    private final NotificationEvents notifications;

    public AdminAccountService(UserRepository users, FarmerProfileRepository farmers,
                               FarmerCropRepository crops, ShopProfileRepository shops, NotificationEvents notifications) {
        this.users = users;
        this.farmers = farmers;
        this.crops = crops;
        this.shops = shops;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<AdminFarmerResponse> listFarmers() {
        var accounts = users.findByRoleOrderByFullNameAscIdAsc(Role.FARMER);
        var ids = accounts.stream().map(User::getId).toList();
        if (ids.isEmpty()) return List.of();

        var profiles = farmers.findByUserIdIn(ids).stream()
                .collect(Collectors.toMap(profile -> profile.getUser().getId(), Function.identity()));
        var registeredCrops = crops.findByFarmerIdIn(ids).stream()
                .collect(Collectors.groupingBy(crop -> crop.getFarmer().getId()));
        return accounts.stream()
                .map(account -> farmerResponse(account, profiles.get(account.getId()),
                        registeredCrops.getOrDefault(account.getId(), List.of())))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminFarmerResponse getFarmer(Long id) {
        return farmerDetails(account(id, Role.FARMER));
    }

    @Transactional
    public AdminFarmerResponse setFarmerStatus(Long id, boolean enabled) {
        User farmer = account(id, Role.FARMER);
        farmer.setEnabled(enabled);
        return farmerDetails(farmer);
    }

    @Transactional(readOnly = true)
    public List<AdminShopResponse> listShops() {
        var accounts = users.findByRoleOrderByFullNameAscIdAsc(Role.SHOP_OWNER);
        var ids = accounts.stream().map(User::getId).toList();
        if (ids.isEmpty()) return List.of();

        var profiles = shops.findByUserIdIn(ids).stream()
                .collect(Collectors.toMap(profile -> profile.getUser().getId(), Function.identity()));
        return accounts.stream().map(account -> shopResponse(account, profiles.get(account.getId()))).toList();
    }

    @Transactional(readOnly = true)
    public AdminShopResponse getShop(Long id) {
        User owner = account(id, Role.SHOP_OWNER);
        return shopResponse(owner, shops.findByUserId(id).orElse(null));
    }

    @Transactional
    public AdminShopResponse setShopStatus(Long id, boolean enabled) {
        User owner = account(id, Role.SHOP_OWNER);
        owner.setEnabled(enabled);
        return shopResponse(owner, shops.findByUserId(id).orElse(null));
    }

    @Transactional
    public AdminShopResponse verifyShop(Long id, ShopVerificationRequest request) {
        User owner = account(id, Role.SHOP_OWNER);
        String notes = request.notes() == null || request.notes().isBlank() ? null : request.notes().trim();
        if (request.status() == VerificationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose approval or rejection");
        }
        if (request.status() == VerificationStatus.REJECTED && notes == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A rejection reason is required");
        }

        ShopProfile profile = shops.findByUserIdForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shop profile not found"));
        if (profile.getVerificationStatus() != VerificationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This shop has already been reviewed");
        }
        profile.setVerificationStatus(request.status());
        profile.setVerificationNotes(notes);
        notifications.shopReviewed(profile);
        return shopResponse(owner, profile);
    }

    private User account(Long id, Role role) {
        return users.findByIdAndRole(id, role)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found"));
    }

    private AdminFarmerResponse farmerDetails(User farmer) {
        return farmerResponse(farmer, farmers.findByUserId(farmer.getId()).orElse(null),
                crops.findByFarmerId(farmer.getId()));
    }

    private static AdminFarmerResponse farmerResponse(User account, FarmerProfile profile, List<FarmerCrop> registeredCrops) {
        return new AdminFarmerResponse(account.getId(), account.getFullName(), account.getEmail(),
                account.getMobileNumber(), account.isEnabled(),
                profile == null ? null : FarmerProfileResponse.from(account, profile),
                registeredCrops.stream().map(crop -> new CropSummary(
                        crop.getId(), crop.getCropName(), crop.getFarmAreaAcres())).toList());
    }

    private static AdminShopResponse shopResponse(User account, ShopProfile profile) {
        return new AdminShopResponse(account.getId(), account.getFullName(), account.getEmail(),
                account.getMobileNumber(), account.isEnabled(),
                profile == null ? null : ShopProfileResponse.from(account, profile));
    }
}
