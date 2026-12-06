package com.agridemand.backend.preference.repository;

import com.agridemand.backend.preference.entity.UserPreferences;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserPreferencesRepository extends JpaRepository<UserPreferences, Long> {
}
