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

import java.util.List;

@RestController
@RequestMapping("/api/tenant/notifications")
@Tag(name = "Tenant - Notifications", description = "Tenant notifications and payment reminders")
public class NotificationController {

    private final TenantPortalService tenantPortalService;

    public NotificationController(TenantPortalService tenantPortalService) {
        this.tenantPortalService = tenantPortalService;
    }

    @GetMapping
    @Operation(summary = "Get tenant notifications and payment reminders")
    public ResponseEntity<ApiResponse<List<TenantPortalDto.NotificationItem>>> getNotifications(
            @AuthenticationPrincipal UserPrincipal principal) {
        String identifier = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(ApiResponse.ok(tenantPortalService.getNotifications(identifier)));
    }
}
