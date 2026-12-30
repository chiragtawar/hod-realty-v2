package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.BackupConfig;
import com.hodrealty.owner.entity.BackupExecution;
import com.hodrealty.owner.repository.BackupConfigRepository;
import com.hodrealty.owner.repository.BackupExecutionRepository;
import com.hodrealty.security.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.concurrent.TimeUnit;

@Service
public class BackupService {

    private static final Logger log = LoggerFactory.getLogger(BackupService.class);
    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");
    private static final long GMAIL_SAFE_ATTACHMENT_LIMIT = 20L * 1024L * 1024L;

    private final BackupConfigRepository configRepository;
    private final BackupExecutionRepository executionRepository;
    private final MongoTemplate mongoTemplate;
    private final EmailService emailService;

    @Value("${spring.data.mongodb.uri}")
    private String mongoUri;

    @Value("${hod.backup.dir:${java.io.tmpdir}/hod-realty-backups}")
    private String backupDir;

    @Value("${hod.backup.encryption-key:}")
    private String configuredEncryptionKey;

    @Value("${hod.backup.mongodump-path:mongodump}")
    private String mongodumpPath;

    @Value("${hod.app.version:2.1.0}")
    private String appVersion;

    public BackupService(BackupConfigRepository configRepository,
                         BackupExecutionRepository executionRepository,
                         MongoTemplate mongoTemplate,
                         EmailService emailService) {
        this.configRepository = configRepository;
        this.executionRepository = executionRepository;
        this.mongoTemplate = mongoTemplate;
        this.emailService = emailService;
    }

    public BackupConfig getOrCreateConfig(String orgId) {
        return configRepository.findByOrgId(orgId).orElseGet(() -> {
            BackupConfig cfg = new BackupConfig();
            cfg.setOrgId(orgId);
            return configRepository.save(cfg);
        });
    }

    public BackupConfig saveConfig(String orgId, BackupConfig req) {
        BackupConfig cfg = getOrCreateConfig(orgId);
        cfg.setEnabled(req.isEnabled());
        cfg.setFrequency(req.getFrequency() != null ? req.getFrequency() : "WEEKLY");
        cfg.setDayOfWeek(req.getDayOfWeek() != null ? req.getDayOfWeek() : "SUNDAY");
        cfg.setTimeOfDay(req.getTimeOfDay() != null ? req.getTimeOfDay() : "02:00");
        if (req.getRecipients() != null) {
            cfg.setRecipients(req.getRecipients().stream()
                    .filter(e -> e != null && e.contains("@"))
                    .map(e -> e.trim().toLowerCase())
                    .distinct()
                    .toList());
        }
        cfg.setRetentionCount(Math.max(1, Math.min(30, req.getRetentionCount())));
        cfg.setDeliveryPreference(req.getDeliveryPreference() != null ? req.getDeliveryPreference() : "EMAIL_AND_LOCAL");
        return configRepository.save(cfg);
    }

    @Scheduled(cron = "0 0 2 ? * SUN", zone = "Asia/Kolkata")
    public void runWeeklyScheduledBackups() {
        for (BackupConfig cfg : configRepository.findAll()) {
            if (cfg.isEnabled()) {
                try {
                    executeBackup(cfg.getOrgId(), "SCHEDULED", "Scheduler");
                } catch (Exception ex) {
                    log.error("Scheduled backup failed for org {}: {}", cfg.getOrgId(), ex.getMessage());
                }
            }
        }
    }

