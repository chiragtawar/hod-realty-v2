package com.hodrealty.tenant.dto;

import java.util.List;

public class TenantPortalDto {

    public static class SummaryResponse {
        private String tenantName;
        private String propertyName;
        private String propertyAddress;
        private String roomNumber;
        private double monthlyRent;
        private double totalDue;
        private String electricityMode = "Postpaid";
        private double securityDeposit;
        private String moveInDate;
        private String landlordName = "Vikram Malhotra";
        private String landlordPhone = "+91 98111 22233";
        private String landlordUpi = "hodrealty@icici";

        private String floor;
        private String propertyThemeKey = "classic";
        private String propertyLogoData;
        private String appearanceMode = "LIGHT";
        private String dueDate;
        private double currentMeterReading;
        private double paidThroughReading;
        private double electricityUnitPrice = 10.5;
        private double latestElectricityAmount;
        private double pendingElectricityAmount;
        private String activeMeterNumber;

        public String getFloor() { return floor; }
        public void setFloor(String floor) { this.floor = floor; }
        public String getPropertyThemeKey() { return propertyThemeKey; }
        public void setPropertyThemeKey(String propertyThemeKey) { this.propertyThemeKey = propertyThemeKey; }
        public String getPropertyLogoData() { return propertyLogoData; }
        public void setPropertyLogoData(String propertyLogoData) { this.propertyLogoData = propertyLogoData; }
        public String getAppearanceMode() { return appearanceMode; }
        public void setAppearanceMode(String appearanceMode) { this.appearanceMode = appearanceMode; }
        public String getDueDate() { return dueDate; }
        public void setDueDate(String dueDate) { this.dueDate = dueDate; }
        public double getCurrentMeterReading() { return currentMeterReading; }
        public void setCurrentMeterReading(double currentMeterReading) { this.currentMeterReading = currentMeterReading; }
        public double getPaidThroughReading() { return paidThroughReading; }
        public void setPaidThroughReading(double paidThroughReading) { this.paidThroughReading = paidThroughReading; }
        public double getElectricityUnitPrice() { return electricityUnitPrice; }
        public void setElectricityUnitPrice(double electricityUnitPrice) { this.electricityUnitPrice = electricityUnitPrice; }
        public double getLatestElectricityAmount() { return latestElectricityAmount; }
        public void setLatestElectricityAmount(double latestElectricityAmount) { this.latestElectricityAmount = latestElectricityAmount; }
        public double getPendingElectricityAmount() { return pendingElectricityAmount; }
        public void setPendingElectricityAmount(double pendingElectricityAmount) { this.pendingElectricityAmount = pendingElectricityAmount; }
        public String getActiveMeterNumber() { return activeMeterNumber; }
        public void setActiveMeterNumber(String activeMeterNumber) { this.activeMeterNumber = activeMeterNumber; }

        public String getTenantName() { return tenantName; }
        public void setTenantName(String tenantName) { this.tenantName = tenantName; }
        public String getPropertyName() { return propertyName; }
        public void setPropertyName(String propertyName) { this.propertyName = propertyName; }
        public String getPropertyAddress() { return propertyAddress; }
        public void setPropertyAddress(String propertyAddress) { this.propertyAddress = propertyAddress; }
        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
        public double getMonthlyRent() { return monthlyRent; }
        public void setMonthlyRent(double monthlyRent) { this.monthlyRent = monthlyRent; }
        public double getTotalDue() { return totalDue; }
        public void setTotalDue(double totalDue) { this.totalDue = totalDue; }
        public String getElectricityMode() { return electricityMode; }
        public void setElectricityMode(String electricityMode) { this.electricityMode = electricityMode; }
        public double getSecurityDeposit() { return securityDeposit; }
        public void setSecurityDeposit(double securityDeposit) { this.securityDeposit = securityDeposit; }
        public String getMoveInDate() { return moveInDate; }
        public void setMoveInDate(String moveInDate) { this.moveInDate = moveInDate; }
        public String getLandlordName() { return landlordName; }
        public void setLandlordName(String landlordName) { this.landlordName = landlordName; }
        public String getLandlordPhone() { return landlordPhone; }
        public void setLandlordPhone(String landlordPhone) { this.landlordPhone = landlordPhone; }
        public String getLandlordUpi() { return landlordUpi; }
        public void setLandlordUpi(String landlordUpi) { this.landlordUpi = landlordUpi; }
    }

    public static class DuesBreakdown {
        private String billingMonth;
        private String status;
        private String dueDate;
        private double totalDue;
        private List<LineItem> lineItems;

        public static class LineItem {
            private String description;
            private double amount;

            public LineItem() {}
            public LineItem(String description, double amount) {
                this.description = description;
                this.amount = amount;
            }
            public String getDescription() { return description; }
            public void setDescription(String description) { this.description = description; }
            public double getAmount() { return amount; }
            public void setAmount(double amount) { this.amount = amount; }
        }

        public String getBillingMonth() { return billingMonth; }
        public void setBillingMonth(String billingMonth) { this.billingMonth = billingMonth; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getDueDate() { return dueDate; }
        public void setDueDate(String dueDate) { this.dueDate = dueDate; }
        public double getTotalDue() { return totalDue; }
        public void setTotalDue(double totalDue) { this.totalDue = totalDue; }
        public List<LineItem> getLineItems() { return lineItems; }
        public void setLineItems(List<LineItem> lineItems) { this.lineItems = lineItems; }
    }

    public static class NotificationItem {
        private String id;
        private String title;
        private String message;
        private String date;
        private String type; // BILL, RECEIPT, MAINTENANCE, NOTICE

        public NotificationItem() {}
        public NotificationItem(String id, String title, String message, String date, String type) {
            this.id = id;
            this.title = title;
            this.message = message;
            this.date = date;
            this.type = type;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
    }
}
