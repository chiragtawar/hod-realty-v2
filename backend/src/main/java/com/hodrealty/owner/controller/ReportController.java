package com.hodrealty.owner.controller;

import com.hodrealty.owner.entity.*;
import com.hodrealty.owner.repository.*;
import com.hodrealty.owner.service.*;
import com.hodrealty.owner.dto.ComplaintDto;
import com.hodrealty.owner.dto.DashboardMetricsDto;
import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/owner/reports")
@Tag(name = "Owner - Reports", description = "Financial reports, exports, recipients, execution history, and complaints")
public class ReportController {

    private final ReportingService reportingService;
    private final ComplaintService complaintService;
    private final ReportGenerationService generationService;
    private final ReportExportService exportService;
    private final ReportSchedulerService schedulerService;
    private final ReportRecipientRepository recipientRepository;
    private final ReportExecutionRepository executionRepository;
    private final OrganizationRepository organizationRepository;

    public ReportController(ReportingService reportingService,
                            ComplaintService complaintService,
                            ReportGenerationService generationService,
                            ReportExportService exportService,
                            ReportSchedulerService schedulerService,
                            ReportRecipientRepository recipientRepository,
                            ReportExecutionRepository executionRepository,
                            OrganizationRepository organizationRepository) {
        this.reportingService = reportingService;
        this.complaintService = complaintService;
        this.generationService = generationService;
        this.exportService = exportService;
        this.schedulerService = schedulerService;
        this.recipientRepository = recipientRepository;
        this.executionRepository = executionRepository;
        this.organizationRepository = organizationRepository;
    }

