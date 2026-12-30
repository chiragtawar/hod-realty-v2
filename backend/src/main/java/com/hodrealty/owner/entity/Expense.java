package com.hodrealty.owner.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "expenses")
@CompoundIndex(name = "org_date_idx", def = "{'orgId': 1, 'expenseDate': -1}")
public class Expense {

    @Id
    private String id;

    @Indexed
    private String orgId;

    @Indexed
    private String propertyId;

    private String propertyName;

    private String category; // REPAIRS, ELECTRICITY, WATER, WIFI, HOUSEKEEPING, OTHER

    private double amount;

    private String expenseDate; // YYYY-MM-DD

    private String description;

    private String paidTo;

    private String paymentMode = "UPI"; // UPI, CASH, BANK_TRANSFER, CHEQUE

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public Expense() {
    }

    public Expense(String orgId, String propertyId, String propertyName, String category,
                   double amount, String expenseDate, String description, String paidTo, String paymentMode) {
        this.orgId = orgId;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.category = category;
        this.amount = amount;
        this.expenseDate = expenseDate;
        this.description = description;
        this.paidTo = paidTo;
        this.paymentMode = paymentMode;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOrgId() { return orgId; }
    public void setOrgId(String orgId) { this.orgId = orgId; }
    public String getPropertyId() { return propertyId; }
    public void setPropertyId(String propertyId) { this.propertyId = propertyId; }
    public String getPropertyName() { return propertyName; }
    public void setPropertyName(String propertyName) { this.propertyName = propertyName; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }
    public String getExpenseDate() { return expenseDate; }
    public void setExpenseDate(String expenseDate) { this.expenseDate = expenseDate; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getPaidTo() { return paidTo; }
    public void setPaidTo(String paidTo) { this.paidTo = paidTo; }
    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
