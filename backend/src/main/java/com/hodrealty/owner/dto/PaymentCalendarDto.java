package com.hodrealty.owner.dto;

import java.util.ArrayList;
import java.util.List;

public class PaymentCalendarDto {

    public static class CalendarResponse {
        private String scope; // ROOM or TENANT
        private String targetId;
        private int year;
        private String propertyId;
        private String propertyName;
        private String floor;
        private String roomId;
        private String roomNumber;
        private String tenantId;
        private String tenantName;
        private double monthlyRent;
        private double monthlyMaintenance;
        private double cleaningCharges;
        private double waterCharges;
        private int dueDay;
        private double totalRentAndCharges;
        private double totalPaid;
        private double totalMaturedOutstanding;
        private double futureAdvancePaid;
        private List<MonthEntry> months = new ArrayList<>();

        public String getScope() { return scope; }
        public void setScope(String scope) { this.scope = scope; }
        public String getTargetId() { return targetId; }
        public void setTargetId(String targetId) { this.targetId = targetId; }
        public int getYear() { return year; }
        public void setYear(int year) { this.year = year; }
        public String getPropertyId() { return propertyId; }
        public void setPropertyId(String propertyId) { this.propertyId = propertyId; }
        public String getPropertyName() { return propertyName; }
        public void setPropertyName(String propertyName) { this.propertyName = propertyName; }
        public String getFloor() { return floor; }
        public void setFloor(String floor) { this.floor = floor; }
        public String getRoomId() { return roomId; }
        public void setRoomId(String roomId) { this.roomId = roomId; }
        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
        public String getTenantId() { return tenantId; }
        public void setTenantId(String tenantId) { this.tenantId = tenantId; }
        public String getTenantName() { return tenantName; }
        public void setTenantName(String tenantName) { this.tenantName = tenantName; }
        public double getMonthlyRent() { return monthlyRent; }
        public void setMonthlyRent(double monthlyRent) { this.monthlyRent = monthlyRent; }
        public double getMonthlyMaintenance() { return monthlyMaintenance; }
        public void setMonthlyMaintenance(double monthlyMaintenance) { this.monthlyMaintenance = monthlyMaintenance; }
        public double getCleaningCharges() { return cleaningCharges; }
        public void setCleaningCharges(double cleaningCharges) { this.cleaningCharges = cleaningCharges; }
        public double getWaterCharges() { return waterCharges; }
        public void setWaterCharges(double waterCharges) { this.waterCharges = waterCharges; }
        public int getDueDay() { return dueDay; }
        public void setDueDay(int dueDay) { this.dueDay = dueDay; }
        public double getTotalRentAndCharges() { return totalRentAndCharges; }
        public void setTotalRentAndCharges(double totalRentAndCharges) { this.totalRentAndCharges = totalRentAndCharges; }
        public double getTotalPaid() { return totalPaid; }
        public void setTotalPaid(double totalPaid) { this.totalPaid = totalPaid; }
        public double getTotalMaturedOutstanding() { return totalMaturedOutstanding; }
        public void setTotalMaturedOutstanding(double totalMaturedOutstanding) { this.totalMaturedOutstanding = totalMaturedOutstanding; }
        public double getFutureAdvancePaid() { return futureAdvancePaid; }
        public void setFutureAdvancePaid(double futureAdvancePaid) { this.futureAdvancePaid = futureAdvancePaid; }
        public List<MonthEntry> getMonths() { return months; }
        public void setMonths(List<MonthEntry> months) { this.months = months; }
    }

    public static class MonthEntry {
        private int monthNumber;
        private String monthKey; // YYYY-MM
        private String monthLabel; // January 2026
        private String shortLabel; // Jan
        private String status; // PAID, OUTSTANDING, PARTIALLY_PAID, ADVANCE_PAID, UPCOMING, VACANT
        private boolean partialAdvance;
        private double baseRent;
        private double cleaningCharges;
        private double waterCharges;
        private double electricityCharges;
        private double otherCharges;
        private double totalPayable;
        private double paidAmount;
        private double advanceAdjusted;
        private double outstandingAmount;
        private String dueDate;
        private List<String> paymentDates = new ArrayList<>();
        private List<TransactionItem> transactions = new ArrayList<>();
        private List<OccupancyBreakup> occupancies = new ArrayList<>();

