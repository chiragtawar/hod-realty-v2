package com.hodrealty.owner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class ExpenseDto {

    public static class Request {
        private String propertyId;
        @NotBlank(message = "Category is required")
        private String category;
        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be greater than zero")
        private Double amount;
        private String expenseDate;
        @NotBlank(message = "Description is required")
        private String description;
        private String paidTo;
        private String paymentMode = "UPI";

        public String getPropertyId() { return propertyId; }
        public void setPropertyId(String propertyId) { this.propertyId = propertyId; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public Double getAmount() { return amount; }
        public void setAmount(Double amount) { this.amount = amount; }
        public String getExpenseDate() { return expenseDate; }
        public void setExpenseDate(String expenseDate) { this.expenseDate = expenseDate; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getPaidTo() { return paidTo; }
        public void setPaidTo(String paidTo) { this.paidTo = paidTo; }
        public String getPaymentMode() { return paymentMode; }
        public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    }
}
