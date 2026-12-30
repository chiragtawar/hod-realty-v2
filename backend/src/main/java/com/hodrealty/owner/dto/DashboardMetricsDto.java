package com.hodrealty.owner.dto;

import java.util.ArrayList;
import java.util.List;

public class DashboardMetricsDto {

    private String month;
    private String mode = "MONTHLY";
    private String periodLabel;

    // Period-responsive financial metrics
    private double totalCollection;
    private double totalOutstanding;
    private double rentCollection;
    private double electricityCollection;
    private double maintenanceCollection;
    private double totalExpenses;
    private double netIncome;

    // Legacy compatibility fields
    private double collectedThisMonth;
    private double outstandingDues;
    private long pendingBillsCount;

    // Current status metrics
    private long totalProperties;
    private long totalRooms;
    private long occupiedRooms;
    private long vacantRooms;
    private long activeTenants;
    private double occupancyPercentage;

    private List<TenantDueItem> topOutstandingDues = new ArrayList<>();
    private List<MonthlyTrendItem> billedVsCollected = new ArrayList<>();
    private List<CollectionVsOutstandingPoint> collectionVsOutstanding = new ArrayList<>();

    public static class TenantDueItem {
        private String tenantId;
        private String tenantName;
        private String phone;
        private String roomNumber;
        private String propertyName;
        private double amount;
        private String status;

        public TenantDueItem() {}
        public TenantDueItem(String tenantId, String tenantName, String phone, String roomNumber, String propertyName, double amount, String status) {
            this.tenantId = tenantId;
            this.tenantName = tenantName;
            this.phone = phone;
            this.roomNumber = roomNumber;
            this.propertyName = propertyName;
            this.amount = amount;
            this.status = status;
        }

        public String getTenantId() { return tenantId; }
        public void setTenantId(String tenantId) { this.tenantId = tenantId; }
        public String getTenantName() { return tenantName; }
        public void setTenantName(String tenantName) { this.tenantName = tenantName; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
        public String getPropertyName() { return propertyName; }
        public void setPropertyName(String propertyName) { this.propertyName = propertyName; }
        public double getAmount() { return amount; }
        public void setAmount(double amount) { this.amount = amount; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public static class MonthlyTrendItem {
        private String month;
        private double billed;
        private double collected;

        public MonthlyTrendItem() {}
        public MonthlyTrendItem(String month, double billed, double collected) {
            this.month = month;
            this.billed = billed;
            this.collected = collected;
        }

        public String getMonth() { return month; }
        public void setMonth(String month) { this.month = month; }
        public double getBilled() { return billed; }
        public void setBilled(double billed) { this.billed = billed; }
        public double getCollected() { return collected; }
        public void setCollected(double collected) { this.collected = collected; }
    }

    public static class CollectionVsOutstandingPoint {
        private String label;
        private double collected;
        private double outstanding;

        public CollectionVsOutstandingPoint() {}
        public CollectionVsOutstandingPoint(String label, double collected, double outstanding) {
            this.label = label;
            this.collected = collected;
            this.outstanding = outstanding;
        }

        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public double getCollected() { return collected; }
        public void setCollected(double collected) { this.collected = collected; }
        public double getOutstanding() { return outstanding; }
        public void setOutstanding(double outstanding) { this.outstanding = outstanding; }
    }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }
    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }
    public String getPeriodLabel() { return periodLabel; }
    public void setPeriodLabel(String periodLabel) { this.periodLabel = periodLabel; }
    public double getTotalCollection() { return totalCollection; }
    public void setTotalCollection(double totalCollection) { this.totalCollection = totalCollection; }
    public double getTotalOutstanding() { return totalOutstanding; }
    public void setTotalOutstanding(double totalOutstanding) { this.totalOutstanding = totalOutstanding; }
    public double getRentCollection() { return rentCollection; }
    public void setRentCollection(double rentCollection) { this.rentCollection = rentCollection; }
    public double getElectricityCollection() { return electricityCollection; }
    public void setElectricityCollection(double electricityCollection) { this.electricityCollection = electricityCollection; }
    public double getMaintenanceCollection() { return maintenanceCollection; }
    public void setMaintenanceCollection(double maintenanceCollection) { this.maintenanceCollection = maintenanceCollection; }
    public double getTotalExpenses() { return totalExpenses; }
    public void setTotalExpenses(double totalExpenses) { this.totalExpenses = totalExpenses; }
    public double getNetIncome() { return netIncome; }
    public void setNetIncome(double netIncome) { this.netIncome = netIncome; }
    public double getCollectedThisMonth() { return collectedThisMonth; }
    public void setCollectedThisMonth(double collectedThisMonth) { this.collectedThisMonth = collectedThisMonth; }
    public double getOutstandingDues() { return outstandingDues; }
    public void setOutstandingDues(double outstandingDues) { this.outstandingDues = outstandingDues; }
    public long getPendingBillsCount() { return pendingBillsCount; }
    public void setPendingBillsCount(long pendingBillsCount) { this.pendingBillsCount = pendingBillsCount; }
    public long getTotalProperties() { return totalProperties; }
    public void setTotalProperties(long totalProperties) { this.totalProperties = totalProperties; }
    public long getTotalRooms() { return totalRooms; }
    public void setTotalRooms(long totalRooms) { this.totalRooms = totalRooms; }
    public long getOccupiedRooms() { return occupiedRooms; }
    public void setOccupiedRooms(long occupiedRooms) { this.occupiedRooms = occupiedRooms; }
    public long getVacantRooms() { return vacantRooms; }
    public void setVacantRooms(long vacantRooms) { this.vacantRooms = vacantRooms; }
    public long getActiveTenants() { return activeTenants; }
    public void setActiveTenants(long activeTenants) { this.activeTenants = activeTenants; }
    public double getOccupancyPercentage() { return occupancyPercentage; }
    public void setOccupancyPercentage(double occupancyPercentage) { this.occupancyPercentage = occupancyPercentage; }
    public List<TenantDueItem> getTopOutstandingDues() { return topOutstandingDues; }
    public void setTopOutstandingDues(List<TenantDueItem> topOutstandingDues) { this.topOutstandingDues = topOutstandingDues; }
    public List<MonthlyTrendItem> getBilledVsCollected() { return billedVsCollected; }
    public void setBilledVsCollected(List<MonthlyTrendItem> billedVsCollected) { this.billedVsCollected = billedVsCollected; }
    public List<CollectionVsOutstandingPoint> getCollectionVsOutstanding() { return collectionVsOutstanding; }
    public void setCollectionVsOutstanding(List<CollectionVsOutstandingPoint> collectionVsOutstanding) { this.collectionVsOutstanding = collectionVsOutstanding; }
}
