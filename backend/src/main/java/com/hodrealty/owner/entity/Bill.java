package com.hodrealty.owner.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "bills")
@CompoundIndex(name = "org_month_tenant_idx", def = "{'orgId': 1, 'billingMonth': 1, 'tenantId': 1}")
public class Bill {

    @Id
    private String id;

    @Indexed
    private String orgId;

    @Indexed
    private String invoiceNumber;

    @Indexed
    private String tenantId;

    private String tenantName;

    @Indexed
    private String propertyId;

    private String propertyName;

    @Indexed
    private String roomId;

    private String roomNumber;

    private String billingMonth; // e.g. "October 2026" or "2026-10"

    private String dueDate; // YYYY-MM-DD

    private double rentAmount;

    private double electricityUnits;

    private double electricityRate;

    private double electricityAmount;

    private double otherCharges = 0;

    private String otherChargesDescription;

    private double totalAmount;

    private double amountPaid = 0;

    private double balanceDue;

    private String status = "PENDING"; // PENDING, OVERDUE, PARTIAL, PAID

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public Bill() {
    }

    public Bill(String orgId, String invoiceNumber, String tenantId, String tenantName,
                String propertyId, String propertyName, String roomId, String roomNumber,
                String billingMonth, String dueDate, double rentAmount, double electricityUnits,
                double electricityRate, double electricityAmount, double otherCharges,
                String otherChargesDescription) {
        this.orgId = orgId;
        this.invoiceNumber = invoiceNumber;
        this.tenantId = tenantId;
        this.tenantName = tenantName;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.roomId = roomId;
        this.roomNumber = roomNumber;
        this.billingMonth = billingMonth;
        this.dueDate = dueDate;
        this.rentAmount = rentAmount;
        this.electricityUnits = electricityUnits;
        this.electricityRate = electricityRate;
        this.electricityAmount = electricityAmount;
        this.otherCharges = otherCharges;
        this.otherChargesDescription = otherChargesDescription;
        this.totalAmount = rentAmount + electricityAmount + otherCharges;
        this.amountPaid = 0;
        this.balanceDue = this.totalAmount;
        this.status = "PENDING";
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getOrgId() {
        return orgId;
    }

    public void setOrgId(String orgId) {
        this.orgId = orgId;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public String getTenantId() {
        return tenantId;
    }

    public void setTenantId(String tenantId) {
        this.tenantId = tenantId;
    }

    public String getTenantName() {
        return tenantName;
    }

    public void setTenantName(String tenantName) {
        this.tenantName = tenantName;
    }

    public String getPropertyId() {
        return propertyId;
    }

    public void setPropertyId(String propertyId) {
        this.propertyId = propertyId;
    }

    public String getPropertyName() {
        return propertyName;
    }

    public void setPropertyName(String propertyName) {
        this.propertyName = propertyName;
    }

    public String getRoomId() {
        return roomId;
    }

    public void setRoomId(String roomId) {
        this.roomId = roomId;
    }

    public String getRoomNumber() {
        return roomNumber;
    }

    public void setRoomNumber(String roomNumber) {
        this.roomNumber = roomNumber;
    }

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

    public double getRentAmount() {
        return rentAmount;
    }

    public void setRentAmount(double rentAmount) {
        this.rentAmount = rentAmount;
        recalculate();
    }

    public double getElectricityUnits() {
        return electricityUnits;
    }

    public void setElectricityUnits(double electricityUnits) {
        this.electricityUnits = electricityUnits;
        this.electricityAmount = this.electricityUnits * this.electricityRate;
        recalculate();
    }

    public double getElectricityRate() {
        return electricityRate;
    }

    public void setElectricityRate(double electricityRate) {
        this.electricityRate = electricityRate;
        this.electricityAmount = this.electricityUnits * this.electricityRate;
        recalculate();
    }

    public double getElectricityAmount() {
        return electricityAmount;
    }

    public void setElectricityAmount(double electricityAmount) {
        this.electricityAmount = electricityAmount;
        recalculate();
    }

    public double getOtherCharges() {
        return otherCharges;
    }

    public void setOtherCharges(double otherCharges) {
        this.otherCharges = otherCharges;
        recalculate();
    }

    public String getOtherChargesDescription() {
        return otherChargesDescription;
    }

    public void setOtherChargesDescription(String otherChargesDescription) {
        this.otherChargesDescription = otherChargesDescription;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(double totalAmount) {
        this.totalAmount = totalAmount;
        this.balanceDue = this.totalAmount - this.amountPaid;
    }

    public double getAmountPaid() {
        return amountPaid;
    }

    public void setAmountPaid(double amountPaid) {
        this.amountPaid = amountPaid;
        this.balanceDue = Math.max(0, this.totalAmount - this.amountPaid);
        if (this.balanceDue == 0 && this.totalAmount > 0) {
            this.status = "PAID";
        } else if (this.amountPaid > 0) {
            this.status = "PARTIAL";
        }
    }

    public double getBalanceDue() {
        return balanceDue;
    }

    public void setBalanceDue(double balanceDue) {
        this.balanceDue = balanceDue;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public void recalculate() {
        this.totalAmount = this.rentAmount + this.electricityAmount + this.otherCharges;
        this.balanceDue = Math.max(0, this.totalAmount - this.amountPaid);
        if (this.balanceDue == 0 && this.totalAmount > 0) {
            this.status = "PAID";
        } else if (this.amountPaid > 0) {
            this.status = "PARTIAL";
        }
    }
}
