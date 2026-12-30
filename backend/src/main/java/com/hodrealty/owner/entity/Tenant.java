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

@Document(collection = "tenants")
@CompoundIndex(name = "org_phone_idx", def = "{'orgId': 1, 'phone': 1}")
public class Tenant {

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

    private String floor;

    private String fullName;

    private String phone;

    private String email;

    private String startDate;

    private String endDate;

    private double monthlyRent;

    private int rentDueDay = 0; // 0 = fallback to room/property defaultRentDueDay

    private double securityDeposit;

    private double outstandingBalance;

    private String status = "ACTIVE"; // ACTIVE, NOTICE, VACATED

    private String idProofType; // AADHAAR, PAN, PASSPORT

    private String idProofNumber;

    private String hometownAddress;

    private String emergencyContactName;

    private String emergencyContactPhone;

    // Tenant uploaded documents
    private List<TenantDocument> documents = new ArrayList<>();

    // Settlement record upon vacating
    private VacateSettlement vacateSettlement;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public Tenant() {
    }

    public Tenant(String orgId, String propertyId, String propertyName, String roomId, String roomNumber,
                  String fullName, String phone, String email, String startDate, double monthlyRent, double securityDeposit) {
        this.orgId = orgId;
        this.propertyId = propertyId;
        this.propertyName = propertyName;
        this.roomId = roomId;
        this.roomNumber = roomNumber;
        this.fullName = fullName;
        this.phone = phone;
        this.email = email;
        this.startDate = startDate;
        this.monthlyRent = monthlyRent;
        this.securityDeposit = securityDeposit;
        this.outstandingBalance = 0;
        this.status = "ACTIVE";
    }

    public static class TenantDocument {
        private String id;
        private String name;
        private String category; // RENTAL_AGREEMENT, AADHAAR, PAN, POLICE_VERIFICATION, OTHER
        private String filename;
        private String contentType;
        private long size;
        private String uploadedBy;
        private String uploadedAt;
        private boolean verified = false;
        private String fileData; // base64

        public TenantDocument() {
        }

        public TenantDocument(String id, String name, String category, String filename, String contentType, long size, String uploadedBy, String uploadedAt, String fileData) {
            this.id = id;
            this.name = name;
            this.category = category;
            this.filename = filename;
            this.contentType = contentType;
            this.size = size;
            this.uploadedBy = uploadedBy;
            this.uploadedAt = uploadedAt;
            this.fileData = fileData;
            this.verified = false;
        }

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

        public long getSize() {
            return size;
        }

        public void setSize(long size) {
            this.size = size;
        }

        public String getUploadedBy() {
            return uploadedBy;
        }

        public void setUploadedBy(String uploadedBy) {
            this.uploadedBy = uploadedBy;
        }

        public String getUploadedAt() {
            return uploadedAt;
        }

        public void setUploadedAt(String uploadedAt) {
            this.uploadedAt = uploadedAt;
        }

        public boolean isVerified() {
            return verified;
        }

        public void setVerified(boolean verified) {
            this.verified = verified;
        }

        public String getFileData() {
            return fileData;
        }

        public void setFileData(String fileData) {
            this.fileData = fileData;
        }
    }

    public static class VacateSettlement {
        private String moveOutDate;
        private double unpaidBills;
        private double proratedRent;
        private double electricityCharges;
        private double finalMeterReading;
        private double damageDeductions;
        private String damageNotes;
        private double totalDeductions;
        private double securityDepositRefundable;
        private double netSettlementAmount; // positive = refund to tenant, negative = tenant owes
        private String status = "SETTLED"; // SETTLED, PENDING
        private String vacatedBy;
        private String settledAt;

        public VacateSettlement() {
        }

        public String getMoveOutDate() {
            return moveOutDate;
        }

        public void setMoveOutDate(String moveOutDate) {
            this.moveOutDate = moveOutDate;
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

        public double getTotalDeductions() {
            return totalDeductions;
        }

        public void setTotalDeductions(double totalDeductions) {
            this.totalDeductions = totalDeductions;
        }

        public double getSecurityDepositRefundable() {
            return securityDepositRefundable;
        }

        public void setSecurityDepositRefundable(double securityDepositRefundable) {
            this.securityDepositRefundable = securityDepositRefundable;
        }

        public double getNetSettlementAmount() {
            return netSettlementAmount;
        }

        public void setNetSettlementAmount(double netSettlementAmount) {
            this.netSettlementAmount = netSettlementAmount;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getVacatedBy() {
            return vacatedBy;
        }

        public void setVacatedBy(String vacatedBy) {
            this.vacatedBy = vacatedBy;
        }

        public String getSettledAt() {
            return settledAt;
        }

        public void setSettledAt(String settledAt) {
            this.settledAt = settledAt;
        }
    }

    // Getters and Setters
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

    public int getRentDueDay() {
        return rentDueDay;
    }

    public void setRentDueDay(int rentDueDay) {
        this.rentDueDay = rentDueDay;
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

    public List<TenantDocument> getDocuments() {
        return documents;
    }

    public void setDocuments(List<TenantDocument> documents) {
        this.documents = documents;
    }

    public VacateSettlement getVacateSettlement() {
        return vacateSettlement;
    }

    public void setVacateSettlement(VacateSettlement vacateSettlement) {
        this.vacateSettlement = vacateSettlement;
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