    public BackupExecution executeBackup(String orgId, String triggerType, String initiatedBy) {
        BackupConfig cfg = getOrCreateConfig(orgId);
        BackupExecution exec = new BackupExecution();
        exec.setOrgId(orgId);
        exec.setTriggerType(triggerType);
        exec.setStartTime(Instant.now());
        exec.setInitiatedBy(initiatedBy);
        exec.setRecipients(cfg.getRecipients());

        Path rawArchive = null;
        try {
            // 1. Validate DB connectivity
            mongoTemplate.executeCommand("{ ping: 1 }");

            // 2. Prepare backup directory & filenames
            Path dir = Paths.get(backupDir);
            Files.createDirectories(dir);
            String stamp = LocalDateTime.now(ZONE).format(DateTimeFormatter.ofPattern("yyyy-MM-dd-HHmmss"));
            String encFileName = "hod-realty-backup-" + stamp + ".archive.gz.enc";
            rawArchive = dir.resolve("hod-realty-backup-" + stamp + ".archive.gz");
            Path encPath = dir.resolve(encFileName);

            // 3. Run mongodump (never log mongoUri)
            ProcessBuilder pb = new ProcessBuilder(
                    mongodumpPath,
                    "--uri=" + mongoUri,
                    "--archive=" + rawArchive.toAbsolutePath(),
                    "--gzip"
            );
            pb.redirectErrorStream(true);
            Process proc = pb.start();
            boolean finished = proc.waitFor(5, TimeUnit.MINUTES);
            if (!finished || proc.exitValue() != 0 || !Files.exists(rawArchive)) {
                throw new IllegalStateException("mongodump failed or timed out (exit=" + (finished ? proc.exitValue() : -1) + ")");
            }

            // 4. Encrypt archive using AES-256-GCM
            byte[] plainBytes = Files.readAllBytes(rawArchive);
            byte[] encryptedBytes = encryptAesGcm(plainBytes, resolveEncryptionKeyBytes());
            Files.write(encPath, encryptedBytes);
            Files.deleteIfExists(rawArchive);

            // 5. Generate SHA-256 checksum
            String checksum = sha256Hex(encryptedBytes);

            exec.setFileName(encFileName);
            exec.setFileSize(encryptedBytes.length);
            exec.setChecksum(checksum);
            exec.setStorageReference(encPath.toAbsolutePath().toString());
            exec.setBackupStatus("COMPLETED");
            exec.setCompletionTime(Instant.now());

            // 6. Send via Gmail SMTP if configured & requested
            exec.setEmailStatus(deliverBackupEmail(cfg, exec, encryptedBytes));

            // 7. Update last successful backup & prune old files
            cfg.setLastSuccessfulBackupAt(exec.getCompletionTime());
            configRepository.save(cfg);
            pruneOldBackups(dir, cfg.getRetentionCount());

            return executionRepository.save(exec);
        } catch (Exception ex) {
            exec.setBackupStatus("FAILED");
            exec.setEmailStatus("NOT_REQUESTED");
            exec.setErrorMessage(ex.getMessage());
            exec.setCompletionTime(Instant.now());
            if (rawArchive != null) {
                try { Files.deleteIfExists(rawArchive); } catch (IOException ignored) {}
            }
            return executionRepository.save(exec);
        }
    }

    public byte[] getLatestBackupBytes(String orgId) {
        BackupExecution latest = executionRepository
                .findFirstByOrgIdAndBackupStatusOrderByStartTimeDesc(orgId, "COMPLETED")
                .orElseThrow(() -> new NoSuchElementException("No completed backup found."));
        try {
            return Files.readAllBytes(Paths.get(latest.getStorageReference()));
        } catch (IOException e) {
            throw new IllegalStateException("Latest backup archive is no longer available on disk.");
        }
    }

    public BackupExecution getLatestCompletedBackup(String orgId) {
        return executionRepository
                .findFirstByOrgIdAndBackupStatusOrderByStartTimeDesc(orgId, "COMPLETED")
                .orElseThrow(() -> new NoSuchElementException("No completed backup found."));
    }

    public BackupExecution sendLatestBackup(String orgId) {
        BackupConfig cfg = getOrCreateConfig(orgId);
        BackupExecution latest = getLatestCompletedBackup(orgId);
        try {
            byte[] bytes = Files.readAllBytes(Paths.get(latest.getStorageReference()));
            latest.setEmailStatus(deliverBackupEmail(cfg, latest, bytes));
            return executionRepository.save(latest);
        } catch (IOException e) {
            throw new IllegalStateException("Unable to read latest backup file: " + e.getMessage());
        }
    }

    public List<BackupExecution> listHistory(String orgId) {
        return executionRepository.findByOrgIdOrderByStartTimeDesc(orgId);
    }

