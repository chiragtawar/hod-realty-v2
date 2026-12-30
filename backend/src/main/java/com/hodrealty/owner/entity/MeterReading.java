package com.hodrealty.owner.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "meter_readings")
@CompoundIndex(name = "org_room_date_idx", def = "{'orgId': 1, 'roomId': 1, 'readingDate': -1}")
public class MeterReading {

    @Id
    private String id;

    @Indexed
    private String orgId;

    @Indexed
    private String propertyId;

    private String propertyName;

    @Indexed
    private String roomId;

    private String roomNumber;

    @Indexed
    private String tenantId;

    private String tenantName;

    private String readingDate; // YYYY-MM-DD

    private double previousReading;

    private double currentReading;

    private double unitsConsumed;

    private double ratePerUnit = 10.5;

    private double totalAmount;

    private boolean billed = false;

    private String billId;

    private String meterId;

    private String meterNumber;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public MeterReading() {
    }

    public MeterReading(String orgId, String propertyId, String propertyName, String roomId, String roomNumber,
                        String tenantId, String tenantName, String readingDate, double previousReading,
                        double currentReading, double ratePerUnit) {
        this.orgId = orgId;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.roomId = roomId;
        this.roomNumber = roomNumber;
        this.tenantId = tenantId;
        this.tenantName = tenantName;
        this.readingDate = readingDate;
        this.previousReading = previousReading;
        this.currentReading = currentReading;
        this.unitsConsumed = Math.max(0, currentReading - previousReading);
        this.ratePerUnit = ratePerUnit;
        this.totalAmount = this.unitsConsumed * ratePerUnit;
        this.billed = false;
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

    public String getReadingDate() {
        return readingDate;
    }

    public void setReadingDate(String readingDate) {
        this.readingDate = readingDate;
    }

    public double getPreviousReading() {
        return previousReading;
    }

    public void setPreviousReading(double previousReading) {
        this.previousReading = previousReading;
    }

    public double getCurrentReading() {
        return currentReading;
    }

    public void setCurrentReading(double currentReading) {
        this.currentReading = currentReading;
        this.unitsConsumed = Math.max(0, this.currentReading - this.previousReading);
        this.totalAmount = this.unitsConsumed * this.ratePerUnit;
    }

    public double getUnitsConsumed() {
        return unitsConsumed;
    }

    public void setUnitsConsumed(double unitsConsumed) {
        this.unitsConsumed = unitsConsumed;
    }

    public double getRatePerUnit() {
        return ratePerUnit;
    }

    public void setRatePerUnit(double ratePerUnit) {
        this.ratePerUnit = ratePerUnit;
        this.totalAmount = this.unitsConsumed * this.ratePerUnit;
    }

    public double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public boolean isBilled() {
        return billed;
    }

    public void setBilled(boolean billed) {
        this.billed = billed;
    }

    public String getBillId() {
        return billId;
    }

    public void setBillId(String billId) {
        this.billId = billId;
    }

    public String getMeterId() {
        return meterId;
    }

    public void setMeterId(String meterId) {
        this.meterId = meterId;
    }

    public String getMeterNumber() {
        return meterNumber;
    }

    public void setMeterNumber(String meterNumber) {
        this.meterNumber = meterNumber;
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
}
