package com.agridemand.backend;

import com.agridemand.backend.mail.EmailService;
import com.agridemand.backend.user.dto.LoginResponse;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.enums.Role;
import com.agridemand.backend.user.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.mail.MessagingException;
import jakarta.mail.Session;
import jakarta.mail.SendFailedException;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.function.Predicate;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.when;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@EnabledIfEnvironmentVariable(named = "AGRIDEMAND_TEST_DB_URL", matches = BackendApplicationTests.TEST_DATABASE_URL)
class BackendApplicationTests {

    // A separate test schema is required even when starting the test class directly.
    static final String TEST_DATABASE_URL =
            "jdbc:mysql://(?:127\\.0\\.0\\.1|localhost):[0-9]+/[a-zA-Z0-9_]+_test(?:\\?.*)?";
    private static final String PASSWORD = UUID.randomUUID().toString();
    private static final byte[] SIGNING_KEY = new SecureRandom().generateSeed(32);
    private static final String TEST_ORIGIN = "http://127.0.0.1:5179";

    @LocalServerPort
    private int serverPort;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbc;

    @MockitoBean
    private JavaMailSender mailSender;

    private final ConcurrentLinkedQueue<Mail> sent = new ConcurrentLinkedQueue<>();
    private final ConcurrentLinkedQueue<String> deliveryFailures = new ConcurrentLinkedQueue<>();
    private volatile String failingRecipient;

    private final HttpClient client = HttpClient.newHttpClient();
    private final ObjectMapper json = new ObjectMapper();