    private String deliverBackupEmail(BackupConfig cfg, BackupExecution exec, byte[] encryptedBytes) {
        if ("LOCAL_ONLY".equalsIgnoreCase(cfg.getDeliveryPreference()) || cfg.getRecipients() == null || cfg.getRecipients().isEmpty()) {
            return "NOT_REQUESTED";
        }
        String dbName = mongoTemplate.getDb().getName();
        String sizeKb = String.format("%.1f KB", encryptedBytes.length / 1024.0);

        if (encryptedBytes.length > GMAIL_SAFE_ATTACHMENT_LIMIT) {
            String html = """
                    <div style="font-family:Arial,sans-serif;padding:20px;">
                      <h2 style="color:#16A34A;">HOD Realty — Encrypted Backup Ready</h2>
                      <p>Backup <strong>%s</strong> (%s) exceeded Gmail's attachment limit and was stored securely on the server.</p>
                      <p><strong>Database:</strong> %s<br/><strong>SHA-256:</strong> %s<br/><strong>Version:</strong> %s</p>
                      <p>Download it from Owner Settings → Database Backup &amp; Recovery.</p>
                    </div>
                    """.formatted(exec.getFileName(), sizeKb, dbName, exec.getChecksum(), appVersion);
            emailService.sendHtmlEmail(cfg.getRecipients(), "HOD Realty Backup Ready (Download Required)", html,
                    "Backup " + exec.getFileName() + " exceeded attachment size. Checksum: " + exec.getChecksum(), null, null, null);
            return "SKIPPED_SIZE_LIMIT";
        }

        String html = """
                <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #dce9e0;border-radius:12px;">
                  <h2 style="color:#16A34A;margin:0 0 12px;">HOD Realty — Encrypted Database Backup</h2>
                  <p style="font-size:13px;color:#334155;">Attached is the AES-256-GCM encrypted backup archive.</p>
                  <table style="width:100%%;font-size:13px;border-collapse:collapse;">
                    <tr><td style="padding:4px 0;color:#64748b;">Backup Date</td><td><strong>%s</strong></td></tr>
                    <tr><td style="padding:4px 0;color:#64748b;">Database</td><td><strong>%s</strong></td></tr>
                    <tr><td style="padding:4px 0;color:#64748b;">Size</td><td><strong>%s</strong></td></tr>
                    <tr><td style="padding:4px 0;color:#64748b;">SHA-256</td><td style="font-family:monospace;font-size:11px;">%s</td></tr>
                    <tr><td style="padding:4px 0;color:#64748b;">App Version</td><td><strong>%s</strong></td></tr>
                  </table>
                  <p style="font-size:12px;color:#64748b;margin-top:14px;">For security, the decryption key is never included in backup emails.</p>
                </div>
                """.formatted(exec.getCompletionTime(), dbName, sizeKb, exec.getChecksum(), appVersion);

        EmailService.EmailResult res = emailService.sendHtmlEmail(
                cfg.getRecipients(),
                "HOD Realty Encrypted Backup — " + exec.getFileName(),
                html,
                "Backup: " + exec.getFileName() + " | SHA-256: " + exec.getChecksum(),
                exec.getFileName(),
                encryptedBytes,
                null
        );
        return res.status();
    }

    public static byte[] encryptAesGcm(byte[] plain, byte[] key32) throws Exception {
        byte[] iv = new byte[12];
        new SecureRandom().nextBytes(iv);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key32, "AES"), new GCMParameterSpec(128, iv));
        byte[] cipherText = cipher.doFinal(plain);
        byte[] out = new byte[iv.length + cipherText.length];
        System.arraycopy(iv, 0, out, 0, iv.length);
        System.arraycopy(cipherText, 0, out, iv.length, cipherText.length);
        return out;
    }

    public static byte[] decryptAesGcm(byte[] encrypted, byte[] key32) throws Exception {
        byte[] iv = new byte[12];
        System.arraycopy(encrypted, 0, iv, 0, 12);
        byte[] cipherText = new byte[encrypted.length - 12];
        System.arraycopy(encrypted, 12, cipherText, 0, cipherText.length);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key32, "AES"), new GCMParameterSpec(128, iv));
        return cipher.doFinal(cipherText);
    }

    private byte[] resolveEncryptionKeyBytes() throws Exception {
        String raw = (configuredEncryptionKey != null && !configuredEncryptionKey.isBlank())
                ? configuredEncryptionKey
                : "hod-realty-dev-backup-key-change-in-prod";
        return MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
    }

    private String sha256Hex(byte[] data) throws Exception {
        byte[] hash = MessageDigest.getInstance("SHA-256").digest(data);
        StringBuilder sb = new StringBuilder();
        for (byte b : hash) sb.append(String.format("%02x", b));
        return sb.toString();
    }

    private void pruneOldBackups(Path dir, int retention) {
        try (var stream = Files.list(dir)) {
            List<Path> files = stream
                    .filter(p -> p.getFileName().toString().endsWith(".archive.gz.enc"))
                    .sorted(Comparator.comparingLong((Path p) -> p.toFile().lastModified()).reversed())
                    .toList();
            for (int i = retention; i < files.size(); i++) {
                Files.deleteIfExists(files.get(i));
            }
        } catch (IOException ignored) {}
    }
}
