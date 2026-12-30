package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.*;
import com.hodrealty.owner.repository.*;
import com.hodrealty.security.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportSchedulerService {

    private static final Logger log = LoggerFactory.getLogger(ReportSchedulerService.class);
    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    private final ReportScheduleRepository scheduleRepository;
    private final ReportRecipientRepository recipientRepository;
    private final ReportExecutionRepository executionRepository;
    private final OrganizationRepository organizationRepository;
    private final ReportGenerationService generationService;
    private final ReportExportService exportService;
    private final EmailService emailService;

    public ReportSchedulerService(ReportScheduleRepository scheduleRepository,
                                  ReportRecipientRepository recipientRepository,
                                  ReportExecutionRepository executionRepository,
                                  OrganizationRepository organizationRepository,
                                  ReportGenerationService generationService,
                                  ReportExportService exportService,
                                  EmailService emailService) {
        this.scheduleRepository = scheduleRepository;
        this.recipientRepository = recipientRepository;
        this.executionRepository = executionRepository;
        this.organizationRepository = organizationRepository;
        this.generationService = generationService;
        this.exportService = exportService;
        this.emailService = emailService;
    }

    @Scheduled(fixedDelay = 900_000L, initialDelay = 60_000L)
    public void processDueSchedules() {
        Instant now = Instant.now();
        String todayStr = LocalDate.now(ZONE).toString();
        List<ReportSchedule> activeSchedules = scheduleRepository.findByActiveTrue();
        for (ReportSchedule schedule : activeSchedules) {
            try {
                if (todayStr.equals(schedule.getLastExecutedDate())) continue;
                if (schedule.getNextRunAt() == null || !schedule.getNextRunAt().isAfter(now)) {
                    executeSchedule(schedule, "SCHEDULED", "Scheduler", null);
                }
            } catch (Exception ex) {
                log.warn("Scheduled report {} failed: {}", schedule.getId(), ex.getMessage());
            }
        }
    }

    public ReportExecution executeSchedule(ReportSchedule schedule, String triggerType,
                                           String initiatedBy, List<String> overrideRecipientIds) {
        String orgId = schedule.getOrgId();
        String orgName = organizationRepository.findById(orgId).map(Organization::getName).orElse("HOD Realty");
        List<String> targetPropIds = schedule.getPropertyIds() != null ? schedule.getPropertyIds() : List.of();
        String propFilter = targetPropIds.size() == 1 ? targetPropIds.get(0) : null;

        ReportGenerationService.ReportResult report = generationService.generate(
                orgId, schedule.getReportType(), null, null, propFilter, null, null, null, null);

        boolean isExcel = "EXCEL".equalsIgnoreCase(schedule.getAttachmentFormat());
        byte[] fileBytes = isExcel
                ? exportService.exportExcel(report, orgName)
                : exportService.exportPdf(report, orgName);
        String ext = isExcel ? "xlsx" : "pdf";
        String fileName = schedule.getReportType().toLowerCase() + "-" + report.getPeriodTo() + "." + ext;

        List<String> recIds = (overrideRecipientIds != null && !overrideRecipientIds.isEmpty())
                ? overrideRecipientIds
                : schedule.getRecipientIds();

        List<ReportRecipient> recipients = recipientRepository.findByOrgId(orgId).stream()
                .filter(ReportRecipient::isActive)
                .filter(r -> recIds == null || recIds.isEmpty() || recIds.contains(r.getId()))
                .filter(r -> r.getAllowedReportTypes() == null || r.getAllowedReportTypes().isEmpty()
                        || r.getAllowedReportTypes().contains(schedule.getReportType()))
                .filter(r -> isAuthorizedForProperties(r, targetPropIds))
                .toList();

        ReportExecution exec = new ReportExecution();
        exec.setOrgId(orgId);
        exec.setScheduleId(schedule.getId());
        exec.setReportType(schedule.getReportType());
        exec.setPropertyIds(targetPropIds);
        exec.setReportPeriodFrom(report.getPeriodFrom());
        exec.setReportPeriodTo(report.getPeriodTo());
        exec.setTriggerType(triggerType);
        exec.setAttachmentFormat(schedule.getAttachmentFormat());
        exec.setExecutionDate(Instant.now());
        exec.setGeneratedFileReference(fileName);
        exec.setInitiatedBy(initiatedBy);
        exec.setRecipients(recipients.stream().map(ReportRecipient::getEmail).toList());

        deliverToRecipients(exec, report, orgName, fileName, fileBytes, recipients);

        if ("SCHEDULED".equals(triggerType)) {
            schedule.setLastExecutedDate(LocalDate.now(ZONE).toString());
            schedule.setNextRunAt(computeNextRunAt(schedule));
            scheduleRepository.save(schedule);
        }

        return executionRepository.save(exec);
    }

    public ReportExecution sendAdHocReport(String orgId, String reportType, String from, String to,
                                           String propertyId, String format, List<String> recipientIds,
                                           String initiatedBy) {
        String orgName = organizationRepository.findById(orgId).map(Organization::getName).orElse("HOD Realty");
        ReportGenerationService.ReportResult report = generationService.generate(
                orgId, reportType, from, to, propertyId, null, null, null, null);

        boolean isExcel = "EXCEL".equalsIgnoreCase(format);
        byte[] fileBytes = isExcel ? exportService.exportExcel(report, orgName) : exportService.exportPdf(report, orgName);
        String ext = isExcel ? "xlsx" : "pdf";
        String fileName = report.getReportType().toLowerCase() + "-" + report.getPeriodTo() + "." + ext;

        List<String> propList = (propertyId != null && !propertyId.isBlank()) ? List.of(propertyId) : List.of();
        List<ReportRecipient> recipients = recipientRepository.findByOrgId(orgId).stream()
                .filter(ReportRecipient::isActive)
                .filter(r -> recipientIds == null || recipientIds.isEmpty() || recipientIds.contains(r.getId()))
                .filter(r -> isAuthorizedForProperties(r, propList))
                .toList();

        ReportExecution exec = new ReportExecution();
        exec.setOrgId(orgId);
        exec.setReportType(report.getReportType());
        exec.setPropertyIds(propList);
        exec.setReportPeriodFrom(report.getPeriodFrom());
        exec.setReportPeriodTo(report.getPeriodTo());
        exec.setTriggerType("MANUAL");
        exec.setAttachmentFormat(isExcel ? "EXCEL" : "PDF");
        exec.setExecutionDate(Instant.now());
        exec.setGeneratedFileReference(fileName);
        exec.setInitiatedBy(initiatedBy);
        exec.setRecipients(recipients.stream().map(ReportRecipient::getEmail).toList());

        deliverToRecipients(exec, report, orgName, fileName, fileBytes, recipients);
        return executionRepository.save(exec);
    }

    public ReportExecution retryExecution(String orgId, String executionId, String initiatedBy) {
        ReportExecution prev = executionRepository.findByIdAndOrgId(executionId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Report execution not found"));
        String propId = prev.getPropertyIds() != null && prev.getPropertyIds().size() == 1 ? prev.getPropertyIds().get(0) : null;
        String orgName = organizationRepository.findById(orgId).map(Organization::getName).orElse("HOD Realty");
        ReportGenerationService.ReportResult report = generationService.generate(
                orgId, prev.getReportType(), prev.getReportPeriodFrom(), prev.getReportPeriodTo(), propId, null, null, null, null);
        boolean isExcel = "EXCEL".equalsIgnoreCase(prev.getAttachmentFormat());
        byte[] fileBytes = isExcel ? exportService.exportExcel(report, orgName) : exportService.exportPdf(report, orgName);
        String fileName = prev.getGeneratedFileReference() != null ? prev.getGeneratedFileReference() : "report." + (isExcel ? "xlsx" : "pdf");

        List<ReportRecipient> recipients = recipientRepository.findByOrgId(orgId).stream()
                .filter(r -> prev.getRecipients().contains(r.getEmail()))
                .toList();

        prev.setRetryCount(prev.getRetryCount() + 1);
        prev.setInitiatedBy(initiatedBy);
        deliverToRecipients(prev, report, orgName, fileName, fileBytes, recipients);
        return executionRepository.save(prev);
    }

    private void deliverToRecipients(ReportExecution exec, ReportGenerationService.ReportResult report,
                                     String orgName, String fileName, byte[] fileBytes,
                                     List<ReportRecipient> recipients) {
        if (recipients.isEmpty()) {
            exec.setStatus("GENERATED");
            exec.setErrorMessage("No authorized active recipients selected.");
            return;
        }

        int accepted = 0;
        int failed = 0;
        List<ReportExecution.RecipientDelivery> deliveries = new ArrayList<>();
        String html = buildReportEmailHtml(orgName, report);
        String text = orgName + " - " + report.getTitle() + " (" + report.getPeriodFrom() + " to " + report.getPeriodTo() + ")";

        for (ReportRecipient r : recipients) {
            EmailService.EmailResult res = emailService.sendHtmlEmail(
                    List.of(r.getEmail()),
                    orgName + " — " + report.getTitle() + " (" + report.getPeriodTo() + ")",
                    html,
                    text,
                    fileName,
                    fileBytes,
                    null
            );
            deliveries.add(new ReportExecution.RecipientDelivery(r.getEmail(), res.status(), res.errorMessage()));
            if ("ACCEPTED_BY_SMTP".equals(res.status())) accepted++;
            else failed++;
        }

        exec.setDeliveryAttempts(deliveries);
        if (accepted > 0 && failed == 0) exec.setStatus("SENT");
        else if (accepted > 0) exec.setStatus("PARTIALLY_SENT");
        else {
            exec.setStatus("FAILED");
            exec.setErrorMessage(deliveries.stream().map(ReportExecution.RecipientDelivery::getErrorMessage)
                    .filter(Objects::nonNull).collect(Collectors.joining("; ")));
        }
    }

    private boolean isAuthorizedForProperties(ReportRecipient r, List<String> targetPropIds) {
        if (r.getPropertyIds() == null || r.getPropertyIds().isEmpty()) return true;
        if (targetPropIds == null || targetPropIds.isEmpty()) return true;
        return r.getPropertyIds().containsAll(targetPropIds);
    }

    public Instant computeNextRunAt(ReportSchedule s) {
        LocalDate today = LocalDate.now(ZONE);
        LocalTime time = LocalTime.parse(s.getTimeOfDay() != null && !s.getTimeOfDay().isBlank() ? s.getTimeOfDay() : "08:00");
        LocalDate nextDate;
        switch (s.getFrequency() != null ? s.getFrequency().toUpperCase() : "MONTHLY") {
            case "WEEKLY" -> {
                int targetDow = Math.max(1, Math.min(7, s.getDayOfWeek()));
                nextDate = today.plusWeeks(1).with(DayOfWeek.of(targetDow));
            }
            case "QUARTERLY" -> nextDate = today.plusMonths(3).withDayOfMonth(1);
            case "YEARLY" -> nextDate = LocalDate.of(today.getYear() + 1, 1, 1);
            default -> {
                int dom = Math.max(1, Math.min(28, s.getDayOfMonth()));
                nextDate = today.plusMonths(1).withDayOfMonth(dom);
            }
        }
        return ZonedDateTime.of(nextDate, time, ZONE).toInstant();
    }

    private String buildReportEmailHtml(String orgName, ReportGenerationService.ReportResult report) {
        return """
                <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #dce9e0;border-radius:12px;">
                  <h2 style="color:#16A34A;margin:0 0 10px;">%s — %s</h2>
                  <p style="color:#334155;font-size:14px;">Period: <strong>%s</strong> to <strong>%s</strong></p>
                  <p style="color:#334155;font-size:14px;">Please find the attached report. Open HOD Realty for interactive filtering and full details.</p>
                  <p style="margin:20px 0;">
                    <a href="%s/owner/reports" style="background:#16A34A;color:#ffffff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">Open Reports in HOD Realty</a>
                  </p>
                </div>
                """.formatted(orgName, report.getTitle(), report.getPeriodFrom(), report.getPeriodTo(), emailService.getFrontendUrl());
    }
}
