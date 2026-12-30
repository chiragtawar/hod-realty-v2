package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.NotificationSettings;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.NotificationSettingsRepository;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.TenantRepository;
import com.hodrealty.security.service.EmailService;
import com.hodrealty.security.service.PushNotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class RentReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(RentReminderScheduler.class);
    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Kolkata");

    private final NotificationSettingsRepository settingsRepository;
    private final TenantRepository tenantRepository;
    private final PropertyRepository propertyRepository;
    private final EmailService emailService;
    private final PushNotificationService pushNotificationService;

    public RentReminderScheduler(NotificationSettingsRepository settingsRepository,
                                 TenantRepository tenantRepository,
                                 PropertyRepository propertyRepository,
                                 EmailService emailService,
                                 PushNotificationService pushNotificationService) {
        this.settingsRepository = settingsRepository;
        this.tenantRepository = tenantRepository;
        this.propertyRepository = propertyRepository;
        this.emailService = emailService;
        this.pushNotificationService = pushNotificationService;
    }

    @Scheduled(cron = "0 0 9 * * *", zone = "Asia/Kolkata")
    public void runDailyRentReminders() {
        List<NotificationSettings> all = settingsRepository.findAll();
        for (NotificationSettings settings : all) {
            if (settings.isRemindersEnabled()) {
                try {
                    runRemindersForOrg(settings.getOrgId(), false);
                } catch (Exception ex) {
                    log.warn("Rent reminder run failed for org {}: {}", settings.getOrgId(), ex.getMessage());
                }
            }
        }
    }

    public Map<String, Object> runRemindersForOrg(String orgId, boolean manualTrigger) {
        NotificationSettings settings = settingsRepository.findByOrgId(orgId).orElseGet(() -> {
            NotificationSettings s = new NotificationSettings();
            s.setOrgId(orgId);
            return settingsRepository.save(s);
        });

        LocalDate today = LocalDate.now(BUSINESS_ZONE);
        String todayStr = today.toString();

        if (!manualTrigger && todayStr.equals(settings.getLastReminderRunDate())) {
            return Map.of("evaluated", 0, "emailsSent", 0, "skippedReason", "Already executed today");
        }

        List<Tenant> activeTenants = tenantRepository.findByOrgId(orgId).stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()) || "NOTICE".equalsIgnoreCase(t.getStatus()))
                .toList();

        Map<String, Property> propMap = propertyRepository.findByOrgId(orgId).stream()
                .collect(java.util.stream.Collectors.toMap(Property::getId, p -> p, (a, b) -> a));

        int evaluated = 0;
        int emailsSent = 0;
        int pushSent = 0;

        for (Tenant tenant : activeTenants) {
            if (tenant.getOutstandingBalance() <= 0) continue;
            Property prop = propMap.get(tenant.getPropertyId());
            String propName = prop != null ? prop.getName() : (tenant.getPropertyName() != null ? tenant.getPropertyName() : "HOD Realty");

            NotificationSettings.PropertyOverride override = settings.getPropertyOverrides() != null
                    ? settings.getPropertyOverrides().get(tenant.getPropertyId())
                    : null;
            boolean propEnabled = override != null ? override.isEnabled() : settings.isRemindersEnabled();
            if (!propEnabled) continue;

            int dueDay = tenant.getRentDueDay() > 0 ? tenant.getRentDueDay()
                    : (prop != null && prop.getDefaultRentDueDay() > 0 ? prop.getDefaultRentDueDay() : 5);
            YearMonth ym = YearMonth.from(today);
            LocalDate dueDate = ym.atDay(Math.min(dueDay, ym.lengthOfMonth()));

            boolean matchesSchedule = manualTrigger || matchesOffset(today, dueDate, settings, override);
            if (!matchesSchedule) continue;

            evaluated++;
            String dueFormatted = dueDate.format(DateTimeFormatter.ofPattern("d MMMM"));
            String monthFormatted = ym.format(DateTimeFormatter.ofPattern("MMMM yyyy"));

            if (settings.isEmailRemindersEnabled() && tenant.getEmail() != null && !tenant.getEmail().isBlank()) {
                String html = """
                        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #dce9e0;border-radius:12px;">
                          <h2 style="color:#16A34A;margin:0 0 12px;">%s — Rent Reminder</h2>
                          <p style="color:#334155;font-size:14px;">Dear %s,</p>
                          <p style="color:#334155;font-size:14px;">
                            This is a reminder that your rent/dues payment of <strong>₹%s</strong> for
                            <strong>Room %s</strong> at <strong>%s</strong> (%s) is due on <strong>%s</strong>.
                          </p>
                          <p style="color:#334155;font-size:14px;">Please open HOD Realty to view your payment details.</p>
                          <p style="margin:20px 0;">
                            <a href="%s/tenant/dues" style="background:#16A34A;color:#ffffff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">Open HOD Realty</a>
                          </p>
                          <p style="color:#64748b;font-size:13px;">Thank you,<br/>%s</p>
                        </div>
                        """.formatted(
                        propName,
                        tenant.getFullName(),
                        String.format("%,.0f", tenant.getOutstandingBalance()),
                        tenant.getRoomNumber(),
                        propName,
                        monthFormatted,
                        dueFormatted,
                        emailService.getFrontendUrl(),
                        propName
                );
                String text = String.format(
                        "Dear %s, your payment of Rs. %,.0f for Room %s at %s is due on %s. Open %s/tenant/dues",
                        tenant.getFullName(), tenant.getOutstandingBalance(), tenant.getRoomNumber(),
                        propName, dueFormatted, emailService.getFrontendUrl()
                );

                EmailService.EmailResult res = emailService.sendHtmlEmail(
                        List.of(tenant.getEmail()),
                        propName + " — Rent Payment Reminder (" + monthFormatted + ")",
                        html,
                        text,
                        null,
                        null,
                        "rent-reminder:" + tenant.getId() + ":" + todayStr
                );
                if ("ACCEPTED_BY_SMTP".equals(res.status())) {
                    emailsSent++;
                }
            }

            if (settings.isPushRemindersEnabled()) {
                pushSent += pushNotificationService.notifyUser(
                        tenant.getId(),
                        propName + " — Payment Reminder",
                        "Please open HOD Realty to view your monthly rent status.",
                        "/tenant/dues"
                );
            }
        }

        settings.setLastReminderRunDate(todayStr);
        settingsRepository.save(settings);

        return Map.of(
                "date", todayStr,
                "evaluated", evaluated,
                "emailsSent", emailsSent,
                "pushQueued", pushSent
        );
    }

    private boolean matchesOffset(LocalDate today, LocalDate dueDate,
                                  NotificationSettings settings, NotificationSettings.PropertyOverride override) {
        boolean b3 = override != null ? override.isRemind3DaysBefore() : settings.isRemind3DaysBefore();
        boolean d0 = override != null ? override.isRemindOnDueDate() : settings.isRemindOnDueDate();
        boolean a3 = override != null ? override.isRemind3DaysAfter() : settings.isRemind3DaysAfter();
        boolean a7 = override != null ? override.isRemind7DaysAfter() : settings.isRemind7DaysAfter();

        return (b3 && today.equals(dueDate.minusDays(3)))
                || (d0 && today.equals(dueDate))
                || (a3 && today.equals(dueDate.plusDays(3)))
                || (a7 && today.equals(dueDate.plusDays(7)));
    }
}
