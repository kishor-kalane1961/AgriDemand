package com.agridemand.backend.mail;

import com.agridemand.backend.contact.entity.ContactMessage;
import com.agridemand.backend.contact.entity.ContactReply;
import com.agridemand.backend.contact.repository.ContactReplyRepository;
import com.agridemand.backend.preference.entity.UserPreferences;
import com.agridemand.backend.preference.repository.UserPreferencesRepository;
import com.agridemand.backend.user.entity.User;
import com.agridemand.backend.user.enums.Role;
import jakarta.annotation.PreDestroy;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.InternetAddress;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;

import java.net.URI;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.ArrayDeque;
import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

import static org.springframework.web.util.HtmlUtils.htmlEscape;

@Service
public class EmailService {
    public static final String ADDRESS = "agridemand207@gmail.com";
    private static final Logger LOG = LoggerFactory.getLogger(EmailService.class);
    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");
    private static final Pattern SMTP_REPLY = Pattern.compile(
            "(?m)^\\h*([45]\\d{2})(?:[- \\t]+([45]\\.\\d{1,3}\\.\\d{1,3}))?\\b");

    private final JavaMailSender sender;
    private final ApplicationEventPublisher events;
    private final UserPreferencesRepository preferences;
    private final ContactReplyRepository replies;
    private final boolean enabled;
    private final String loginUrl;
    private final ThreadPoolExecutor executor = new ThreadPoolExecutor(
            2, 4, 30, TimeUnit.SECONDS, new ArrayBlockingQueue<>(64),
            task -> new Thread(task, "agridemand-mail"));

