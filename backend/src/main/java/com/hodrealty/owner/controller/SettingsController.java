package com.hodrealty.owner.controller;

import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.context.UserPrincipal;
import com.hodrealty.security.entity.User;
import com.hodrealty.security.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/owner/settings")
@Tag(name = "Owner - Settings", description = "Organization profile, personal theme, and owner portal settings")
public class SettingsController {

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;

    public SettingsController(OrganizationRepository organizationRepository, UserRepository userRepository) {
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
    }

    public static class ThemePreferenceRequest {
        private String themeKey = "classic";
        private String appearanceMode = "LIGHT";

        public String getThemeKey() { return themeKey; }
        public void setThemeKey(String themeKey) { this.themeKey = themeKey; }
        public String getAppearanceMode() { return appearanceMode; }
        public void setAppearanceMode(String appearanceMode) { this.appearanceMode = appearanceMode; }
    }

    @GetMapping("/organization")
    @Operation(summary = "Get current organization details")
    public ResponseEntity<ApiResponse<Organization>> getCurrentOrganization(
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgId = principal.getOrgId();
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new NoSuchElementException("Organization not found for id: " + orgId));
        return ResponseEntity.ok(ApiResponse.ok(org));
    }

    @GetMapping("/theme")
    @Operation(summary = "Get logged-in owner personal theme preference")
    public ResponseEntity<ApiResponse<Map<String, String>>> getThemePreference(
            @AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new NoSuchElementException("User not found"));
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "themeKey", user.getThemeKey() != null ? user.getThemeKey() : "classic",
                "appearanceMode", user.getAppearanceMode() != null ? user.getAppearanceMode() : "LIGHT"
        )));
    }

    @PutMapping("/theme")
    @Operation(summary = "Save logged-in owner personal theme preference")
    public ResponseEntity<ApiResponse<Map<String, String>>> updateThemePreference(
            @RequestBody ThemePreferenceRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        String themeKey = (req.getThemeKey() != null && !req.getThemeKey().isBlank()) ? req.getThemeKey().trim() : "classic";
        String mode = (req.getAppearanceMode() != null && !req.getAppearanceMode().isBlank())
                ? req.getAppearanceMode().trim().toUpperCase()
                : "LIGHT";

        user.setThemeKey(themeKey);
        user.setAppearanceMode(mode);
        userRepository.save(user);

        return ResponseEntity.ok(ApiResponse.ok("Theme preference saved", Map.of(
                "themeKey", themeKey,
                "appearanceMode", mode
        )));
    }
}
