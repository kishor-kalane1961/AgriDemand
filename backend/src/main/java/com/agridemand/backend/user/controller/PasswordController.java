package com.agridemand.backend.user.controller;

import com.agridemand.backend.config.SessionIdentity;
import com.agridemand.backend.user.dto.PasswordRequests;
import com.agridemand.backend.user.service.PasswordManager;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class PasswordController {
    private final PasswordManager manager;

    public PasswordController(PasswordManager manager) {
        this.manager = manager;
    }

    @PostMapping({"/forgot-password", "/resend-otp"})
    public ResponseEntity<Void> request(@Valid @RequestBody PasswordRequests.Recovery request, HttpServletRequest http) {
        manager.request(request, http.getRemoteAddr());
        return ResponseEntity.accepted().cacheControl(CacheControl.noStore()).build();
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<Verified> verify(@Valid @RequestBody PasswordRequests.Verify request, HttpServletRequest http) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(new Verified(manager.verify(request, http.getRemoteAddr())));
    }

    @PostMapping("/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reset(@Valid @RequestBody PasswordRequests.Reset request, HttpServletRequest http) {
        manager.reset(request, http.getRemoteAddr());
    }

    @PostMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void change(@AuthenticationPrincipal SessionIdentity identity, @Valid @RequestBody PasswordRequests.Change request,
                       HttpServletRequest http) {
        manager.change(identity, request, http.getRemoteAddr());
    }

    @ExceptionHandler(PasswordManager.Rejected.class)
    public ProblemDetail rejected(PasswordManager.Rejected failure) {
        return ProblemDetail.forStatusAndDetail(failure.status(), failure.getMessage());
    }

    public record Verified(String resetToken) {}
}
