package com.hodrealty;

import com.hodrealty.owner.dto.MeterReadingDto;
import com.hodrealty.owner.dto.PaymentDto;
import com.hodrealty.owner.dto.PropertyDto;
import com.hodrealty.owner.dto.RoomDto;
import com.hodrealty.owner.entity.*;
import com.hodrealty.owner.repository.*;
import com.hodrealty.owner.service.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CollectionAndMeterEnhancementsTest {

    @Mock private PaymentRepository paymentRepository;
    @Mock private BillRepository billRepository;
    @Mock private TenantRepository tenantRepository;
    @Mock private RoomRepository roomRepository;
    @Mock private PropertyRepository propertyRepository;
    @Mock private RoomMeterRepository roomMeterRepository;
    @Mock private MeterReadingRepository meterReadingRepository;
    @Mock private OrganizationRepository organizationRepository;
    @Mock private ComplaintRepository complaintRepository;
    @Mock private ExpenseRepository expenseRepository;

    private PaymentService paymentService;
    private MeterReadingService meterReadingService;
    private PropertyService propertyService;
    private RoomService roomService;
    private ReportingService reportingService;

    @BeforeEach
    void setUp() {
        meterReadingService = new MeterReadingService(
                meterReadingRepository, roomRepository, propertyRepository, tenantRepository, roomMeterRepository);

        paymentService = new PaymentService(paymentRepository, billRepository, tenantRepository, roomRepository);
        ReflectionTestUtils.setField(paymentService, "propertyRepository", propertyRepository);
        ReflectionTestUtils.setField(paymentService, "roomMeterRepository", roomMeterRepository);
        ReflectionTestUtils.setField(paymentService, "meterReadingRepository", meterReadingRepository);
        ReflectionTestUtils.setField(paymentService, "meterReadingService", meterReadingService);

        propertyService = new PropertyService(propertyRepository, roomRepository, organizationRepository);
        roomService = new RoomService(roomRepository, propertyRepository, organizationRepository,
                tenantRepository, billRepository, paymentRepository, complaintRepository, meterReadingRepository);
        ReflectionTestUtils.setField(roomService, "meterReadingService", meterReadingService);

        reportingService = new ReportingService(paymentRepository, billRepository, tenantRepository,
                roomRepository, propertyRepository, expenseRepository);
    }

    @Test
    @DisplayName("Collection breakup: Rent -> Sweeper -> Water -> Electricity units & reading impact")
    void testCollectionBreakupAndElectricityCalculation() {
        Property prop = new Property("org-1", "Balaji PG", "Addr", "PG", 1, 10.0, 5);
        prop.setId("prop-1");
        prop.setCleaningCharges(200.0);
        prop.setWaterCharges(300.0);

        Room room = new Room("org-1", "prop-1", "101", "First Floor", "SINGLE", 5000.0);
        room.setId("room-1");
        room.setOccupied(true);
        room.setCurrentTenantId("t-1");

        Tenant tenant = new Tenant("org-1", "prop-1", "Balaji PG", "room-1", "101",
                "Aarav", "9876543210", "a@test.com", "2026-01-01", 5000.0, 10000.0);
        tenant.setId("t-1");
        tenant.setOutstandingBalance(6500.0);

        RoomMeter activeMeter = new RoomMeter("org-1", "prop-1", "room-1", "MTR-101-01", 0.0, "2026-01-01");
        activeMeter.setId("m-1");
        activeMeter.setCurrentReading(1250.0);
        activeMeter.setPaidThroughReading(1250.0);

        when(tenantRepository.findByIdAndOrgId("t-1", "org-1")).thenReturn(Optional.of(tenant));
        when(roomRepository.findById("room-1")).thenReturn(Optional.of(room));
        when(propertyRepository.findByIdAndOrgId("prop-1", "org-1")).thenReturn(Optional.of(prop));
        when(roomMeterRepository.findFirstByOrgIdAndRoomIdAndStatus("org-1", "room-1", "ACTIVE"))
                .thenReturn(Optional.of(activeMeter));
        when(billRepository.findByTenantIdAndStatusInOrderByDueDateAsc(eq("t-1"), anyList())).thenReturn(List.of());
        when(paymentRepository.findByTenantIdOrderByPaymentDateDesc("t-1")).thenReturn(List.of());

        PaymentDto.AllocationPreviewRequest prevReq = new PaymentDto.AllocationPreviewRequest();
        prevReq.setRoomId("room-1");
        prevReq.setTenantId("t-1");
        prevReq.setAmount(6500.0);

        PaymentDto.AllocationPreviewResponse preview = paymentService.previewAllocation(prevReq, "org-1");

        assertEquals(5000.0, preview.getRentAmount());
        assertEquals(200.0, preview.getCleaningAmount());
        assertEquals(300.0, preview.getWaterAmount());
        assertEquals(1000.0, preview.getElectricityAmount());
        assertEquals(100.0, preview.getElectricityUnits());
        assertEquals(1250.0, preview.getPreviousReading());
        assertEquals(1350.0, preview.getCalculatedNewReading());

        // Preview must not mutate meter
        assertEquals(1250.0, activeMeter.getPaidThroughReading());
        assertEquals(1250.0, activeMeter.getCurrentReading());
    }

    @Test
    @DisplayName("Duplicate payment submission prevented by idempotencyKey")
    void testDuplicatePaymentPrevention() {
        Payment existing = new Payment();
        existing.setId("pay-existing");
        existing.setAmount(5000.0);
        when(paymentRepository.findByOrgIdAndIdempotencyKey("org-1", "idem-123")).thenReturn(Optional.of(existing));

        PaymentDto.RecordRequest req = new PaymentDto.RecordRequest();
        req.setTenantId("t-1");
        req.setAmount(5000.0);
        req.setIdempotencyKey("idem-123");

        Payment res = paymentService.recordPayment(req, "org-1", "u-1", "Vikram");
        assertEquals("pay-existing", res.getId());
        verify(paymentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Max 5 floors validation and custom room numbers")
    void testMaxFiveFloorsAndCustomRoomNumbers() {
        Organization org = new Organization("HOD", "HOD-1", "PRO", 100);
        org.setId("org-1");
        when(organizationRepository.findById("org-1")).thenReturn(Optional.of(org));

        PropertyDto.CreatePropertyWithRoomsRequest tooManyFloors = new PropertyDto.CreatePropertyWithRoomsRequest();
        tooManyFloors.setName("Big PG");
        tooManyFloors.setAddress("Addr");
        tooManyFloors.setFloorConfigs(List.of(
                new PropertyDto.FloorRoomConfig(), new PropertyDto.FloorRoomConfig(),
                new PropertyDto.FloorRoomConfig(), new PropertyDto.FloorRoomConfig(),
                new PropertyDto.FloorRoomConfig(), new PropertyDto.FloorRoomConfig()
        ));
        assertThrows(IllegalArgumentException.class,
                () -> propertyService.createPropertyWithRooms(tooManyFloors, "org-1"));

        // Custom room numbers
        when(roomRepository.countByOrgId("org-1")).thenReturn(0L);
        when(propertyRepository.save(any(Property.class))).thenAnswer(inv -> {
            Property p = inv.getArgument(0);
            p.setId("prop-custom");
            return p;
        });
        when(roomRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
        when(roomRepository.findByOrgIdAndPropertyIdAndArchived("org-1", "prop-custom", false)).thenReturn(List.of());

        PropertyDto.FloorRoomConfig shopFloor = new PropertyDto.FloorRoomConfig();
        shopFloor.setFloorNumber(0);
        shopFloor.setFloorName("Ground Floor");
        shopFloor.setRoomCount(2);
        shopFloor.setDefaultRent(12000.0);
        shopFloor.setCustomRoomNumbers(List.of("SHOP-01", "SHOP-02"));

        PropertyDto.CreatePropertyWithRoomsRequest customReq = new PropertyDto.CreatePropertyWithRoomsRequest();
        customReq.setName("Market Complex");
        customReq.setAddress("MG Road");
        customReq.setPropertyType("SHOP");
        customReq.setFloorConfigs(List.of(shopFloor));

        PropertyDto.CreatePropertyWithRoomsResponse res = propertyService.createPropertyWithRooms(customReq, "org-1");
        assertEquals(2, res.getRooms().size());
        assertEquals("SHOP-01", res.getRooms().get(0).getRoomNumber());
        assertEquals("SHOP-02", res.getRooms().get(1).getRoomNumber());
    }

    @Test
    @DisplayName("Matured Total Outstanding before, on, and after rent due date")
    void testMaturedOutstandingCalculation() {
        Property prop = new Property("org-1", "PG", "Addr", "PG", 1, 10.0, 10);
        prop.setId("prop-1");
        Room room = new Room("org-1", "prop-1", "101", "First Floor", "SINGLE", 5000.0);
        room.setId("room-1");
        room.setRentDueDay(10);

        Tenant tenant = new Tenant("org-1", "prop-1", "PG", "room-1", "101",
                "Aarav", "9876543210", "a@test.com", "2026-10-01", 5000.0, 10000.0);
        tenant.setId("t-1");
        tenant.setRentDueDay(10);
        tenant.setOutstandingBalance(2000.0); // Previous month outstanding

        when(propertyRepository.findByOrgId("org-1")).thenReturn(List.of(prop));
        when(roomRepository.findByOrgIdAndArchivedFalse("org-1")).thenReturn(List.of(room));
        when(tenantRepository.findByOrgId("org-1")).thenReturn(List.of(tenant));
        when(billRepository.findByOrgIdOrderByDueDateDesc("org-1")).thenReturn(List.of());
        when(paymentRepository.findByOrgIdOrderByPaymentDateDesc("org-1")).thenReturn(List.of());
        when(expenseRepository.findByOrgIdOrderByExpenseDateDesc("org-1")).thenReturn(List.of());

        // Dec 5 (before 10th due date): only ₹2,000 previous outstanding
        var dec5 = reportingService.getDashboardMetrics("org-1", "MONTHLY", 12, 2026, "1Y", LocalDate.of(2026, 12, 5));
        assertEquals(2000.0, dec5.getTotalOutstanding());

        // Dec 10 (on due date): ₹2,000 + ₹5,000 = ₹7,000
        var dec10 = reportingService.getDashboardMetrics("org-1", "MONTHLY", 12, 2026, "1Y", LocalDate.of(2026, 12, 10));
        assertEquals(7000.0, dec10.getTotalOutstanding());

        // Dec 15 (after due date): ₹7,000
        var dec15 = reportingService.getDashboardMetrics("org-1", "MONTHLY", 12, 2026, "1Y", LocalDate.of(2026, 12, 15));
        assertEquals(7000.0, dec15.getTotalOutstanding());
    }

    @Test
    @DisplayName("Lifetime room collection across multiple tenants and meter replacement")
    void testLifetimeRoomCollectionAndMeterReplacement() {
        Room room = new Room("org-1", "prop-1", "101", "First Floor", "SINGLE", 5000.0);
        room.setId("room-1");
        Property prop = new Property("org-1", "PG", "Addr", "PG", 1, 10.0, 5);
        prop.setId("prop-1");

        Payment p1 = new Payment("org-1", "R1", "t-old", "Old Tenant", "prop-1", "PG", "room-1", "101",
                null, 5500.0, "UPI", "UTR1", "2026-10-05", "");
        p1.setAllocations(List.of(
                new Payment.AllocationItem("RENT", "Rent", null, 5000, 5000, 0),
                new Payment.AllocationItem("ELECTRICITY", "Elec", null, 500, 500, 0)
        ));
        Payment p2 = new Payment("org-1", "R2", "t-new", "New Tenant", "prop-1", "PG", "room-1", "101",
                null, 5200.0, "CASH", "", "2026-12-05", "");
        p2.setAllocations(List.of(
                new Payment.AllocationItem("RENT", "Rent", null, 5000, 5000, 0),
                new Payment.AllocationItem("CLEANING", "Cleaning", null, 200, 200, 0)
        ));

        when(roomRepository.findByIdAndOrgId("room-1", "org-1")).thenReturn(Optional.of(room));
        when(propertyRepository.findByIdAndOrgId("prop-1", "org-1")).thenReturn(Optional.of(prop));
        when(tenantRepository.findByOrgIdAndRoomId("org-1", "room-1")).thenReturn(List.of());
        when(billRepository.findByOrgIdAndRoomIdOrderByDueDateDesc("org-1", "room-1")).thenReturn(List.of());
        when(paymentRepository.findByOrgIdAndRoomIdOrderByPaymentDateDesc("org-1", "room-1")).thenReturn(List.of(p2, p1));
        when(complaintRepository.findByOrgIdAndRoomIdOrderByCreatedAtDesc("org-1", "room-1")).thenReturn(List.of());
        when(meterReadingRepository.findByOrgIdOrderByReadingDateDesc("org-1")).thenReturn(List.of());

        RoomMeter active = new RoomMeter("org-1", "prop-1", "room-1", "MTR-001", 0.0, "2026-01-01");
        active.setId("m-1");
        active.setCurrentReading(4500.0);
        when(roomMeterRepository.findFirstByOrgIdAndRoomIdAndStatus("org-1", "room-1", "ACTIVE")).thenReturn(Optional.of(active));
        when(roomMeterRepository.findByOrgIdAndRoomIdOrderByCreatedAtDesc("org-1", "room-1")).thenReturn(List.of(active));

        RoomDto.DetailedRoomResponse details = roomService.getDetailedRoom("room-1", "org-1");
        assertEquals(10700.0, details.getTotalCollectedTillDate());
        assertEquals(10000.0, details.getLifetimeCollectionBreakup().get("RENT"));
        assertEquals(200.0, details.getLifetimeCollectionBreakup().get("CLEANING"));
        assertEquals(500.0, details.getLifetimeCollectionBreakup().get("ELECTRICITY"));

        // Replace meter MTR-001 (final 4650) with MTR-002 (initial 0)
        when(propertyRepository.findById("prop-1")).thenReturn(Optional.of(prop));
        when(meterReadingRepository.save(any(MeterReading.class))).thenAnswer(inv -> inv.getArgument(0));
        when(roomMeterRepository.save(any(RoomMeter.class))).thenAnswer(inv -> inv.getArgument(0));

        MeterReadingDto.ReplaceMeterRequest repReq = new MeterReadingDto.ReplaceMeterRequest();
        repReq.setFinalReading(4650.0);
        repReq.setReplacementReason("Faulty display");
        repReq.setNewMeterNumber("MTR-002");
        repReq.setInitialReading(0.0);

        meterReadingService.replaceMeter("org-1", "room-1", repReq);
        assertEquals("REPLACED", active.getStatus());
        assertEquals(4650.0, active.getFinalReading());
        assertEquals(1500.0, active.getUnpaidElectricityAmount()); // (4650 - 4500) * 10
    }
}
