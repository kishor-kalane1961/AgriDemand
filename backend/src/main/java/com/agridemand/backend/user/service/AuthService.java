package com.agridemand.backend.user.service;

import com.agridemand.backend.config.JwtService;
import com.agridemand.backend.shop.service.ShopSignInPolicy;
import com.agridemand.backend.user.dto.LoginRequest;
import com.agridemand.backend.user.dto.LoginResponse;
import com.agridemand.backend.user.dto.SessionResponse;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final ShopSignInPolicy shopSignIn;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            ShopSignInPolicy shopSignIn) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.shopSignIn = shopSignIn;
    }

    public LoginResponse login(LoginRequest request) {

        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new BadCredentialsException(
                                "Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new BadCredentialsException(
                    "Invalid email or password");
        }

        if (!user.isEnabled()) {
            throw new BadCredentialsException(
                    "Your account is disabled");
        }

        shopSignIn.denialReason(user).ifPresent(reason -> {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, reason);
        });

        String token = jwtService.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRole().name(),
                user.getSessionVersion()
        );

        return new LoginResponse(
                token,
                "Bearer",
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name()
        );
    }

    public SessionResponse getSession(String email) {
        User user = userRepository.findByEmail(email)
                .filter(User::isEnabled)
                .orElseThrow(() -> new BadCredentialsException("Authentication required"));

        return new SessionResponse(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }

}
