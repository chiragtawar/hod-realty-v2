package com.hodrealty;

import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.owner.dto.PropertyDto;
import com.hodrealty.owner.dto.RoomDto;
import com.hodrealty.owner.dto.TenantDto;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import com.hodrealty.owner.service.PropertyService;
import com.hodrealty.owner.service.RoomService;
import com.hodrealty.owner.service.TenantService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.repository.ComplaintRepository;

@ExtendWith(MockitoExtension.class)
class PropertyRoomTenantServiceTest {

    @Mock
    private PropertyRepository propertyRepository;

    @Mock
    private RoomRepository roomRepository;

    @Mock
    private TenantRepository tenantRepository;

    @Mock
    private OrganizationRepository organizationRepository;

    @Mock
    private BillRepository billRepository;

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private ComplaintRepository complaintRepository;

    @Mock
    private MeterReadingRepository meterReadingRepository;

    private PropertyService propertyService;
    private RoomService roomService;
    private TenantService tenantService;

    private final String orgId = "org-test-100";

    @BeforeEach
    void setUp() {
        propertyService = new PropertyService(propertyRepository, roomRepository, organizationRepository);
        roomService = new RoomService(roomRepository, propertyRepository, organizationRepository, tenantRepository, billRepository, paymentRepository, complaintRepository);
        tenantService = new TenantService(tenantRepository, roomRepository, propertyRepository, billRepository, paymentRepository, complaintRepository, meterReadingRepository);
    }

    @Test
    @DisplayName("Should create property with correct defaults")
    void testCreateProperty() {
        PropertyDto dto = new PropertyDto();
        dto.setName("Balaji PG");
        dto.setAddress("Gurugram");
        dto.setPropertyType("PG");
        dto.setTotalRooms(10);

        Property saved = new Property(orgId, "Balaji PG", "Gurugram", "PG", 10, 10.5, 5);
        saved.setId("prop-1");

        when(propertyRepository.save(any(Property.class))).thenReturn(saved);

        PropertyDto result = propertyService.createProperty(dto, orgId);

        assertNotNull(result);
        assertEquals("Balaji PG", result.getName());
        assertEquals("prop-1", result.getId());
        assertEquals(10.5, result.getElectricityRatePerUnit());
    }

