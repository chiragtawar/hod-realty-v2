package com.hodrealty.security.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private static final Logger log = LoggerFactory.getLogger(OtpService.class);
    private static final SecureRandom secureRandom = new SecureRandom();

    private final PasswordEncoder passwordEncoder;
    private final boolean isDevelopmentMode;

    // In-memory thread-safe OTP cache
    private final Map<String, OtpEntry> otpCache = new ConcurrentHashMap<>();

    public OtpService(
            PasswordEncoder passwordEncoder,
            @Value("${hod.auth.otp.dev-mode:true}") boolean isDevelopmentMode) {
        this.passwordEncoder = passwordEncoder;
        this.isDevelopmentMode = isDevelopmentMode;
    }

    public static class OtpEntry {
        private final String otpHash;
        private final String devOtpValue; // stored only in development mode for test convenience
        private final Instant expiresAt;
        private final Instant cooldownUntil;
        private int attempts;
        private boolean consumed;

        public OtpEntry(String otpHash, String devOtpValue, Instant expiresAt, Instant cooldownUntil) {
            this.otpHash = otpHash;
            this.devOtpValue = devOtpValue;
            this.expiresAt = expiresAt;
            this.cooldownUntil = cooldownUntil;
            this.attempts = 0;
            this.consumed = false;
        }

        public boolean isExpired() {
            return Instant.now().isAfter(expiresAt);
        }

        public boolean isInCooldown() {
            return Instant.now().isBefore(cooldownUntil);
        }
    }

    public static class OtpSendResult {
        private final boolean success;
        private final String message;
        private final long cooldownSeconds;
        private final String devOtp;

        public OtpSendResult(boolean success, String message, long cooldownSeconds, String devOtp) {
            this.success = success;
            this.message = message;
            this.cooldownSeconds = cooldownSeconds;
            this.devOtp = devOtp;
        }

        public boolean isSuccess() {
            return success;
        }

        public String getMessage() {
            return message;
        }

        public long getCooldownSeconds() {
            return cooldownSeconds;
        }

        public String getDevOtp() {
            return devOtp;
        }
    }

    private String normalize(String identifier) {
        if (identifier == null) return "";
        String clean = identifier.trim().toLowerCase();
        if (clean.matches("^[0-9+()\\-\\s]+$")) {
            String digits = clean.replaceAll("[^0-9]", "");
            return digits.length() >= 10 ? digits.substring(digits.length() - 10) : digits;
        }
        return clean;
    }

    public OtpSendResult generateAndSendOtp(String rawIdentifier) {
        String key = normalize(rawIdentifier);
        if (key.isBlank()) {
            throw new IllegalArgumentException("Mobile number or email is required");
        }

        OtpEntry existing = otpCache.get(key);
        if (existing != null && existing.isInCooldown()) {
            long remaining = existing.cooldownUntil.getEpochSecond() - Instant.now().getEpochSecond();
            return new OtpSendResult(false, "Please wait " + Math.max(1, remaining) + " seconds before requesting a new OTP.", remaining, null);
        }

        // Generate cryptographically secure 6-digit OTP
        int code = 100000 + secureRandom.nextInt(900000);
        String codeStr = String.valueOf(code);

        Instant expiresAt = Instant.now().plusSeconds(300); // 5 minutes validity
        Instant cooldownUntil = Instant.now().plusSeconds(60); // 60 seconds cooldown

        String otpHash = passwordEncoder.encode(codeStr);
        String devOtp = isDevelopmentMode ? codeStr : null;

        otpCache.put(key, new OtpEntry(otpHash, devOtp, expiresAt, cooldownUntil));

        // Delivery
        log.info("Secure OTP generated for identifier [{}]. Expiry in 300 seconds.", key.replaceAll(".(?=.{3})", "*"));
        if (isDevelopmentMode) {
            log.info("[DEV MOCK SMS] Generated OTP for testing: {}", codeStr);
        }

        return new OtpSendResult(true, "OTP sent successfully to your registered number", 60, devOtp);
    }

    public boolean verifyOtp(String rawIdentifier, String inputOtp) {
        String key = normalize(rawIdentifier);
        OtpEntry entry = otpCache.get(key);

        if (entry == null) {
            log.warn("OTP verification attempted for identifier [{}] with no active OTP session.", key);
            return false;
        }

        if (entry.consumed) {
            log.warn("OTP verification failed: code already consumed for [{}].", key);
            return false;
        }

        if (entry.isExpired()) {
            log.warn("OTP verification failed: code expired for [{}].", key);
            otpCache.remove(key);
            return false;
        }

        if (entry.attempts >= 5) {
            log.warn("OTP verification locked: max attempts exceeded for [{}].", key);
            otpCache.remove(key);
            throw new IllegalStateException("Maximum OTP attempts exceeded. Please request a new OTP.");
        }

        entry.attempts++;

        boolean matches = passwordEncoder.matches(inputOtp.trim(), entry.otpHash);
        if (matches) {
            entry.consumed = true;
            otpCache.remove(key); // single-use only
            log.info("OTP verified successfully for [{}].", key);
            return true;
        } else {
            log.warn("Invalid OTP entered for [{}]. Attempt {} of 5.", key, entry.attempts);
            return false;
        }
    }
}
