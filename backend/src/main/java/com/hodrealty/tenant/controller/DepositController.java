package com.hodrealty.tenant.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.tenant.dto.TenantPortalDto;
import com.hodrealty.tenant.service.TenantPortalService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tenant/deposit")
@Tag(name = "Tenant - Deposit", description = "Security deposit summary for tenant")
public class DepositController {

    private final TenantPortalService tenantPortalService;

    public DepositController(TenantPortalService tenantPortalService) {
        this.tenantPortalService = tenantPortalService;
    }

    @GetMapping
    @Operation(summary = "Get security deposit and tenancy details")
    public ResponseEntity<ApiResponse<TenantPortalDto.SummaryResponse>> getDeposit(
            @AuthenticationPrincipal UserPrincipal principal) {
        String identifier = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(ApiResponse.ok(tenantPortalService.getSummary(identifier)));
    }
}
