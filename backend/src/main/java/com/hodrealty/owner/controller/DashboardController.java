package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.DashboardMetricsDto;
import com.hodrealty.owner.service.ReportingService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/owner/dashboard")
@Tag(name = "Owner - Dashboard", description = "Owner dashboard summary KPIs and Collection vs Outstanding analytics")
public class DashboardController {

    private final ReportingService reportingService;

    public DashboardController(ReportingService reportingService) {
        this.reportingService = reportingService;
    }

    @GetMapping
    @Operation(summary = "Get owner dashboard metrics and Collection vs Outstanding graph data")
    public ResponseEntity<ApiResponse<DashboardMetricsDto>> getDashboard(
            @RequestParam(defaultValue = "MONTHLY") String mode,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(defaultValue = "1Y") String range,
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgId = principal.getOrgId();
        DashboardMetricsDto metrics = reportingService.getDashboardMetrics(orgId, mode, month, year, range);
        return ResponseEntity.ok(ApiResponse.ok(metrics));
    }
}
