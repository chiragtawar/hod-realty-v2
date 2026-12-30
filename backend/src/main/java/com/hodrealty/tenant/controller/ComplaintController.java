package com.hodrealty.tenant.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.ComplaintDto;
import com.hodrealty.owner.entity.Complaint;
import com.hodrealty.owner.service.ComplaintService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenant/complaints")
@Tag(name = "Tenant - Complaints", description = "Submit and track maintenance tickets")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping
    @Operation(summary = "List maintenance tickets")
    public ResponseEntity<ApiResponse<List<Complaint>>> getComplaints(
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgId = principal.getOrgId();
        return ResponseEntity.ok(ApiResponse.ok(complaintService.listComplaints(orgId, "ALL")));
    }

    @PostMapping
    @Operation(summary = "Submit a maintenance ticket from tenant portal")
    public ResponseEntity<ApiResponse<Complaint>> submitComplaint(
            @Valid @RequestBody ComplaintDto.Request req,
            @AuthenticationPrincipal UserPrincipal principal) {
        Complaint complaint = complaintService.createComplaint(req, principal.getOrgId(), null);
        return ResponseEntity.ok(ApiResponse.ok("Maintenance ticket submitted successfully", complaint));
    }
}
