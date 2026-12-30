package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.PaymentDto;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.service.PaymentService;
import com.hodrealty.owner.service.ReceiptGeneratorService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Base64;
import java.util.List;

@RestController
@RequestMapping("/api/owner/collections")
@Tag(name = "Owner - Collections", description = "Record payments, preview allocations, reverse payments, and generate receipts")
public class CollectionController {

    private final PaymentService paymentService;
    private final ReceiptGeneratorService receiptGeneratorService;

    public CollectionController(PaymentService paymentService, ReceiptGeneratorService receiptGeneratorService) {
        this.paymentService = paymentService;
        this.receiptGeneratorService = receiptGeneratorService;
    }

    @GetMapping("/room-context/{roomId}")
    @Operation(summary = "Get room details, charges, active meter reading, and matured dues for collection")
    public ResponseEntity<ApiResponse<PaymentDto.RoomCollectionContextResponse>> getRoomCollectionContext(
            @PathVariable String roomId,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getRoomCollectionContext(roomId, principal.getOrgId())));
    }

    @PostMapping("/preview-allocation")
    @Operation(summary = "Preview payment allocation across eligible charges before recording")
    public ResponseEntity<ApiResponse<PaymentDto.AllocationPreviewResponse>> previewAllocation(
            @Valid @RequestBody PaymentDto.AllocationPreviewRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        PaymentDto.AllocationPreviewResponse preview = paymentService.previewAllocation(req, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(preview));
    }

    @PostMapping({"", "/record"})
    @Operation(summary = "Record a manual rent/dues collection and generate receipt")
    public ResponseEntity<ApiResponse<Payment>> recordPayment(
            @Valid @RequestBody PaymentDto.RecordRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        String orgId = principal.getOrgId();
        String userId = principal.getId();
        String userName = principal.getUsername();

        Payment payment = paymentService.recordPayment(req, orgId, userId, userName);
        return ResponseEntity.ok(ApiResponse.ok("Payment recorded and receipt generated successfully", payment));
    }

    @GetMapping
    @Operation(summary = "List all payment collections for organization")
    public ResponseEntity<ApiResponse<List<Payment>>> listPayments(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<Payment> payments = paymentService.listPayments(principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(payments));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get full payment details and allocation breakdown by ID")
    public ResponseEntity<ApiResponse<Payment>> getPaymentById(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Payment payment = paymentService.getPaymentById(id, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(payment));
    }

    @GetMapping("/{id}/attachment")
    @Operation(summary = "Securely download or preview attached proof of payment")
    public ResponseEntity<byte[]> getPaymentAttachment(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Payment payment = paymentService.getPaymentById(id, principal.getOrgId());

        if (payment.getAttachmentData() == null || payment.getAttachmentData().isBlank()) {
            return ResponseEntity.notFound().build();
        }

        try {
            String base64Data = payment.getAttachmentData();
            if (base64Data.contains(",")) {
                base64Data = base64Data.split(",")[1];
            }
            byte[] fileBytes = Base64.getDecoder().decode(base64Data);

            String filename = payment.getAttachmentFilename() != null ? payment.getAttachmentFilename() : "payment-proof-" + payment.getReceiptNumber();
            String contentType = payment.getAttachmentContentType() != null ? payment.getAttachmentContentType() : "application/octet-stream";

            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(fileBytes);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{id}/reverse")
    @Operation(summary = "Perform an audited reversal of a recorded payment")
    public ResponseEntity<ApiResponse<Payment>> reversePayment(
            @PathVariable String id,
            @Valid @RequestBody PaymentDto.ReversalRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        Payment reversed = paymentService.reversePayment(id, req.getReason(), principal.getOrgId(), principal.getId(), principal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Payment successfully reversed and balances restored", reversed));
    }

    @GetMapping(value = "/{id}/receipt", produces = MediaType.TEXT_HTML_VALUE)
    @Operation(summary = "Get print-ready HTML receipt by payment ID or receipt number")
    public ResponseEntity<String> getReceiptHtml(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        Payment payment;
        if (principal != null) {
            try {
                payment = paymentService.getPaymentById(id, principal.getOrgId());
            } catch (Exception e) {
                payment = paymentService.getPaymentByReceiptNumber(id);
            }
        } else {
            payment = paymentService.getPaymentByReceiptNumber(id);
        }
        String html = receiptGeneratorService.generateHtmlReceipt(payment);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "text/html; charset=UTF-8")
                .body(html);
    }

    @GetMapping(value = "/{receiptNumber}/receipt-html", produces = MediaType.TEXT_HTML_VALUE)
    @Operation(summary = "Get print-ready HTML receipt by receipt number")
    public ResponseEntity<String> getReceiptHtmlByReceiptNumber(@PathVariable String receiptNumber) {
        Payment payment = paymentService.getPaymentByReceiptNumber(receiptNumber);
        String html = receiptGeneratorService.generateHtmlReceipt(payment);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, "text/html; charset=UTF-8")
                .body(html);
    }
}
