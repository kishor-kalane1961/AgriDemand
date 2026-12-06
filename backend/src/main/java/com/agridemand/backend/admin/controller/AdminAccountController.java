package com.agridemand.backend.admin.controller;

import com.agridemand.backend.admin.dto.AccountStatusRequest;
import com.agridemand.backend.admin.dto.AdminFarmerResponse;
import com.agridemand.backend.admin.dto.AdminShopResponse;
import com.agridemand.backend.admin.dto.ShopVerificationRequest;
import com.agridemand.backend.admin.service.AdminAccountService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminAccountController {

    private final AdminAccountService accounts;

    public AdminAccountController(AdminAccountService accounts) {
        this.accounts = accounts;
    }

    @GetMapping("/farmers")
    public List<AdminFarmerResponse> farmers() {
        return accounts.listFarmers();
    }

    @GetMapping("/farmers/{id}")
    public AdminFarmerResponse farmer(@PathVariable Long id) {
        return accounts.getFarmer(id);
    }

    @PatchMapping("/farmers/{id}/status")
    public AdminFarmerResponse setFarmerStatus(@PathVariable Long id, @Valid @RequestBody AccountStatusRequest request) {
        return accounts.setFarmerStatus(id, request.enabled());
    }

    @GetMapping("/shops")
    public List<AdminShopResponse> shops() {
        return accounts.listShops();
    }

    @GetMapping("/shops/{id}")
    public AdminShopResponse shop(@PathVariable Long id) {
        return accounts.getShop(id);
    }

    @PatchMapping("/shops/{id}/status")
    public AdminShopResponse setShopStatus(@PathVariable Long id, @Valid @RequestBody AccountStatusRequest request) {
        return accounts.setShopStatus(id, request.enabled());
    }

    @PutMapping("/shops/{id}/verify")
    public AdminShopResponse verifyShop(@PathVariable Long id, @Valid @RequestBody ShopVerificationRequest request) {
        return accounts.verifyShop(id, request);
    }
}