        public int getMonthNumber() { return monthNumber; }
        public void setMonthNumber(int monthNumber) { this.monthNumber = monthNumber; }
        public String getMonthKey() { return monthKey; }
        public void setMonthKey(String monthKey) { this.monthKey = monthKey; }
        public String getMonthLabel() { return monthLabel; }
        public void setMonthLabel(String monthLabel) { this.monthLabel = monthLabel; }
        public String getShortLabel() { return shortLabel; }
        public void setShortLabel(String shortLabel) { this.shortLabel = shortLabel; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public boolean isPartialAdvance() { return partialAdvance; }
        public void setPartialAdvance(boolean partialAdvance) { this.partialAdvance = partialAdvance; }
        public double getBaseRent() { return baseRent; }
        public void setBaseRent(double baseRent) { this.baseRent = baseRent; }
        public double getCleaningCharges() { return cleaningCharges; }
        public void setCleaningCharges(double cleaningCharges) { this.cleaningCharges = cleaningCharges; }
        public double getWaterCharges() { return waterCharges; }
        public void setWaterCharges(double waterCharges) { this.waterCharges = waterCharges; }
        public double getElectricityCharges() { return electricityCharges; }
        public void setElectricityCharges(double electricityCharges) { this.electricityCharges = electricityCharges; }
        public double getOtherCharges() { return otherCharges; }
        public void setOtherCharges(double otherCharges) { this.otherCharges = otherCharges; }
        public double getTotalPayable() { return totalPayable; }
        public void setTotalPayable(double totalPayable) { this.totalPayable = totalPayable; }
        public double getPaidAmount() { return paidAmount; }
        public void setPaidAmount(double paidAmount) { this.paidAmount = paidAmount; }
        public double getAdvanceAdjusted() { return advanceAdjusted; }
        public void setAdvanceAdjusted(double advanceAdjusted) { this.advanceAdjusted = advanceAdjusted; }
        public double getOutstandingAmount() { return outstandingAmount; }
        public void setOutstandingAmount(double outstandingAmount) { this.outstandingAmount = outstandingAmount; }
        public String getDueDate() { return dueDate; }
        public void setDueDate(String dueDate) { this.dueDate = dueDate; }
        public List<String> getPaymentDates() { return paymentDates; }
        public void setPaymentDates(List<String> paymentDates) { this.paymentDates = paymentDates; }
        public List<TransactionItem> getTransactions() { return transactions; }
        public void setTransactions(List<TransactionItem> transactions) { this.transactions = transactions; }
        public List<OccupancyBreakup> getOccupancies() { return occupancies; }
        public void setOccupancies(List<OccupancyBreakup> occupancies) { this.occupancies = occupancies; }
    }

    public static class TransactionItem {
        private String paymentId;
        private String receiptNumber;
        private String paymentDate;
        private double amount;
        private String paymentMode;
        private String allocationType;
        private String tenantName;
        private String roomNumber;

        public String getPaymentId() { return paymentId; }
        public void setPaymentId(String paymentId) { this.paymentId = paymentId; }
        public String getReceiptNumber() { return receiptNumber; }
        public void setReceiptNumber(String receiptNumber) { this.receiptNumber = receiptNumber; }
        public String getPaymentDate() { return paymentDate; }
        public void setPaymentDate(String paymentDate) { this.paymentDate = paymentDate; }
        public double getAmount() { return amount; }
        public void setAmount(double amount) { this.amount = amount; }
        public String getPaymentMode() { return paymentMode; }
        public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }
        public String getAllocationType() { return allocationType; }
        public void setAllocationType(String allocationType) { this.allocationType = allocationType; }
        public String getTenantName() { return tenantName; }
        public void setTenantName(String tenantName) { this.tenantName = tenantName; }
        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    }

    public static class OccupancyBreakup {
        private String tenantId;
        private String tenantName;
        private String roomNumber;
        private String moveInDate;
        private String moveOutDate;
        private double rentAmount;
        private double paidAmount;
        private String status;

        public String getTenantId() { return tenantId; }
        public void setTenantId(String tenantId) { this.tenantId = tenantId; }
        public String getTenantName() { return tenantName; }
        public void setTenantName(String tenantName) { this.tenantName = tenantName; }
        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
        public String getMoveInDate() { return moveInDate; }
        public void setMoveInDate(String moveInDate) { this.moveInDate = moveInDate; }
        public String getMoveOutDate() { return moveOutDate; }
        public void setMoveOutDate(String moveOutDate) { this.moveOutDate = moveOutDate; }
        public double getRentAmount() { return rentAmount; }
        public void setRentAmount(double rentAmount) { this.rentAmount = rentAmount; }
        public double getPaidAmount() { return paidAmount; }
        public void setPaidAmount(double paidAmount) { this.paidAmount = paidAmount; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
