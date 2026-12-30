package com.hodrealty.owner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public class MeterReadingDto {

    public static class Request {
        @NotBlank(message = "Room ID is required")
        private String roomId;

        @NotNull(message = "Current reading is required")
        @PositiveOrZero(message = "Current reading must be non-negative")
        private Double currentReading;

        private String readingDate; // Optional, defaults to today

        private Double ratePerUnit; // Optional, defaults to property tariff

        private boolean meterCorrection = false;

        public boolean isMeterCorrection() {
            return meterCorrection;
        }

        public void setMeterCorrection(boolean meterCorrection) {
            this.meterCorrection = meterCorrection;
        }

        public String getRoomId() {
            return roomId;
        }

        public void setRoomId(String roomId) {
            this.roomId = roomId;
        }

        public Double getCurrentReading() {
            return currentReading;
        }

        public void setCurrentReading(Double currentReading) {
            this.currentReading = currentReading;
        }

        public String getReadingDate() {
            return readingDate;
        }

        public void setReadingDate(String readingDate) {
            this.readingDate = readingDate;
        }

        public Double getRatePerUnit() {
            return ratePerUnit;
        }

        public void setRatePerUnit(Double ratePerUnit) {
            this.ratePerUnit = ratePerUnit;
        }
    }

    public static class ReplaceMeterRequest {
        @NotNull(message = "Final reading of existing meter is required")
        @PositiveOrZero(message = "Final reading must be non-negative")
        private Double finalReading;

        private String replacementDate;
        private String replacementReason;

        @NotBlank(message = "New meter number is required")
        private String newMeterNumber;

        @PositiveOrZero(message = "Initial reading must be non-negative")
        private Double initialReading = 0.0;

        private String installationDate;

        public Double getFinalReading() { return finalReading; }
        public void setFinalReading(Double finalReading) { this.finalReading = finalReading; }
        public String getReplacementDate() { return replacementDate; }
        public void setReplacementDate(String replacementDate) { this.replacementDate = replacementDate; }
        public String getReplacementReason() { return replacementReason; }
        public void setReplacementReason(String replacementReason) { this.replacementReason = replacementReason; }
        public String getNewMeterNumber() { return newMeterNumber; }
        public void setNewMeterNumber(String newMeterNumber) { this.newMeterNumber = newMeterNumber; }
        public Double getInitialReading() { return initialReading; }
        public void setInitialReading(Double initialReading) { this.initialReading = initialReading; }
        public String getInstallationDate() { return installationDate; }
        public void setInstallationDate(String installationDate) { this.installationDate = installationDate; }
    }

    public static class PreviousResponse {
        private String roomId;
        private String roomNumber;
        private String propertyId;
        private String propertyName;
        private String tenantId;
        private String tenantName;
        private double previousReading;
        private double ratePerUnit = 10.5;

        public PreviousResponse() {}

        public PreviousResponse(String roomId, String roomNumber, String propertyId, String propertyName,
                                String tenantId, String tenantName, double previousReading, double ratePerUnit) {
            this.roomId = roomId;
            this.roomNumber = roomNumber;
            this.propertyId = propertyId;
            this.propertyName = propertyName;
            this.tenantId = tenantId;
            this.tenantName = tenantName;
            this.previousReading = previousReading;
            this.ratePerUnit = ratePerUnit;
        }

        public String getRoomId() { return roomId; }
        public void setRoomId(String roomId) { this.roomId = roomId; }
        public String getRoomNumber() { return roomNumber; }
        public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
        public String getPropertyId() { return propertyId; }
        public void setPropertyId(String propertyId) { this.propertyId = propertyId; }
        public String getPropertyName() { return propertyName; }
        public void setPropertyName(String propertyName) { this.propertyName = propertyName; }
        public String getTenantId() { return tenantId; }
        public void setTenantId(String tenantId) { this.tenantId = tenantId; }
        public String getTenantName() { return tenantName; }
        public void setTenantName(String tenantName) { this.tenantName = tenantName; }
        public double getPreviousReading() { return previousReading; }
        public void setPreviousReading(double previousReading) { this.previousReading = previousReading; }
        public double getRatePerUnit() { return ratePerUnit; }
        public void setRatePerUnit(double ratePerUnit) { this.ratePerUnit = ratePerUnit; }
    }
}
