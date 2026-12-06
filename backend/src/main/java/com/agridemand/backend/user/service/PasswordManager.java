package com.agridemand.backend.user.service;

import com.agridemand.backend.config.SessionIdentity;
import com.agridemand.backend.mail.EmailService;
import com.agridemand.backend.user.dto.PasswordRequests;
import com.agridemand.backend.user.entity.PasswordRecovery;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.repository.PasswordRecoveryRepository;
import com.agridemand.backend.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Optional;

@Service
@Transactional(noRollbackFor = PasswordManager.Rejected.class)
public class PasswordManager {
    private static final long VALID_SECONDS = 300;
    private static final long RESEND_SECONDS = 60;
    private static final long RATE_WINDOW_SECONDS = 900;
    private static final int MAX_OTP_FAILURES = 5;
    private static final String INVALID_OTP = "The verification code is invalid or expired.";
    private static final String INVALID_RESET = "The password reset code has expired or is invalid.";

    private final SecureRandom random = new SecureRandom();
    private final UserRepository users;
    private final PasswordRecoveryRepository recoveries;
    private final PasswordEncoder encoder;
    private final EmailService email;
    private final JdbcTemplate jdbc;
    private final SecretKeySpec hashKey;

    public PasswordManager(UserRepository users, PasswordRecoveryRepository recoveries, PasswordEncoder encoder,
                           EmailService email, JdbcTemplate jdbc, @Value("${jwt.secret}") String secret) {
        this.users = users;
        this.recoveries = recoveries;
        this.encoder = encoder;
        this.email = email;
        this.jdbc = jdbc;
        this.hashKey = new SecretKeySpec(Base64.getDecoder().decode(secret), "HmacSHA256");
    }

    public void request(PasswordRequests.Recovery request, String ip) {
        String address = normalize(request.email());
        Instant now = Instant.now();
        checkRate("request", address, ip, now, 5, 25);
        if (!email.isEnabled()) return;

        var user = findEnabledUser(address).orElse(null);
        if (user == null) return;
        var recovery = recoveries.findById(user.getId()).orElseGet(() -> new PasswordRecovery(user));
        if (recovery.getIssuedAt() != null && recovery.getIssuedAt().plusSeconds(RESEND_SECONDS).isAfter(now)) return;

        String code;
        String hash;
        do {
            code = String.format(Locale.ROOT, "%06d", random.nextInt(1_000_000));
            hash = otpHash(user, code);
        } while (matches(recovery.getOtpHash(), hash));
        recovery.clearOtp();
        recovery.setIssuedAt(now);
        recovery.setOtpExpiresAt(now.plusSeconds(VALID_SECONDS));
        recovery.setOtpHash(hash);
        recoveries.save(recovery);
        email.recoveryCode(user, code, request.language());
    }

    public String verify(PasswordRequests.Verify request, String ip) {
        String address = normalize(request.email());
        Instant now = Instant.now();
        checkRate("verify", address, ip, now, 20, 100);
        var user = enabledUser(address, INVALID_OTP);
        var recovery = recoveries.findById(user.getId()).orElseThrow(() -> bad(INVALID_OTP));
        if (recovery.getOtpExpiresAt() == null || !recovery.getOtpExpiresAt().isAfter(now)) throw bad(INVALID_OTP);

        if (!matches(recovery.getOtpHash(), otpHash(user, request.otp()))) {
            int failures = recovery.getFailures() + 1;
            if (failures >= MAX_OTP_FAILURES) recovery.clearOtp();
            else recovery.setFailures(failures);
            throw bad(INVALID_OTP);
        }

        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        recovery.clearOtp();
        recovery.setResetHash(digest("reset", token));
        recovery.setResetExpiresAt(now.plusSeconds(VALID_SECONDS));
        return token;
    }

    public void reset(PasswordRequests.Reset request, String ip) {
        String address = normalize(request.email());
        Instant now = Instant.now();
        checkRate("reset", address, ip, now, 8, 40);
        var user = enabledUser(address, INVALID_RESET);
        var recovery = recoveries.findById(user.getId()).orElseThrow(() -> bad(INVALID_RESET));
        if (recovery.getResetExpiresAt() == null || !recovery.getResetExpiresAt().isAfter(now)
                || !matches(recovery.getResetHash(), digest("reset", request.resetToken()))) throw bad(INVALID_RESET);

        updatePassword(user, request.password(), request.confirmPassword());
        recovery.clearOtp();
        recovery.clearReset();
        email.passwordUpdated(user, request.language(), true);
    }

