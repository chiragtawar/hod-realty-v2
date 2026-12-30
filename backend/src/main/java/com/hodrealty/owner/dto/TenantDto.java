package com.hodrealty.owner.dto;

import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.entity.Complaint;
import com.hodrealty.owner.entity.Tenant;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

import java.util.ArrayList;
import java.util.List;

public class TenantDto {

    private String id;

    @NotBlank(message = "Property ID is required")
    private String propertyId;

    private String propertyName;

    @NotBlank(message = "Room ID is required")
    private String roomId;

    private String roomNumber;

    private String floor;

    @NotBlank(message = "Tenant full name is required")
    private String fullName;

    @NotBlank(message = "Contact phone number is required")
    private String phone;

    private String email;

    @NotBlank(message = "Move-in start date is required")
    private String startDate;

    private String endDate;

    @Positive(message = "Monthly rent must be positive")
    private double monthlyRent;

    private double securityDeposit;

    private double outstandingBalance;

    private String status;

    private String idProofType;
    private String idProofNumber;
    private String hometownAddress;
    private String emergencyContactName;
    private String emergencyContactPhone;

    private List<Tenant.TenantDocument> documents = new ArrayList<>();
    private Tenant.VacateSettlement vacateSettlement;

    public TenantDto() {
    }

    public TenantDto(Tenant t) {
        this.id = t.getId();
        this.propertyId = t.getPropertyId();
        this.propertyName = t.getPropertyName();
        this.roomId = t.getRoomId();
        this.roomNumber = t.getRoomNumber();
        this.floor = t.getFloor();
        this.fullName = t.getFullName();
        this.phone = t.getPhone();
        this.email = t.getEmail();
        this.startDate = t.getStartDate();
        this.endDate = t.getEndDate();
        this.monthlyRent = t.getMonthlyRent();
        this.securityDeposit = t.getSecurityDeposit();
        this.outstandingBalance = t.getOutstandingBalance();
        this.status = t.getStatus();
        this.idProofType = t.getIdProofType();
        this.idProofNumber = t.getIdProofNumber();
        this.hometownAddress = t.getHometownAddress();
        this.emergencyContactName = t.getEmergencyContactName();
        this.emergencyContactPhone = t.getEmergencyContactPhone();
        if (t.getDocuments() != null) {
            this.documents = t.getDocuments();
        }
        this.vacateSettlement = t.getVacateSettlement();
    }

    public static class DocumentUploadRequest {
        private String name;

        private String category = "OTHER"; // RENTAL_AGREEMENT, AADHAAR, PAN, POLICE_VERIFICATION, OTHER

        @NotBlank(message = "Filename is required")
        private String filename;

        private String contentType = "application/pdf";

        private String fileData;
        private String fileBase64;

        public String getName() {
            return (name != null && !name.isBlank()) ? name : filename;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getCategory() {
            return category;
        }

        public void setCategory(String category) {
            this.category = category;
        }

        public String getFilename() {
            return filename;
        }

        public void setFilename(String filename) {
            this.filename = filename;
        }

        public String getContentType() {
            return contentType;
        }

        public void setContentType(String contentType) {
            this.contentType = contentType;
        }

        public String getFileData() {
            return (fileData != null && !fileData.isBlank()) ? fileData : fileBase64;
        }

        public void setFileData(String fileData) {
            this.fileData = fileData;
        }

        public String getFileBase64() {
            return fileBase64;
        }

        public void setFileBase64(String fileBase64) {
            this.fileBase64 = fileBase64;
        }
    }

    public static class VacatePreviewRequest {
        private String moveOutDate; // YYYY-MM-DD
        private boolean prorateRent = true;
        private double finalMeterReading;
        private double damageDeductions = 0.0;
        private String damageNotes;

        public String getMoveOutDate() {
            return moveOutDate;
        }

        public void setMoveOutDate(String moveOutDate) {
            this.moveOutDate = moveOutDate;
        }

        public boolean isProrateRent() {
            return prorateRent;
        }

        public void setProrateRent(boolean prorateRent) {
            this.prorateRent = prorateRent;
        }

        public double getFinalMeterReading() {
            return finalMeterReading;
        }

        public void setFinalMeterReading(double finalMeterReading) {
            this.finalMeterReading = finalMeterReading;
        }

        public double getDamageDeductions() {
            return damageDeductions;
        }

        public void setDamageDeductions(double damageDeductions) {
            this.damageDeductions = damageDeductions;
        }

        public String getDamageNotes() {
            return damageNotes;
        }

        public void setDamageNotes(String damageNotes) {
            this.damageNotes = damageNotes;
        }
    }

    public static class VacatePreviewResponse {
        private String moveOutDate;
        private int daysInMonth;
        private int daysOccupied;
        private double unpaidBills;
        private double proratedRent;
        private double electricityCharges;
        private double consumedUnits;
        private double electricityRate;
        private double damageDeductions;
        private String damageNotes;
        private double totalDeductions;
        private double securityDeposit;
        private double netSettlementAmount; // positive = refund to tenant, negative = tenant owes
        private boolean refund;

        public String getMoveOutDate() {
            return moveOutDate;
        }

        public void setMoveOutDate(String moveOutDate) {
            this.moveOutDate = moveOutDate;
        }

        public int getDaysInMonth() {
            return daysInMonth;
        }

        public void setDaysInMonth(int daysInMonth) {
            this.daysInMonth = daysInMonth;
        }

