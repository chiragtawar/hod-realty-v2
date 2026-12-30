package com.hodrealty.tenant.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.context.UserPrincipal;
import com.hodrealty.security.entity.User;
import com.hodrealty.security.repository.UserRepository;
import com.hodrealty.tenant.dto.TenantPortalDto;
import com.hodrealty.tenant.service.TenantPortalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/tenant/profile")
@Tag(name = "Tenant - Profile", description = "Tenant profile, lease summary, and appearance mode")
public class ProfileController {

    private final TenantPortalService tenantPortalService;
    private final UserRepository userRepository;

    public ProfileController(TenantPortalService tenantPortalService, UserRepository userRepository) {
        this.tenantPortalService = tenantPortalService;
        this.userRepository = userRepository;
    }

    @GetMapping
    @Operation(summary = "Get tenant profile summary")
    public ResponseEntity<ApiResponse<TenantPortalDto.SummaryResponse>> getProfile(
            @AuthenticationPrincipal UserPrincipal principal) {
        String identifier = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(ApiResponse.ok(tenantPortalService.getSummary(identifier)));
    }

    @PutMapping("/appearance")
    @Operation(summary = "Save tenant appearance mode (LIGHT, DARK, SYSTEM) without altering property theme")
    public ResponseEntity<ApiResponse<Map<String, String>>> updateAppearance(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("Authentication required");
        }
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new NoSuchElementException("User not found"));
        String mode = body.getOrDefault("appearanceMode", "LIGHT").toUpperCase();
        user.setAppearanceMode(mode);
        userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Appearance updated", Map.of("appearanceMode", mode)));
    }
}
