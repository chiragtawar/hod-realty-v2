package com.hodrealty.owner.controller;

import com.hodrealty.owner.entity.NotificationSettings;
import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.repository.NotificationSettingsRepository;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.owner.service.RentReminderScheduler;
import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.context.UserPrincipal;
import com.hodrealty.security.service.EmailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/owner/notifications")
@Tag(name = "Owner - Notifications", description = "Gmail SMTP status, rent reminders, and manual WhatsApp/SMS share tracking")
public class NotificationSettingsController {

    private static final Logger log = LoggerFactory.getLogger(NotificationSettingsController.class);

    private final NotificationSettingsRepository settingsRepository;
    private final OrganizationRepository organizationRepository;
    private final EmailService emailService;
    private final RentReminderScheduler rentReminderScheduler;

    public NotificationSettingsController(NotificationSettingsRepository settingsRepository,
                                          OrganizationRepository organizationRepository,
                                          EmailService emailService,
                                          RentReminderScheduler rentReminderScheduler) {
        this.settingsRepository = settingsRepository;
        this.organizationRepository = organizationRepository;
        this.emailService = emailService;
        this.rentReminderScheduler = rentReminderScheduler;
    }

    @GetMapping("/settings")
    @Operation(summary = "Get rent reminder and email notification settings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSettings(
            @AuthenticationPrincipal UserPrincipal principal) {
        NotificationSettings settings = settingsRepository.findByOrgId(principal.getOrgId())
                .orElseGet(() -> {
                    NotificationSettings s = new NotificationSettings();
                    s.setOrgId(principal.getOrgId());
                    return settingsRepository.save(s);
                });

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "settings", settings,
                "emailConfigured", emailService.isMailConfigured(),
                "emailFrom", emailService.getFromAddressMasked()
        )));
    }

    @PutMapping("/settings")
    @Operation(summary = "Update rent reminder schedule settings")
    public ResponseEntity<ApiResponse<NotificationSettings>> updateSettings(
            @RequestBody NotificationSettings req,
            @AuthenticationPrincipal UserPrincipal principal) {
        NotificationSettings existing = settingsRepository.findByOrgId(principal.getOrgId())
                .orElseGet(NotificationSettings::new);
        existing.setOrgId(principal.getOrgId());
        existing.setRemindersEnabled(req.isRemindersEnabled());
        existing.setRemind3DaysBefore(req.isRemind3DaysBefore());
        existing.setRemindOnDueDate(req.isRemindOnDueDate());
        existing.setRemind3DaysAfter(req.isRemind3DaysAfter());
        existing.setRemind7DaysAfter(req.isRemind7DaysAfter());
        existing.setEmailRemindersEnabled(req.isEmailRemindersEnabled());
        existing.setPushRemindersEnabled(req.isPushRemindersEnabled());
        if (req.getPropertyOverrides() != null) {
            existing.setPropertyOverrides(req.getPropertyOverrides());
        }
        return ResponseEntity.ok(ApiResponse.ok("Notification settings saved", settingsRepository.save(existing)));
    }

    @PostMapping("/test-email")
    @Operation(summary = "Send a test email using configured Gmail SMTP")
    public ResponseEntity<ApiResponse<EmailService.EmailResult>> sendTestEmail(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal principal) {
        String to = body.get("email");
        if (to == null || to.isBlank() || !to.contains("@")) {
            throw new IllegalArgumentException("Please enter a valid recipient email address.");
        }
        String orgName = organizationRepository.findById(principal.getOrgId())
                .map(Organization::getName)
                .orElse("HOD Realty");
        EmailService.EmailResult result = emailService.sendTestEmail(to.trim(), orgName);
        return ResponseEntity.ok(ApiResponse.ok("Test email status: " + result.status(), result));
    }

    @PostMapping("/run-reminders")
    @Operation(summary = "Trigger rent due reminders immediately for due/overdue tenants")
    public ResponseEntity<ApiResponse<Map<String, Object>>> runRemindersNow(
            @AuthenticationPrincipal UserPrincipal principal) {
        Map<String, Object> summary = rentReminderScheduler.runRemindersForOrg(principal.getOrgId(), true);
        return ResponseEntity.ok(ApiResponse.ok("Rent reminder check completed", summary));
    }

    @PostMapping("/manual-share")
    @Operation(summary = "Audit log manual WhatsApp/SMS share initiation (recorded as INITIATED, not DELIVERED)")
    public ResponseEntity<ApiResponse<Map<String, String>>> logManualShare(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal principal) {
        String channel = body.getOrDefault("channel", "WHATSAPP");
        String targetType = body.getOrDefault("targetType", "TENANT");
        String targetId = body.getOrDefault("targetId", "");
        log.info("Manual {} share INITIATED by user={} org={} target={}:{}",
                channel, principal.getUsername(), principal.getOrgId(), targetType, targetId);
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "status", "INITIATED",
                "channel", channel
        )));
    }
}
