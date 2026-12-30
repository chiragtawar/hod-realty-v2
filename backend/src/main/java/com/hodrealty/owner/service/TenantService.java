package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.entity.Complaint;
import com.hodrealty.owner.repository.ComplaintRepository;
import com.hodrealty.owner.dto.PropertyDto;
import com.hodrealty.owner.dto.RoomDto;
import com.hodrealty.owner.dto.TenantDto;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class TenantService {

    private final TenantRepository tenantRepository;
    private final RoomRepository roomRepository;
    private final PropertyRepository propertyRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final ComplaintRepository complaintRepository;
    private final MeterReadingRepository meterReadingRepository;

    public TenantService(
            TenantRepository tenantRepository,
            RoomRepository roomRepository,
            PropertyRepository propertyRepository,
            BillRepository billRepository,
            PaymentRepository paymentRepository,
            ComplaintRepository complaintRepository,
            MeterReadingRepository meterReadingRepository) {
        this.tenantRepository = tenantRepository;
        this.roomRepository = roomRepository;
        this.propertyRepository = propertyRepository;
        this.billRepository = billRepository;
        this.paymentRepository = paymentRepository;
        this.complaintRepository = complaintRepository;
        this.meterReadingRepository = meterReadingRepository;
    }

    public List<TenantDto> getTenants(String orgId, String status) {
        return getTenants(orgId, status, null, null);
    }

    public List<TenantDto> getTenants(String orgId, String status, String propertyId, String floor) {
        List<Tenant> tenants = (status != null && !status.isBlank() && !status.equalsIgnoreCase("ALL"))
                ? tenantRepository.findByOrgIdAndStatus(orgId, status.toUpperCase())
                : tenantRepository.findByOrgId(orgId);

        return tenants.stream()
                .filter(t -> propertyId == null || propertyId.isBlank() || propertyId.equals(t.getPropertyId()))
                .filter(t -> floor == null || floor.isBlank() || floor.equalsIgnoreCase("ALL") || floor.equalsIgnoreCase(t.getFloor()))
                .map(TenantDto::new)
                .collect(Collectors.toList());
    }

    public TenantDto getTenantById(String id, String orgId) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + id));
        return new TenantDto(tenant);
    }

    public TenantDto.FullProfileResponse getFullProfile(String id, String orgId) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + id));

        Property property = propertyRepository.findByIdAndOrgId(tenant.getPropertyId(), orgId).orElse(null);
        Room room = roomRepository.findByIdAndOrgId(tenant.getRoomId(), orgId).orElse(null);

        TenantDto.FullProfileResponse res = new TenantDto.FullProfileResponse();
        res.setTenant(new TenantDto(tenant));
        if (property != null) res.setProperty(new PropertyDto(property));
        if (room != null) res.setRoom(new RoomDto(room));

        res.setDocuments(tenant.getDocuments() != null ? tenant.getDocuments() : new ArrayList<>());

        List<Bill> bills = billRepository.findByTenantIdOrderByDueDateDesc(id);
        res.setBills(bills);

        List<Payment> payments = paymentRepository.findByTenantIdOrderByPaymentDateDesc(id);
        res.setPayments(payments);

        // Previous tenancies matching phone or email
        String phone = tenant.getPhone();
        String email = tenant.getEmail();
        List<TenantDto> otherTenancies = tenantRepository.findByOrgId(orgId).stream()
                .filter(t -> !t.getId().equals(tenant.getId()))
                .filter(t -> (phone != null && phone.equals(t.getPhone())) || (email != null && email.equalsIgnoreCase(t.getEmail())))
                .map(TenantDto::new)
                .collect(Collectors.toList());
        res.setPreviousTenancies(otherTenancies);

        List<Complaint> complaints = complaintRepository.findByTenantIdOrderByCreatedAtDesc(id);
        res.setMaintenanceRequests(complaints);

        return res;
    }

    public Tenant.TenantDocument addDocument(String tenantId, TenantDto.DocumentUploadRequest req, String orgId, String uploaderName) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(tenantId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + tenantId));

        String docId = "doc-" + UUID.randomUUID().toString().substring(0, 8);
        String category = req.getCategory() != null ? req.getCategory().toUpperCase() : "OTHER";
        long estimatedSize = (long) (req.getFileData().length() * 0.75);

        Tenant.TenantDocument doc = new Tenant.TenantDocument(
                docId,
                req.getName(),
                category,
                req.getFilename(),
                req.getContentType(),
                estimatedSize,
                uploaderName != null ? uploaderName : "Staff",
                LocalDate.now().toString(),
                req.getFileData()
        );

        if (tenant.getDocuments() == null) {
            tenant.setDocuments(new ArrayList<>());
        }
        tenant.getDocuments().add(doc);
        tenantRepository.save(tenant);
        return doc;
    }

    public Tenant.TenantDocument getDocument(String tenantId, String docId, String orgId) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(tenantId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + tenantId));

        if (tenant.getDocuments() == null) {
            throw new NoSuchElementException("Document not found with id: " + docId);
        }

        return tenant.getDocuments().stream()
                .filter(d -> docId.equals(d.getId()))
                .findFirst()
                .orElseThrow(() -> new NoSuchElementException("Document not found with id: " + docId));
    }

    public void deleteDocument(String tenantId, String docId, String orgId) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(tenantId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + tenantId));

        if (tenant.getDocuments() != null) {
            tenant.getDocuments().removeIf(d -> docId.equals(d.getId()));
            tenantRepository.save(tenant);
        }
    }

    public TenantDto.VacatePreviewResponse previewVacate(String tenantId, TenantDto.VacatePreviewRequest req, String orgId) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(tenantId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + tenantId));

        Property property = propertyRepository.findByIdAndOrgId(tenant.getPropertyId(), orgId).orElse(null);
        double tariff = property != null ? property.getElectricityRatePerUnit() : 10.5;

        TenantDto.VacatePreviewResponse res = new TenantDto.VacatePreviewResponse();
        String moveOutDate = (req.getMoveOutDate() != null && !req.getMoveOutDate().isBlank())
                ? req.getMoveOutDate()
                : LocalDate.now().toString();
        res.setMoveOutDate(moveOutDate);

        LocalDate moveOut = LocalDate.parse(moveOutDate);
        int daysInMonth = moveOut.lengthOfMonth();
        int dayOfMonth = moveOut.getDayOfMonth();
        res.setDaysInMonth(daysInMonth);
        res.setDaysOccupied(dayOfMonth);

        // 1. Unpaid Bills
        double unpaid = billRepository.findByTenantIdAndStatusInOrderByDueDateAsc(tenant.getId(), List.of("PENDING", "OVERDUE", "PARTIAL"))
                .stream().mapToDouble(Bill::getBalanceDue).sum();
        res.setUnpaidBills(unpaid);

        // 2. Prorated Rent
        double prorated = 0.0;
        if (req.isProrateRent()) {
            prorated = Math.round((tenant.getMonthlyRent() / daysInMonth) * dayOfMonth);
        }
        res.setProratedRent(prorated);

        // 3. Final Electricity Reading
        double consumed = 0;
        double elecCharge = 0;
        if (req.getFinalMeterReading() > 0) {
            List<MeterReading> pastReadings = meterReadingRepository.findByTenantIdOrderByReadingDateDesc(tenant.getId());
            double prevReading = pastReadings.isEmpty() ? 0 : pastReadings.get(0).getCurrentReading();
            consumed = Math.max(0, req.getFinalMeterReading() - prevReading);
            elecCharge = Math.round(consumed * tariff * 100.0) / 100.0;
        }
        res.setConsumedUnits(consumed);
        res.setElectricityRate(tariff);
        res.setElectricityCharges(elecCharge);

        // 4. Damage Deductions
        double damages = Math.max(0, req.getDamageDeductions());
        res.setDamageDeductions(damages);
        res.setDamageNotes(req.getDamageNotes());

        // 5. Totals
        double totalDeductions = unpaid + prorated + elecCharge + damages;
        res.setTotalDeductions(totalDeductions);
        res.setSecurityDeposit(tenant.getSecurityDeposit());

        double net = tenant.getSecurityDeposit() - totalDeductions;
        res.setNetSettlementAmount(Math.abs(net));
        res.setRefund(net >= 0);

        return res;
    }

    public TenantDto vacateConfirm(String tenantId, TenantDto.VacatePreviewRequest req, String orgId, String vacatedBy) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(tenantId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + tenantId));

        TenantDto.VacatePreviewResponse preview = previewVacate(tenantId, req, orgId);

        tenant.setStatus("VACATED");
        tenant.setEndDate(preview.getMoveOutDate());

        Tenant.VacateSettlement settlement = new Tenant.VacateSettlement();
        settlement.setMoveOutDate(preview.getMoveOutDate());
        settlement.setUnpaidBills(preview.getUnpaidBills());
        settlement.setProratedRent(preview.getProratedRent());
        settlement.setElectricityCharges(preview.getElectricityCharges());
        settlement.setFinalMeterReading(req.getFinalMeterReading());
        settlement.setDamageDeductions(preview.getDamageDeductions());
        settlement.setDamageNotes(preview.getDamageNotes());
        settlement.setTotalDeductions(preview.getTotalDeductions());
        settlement.setSecurityDepositRefundable(preview.isRefund() ? preview.getNetSettlementAmount() : 0);
        settlement.setNetSettlementAmount(preview.isRefund() ? preview.getNetSettlementAmount() : -preview.getNetSettlementAmount());
        settlement.setStatus("SETTLED");
        settlement.setVacatedBy(vacatedBy != null ? vacatedBy : "Landlord / Admin");
        settlement.setSettledAt(Instant.now().toString());

        tenant.setVacateSettlement(settlement);
        tenant.setOutstandingBalance(preview.isRefund() ? 0 : preview.getNetSettlementAmount());
        Tenant savedTenant = tenantRepository.save(tenant);

        // Check if other active occupants share this room
        List<Tenant> otherActive = tenantRepository.findByOrgIdAndRoomId(orgId, savedTenant.getRoomId()).stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()) && !t.getId().equals(savedTenant.getId()))
                .toList();

        roomRepository.findByIdAndOrgId(savedTenant.getRoomId(), orgId).ifPresent(r -> {
            if (otherActive.isEmpty()) {
                r.setOccupied(false);
                r.setCurrentTenantId(null);
                r.setCurrentTenantName(null);
            } else {
                r.setCurrentTenantId(otherActive.get(0).getId());
                r.setCurrentTenantName(otherActive.get(0).getFullName());
            }
            roomRepository.save(r);
        });

        return new TenantDto(savedTenant);
    }

    public TenantDto onboardTenant(TenantDto dto, String orgId) {
        Property property = propertyRepository.findByIdAndOrgId(dto.getPropertyId(), orgId)
                .orElseThrow(() -> new NoSuchElementException("Property not found: " + dto.getPropertyId()));

        Room room = roomRepository.findByIdAndOrgId(dto.getRoomId(), orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found: " + dto.getRoomId()));

        if (room.isOccupied()) {
            throw new IllegalStateException("Room " + room.getRoomNumber() + " is already occupied by " + room.getCurrentTenantName());
        }

        Tenant tenant = new Tenant(
                orgId,
                dto.getPropertyId(),
                property.getName(),
                dto.getRoomId(),
                room.getRoomNumber(),
                dto.getFullName(),
                dto.getPhone(),
                dto.getEmail(),
                dto.getStartDate() != null ? dto.getStartDate() : LocalDate.now().toString(),
                dto.getMonthlyRent() > 0 ? dto.getMonthlyRent() : room.getMonthlyRent(),
                dto.getSecurityDeposit()
        );
        tenant.setFloor(room.getFloor());
        tenant.setHometownAddress(dto.getHometownAddress());
        tenant.setIdProofType(dto.getIdProofType() != null ? dto.getIdProofType() : "AADHAAR");
        tenant.setIdProofNumber(dto.getIdProofNumber());
        tenant.setEmergencyContactName(dto.getEmergencyContactName());
        tenant.setEmergencyContactPhone(dto.getEmergencyContactPhone());

        Tenant savedTenant = tenantRepository.save(tenant);

        // Update room status
        room.setOccupied(true);
        room.setCurrentTenantId(savedTenant.getId());
        room.setCurrentTenantName(savedTenant.getFullName());
        roomRepository.save(room);

        return new TenantDto(savedTenant);
    }

    public TenantDto updateTenant(String id, TenantDto dto, String orgId) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + id));

        tenant.setFullName(dto.getFullName());
        tenant.setPhone(dto.getPhone());
        tenant.setEmail(dto.getEmail());
        tenant.setMonthlyRent(dto.getMonthlyRent());
        tenant.setSecurityDeposit(dto.getSecurityDeposit());
        tenant.setHometownAddress(dto.getHometownAddress());
        tenant.setIdProofType(dto.getIdProofType());
        tenant.setIdProofNumber(dto.getIdProofNumber());
        tenant.setEmergencyContactName(dto.getEmergencyContactName());
        tenant.setEmergencyContactPhone(dto.getEmergencyContactPhone());

        Tenant savedTenant = tenantRepository.save(tenant);

        roomRepository.findByIdAndOrgId(savedTenant.getRoomId(), orgId).ifPresent(r -> {
            r.setCurrentTenantName(savedTenant.getFullName());
            roomRepository.save(r);
        });

        return new TenantDto(savedTenant);
    }

    public TenantDto putOnNotice(String id, String orgId) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found with id: " + id));

        tenant.setStatus("NOTICE");
        Tenant savedTenant = tenantRepository.save(tenant);
        return new TenantDto(savedTenant);
    }

    public TenantDto vacateTenant(String id, String orgId) {
        TenantDto.VacatePreviewRequest req = new TenantDto.VacatePreviewRequest();
        req.setMoveOutDate(LocalDate.now().toString());
        return vacateConfirm(id, req, orgId, "Landlord / Admin");
    }
}
