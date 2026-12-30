package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.entity.Complaint;
import com.hodrealty.owner.repository.ComplaintRepository;
import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.owner.dto.PropertyDto;
import com.hodrealty.owner.dto.RoomDto;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.RoomMeter;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final PropertyRepository propertyRepository;
    private final OrganizationRepository organizationRepository;
    private final TenantRepository tenantRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final ComplaintRepository complaintRepository;
    private final MeterReadingRepository meterReadingRepository;

    @org.springframework.beans.factory.annotation.Autowired(required = false)
    private MeterReadingService meterReadingService;

    public RoomService(
            RoomRepository roomRepository,
            PropertyRepository propertyRepository,
            OrganizationRepository organizationRepository,
            TenantRepository tenantRepository,
            BillRepository billRepository,
            PaymentRepository paymentRepository,
            ComplaintRepository complaintRepository) {
        this(roomRepository, propertyRepository, organizationRepository, tenantRepository, billRepository, paymentRepository, complaintRepository, null);
    }

    @org.springframework.beans.factory.annotation.Autowired
    public RoomService(
            RoomRepository roomRepository,
            PropertyRepository propertyRepository,
            OrganizationRepository organizationRepository,
            TenantRepository tenantRepository,
            BillRepository billRepository,
            PaymentRepository paymentRepository,
            ComplaintRepository complaintRepository,
            MeterReadingRepository meterReadingRepository) {
        this.roomRepository = roomRepository;
        this.propertyRepository = propertyRepository;
        this.organizationRepository = organizationRepository;
        this.tenantRepository = tenantRepository;
        this.billRepository = billRepository;
        this.paymentRepository = paymentRepository;
        this.complaintRepository = complaintRepository;
        this.meterReadingRepository = meterReadingRepository;
    }

    public List<RoomDto> getRooms(String orgId, String propertyId, boolean showArchived) {
        List<Room> rooms;
        if (propertyId != null && !propertyId.isBlank()) {
            rooms = showArchived
                    ? roomRepository.findByOrgIdAndPropertyId(orgId, propertyId)
                    : roomRepository.findByOrgIdAndPropertyIdAndArchived(orgId, propertyId, false);
        } else {
            rooms = showArchived
                    ? roomRepository.findByOrgId(orgId)
                    : roomRepository.findByOrgIdAndArchived(orgId, false);
        }

        Map<String, String> propertyNames = propertyRepository.findByOrgId(orgId).stream()
                .collect(Collectors.toMap(Property::getId, Property::getName));

        Map<String, List<Tenant>> activeTenantsByRoom = tenantRepository.findByOrgIdAndStatus(orgId, "ACTIVE").stream()
                .filter(t -> t.getRoomId() != null)
                .collect(Collectors.groupingBy(Tenant::getRoomId));

        Map<String, Double> latestReadingByRoom = new java.util.HashMap<>();
        if (meterReadingRepository != null) {
            for (MeterReading mr : meterReadingRepository.findByOrgIdOrderByReadingDateDesc(orgId)) {
                if (mr.getRoomId() != null) {
                    latestReadingByRoom.putIfAbsent(mr.getRoomId(), mr.getCurrentReading());
                }
            }
        }

        return rooms.stream().map(r -> {
            RoomDto dto = new RoomDto(r);
            dto.setPropertyName(propertyNames.getOrDefault(r.getPropertyId(), "Unknown Property"));
            dto.setLatestMeterReading(latestReadingByRoom.get(r.getId()));
            List<Tenant> roomTenants = activeTenantsByRoom.getOrDefault(r.getId(), List.of());
            if (!roomTenants.isEmpty()) {
                dto.setOccupantsCount(roomTenants.size());
                dto.setCurrentTenantName(roomTenants.stream().map(Tenant::getFullName).collect(Collectors.joining(", ")));
                double activeRent = roomTenants.stream().mapToDouble(Tenant::getMonthlyRent).sum();
                if (activeRent > 0) {
                    dto.setApplicableRent(activeRent);
                } else if (r.getMemberRentConfig() != null && r.getMemberRentConfig().containsKey(roomTenants.size())) {
                    dto.setApplicableRent(r.getMemberRentConfig().get(roomTenants.size()));
                }
            }
            return dto;
        }).collect(Collectors.toList());
    }

    public RoomDto getRoomById(String id, String orgId) {
        Room room = roomRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found with id: " + id));

        Property property = propertyRepository.findByIdAndOrgId(room.getPropertyId(), orgId).orElse(null);
        RoomDto dto = new RoomDto(room);
        if (property != null) {
            dto.setPropertyName(property.getName());
        }
        return dto;
    }

    public RoomDto.DetailedRoomResponse getDetailedRoom(String roomId, String orgId) {
        Room room = roomRepository.findByIdAndOrgId(roomId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found: " + roomId));

        Property property = propertyRepository.findByIdAndOrgId(room.getPropertyId(), orgId).orElse(null);

        RoomDto.DetailedRoomResponse res = new RoomDto.DetailedRoomResponse();
        RoomDto roomDto = new RoomDto(room);
        if (property != null) {
            roomDto.setPropertyName(property.getName());
            res.setProperty(new PropertyDto(property));
        }
        res.setRoom(roomDto);

        // 1. Occupancy History across all tenancies (active and vacated)
        List<Tenant> occupants = tenantRepository.findByOrgIdAndRoomId(orgId, roomId);
        List<RoomDto.OccupancyHistoryItem> history = new ArrayList<>();

        double currentDues = 0;

        for (Tenant t : occupants) {
            RoomDto.OccupancyHistoryItem item = new RoomDto.OccupancyHistoryItem();
            item.setTenancyId(t.getId());
            item.setTenantName(t.getFullName());
            item.setPhone(t.getPhone());
            item.setEmail(t.getEmail());
            item.setMoveInDate(t.getStartDate());
            item.setStatus(t.getStatus());
            item.setMonthlyRent(t.getMonthlyRent());
            item.setSecurityDeposit(t.getSecurityDeposit());

            boolean isActive = "ACTIVE".equalsIgnoreCase(t.getStatus());
            if (isActive) {
                item.setMoveOutDate("Present");
                currentDues += t.getOutstandingBalance();
                item.setDepositRefundStatus("HELD");
            } else {
                item.setMoveOutDate(t.getEndDate() != null ? t.getEndDate() : "Vacated");
                item.setDepositRefundStatus("SETTLED");
            }

            // Duration calculation
            if (t.getStartDate() != null && !t.getStartDate().isBlank()) {
                try {
                    LocalDate start = LocalDate.parse(t.getStartDate());
                    LocalDate end = (t.getEndDate() != null && !t.getEndDate().isBlank() && !isActive)
                            ? LocalDate.parse(t.getEndDate())
                            : LocalDate.now();
                    Period period = Period.between(start, end);
                    int years = period.getYears();
                    int months = period.getMonths();
                    int days = period.getDays();

                    List<String> parts = new ArrayList<>();
                    if (years > 0) parts.add(years + (years == 1 ? " yr" : " yrs"));
                    if (months > 0) parts.add(months + (months == 1 ? " mo" : " mos"));
                    if (days > 0 || parts.isEmpty()) parts.add(days + (days == 1 ? " day" : " days"));
                    item.setDuration(String.join(", ", parts));
                } catch (Exception e) {
                    item.setDuration("-");
                }
            } else {
                item.setDuration("-");
            }

            // Tenant bills & payments
            List<Bill> tBills = billRepository.findByTenantIdOrderByDueDateDesc(t.getId());
            double billed = tBills.stream().mapToDouble(Bill::getTotalAmount).sum();
            item.setTotalBilled(billed);

            List<Payment> tPayments = paymentRepository.findByTenantIdOrderByPaymentDateDesc(t.getId());
            double paid = tPayments.stream().filter(p -> !"REVERSED".equalsIgnoreCase(p.getStatus())).mapToDouble(Payment::getAmount).sum();
            item.setTotalPaid(paid);
            item.setOutstandingAtMoveOut(t.getOutstandingBalance());

            history.add(item);
        }

        // Sort history: Active first, then by move-in date descending
        history.sort((a, b) -> {
            if ("Present".equalsIgnoreCase(a.getMoveOutDate())) return -1;
            if ("Present".equalsIgnoreCase(b.getMoveOutDate())) return 1;
            return (b.getMoveInDate() != null && a.getMoveInDate() != null)
                    ? b.getMoveInDate().compareTo(a.getMoveInDate()) : 0;
        });

        res.setOccupancyHistory(history);
        res.setCurrentOutstandingDues(currentDues);

        // 2. Room Bills
        List<Bill> bills = billRepository.findByOrgIdAndRoomIdOrderByDueDateDesc(orgId, roomId);
        res.setBills(bills);

        // 3. Room Payments & Lifetime Collection Breakup
        List<Payment> payments = paymentRepository.findByOrgIdAndRoomIdOrderByPaymentDateDesc(orgId, roomId);
        res.setPayments(payments);

        double lifetimeTotal = 0.0;
        double rentSum = 0.0;
        double cleaningSum = 0.0;
        double waterSum = 0.0;
        double elecSum = 0.0;
        double otherSum = 0.0;

        for (Payment p : payments) {
            if (p.isReversed() || "REVERSED".equalsIgnoreCase(p.getStatus()) || "VOIDED".equalsIgnoreCase(p.getStatus())) {
                continue;
            }
            lifetimeTotal += p.getAmount();
            if (p.getAllocations() != null && !p.getAllocations().isEmpty()) {
                for (Payment.AllocationItem item : p.getAllocations()) {
                    String type = item.getChargeType() != null ? item.getChargeType().toUpperCase() : "";
                    double amt = item.getAllocatedAmount();
                    if ("RENT".equals(type)) rentSum += amt;
                    else if ("CLEANING".equals(type) || "SWEEPER".equals(type)) cleaningSum += amt;
                    else if ("WATER".equals(type)) waterSum += amt;
                    else if ("ELECTRICITY".equals(type)) elecSum += amt;
                    else if ("MAINTENANCE".equals(type)) cleaningSum += amt;
                    else otherSum += amt;
                }
            } else {
                rentSum += p.getAmount();
            }
        }
        res.setTotalCollectedTillDate(Math.round(lifetimeTotal * 100.0) / 100.0);
        java.util.Map<String, Double> breakup = new java.util.LinkedHashMap<>();
        breakup.put("RENT", Math.round(rentSum * 100.0) / 100.0);
        breakup.put("CLEANING", Math.round(cleaningSum * 100.0) / 100.0);
        breakup.put("WATER", Math.round(waterSum * 100.0) / 100.0);
        breakup.put("ELECTRICITY", Math.round(elecSum * 100.0) / 100.0);
        breakup.put("OTHER", Math.round(otherSum * 100.0) / 100.0);
        res.setLifetimeCollectionBreakup(breakup);

        // 4. Room Complaints
        List<Complaint> complaints = complaintRepository.findByOrgIdAndRoomIdOrderByCreatedAtDesc(orgId, roomId);
        res.setMaintenanceRequests(complaints);

        // 5. Room Meter Readings History & Meters
        List<MeterReading> readings = meterReadingRepository != null
                ? meterReadingRepository.findByOrgIdOrderByReadingDateDesc(orgId).stream()
                        .filter(mr -> roomId.equals(mr.getRoomId()))
                        .toList()
                : List.of();
        res.setMeterReadings(readings);

        if (meterReadingService != null) {
            List<RoomMeter> meters = meterReadingService.listMetersForRoom(orgId, roomId);
            res.setMeters(meters);
            meters.stream().filter(m -> "ACTIVE".equalsIgnoreCase(m.getStatus())).findFirst()
                    .ifPresent(active -> {
                        res.setActiveMeter(active);
                        roomDto.setLatestMeterReading(active.getCurrentReading());
                    });
        } else if (!readings.isEmpty()) {
            roomDto.setLatestMeterReading(readings.get(0).getCurrentReading());
        }

        // Enrich applicable rent & occupant count from active tenants
        List<Tenant> activeOccupants = occupants.stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()) || "NOTICE".equalsIgnoreCase(t.getStatus()))
                .toList();
        if (!activeOccupants.isEmpty()) {
            roomDto.setOccupantsCount(activeOccupants.size());
            roomDto.setCurrentTenantName(activeOccupants.stream().map(Tenant::getFullName).collect(Collectors.joining(", ")));
            double agreed = activeOccupants.stream().mapToDouble(Tenant::getMonthlyRent).sum();
            roomDto.setApplicableRent(agreed > 0 ? agreed : roomDto.getMonthlyRent());
        }

        return res;
    }

    public RoomDto createRoom(RoomDto dto, String orgId) {
        Property property = propertyRepository.findByIdAndOrgId(dto.getPropertyId(), orgId)
                .orElseThrow(() -> new NoSuchElementException("Property not found: " + dto.getPropertyId()));

        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new NoSuchElementException("Organization not found: " + orgId));

        long currentRooms = roomRepository.countByOrgId(orgId);
        if (currentRooms >= org.getRoomQuota()) {
            throw new IllegalStateException("Room limit reached for subscription tier " + org.getPlan() +
                    " (" + org.getRoomQuota() + " rooms). Please upgrade your subscription.");
        }

        if (roomRepository.findByOrgIdAndPropertyIdAndRoomNumber(orgId, dto.getPropertyId(), dto.getRoomNumber()).isPresent()) {
            throw new IllegalArgumentException("Room number " + dto.getRoomNumber() + " already exists in this property");
        }

        Room room = new Room(
                orgId,
                dto.getPropertyId(),
                dto.getRoomNumber(),
                dto.getFloor() != null ? dto.getFloor() : "Ground Floor",
                dto.getRoomType(),
                dto.getMonthlyRent()
        );

        room = roomRepository.save(room);

        RoomDto result = new RoomDto(room);
        result.setPropertyName(property.getName());
        return result;
    }

    public RoomDto updateRoom(String id, RoomDto dto, String orgId) {
        Room room = roomRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found with id: " + id));

        if (dto.getRoomNumber() != null && !dto.getRoomNumber().isBlank()
                && !dto.getRoomNumber().equals(room.getRoomNumber())) {
            roomRepository.findByOrgIdAndPropertyIdAndRoomNumber(orgId, room.getPropertyId(), dto.getRoomNumber())
                    .ifPresent(existing -> {
                        if (!existing.getId().equals(id)) {
                            throw new IllegalArgumentException("Room number " + dto.getRoomNumber() + " already exists in this property");
                        }
                    });
            room.setRoomNumber(dto.getRoomNumber().trim());
        }
        if (dto.getFloor() != null && !dto.getFloor().isBlank()) {
            room.setFloor(dto.getFloor());
        }
        if (dto.getRoomType() != null && !dto.getRoomType().isBlank()) {
            room.setRoomType(dto.getRoomType());
        }
        if (dto.getMonthlyRent() > 0) {
            room.setMonthlyRent(dto.getMonthlyRent());
        }
        if (dto.getMemberRentConfig() != null) {
            room.setMemberRentConfig(dto.getMemberRentConfig());
        }

        room = roomRepository.save(room);
        return new RoomDto(room);
    }

    public RoomDto toggleArchive(String id, String orgId) {
        Room room = roomRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found with id: " + id));

        room.setArchived(!room.isArchived());
        room = roomRepository.save(room);
        return new RoomDto(room);
    }
}
