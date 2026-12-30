package com.hodrealty.owner.dto;

import com.hodrealty.owner.entity.Property;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import java.util.ArrayList;
import java.util.List;

public class PropertyDto {

    private String id;

    @NotBlank(message = "Property name is required")
    private String name;

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "Property type is required (PG, SHOP)")
    private String propertyType;

    private int totalRooms;

    private int occupiedRooms;

    private int vacantRooms;

    private double electricityRatePerUnit = 10.5;

    private double cleaningCharges = 0;

    private double waterCharges = 0;

    private int defaultRentDueDay = 5;

    private int floorsCount = 1;

    private List<String> floorNames = new ArrayList<>();

    private List<FloorRoomConfig> floorConfigs = new ArrayList<>();

    private String themeKey = "classic";

    private String logoData;

    public PropertyDto() {
    }

    public PropertyDto(Property p) {
        this.id = p.getId();
        this.name = p.getName();
        this.address = p.getAddress();
        this.propertyType = p.getPropertyType();
        this.totalRooms = p.getTotalRooms();
        this.occupiedRooms = p.getOccupiedRooms();
        this.vacantRooms = Math.max(0, p.getTotalRooms() - p.getOccupiedRooms());
        this.electricityRatePerUnit = p.getElectricityRatePerUnit();
        this.cleaningCharges = p.getCleaningCharges();
        this.waterCharges = p.getWaterCharges();
        this.defaultRentDueDay = p.getDefaultRentDueDay();
        this.themeKey = p.getThemeKey() != null ? p.getThemeKey() : "classic";
        this.logoData = p.getLogoData();
        this.floorsCount = p.getFloorsCount() > 0 ? p.getFloorsCount() : 1;
        if (p.getFloorConfigs() != null && !p.getFloorConfigs().isEmpty()) {
            this.floorConfigs = p.getFloorConfigs().stream().map(fc -> {
                FloorRoomConfig cfg = new FloorRoomConfig();
                cfg.setFloorNumber(fc.getFloorNumber());
                cfg.setFloorName(fc.getFloorName());
                cfg.setRoomCount(fc.getRoomCount());
                cfg.setDefaultRent(fc.getDefaultRent());
                return cfg;
            }).toList();
            this.floorNames = p.getFloorConfigs().stream()
                    .map(Property.FloorConfig::getFloorName)
                    .toList();
        }
    }

    public static class FloorRoomConfig {
        private int floorNumber = 0;
        private String floorName = "Ground Floor";
        private int roomCount = 4;
        private String prefix;
        private int startingNumber = 1;
        private int padding = 2; // e.g. 2 digits -> 01, 02...
        private String roomType = "SINGLE";
        private double defaultRent = 5000.0;
        private List<String> customRoomNumbers = new ArrayList<>();

        public List<String> getCustomRoomNumbers() {
            return customRoomNumbers;
        }

        public void setCustomRoomNumbers(List<String> customRoomNumbers) {
            this.customRoomNumbers = customRoomNumbers;
        }

        public int getFloorNumber() {
            return floorNumber;
        }

        public void setFloorNumber(int floorNumber) {
            this.floorNumber = floorNumber;
        }

        public String getFloorName() {
            return floorName;
        }

        public void setFloorName(String floorName) {
            this.floorName = floorName;
        }

        public int getRoomCount() {
            return roomCount;
        }

        public void setRoomCount(int roomCount) {
            this.roomCount = roomCount;
        }

        public String getPrefix() {
            return prefix;
        }

        public void setPrefix(String prefix) {
            this.prefix = prefix;
        }

        public int getStartingNumber() {
            return startingNumber;
        }

        public void setStartingNumber(int startingNumber) {
            this.startingNumber = startingNumber;
        }

        public int getPadding() {
            return padding;
        }

        public void setPadding(int padding) {
            this.padding = padding;
        }

        public String getRoomType() {
            return roomType;
        }

        public void setRoomType(String roomType) {
            this.roomType = roomType;
        }

        public double getDefaultRent() {
            return defaultRent;
        }

        public void setDefaultRent(double defaultRent) {
            this.defaultRent = defaultRent;
        }
    }

    public static class CreatePropertyWithRoomsRequest {
        @NotBlank(message = "Property name is required")
        private String name;

        @NotBlank(message = "Address is required")
        private String address;

        private String propertyType = "PG";

        private double electricityRatePerUnit = 10.5;

        private double cleaningCharges = 0;

        private double waterCharges = 0;

        private int defaultRentDueDay = 5;

        private String themeKey = "classic";

        private String logoData;

        public String getThemeKey() { return themeKey; }
        public void setThemeKey(String themeKey) { this.themeKey = themeKey; }
        public String getLogoData() { return logoData; }
        public void setLogoData(String logoData) { this.logoData = logoData; }

        public double getCleaningCharges() { return cleaningCharges; }
        public void setCleaningCharges(double cleaningCharges) { this.cleaningCharges = cleaningCharges; }
        public double getWaterCharges() { return waterCharges; }
        public void setWaterCharges(double waterCharges) { this.waterCharges = waterCharges; }

        private int floorsCount = 1;

        private List<String> floorNames = new ArrayList<>();

        private List<FloorRoomConfig> floorConfigs = new ArrayList<>();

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

        public double getElectricityRatePerUnit() {
            return electricityRatePerUnit;
        }

        public void setElectricityRatePerUnit(double electricityRatePerUnit) {
            this.electricityRatePerUnit = electricityRatePerUnit;
        }

        public int getDefaultRentDueDay() {
            return defaultRentDueDay;
        }

        public void setDefaultRentDueDay(int defaultRentDueDay) {
            this.defaultRentDueDay = defaultRentDueDay;
        }

        public int getFloorsCount() {
            return floorsCount;
        }

        public void setFloorsCount(int floorsCount) {
            this.floorsCount = floorsCount;
        }

        public List<String> getFloorNames() {
            return floorNames;
        }

        public void setFloorNames(List<String> floorNames) {
            this.floorNames = floorNames;
        }

        public List<FloorRoomConfig> getFloorConfigs() {
            return floorConfigs;
        }

        public void setFloorConfigs(List<FloorRoomConfig> floorConfigs) {
            this.floorConfigs = floorConfigs;
        }
    }

    public static class CreatePropertyWithRoomsResponse {
        private PropertyDto property;
        private List<RoomDto> rooms = new ArrayList<>();

        public PropertyDto getProperty() {
            return property;
        }

        public void setProperty(PropertyDto property) {
            this.property = property;
        }

        public List<RoomDto> getRooms() {
            return rooms;
        }

        public void setRooms(List<RoomDto> rooms) {
            this.rooms = rooms;
        }
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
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

    public int getDefaultRentDueDay() {
        return defaultRentDueDay;
    }

    public void setDefaultRentDueDay(int defaultRentDueDay) {
        this.defaultRentDueDay = defaultRentDueDay;
    }

    public int getFloorsCount() {
        return floorsCount;
    }

    public void setFloorsCount(int floorsCount) {
        this.floorsCount = floorsCount;
    }

    public List<String> getFloorNames() {
        return floorNames;
    }

    public void setFloorNames(List<String> floorNames) {
        this.floorNames = floorNames;
    }

    public int getVacantRooms() {
        return vacantRooms;
    }

    public void setVacantRooms(int vacantRooms) {
        this.vacantRooms = vacantRooms;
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

    public List<FloorRoomConfig> getFloorConfigs() {
        return floorConfigs;
    }

    public void setFloorConfigs(List<FloorRoomConfig> floorConfigs) {
        this.floorConfigs = floorConfigs;
    }

    public String getThemeKey() { return themeKey; }
    public void setThemeKey(String themeKey) { this.themeKey = themeKey; }
    public String getLogoData() { return logoData; }
    public void setLogoData(String logoData) { this.logoData = logoData; }
}
