package com.hodrealty.owner.controller;

import com.hodrealty.owner.entity.ReportExecution;
import com.hodrealty.owner.entity.ReportSchedule;
import com.hodrealty.owner.repository.ReportScheduleRepository;
import com.hodrealty.owner.service.ReportSchedulerService;
import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/owner/report-schedules")
@Tag(name = "Owner - Report Schedules", description = "Configure automated report schedules and manual Send Now triggers")
public class ReportScheduleController {

    private final ReportScheduleRepository scheduleRepository;
    private final ReportSchedulerService schedulerService;

    public ReportScheduleController(ReportScheduleRepository scheduleRepository,
                                    ReportSchedulerService schedulerService) {
        this.scheduleRepository = scheduleRepository;
        this.schedulerService = schedulerService;
    }

    @GetMapping
    @Operation(summary = "List configured report schedules")
    public ResponseEntity<ApiResponse<List<ReportSchedule>>> listSchedules(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(scheduleRepository.findByOrgId(principal.getOrgId())));
    }

    @PostMapping
    @Operation(summary = "Create a new scheduled report")
    public ResponseEntity<ApiResponse<ReportSchedule>> createSchedule(
            @RequestBody ReportSchedule req,
            @AuthenticationPrincipal UserPrincipal principal) {
        req.setId(null);
        req.setOrgId(principal.getOrgId());
        req.setNextRunAt(schedulerService.computeNextRunAt(req));
        return ResponseEntity.ok(ApiResponse.ok("Report schedule created", scheduleRepository.save(req)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing report schedule")
    public ResponseEntity<ApiResponse<ReportSchedule>> updateSchedule(
            @PathVariable String id,
            @RequestBody ReportSchedule req,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReportSchedule existing = scheduleRepository.findByIdAndOrgId(id, principal.getOrgId())
                .orElseThrow(() -> new NoSuchElementException("Schedule not found"));
        existing.setName(req.getName());
        existing.setReportType(req.getReportType());
        existing.setFrequency(req.getFrequency());
        existing.setDayOfWeek(req.getDayOfWeek());
        existing.setDayOfMonth(req.getDayOfMonth());
        existing.setTimeOfDay(req.getTimeOfDay());
        existing.setPropertyIds(req.getPropertyIds());
        existing.setRecipientIds(req.getRecipientIds());
        existing.setAttachmentFormat(req.getAttachmentFormat());
        existing.setActive(req.isActive());
        existing.setNextRunAt(schedulerService.computeNextRunAt(existing));
        return ResponseEntity.ok(ApiResponse.ok("Schedule updated", scheduleRepository.save(existing)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a report schedule")
    public ResponseEntity<ApiResponse<Void>> deleteSchedule(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReportSchedule existing = scheduleRepository.findByIdAndOrgId(id, principal.getOrgId())
                .orElseThrow(() -> new NoSuchElementException("Schedule not found"));
        scheduleRepository.delete(existing);
        return ResponseEntity.ok(ApiResponse.ok("Schedule deleted", null));
    }

    @PostMapping("/{id}/send-now")
    @Operation(summary = "Execute a scheduled report immediately without shifting its next scheduled date")
    public ResponseEntity<ApiResponse<ReportExecution>> sendNow(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, List<String>> body,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReportSchedule schedule = scheduleRepository.findByIdAndOrgId(id, principal.getOrgId())
                .orElseThrow(() -> new NoSuchElementException("Schedule not found"));
        List<String> overrideRecipients = body != null ? body.get("recipientIds") : null;
        ReportExecution exec = schedulerService.executeSchedule(
                schedule, "MANUAL", principal.getUsername(), overrideRecipients);
        return ResponseEntity.ok(ApiResponse.ok("Report execution completed (" + exec.getStatus() + ")", exec));
    }
}
