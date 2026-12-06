package com.agridemand.backend.preference.controller;

import com.agridemand.backend.preference.dto.PreferencesDto;
import com.agridemand.backend.preference.service.PreferencesService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class PreferencesController {
    private final PreferencesService preferences;

    public PreferencesController(PreferencesService preferences) {
        this.preferences = preferences;
    }

    @GetMapping("/farmer/settings")
    public PreferencesDto.Farmer farmer(Authentication auth) {
        return preferences.farmer(auth.getName());
    }

    @PutMapping("/farmer/settings")
    public PreferencesDto.Farmer updateFarmer(Authentication auth, @RequestBody @Valid PreferencesDto.Farmer input) {
        return preferences.updateFarmer(auth.getName(), input);
    }

    @GetMapping("/shop/settings")
    public PreferencesDto.Shop shop(Authentication auth) {
        return preferences.shop(auth.getName());
    }

    @PutMapping("/shop/settings")
    public PreferencesDto.Shop updateShop(Authentication auth, @RequestBody @Valid PreferencesDto.Shop input) {
        return preferences.updateShop(auth.getName(), input);
    }
}