    public void change(SessionIdentity identity, PasswordRequests.Change request, String ip) {
        checkRate("change", identity.email(), ip, Instant.now(), 8, 40);
        var user = users.findByEmailForUpdate(identity.email())
                .filter(User::isEnabled)
                .filter(account -> account.getSessionVersion() == identity.version())
                .orElseThrow(() -> new Rejected(HttpStatus.UNAUTHORIZED, "Your session has ended. Please sign in again."));
        if (utf8Length(request.currentPassword()) > 72 || !encoder.matches(request.currentPassword(), user.getPassword())) {
            throw bad("The current password is incorrect.");
        }
        updatePassword(user, request.password(), request.confirmPassword());
        recoveries.findById(user.getId()).ifPresent(recovery -> {
            recovery.clearOtp();
            recovery.clearReset();
        });
        email.passwordUpdated(user, request.language(), false);
    }

    private User enabledUser(String address, String message) {
        return findEnabledUser(address).orElseThrow(() -> bad(message));
    }

    private Optional<User> findEnabledUser(String address) {
        return users.findByEmailForUpdate(address).filter(User::isEnabled)
                .filter(user -> address.equals(normalize(user.getEmail())));
    }

    private void updatePassword(User user, String password, String confirmation) {
        if (!password.equals(confirmation)) throw bad("Passwords do not match.");
        if (password.codePointCount(0, password.length()) < 10 || utf8Length(password) > 72
                || password.codePoints().noneMatch(Character::isUpperCase)
                || password.codePoints().noneMatch(Character::isLowerCase)
                || password.codePoints().noneMatch(Character::isDigit)
                || password.codePoints().noneMatch(c -> !Character.isLetterOrDigit(c)
                && !Character.isWhitespace(c) && !Character.isISOControl(c))) {
            throw bad("Use at least 10 characters, including uppercase and lowercase letters, a number, and a symbol. Maximum 72 UTF-8 bytes.");
        }
        if (encoder.matches(password, user.getPassword())) {
            throw bad("Choose a password different from your current password.");
        }
        user.setPassword(encoder.encode(password));
        user.setSessionVersion(user.getSessionVersion() + 1);
    }

    private void checkRate(String action, String address, String ip, Instant now, int accountLimit, int ipLimit) {
        long start = now.getEpochSecond() / RATE_WINDOW_SECONDS * RATE_WINDOW_SECONDS;
        if (increment(digest("rate-ip-" + action, ip), start, ipLimit) > ipLimit
                || increment(digest("rate-email-" + action, address), start, accountLimit) > accountLimit) {
            throw new Rejected(HttpStatus.TOO_MANY_REQUESTS, "Too many attempts. Please try again later.");
        }
    }

    private int increment(String bucket, long start, int limit) {
        jdbc.update("""
                insert into password_rate_limits (bucket_key, window_start, request_count)
                values (?, ?, 1) as incoming
                on duplicate key update
                    request_count = if(password_rate_limits.window_start = incoming.window_start,
                                       least(password_rate_limits.request_count + 1, ?), 1),
                    window_start = incoming.window_start
                """, bucket, start, limit + 1);
        return jdbc.queryForObject("select request_count from password_rate_limits where bucket_key = ?",
                Integer.class, bucket);
    }

    private String otpHash(User user, String otp) {
        return digest("otp-" + user.getId(), otp);
    }

    private String digest(String purpose, String value) {
        try {
            var mac = Mac.getInstance("HmacSHA256");
            mac.init(hashKey);
            return HexFormat.of().formatHex(mac.doFinal(("agridemand-password-v1\0" + purpose + "\0" + value)
                    .getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException failure) {
            throw new IllegalStateException("Password verification is unavailable.", failure);
        }
    }

    private static boolean matches(String stored, String candidate) {
        return stored != null && MessageDigest.isEqual(stored.getBytes(StandardCharsets.US_ASCII),
                candidate.getBytes(StandardCharsets.US_ASCII));
    }

    private static int utf8Length(String value) {
        return value.getBytes(StandardCharsets.UTF_8).length;
    }

    private static String normalize(String value) {
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private static Rejected bad(String detail) {
        return new Rejected(HttpStatus.BAD_REQUEST, detail);
    }

    public static class Rejected extends RuntimeException {
        private final HttpStatus status;

        public Rejected(HttpStatus status, String detail) {
            super(detail);
            this.status = status;
        }

        public HttpStatus status() {
            return status;
        }
    }
}
