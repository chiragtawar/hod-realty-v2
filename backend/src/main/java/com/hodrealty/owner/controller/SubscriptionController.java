package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.service.SubscriptionService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/owner/subscriptions")
@Tag(name = "Owner - Subscriptions", description = "Plan tiers and server-side room quota management")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping
    @Operation(summary = "Get current subscription tier and room quota usage")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSubscription(
            @AuthenticationPrincipal UserPrincipal principal) {
        Map<String, Object> details = subscriptionService.getSubscriptionDetails(principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(details));
    }

    @PostMapping("/upgrade")
    @Operation(summary = "Upgrade or change subscription plan tier")
    public ResponseEntity<ApiResponse<Organization>> upgradePlan(
            @RequestParam String plan,
            @AuthenticationPrincipal UserPrincipal principal) {
        Organization updated = subscriptionService.upgradePlan(principal.getOrgId(), plan);
        return ResponseEntity.ok(ApiResponse.ok("Subscription updated successfully", updated));
    }
}
