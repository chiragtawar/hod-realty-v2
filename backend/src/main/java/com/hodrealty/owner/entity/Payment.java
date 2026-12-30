package com.hodrealty.owner.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "payments")
@CompoundIndex(name = "org_receipt_idx", def = "{'orgId': 1, 'receiptNumber': 1}", unique = true)
public class Payment {

    @Id
    private String id;

    @Indexed
    private String orgId;

    @Indexed
    private String receiptNumber; // e.g. HOD-2610-0012

    @Indexed
    private String tenantId;

    private String tenantName;

    @Indexed
    private String propertyId;

    private String propertyName;

    @Indexed
    private String roomId;

    private String roomNumber;

    private String floor;

    private String billId; // primary linked bill if any

    private double amount;

    private String paymentMode = "UPI"; // UPI, CASH, BANK_TRANSFER, CHEQUE, OTHER

    private String referenceNumber; // UPI UTR, Cheque No, Bank Ref

    private String paymentDate; // YYYY-MM-DD

    private String notes;

    private String status = "RECORDED"; // RECORDED, REVERSED, VOIDED

    private String idempotencyKey;

    private String recordedBy; // user ID who entered payment

    private String recordedByName; // display name of staff/owner

    // Attachment proof metadata
    private String attachmentFilename;

    private String attachmentContentType;

    private String attachmentData; // base64 payload or storage ref

    // Detailed Allocation Breakdown
    private List<AllocationItem> allocations = new ArrayList<>();

    private double unallocatedCredit; // remaining advance/credit if amount > dues

    private double previousBalance; // outstanding balance before this payment

    private double remainingBalance; // outstanding balance after this payment

    // Persisted Collection Breakup & Electricity Reading Impact
    private double rentAmount;
    private double cleaningAmount;
    private double waterAmount;
    private double maintenanceAmount;
    private double electricityAmount;
    private double electricityUnitPrice;
    private double electricityUnits;
    private double previousElectricityReading;
    private double calculatedNewReading;
    private boolean physicalMeterConfirmed;

    // Receipt Branding & Electricity Paid-Through Snapshot
    private String propertyAddress;
    private String propertyThemeKey;
    private String propertyLogoData;
    private String ownerContact;
    private String rentalPeriod;
    private String meterNumber;
    private double previousPaidThroughReading;
    private double updatedPaidThroughReading;

    // Advance Rent Allocation Support
    private String allocationType = "REGULAR"; // REGULAR, ADVANCE_RENT, ELECTRICITY_ONLY
    private double advanceAmount;
    private boolean includeAdvanceMaintenance = true;
    private List<AdvanceMonthAllocation> advanceAllocations = new ArrayList<>();

    // Audited Reversal Tracking
    private boolean isReversed = false;

    private String reversalReason;

    private Instant reversedAt;

    private String reversedBy;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public Payment() {
    }

    public Payment(String orgId, String receiptNumber, String tenantId, String tenantName,
                   String propertyId, String propertyName, String roomId, String roomNumber,
                   String billId, double amount, String paymentMode, String referenceNumber,
                   String paymentDate, String notes) {
        this.orgId = orgId;
        this.receiptNumber = receiptNumber;
        this.tenantId = tenantId;
        this.tenantName = tenantName;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.roomId = roomId;
        this.roomNumber = roomNumber;
        this.billId = billId;
        this.amount = amount;
        this.paymentMode = paymentMode;
        this.referenceNumber = referenceNumber;
        this.paymentDate = paymentDate;
        this.notes = notes;
        this.status = "RECORDED";
    }

    public static class AllocationItem {
        private String chargeType; // RENT, ELECTRICITY, MAINTENANCE, PENALTY, CREDIT
        private String description;
        private String billId;
        private double billedAmount;
        private double allocatedAmount;
        private double remainingDue;

        public AllocationItem() {
        }

        public AllocationItem(String chargeType, String description, String billId, double billedAmount, double allocatedAmount, double remainingDue) {
            this.chargeType = chargeType;
            this.description = description;
            this.billId = billId;
            this.billedAmount = billedAmount;
            this.allocatedAmount = allocatedAmount;
            this.remainingDue = remainingDue;
        }

        public String getChargeType() {
            return chargeType;
        }

