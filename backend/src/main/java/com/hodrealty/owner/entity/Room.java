package com.hodrealty.owner.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Document(collection = "rooms")
@CompoundIndex(name = "org_prop_room_idx", def = "{'orgId': 1, 'propertyId': 1, 'roomNumber': 1}", unique = true)
public class Room {

    @Id
    private String id;

    @Indexed
    private String orgId;

    @Indexed
    private String propertyId;

    private String roomNumber;

    private String floor;

    private String roomType; // SINGLE, DOUBLE, TRIPLE, STUDIO, 1BHK, 2BHK, 3BHK

    private double monthlyRent;

    private int rentDueDay = 0; // 0 = fallback to property defaultRentDueDay

    private boolean occupied;

    private boolean archived;

    private String currentTenantId;

    private String currentTenantName;

    private Map<Integer, Double> memberRentConfig = new HashMap<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public Room() {
    }

    public Room(String orgId, String propertyId, String roomNumber, String floor, String roomType, double monthlyRent) {
        this.orgId = orgId;
        this.propertyId = propertyId;
        this.roomNumber = roomNumber;
        this.floor = floor;
        this.roomType = roomType;
        this.monthlyRent = monthlyRent;
        this.occupied = false;
        this.archived = false;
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

    public String getRoomType() {
        return roomType;
    }

    public void setRoomType(String roomType) {
        this.roomType = roomType;
    }

    public double getMonthlyRent() {
        return monthlyRent;
    }

    public void setMonthlyRent(double monthlyRent) {
        this.monthlyRent = monthlyRent;
    }

    public int getRentDueDay() {
        return rentDueDay;
    }

    public void setRentDueDay(int rentDueDay) {
        this.rentDueDay = rentDueDay;
    }

    public boolean isOccupied() {
        return occupied;
    }

    public void setOccupied(boolean occupied) {
        this.occupied = occupied;
    }

    public boolean isArchived() {
        return archived;
    }

    public void setArchived(boolean archived) {
        this.archived = archived;
    }

    public String getCurrentTenantId() {
        return currentTenantId;
    }

    public void setCurrentTenantId(String currentTenantId) {
        this.currentTenantId = currentTenantId;
    }

    public String getCurrentTenantName() {
        return currentTenantName;
    }

    public void setCurrentTenantName(String currentTenantName) {
        this.currentTenantName = currentTenantName;
    }

    public Map<Integer, Double> getMemberRentConfig() {
        return memberRentConfig;
    }

    public void setMemberRentConfig(Map<Integer, Double> memberRentConfig) {
        this.memberRentConfig = memberRentConfig != null ? memberRentConfig : new HashMap<>();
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
