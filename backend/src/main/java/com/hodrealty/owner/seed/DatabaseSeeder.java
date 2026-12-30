package com.hodrealty.owner.seed;

import com.hodrealty.owner.dto.PropertyDto;
import com.hodrealty.owner.entity.*;
import com.hodrealty.owner.repository.*;
import com.hodrealty.owner.service.PropertyService;
import com.hodrealty.security.entity.User;
import com.hodrealty.security.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSeeder.class);

    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final RoomRepository roomRepository;
    private final TenantRepository tenantRepository;
    private final BillRepository billRepository;
    private final RoomMeterRepository roomMeterRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final PaymentRepository paymentRepository;
    private final PropertyService propertyService;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(
            OrganizationRepository organizationRepository,
            UserRepository userRepository,
            PropertyRepository propertyRepository,
            RoomRepository roomRepository,
            TenantRepository tenantRepository,
            BillRepository billRepository,
            RoomMeterRepository roomMeterRepository,
            MeterReadingRepository meterReadingRepository,
            PaymentRepository paymentRepository,
            PropertyService propertyService,
            PasswordEncoder passwordEncoder) {
        this.organizationRepository = organizationRepository;
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.roomRepository = roomRepository;
        this.tenantRepository = tenantRepository;
        this.billRepository = billRepository;
        this.roomMeterRepository = roomMeterRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.paymentRepository = paymentRepository;
        this.propertyService = propertyService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        try {
            Organization org;
            if (organizationRepository.count() == 0) {
                log.info("Initializing HOD Realty organization...");
                org = new Organization("House Of Dreams Realty", "HOD-001", "PRO", 100);
                org = organizationRepository.save(org);
            } else {
                org = organizationRepository.findAll().get(0);
                if (org.getRoomQuota() < 100) {
                    org.setRoomQuota(100);
                    org = organizationRepository.save(org);
                }
            }

            if (userRepository.count() == 0) {
                String defaultPassword = passwordEncoder.encode("Password@123");
                User owner = new User(org.getId(), "vikram@hodrealty.in", defaultPassword, "Vikram Malhotra", "+91 98111 22233", "OWNER");
                User manager = new User(org.getId(), "sneha@hodrealty.in", defaultPassword, "Sneha Patel", "+91 98222 33344", "MANAGER");
                User caretaker = new User(org.getId(), "ramesh@hodrealty.in", defaultPassword, "Ramesh Kumar", "+91 98333 44455", "CARETAKER");
                userRepository.saveAll(List.of(owner, manager, caretaker));
            }

            Set<String> existingNames = propertyRepository.findByOrgId(org.getId()).stream()
                    .map(p -> p.getName() != null ? p.getName().trim().toLowerCase() : "")
                    .collect(Collectors.toSet());

            // Property 1: Chota Makan PG (3 floors, 2 rooms/floor = 6 vacant rooms)
            if (!existingNames.contains("chota makan pg")) {
                PropertyDto.CreatePropertyWithRoomsRequest chotaMakan = new PropertyDto.CreatePropertyWithRoomsRequest();
                chotaMakan.setName("Chota Makan PG");
                chotaMakan.setAddress("Configuration Pending");
                chotaMakan.setPropertyType("PG");
                chotaMakan.setThemeKey("ocean-teal");
                chotaMakan.setFloorsCount(3);
                chotaMakan.setFloorConfigs(List.of(
                        floor(0, "Ground Floor", 2, "G"),
                        floor(1, "First Floor", 2, "1"),
                        floor(2, "Second Floor", 2, "2")
                ));
                propertyService.createPropertyWithRooms(chotaMakan, org.getId());
                log.info("Initialized Property 1: Chota Makan PG (6 vacant rooms)");
            }

            // Property 2: Suresh Devi PG (5 floors: 11+11+11+11+3 = 47 vacant rooms)
            if (!existingNames.contains("suresh devi pg")) {
                PropertyDto.CreatePropertyWithRoomsRequest sureshDevi = new PropertyDto.CreatePropertyWithRoomsRequest();
                sureshDevi.setName("Suresh Devi PG");
                sureshDevi.setAddress("Configuration Pending");
                sureshDevi.setPropertyType("PG");
                sureshDevi.setThemeKey("royal-blue");
                sureshDevi.setFloorsCount(5);
                sureshDevi.setFloorConfigs(List.of(
                        floor(0, "Ground Floor", 11, "G"),
                        floor(1, "First Floor", 11, "1"),
                        floor(2, "Second Floor", 11, "2"),
                        floor(3, "Third Floor", 11, "3"),
                        floor(4, "Fourth Floor", 3, "4")
                ));
                propertyService.createPropertyWithRooms(sureshDevi, org.getId());
                log.info("Initialized Property 2: Suresh Devi PG (47 vacant rooms)");
            }

            // Ensure default maintenance & electricity charges and seed sample tenants, previous dues, and initial meter readings for these two properties only
            List<Property> props = propertyRepository.findByOrgId(org.getId());
            for (Property prop : props) {
                boolean updated = false;
                if (prop.getElectricityRatePerUnit() <= 0) {
                    prop.setElectricityRatePerUnit(10.0);
                    updated = true;
                }
                if (prop.getCleaningCharges() <= 0) {
                    prop.setCleaningCharges(200.0);
                    updated = true;
                }
                if (prop.getWaterCharges() <= 0) {
                    prop.setWaterCharges(300.0);
                    updated = true;
                }
                if (prop.getDefaultRentDueDay() <= 0) {
                    prop.setDefaultRentDueDay(5);
                    updated = true;
                }
                if (updated) {
                    propertyRepository.save(prop);
                }
            }

            if (tenantRepository.findByOrgId(org.getId()).isEmpty()) {
                seedSampleDataForTwoProperties(org.getId(), props);
            }
        } catch (Exception e) {
            log.warn("DatabaseSeeder skipped or failed: {}", e.getMessage());
        }
    }

    private void seedSampleDataForTwoProperties(String orgId, List<Property> props) {
        Property chotaMakan = props.stream()
                .filter(p -> "chota makan pg".equalsIgnoreCase(p.getName() != null ? p.getName().trim() : ""))
                .findFirst().orElse(null);
        Property sureshDevi = props.stream()
                .filter(p -> "suresh devi pg".equalsIgnoreCase(p.getName() != null ? p.getName().trim() : ""))
                .findFirst().orElse(null);

        YearMonth currentYm = YearMonth.now();
        YearMonth prev1 = currentYm.minusMonths(1);
        YearMonth prev2 = currentYm.minusMonths(2);
        YearMonth next1 = currentYm.plusMonths(1);

        if (chotaMakan != null) {
            seedRoomWithTenant(orgId, chotaMakan, "G01", "Rahul Sharma", "+91 98101 11223", "rahul.sharma@example.com",
                    prev2.atDay(1).toString(), 5000, 10000, 1250, 1150, "MTR-CM-G01",
                    List.of(
                            new BillSpec(prev2, 5000, 500, 0, "OVERDUE"),
                            new BillSpec(prev1, 5000, 500, 3000, "PARTIAL")
                    ), false);

            seedRoomWithTenant(orgId, chotaMakan, "G02", "Priya Verma", "+91 98102 22334", "priya.verma@example.com",
                    prev2.atDay(1).toString(), 5000, 10000, 980, 980, "MTR-CM-G02",
                    List.of(
                            new BillSpec(prev1, 5000, 500, 5500, "PAID"),
                            new BillSpec(currentYm, 5000, 500, 5500, "PAID")
                    ), false);

            seedRoomWithTenant(orgId, chotaMakan, "101", "Amit Patel", "+91 98103 33445", "amit.patel@example.com",
                    prev2.atDay(1).toString(), 6000, 12000, 2140, 2040, "MTR-CM-101",
                    List.of(
                            new BillSpec(prev1, 6000, 500, 0, "OVERDUE")
                    ), false);

            seedVacantMeter(orgId, chotaMakan, "102", 450, "MTR-CM-102");
            seedVacantMeter(orgId, chotaMakan, "201", 320, "MTR-CM-201");
            seedVacantMeter(orgId, chotaMakan, "202", 110, "MTR-CM-202");
        }

        if (sureshDevi != null) {
            seedRoomWithTenant(orgId, sureshDevi, "G01", "Vikram Singh", "+91 98201 11223", "vikram.singh@example.com",
                    prev2.atDay(1).toString(), 5500, 11000, 1840, 1720, "MTR-SD-G01",
                    List.of(
                            new BillSpec(prev1, 5500, 500, 0, "OVERDUE")
                    ), false);

            seedRoomWithTenant(orgId, sureshDevi, "G02", "Neha Gupta", "+91 98202 22334", "neha.gupta@example.com",
                    prev2.atDay(1).toString(), 5500, 11000, 1120, 1120, "MTR-SD-G02",
                    List.of(
                            new BillSpec(prev1, 5500, 500, 6000, "PAID"),
                            new BillSpec(currentYm, 5500, 500, 6000, "PAID")
                    ), false);

            seedRoomWithTenant(orgId, sureshDevi, "101", "Rohan Das", "+91 98203 33445", "rohan.das@example.com",
                    prev2.atDay(1).toString(), 6000, 12000, 2410, 2310, "MTR-SD-101",
                    List.of(
                            new BillSpec(prev1, 6000, 500, 3000, "PARTIAL")
                    ), false);

            seedRoomWithTenant(orgId, sureshDevi, "102", "Sneha Iyer", "+91 98204 44556", "sneha.iyer@example.com",
                    prev2.atDay(1).toString(), 6000, 12000, 890, 890, "MTR-SD-102",
                    List.of(
                            new BillSpec(prev1, 6000, 500, 6500, "PAID"),
                            new BillSpec(currentYm, 6000, 500, 6500, "PAID")
                    ), true);

            seedVacantMeter(orgId, sureshDevi, "201", 600, "MTR-SD-201");
            seedVacantMeter(orgId, sureshDevi, "301", 420, "MTR-SD-301");
            seedVacantMeter(orgId, sureshDevi, "401", 150, "MTR-SD-401");
        }

        log.info("Seeded sample tenants, previous months' outstanding bills, and initial meter readings for Chota Makan PG & Suresh Devi PG.");
    }

    private record BillSpec(YearMonth ym, double rent, double maint, double paid, String status) {}

    private void seedRoomWithTenant(String orgId, Property prop, String roomNumber,
                                    String fullName, String phone, String email, String startDate,
                                    double monthlyRent, double deposit,
                                    double meterReading, double paidThrough, String meterNum,
                                    List<BillSpec> bills, boolean seedNextMonthAdvance) {
        Optional<Room> roomOpt = roomRepository.findByOrgIdAndPropertyIdAndRoomNumber(orgId, prop.getId(), roomNumber);
        if (roomOpt.isEmpty()) return;
        Room room = roomOpt.get();
        room.setMonthlyRent(monthlyRent);

        Tenant tenant = new Tenant(orgId, prop.getId(), prop.getName(), room.getId(), room.getRoomNumber(),
                fullName, phone, email, startDate, monthlyRent, deposit);
        tenant.setRentDueDay(5);

        double totalOutstanding = 0;
        for (BillSpec bs : bills) {
            totalOutstanding += Math.max(0, (bs.rent + bs.maint) - bs.paid);
        }
        tenant.setOutstandingBalance(totalOutstanding);
        tenant = tenantRepository.save(tenant);

        room.setOccupied(true);
        room.setCurrentTenantId(tenant.getId());
        room.setCurrentTenantName(tenant.getFullName());
        roomRepository.save(room);

        seedMeterAndReading(orgId, prop, room, tenant, meterReading, paidThrough, meterNum);

        for (BillSpec bs : bills) {
            String inv = String.format("INV-%s-%s-%s", prop.getName().substring(0, 2).toUpperCase(), roomNumber, bs.ym.toString().replace("-", ""));
            Bill bill = new Bill(orgId, inv, tenant.getId(), tenant.getFullName(),
                    prop.getId(), prop.getName(), room.getId(), room.getRoomNumber(),
                    bs.ym.toString(), bs.ym.atDay(5).toString(), bs.rent, 0, prop.getElectricityRatePerUnit(), 0,
                    bs.maint, "Sweeper & Water Maintenance");
            bill.setAmountPaid(bs.paid);
            bill.setBalanceDue(Math.max(0, (bs.rent + bs.maint) - bs.paid));
            bill.setStatus(bs.status);
            billRepository.save(bill);

            if (bs.paid > 0) {
                long cnt = paymentRepository.countByOrgId(orgId) + 1;
                Payment p = new Payment(orgId, String.format("HOD-SEED-%04d", cnt),
                        tenant.getId(), tenant.getFullName(), prop.getId(), prop.getName(),
                        room.getId(), room.getRoomNumber(), bill.getId(), bs.paid,
                        "UPI", "UTR" + cnt, bs.ym.atDay(6).toString(), "Sample payment");
                p.setFloor(room.getFloor());
                p.setRentAmount(Math.min(bs.paid, bs.rent));
                double rem = Math.max(0, bs.paid - bs.rent);
                p.setCleaningAmount(Math.min(rem, prop.getCleaningCharges()));
                p.setWaterAmount(Math.max(0, rem - p.getCleaningAmount()));
                p.setMaintenanceAmount(p.getCleaningAmount() + p.getWaterAmount());
                p.setPropertyAddress(prop.getAddress());
                p.setPropertyThemeKey(prop.getThemeKey());
                paymentRepository.save(p);
            }
        }

        if (seedNextMonthAdvance) {
            YearMonth nextYm = YearMonth.now().plusMonths(1);
            String label = nextYm.format(DateTimeFormatter.ofPattern("MMMM yyyy"));
            long cnt = paymentRepository.countByOrgId(orgId) + 1;
            double advTotal = monthlyRent + prop.getCleaningCharges() + prop.getWaterCharges();
            Payment advPay = new Payment(orgId, String.format("HOD-SEED-%04d", cnt),
                    tenant.getId(), tenant.getFullName(), prop.getId(), prop.getName(),
                    room.getId(), room.getRoomNumber(), null, advTotal,
                    "UPI", "UTR-ADV-" + cnt, LocalDate.now().toString(), "Sample advance rent for " + label);
            advPay.setFloor(room.getFloor());
            advPay.setAllocationType("ADVANCE_RENT");
            advPay.setAdvanceAmount(advTotal);
            advPay.setRentAmount(monthlyRent);
            advPay.setCleaningAmount(prop.getCleaningCharges());
            advPay.setWaterAmount(prop.getWaterCharges());
            advPay.setMaintenanceAmount(prop.getCleaningCharges() + prop.getWaterCharges());
            advPay.setAdvanceAllocations(List.of(new Payment.AdvanceMonthAllocation(
                    nextYm.toString(), label, monthlyRent, prop.getCleaningCharges(), prop.getWaterCharges(), advTotal)));
            advPay.setRentalPeriod("Advance: " + label);
            advPay.setPropertyAddress(prop.getAddress());
            advPay.setPropertyThemeKey(prop.getThemeKey());
            paymentRepository.save(advPay);
        }
    }

    private void seedVacantMeter(String orgId, Property prop, String roomNumber, double reading, String meterNum) {
        roomRepository.findByOrgIdAndPropertyIdAndRoomNumber(orgId, prop.getId(), roomNumber).ifPresent(room -> {
            seedMeterAndReading(orgId, prop, room, null, reading, reading, meterNum);
        });
    }

    private void seedMeterAndReading(String orgId, Property prop, Room room, Tenant tenant,
                                     double currentReading, double paidThrough, String meterNum) {
        List<RoomMeter> existingMeters = roomMeterRepository.findByOrgIdAndRoomIdOrderByCreatedAtDesc(orgId, room.getId());
        RoomMeter meter = existingMeters.stream().filter(m -> "ACTIVE".equalsIgnoreCase(m.getStatus())).findFirst().orElse(null);
        if (meter == null) {
            meter = new RoomMeter();
            meter.setOrgId(orgId);
            meter.setPropertyId(prop.getId());
            meter.setRoomId(room.getId());
            meter.setMeterNumber(meterNum);
            meter.setInitialReading(0);
            meter.setInstallationDate(LocalDate.now().minusMonths(3).toString());
            meter.setStatus("ACTIVE");
        }
        meter.setCurrentReading(currentReading);
        meter.setPaidThroughReading(paidThrough);
        meter = roomMeterRepository.save(meter);

        MeterReading mr = new MeterReading();
        mr.setOrgId(orgId);
        mr.setPropertyId(prop.getId());
        mr.setPropertyName(prop.getName());
        mr.setRoomId(room.getId());
        mr.setRoomNumber(room.getRoomNumber());
        if (tenant != null) {
            mr.setTenantId(tenant.getId());
            mr.setTenantName(tenant.getFullName());
        }
        mr.setMeterId(meter.getId());
        mr.setMeterNumber(meter.getMeterNumber());
        mr.setReadingDate(LocalDate.now().minusDays(2).toString());
        mr.setPreviousReading(paidThrough);
        mr.setCurrentReading(currentReading);
        mr.setUnitsConsumed(Math.max(0, currentReading - paidThrough));
        mr.setRatePerUnit(prop.getElectricityRatePerUnit());
        mr.setTotalAmount(Math.max(0, currentReading - paidThrough) * prop.getElectricityRatePerUnit());
        meterReadingRepository.save(mr);
    }

    private PropertyDto.FloorRoomConfig floor(int num, String name, int count, String prefix) {
        PropertyDto.FloorRoomConfig cfg = new PropertyDto.FloorRoomConfig();
        cfg.setFloorNumber(num);
        cfg.setFloorName(name);
        cfg.setRoomCount(count);
        cfg.setPrefix(prefix);
        cfg.setStartingNumber(1);
        cfg.setPadding(2);
        cfg.setRoomType("SINGLE");
        cfg.setDefaultRent(5000.0);
        return cfg;
    }
}