        public int getDaysOccupied() {
            return daysOccupied;
        }

        public void setDaysOccupied(int daysOccupied) {
            this.daysOccupied = daysOccupied;
        }

        public double getUnpaidBills() {
            return unpaidBills;
        }

        public void setUnpaidBills(double unpaidBills) {
            this.unpaidBills = unpaidBills;
        }

        public double getProratedRent() {
            return proratedRent;
        }

        public void setProratedRent(double proratedRent) {
            this.proratedRent = proratedRent;
        }

        public double getElectricityCharges() {
            return electricityCharges;
        }

        public void setElectricityCharges(double electricityCharges) {
            this.electricityCharges = electricityCharges;
        }

        public double getConsumedUnits() {
            return consumedUnits;
        }

        public void setConsumedUnits(double consumedUnits) {
            this.consumedUnits = consumedUnits;
        }

        public double getElectricityRate() {
            return electricityRate;
        }

        public void setElectricityRate(double electricityRate) {
            this.electricityRate = electricityRate;
        }

        public double getDamageDeductions() {
            return damageDeductions;
        }

        public void setDamageDeductions(double damageDeductions) {
            this.damageDeductions = damageDeductions;
        }

        public String getDamageNotes() {
            return damageNotes;
        }

        public void setDamageNotes(String damageNotes) {
            this.damageNotes = damageNotes;
        }

        public double getTotalDeductions() {
            return totalDeductions;
        }

        public void setTotalDeductions(double totalDeductions) {
            this.totalDeductions = totalDeductions;
        }

        public double getSecurityDeposit() {
            return securityDeposit;
        }

        public void setSecurityDeposit(double securityDeposit) {
            this.securityDeposit = securityDeposit;
        }

        public double getNetSettlementAmount() {
            return netSettlementAmount;
        }

        public void setNetSettlementAmount(double netSettlementAmount) {
            this.netSettlementAmount = netSettlementAmount;
        }

        public boolean isRefund() {
            return refund;
        }

        public void setRefund(boolean refund) {
            this.refund = refund;
        }
    }

    public static class FullProfileResponse {
        private TenantDto tenant;
        private PropertyDto property;
        private RoomDto room;
        private List<Tenant.TenantDocument> documents = new ArrayList<>();
        private List<Bill> bills = new ArrayList<>();
        private List<Payment> payments = new ArrayList<>();
        private List<TenantDto> previousTenancies = new ArrayList<>();
        private List<Complaint> maintenanceRequests = new ArrayList<>();

        public TenantDto getTenant() {
            return tenant;
        }

        public void setTenant(TenantDto tenant) {
            this.tenant = tenant;
        }

        public PropertyDto getProperty() {
            return property;
        }

        public void setProperty(PropertyDto property) {
            this.property = property;
        }

        public RoomDto getRoom() {
            return room;
        }

        public void setRoom(RoomDto room) {
            this.room = room;
        }

        public List<Tenant.TenantDocument> getDocuments() {
            return documents;
        }

        public void setDocuments(List<Tenant.TenantDocument> documents) {
            this.documents = documents;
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

        public List<TenantDto> getPreviousTenancies() {
            return previousTenancies;
        }

        public void setPreviousTenancies(List<TenantDto> previousTenancies) {
            this.previousTenancies = previousTenancies;
        }

        public List<Complaint> getMaintenanceRequests() {
            return maintenanceRequests;
        }

        public void setMaintenanceRequests(List<Complaint> maintenanceRequests) {
            this.maintenanceRequests = maintenanceRequests;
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

    public String getFloor() {
        return floor;
    }

    public void setFloor(String floor) {
        this.floor = floor;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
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

    public String getStartDate() {
        return startDate;
    }

    public void setStartDate(String startDate) {
        this.startDate = startDate;
    }

    public String getEndDate() {
        return endDate;
    }

    public void setEndDate(String endDate) {
        this.endDate = endDate;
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

    public double getOutstandingBalance() {
        return outstandingBalance;
    }

    public void setOutstandingBalance(double outstandingBalance) {
        this.outstandingBalance = outstandingBalance;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getIdProofType() {
        return idProofType;
    }

    public void setIdProofType(String idProofType) {
        this.idProofType = idProofType;
    }

    public String getIdProofNumber() {
        return idProofNumber;
    }

    public void setIdProofNumber(String idProofNumber) {
        this.idProofNumber = idProofNumber;
    }

    public String getHometownAddress() {
        return hometownAddress;
    }

    public void setHometownAddress(String hometownAddress) {
        this.hometownAddress = hometownAddress;
    }

    public String getEmergencyContactName() {
        return emergencyContactName;
    }

    public void setEmergencyContactName(String emergencyContactName) {
        this.emergencyContactName = emergencyContactName;
    }

    public String getEmergencyContactPhone() {
        return emergencyContactPhone;
    }

    public void setEmergencyContactPhone(String emergencyContactPhone) {
        this.emergencyContactPhone = emergencyContactPhone;
    }

    public List<Tenant.TenantDocument> getDocuments() {
        return documents;
    }

    public void setDocuments(List<Tenant.TenantDocument> documents) {
        this.documents = documents;
    }

    public Tenant.VacateSettlement getVacateSettlement() {
        return vacateSettlement;
    }

    public void setVacateSettlement(Tenant.VacateSettlement vacateSettlement) {
        this.vacateSettlement = vacateSettlement;
    }
}
