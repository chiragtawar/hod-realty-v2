package com.hodrealty.security.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${hod.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Value("${hod.mail.from-name:HOD Realty}")
    private String fromName;

    @Value("${hod.app.frontend-url:http://localhost:8080}")
    private String frontendUrl;

    // Duplicate-send guard: dedupKey -> epochMillis
    private final Map<String, Long> recentSends = new ConcurrentHashMap<>();

    public EmailService(ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSenderProvider = mailSenderProvider;
    }

    public boolean isMailConfigured() {
        return mailEnabled && fromAddress != null && !fromAddress.isBlank() && mailSenderProvider.getIfAvailable() != null;
    }

    public String getFromAddressMasked() {
        if (fromAddress == null || fromAddress.isBlank()) return "Not configured";
        int at = fromAddress.indexOf('@');
        if (at <= 2) return "***" + (at >= 0 ? fromAddress.substring(at) : "");
        return fromAddress.substring(0, 2) + "***" + fromAddress.substring(at);
    }

    public String getFrontendUrl() {
        return frontendUrl;
    }

    public record EmailResult(String status, String errorMessage) {}

    public EmailResult sendHtmlEmail(List<String> recipients, String subject, String htmlBody, String textFallback,
                                     String attachmentName, byte[] attachmentBytes, String dedupKey) {
        if (recipients == null || recipients.isEmpty()) {
            return new EmailResult("FAILED", "No valid recipients provided.");
        }

        if (dedupKey != null && !dedupKey.isBlank()) {
            long now = Instant.now().toEpochMilli();
            Long prev = recentSends.get(dedupKey);
            if (prev != null && (now - prev) < 300_000L) {
                return new EmailResult("SKIPPED_DUPLICATE", "Duplicate send prevented within 5-minute window.");
            }
            recentSends.put(dedupKey, now);
        }

        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (!mailEnabled || sender == null || fromAddress == null || fromAddress.isBlank()) {
            log.info("Email delivery skipped (MAIL_ENABLED={}): subject='{}', recipients={}", mailEnabled, subject, recipients.size());
            return new EmailResult("DISABLED", "Email sending is disabled or Gmail SMTP credentials are not configured.");
        }

        int maxAttempts = 2;
        Exception lastError = null;
        for (int attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                MimeMessage message = sender.createMimeMessage();
                boolean hasAttachment = attachmentBytes != null && attachmentBytes.length > 0 && attachmentName != null;
                MimeMessageHelper helper = new MimeMessageHelper(message, hasAttachment || textFallback != null, StandardCharsets.UTF_8.name());

                helper.setFrom(fromAddress, fromName);
                helper.setTo(recipients.toArray(new String[0]));
                helper.setSubject(subject);
                helper.setText(textFallback != null ? textFallback : "", htmlBody != null ? htmlBody : "");

                if (hasAttachment) {
                    helper.addAttachment(attachmentName, new ByteArrayResource(attachmentBytes));
                }

                sender.send(message);
                // Note: SMTP acceptance does not guarantee final inbox delivery
                return new EmailResult("ACCEPTED_BY_SMTP", null);
            } catch (Exception ex) {
                lastError = ex;
                log.warn("Email send attempt {}/{} failed for subject '{}': {}", attempt, maxAttempts, subject, ex.getMessage());
            }
        }
        return new EmailResult("FAILED", lastError != null ? lastError.getMessage() : "Unknown SMTP error");
    }

    public EmailResult sendTestEmail(String toEmail, String orgName) {
        String html = """
                <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #dce9e0;border-radius:12px;">
                  <h2 style="color:#16A34A;margin:0 0 12px;">HOD Realty — Test Email</h2>
                  <p style="color:#334155;font-size:14px;">Hello,</p>
                  <p style="color:#334155;font-size:14px;">Your Gmail SMTP configuration for <strong>%s</strong> is working properly.</p>
                  <p style="margin:20px 0;">
                    <a href="%s/owner/settings" style="background:#16A34A;color:#ffffff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">Open HOD Realty</a>
                  </p>
                  <p style="color:#64748b;font-size:12px;">Sent by HOD Realty</p>
                </div>
                """.formatted(orgName != null ? orgName : "HOD Realty", frontendUrl);
        String text = "HOD Realty Test Email: Your Gmail SMTP configuration is working. Open " + frontendUrl;
        return sendHtmlEmail(List.of(toEmail), "HOD Realty — Gmail SMTP Test", html, text, null, null, null);
    }
}
