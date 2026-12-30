package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.BillDto;
import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.service.BillService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/bills")
@Tag(name = "Owner - Bills", description = "Monthly rent invoice generation and ledger")
public class BillController {

    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @PostMapping("/generate")
    @Operation(summary = "Generate monthly rent and utility bills for all active tenants")
    public ResponseEntity<ApiResponse<List<Bill>>> generateMonthlyBills(
            @RequestBody(required = false) BillDto.GenerateRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        if (req == null) {
            req = new BillDto.GenerateRequest();
        }
        List<Bill> bills = billService.generateMonthlyBills(req, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Generated " + bills.size() + " monthly bills successfully", bills));
    }

    @GetMapping
    @Operation(summary = "List bills with optional status filter (ALL, OVERDUE, PARTIAL, PAID)")
    public ResponseEntity<ApiResponse<List<Bill>>> listBills(
            @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<Bill> bills = billService.listBills(principal.getOrgId(), status);
        return ResponseEntity.ok(ApiResponse.ok(bills));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get single bill details by ID")
    public ResponseEntity<ApiResponse<Bill>> getBillById(@PathVariable String id) {
        Bill bill = billService.getBillById(id);
        return ResponseEntity.ok(ApiResponse.ok(bill));
    }
}
