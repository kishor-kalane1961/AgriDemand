package com.agridemand.backend.config;

import com.agridemand.backend.shop.service.ShopSignInPolicy;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final ShopSignInPolicy shopSignIn;

    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository, ShopSignInPolicy shopSignIn) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.shopSignIn = shopSignIn;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.regionMatches(true, 0, "Bearer ", 0, 7)
                || SecurityContextHolder.getContext().getAuthentication() != null) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            Claims claims = jwtService.extractClaims(authHeader.substring(7));
            String email = claims.getSubject();
            Long userId = claims.get("userId", Long.class);
            String role = claims.get("role", String.class);
            Long version = claims.get("sessionVersion", Long.class);

            if (email != null && claims.getExpiration() != null && userId != null && role != null) {
                userRepository.findById(userId)
                        .filter(User::isEnabled)
                        .filter(user -> email.equals(user.getEmail()) && role.equals(user.getRole().name()))
                        .filter(user -> user.getSessionVersion() == (version == null ? 0 : version))
                        .filter(user -> shopSignIn.denialReason(user).isEmpty())
                        .ifPresent(user -> authenticate(user, request));
            }
        } catch (JwtException | IllegalArgumentException exception) {
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }

    private void authenticate(User user, HttpServletRequest request) {
        var authentication = UsernamePasswordAuthenticationToken.authenticated(
                new SessionIdentity(user.getEmail(), user.getSessionVersion()), null,
                List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }
}
