package com.hodrealty.owner.dto;

import com.hodrealty.owner.entity.Payment;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.util.ArrayList;
import java.util.List;

public class PaymentDto {

    public static class RecordRequest {
        private String propertyId;
        private String floor;
        private String roomId;

        @NotBlank(message = "Tenant ID is required")
        private String tenantId;

        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be strictly positive")
        private Double amount;

        private String paymentMode = "UPI"; // UPI, CASH, BANK_TRANSFER, CHEQUE, OTHER

        private String referenceNumber; // UTR / Cheque / Ref

        private String paymentDate; // YYYY-MM-DD

        private String notes;

        private String billId; // optional

        private String idempotencyKey;

        // Attachment proof
        private String attachmentFilename;
        private String attachmentContentType;
        private String attachmentData; // base64
        private boolean confirmPhysicalMeterReading = false;
        private String allocationType = "REGULAR"; // REGULAR, ADVANCE_RENT, ELECTRICITY_ONLY
        private List<String> advanceMonths = new ArrayList<>();
        private boolean includeAdvanceMaintenance = true;
        private boolean allocateExcessToElectricity = false;

        public String getAllocationType() { return allocationType; }
        public void setAllocationType(String allocationType) { this.allocationType = allocationType; }
        public List<String> getAdvanceMonths() { return advanceMonths; }
        public void setAdvanceMonths(List<String> advanceMonths) { this.advanceMonths = advanceMonths; }
        public boolean isIncludeAdvanceMaintenance() { return includeAdvanceMaintenance; }
        public void setIncludeAdvanceMaintenance(boolean includeAdvanceMaintenance) { this.includeAdvanceMaintenance = includeAdvanceMaintenance; }
        public boolean isAllocateExcessToElectricity() { return allocateExcessToElectricity; }
        public void setAllocateExcessToElectricity(boolean allocateExcessToElectricity) { this.allocateExcessToElectricity = allocateExcessToElectricity; }

        public boolean isConfirmPhysicalMeterReading() { return confirmPhysicalMeterReading; }
        public void setConfirmPhysicalMeterReading(boolean confirmPhysicalMeterReading) { this.confirmPhysicalMeterReading = confirmPhysicalMeterReading; }

        public String getPropertyId() {
            return propertyId;
        }

        public void setPropertyId(String propertyId) {
            this.propertyId = propertyId;
        }

        public String getFloor() {
            return floor;
        }

        public void setFloor(String floor) {
            this.floor = floor;
        }

        public String getRoomId() {
            return roomId;
        }

        public void setRoomId(String roomId) {
            this.roomId = roomId;
        }

        public String getTenantId() {
            return tenantId;
        }

        public void setTenantId(String tenantId) {
            this.tenantId = tenantId;
        }

        public Double getAmount() {
            return amount;
        }