    @Test
    @DisplayName("Should enforce room quota limits when creating rooms")
    void testRoomQuotaEnforcement() {
        RoomDto dto = new RoomDto();
        dto.setPropertyId("prop-1");
        dto.setRoomNumber("101");
        dto.setRoomType("SINGLE");
        dto.setMonthlyRent(8000);

        Property property = new Property(orgId, "Balaji PG", "Gurugram", "PG", 10, 10.5, 5);
        property.setId("prop-1");
        when(propertyRepository.findByIdAndOrgId("prop-1", orgId)).thenReturn(Optional.of(property));

        // Org with Starter plan (quota: 2 rooms)
        Organization org = new Organization("Test Org", "TEST", "STARTER", 2);
        when(organizationRepository.findById(orgId)).thenReturn(Optional.of(org));

        // Already 2 rooms exist in database
        when(roomRepository.countByOrgId(orgId)).thenReturn(2L);

        // Attempting to create a 3rd room should throw IllegalStateException
        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            roomService.createRoom(dto, orgId);
        });

        assertTrue(ex.getMessage().contains("Room limit reached for subscription tier"));
        verify(roomRepository, never()).save(any(Room.class));
    }

    @Test
    @DisplayName("Should archive and restore room")
    void testToggleArchiveRoom() {
        Room room = new Room(orgId, "prop-1", "B-01", "Basement", "STUDIO", 3000);
        room.setId("room-b1");
        room.setArchived(false);

        when(roomRepository.findByIdAndOrgId("room-b1", orgId)).thenReturn(Optional.of(room));
        when(roomRepository.save(any(Room.class))).thenAnswer(i -> i.getArgument(0));

        RoomDto archived = roomService.toggleArchive("room-b1", orgId);
        assertTrue(archived.isArchived());

        RoomDto restored = roomService.toggleArchive("room-b1", orgId);
        assertFalse(restored.isArchived());
    }

    @Test
    @DisplayName("Should onboard tenant and mark room as occupied")
    void testOnboardTenant() {
        Property property = new Property(orgId, "Balaji PG", "Gurugram", "PG", 10, 10.5, 5);
        property.setId("prop-1");
        when(propertyRepository.findByIdAndOrgId("prop-1", orgId)).thenReturn(Optional.of(property));

        Room room = new Room(orgId, "prop-1", "101", "1st Floor", "SINGLE", 8500);
        room.setId("room-101");
        room.setOccupied(false);
        when(roomRepository.findByIdAndOrgId("room-101", orgId)).thenReturn(Optional.of(room));

        TenantDto dto = new TenantDto();
        dto.setPropertyId("prop-1");
        dto.setRoomId("room-101");
        dto.setFullName("Aarav Sharma");
        dto.setPhone("+91 98765 43210");
        dto.setMonthlyRent(8500);
        dto.setSecurityDeposit(17000);

        when(tenantRepository.save(any(Tenant.class))).thenAnswer(i -> {
            Tenant t = i.getArgument(0);
            t.setId("tenant-101");
            return t;
        });

        TenantDto result = tenantService.onboardTenant(dto, orgId);

        assertNotNull(result);
        assertEquals("Aarav Sharma", result.getFullName());
        assertEquals("101", result.getRoomNumber());

        // Verify room is now occupied
        assertTrue(room.isOccupied());
        assertEquals("tenant-101", room.getCurrentTenantId());
        assertEquals("Aarav Sharma", room.getCurrentTenantName());
        verify(roomRepository).save(room);
    }

    @Test
    @DisplayName("Should prevent assigning tenant to an already occupied room")
    void testPreventDoubleOccupancy() {
        Property property = new Property(orgId, "Balaji PG", "Gurugram", "PG", 10, 10.5, 5);
        property.setId("prop-1");
        when(propertyRepository.findByIdAndOrgId("prop-1", orgId)).thenReturn(Optional.of(property));

        Room room = new Room(orgId, "prop-1", "101", "1st Floor", "SINGLE", 8500);
        room.setId("room-101");
        room.setOccupied(true);
        room.setCurrentTenantName("Existing Occupant");
        when(roomRepository.findByIdAndOrgId("room-101", orgId)).thenReturn(Optional.of(room));

        TenantDto dto = new TenantDto();
        dto.setPropertyId("prop-1");
        dto.setRoomId("room-101");
        dto.setFullName("New Tenant");
        dto.setPhone("+91 99999 88888");

        IllegalStateException ex = assertThrows(IllegalStateException.class, () -> {
            tenantService.onboardTenant(dto, orgId);
        });

        assertTrue(ex.getMessage().contains("already occupied"));
        verify(tenantRepository, never()).save(any(Tenant.class));
    }

    @Test
    @DisplayName("Should vacate tenant and release room occupancy")
    void testVacateTenant() {
        Tenant tenant = new Tenant(orgId, "prop-1", "Balaji PG", "room-101", "101",
                "Aarav Sharma", "+91 98765 43210", "aarav@test.com", "2026-08-01", 8500, 17000);
        tenant.setId("tenant-1");
        when(tenantRepository.findByIdAndOrgId("tenant-1", orgId)).thenReturn(Optional.of(tenant));
        when(tenantRepository.save(any(Tenant.class))).thenAnswer(i -> i.getArgument(0));

        Room room = new Room(orgId, "prop-1", "101", "1st Floor", "SINGLE", 8500);
        room.setId("room-101");
        room.setOccupied(true);
        room.setCurrentTenantId("tenant-1");
        room.setCurrentTenantName("Aarav Sharma");
        when(roomRepository.findByIdAndOrgId("room-101", orgId)).thenReturn(Optional.of(room));

        TenantDto vacated = tenantService.vacateTenant("tenant-1", orgId);

        assertEquals("VACATED", vacated.getStatus());
        assertFalse(room.isOccupied());
        assertNull(room.getCurrentTenantId());
        assertNull(room.getCurrentTenantName());
        verify(roomRepository).save(room);
    }
}
