package com.hodrealty.owner.service;

import com.hodrealty.owner.dto.ExpenseDto;
import com.hodrealty.owner.entity.Expense;
import com.hodrealty.owner.repository.ExpenseRepository;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.repository.PropertyRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final PropertyRepository propertyRepository;

    public ExpenseService(ExpenseRepository expenseRepository, PropertyRepository propertyRepository) {
        this.expenseRepository = expenseRepository;
        this.propertyRepository = propertyRepository;
    }

    public Expense addExpense(ExpenseDto.Request req, String orgId) {
        String propertyName = "General / All Properties";
        if (req.getPropertyId() != null && !req.getPropertyId().isBlank()) {
            propertyName = propertyRepository.findById(req.getPropertyId())
                    .map(Property::getName)
                    .orElse("Property");
        }

        String date = (req.getExpenseDate() != null && !req.getExpenseDate().isBlank())
                ? req.getExpenseDate()
                : LocalDate.now().toString();

        Expense expense = new Expense(
                orgId,
                req.getPropertyId(),
                propertyName,
                req.getCategory(),
                req.getAmount(),
                date,
                req.getDescription(),
                req.getPaidTo(),
                req.getPaymentMode() != null ? req.getPaymentMode() : "UPI"
        );

        return expenseRepository.save(expense);
    }

    public List<Expense> listExpenses(String orgId) {
        return expenseRepository.findByOrgIdOrderByExpenseDateDesc(orgId);
    }
}