        public void setAmount(Double amount) {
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

        public String getBillId() {
            return billId;
        }

        public void setBillId(String billId) {
            this.billId = billId;
        }

        public String getIdempotencyKey() {
            return idempotencyKey;
        }

        public void setIdempotencyKey(String idempotencyKey) {
            this.idempotencyKey = idempotencyKey;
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
    }

    public static class AllocationPreviewRequest {
        private String roomId;
        private String tenantId;

        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be strictly positive")
        private Double amount;

        private String allocationType = "REGULAR";
        private List<String> advanceMonths = new ArrayList<>();
        private boolean includeAdvanceMaintenance = true;
        private boolean allocateExcessToElectricity = false;

        public String getAllocationType() { return allocationType; }
        public void setAllocationType(String allocationType) { this.allocationType = allocationType; }
        public List<String> getAdvanceMonths() { return advanceMonths; }
        public void setAdvanceMonths(List<String> advanceMonths) { this.advanceMonths = advanceMonths; }
        public boolean isIncludeAdvanceMaintenance() { return includeAdvanceMaintenance; }
        public void setIncludeAdvanceMaintenance(boolean includeAdvanceMaintenance) { this.includeAdvanceMaintenance = includeAdvanceMaintenance; }
        public boolean isAllocateExcessToElectricity() { return allocateExcessToElectricity; }
        public void setAllocateExcessToElectricity(boolean allocateExcessToElectricity) { this.allocateExcessToElectricity = allocateExcessToElectricity; }

        public String getRoomId() {
            return roomId;
        }

        public void setRoomId(String roomId) {
            this.roomId = roomId;
        }

        public String getTenantId() {
            return tenantId;
        }

        public void setTenantId(String tenantId) {
            this.tenantId = tenantId;
        }

        public Double getAmount() {
            return amount;
        }

        public void setAmount(Double amount) {
            this.amount = amount;
        }
    }

    public static class AllocationPreviewResponse {
        private String tenantId;
        private String tenantName;
        private String propertyName;
        private String roomNumber;
        private double previousBalance;
        private double amountReceived;
        private List<Payment.AllocationItem> allocations = new ArrayList<>();
        private double unallocatedCredit;
        private double remainingBalance;

        private double rentAmount;
        private double cleaningAmount;
        private double waterAmount;
        private double maintenanceAmount;
        private double electricityAmount;
        private double electricityUnitPrice;
        private double electricityUnits;
        private double previousReading;
        private double calculatedNewReading;
        private String allocationType;
        private double advanceAmount;
        private double remainingUnallocatedAmount;
        private List<Payment.AdvanceMonthAllocation> advanceBreakup = new ArrayList<>();

        public String getAllocationType() { return allocationType; }
        public void setAllocationType(String allocationType) { this.allocationType = allocationType; }
        public double getAdvanceAmount() { return advanceAmount; }
        public void setAdvanceAmount(double advanceAmount) { this.advanceAmount = advanceAmount; }
        public double getRemainingUnallocatedAmount() { return remainingUnallocatedAmount; }
        public void setRemainingUnallocatedAmount(double remainingUnallocatedAmount) { this.remainingUnallocatedAmount = remainingUnallocatedAmount; }
        public List<Payment.AdvanceMonthAllocation> getAdvanceBreakup() { return advanceBreakup; }
        public void setAdvanceBreakup(List<Payment.AdvanceMonthAllocation> advanceBreakup) { this.advanceBreakup = advanceBreakup; }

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
        public double getPreviousReading() { return previousReading; }
        public void setPreviousReading(double previousReading) { this.previousReading = previousReading; }
        public double getCalculatedNewReading() { return calculatedNewReading; }
        public void setCalculatedNewReading(double calculatedNewReading) { this.calculatedNewReading = calculatedNewReading; }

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

        public String getPropertyName() {
            return propertyName;
        }

        public void setPropertyName(String propertyName) {
            this.propertyName = propertyName;
        }

        public String getRoomNumber() {
            return roomNumber;
        }

        public void setRoomNumber(String roomNumber) {
            this.roomNumber = roomNumber;
        }

        public double getPreviousBalance() {
            return previousBalance;
        }

        public void setPreviousBalance(double previousBalance) {
            this.previousBalance = previousBalance;
        }

        public double getAmountReceived() {
            return amountReceived;
        }

        public void setAmountReceived(double amountReceived) {
            this.amountReceived = amountReceived;
        }

        public List<Payment.AllocationItem> getAllocations() {
            return allocations;
        }

        public void setAllocations(List<Payment.AllocationItem> allocations) {
            this.allocations = allocations;
        }

        public double getUnallocatedCredit() {
            return unallocatedCredit;
        }

        public void setUnallocatedCredit(double unallocatedCredit) {
            this.unallocatedCredit = unallocatedCredit;
        }

        public double getRemainingBalance() {
            return remainingBalance;
        }

        public void setRemainingBalance(double remainingBalance) {
            this.remainingBalance = remainingBalance;
        }
    }

    public static class ReversalRequest {
        @NotBlank(message = "Reversal reason is required")
        private String reason;

        public String getReason() {
            return reason;
        }

        public void setReason(String reason) {
            this.reason = reason;
        }
    }

    public static class RoomCollectionContextResponse {
        private String roomId;
        private String roomNumber;
        private String floor;
        private String propertyId;
        private String propertyName;
        private String tenantId;
        private String tenantName;
        private double applicableMonthlyRent;
        private double cleaningCharges;
        private double waterCharges;
        private double electricityUnitPrice;
        private double currentElectricityReading;
        private double paidThroughReading;
        private String activeMeterNumber;
        private double previousOutstanding;
        private double totalMaturedOutstanding;
        private int rentDueDay;

        public int getRentDueDay() { return rentDueDay; }
        public void setRentDueDay(int rentDueDay) { this.rentDueDay = rentDueDay; }

        public String getRoomId() { return roomId; }
        public void setRoomId(String roomId) { this.roomId = roomId; }
        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
        public String getFloor() { return floor; }
        public void setFloor(String floor) { this.floor = floor; }
        public String getPropertyId() { return propertyId; }
        public void setPropertyId(String propertyId) { this.propertyId = propertyId; }
        public String getPropertyName() { return propertyName; }
        public void setPropertyName(String propertyName) { this.propertyName = propertyName; }
        public String getTenantId() { return tenantId; }
        public void setTenantId(String tenantId) { this.tenantId = tenantId; }
        public String getTenantName() { return tenantName; }
        public void setTenantName(String tenantName) { this.tenantName = tenantName; }
        public double getApplicableMonthlyRent() { return applicableMonthlyRent; }
        public void setApplicableMonthlyRent(double applicableMonthlyRent) { this.applicableMonthlyRent = applicableMonthlyRent; }
        public double getCleaningCharges() { return cleaningCharges; }
        public void setCleaningCharges(double cleaningCharges) { this.cleaningCharges = cleaningCharges; }
        public double getWaterCharges() { return waterCharges; }
        public void setWaterCharges(double waterCharges) { this.waterCharges = waterCharges; }
        public double getElectricityUnitPrice() { return electricityUnitPrice; }
        public void setElectricityUnitPrice(double electricityUnitPrice) { this.electricityUnitPrice = electricityUnitPrice; }
        public double getCurrentElectricityReading() { return currentElectricityReading; }
        public void setCurrentElectricityReading(double currentElectricityReading) { this.currentElectricityReading = currentElectricityReading; }
        public double getPaidThroughReading() { return paidThroughReading; }
        public void setPaidThroughReading(double paidThroughReading) { this.paidThroughReading = paidThroughReading; }
        public String getActiveMeterNumber() { return activeMeterNumber; }
        public void setActiveMeterNumber(String activeMeterNumber) { this.activeMeterNumber = activeMeterNumber; }
        public double getPreviousOutstanding() { return previousOutstanding; }
        public void setPreviousOutstanding(double previousOutstanding) { this.previousOutstanding = previousOutstanding; }
        public double getTotalMaturedOutstanding() { return totalMaturedOutstanding; }
        public void setTotalMaturedOutstanding(double totalMaturedOutstanding) { this.totalMaturedOutstanding = totalMaturedOutstanding; }
    }
}
