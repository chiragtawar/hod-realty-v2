package com.hodrealty;

import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.entity.Expense;
import com.hodrealty.owner.repository.ComplaintRepository;
import com.hodrealty.owner.repository.ExpenseRepository;
import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.owner.dto.PropertyDto;
import com.hodrealty.owner.dto.RoomDto;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import com.hodrealty.owner.service.PropertyService;
import com.hodrealty.owner.service.RoomService;
import com.hodrealty.owner.dto.DashboardMetricsDto;
import com.hodrealty.owner.service.ReportingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class Phase1OwnerPortalTest {

    @Mock private PropertyRepository propertyRepository;
    @Mock private RoomRepository roomRepository;
    @Mock private OrganizationRepository organizationRepository;
    @Mock private TenantRepository tenantRepository;
    @Mock private BillRepository billRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private ComplaintRepository complaintRepository;
    @Mock private MeterReadingRepository meterReadingRepository;
    @Mock private ExpenseRepository expenseRepository;

    private PropertyService propertyService;
    private RoomService roomService;
    private ReportingService reportingService;

    @BeforeEach
    void setUp() {
        propertyService = new PropertyService(propertyRepository, roomRepository, organizationRepository);
        roomService = new RoomService(
                roomRepository, propertyRepository, organizationRepository,
                tenantRepository, billRepository, paymentRepository,
                complaintRepository, meterReadingRepository
        );
        reportingService = new ReportingService(
                paymentRepository, billRepository, tenantRepository,
                roomRepository, propertyRepository, expenseRepository
        );
    }

    @Test
    @DisplayName("Should auto-create Ground (G01-G04) and First Floor (101-106) rooms with cleaning & water charges")
    void testCreatePropertyWithFloorWiseRooms() {
        Organization org = new Organization("HOD", "HOD-1", "GROWTH", 50);
        org.setId("org-1");
        when(organizationRepository.findById("org-1")).thenReturn(Optional.of(org));
        when(roomRepository.countByOrgId("org-1")).thenReturn(0L);
        when(propertyRepository.save(any(Property.class))).thenAnswer(inv -> {
            Property p = inv.getArgument(0);
            p.setId("prop-1");
            return p;
        });
        when(roomRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
        when(roomRepository.findByOrgIdAndPropertyIdAndArchived("org-1", "prop-1", false)).thenReturn(List.of());

        PropertyDto.FloorRoomConfig gFloor = new PropertyDto.FloorRoomConfig();
        gFloor.setFloorNumber(0);
        gFloor.setFloorName("Ground Floor");
        gFloor.setRoomCount(4);
        gFloor.setDefaultRent(5000);

        PropertyDto.FloorRoomConfig fFloor = new PropertyDto.FloorRoomConfig();
        fFloor.setFloorNumber(1);
        fFloor.setFloorName("First Floor");
        fFloor.setRoomCount(6);
        fFloor.setDefaultRent(6000);

        PropertyDto.CreatePropertyWithRoomsRequest req = new PropertyDto.CreatePropertyWithRoomsRequest();
        req.setName("Sunrise PG");
        req.setAddress("Sector 14, Gurugram");
        req.setPropertyType("PG");
        req.setElectricityRatePerUnit(10.0);
        req.setCleaningCharges(300.0);
        req.setWaterCharges(200.0);
        req.setFloorConfigs(List.of(gFloor, fFloor));

        PropertyDto.CreatePropertyWithRoomsResponse res = propertyService.createPropertyWithRooms(req, "org-1");

        assertEquals(10, res.getRooms().size());
        assertEquals("G01", res.getRooms().get(0).getRoomNumber());
        assertEquals("G04", res.getRooms().get(3).getRoomNumber());
        assertEquals(5000.0, res.getRooms().get(0).getMonthlyRent());
        assertEquals("101", res.getRooms().get(4).getRoomNumber());
        assertEquals("106", res.getRooms().get(9).getRoomNumber());
        assertEquals(6000.0, res.getRooms().get(4).getMonthlyRent());
        assertEquals(300.0, res.getProperty().getCleaningCharges());
        assertEquals(200.0, res.getProperty().getWaterCharges());
    }

    @Test
    @DisplayName("Should only generate newly added rooms when updating property without overwriting existing room rents")
    void testUpdatePropertyGeneratesOnlyDeltaRooms() {
        Property existingProp = new Property("org-1", "Sunrise PG", "Addr", "PG", 2, 10.0, 5);
        existingProp.setId("prop-1");

        Room customRoom = new Room("org-1", "prop-1", "G01", "Ground Floor", "SINGLE", 5500.0);
        customRoom.setId("r-1");
        Room r2 = new Room("org-1", "prop-1", "G02", "Ground Floor", "SINGLE", 5000.0);
        r2.setId("r-2");

        when(propertyRepository.findByIdAndOrgId("prop-1", "org-1")).thenReturn(Optional.of(existingProp));
        when(roomRepository.findByOrgIdAndPropertyId("org-1", "prop-1")).thenReturn(List.of(customRoom, r2));
        Organization org = new Organization("HOD", "HOD-1", "GROWTH", 50);
        org.setId("org-1");
        when(organizationRepository.findById("org-1")).thenReturn(Optional.of(org));
        when(roomRepository.countByOrgId("org-1")).thenReturn(2L);
        when(roomRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));
        when(propertyRepository.save(any(Property.class))).thenAnswer(inv -> inv.getArgument(0));
        when(roomRepository.findByOrgIdAndPropertyIdAndArchived("org-1", "prop-1", false)).thenReturn(List.of(customRoom, r2));

        PropertyDto updateDto = new PropertyDto();
        updateDto.setName("Sunrise PG");
        updateDto.setAddress("Addr");
        updateDto.setPropertyType("PG");
        PropertyDto.FloorRoomConfig gFloor = new PropertyDto.FloorRoomConfig();
        gFloor.setFloorNumber(0);
        gFloor.setFloorName("Ground Floor");
        gFloor.setRoomCount(4); // increased from 2 to 4
        gFloor.setDefaultRent(5000.0);
        updateDto.setFloorConfigs(List.of(gFloor));

        propertyService.updateProperty("prop-1", updateDto, "org-1");

        verify(roomRepository, times(1)).saveAll(argThat(list -> {
            List<Room> rooms = (List<Room>) list;
            return rooms.size() == 2
                    && "G03".equals(rooms.get(0).getRoomNumber())
                    && "G04".equals(rooms.get(1).getRoomNumber());
        }));
        assertEquals(5500.0, customRoom.getMonthlyRent());
    }

    @Test
    @DisplayName("Should update member-wise rent config on Room")
    void testUpdateRoomMemberWiseRent() {
        Room room = new Room("org-1", "prop-1", "101", "First Floor", "DOUBLE", 5000.0);
        room.setId("r-101");
        when(roomRepository.findByIdAndOrgId("r-101", "org-1")).thenReturn(Optional.of(room));
        when(roomRepository.save(any(Room.class))).thenAnswer(inv -> inv.getArgument(0));

        RoomDto dto = new RoomDto();
        dto.setPropertyId("prop-1");
        dto.setRoomNumber("101");
        dto.setRoomType("DOUBLE");
        dto.setMonthlyRent(5000.0);
        dto.setMemberRentConfig(Map.of(1, 5000.0, 2, 6000.0, 3, 7000.0));

        RoomDto updated = roomService.updateRoom("r-101", dto, "org-1");
        assertEquals(6000.0, updated.getMemberRentConfig().get(2));
        assertEquals(7000.0, updated.getMemberRentConfig().get(3));
    }

    @Test
    @DisplayName("Should compute period-filtered dashboard metrics and consistent Collection vs Outstanding graph")
    void testDashboardAggregationsMonthlyAndYearly() {
        int year = LocalDate.now().getYear();
        String dateInMay = String.format("%d-05-10", year);

        Payment p1 = new Payment("org-1", "REC-1", "t1", "Aarav", "prop-1", "PG", "r1", "101",
                "b1", 7000.0, "UPI", "UTR1", dateInMay, "");
        Payment.AllocationItem aRent = new Payment.AllocationItem();
        aRent.setChargeType("RENT");
        aRent.setAllocatedAmount(5000.0);
        Payment.AllocationItem aElec = new Payment.AllocationItem();
        aElec.setChargeType("ELECTRICITY");
        aElec.setAllocatedAmount(1500.0);
        Payment.AllocationItem aMaint = new Payment.AllocationItem();
        aMaint.setChargeType("MAINTENANCE");
        aMaint.setAllocatedAmount(500.0);
        p1.setAllocations(List.of(aRent, aElec, aMaint));

        Bill b1 = new Bill("org-1", "INV-1", "t2", "Rohan", "prop-1", "PG", "r2", "102",
                year + "-05", dateInMay, 6000, 100, 10, 1000, 0, "");
        b1.setStatus("PENDING");
        b1.setBalanceDue(7000.0);

        Expense e1 = new Expense("org-1", "prop-1", "PG", "REPAIRS", 1200.0, dateInMay, "Plumbing", "Ram", "CASH");

        when(paymentRepository.findByOrgIdOrderByPaymentDateDesc("org-1")).thenReturn(List.of(p1));
        when(billRepository.findByOrgIdOrderByDueDateDesc("org-1")).thenReturn(List.of(b1));
        when(expenseRepository.findByOrgIdOrderByExpenseDateDesc("org-1")).thenReturn(List.of(e1));
        when(propertyRepository.findByOrgId("org-1")).thenReturn(List.of(new Property()));
        when(roomRepository.findByOrgIdAndArchivedFalse("org-1")).thenReturn(List.of());
        when(tenantRepository.findByOrgId("org-1")).thenReturn(List.of());

        DashboardMetricsDto monthly = reportingService.getDashboardMetrics("org-1", "MONTHLY", 5, year, "1Y");
        assertEquals(7000.0, monthly.getTotalCollection());
        assertEquals(5000.0, monthly.getRentCollection());
        assertEquals(1500.0, monthly.getElectricityCollection());
        assertEquals(500.0, monthly.getMaintenanceCollection());
        assertEquals(7000.0, monthly.getTotalOutstanding());
        assertEquals(1200.0, monthly.getTotalExpenses());
        assertEquals(5800.0, monthly.getNetIncome());
        assertEquals(31, monthly.getCollectionVsOutstanding().size());
        assertEquals(7000.0, monthly.getCollectionVsOutstanding().get(9).getCollected());
        assertEquals(7000.0, monthly.getCollectionVsOutstanding().get(9).getOutstanding());

        DashboardMetricsDto yearly1Y = reportingService.getDashboardMetrics("org-1", "YEARLY", null, null, "1Y");
        assertEquals(12, yearly1Y.getCollectionVsOutstanding().size());
        assertEquals(7000.0, yearly1Y.getCollectionVsOutstanding().get(4).getCollected()); // May = index 4
    }
}