    @DynamicPropertySource
    static void isolatedConfiguration(DynamicPropertyRegistry registry) {
        String url = System.getenv("AGRIDEMAND_TEST_DB_URL");
        if (url == null || !url.matches(TEST_DATABASE_URL)) {
            throw new IllegalStateException("Set AGRIDEMAND_TEST_DB_URL to an isolated loopback MySQL schema ending in _test.");
        }
        registry.add("spring.datasource.url", () -> url);
        registry.add("spring.datasource.username", () -> System.getenv("AGRIDEMAND_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("AGRIDEMAND_TEST_DB_PASSWORD"));
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "update");
        registry.add("jwt.secret", () -> Base64.getEncoder().encodeToString(SIGNING_KEY));
        registry.add("jwt.expiration", () -> "900000");
        registry.add("app.cors.allowed-origins", () -> TEST_ORIGIN);
        registry.add("app.mail.enabled", () -> true);
    }

    @BeforeEach
    void captureMail() {
        when(mailSender.createMimeMessage()).thenAnswer(ignored -> new MimeMessage(Session.getInstance(new Properties())));
        doAnswer(call -> {
            MimeMessage message = call.getArgument(0);
            message.saveChanges();
            String to = ((InternetAddress) message.getAllRecipients()[0]).getAddress();
            if (to.equals(failingRecipient)) {
                deliveryFailures.add(to);
                var transport = new MessagingException("Simulated transport failure");
                transport.setNextException(new SendFailedException("550 5.1.1 Private recipient " + to));
                throw new MailSendException(Map.of(message, transport));
            }
            sent.add(new Mail(to, message.getSubject(), message.getContent().toString(),
                    ((InternetAddress) message.getFrom()[0]).getAddress(),
                    ((InternetAddress) message.getReplyTo()[0]).getAddress()));
            return null;
        }).when(mailSender).send(any(MimeMessage.class));
    }

    @Test
    void sendsLocalizedWelcomeMailOnceForFarmerAndExplainsPendingShopVerification() throws Exception {
        String farmer = newEmail();
        var registration = new HashMap<>(farmerRegistration(farmer));
        registration.put("language", "mr");
        assertEquals(201, post("/api/auth/farmer/register", registration).statusCode());
        Mail welcome = awaitMail(message -> farmer.equals(message.to()));
        assertEquals(EmailService.ADDRESS, welcome.from());
        assertTrue(welcome.html().contains("शेतकरी"));
        assertTrue(welcome.html().contains("/login"));
        assertFalse(welcome.html().contains(PASSWORD));
        assertEquals(409, post("/api/auth/farmer/register", registration).statusCode());
        assertEquals(1, sent.stream().filter(message -> farmer.equals(message.to())).count());

        String shop = createShop("Welcome test shop");
        Mail shopWelcome = awaitMail(message -> shop.equals(message.to()));
        assertTrue(shopWelcome.html().contains("Shop Owner"));
        assertTrue(shopWelcome.html().contains("verification is pending"));
        assertFalse(shopWelcome.html().contains(PASSWORD));
    }

    @Test
    void deliversContactAndAcknowledgementAndRestrictsSupportManagementToAdmins() throws Exception {
        String sender = newEmail();
        String subject = "Support " + UUID.randomUUID();
        assertEquals(201, post("/api/contact", Map.of("name", "Support Sender", "email", sender, "role", "Farmer",
                "subject", subject, "message", "<b>Example support note</b>", "language", "mr")).statusCode());
        Mail notification = awaitMail(message -> EmailService.ADDRESS.equals(message.to()) && message.html().contains(subject));
        assertEquals(EmailService.ADDRESS, notification.from());
        assertEquals(sender, notification.replyTo());
        assertTrue(notification.html().contains("&lt;b&gt;Example support note&lt;/b&gt;"));
        assertTrue(notification.html().contains("Submitted"));
        assertTrue(awaitMail(message -> sender.equals(message.to())).html().contains("सहाय्य संदेश"));

        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var farmer = login(createAccount(Role.FARMER, true).getEmail());
        var shop = login(createApprovedShop("Support role test shop"));
        String path = "/api/admin/support-messages";
        assertEquals(401, get(path, null).statusCode());
        assertEquals(403, get(path, farmer.getToken()).statusCode());
        assertEquals(403, get(path, shop.getToken()).statusCode());
        String query = "?q=" + java.net.URLEncoder.encode(subject, java.nio.charset.StandardCharsets.UTF_8);
        var items = json.readTree(get(path + query + "&status=PENDING", admin.getToken()).body()).path("items");
        assertEquals(1, items.size());
        long id = items.get(0).path("id").asLong();
        String detail = path + "/" + id;
        assertEquals("<b>Example support note</b>", json.readTree(get(detail, admin.getToken()).body()).path("message").asText());
        assertEquals(403, send("POST", detail + "/replies", farmer.getToken(), Map.of("body", "Denied")).statusCode());
        assertEquals(403, send("PATCH", detail + "/status", shop.getToken(), Map.of("status", "RESOLVED")).statusCode());
        assertEquals(201, send("POST", detail + "/replies", admin.getToken(), Map.of("body", "First reply")).statusCode());
        awaitMail(message -> sender.equals(message.to()) && message.html().contains("First reply"));
        awaitCondition(() -> jdbc.queryForObject(
                "select count(*) from contact_replies where message_id=? and delivery='SENT' and delivery_updated_at is not null",
                Long.class, id) == 1);
        failingRecipient = sender;
        assertEquals(201, send("POST", detail + "/replies", admin.getToken(), Map.of("body", "Second reply")).statusCode());
        awaitCondition(() -> jdbc.queryForObject(
                "select count(*) from contact_replies where message_id=? and delivery='FAILED'", Long.class, id) == 1);
        var resolved = send("PATCH", detail + "/status", admin.getToken(), Map.of("status", "RESOLVED"));
        assertEquals(200, resolved.statusCode());
        var saved = json.readTree(resolved.body());
        assertEquals("RESOLVED", saved.path("summary").path("status").asText());
        assertFalse(saved.path("summary").path("statusUpdatedAt").isNull());
        assertEquals(2, saved.path("replies").size());
        assertEquals(admin.getEmail(), saved.path("replies").get(0).path("authorEmail").asText());
        assertEquals(0, json.readTree(get(path + query + "&status=PENDING", admin.getToken()).body()).path("items").size());
        assertEquals(1, json.readTree(get(path + query + "&status=RESOLVED", admin.getToken()).body()).path("items").size());
    }

    @Test
    @ExtendWith(OutputCaptureExtension.class)
    void keepsSuccessfulRegistrationWhenSmtpFails(CapturedOutput output) throws Exception {
        String email = newEmail();
        failingRecipient = email;
        assertEquals(201, post("/api/auth/farmer/register", farmerRegistration(email)).statusCode());
        awaitCondition(() -> deliveryFailures.contains(email));
        awaitCondition(() -> output.getAll().contains("smtp=[550/5.1.1]"));
        assertTrue(output.getAll().contains("SendFailedException"));
        assertFalse(output.getAll().contains("Private recipient"));
        assertFalse(output.getAll().contains(email));
        assertEquals(email, login(email).getEmail());
        assertTrue(userRepository.existsByEmail(email));
    }

    @Test
    void verifiesAndResetsOnceEvenWhenRequestsRaceAndRevokesOldCredentials() throws Exception {
        var user = createAccount(Role.FARMER, true);
        String email = user.getEmail();
        String oldJwt = login(email).getToken();
        String replacement = newPassword();
        String prefix = "/api/auth/";
        assertEquals(400, post(prefix + "reset-password", resetBody(email, "a".repeat(43), replacement)).statusCode());
        var missing = post(prefix + "forgot-password", Map.of("email", newEmail()));
        var request = post(prefix + "forgot-password", Map.of("email", email, "language", "mr"));
        assertEquals(202, request.statusCode());
        assertEquals(missing.statusCode(), request.statusCode());
        assertEquals(missing.body(), request.body());
        Mail otpMail = awaitMail(message -> email.equals(message.to()) && message.subject().contains("पडताळणी"));
        String code = codeFrom(otpMail);
        assertFalse(jdbc.queryForObject("select otp_hash from password_recovery where user_id=?",
                String.class, user.getId()).equals(code));
        assertEquals(400, post(prefix + "verify-otp", Map.of("email", email, "otp", wrongCode(code))).statusCode());

        var verified = parallelPosts(prefix + "verify-otp", Map.of("email", email, "otp", code));
        assertEquals(List.of(200, 400), verified.stream().map(HttpResponse::statusCode).sorted().toList());
        var winner = verified.stream().filter(response -> response.statusCode() == 200).findFirst().orElseThrow();
        assertTrue(winner.headers().firstValue("Cache-Control").orElse("").contains("no-store"));
        String token = json.readTree(winner.body()).path("resetToken").asText();
        assertTrue(token.length() == 43);
        assertFalse(jdbc.queryForObject("select reset_hash from password_recovery where user_id=?",
                String.class, user.getId()).equals(token));

        var resets = parallelPosts(prefix + "reset-password", resetBody(email, token, replacement));
        assertEquals(List.of(204, 400), resets.stream().map(HttpResponse::statusCode).sorted().toList());
        assertEquals(401, get(prefix + "session", oldJwt).statusCode());
        assertEquals(401, post(prefix + "login", Map.of("email", email, "password", PASSWORD)).statusCode());
        assertEquals(200, post(prefix + "login", Map.of("email", email, "password", replacement)).statusCode());
        assertFalse(awaitMail(message -> email.equals(message.to()) && message.subject().contains("was reset")).html().contains(replacement));
    }

    @Test
    void enforcesCooldownReplacementExpiryAttemptsAndEmailAndIpLimits() throws Exception {
        var user = createAccount(Role.FARMER, true);
        String email = user.getEmail();
        var body = Map.of("email", email);
        String prefix = "/api/auth/";
        assertEquals(202, post(prefix + "forgot-password", body).statusCode());
        String first = nthCode(email, 1);
        String firstHash = jdbc.queryForObject("select otp_hash from password_recovery where user_id=?", String.class, user.getId());
        assertEquals(202, post(prefix + "resend-otp", body).statusCode());
        assertTrue(firstHash.equals(jdbc.queryForObject("select otp_hash from password_recovery where user_id=?", String.class, user.getId())));

        allowResend(user.getId());
        assertEquals(202, post(prefix + "resend-otp", body).statusCode());
        String second = nthCode(email, 2);
        assertTrue(!first.equals(second));
        assertEquals(400, post(prefix + "verify-otp", Map.of("email", email, "otp", first)).statusCode());
        jdbc.update("update password_recovery set otp_expires_at='2000-01-01' where user_id=?", user.getId());
        assertEquals(400, post(prefix + "verify-otp", Map.of("email", email, "otp", second)).statusCode());

        allowResend(user.getId());
        assertEquals(202, post(prefix + "resend-otp", body).statusCode());
        String third = nthCode(email, 3);
        for (int attempt = 0; attempt < 5; attempt++) {
            assertEquals(400, post(prefix + "verify-otp", Map.of("email", email, "otp", wrongCode(third))).statusCode());
        }
        assertEquals(400, post(prefix + "verify-otp", Map.of("email", email, "otp", third)).statusCode());

        allowResend(user.getId());
        assertEquals(202, post(prefix + "resend-otp", body).statusCode());
        var grant = post(prefix + "verify-otp", Map.of("email", email, "otp", nthCode(email, 4)));
        assertEquals(200, grant.statusCode());
        jdbc.update("update password_recovery set reset_expires_at='2000-01-01' where user_id=?", user.getId());
        String token = json.readTree(grant.body()).path("resetToken").asText();
        assertEquals(400, post(prefix + "reset-password", resetBody(email, token, newPassword())).statusCode());
        assertEquals(429, post(prefix + "resend-otp", body).statusCode());
        assertEquals(email, login(email).getEmail());

        try {
            int last = 202;
            for (int attempt = 0; attempt < 26 && last != 429; attempt++) {
                last = post(prefix + "forgot-password", Map.of("email", newEmail())).statusCode();
            }
            assertEquals(429, last);
        } finally {
            // This database is the isolated test schema validated by isolatedConfiguration.
            jdbc.update("delete from password_rate_limits where request_count=26");
        }
    }

    @Test
    void blocksRecoveryForDisabledAccountsAndChangesPasswordsForEveryAuthenticatedRole() throws Exception {
        String prefix = "/api/auth/";
        var disabled = createAccount(Role.FARMER, false);
        assertEquals(202, post(prefix + "forgot-password", Map.of("email", disabled.getEmail())).statusCode());
        assertEquals(0L, jdbc.queryForObject("select count(*) from password_recovery where user_id=?", Long.class, disabled.getId()));
        assertEquals(400, post(prefix + "verify-otp", Map.of("email", disabled.getEmail(), "otp", "000000")).statusCode());
        assertEquals(401, post(prefix + "change-password", Map.of("currentPassword", PASSWORD, "password", newPassword(),
                "confirmPassword", newPassword())).statusCode());

        for (Role role : Role.values()) {
            String email = role == Role.SHOP_OWNER ? createApprovedShop("Password change test shop")
                    : createAccount(role, true).getEmail();
            String jwt = login(email).getToken();
            String replacement = newPassword();
            String path = prefix + "change-password";
            assertEquals(400, send("POST", path, jwt, Map.of("currentPassword", "incorrect", "password", replacement,
                    "confirmPassword", replacement)).statusCode());
            assertEquals(400, send("POST", path, jwt, Map.of("currentPassword", PASSWORD, "password", replacement,
                    "confirmPassword", newPassword())).statusCode());
            assertEquals(400, send("POST", path, jwt, Map.of("currentPassword", PASSWORD, "password", "weak",
                    "confirmPassword", "weak")).statusCode());
            assertEquals(204, send("POST", path, jwt, Map.of("currentPassword", PASSWORD, "password", replacement,
                    "confirmPassword", replacement)).statusCode());
            assertEquals(401, get(prefix + "session", jwt).statusCode());
            assertEquals(401, post(prefix + "login", Map.of("email", email, "password", PASSWORD)).statusCode());
            var signedIn = post(prefix + "login", Map.of("email", email, "password", replacement));
            assertEquals(200, signedIn.statusCode());
            String currentJwt = json.readTree(signedIn.body()).path("token").asText();
            var reuse = send("POST", path, currentJwt, Map.of("currentPassword", replacement,
                    "password", replacement, "confirmPassword", replacement));
            assertEquals(400, reuse.statusCode());
            assertEquals("Choose a password different from your current password.", json.readTree(reuse.body()).path("detail").asText());
            assertFalse(awaitMail(message -> email.equals(message.to()) && message.subject().contains("was changed")).html().contains(replacement));
        }
    }

    private List<HttpResponse<String>> parallelPosts(String path, Map<String, ?> payload) throws Exception {
        var request = request(path).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(payload))).build();
        var first = client.sendAsync(request, HttpResponse.BodyHandlers.ofString());
        var second = client.sendAsync(request, HttpResponse.BodyHandlers.ofString());
        return List.of(first.get(), second.get());
    }

    private Mail awaitMail(Predicate<Mail> predicate) throws Exception {
        awaitCondition(() -> sent.stream().anyMatch(predicate));
        return sent.stream().filter(predicate).findFirst().orElseThrow();
    }

    private static void awaitCondition(java.util.function.BooleanSupplier predicate) throws InterruptedException {
        for (int attempt = 0; attempt < 100; attempt++) {
            if (predicate.getAsBoolean()) return;
            Thread.sleep(40);
        }
        assertTrue(predicate.getAsBoolean(), "Expected asynchronous delivery state was not reached");
    }

    private String nthCode(String email, int index) throws Exception {
        Predicate<Mail> matching = mail -> email.equals(mail.to()) && mail.subject().contains("verification code");
        awaitCondition(() -> sent.stream().filter(matching).count() >= index);
        return codeFrom(sent.stream().filter(matching).skip(index - 1).findFirst().orElseThrow());
    }

    private static String codeFrom(Mail mail) {
        var match = Pattern.compile(">([0-9]{6})</p>").matcher(mail.html());
        assertTrue(match.find(), "The OTP email must contain a six-digit code");
        return match.group(1);
    }

    private static String wrongCode(String code) {
        return code.equals("000000") ? "111111" : "000000";
    }

    private void allowResend(long userId) {
        jdbc.update("update password_recovery set issued_at='2000-01-01' where user_id=?", userId);
    }

    private static String newPassword() {
        return "Ag7!" + UUID.randomUUID();
    }

    private static Map<String, String> resetBody(String email, String token, String password) {
        return Map.of("email", email, "resetToken", token, "password", password, "confirmPassword", password);
    }

    private record Mail(String to, String subject, String html, String from, String replyTo) {}

    @Test
    void registersAndAuthenticatesFarmerWithExistingProfileAndCropContracts() throws Exception {
        String email = newEmail();
        Map<String, Object> registration = farmerRegistration(email);
        assertEquals(201, post("/api/auth/farmer/register", registration).statusCode());
        var login = login(email);
        assertEquals("FARMER", login.getRole());
        assertEquals(200, get("/api/farmer/me", login.getToken()).statusCode());
        assertEquals(200, get("/api/farmer/crops", login.getToken()).statusCode());
        assertEquals("FARMER", json.readTree(get("/api/auth/session", login.getToken()).body()).path("role").asText());
        assertEquals(409, post("/api/auth/farmer/register", farmerRegistration(email.toUpperCase(java.util.Locale.ROOT))).statusCode());
    }

    @Test
    void persistsShopRegistrationAndQueuesAllDetailsWhileLoginIsPending() throws Exception {
        String email = newEmail();
        var registration = shopRegistration(email, "Pending review test shop");
        registration.put("gstin", "27AABCU9603R1ZX");
        assertEquals(201, post("/api/auth/shop/register", registration).statusCode());
        assertTrue(awaitMail(message -> email.equals(message.to())).html().contains("verification is pending"));
        var owner = userRepository.findByEmail(email).orElseThrow();
        assertEquals(Role.SHOP_OWNER, owner.getRole());
        assertTrue(owner.isEnabled());
        assertEquals("PENDING", shopStatus(owner.getId()));

        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var directory = get("/api/admin/shops", admin.getToken());
        assertEquals(200, directory.statusCode());
        var account = java.util.stream.StreamSupport.stream(json.readTree(directory.body()).spliterator(), false)
                .filter(row -> row.path("userId").asLong() == owner.getId())
                .findFirst().orElseThrow();
        assertEquals("PENDING", account.path("profile").path("verificationStatus").asText());
        for (String field : List.of("email", "fullName", "mobileNumber")) {
            assertEquals(registration.get(field), account.path(field).asText(), field);
        }
        for (String field : List.of("shopName", "shopAddress", "city", "district", "state", "dealerLicenseNumber", "gstin")) {
            assertEquals(registration.get(field), account.path("profile").path(field).asText(), field);
        }
        assertFalse(account.has("password"));
        assertFalse(account.path("profile").has("password"));
        assertShopLoginDenied(email, 403, "Your account is pending admin verification.");
        assertEquals(401, post("/api/auth/login", Map.of("email", email, "password", "Incorrect123")).statusCode());
        assertEquals(401, get("/api/shop/dashboard", null).statusCode());
    }

    @Test
    void authenticatesAdminAndRejectsCrossRoleAccess() throws Exception {
        var admin = createAccount(Role.ADMIN, true);
        var farmer = createAccount(Role.FARMER, true);
        var adminLogin = login(admin.getEmail());
        var farmerLogin = login(farmer.getEmail());

        assertEquals("ADMIN", adminLogin.getRole());
        assertEquals(200, get("/api/admin/test", adminLogin.getToken()).statusCode());
        assertEquals(403, get("/api/farmer/me", adminLogin.getToken()).statusCode());
        assertEquals(403, get("/api/shop/me", adminLogin.getToken()).statusCode());
        assertEquals(403, get("/api/admin/test", farmerLogin.getToken()).statusCode());
        assertEquals(200, get("/api/auth/session", farmerLogin.getToken()).statusCode());
    }

    @Test
    void rejectsInvalidCredentialsAndExistingTokensAfterAccountDisable() throws Exception {
        var account = createAccount(Role.FARMER, true);
        var login = login(account.getEmail());
        assertEquals(401, post("/api/auth/login", Map.of("email", account.getEmail(), "password", "Incorrect123")).statusCode());
        assertEquals(200, get("/api/auth/session", login.getToken()).statusCode());

        account.setEnabled(false);
        userRepository.saveAndFlush(account);
        assertEquals(401, post("/api/auth/login", Map.of("email", account.getEmail(), "password", PASSWORD)).statusCode());
        assertEquals(401, get("/api/auth/session", login.getToken()).statusCode());
        assertEquals(401, get("/api/farmer/crops", login.getToken()).statusCode());
    }

    @Test
    void rejectsMissingMalformedAndExpiredTokens() throws Exception {
        assertEquals(401, get("/api/farmer/me", null).statusCode());
        assertEquals(401, get("/api/shop/me", "invalid-token").statusCode());
        var account = createAccount(Role.ADMIN, true);
        String expired = Jwts.builder()
                .subject(account.getEmail())
                .claim("userId", account.getId())
                .claim("role", account.getRole().name())
                .issuedAt(Date.from(Instant.now().minusSeconds(120)))
                .expiration(Date.from(Instant.now().minusSeconds(60)))
                .signWith(Keys.hmacShaKeyFor(SIGNING_KEY))
                .compact();
        assertEquals(401, get("/api/admin/test", expired).statusCode());
    }

    @Test
    void permitsConfiguredOriginAndRejectsOtherOrigins() throws Exception {
        assertEquals(TEST_ORIGIN, preflight(TEST_ORIGIN).headers().firstValue("Access-Control-Allow-Origin").orElseThrow());
        assertEquals(403, preflight("https://unconfigured.example").statusCode());
    }

    @Test
    void validatesAndPersistsContactMessages() throws Exception {
        String subject = "Phase Two " + UUID.randomUUID();
        var message = Map.of("name", "Test Farmer", "email", newEmail(), "role", "Farmer",
                "subject", subject, "message", "Question about crop registration.");
        assertEquals(400, post("/api/contact", Map.of("email", "invalid")).statusCode());
        assertEquals(201, post("/api/contact", message).statusCode());
        try (var connection = java.sql.DriverManager.getConnection(
                System.getenv("AGRIDEMAND_TEST_DB_URL"),
                System.getenv("AGRIDEMAND_TEST_DB_USERNAME"),
                System.getenv("AGRIDEMAND_TEST_DB_PASSWORD"));
             var statement = connection.prepareStatement("SELECT COUNT(*) FROM contact_messages WHERE subject = ?")) {
            statement.setString(1, subject);
            try (var rows = statement.executeQuery()) {
                assertTrue(rows.next());
                assertEquals(1, rows.getInt(1));
            }
        }
    }

    @Test
    void updatesOnlyTheAuthenticatedFarmerAndPreservesNewFieldsForLegacyClients() throws Exception {
        String email = createFarmer();
        var farmer = login(email);
        var other = login(createFarmer());
        Map<String, Object> update = new java.util.HashMap<>(Map.of(
                "fullName", "Updated Farmer", "mobileNumber", "9876543210",
                "residentialAddress", "Updated house", "village", "Updated village",
                "district", "Pune", "state", "Maharashtra", "landholdingAcres", 7.5,
                "soilClassification", "Alluvial Soil", "irrigationType", "Drip Irrigation"));
        assertEquals(200, send("PUT", "/api/farmer/me", farmer.getToken(), update).statusCode());
        update.remove("irrigationType");
        assertEquals(200, send("PUT", "/api/farmer/me", farmer.getToken(), update).statusCode());

        var ownProfile = json.readTree(get("/api/farmer/me", login(email).getToken()).body());
        assertEquals("Drip Irrigation", ownProfile.path("irrigationType").asText());
        assertEquals("Updated house", ownProfile.path("residentialAddress").asText());
        assertEquals(7.5, ownProfile.path("landholdingAcres").asDouble());
        var ownAccount = json.readTree(get("/api/farmer/me?userId=" + farmer.getUserId(), other.getToken()).body());
        assertEquals(other.getUserId(), ownAccount.path("userId").asLong());
        assertEquals("Test address", ownAccount.path("residentialAddress").asText());
        update.put("landholdingAcres", -1);
        assertEquals(400, send("PUT", "/api/farmer/me", farmer.getToken(), update).statusCode());
        update.put("landholdingAcres", 7.5);
        update.put("irrigationType", null);
        assertEquals(200, send("PUT", "/api/farmer/me", farmer.getToken(), update).statusCode());
        assertTrue(json.readTree(get("/api/farmer/me", farmer.getToken()).body()).path("irrigationType").isNull());
    }

    @Test
    void persistsCropCrudAndRejectsCrossAccountCropIds() throws Exception {
        String email = createFarmer();
        var farmer = login(email);
        var other = login(createFarmer());
        var crop = new java.util.HashMap<String, Object>(Map.of(
                "name", "Soybean", "season", "Kharif", "stage", "Germination",
                "sowingDate", "2026-06-10", "expectedHarvest", "2026-09-10", "landArea", 2.0,
                "health", "Good"));
        var created = send("POST", "/api/farmer/crops", farmer.getToken(), crop);
        assertEquals(201, created.statusCode());
        long cropId = json.readTree(created.body()).path("id").asLong();
        assertTrue(cropId > 0);
        String item = "/api/farmer/crops/" + cropId;
        assertEquals(404, send("PUT", item, other.getToken(), crop).statusCode());
        assertEquals(404, send("DELETE", item, other.getToken(), null).statusCode());
        assertEquals(0, json.readTree(get("/api/farmer/crops", other.getToken()).body()).size());

        crop.put("stage", "Maturity");
        crop.put("health", "Attention Needed");
        crop.put("variety", "JS-335");
        assertEquals(200, send("PUT", item, farmer.getToken(), crop).statusCode());
        var saved = json.readTree(get("/api/farmer/crops", login(email).getToken()).body()).get(0);
        assertEquals(cropId, saved.path("id").asLong());
        assertEquals("Maturity", saved.path("stage").asText());
        assertEquals("Attention Needed", saved.path("health").asText());
        assertEquals("JS-335", saved.path("variety").asText());

        crop.put("expectedHarvest", "2026-05-01");
        assertEquals(400, send("PUT", item, farmer.getToken(), crop).statusCode());
        crop.remove("stage");
        assertEquals(400, send("POST", "/api/farmer/crops", farmer.getToken(), crop).statusCode());
        assertEquals(204, send("DELETE", item, farmer.getToken(), null).statusCode());
        assertEquals(0, json.readTree(get("/api/farmer/crops", farmer.getToken()).body()).size());
    }

    @Test
    void updatesOnlyTheShopOwnersProfileWithoutChangingVerification() throws Exception {
        String email = createApprovedShop("Owner profile test");
        var owner = login(email);
        var other = login(createApprovedShop("Other profile test"));
        var farmer = login(createFarmer());
        var update = new java.util.HashMap<String, Object>(Map.of(
                "fullName", "Edited owner", "mobileNumber", "9876543210", "shopName", "Edited shop",
                "shopAddress", "Updated market road", "city", "Satara", "district", "Satara",
                "state", "Maharashtra", "dealerLicenseNumber", "UPDATED-" + UUID.randomUUID(),
                "gstin", "27aabcu9603r1zx"));
        assertEquals(403, send("PUT", "/api/shop/me", farmer.getToken(), update).statusCode());
        assertEquals(200, send("PUT", "/api/shop/me", owner.getToken(), update).statusCode());
        var saved = json.readTree(get("/api/shop/me", login(email).getToken()).body());
        assertEquals("Edited shop", saved.path("shopName").asText());
        assertEquals("27AABCU9603R1ZX", saved.path("gstin").asText());
        assertEquals("APPROVED", saved.path("verificationStatus").asText());
        var otherProfile = json.readTree(get("/api/shop/me?userId=" + owner.getUserId(), other.getToken()).body());
        assertEquals(other.getUserId(), otherProfile.path("userId").asLong());
        assertEquals("Other profile test", otherProfile.path("shopName").asText());
        update.put("dealerLicenseNumber", otherProfile.path("dealerLicenseNumber").asText());
        assertEquals(409, send("PUT", "/api/shop/me", owner.getToken(), update).statusCode());
    }

    @Test
    void listsAccountDetailsAndPersistsAdminActivationForBothRoles() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var farmer = login(createFarmer());
        var shop = login(createApprovedShop("Directory status test"));
        for (String directory : new String[]{"farmers", "shops"}) {
            LoginResponse account = directory.equals("farmers") ? farmer : shop;
            String list = "/api/admin/" + directory;
            String details = list + "/" + account.getUserId();
            String status = details + "/status";

            assertEquals(401, get(list, null).statusCode());
            assertEquals(403, get(list, account.getToken()).statusCode());
            assertEquals(403, send("PATCH", status, account.getToken(), Map.of("enabled", false)).statusCode());
            var records = get(list, admin.getToken());
            assertEquals(200, records.statusCode());
            assertTrue(java.util.stream.StreamSupport.stream(json.readTree(records.body()).spliterator(), false)
                    .anyMatch(row -> row.path("userId").asLong() == account.getUserId()));
            var detail = get(details, admin.getToken());
            assertEquals(200, detail.statusCode());
            var data = json.readTree(detail.body());
            assertTrue(data.path("enabled").asBoolean());
            assertFalse(data.has("password"));
            assertFalse(data.path("profile").has("password"));
            assertEquals(400, send("PATCH", status, admin.getToken(), Map.of()).statusCode());

            assertEquals(200, send("PATCH", status, admin.getToken(), Map.of("enabled", false)).statusCode());
            assertFalse(json.readTree(get(details, admin.getToken()).body()).path("enabled").asBoolean());
            assertEquals(401, get("/api/auth/session", account.getToken()).statusCode());
            assertEquals(401, post("/api/auth/login", Map.of("email", account.getEmail(), "password", PASSWORD)).statusCode());
            assertEquals(200, send("PATCH", status, admin.getToken(), Map.of("enabled", true)).statusCode());
            assertTrue(json.readTree(get(details, admin.getToken()).body()).path("enabled").asBoolean());
            assertEquals(account.getRole(), login(account.getEmail()).getRole());
        }
        assertEquals(404, get("/api/admin/farmers/" + shop.getUserId(), admin.getToken()).statusCode());
    }

    @Test
    void recordsShopVerificationDecisionsAndKeepsActivationSeparate() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var farmer = login(createFarmer());
        var other = login(createApprovedShop("Existing approved shop"));
        String accepted = createShop("Approved test shop");
        String rejected = createShop("Rejected test shop");
        long acceptedId = userRepository.findByEmail(accepted).orElseThrow().getId();
        long rejectedId = userRepository.findByEmail(rejected).orElseThrow().getId();
        String approve = "/api/admin/shops/" + acceptedId + "/verify";
        String reject = "/api/admin/shops/" + rejectedId + "/verify";
        for (String token : List.of(farmer.getToken(), other.getToken())) {
            assertEquals(403, get("/api/admin/shops", token).statusCode());
            assertEquals(403, send("PUT", approve, token, Map.of("status", "APPROVED")).statusCode());
        }
        assertEquals(400, send("PUT", approve, admin.getToken(), Map.of("status", "PENDING")).statusCode());
        assertEquals(400, send("PUT", reject, admin.getToken(), Map.of("status", "REJECTED", "notes", "  ")).statusCode());

        assertEquals(200, send("PUT", approve, admin.getToken(), Map.of("status", "APPROVED")).statusCode());
        assertEquals(200, send("PUT", reject, admin.getToken(),
                Map.of("status", "REJECTED", "notes", "Dealer license requires correction")).statusCode());
        assertEquals(409, send("PUT", approve, admin.getToken(), Map.of("status", "APPROVED")).statusCode());
        assertEquals("APPROVED", shopStatus(acceptedId));
        assertEquals("REJECTED", shopStatus(rejectedId));
        var approvedLogin = login(accepted);
        assertEquals("SHOP_OWNER", approvedLogin.getRole());
        for (String path : List.of("/api/auth/session", "/api/shop/dashboard", "/api/shop/me", "/api/shop/products",
                "/api/shop/inventory", "/api/shop/enquiries", "/api/shop/orders", "/api/shop/analytics", "/api/shop/settings")) {
            assertEquals(200, get(path, approvedLogin.getToken()).statusCode(), path);
        }
        assertEquals("APPROVED", json.readTree(get("/api/shop/me", approvedLogin.getToken()).body()).path("verificationStatus").asText());
        var declined = json.readTree(get("/api/admin/shops/" + rejectedId, admin.getToken()).body()).path("profile");
        assertEquals("REJECTED", declined.path("verificationStatus").asText());
        assertEquals("Dealer license requires correction", declined.path("verificationNotes").asText());
        assertShopLoginDenied(rejected, 403, "Your shop verification was rejected. Contact support for help.");
        var notices = json.readTree(get("/api/shop/notifications", approvedLogin.getToken()).body()).path("items");
        assertEquals(1, notices.size());
        assertEquals("SHOP_VERIFICATION", notices.get(0).path("type").asText());
        assertEquals("Your shop verification was approved.", notices.get(0).path("message").asText());
    }

    @Test
    void rejectsPreviouslyIssuedTokensForUnverifiedAndDisabledShops() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var pending = userRepository.findByEmail(createShop("Legacy pending shop")).orElseThrow();
        var missingProfile = createAccount(Role.SHOP_OWNER, true);
        for (var owner : List.of(pending, missingProfile)) {
            String token = Jwts.builder().subject(owner.getEmail())
                    .claim("userId", owner.getId()).claim("role", owner.getRole().name())
                    .claim("sessionVersion", owner.getSessionVersion()).expiration(Date.from(Instant.now().plusSeconds(180)))
                    .signWith(Keys.hmacShaKeyFor(SIGNING_KEY)).compact();
            assertEquals(401, get("/api/auth/session", token).statusCode());
            assertEquals(401, get("/api/shop/dashboard", token).statusCode());
            assertEquals(401, send("PUT", "/api/shop/me", token, Map.of()).statusCode());
            if (owner == pending) {
                assertEquals(200, send("PUT", "/api/admin/shops/" + owner.getId() + "/verify", admin.getToken(),
                        Map.of("status", "REJECTED", "notes", "License could not be verified")).statusCode());
                assertEquals(401, get("/api/auth/session", token).statusCode());
                assertEquals(401, get("/api/shop/products", token).statusCode());
            }
        }
        var approved = login(createApprovedShop("Disabled approved shop"));
        assertEquals(200, send("PATCH", "/api/admin/shops/" + approved.getUserId() + "/status", admin.getToken(),
                Map.of("enabled", false)).statusCode());
        assertShopLoginDenied(approved.getEmail(), 401, "Your account is disabled");
        assertEquals(401, get("/api/shop/dashboard", approved.getToken()).statusCode());
    }

    @Test
    void serializesDuplicateShopApprovalsAndCreatesOneNotification() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        String shop = createShop("Concurrent approval shop");
        long id = userRepository.findByEmail(shop).orElseThrow().getId();
        var approval = request("/api/admin/shops/" + id + "/verify")
                .header("Authorization", "Bearer " + admin.getToken()).header("Content-Type", "application/json")
                .PUT(HttpRequest.BodyPublishers.ofString("{\"status\":\"APPROVED\"}")).build();
        var first = client.sendAsync(approval, HttpResponse.BodyHandlers.discarding());
        var second = client.sendAsync(approval, HttpResponse.BodyHandlers.discarding());
        CompletableFuture.allOf(first, second).join();
        assertEquals(List.of(200, 409), List.of(first.join().statusCode(), second.join().statusCode()).stream().sorted().toList());
        assertEquals("APPROVED", shopStatus(id));
        var items = json.readTree(get("/api/shop/notifications", login(shop).getToken()).body()).path("items");
        assertEquals(1, items.size());
        assertEquals("SHOP_VERIFICATION", items.get(0).path("type").asText());
    }

    @Test
    void managesCategoriesAndProductsWithRoleAndOwnerChecks() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var shop = login(createApprovedShop("Catalog owner"));
        var other = login(createApprovedShop("Other catalog owner"));
        var farmer = login(createFarmer());
        String categories = "/api/admin/categories";
        String categoryName = "Seeds " + UUID.randomUUID();
        var category = Map.of("name", categoryName);
        assertEquals(403, send("POST", categories, shop.getToken(), category).statusCode());
        assertEquals(403, send("POST", categories, farmer.getToken(), category).statusCode());
        var created = send("POST", categories, admin.getToken(), category);
        assertEquals(201, created.statusCode());
        long categoryId = json.readTree(created.body()).path("id").asLong();
        assertEquals(409, send("POST", categories, admin.getToken(),
                Map.of("name", categoryName.toUpperCase(java.util.Locale.ROOT))).statusCode());

        var payload = catalogProduct(categoryId, 12, LocalDate.now().plusDays(90));
        assertEquals(403, send("POST", "/api/shop/products", farmer.getToken(), payload).statusCode());
        var shopProduct = send("POST", "/api/shop/products", shop.getToken(), payload);
        assertEquals(201, shopProduct.statusCode());
        long productId = json.readTree(shopProduct.body()).path("id").asLong();
        String product = "/api/shop/products/" + productId;
        assertEquals(404, get(product, other.getToken()).statusCode());
        assertEquals(404, send("PUT", product, other.getToken(), payload).statusCode());
        assertEquals(404, send("DELETE", product, other.getToken(), null).statusCode());
        assertEquals(409, send("DELETE", categories + "/" + categoryId, admin.getToken(), null).statusCode());
        var rows = json.readTree(get(categories, admin.getToken()).body());
        assertTrue(java.util.stream.StreamSupport.stream(rows.spliterator(), false)
                .anyMatch(row -> row.path("id").asLong() == categoryId && row.path("productCount").asInt() == 1));

        payload.put("name", "Updated catalog product");
        payload.put("price", new java.math.BigDecimal("129.95"));
        assertEquals(200, send("PUT", product, shop.getToken(), payload).statusCode());
        var saved = json.readTree(get("/api/farmer/products/" + productId, farmer.getToken()).body());
        assertEquals("Updated catalog product", saved.path("name").asText());
        assertEquals("129.95", saved.path("price").asText());
        assertEquals(shop.getUserId(), saved.path("shopOwnerId").asLong());
        assertEquals(200, get("/api/admin/products/" + productId, admin.getToken()).statusCode());

        payload.put("shopOwnerId", other.getUserId());
        assertEquals(400, send("POST", "/api/shop/products", shop.getToken(), payload).statusCode());
        var adminProduct = send("POST", "/api/admin/products", admin.getToken(), payload);
        assertEquals(201, adminProduct.statusCode());
        long adminProductId = json.readTree(adminProduct.body()).path("id").asLong();
        assertEquals(200, get("/api/shop/products/" + adminProductId, other.getToken()).statusCode());
        assertEquals(204, send("DELETE", "/api/admin/products/" + adminProductId, admin.getToken(), null).statusCode());
        assertEquals(204, send("DELETE", product, shop.getToken(), null).statusCode());
        assertEquals(404, get("/api/farmer/products/" + productId, farmer.getToken()).statusCode());
        assertEquals(204, send("DELETE", categories + "/" + categoryId, admin.getToken(), null).statusCode());
    }

    @Test
    void keepsInventoryAndFarmerAvailabilityConsistentAndValidatesStock() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var owner = login(createApprovedShop("Stock owner"));
        var other = login(createApprovedShop("Other stock owner"));
        var farmer = login(createFarmer());
        var category = send("POST", "/api/admin/categories", admin.getToken(), Map.of("name", "Stock " + UUID.randomUUID()));
        assertEquals(201, category.statusCode());
        long categoryId = json.readTree(category.body()).path("id").asLong();
        var product = send("POST", "/api/shop/products", owner.getToken(), catalogProduct(categoryId, 7, LocalDate.now().plusDays(15)));
        assertEquals(201, product.statusCode());
        long id = json.readTree(product.body()).path("id").asLong();
        String path = "/api/shop/products/" + id;
        String browse = "/api/farmer/products/" + id;

        assertEquals(404, send("PUT", path + "/stock", other.getToken(), Map.of("quantity", 3)).statusCode());
        assertEquals(404, send("POST", path + "/restock", other.getToken(), Map.of("quantity", 3)).statusCode());
        assertEquals(403, send("PUT", path + "/stock", farmer.getToken(), Map.of("quantity", 3)).statusCode());
        assertEquals(400, send("PUT", path + "/stock", owner.getToken(), Map.of("quantity", -1)).statusCode());
        assertEquals(400, send("PUT", path + "/stock", owner.getToken(), Map.of("quantity", 1.5)).statusCode());
        assertEquals(400, send("POST", path + "/restock", owner.getToken(), Map.of("quantity", 0)).statusCode());
        assertEquals("EXPIRING_SOON", json.readTree(get(browse, farmer.getToken()).body()).path("status").asText());

        assertEquals(200, send("PUT", path + "/stock", owner.getToken(), Map.of("quantity", 0)).statusCode());
        assertEquals("OUT_OF_STOCK", json.readTree(get(browse, farmer.getToken()).body()).path("status").asText());
        assertEquals(200, send("POST", path + "/restock", owner.getToken(), Map.of("quantity", 3)).statusCode());
        var inventory = json.readTree(get("/api/shop/inventory", login(owner.getEmail()).getToken()).body()).get(0);
        assertEquals(id, inventory.path("id").asLong());
        assertEquals(3, inventory.path("availableQuantity").asInt());
        assertEquals("LOW_STOCK", inventory.path("status").asText());
        assertEquals(3, json.readTree(get(browse, farmer.getToken()).body()).path("availableQuantity").asInt());
        assertEquals(0, json.readTree(get("/api/shop/inventory", other.getToken()).body()).size());

        assertEquals(200, send("PUT", path, owner.getToken(), catalogProduct(categoryId, 3, LocalDate.now().minusDays(1))).statusCode());
        assertEquals(404, get(browse, farmer.getToken()).statusCode());
        assertEquals("EXPIRED", json.readTree(get(path, owner.getToken()).body()).path("expiryStatus").asText());
    }

    @Test
    void persistsRequirementsAndRestrictsQuoteAccess() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var farmer = login(createFarmer());
        var other = login(createFarmer());
        var shop = login(createApprovedShop("Requirement visibility test"));
        long categoryId = newTransactionCategory(admin);
        String path = "/api/farmer/requirements";
        var payload = new java.util.HashMap<String, Object>(Map.of("product", "Cotton inputs", "categoryId", categoryId,
                "requiredQuantity", 10, "unit", "bags", "requiredDate", LocalDate.now().plusDays(7).toString(),
                "crop", "Cotton", "additionalMessage", "Fresh stock"));
        assertEquals(401, get(path, null).statusCode());
        assertEquals(403, send("POST", path, shop.getToken(), payload).statusCode());
        payload.put("requiredQuantity", 1.5);
        assertEquals(400, send("POST", path, farmer.getToken(), payload).statusCode());
        payload.put("requiredQuantity", 10);
        payload.put("crop", " ");
        assertEquals(400, send("POST", path, farmer.getToken(), payload).statusCode());
        payload.put("crop", "Cotton");
        var created = send("POST", path, farmer.getToken(), payload);
        assertEquals(201, created.statusCode());
        var record = json.readTree(created.body());
        long id = record.path("id").asLong();
        assertEquals("PENDING", record.path("status").asText());
        String category = record.path("category").asText();
        assertEquals(204, send("DELETE", "/api/admin/categories/" + categoryId, admin.getToken(), null).statusCode());
        var saved = json.readTree(get(path, login(farmer.getEmail()).getToken()).body()).get(0);
        assertEquals(id, saved.path("id").asLong());
        assertEquals("Cotton inputs", saved.path("product").asText());
        assertEquals(category, saved.path("category").asText());
        assertEquals(0, json.readTree(get(path, other.getToken()).body()).size());
        var empty = get(path + "/" + id + "/responses", farmer.getToken());
        assertEquals(200, empty.statusCode());
        assertEquals(0, json.readTree(empty.body()).size());
        assertEquals(404, get(path + "/" + id + "/responses", other.getToken()).statusCode());
    }

    @Test
    void repliesAndConvertsAnEnquiryOnceThenRestoresStockOnCancellation() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var farmer = login(createFarmer());
        var otherFarmer = login(createFarmer());
        var shop = login(createApprovedShop("Enquiry owner"));
        var otherShop = login(createApprovedShop("Other enquiry shop"));
        long category = newTransactionCategory(admin);
        long productId = newTransactionProduct(shop, category, 6);
        String inbox = "/api/shop/enquiries";
        String submitted = "/api/farmer/enquiries";
        assertEquals(400, send("POST", submitted, farmer.getToken(),
                Map.of("productId", productId, "quantity", 0, "message", "Fresh stock?")).statusCode());
        var response = send("POST", submitted, farmer.getToken(),
                Map.of("productId", productId, "quantity", 3, "message", "Fresh stock?"));
        assertEquals(201, response.statusCode());
        var enquiry = json.readTree(response.body());
        assertEquals("PENDING", enquiry.path("status").asText());
        String path = inbox + "/" + enquiry.path("id").asLong();
        assertEquals(6, availableStock(shop, productId));
        assertEquals(0, json.readTree(get(submitted, otherFarmer.getToken()).body()).size());
        assertEquals(0, json.readTree(get(inbox, otherShop.getToken()).body()).size());
        assertEquals(403, get(inbox, farmer.getToken()).statusCode());
        assertEquals(404, get(path, otherShop.getToken()).statusCode());
        assertEquals(404, send("POST", path + "/respond", otherShop.getToken(), Map.of("message", "Yes")).statusCode());
        assertEquals(404, send("POST", path + "/convert-to-order", otherShop.getToken(), null).statusCode());
        assertEquals(200, send("POST", path + "/respond", shop.getToken(), Map.of("message", "Available today")).statusCode());
        var savedReply = json.readTree(get(submitted, login(farmer.getEmail()).getToken()).body()).get(0);
        assertEquals("RESPONDED", savedReply.path("status").asText());
        assertEquals("Available today", savedReply.path("responseMessage").asText());
        assertEquals(6, availableStock(shop, productId));

        var converted = send("POST", path + "/convert-to-order", shop.getToken(), null);
        assertEquals(200, converted.statusCode(), converted.body());
        var order = json.readTree(converted.body());
        long orderId = order.path("id").asLong();
        assertEquals("330.75", order.path("totalAmount").asText());
        assertEquals("SHOP_PICKUP", order.path("deliveryType").asText());
        assertEquals("CASH_ON_DELIVERY", order.path("paymentMethod").asText());
        assertEquals("CONVERTED_TO_ORDER", json.readTree(get(path, shop.getToken()).body()).path("status").asText());
        assertEquals(orderId, json.readTree(send("POST", path + "/convert-to-order", shop.getToken(), null).body()).path("id").asLong());
        assertEquals(409, send("POST", path + "/respond", shop.getToken(), Map.of("message", "Changed")).statusCode());
        assertEquals(3, availableStock(shop, productId));
        String product = "/api/shop/products/" + productId;
        assertEquals(409, send("DELETE", product, shop.getToken(), null).statusCode());
        var differentUnit = catalogProduct(category, 3, LocalDate.now().plusDays(60));
        differentUnit.put("unit", "bottle");
        assertEquals(409, send("PUT", product, shop.getToken(), differentUnit).statusCode());
        assertEquals(400, send("PUT", product + "/stock", shop.getToken(), Map.of("quantity", Integer.MAX_VALUE)).statusCode());

        String orderPath = "/api/shop/orders/" + orderId;
        assertEquals(404, get(orderPath, otherShop.getToken()).statusCode());
        assertEquals(404, send("PUT", orderPath + "/status", otherShop.getToken(), Map.of("status", "CANCELLED")).statusCode());
        assertEquals(409, send("PUT", orderPath + "/status", shop.getToken(), Map.of("status", "COMPLETED")).statusCode());
        assertEquals(200, send("PUT", orderPath + "/status", shop.getToken(), Map.of("status", "CANCELLED")).statusCode());
        assertEquals(200, send("PUT", orderPath + "/status", shop.getToken(), Map.of("status", "CANCELLED")).statusCode());
        assertEquals(6, availableStock(shop, productId));
        assertEquals(204, send("DELETE", product, shop.getToken(), null).statusCode());
        assertTrue(json.readTree(get(path, shop.getToken()).body()).path("productId").isNull());
        String farmerOrder = "/api/farmer/orders/" + orderId;
        assertEquals(404, get(farmerOrder, otherFarmer.getToken()).statusCode());
        var history = json.readTree(get(farmerOrder, farmer.getToken()).body());
        assertEquals("CANCELLED", history.path("status").asText());
        assertEquals("Catalog product", history.path("items").get(0).path("productName").asText());
        assertEquals(2, history.path("trackingSteps").size());
        assertEquals(orderId, json.readTree(send("POST", path + "/convert-to-order", shop.getToken(), null).body()).path("id").asLong());
    }

    @Test
    void serializesConcurrentCheckoutAndPreservesCompletedTransactionsAndSales() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var farmer = login(createFarmer());
        var otherFarmer = login(createFarmer());
        var shop = login(createApprovedShop("Checkout owner"));
        var otherShop = login(createApprovedShop("Other checkout shop"));
        long category = newTransactionCategory(admin);
        long productId = newTransactionProduct(shop, category, 8);
        String path = "/api/farmer/orders";
        var checkout = new java.util.HashMap<String, Object>(Map.of("productId", productId, "quantity", 2,
                "deliveryType", "FARM_DELIVERY", "deliveryAddress", "Farm gate", "paymentMethod", "KISAN_CREDIT_CARD",
                "requestKey", UUID.randomUUID().toString()));
        var invalid = new java.util.HashMap<>(checkout);
        invalid.put("deliveryAddress", " ");
        assertEquals(400, send("POST", path, farmer.getToken(), invalid).statusCode());
        invalid.put("deliveryAddress", "Farm gate");
        invalid.put("quantity", 1.5);
        assertEquals(400, send("POST", path, farmer.getToken(), invalid).statusCode());
        assertEquals(403, send("POST", path, shop.getToken(), checkout).statusCode());
        assertEquals(403, get("/api/admin/orders", farmer.getToken()).statusCode());

        var clients = java.util.concurrent.Executors.newFixedThreadPool(2);
        long orderId;
        try {
            var first = clients.submit(() -> send("POST", path, farmer.getToken(), checkout));
            var second = clients.submit(() -> send("POST", path, farmer.getToken(), checkout));
            var placed = first.get(15, java.util.concurrent.TimeUnit.SECONDS);
            var retry = second.get(15, java.util.concurrent.TimeUnit.SECONDS);
            assertEquals(200, placed.statusCode(), placed.body());
            assertEquals(200, retry.statusCode(), retry.body());
            var order = json.readTree(placed.body());
            orderId = order.path("id").asLong();
            assertEquals(orderId, json.readTree(retry.body()).path("id").asLong());
            assertEquals("220.5", order.path("subtotal").asText());
            assertEquals(0, new java.math.BigDecimal("150.00").compareTo(order.path("deliveryFee").decimalValue()));
            assertEquals("370.5", order.path("totalAmount").asText());
            assertEquals("PENDING", order.path("paymentStatus").asText());
            assertEquals(6, availableStock(shop, productId));
            invalid.put("quantity", 3);
            assertEquals(409, send("POST", path, farmer.getToken(), invalid).statusCode());

            var large = new java.util.HashMap<>(checkout);
            large.put("quantity", 4);
            large.put("requestKey", UUID.randomUUID().toString());
            var competitor = new java.util.HashMap<>(large);
            competitor.put("requestKey", UUID.randomUUID().toString());
            var contender1 = clients.submit(() -> send("POST", path, farmer.getToken(), large));
            var contender2 = clients.submit(() -> send("POST", path, otherFarmer.getToken(), competitor));
            var outcomes = java.util.stream.IntStream.of(contender1.get(15, java.util.concurrent.TimeUnit.SECONDS).statusCode(),
                    contender2.get(15, java.util.concurrent.TimeUnit.SECONDS).statusCode()).sorted().toArray();
            org.junit.jupiter.api.Assertions.assertArrayEquals(new int[]{200, 409}, outcomes);
            assertEquals(2, availableStock(shop, productId));
        } finally {
            clients.shutdownNow();
        }

        String statusPath = "/api/shop/orders/" + orderId + "/status";
        assertEquals(403, send("PUT", statusPath, admin.getToken(), Map.of("status", "CONFIRMED")).statusCode());
        for (String status : new String[]{"CONFIRMED", "PROCESSING", "READY", "COMPLETED"}) {
            var updated = send("PUT", statusPath, shop.getToken(), Map.of("status", status));
            assertEquals(200, updated.statusCode(), updated.body());
            assertEquals(status, json.readTree(updated.body()).path("status").asText());
        }
        assertEquals(409, send("PUT", statusPath, shop.getToken(), Map.of("status", "CANCELLED")).statusCode());
        assertEquals(2, availableStock(shop, productId));
        var persisted = json.readTree(get(path + "/" + orderId, login(farmer.getEmail()).getToken()).body());
        assertEquals(5, persisted.path("trackingSteps").size());
        assertEquals("COMPLETED", persisted.path("status").asText());
        var sales = json.readTree(get("/api/shop/sales", shop.getToken()).body());
        assertEquals("370.5", sales.path("month").asText());
        assertEquals(orderId, sales.path("orders").get(0).path("id").asLong());
        assertEquals(0, json.readTree(get("/api/shop/sales", otherShop.getToken()).body()).path("orders").size());
        var allOrders = json.readTree(get("/api/admin/orders", admin.getToken()).body());
        assertTrue(java.util.stream.StreamSupport.stream(allOrders.spliterator(), false)
                .anyMatch(row -> row.path("id").asLong() == orderId));
        assertEquals(200, send("PATCH", "/api/admin/farmers/" + farmer.getUserId() + "/status", admin.getToken(),
                Map.of("enabled", false)).statusCode());
        assertEquals(401, get(path + "/" + orderId, farmer.getToken()).statusCode());
    }

    @Test
    void readsScopedDashboardsAndUsesCompletedSalesInReportWindows() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var before = json.readTree(get("/api/admin/dashboard", admin.getToken()).body());
        var farmer = login(createFarmer());
        var otherFarmer = login(createFarmer());
        var shop = login(createApprovedShop("Dashboard owner"));
        var otherShop = login(createApprovedShop("Empty dashboard owner"));
        var empty = json.readTree(get("/api/shop/dashboard", otherShop.getToken()).body());
        assertEquals(0, empty.path("inventory").path("products").asLong());
        assertEquals(0, empty.path("monthlySales").asDouble());
        assertEquals(0, empty.path("recentOrders").size());

        var category = newTransactionCategory(admin);
        var product = newTransactionProduct(shop, category, 8);
        var crop = Map.of("name", "Cotton", "variety", "Test variety", "season", "Kharif", "landArea", 3.0,
                "sowingDate", LocalDate.now().minusDays(2).toString(), "expectedHarvest", LocalDate.now().plusDays(90).toString(),
                "stage", "Vegetative", "health", "Good");
        assertEquals(201, send("POST", "/api/farmer/crops", farmer.getToken(), crop).statusCode());
        assertEquals(201, send("POST", "/api/farmer/requirements", farmer.getToken(), Map.of(
                "product", "Cotton supply", "categoryId", category, "requiredQuantity", 2, "unit", "bag",
                "requiredDate", LocalDate.now().plusDays(2).toString(), "crop", "Cotton")).statusCode());
        assertEquals(201, send("POST", "/api/farmer/enquiries", farmer.getToken(), Map.of(
                "productId", product, "quantity", 3, "message", "Stock available?")).statusCode());

        var completed = checkout(farmer, product, 2);
        var cancelled = checkout(farmer, product, 1);
        String completePath = "/api/shop/orders/" + completed + "/status";
        for (String status : new String[]{"CONFIRMED", "PROCESSING", "READY", "COMPLETED"}) {
            assertEquals(200, send("PUT", completePath, shop.getToken(), Map.of("status", status)).statusCode());
        }
        assertEquals(200, send("PUT", "/api/shop/orders/" + cancelled + "/status", shop.getToken(), Map.of("status", "CANCELLED")).statusCode());
        var mine = get("/api/farmer/dashboard", farmer.getToken());
        assertEquals(200, mine.statusCode(), mine.body());
        var farm = json.readTree(mine.body());
        assertEquals(1, farm.path("cropStats").path("active").asLong());
        assertEquals(3.0, farm.path("cropStats").path("acreage").asDouble());
        assertEquals(1, farm.path("requirements").get(0).path("total").asLong());
        assertEquals(1, farm.path("enquiries").get(0).path("total").asLong());
        assertEquals(2, farm.path("recentOrders").size());
        assertEquals("Catalog product", farm.path("recentOrders").get(0).path("product").asText());
        assertEquals(0, json.readTree(get("/api/farmer/dashboard", otherFarmer.getToken()).body()).path("recentOrders").size());
        assertEquals(403, get("/api/admin/dashboard", farmer.getToken()).statusCode());
        assertEquals(403, get("/api/shop/analytics", farmer.getToken()).statusCode());

        var shopResult = get("/api/shop/dashboard", shop.getToken());
        assertEquals(200, shopResult.statusCode(), shopResult.body());
        var counters = json.readTree(shopResult.body());
        assertEquals(1, counters.path("inventory").path("products").asLong());
        assertEquals(661.50, counters.path("inventory").path("value").asDouble());
        assertEquals(370.50, counters.path("monthlySales").asDouble());
        assertEquals(370.50, json.readTree(get("/api/shop/sales", shop.getToken()).body()).path("month").asDouble());
        var daily = get("/api/shop/analytics?period=DAILY", shop.getToken());
        assertEquals(200, daily.statusCode(), daily.body());
        var report = json.readTree(daily.body());
        assertEquals(24, report.path("salesTrend").size());
        assertEquals(report.path("from"), report.path("through"));
        assertEquals(370.50, report.path("completedSales").asDouble());
        assertEquals(370.50, java.util.stream.StreamSupport.stream(report.path("salesTrend").spliterator(), false)
                .mapToDouble(row -> row.path("value").asDouble()).sum());
        assertEquals(220.50, report.path("productSales").get(0).path("value").asDouble());
        assertEquals(220.50, report.path("categorySales").get(0).path("value").asDouble());
        assertEquals(0, json.readTree(get("/api/shop/analytics?period=YEARLY", otherShop.getToken()).body()).path("completedSales").asDouble());
        assertEquals(400, get("/api/shop/analytics?period=INVALID", shop.getToken()).statusCode());

        var adminResult = get("/api/admin/analytics", admin.getToken());
        assertEquals(200, adminResult.statusCode(), adminResult.body());
        var platform = json.readTree(adminResult.body());
        assertEquals(before.path("categories").asLong() + 1, platform.path("categories").asLong());
        assertEquals(before.path("crops").asLong() + 1, platform.path("crops").asLong());
        assertEquals(before.path("completedTrade").asDouble() + 370.50, platform.path("completedTrade").asDouble());
        assertEquals(6, platform.path("activity").size());
        assertEquals(4, java.util.stream.StreamSupport.stream(platform.path("accounts").spliterator(), false)
                .mapToLong(row -> row.path("total").asLong()).sum() - java.util.stream.StreamSupport.stream(before.path("accounts").spliterator(), false)
                .mapToLong(row -> row.path("total").asLong()).sum());

        var previous = LocalDate.now(java.time.ZoneId.of("Asia/Kolkata")).minusYears(1).withDayOfYear(1).atTime(12, 0);
        jdbc.update("update order_tracking_events set recorded_at = ? where order_id = ? and status = 'COMPLETED'",
                java.sql.Timestamp.valueOf(previous), completed);
        var yearly = get("/api/shop/analytics?period=YEARLY", shop.getToken());
        assertEquals(200, yearly.statusCode(), yearly.body());
        assertEquals(0, json.readTree(yearly.body()).path("completedSales").asDouble());
    }

    @Test
    void recordsScopedNotificationsOnceAndPersistsReadState() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var farmer = login(createFarmer());
        var otherFarmer = login(createFarmer());
        String email = createShop("Notification owner");
        long ownerId = userRepository.findByEmail(email).orElseThrow().getId();
        var otherShop = login(createApprovedShop("Other notification owner"));
        String shopInbox = "/api/shop/notifications";
        String farmerInbox = "/api/farmer/notifications";
        String verify = "/api/admin/shops/" + ownerId + "/verify";
        assertEquals(200, send("PUT", verify, admin.getToken(), Map.of("status", "APPROVED")).statusCode());
        assertEquals(409, send("PUT", verify, admin.getToken(), Map.of("status", "APPROVED")).statusCode());
        var shop = login(email);

        var category = newTransactionCategory(admin);
        var item = send("POST", "/api/shop/products", shop.getToken(), catalogProduct(category, 6, LocalDate.now().plusDays(9)));
        assertEquals(201, item.statusCode(), item.body());
        long product = json.readTree(item.body()).path("id").asLong();
        for (int i = 0; i < 2; i++) {
            assertEquals(200, send("PUT", "/api/shop/products/" + product + "/stock", shop.getToken(), Map.of("quantity", 5)).statusCode());
        }
        var enquiry = Map.of("productId", product, "quantity", 2, "message", "Can I collect this week?", "requestKey", UUID.randomUUID().toString());
        var submitted = send("POST", "/api/farmer/enquiries", farmer.getToken(), enquiry);
        var repeated = send("POST", "/api/farmer/enquiries", farmer.getToken(), enquiry);
        assertEquals(201, submitted.statusCode());
        assertEquals(201, repeated.statusCode());
        assertEquals(json.readTree(submitted.body()).path("id"), json.readTree(repeated.body()).path("id"));
        String status = "/api/shop/orders/" + checkout(farmer, product, 1) + "/status";
        for (int i = 0; i < 2; i++) {
            assertEquals(200, send("PUT", status, shop.getToken(), Map.of("status", "CONFIRMED")).statusCode());
        }

        var feed = get(shopInbox, shop.getToken());
        assertEquals(200, feed.statusCode(), feed.body());
        var notices = json.readTree(feed.body());
        assertEquals(5, notices.path("unread").asLong());
        assertEquals(5, json.readTree(get(shopInbox, shop.getToken()).body()).path("items").size());
        for (String type : new String[]{"SHOP_VERIFICATION", "LOW_STOCK", "EXPIRY", "ENQUIRY_RECEIVED", "ORDER_RECEIVED"}) {
            assertEquals(1, java.util.stream.StreamSupport.stream(notices.path("items").spliterator(), false)
                    .filter(row -> type.equals(row.path("type").asText())).count());
        }
        assertEquals(0, json.readTree(get(shopInbox, otherShop.getToken()).body()).path("unread").asLong());
        var farmerItems = json.readTree(get(farmerInbox, farmer.getToken()).body());
        assertEquals(1, farmerItems.path("unread").asLong());
        assertEquals("ORDER_STATUS", farmerItems.path("items").get(0).path("type").asText());
        long notification = farmerItems.path("items").get(0).path("id").asLong();
        String readPath = farmerInbox + "/" + notification + "/read";
        assertEquals(404, send("PATCH", readPath, otherFarmer.getToken(), null).statusCode());
        assertEquals(403, send("PATCH", readPath, shop.getToken(), null).statusCode());
        assertEquals(401, get(farmerInbox, null).statusCode());
        assertEquals(204, send("PATCH", readPath, farmer.getToken(), null).statusCode());
        assertEquals(204, send("PATCH", readPath, farmer.getToken(), null).statusCode());
        var refreshed = json.readTree(get(farmerInbox, login(farmer.getEmail()).getToken()).body());
        assertEquals(0, refreshed.path("unread").asLong());
        assertFalse(refreshed.path("items").get(0).path("readAt").isNull());
    }

    @Test
    void validatesAndPersistsPerAccountPreferencesAndRejectsDisabledSessions() throws Exception {
        var admin = login(createAccount(Role.ADMIN, true).getEmail());
        var farmer = login(createFarmer());
        var other = login(createFarmer());
        var shop = login(createApprovedShop("Settings owner"));
        String farmerPath = "/api/farmer/settings";
        String shopPath = "/api/shop/settings";
        var defaults = json.readTree(get(farmerPath, farmer.getToken()).body());
        assertEquals("ENGLISH", defaults.path("language").asText());
        assertTrue(defaults.path("smsAlerts").asBoolean());
        assertEquals(400, send("PUT", farmerPath, farmer.getToken(), Map.of("language", "HINDI")).statusCode());
        assertEquals(400, send("PUT", farmerPath, farmer.getToken(), Map.of("smsAlerts", false, "whatsappAlerts", true, "language", "FRENCH")).statusCode());
        assertEquals(200, send("PUT", farmerPath, farmer.getToken(), Map.of("smsAlerts", false, "whatsappAlerts", true, "language", "MARATHI")).statusCode());
        var reloaded = json.readTree(get(farmerPath, login(farmer.getEmail()).getToken()).body());
        assertEquals("MARATHI", reloaded.path("language").asText());
        assertFalse(reloaded.path("smsAlerts").asBoolean());
        assertEquals(defaults, json.readTree(get(farmerPath, other.getToken()).body()));
        assertEquals(403, get(shopPath, farmer.getToken()).statusCode());
        assertEquals(200, send("PUT", shopPath, shop.getToken(), Map.of(
                "autoReorderAlert", false, "whatsappEnquiry", false, "gstAutoPrint", false)).statusCode());
        assertFalse(json.readTree(get(shopPath, login(shop.getEmail()).getToken()).body()).path("gstAutoPrint").asBoolean());
        assertEquals(200, send("PATCH", "/api/admin/farmers/" + farmer.getUserId() + "/status", admin.getToken(),
                Map.of("enabled", false)).statusCode());
        assertEquals(401, get(farmerPath, farmer.getToken()).statusCode());
        assertEquals(401, get("/api/farmer/notifications", farmer.getToken()).statusCode());
        assertEquals(401, get("/api/farmer/dashboard", farmer.getToken()).statusCode());
    }

    private long checkout(LoginResponse farmer, long productId, int qty) throws Exception {
        var input = Map.of("productId", productId, "quantity", qty, "deliveryType", "FARM_DELIVERY",
                "deliveryAddress", "Test farm", "paymentMethod", "CASH_ON_DELIVERY", "requestKey", UUID.randomUUID().toString());
        var order = send("POST", "/api/farmer/orders", farmer.getToken(), input);
        assertEquals(200, order.statusCode(), order.body());
        var retry = send("POST", "/api/farmer/orders", farmer.getToken(), input);
        assertEquals(200, retry.statusCode(), retry.body());
        long id = json.readTree(order.body()).path("id").asLong();
        assertEquals(id, json.readTree(retry.body()).path("id").asLong());
        return id;
    }

    private long newTransactionCategory(LoginResponse admin) throws Exception {
        var response = send("POST", "/api/admin/categories", admin.getToken(),
                Map.of("name", "Transaction test " + UUID.randomUUID()));
        assertEquals(201, response.statusCode());
        return json.readTree(response.body()).path("id").asLong();
    }

    private long newTransactionProduct(LoginResponse shop, long category, int stock) throws Exception {
        var response = send("POST", "/api/shop/products", shop.getToken(), catalogProduct(category, stock, LocalDate.now().plusDays(60)));
        assertEquals(201, response.statusCode());
        return json.readTree(response.body()).path("id").asLong();
    }

    private int availableStock(LoginResponse shop, long id) throws Exception {
        return json.readTree(get("/api/shop/products/" + id, shop.getToken()).body()).path("availableQuantity").asInt();
    }

    private static Map<String, Object> catalogProduct(long categoryId, int quantity, LocalDate expiry) {
        return new java.util.HashMap<>(Map.of(
                "name", "Catalog product", "categoryId", categoryId, "price", 110.25,
                "availableQuantity", quantity, "minStockThreshold", 5, "unit", "bag",
                "expiryDate", expiry.toString(), "manufacturer", "Test supplier"));
    }

    private String createFarmer() throws Exception {
        String email = newEmail();
        assertEquals(201, post("/api/auth/farmer/register", farmerRegistration(email)).statusCode());
        return email;
    }

    private String createShop(String shopName) throws Exception {
        String email = newEmail();
        assertEquals(201, post("/api/auth/shop/register", shopRegistration(email, shopName)).statusCode());
        return email;
    }

    private String createApprovedShop(String shopName) throws Exception {
        String email = createShop(shopName);
        long userId = userRepository.findByEmail(email).orElseThrow().getId();
        assertEquals(1, jdbc.update("update shop_profiles set verification_status = 'APPROVED' where user_id = ?", userId));
        return email;
    }

    private String shopStatus(long userId) {
        return jdbc.queryForObject("select verification_status from shop_profiles where user_id = ?", String.class, userId);
    }

    private void assertShopLoginDenied(String email, int status, String detail) throws Exception {
        var denied = post("/api/auth/login", Map.of("email", email, "password", PASSWORD));
        assertEquals(status, denied.statusCode());
        var problem = json.readTree(denied.body());
        assertEquals(detail, problem.path("detail").asText());
        assertFalse(problem.has("token"));
    }

    private static Map<String, Object> shopRegistration(String email, String shopName) {
        var request = new HashMap<String, Object>(Map.of(
                "fullName", "Shop Owner", "email", email, "password", PASSWORD, "confirmPassword", PASSWORD,
                "mobileNumber", "9876543210", "shopName", shopName, "shopAddress", "Test market",
                "city", "Pune", "district", "Pune", "state", "Maharashtra"));
        request.put("dealerLicenseNumber", "TEST-" + UUID.randomUUID());
        return request;
    }

    private HttpResponse<String> send(String method, String path, String token, Map<String, ?> body) throws Exception {
        var request = request(path).header("Authorization", "Bearer " + token);
        HttpRequest.BodyPublisher content = HttpRequest.BodyPublishers.noBody();
        if (body != null) {
            request.header("Content-Type", "application/json");
            content = HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body));
        }
        return client.send(request.method(method, content).build(), HttpResponse.BodyHandlers.ofString());
    }

    private User createAccount(Role role, boolean enabled) {
        var user = new User();
        user.setFullName("Phase Two " + role.name());
        user.setEmail(newEmail());
        user.setPassword(passwordEncoder.encode(PASSWORD));
        user.setRole(role);
        user.setEnabled(enabled);
        return userRepository.saveAndFlush(user);
    }

    private LoginResponse login(String email) throws Exception {
        var response = post("/api/auth/login", Map.of("email", email, "password", PASSWORD));
        assertEquals(200, response.statusCode());
        return json.readValue(response.body(), LoginResponse.class);
    }

    private HttpResponse<String> post(String path, Map<String, ?> body) throws Exception {
        return client.send(request(path).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> get(String path, String token) throws Exception {
        var request = request(path);
        if (token != null) request.header("Authorization", "Bearer " + token);
        return client.send(request.GET().build(), HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> preflight(String origin) throws Exception {
        return client.send(request("/api/auth/session")
                .header("Origin", origin).header("Access-Control-Request-Method", "GET")
                .header("Access-Control-Request-Headers", "Authorization")
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + serverPort + path));
    }

    private static Map<String, Object> farmerRegistration(String email) {
        return Map.of("fullName", "Phase Two Farmer", "email", email, "mobileNumber", "9876543210",
                "password", PASSWORD, "confirmPassword", PASSWORD, "residentialAddress", "Test address",
                "village", "Test village", "district", "Pune", "state", "Maharashtra", "landholdingAcres", 5);
    }

    private static String newEmail() {
        return UUID.randomUUID() + "@example.test";
    }
}
