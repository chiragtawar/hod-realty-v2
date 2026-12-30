package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.PaymentCalendarDto;
import com.hodrealty.owner.dto.TenantDto;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.service.PaymentService;
import com.hodrealty.owner.service.TenantService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Base64;
import java.util.List;

@RestController
@RequestMapping("/api/owner/tenants")
@Tag(name = "Owner - Tenants", description = "Tenant onboarding, editing, room assignment, documents, and vacate lifecycle")
public class TenantController {

    private final TenantService tenantService;
    private final PaymentService paymentService;

    public TenantController(TenantService tenantService, PaymentService paymentService) {
        this.tenantService = tenantService;
        this.paymentService = paymentService;
    }

    @GetMapping
    @Operation(summary = "Get all tenants with optional status, property, and floor filters")
    public ResponseEntity<ApiResponse<List<TenantDto>>> getTenants(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String propertyId,
            @RequestParam(required = false) String floor,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<TenantDto> tenants = tenantService.getTenants(principal.getOrgId(), status, propertyId, floor);
        return ResponseEntity.ok(ApiResponse.ok(tenants));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get basic tenant details by ID")
    public ResponseEntity<ApiResponse<TenantDto>> getTenantById(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        TenantDto tenant = tenantService.getTenantById(id, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(tenant));
    }

    @GetMapping("/{id}/full-profile")
    @Operation(summary = "Get comprehensive tenant profile, documents, bills, payments, and multi-room history")
    public ResponseEntity<ApiResponse<TenantDto.FullProfileResponse>> getFullProfile(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        TenantDto.FullProfileResponse profile = tenantService.getFullProfile(id, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(profile));
    }

    @PostMapping("/{id}/documents")
    @Operation(summary = "Upload lease agreement or identity verification document for tenant")
    public ResponseEntity<ApiResponse<Tenant.TenantDocument>> uploadDocument(
            @PathVariable String id,
            @Valid @RequestBody TenantDto.DocumentUploadRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        String uploader = principal != null ? principal.getUsername() : "Staff";
        Tenant.TenantDocument doc = tenantService.addDocument(id, req, principal.getOrgId(), uploader);
        return ResponseEntity.ok(ApiResponse.ok("Document uploaded successfully", doc));
    }

    @GetMapping("/{id}/documents/{docId}")
    @Operation(summary = "Securely download or view tenant document")
    public ResponseEntity<byte[]> getDocument(
            @PathVariable String id,
            @PathVariable String docId,
            @AuthenticationPrincipal UserPrincipal principal) {
        Tenant.TenantDocument doc = tenantService.getDocument(id, docId, principal.getOrgId());

        if (doc.getFileData() == null || doc.getFileData().isBlank()) {
            return ResponseEntity.notFound().build();
        }

        try {
            String base64Data = doc.getFileData();
            if (base64Data.contains(",")) {
                base64Data = base64Data.split(",")[1];
            }
            byte[] fileBytes = Base64.getDecoder().decode(base64Data);

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + doc.getFilename() + "\"")
                    .contentType(MediaType.parseMediaType(doc.getContentType()))
                    .body(fileBytes);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}/documents/{docId}")
    @Operation(summary = "Delete an uploaded document for a tenant")
    public ResponseEntity<ApiResponse<Void>> deleteDocument(
            @PathVariable String id,
            @PathVariable String docId,
            @AuthenticationPrincipal UserPrincipal principal) {
        tenantService.deleteDocument(id, docId, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Document deleted successfully", null));
    }

    @PostMapping("/{id}/vacate-preview")
    @Operation(summary = "Calculate final vacate settlement breakdown")
    public ResponseEntity<ApiResponse<TenantDto.VacatePreviewResponse>> previewVacate(
            @PathVariable String id,
            @RequestBody TenantDto.VacatePreviewRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        TenantDto.VacatePreviewResponse preview = tenantService.previewVacate(id, req, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(preview));
    }

    @PostMapping("/{id}/vacate-confirm")
    @Operation(summary = "Confirm tenant departure, finalize settlement, and free room occupancy")
    public ResponseEntity<ApiResponse<TenantDto>> confirmVacate(
            @PathVariable String id,
            @RequestBody TenantDto.VacatePreviewRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        TenantDto tenant = tenantService.vacateConfirm(id, req, principal.getOrgId(), principal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Tenant vacated and settlement recorded", tenant));
    }

    @PostMapping
    @Operation(summary = "Onboard a new tenant and assign them to a vacant room")
    public ResponseEntity<ApiResponse<TenantDto>> onboardTenant(
            @Valid @RequestBody TenantDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        TenantDto tenant = tenantService.onboardTenant(dto, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Tenant onboarded successfully", tenant));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update tenant details")
    public ResponseEntity<ApiResponse<TenantDto>> updateTenant(
            @PathVariable String id,
            @Valid @RequestBody TenantDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        TenantDto tenant = tenantService.updateTenant(id, dto, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Tenant updated successfully", tenant));
    }

    @PostMapping("/{id}/notice")
    @Operation(summary = "Put tenant on notice period")
    public ResponseEntity<ApiResponse<TenantDto>> putOnNotice(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        TenantDto tenant = tenantService.putOnNotice(id, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Tenant status updated to NOTICE", tenant));
    }

    @PostMapping("/{id}/vacate")
    @Operation(summary = "Vacate tenant and mark room as vacant")
    public ResponseEntity<ApiResponse<TenantDto>> vacateTenant(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        TenantDto tenant = tenantService.vacateTenant(id, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Tenant vacated successfully", tenant));
    }

    @GetMapping("/{id}/payment-calendar")
    @Operation(summary = "Get year-wise monthly payment calendar for a tenant")
    public ResponseEntity<ApiResponse<PaymentCalendarDto.CalendarResponse>> getPaymentCalendar(
            @PathVariable String id,
            @RequestParam(required = false) Integer year,
            @AuthenticationPrincipal UserPrincipal principal) {
        int targetYear = year != null ? year : java.time.LocalDate.now().getYear();
        PaymentCalendarDto.CalendarResponse cal = paymentService.getTenantPaymentCalendar(principal.getOrgId(), id, targetYear);
        return ResponseEntity.ok(ApiResponse.ok(cal));
    }
}
