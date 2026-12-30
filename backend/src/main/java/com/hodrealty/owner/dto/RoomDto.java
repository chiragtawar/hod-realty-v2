package com.hodrealty.owner.dto;

import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.entity.Complaint;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.RoomMeter;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class RoomDto {

    private String id;

    @NotBlank(message = "Property ID is required")
    private String propertyId;

    private String propertyName;

    @NotBlank(message = "Room number is required")
    private String roomNumber;

    private String floor;

    @NotBlank(message = "Room type is required (e.g. SINGLE, DOUBLE, 1BHK, 2BHK)")
    private String roomType;

    @Positive(message = "Monthly rent must be positive")
    private double monthlyRent;

    private int capacity = 1;

    private String status = "VACANT"; // VACANT, OCCUPIED, RESERVED, MAINTENANCE

    private boolean occupied;

    private boolean archived;

    private String currentTenantId;

    private String currentTenantName;

    private Map<Integer, Double> memberRentConfig = new HashMap<>();

    private double applicableRent;

    private Double latestMeterReading;

    private int occupantsCount;

    public RoomDto() {
    }

    public RoomDto(Room r) {
        this.id = r.getId();
        this.propertyId = r.getPropertyId();
        this.roomNumber = r.getRoomNumber();
        this.floor = r.getFloor();
        this.roomType = r.getRoomType();
        this.monthlyRent = r.getMonthlyRent();
        this.occupied = r.isOccupied();
        this.archived = r.isArchived();
        this.currentTenantId = r.getCurrentTenantId();
        this.currentTenantName = r.getCurrentTenantName();
        this.memberRentConfig = r.getMemberRentConfig() != null ? new HashMap<>(r.getMemberRentConfig()) : new HashMap<>();
        this.applicableRent = r.getMonthlyRent();
        this.occupantsCount = r.isOccupied() ? 1 : 0;
        this.status = r.isOccupied() ? "OCCUPIED" : (r.isArchived() ? "MAINTENANCE" : "VACANT");
        this.capacity = r.getRoomType() != null && r.getRoomType().contains("DOUBLE") ? 2 : (r.getRoomType() != null && r.getRoomType().contains("TRIPLE") ? 3 : 1);
    }

    public static class OccupancyHistoryItem {
        private String tenancyId;
        private String tenantName;
        private String phone;
        private String email;
        private String moveInDate;
        private String moveOutDate; // "Present" or YYYY-MM-DD
        private String duration; // e.g. "2 mos, 15 days"
        private double monthlyRent;
        private double securityDeposit;
        private String depositRefundStatus = "HELD"; // HELD, REFUNDED, DEDUCTED, SETTLED
        private String status; // ACTIVE, VACATED, NOTICE
        private double totalBilled;
        private double totalPaid;
        private double outstandingAtMoveOut;
        private int occupantsCount = 1;

        public int getOccupantsCount() { return occupantsCount; }
        public void setOccupantsCount(int occupantsCount) { this.occupantsCount = occupantsCount; }

        public String getTenancyId() {
            return tenancyId;
        }

        public void setTenancyId(String tenancyId) {
            this.tenancyId = tenancyId;
        }

        public String getTenantName() {
            return tenantName;
        }

        public void setTenantName(String tenantName) {
            this.tenantName = tenantName;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getMoveInDate() {
            return moveInDate;
        }

        public void setMoveInDate(String moveInDate) {
            this.moveInDate = moveInDate;
        }

        public String getMoveOutDate() {
            return moveOutDate;
        }

        public void setMoveOutDate(String moveOutDate) {
            this.moveOutDate = moveOutDate;
        }

        public String getDuration() {
            return duration;
        }

        public void setDuration(String duration) {
            this.duration = duration;
        }

        public double getMonthlyRent() {
            return monthlyRent;
        }

        public void setMonthlyRent(double monthlyRent) {
            this.monthlyRent = monthlyRent;
        }

        public double getSecurityDeposit() {
            return securityDeposit;
        }

        public void setSecurityDeposit(double securityDeposit) {
            this.securityDeposit = securityDeposit;
        }

        public String getDepositRefundStatus() {
            return depositRefundStatus;
        }

        public void setDepositRefundStatus(String depositRefundStatus) {
            this.depositRefundStatus = depositRefundStatus;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public double getTotalBilled() {
            return totalBilled;
        }

        public void setTotalBilled(double totalBilled) {
            this.totalBilled = totalBilled;
        }

        public double getTotalPaid() {
            return totalPaid;
        }

        public void setTotalPaid(double totalPaid) {
            this.totalPaid = totalPaid;
        }

        public double getOutstandingAtMoveOut() {
            return outstandingAtMoveOut;
        }

        public void setOutstandingAtMoveOut(double outstandingAtMoveOut) {
            this.outstandingAtMoveOut = outstandingAtMoveOut;
        }
    }

    public static class DetailedRoomResponse {
        private RoomDto room;
        private PropertyDto property;
        private List<OccupancyHistoryItem> occupancyHistory = new ArrayList<>();
        private List<Bill> bills = new ArrayList<>();
        private List<Payment> payments = new ArrayList<>();
        private List<Complaint> maintenanceRequests = new ArrayList<>();
        private List<MeterReading> meterReadings = new ArrayList<>();
        private List<RoomMeter> meters = new ArrayList<>();
        private RoomMeter activeMeter;
        private double totalCollectedTillDate;
        private Map<String, Double> lifetimeCollectionBreakup = new HashMap<>();
        private double currentOutstandingDues;

        public List<MeterReading> getMeterReadings() { return meterReadings; }
        public void setMeterReadings(List<MeterReading> meterReadings) { this.meterReadings = meterReadings; }
        public List<RoomMeter> getMeters() { return meters; }
        public void setMeters(List<RoomMeter> meters) { this.meters = meters; }
        public RoomMeter getActiveMeter() { return activeMeter; }
        public void setActiveMeter(RoomMeter activeMeter) { this.activeMeter = activeMeter; }
        public double getTotalCollectedTillDate() { return totalCollectedTillDate; }
        public void setTotalCollectedTillDate(double totalCollectedTillDate) { this.totalCollectedTillDate = totalCollectedTillDate; }
        public Map<String, Double> getLifetimeCollectionBreakup() { return lifetimeCollectionBreakup; }
        public void setLifetimeCollectionBreakup(Map<String, Double> lifetimeCollectionBreakup) { this.lifetimeCollectionBreakup = lifetimeCollectionBreakup; }

        public RoomDto getRoom() {
            return room;
        }

        public void setRoom(RoomDto room) {
            this.room = room;
        }

        public PropertyDto getProperty() {
            return property;
        }

        public void setProperty(PropertyDto property) {
            this.property = property;
        }

        public List<OccupancyHistoryItem> getOccupancyHistory() {
            return occupancyHistory;
        }

        public void setOccupancyHistory(List<OccupancyHistoryItem> occupancyHistory) {
            this.occupancyHistory = occupancyHistory;
        }

        public List<Bill> getBills() {
            return bills;
        }

        public void setBills(List<Bill> bills) {
            this.bills = bills;
        }

        public List<Payment> getPayments() {
            return payments;
        }

        public void setPayments(List<Payment> payments) {
            this.payments = payments;
        }

        public List<Complaint> getMaintenanceRequests() {
            return maintenanceRequests;
        }

        public void setMaintenanceRequests(List<Complaint> maintenanceRequests) {
            this.maintenanceRequests = maintenanceRequests;
        }

        public double getCurrentOutstandingDues() {
            return currentOutstandingDues;
        }

        public void setCurrentOutstandingDues(double currentOutstandingDues) {
            this.currentOutstandingDues = currentOutstandingDues;
        }
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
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

    public int getCapacity() {
        return capacity;
    }

    public void setCapacity(int capacity) {
        this.capacity = capacity;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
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

    public double getApplicableRent() {
        return applicableRent;
    }

    public void setApplicableRent(double applicableRent) {
        this.applicableRent = applicableRent;
    }

    public Double getLatestMeterReading() {
        return latestMeterReading;
    }

    public void setLatestMeterReading(Double latestMeterReading) {
        this.latestMeterReading = latestMeterReading;
    }

    public int getOccupantsCount() {
        return occupantsCount;
    }

    public void setOccupantsCount(int occupantsCount) {
        this.occupantsCount = occupantsCount;
    }
}
