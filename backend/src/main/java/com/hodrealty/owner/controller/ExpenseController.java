package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.ExpenseDto;
import com.hodrealty.owner.entity.Expense;
import com.hodrealty.owner.service.ExpenseService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/expenses")
@Tag(name = "Owner - Expenses", description = "Track property maintenance, utilities, and operational expenses")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    @Operation(summary = "Log an operational expense")
    public ResponseEntity<ApiResponse<Expense>> addExpense(
            @Valid @RequestBody ExpenseDto.Request req,
            @AuthenticationPrincipal UserPrincipal principal) {
        Expense expense = expenseService.addExpense(req, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Expense recorded successfully", expense));
    }

    @GetMapping
    @Operation(summary = "List all operational expenses")
    public ResponseEntity<ApiResponse<List<Expense>>> listExpenses(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<Expense> expenses = expenseService.listExpenses(principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(expenses));
    }
}
