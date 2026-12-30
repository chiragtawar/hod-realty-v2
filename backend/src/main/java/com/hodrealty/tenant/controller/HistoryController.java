package com.hodrealty.tenant.controller;

import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.service.ReceiptGeneratorService;
import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.context.UserPrincipal;
import com.hodrealty.tenant.service.TenantPortalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tenant/history")
@Tag(name = "Tenant - History", description = "Tenant payment history and receipts")
public class HistoryController {

    private final TenantPortalService tenantPortalService;
    private final ReceiptGeneratorService receiptGeneratorService;

    public HistoryController(TenantPortalService tenantPortalService,
                             ReceiptGeneratorService receiptGeneratorService) {
        this.tenantPortalService = tenantPortalService;
        this.receiptGeneratorService = receiptGeneratorService;
    }

    @GetMapping
    @Operation(summary = "Get payment history and receipts for current tenant")
    public ResponseEntity<ApiResponse<List<Payment>>> getHistory(
            @AuthenticationPrincipal UserPrincipal principal) {
        String identifier = principal != null ? principal.getUsername() : null;
        return ResponseEntity.ok(ApiResponse.ok(tenantPortalService.getHistory(identifier)));
    }

    @GetMapping(value = "/{id}/receipt", produces = MediaType.TEXT_HTML_VALUE)
    @Operation(summary = "View or download HTML receipt for tenant's own payment")
    public ResponseEntity<String> getTenantReceipt(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        String identifier = principal != null ? principal.getUsername() : null;
        List<Payment> history = tenantPortalService.getHistory(identifier);
        Payment match = history.stream()
                .filter(p -> id.equals(p.getId()) || id.equals(p.getReceiptNumber()))
                .findFirst()
                .orElse(null);

        if (match == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Receipt not found or access denied.");
        }

        String html = receiptGeneratorService.generateHtmlReceipt(match);
        return ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_TYPE, "text/html; charset=UTF-8")
                .body(html);
    }
}