        public void setChargeType(String chargeType) {
            this.chargeType = chargeType;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public String getBillId() {
            return billId;
        }

        public void setBillId(String billId) {
            this.billId = billId;
        }

        public double getBilledAmount() {
            return billedAmount;
        }

        public void setBilledAmount(double billedAmount) {
            this.billedAmount = billedAmount;
        }

        public double getAllocatedAmount() {
            return allocatedAmount;
        }

        public void setAllocatedAmount(double allocatedAmount) {
            this.allocatedAmount = allocatedAmount;
        }

        public double getRemainingDue() {
            return remainingDue;
        }

        public void setRemainingDue(double remainingDue) {
            this.remainingDue = remainingDue;
        }
    }

    // Getters and Setters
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

    public String getReceiptNumber() {
        return receiptNumber;
    }

    public void setReceiptNumber(String receiptNumber) {
        this.receiptNumber = receiptNumber;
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

    public String getFloor() {
        return floor;
    }

    public void setFloor(String floor) {
        this.floor = floor;
    }

    public String getBillId() {
        return billId;
    }

    public void setBillId(String billId) {
        this.billId = billId;
    }

    public double getAmount() {
        return amount;
    }

    public void setAmount(double amount) {
        this.amount = amount;
    }

    public String getPaymentMode() {
        return paymentMode;
    }

    public void setPaymentMode(String paymentMode) {
        this.paymentMode = paymentMode;
    }

    public String getReferenceNumber() {
        return referenceNumber;
    }

    public void setReferenceNumber(String referenceNumber) {
        this.referenceNumber = referenceNumber;
    }

    public String getPaymentDate() {
        return paymentDate;
    }

    public void setPaymentDate(String paymentDate) {
        this.paymentDate = paymentDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public void setIdempotencyKey(String idempotencyKey) {
        this.idempotencyKey = idempotencyKey;
    }

    public String getRecordedBy() {
        return recordedBy;
    }

    public void setRecordedBy(String recordedBy) {
        this.recordedBy = recordedBy;
    }

    public String getRecordedByName() {
        return recordedByName;
    }

    public void setRecordedByName(String recordedByName) {
        this.recordedByName = recordedByName;
    }

    public String getAttachmentFilename() {
        return attachmentFilename;
    }

    public void setAttachmentFilename(String attachmentFilename) {
        this.attachmentFilename = attachmentFilename;
    }

    public String getAttachmentContentType() {
        return attachmentContentType;
    }

    public void setAttachmentContentType(String attachmentContentType) {
        this.attachmentContentType = attachmentContentType;
    }

    public String getAttachmentData() {
        return attachmentData;
    }

    public void setAttachmentData(String attachmentData) {
        this.attachmentData = attachmentData;
    }

    public List<AllocationItem> getAllocations() {
        return allocations;
    }

    public void setAllocations(List<AllocationItem> allocations) {
        this.allocations = allocations;
    }

    public double getUnallocatedCredit() {
        return unallocatedCredit;
    }

    public void setUnallocatedCredit(double unallocatedCredit) {
        this.unallocatedCredit = unallocatedCredit;
    }

    public double getPreviousBalance() {
        return previousBalance;
    }

    public void setPreviousBalance(double previousBalance) {
        this.previousBalance = previousBalance;
    }

    public double getRemainingBalance() {
        return remainingBalance;
    }

    public void setRemainingBalance(double remainingBalance) {
        this.remainingBalance = remainingBalance;
    }

    public double getRentAmount() { return rentAmount; }
    public void setRentAmount(double rentAmount) { this.rentAmount = rentAmount; }
    public double getCleaningAmount() { return cleaningAmount; }
    public void setCleaningAmount(double cleaningAmount) { this.cleaningAmount = cleaningAmount; }
    public double getWaterAmount() { return waterAmount; }
    public void setWaterAmount(double waterAmount) { this.waterAmount = waterAmount; }
    public double getMaintenanceAmount() { return maintenanceAmount; }
    public void setMaintenanceAmount(double maintenanceAmount) { this.maintenanceAmount = maintenanceAmount; }
    public double getElectricityAmount() { return electricityAmount; }
    public void setElectricityAmount(double electricityAmount) { this.electricityAmount = electricityAmount; }
    public double getElectricityUnitPrice() { return electricityUnitPrice; }
    public void setElectricityUnitPrice(double electricityUnitPrice) { this.electricityUnitPrice = electricityUnitPrice; }
    public double getElectricityUnits() { return electricityUnits; }
    public void setElectricityUnits(double electricityUnits) { this.electricityUnits = electricityUnits; }
    public double getPreviousElectricityReading() { return previousElectricityReading; }
    public void setPreviousElectricityReading(double previousElectricityReading) { this.previousElectricityReading = previousElectricityReading; }
    public double getCalculatedNewReading() { return calculatedNewReading; }
    public void setCalculatedNewReading(double calculatedNewReading) { this.calculatedNewReading = calculatedNewReading; }
    public boolean isPhysicalMeterConfirmed() { return physicalMeterConfirmed; }
    public void setPhysicalMeterConfirmed(boolean physicalMeterConfirmed) { this.physicalMeterConfirmed = physicalMeterConfirmed; }

    public String getPropertyAddress() { return propertyAddress; }
    public void setPropertyAddress(String propertyAddress) { this.propertyAddress = propertyAddress; }
    public String getPropertyThemeKey() { return propertyThemeKey; }
    public void setPropertyThemeKey(String propertyThemeKey) { this.propertyThemeKey = propertyThemeKey; }
    public String getPropertyLogoData() { return propertyLogoData; }
    public void setPropertyLogoData(String propertyLogoData) { this.propertyLogoData = propertyLogoData; }
    public String getOwnerContact() { return ownerContact; }
    public void setOwnerContact(String ownerContact) { this.ownerContact = ownerContact; }
    public String getRentalPeriod() { return rentalPeriod; }
    public void setRentalPeriod(String rentalPeriod) { this.rentalPeriod = rentalPeriod; }
    public String getMeterNumber() { return meterNumber; }
    public void setMeterNumber(String meterNumber) { this.meterNumber = meterNumber; }
    public double getPreviousPaidThroughReading() { return previousPaidThroughReading; }
    public void setPreviousPaidThroughReading(double previousPaidThroughReading) { this.previousPaidThroughReading = previousPaidThroughReading; }
    public double getUpdatedPaidThroughReading() { return updatedPaidThroughReading; }
    public void setUpdatedPaidThroughReading(double updatedPaidThroughReading) { this.updatedPaidThroughReading = updatedPaidThroughReading; }

    public boolean isReversed() {
        return isReversed;
    }

    public void setReversed(boolean reversed) {
        isReversed = reversed;
    }

    public String getReversalReason() {
        return reversalReason;
    }

    public void setReversalReason(String reversalReason) {
        this.reversalReason = reversalReason;
    }

    public Instant getReversedAt() {
        return reversedAt;
    }

    public void setReversedAt(Instant reversedAt) {
        this.reversedAt = reversedAt;
    }

    public String getReversedBy() {
        return reversedBy;
    }

    public void setReversedBy(String reversedBy) {
        this.reversedBy = reversedBy;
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

    public String getAllocationType() { return allocationType; }
    public void setAllocationType(String allocationType) { this.allocationType = allocationType; }
    public double getAdvanceAmount() { return advanceAmount; }
    public void setAdvanceAmount(double advanceAmount) { this.advanceAmount = advanceAmount; }
    public boolean isIncludeAdvanceMaintenance() { return includeAdvanceMaintenance; }
    public void setIncludeAdvanceMaintenance(boolean includeAdvanceMaintenance) { this.includeAdvanceMaintenance = includeAdvanceMaintenance; }
    public List<AdvanceMonthAllocation> getAdvanceAllocations() { return advanceAllocations; }
    public void setAdvanceAllocations(List<AdvanceMonthAllocation> advanceAllocations) { this.advanceAllocations = advanceAllocations; }

    public static class AdvanceMonthAllocation {
        private String month; // YYYY-MM
        private String monthLabel; // e.g. January 2027
        private double rentAmount;
        private double cleaningAmount;
        private double waterAmount;
        private double totalAmount;

        public AdvanceMonthAllocation() {}

        public AdvanceMonthAllocation(String month, String monthLabel, double rentAmount,
                                      double cleaningAmount, double waterAmount, double totalAmount) {
            this.month = month;
            this.monthLabel = monthLabel;
            this.rentAmount = rentAmount;
            this.cleaningAmount = cleaningAmount;
            this.waterAmount = waterAmount;
            this.totalAmount = totalAmount;
        }

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public String getMonthLabel() { return monthLabel; }
        public void setMonthLabel(String monthLabel) { this.monthLabel = monthLabel; }
        public double getRentAmount() { return rentAmount; }
        public void setRentAmount(double rentAmount) { this.rentAmount = rentAmount; }
        public double getCleaningAmount() { return cleaningAmount; }
        public void setCleaningAmount(double cleaningAmount) { this.cleaningAmount = cleaningAmount; }
        public double getWaterAmount() { return waterAmount; }
        public void setWaterAmount(double waterAmount) { this.waterAmount = waterAmount; }
        public double getTotalAmount() { return totalAmount; }
        public void setTotalAmount(double totalAmount) { this.totalAmount = totalAmount; }
    }
}
