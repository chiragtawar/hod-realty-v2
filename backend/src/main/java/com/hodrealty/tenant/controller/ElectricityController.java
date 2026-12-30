package com.hodrealty.tenant.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.tenant.service.TenantPortalService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tenant/electricity")
@Tag(name = "Tenant - Electricity", description = "Tenant electricity sub-meter reading logs")
public class ElectricityController {

    private final TenantPortalService tenantPortalService;

    public ElectricityController(TenantPortalService tenantPortalService) {
        this.tenantPortalService = tenantPortalService;
    }

    @GetMapping
    @Operation(summary = "Get electricity sub-meter reading logs")
    public ResponseEntity<ApiResponse<List<MeterReading>>> getElectricity(
            @AuthenticationPrincipal UserPrincipal principal) {
        String identifier = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(ApiResponse.ok(tenantPortalService.getElectricityReadings(identifier)));
    }
}