    @GetMapping("/summary")
    @Operation(summary = "Get reporting summary for a period")
    public ResponseEntity<ApiResponse<DashboardMetricsDto>> getSummary(
            @RequestParam(defaultValue = "MONTHLY") String mode,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "1Y") String range,
            @AuthenticationPrincipal UserPrincipal principal) {
        DashboardMetricsDto metrics = reportingService.getDashboardMetrics(principal.getOrgId(), mode, month, year, range);
        return ResponseEntity.ok(ApiResponse.ok(metrics));
    }

    @GetMapping("/generate")
    @Operation(summary = "Generate an on-screen report preview with filters")
    public ResponseEntity<ApiResponse<ReportGenerationService.ReportResult>> generateReport(
            @RequestParam(defaultValue = "MONTHLY_OUTSTANDING") String reportType,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String propertyId,
            @RequestParam(required = false) String floor,
            @RequestParam(required = false) String roomId,
            @RequestParam(required = false) String tenantId,
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReportGenerationService.ReportResult result = generationService.generate(
                principal.getOrgId(), reportType, from, to, propertyId, floor, roomId, tenantId, status);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/export")
    @Operation(summary = "Download a generated report as PDF or Excel (.xlsx)")
    public ResponseEntity<byte[]> exportReport(
            @RequestParam(defaultValue = "MONTHLY_OUTSTANDING") String reportType,
            @RequestParam(defaultValue = "PDF") String format,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String propertyId,
            @RequestParam(required = false) String floor,
            @RequestParam(required = false) String roomId,
            @RequestParam(required = false) String tenantId,
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgName = organizationRepository.findById(principal.getOrgId())
                .map(Organization::getName).orElse("HOD Realty");
        ReportGenerationService.ReportResult result = generationService.generate(
                principal.getOrgId(), reportType, from, to, propertyId, floor, roomId, tenantId, status);

        boolean isExcel = "EXCEL".equalsIgnoreCase(format);
        byte[] bytes = isExcel ? exportService.exportExcel(result, orgName) : exportService.exportPdf(result, orgName);
        String ext = isExcel ? "xlsx" : "pdf";
        MediaType mediaType = isExcel
                ? MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                : MediaType.APPLICATION_PDF;
        String fileName = result.getReportType().toLowerCase() + "-" + result.getPeriodTo() + "." + ext;

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"")
                .contentType(mediaType)
                .body(bytes);
    }

    @PostMapping("/send-email")
    @Operation(summary = "Send a generated report via email to authorized recipients")
    public ResponseEntity<ApiResponse<ReportExecution>> sendReportEmail(
            @RequestBody Map<String, Object> req,
            @AuthenticationPrincipal UserPrincipal principal) {
        String reportType = String.valueOf(req.getOrDefault("reportType", "MONTHLY_OUTSTANDING"));
        String from = (String) req.get("from");
        String to = (String) req.get("to");
        String propertyId = (String) req.get("propertyId");
        String format = String.valueOf(req.getOrDefault("format", "PDF"));
        @SuppressWarnings("unchecked")
        List<String> recipientIds = (List<String>) req.get("recipientIds");

        ReportExecution exec = schedulerService.sendAdHocReport(
                principal.getOrgId(), reportType, from, to, propertyId, format, recipientIds, principal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Report email status: " + exec.getStatus(), exec));
    }

    // Recipient Management
    @GetMapping("/recipients")
    @Operation(summary = "List report email recipients")
    public ResponseEntity<ApiResponse<List<ReportRecipient>>> listRecipients(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(recipientRepository.findByOrgId(principal.getOrgId())));
    }

    @PostMapping("/recipients")
    @Operation(summary = "Add a report recipient")
    public ResponseEntity<ApiResponse<ReportRecipient>> addRecipient(
            @RequestBody ReportRecipient req,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (req.getEmail() == null || req.getEmail().isBlank() || !req.getEmail().contains("@")) {
            throw new IllegalArgumentException("Valid email address is required.");
        }
        String email = req.getEmail().trim().toLowerCase();
        if (recipientRepository.findByOrgIdAndEmailIgnoreCase(principal.getOrgId(), email).isPresent()) {
            throw new IllegalArgumentException("A recipient with this email already exists.");
        }
        req.setId(null);
        req.setOrgId(principal.getOrgId());
        req.setEmail(email);
        return ResponseEntity.ok(ApiResponse.ok("Recipient added", recipientRepository.save(req)));
    }

    @PutMapping("/recipients/{id}")
    @Operation(summary = "Update a report recipient")
    public ResponseEntity<ApiResponse<ReportRecipient>> updateRecipient(
            @PathVariable String id,
            @RequestBody ReportRecipient req,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReportRecipient existing = recipientRepository.findByIdAndOrgId(id, principal.getOrgId())
                .orElseThrow(() -> new NoSuchElementException("Recipient not found"));
        existing.setName(req.getName());
        if (req.getEmail() != null && req.getEmail().contains("@")) {
            existing.setEmail(req.getEmail().trim().toLowerCase());
        }
        existing.setActive(req.isActive());
        existing.setPropertyIds(req.getPropertyIds());
        existing.setAllowedReportTypes(req.getAllowedReportTypes());
        existing.setFrequency(req.getFrequency());
        return ResponseEntity.ok(ApiResponse.ok("Recipient updated", recipientRepository.save(existing)));
    }

    @DeleteMapping("/recipients/{id}")
    @Operation(summary = "Delete a report recipient")
    public ResponseEntity<ApiResponse<Void>> deleteRecipient(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReportRecipient existing = recipientRepository.findByIdAndOrgId(id, principal.getOrgId())
                .orElseThrow(() -> new NoSuchElementException("Recipient not found"));
        recipientRepository.delete(existing);
        return ResponseEntity.ok(ApiResponse.ok("Recipient removed", null));
    }

    // Execution History
    @GetMapping("/history")
    @Operation(summary = "List report execution and delivery history")
    public ResponseEntity<ApiResponse<List<ReportExecution>>> listHistory(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(
                executionRepository.findByOrgIdOrderByExecutionDateDesc(principal.getOrgId())));
    }

    @PostMapping("/history/{id}/retry")
    @Operation(summary = "Retry failed report delivery")
    public ResponseEntity<ApiResponse<ReportExecution>> retryHistory(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        ReportExecution exec = schedulerService.retryExecution(principal.getOrgId(), id, principal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Retry completed (" + exec.getStatus() + ")", exec));
    }

    // Existing Complaints Endpoints
    @GetMapping("/complaints")
    @Operation(summary = "List maintenance complaints for the organization")
    public ResponseEntity<ApiResponse<List<Complaint>>> listComplaints(
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<Complaint> complaints = complaintService.listComplaints(principal.getOrgId(), status);
        return ResponseEntity.ok(ApiResponse.ok(complaints));
    }

    @PostMapping("/complaints")
    @Operation(summary = "Raise a maintenance complaint ticket")
    public ResponseEntity<ApiResponse<Complaint>> createComplaint(
            @Valid @RequestBody ComplaintDto.Request req,
            @AuthenticationPrincipal UserPrincipal principal) {
        Complaint complaint = complaintService.createComplaint(req, principal.getOrgId(), null);
        return ResponseEntity.ok(ApiResponse.ok("Complaint registered successfully", complaint));
    }

    @PutMapping("/complaints/{id}/status")
    @Operation(summary = "Update complaint status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)")
    public ResponseEntity<ApiResponse<Complaint>> updateComplaintStatus(
            @PathVariable String id,
            @Valid @RequestBody ComplaintDto.StatusUpdateRequest req) {
        Complaint complaint = complaintService.updateStatus(id, req);
        return ResponseEntity.ok(ApiResponse.ok("Status updated successfully", complaint));
    }
}