    public EmailService(JavaMailSender sender, ApplicationEventPublisher events, UserPreferencesRepository preferences,
                        ContactReplyRepository replies, @Value("${app.mail.enabled}") boolean enabled,
                        @Value("${app.mail.frontend-url}") String frontendUrl) {
        this.sender = sender;
        this.events = events;
        this.preferences = preferences;
        this.replies = replies;
        this.enabled = enabled;
        var base = URI.create(frontendUrl);
        if (!("http".equals(base.getScheme()) || "https".equals(base.getScheme())) || base.getHost() == null
                || base.getRawUserInfo() != null || base.getRawQuery() != null || base.getRawFragment() != null) {
            throw new IllegalArgumentException("The email frontend URL must be an HTTP(S) application URL.");
        }
        this.loginUrl = frontendUrl.replaceAll("/+$", "") + "/login";
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void welcome(User user, String requestedLanguage) {
        if (!enabled) return;
        var language = Language.from(requestedLanguage);
        boolean shop = user.getRole() == Role.SHOP_OWNER;
        String heading = language.text("Welcome to AgriDemand", "AgriDemand वर आपले स्वागत");
        String role = shop ? language.text("Shop Owner", "दुकानमालक") : language.text("Farmer", "शेतकरी");
        String intro = language.text("Your account has been registered as ", "आपले खाते या भूमिकेत नोंदवले आहे: ");
        String pending = shop ? paragraph(language.text(
                "Your shop verification is pending. This email does not confirm approval.",
                "आपल्या दुकानाची पडताळणी प्रलंबित आहे. या ईमेलद्वारे मंजुरी मिळालेली नाही.")) : "";
        publish(new Delivery("welcome", user.getEmail(), null, heading, language,
                greeting(user.getFullName(), language) + paragraph(intro + role + ".") + pending + loginLink(language), null));
    }

    public void recoveryCode(User user, String code, String requestedLanguage) {
        var language = preferred(user, requestedLanguage);
        String heading = language.text("AgriDemand verification code", "AgriDemand पडताळणी कोड");
        String instructions = language.text(
                "Enter this code on the password recovery page. It expires in five minutes.",
                "पासवर्ड पुनर्प्राप्ती पृष्ठावर हा कोड प्रविष्ट करा. कोड पाच मिनिटांत कालबाह्य होईल.");
        String warning = language.text(
                "Keep this code private. If you did not ask to reset your password, you can ignore this email.",
                "हा कोड गोपनीय ठेवा. पासवर्ड रीसेट करण्याची विनंती केली नसेल, तर या ईमेलकडे दुर्लक्ष करा.");
        publish(new Delivery("recovery", user.getEmail(), null, heading, language,
                greeting(user.getFullName(), language) + paragraph(instructions)
                        + "<p style=\"font-size:28px;font-weight:bold;letter-spacing:.2em\">" + htmlEscape(code) + "</p>"
                        + paragraph(warning), null));
    }

    public void passwordUpdated(User user, String requestedLanguage, boolean reset) {
        if (!enabled) return;
        var language = preferred(user, requestedLanguage);
        String heading = reset ? language.text("Your AgriDemand password was reset", "आपला AgriDemand पासवर्ड रीसेट झाला")
                : language.text("Your AgriDemand password was changed", "आपला AgriDemand पासवर्ड बदलला");
        String summary = language.text("Sign in again using your new password.", "नवीन पासवर्ड वापरून पुन्हा साइन इन करा.");
        String contact = language.text("If you did not make this change, contact ", "हा बदल आपण केला नसेल, तर येथे संपर्क साधा: ");
        publish(new Delivery("password confirmation", user.getEmail(), null, heading, language,
                greeting(user.getFullName(), language) + paragraph(summary) + loginLink(language)
                        + paragraph(contact + ADDRESS + "."), null));
    }

    public void contactSubmitted(ContactMessage contact) {
        if (!enabled) return;
        var language = Language.from(contact.getLanguage());
        var submitted = DateTimeFormatter.ofLocalizedDateTime(FormatStyle.MEDIUM)
                .withLocale(Locale.ENGLISH).withZone(ZONE).format(contact.getCreatedAt());
        String heading = "New AgriDemand support message #" + contact.getId();
        publish(new Delivery("support notification", ADDRESS, contact.getEmail(), heading, Language.ENGLISH,
                paragraph("Name: " + contact.getName()) + paragraph("Email: " + contact.getEmail())
                        + paragraph("Role: " + contact.getRole()) + paragraph("Subject: " + contact.getSubject())
                        + paragraph("Submitted (India time): " + submitted) + paragraph(contact.getMessage()), null));
        String acknowledgement = language.text("We received your support message", "आपला सहाय्य संदेश आम्हाला मिळाला");
        publish(new Delivery("support acknowledgement", contact.getEmail(), null, acknowledgement, language,
                greeting(contact.getName(), language)
                        + paragraph(language.text("Thank you for contacting AgriDemand. Your reference number is #",
                        "AgriDemand शी संपर्क साधल्याबद्दल धन्यवाद. आपला संदर्भ क्रमांक #") + contact.getId() + ".")
                        + paragraph(contact.getSubject()), null));
    }

    public void contactReply(ContactMessage contact, ContactReply reply) {
        var language = Language.from(contact.getLanguage());
        String heading = language.text("AgriDemand support reply #", "AgriDemand सहाय्याचे उत्तर #") + contact.getId();
        publish(new Delivery("support reply", contact.getEmail(), null, heading, language,
                greeting(contact.getName(), language) + paragraph(contact.getSubject()) + paragraph(reply.getBody()), reply.getId()));
    }

    private void publish(Delivery delivery) {
        events.publishEvent(delivery);
    }

    @TransactionalEventListener
    public void deliverAfterCommit(Delivery delivery) {
        if (!enabled) {
            recordDelivery(delivery, ContactReply.Delivery.FAILED);
            return;
        }
        try {
            executor.execute(() -> deliver(delivery));
        } catch (RejectedExecutionException failure) {
            LOG.warn("AgriDemand email queue rejected a {} message", delivery.kind());
            recordDelivery(delivery, ContactReply.Delivery.FAILED);
        }
    }

    private void deliver(Delivery delivery) {
        var state = ContactReply.Delivery.FAILED;
        try {
            var message = sender.createMimeMessage();
            var helper = new MimeMessageHelper(message, "UTF-8");
            helper.setFrom(ADDRESS, "AgriDemand");
            helper.setTo(address(delivery.to()));
            if (delivery.replyTo() != null) helper.setReplyTo(address(delivery.replyTo()));
            helper.setSubject(delivery.subject());
            helper.setText(template(delivery), true);
            sender.send(message);
            state = ContactReply.Delivery.SENT;
        } catch (Exception failure) {
            LOG.warn("AgriDemand {} email delivery failed ({})", delivery.kind(), failureDetails(failure));
        }
        recordDelivery(delivery, state);
    }

    private static String failureDetails(Exception failure) {
        var pending = new ArrayDeque<Throwable>();
        var seen = Collections.newSetFromMap(new IdentityHashMap<Throwable, Boolean>());
        var causes = new LinkedHashSet<String>();
        var replies = new LinkedHashSet<String>();
        pending.add(failure);
        while (!pending.isEmpty() && seen.size() < 16) {
            var cause = pending.removeFirst();
            if (!seen.add(cause)) continue;
            causes.add(cause.getClass().getSimpleName());

            if (cause.getCause() != null) pending.add(cause.getCause());
            if (cause instanceof MailSendException sendFailure) {
                Collections.addAll(pending, sendFailure.getMessageExceptions());
            }
            if (cause instanceof MessagingException smtpFailure) {
                if (smtpFailure.getNextException() != null) pending.add(smtpFailure.getNextException());
                String message = smtpFailure.getMessage();
                if (message != null) {
                    var reply = SMTP_REPLY.matcher(message);
                    while (replies.size() < 8 && reply.find()) {
                        String status = reply.group(2);
                        replies.add(status == null ? reply.group(1) : reply.group(1) + "/" + status);
                    }
                }
            }
        }
        // SMTP exception text can contain addresses and provider diagnostics. Log only types and codes.
        return "causes=" + causes + ", smtp=" + (replies.isEmpty() ? "unavailable" : replies);
    }

    private void recordDelivery(Delivery delivery, ContactReply.Delivery state) {
        if (delivery.replyId() == null) return;
        try {
            replies.recordDelivery(delivery.replyId(), state, Instant.now());
        } catch (RuntimeException failure) {
            LOG.warn("Could not record AgriDemand support reply delivery state ({})", failure.getClass().getSimpleName());
        }
    }

    private static InternetAddress address(String value) throws Exception {
        var address = new InternetAddress(value, true);
        address.validate();
        return address;
    }

    private Language preferred(User user, String requestedLanguage) {
        if (requestedLanguage != null) return Language.from(requestedLanguage);
        return preferences.findById(user.getId())
                .filter(value -> value.getLanguage() == UserPreferences.Language.MARATHI)
                .map(value -> Language.MARATHI).orElse(Language.ENGLISH);
    }

    private String loginLink(Language language) {
        return "<p><a style=\"display:inline-block;padding:10px 16px;background:#166534;color:white;border-radius:8px\" href=\""
                + htmlEscape(loginUrl) + "\">" + language.text("Sign in", "साइन इन करा") + "</a></p>";
    }

    private static String greeting(String name, Language language) {
        return paragraph(language.text("Hello ", "नमस्कार ") + name + ",");
    }

    private static String paragraph(String text) {
        return "<p style=\"line-height:1.6;overflow-wrap:anywhere\">" + htmlEscape(text).replace("\n", "<br>") + "</p>";
    }

    private static String template(Delivery delivery) {
        return """
                <!doctype html><html lang="%s"><meta charset="utf-8">
                <body style="margin:0;background:#f5f7f5;color:#111827;font:16px Arial,sans-serif">
                <main style="max-width:560px;margin:auto;padding:24px;background:white;border-top:6px solid #166534">
                <p style="color:#166534;font-weight:bold">AgriDemand</p>
                <h1 style="font-size:23px">%s</h1>%s
                <p style="color:#475569;font-size:14px">AgriDemand · <a href="mailto:%s">%s</a></p>
                </main></body></html>
                """.formatted(delivery.language().code, htmlEscape(delivery.subject()), delivery.body(), ADDRESS, ADDRESS);
    }

    @PreDestroy
    public void stop() {
        executor.shutdownNow();
    }

    public record Delivery(String kind, String to, String replyTo, String subject, Language language, String body, Long replyId) {
        @Override
        public String toString() {
            return "Email delivery (" + kind + ")";
        }
    }

    public enum Language {
        ENGLISH("en"), MARATHI("mr");

        private final String code;

        Language(String code) {
            this.code = code;
        }

        static Language from(String value) {
            return "mr".equals(value) ? MARATHI : ENGLISH;
        }

        String text(String english, String marathi) {
            return this == MARATHI ? marathi : english;
        }
    }
}
