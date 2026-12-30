package com.hodrealty.security.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.context.UserPrincipal;
import com.hodrealty.security.entity.PushSubscription;
import com.hodrealty.security.service.PushNotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/push")
@Tag(name = "Web Push", description = "Manage PWA Web Push subscriptions and VAPID public key")
public class PushController {

    private final PushNotificationService pushService;

    public PushController(PushNotificationService pushService) {
        this.pushService = pushService;
    }

    public static class SubscribeRequest {
        private String endpoint;
        private String p256dh;
        private String auth;
        private String deviceLabel;

        public String getEndpoint() { return endpoint; }
        public void setEndpoint(String endpoint) { this.endpoint = endpoint; }
        public String getP256dh() { return p256dh; }
        public void setP256dh(String p256dh) { this.p256dh = p256dh; }
        public String getAuth() { return auth; }
        public void setAuth(String auth) { this.auth = auth; }
        public String getDeviceLabel() { return deviceLabel; }
        public void setDeviceLabel(String deviceLabel) { this.deviceLabel = deviceLabel; }
    }

    @GetMapping("/status")
    @Operation(summary = "Get Web Push configuration status and user subscription count")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatus(
            @AuthenticationPrincipal UserPrincipal principal) {
        int count = principal != null ? pushService.getSubscriptionsForUser(principal.getId()).size() : 0;
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "configured", pushService.isPushConfigured(),
                "vapidPublicKey", pushService.getVapidPublicKey(),
                "subscribedDevices", count
        )));
    }

    @PostMapping("/subscribe")
    @Operation(summary = "Register a browser/PWA push subscription")
    public ResponseEntity<ApiResponse<PushSubscription>> subscribe(
            @RequestBody SubscribeRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        PushSubscription sub = pushService.subscribe(
                principal.getOrgId(),
                principal.getId(),
                principal.getRole(),
                req.getEndpoint(),
                req.getP256dh(),
                req.getAuth(),
                req.getDeviceLabel()
        );
        return ResponseEntity.ok(ApiResponse.ok("Push notifications enabled", sub));
    }

    @DeleteMapping("/unsubscribe")
    @Operation(summary = "Remove a push subscription")
    public ResponseEntity<ApiResponse<Void>> unsubscribe(@RequestParam String endpoint) {
        pushService.unsubscribe(endpoint);
        return ResponseEntity.ok(ApiResponse.ok("Push notifications disabled", null));
    }
}
