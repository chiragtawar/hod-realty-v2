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

@Document(collection = "properties")
@CompoundIndex(name = "org_name_idx", def = "{'orgId': 1, 'name': 1}")
public class Property {

    @Id
    private String id;

    @Indexed
    private String orgId;

    private String name;

    private String address;

    private String propertyType; // PG, SHOP (legacy: FLAT, INDEPENDENT_HOUSE)

    private int totalRooms;

    private int occupiedRooms;

    private double electricityRatePerUnit = 10.5;

    private double cleaningCharges = 0;

    private double waterCharges = 0;

    private int floorsCount = 1;

    private List<FloorConfig> floorConfigs = new ArrayList<>();

    private int defaultRentDueDay = 5;

    private String themeKey = "classic";

    private String logoData; // optional base64 or URL

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public static class FloorConfig {
        private int floorNumber;
        private String floorName;
        private int roomCount;
        private double defaultRent;

        public FloorConfig() {
        }

        public FloorConfig(int floorNumber, String floorName, int roomCount, double defaultRent) {
            this.floorNumber = floorNumber;
            this.floorName = floorName;
            this.roomCount = roomCount;
            this.defaultRent = defaultRent;
        }

        public int getFloorNumber() { return floorNumber; }
        public void setFloorNumber(int floorNumber) { this.floorNumber = floorNumber; }
        public String getFloorName() { return floorName; }
        public void setFloorName(String floorName) { this.floorName = floorName; }
        public int getRoomCount() { return roomCount; }
        public void setRoomCount(int roomCount) { this.roomCount = roomCount; }
        public double getDefaultRent() { return defaultRent; }
        public void setDefaultRent(double defaultRent) { this.defaultRent = defaultRent; }
    }

    public Property() {
    }

    public Property(String orgId, String name, String address, String propertyType, int totalRooms, double electricityRatePerUnit, int defaultRentDueDay) {
        this.orgId = orgId;
        this.name = name;
        this.address = address;
        this.propertyType = propertyType;
        this.totalRooms = totalRooms;
        this.occupiedRooms = 0;
        this.electricityRatePerUnit = electricityRatePerUnit;
        this.defaultRentDueDay = defaultRentDueDay;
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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPropertyType() {
        return propertyType;
    }

    public void setPropertyType(String propertyType) {
        this.propertyType = propertyType;
    }

    public int getTotalRooms() {
        return totalRooms;
    }

    public void setTotalRooms(int totalRooms) {
        this.totalRooms = totalRooms;
    }

    public int getOccupiedRooms() {
        return occupiedRooms;
    }

    public void setOccupiedRooms(int occupiedRooms) {
        this.occupiedRooms = occupiedRooms;
    }

    public double getElectricityRatePerUnit() {
        return electricityRatePerUnit;
    }

    public void setElectricityRatePerUnit(double electricityRatePerUnit) {
        this.electricityRatePerUnit = electricityRatePerUnit;
    }

    public double getCleaningCharges() {
        return cleaningCharges;
    }

    public void setCleaningCharges(double cleaningCharges) {
        this.cleaningCharges = cleaningCharges;
    }

    public double getWaterCharges() {
        return waterCharges;
    }

    public void setWaterCharges(double waterCharges) {
        this.waterCharges = waterCharges;
    }

    public int getFloorsCount() {
        return floorsCount;
    }

    public void setFloorsCount(int floorsCount) {
        this.floorsCount = floorsCount;
    }

    public List<FloorConfig> getFloorConfigs() {
        return floorConfigs;
    }

    public void setFloorConfigs(List<FloorConfig> floorConfigs) {
        this.floorConfigs = floorConfigs != null ? floorConfigs : new ArrayList<>();
    }

    public int getDefaultRentDueDay() {
        return defaultRentDueDay;
    }

    public void setDefaultRentDueDay(int defaultRentDueDay) {
        this.defaultRentDueDay = defaultRentDueDay;
    }

    public String getThemeKey() { return themeKey; }
    public void setThemeKey(String themeKey) { this.themeKey = themeKey; }
    public String getLogoData() { return logoData; }
    public void setLogoData(String logoData) { this.logoData = logoData; }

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
