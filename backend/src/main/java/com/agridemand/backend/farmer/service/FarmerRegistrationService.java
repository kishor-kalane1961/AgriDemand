package com.agridemand.backend.farmer.service;

import com.agridemand.backend.farmer.dto.FarmerRegistrationRequest;
import com.agridemand.backend.farmer.entity.FarmerProfile;
import com.agridemand.backend.farmer.repository.FarmerProfileRepository;
import com.agridemand.backend.mail.EmailService;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.enums.Role;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FarmerRegistrationService {

    private final UserRepository userRepository;
    private final FarmerProfileRepository farmerProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    public FarmerRegistrationService(
            UserRepository userRepository,
            FarmerProfileRepository farmerProfileRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.farmerProfileRepository = farmerProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    @Transactional
    public void registerFarmer(FarmerRegistrationRequest request) {

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Email is already registered");
        }

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Passwords do not match");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setMobileNumber(request.getMobileNumber().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.FARMER);
        user.setEnabled(true);

        userRepository.save(user);

        FarmerProfile profile = new FarmerProfile();
        profile.setUser(user);
        profile.setResidentialAddress(
                request.getResidentialAddress().trim());
        profile.setVillage(request.getVillage().trim());
        profile.setDistrict(request.getDistrict().trim());
        profile.setState(request.getState().trim());
        profile.setLandholdingAcres(request.getLandholdingAcres());
        profile.setSoilClassification(
                request.getSoilClassification());

        farmerProfileRepository.save(profile);
        emailService.welcome(user, request.getLanguage());
    }
}
