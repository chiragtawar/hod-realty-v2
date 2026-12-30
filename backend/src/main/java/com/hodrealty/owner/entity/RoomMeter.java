package com.hodrealty.owner.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "room_meters")
@CompoundIndex(name = "org_room_status_idx", def = "{'orgId': 1, 'roomId': 1, 'status': 1}")
public class RoomMeter {

    @Id
    private String id;

    @Indexed
    private String orgId;

    @Indexed
    private String propertyId;

    @Indexed
    private String roomId;

    private String meterNumber;

    private double initialReading = 0;

    private double currentReading = 0;

    private double paidThroughReading = 0;

    private Double finalReading;

    private String installationDate; // YYYY-MM-DD

    private String replacementDate; // YYYY-MM-DD

    private String replacementReason;

    private double unpaidElectricityAmount = 0;

    private String status = "ACTIVE"; // ACTIVE, REPLACED

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public RoomMeter() {
    }

    public RoomMeter(String orgId, String propertyId, String roomId, String meterNumber,
                     double initialReading, String installationDate) {
        this.orgId = orgId;
        this.propertyId = propertyId;
        this.roomId = roomId;
        this.meterNumber = meterNumber;
        this.initialReading = initialReading;
        this.currentReading = initialReading;
        this.paidThroughReading = initialReading;
        this.installationDate = installationDate;
        this.status = "ACTIVE";
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOrgId() { return orgId; }
    public void setOrgId(String orgId) { this.orgId = orgId; }
    public String getPropertyId() { return propertyId; }
    public void setPropertyId(String propertyId) { this.propertyId = propertyId; }
    public String getRoomId() { return roomId; }
    public void setRoomId(String roomId) { this.roomId = roomId; }
    public String getMeterNumber() { return meterNumber; }
    public void setMeterNumber(String meterNumber) { this.meterNumber = meterNumber; }
    public double getInitialReading() { return initialReading; }
    public void setInitialReading(double initialReading) { this.initialReading = initialReading; }
    public double getCurrentReading() { return currentReading; }
    public void setCurrentReading(double currentReading) { this.currentReading = currentReading; }
    public double getPaidThroughReading() { return paidThroughReading; }
    public void setPaidThroughReading(double paidThroughReading) { this.paidThroughReading = paidThroughReading; }
    public Double getFinalReading() { return finalReading; }
    public void setFinalReading(Double finalReading) { this.finalReading = finalReading; }
    public String getInstallationDate() { return installationDate; }
    public void setInstallationDate(String installationDate) { this.installationDate = installationDate; }
    public String getReplacementDate() { return replacementDate; }
    public void setReplacementDate(String replacementDate) { this.replacementDate = replacementDate; }
    public String getReplacementReason() { return replacementReason; }
    public void setReplacementReason(String replacementReason) { this.replacementReason = replacementReason; }
    public double getUnpaidElectricityAmount() { return unpaidElectricityAmount; }
    public void setUnpaidElectricityAmount(double unpaidElectricityAmount) { this.unpaidElectricityAmount = unpaidElectricityAmount; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
