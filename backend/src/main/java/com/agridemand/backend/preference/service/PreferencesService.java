package com.agridemand.backend.preference.service;

import com.agridemand.backend.preference.dto.PreferencesDto;
import com.agridemand.backend.preference.entity.UserPreferences;
import com.agridemand.backend.preference.repository.UserPreferencesRepository;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PreferencesService {
    private final UserPreferencesRepository preferences;
    private final UserRepository users;

    public PreferencesService(UserPreferencesRepository preferences, UserRepository users) {
        this.preferences = preferences;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public PreferencesDto.Farmer farmer(String email) {
        return farmer(read(email));
    }

    @Transactional(readOnly = true)
    public PreferencesDto.Shop shop(String email) {
        return shop(read(email));
    }

    @Transactional
    public PreferencesDto.Farmer updateFarmer(String email, PreferencesDto.Farmer input) {
        UserPreferences settings = forUpdate(email);
        settings.setSmsAlerts(input.smsAlerts());
        settings.setWhatsappAlerts(input.whatsappAlerts());
        settings.setLanguage(input.language());
        return farmer(preferences.save(settings));
    }

    @Transactional
    public PreferencesDto.Shop updateShop(String email, PreferencesDto.Shop input) {
        UserPreferences settings = forUpdate(email);
        settings.setAutoReorderAlert(input.autoReorderAlert());
        settings.setWhatsappEnquiry(input.whatsappEnquiry());
        settings.setGstAutoPrint(input.gstAutoPrint());
        return shop(preferences.save(settings));
    }

    private UserPreferences read(String email) {
        Long id = users.findByEmail(email).orElseThrow().getId();
        return preferences.findById(id).orElseGet(UserPreferences::new);
    }

    private UserPreferences forUpdate(String email) {
        var user = users.findByEmailForUpdate(email).orElseThrow();
        return preferences.findById(user.getId()).orElseGet(() -> {
            var settings = new UserPreferences();
            settings.setUser(user);
            return settings;
        });
    }

    private static PreferencesDto.Farmer farmer(UserPreferences settings) {
        return new PreferencesDto.Farmer(settings.isSmsAlerts(), settings.isWhatsappAlerts(), settings.getLanguage());
    }

    private static PreferencesDto.Shop shop(UserPreferences settings) {
        return new PreferencesDto.Shop(settings.isAutoReorderAlert(), settings.isWhatsappEnquiry(), settings.isGstAutoPrint());
    }
}
