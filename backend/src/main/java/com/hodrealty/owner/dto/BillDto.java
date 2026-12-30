package com.hodrealty.owner.dto;

import jakarta.validation.constraints.NotBlank;

public class BillDto {

    public static class GenerateRequest {
        @NotBlank(message = "Billing month is required (e.g. October 2026)")
        private String billingMonth;

        private String dueDate; // Optional, defaults to 5th of current month

        public String getBillingMonth() {
            return billingMonth;
        }

        public void setBillingMonth(String billingMonth) {
            this.billingMonth = billingMonth;
        }

        public String getDueDate() {
            return dueDate;
        }

        public void setDueDate(String dueDate) {
            this.dueDate = dueDate;
        }
    }
}
