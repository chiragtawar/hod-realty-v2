package com.hodrealty;

import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.dto.ComplaintDto;
import com.hodrealty.owner.dto.ExpenseDto;
import com.hodrealty.owner.entity.Complaint;
import com.hodrealty.owner.entity.Expense;
import com.hodrealty.owner.repository.ComplaintRepository;
import com.hodrealty.owner.repository.ExpenseRepository;
import com.hodrealty.owner.service.ComplaintService;
import com.hodrealty.owner.service.ExpenseService;
import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.owner.service.SubscriptionService;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import com.hodrealty.owner.dto.DashboardMetricsDto;
import com.hodrealty.owner.service.ReportingService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class OperationsAndReportingServiceTest {

    @Mock
    private ExpenseRepository expenseRepository;
    @Mock
    private ComplaintRepository complaintRepository;
    @Mock
    private PropertyRepository propertyRepository;
    @Mock
    private TenantRepository tenantRepository;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private BillRepository billRepository;
    @Mock
    private RoomRepository roomRepository;
    @Mock
    private OrganizationRepository organizationRepository;

    private ExpenseService expenseService;
    private ComplaintService complaintService;
    private ReportingService reportingService;
    private SubscriptionService subscriptionService;

    @BeforeEach
    void setUp() {
        expenseService = new ExpenseService(expenseRepository, propertyRepository);
        complaintService = new ComplaintService(complaintRepository, tenantRepository);
        reportingService = new ReportingService(paymentRepository, billRepository, tenantRepository, roomRepository);
        subscriptionService = new SubscriptionService(organizationRepository, roomRepository);
    }

    @Test
    @DisplayName("ExpenseService: Saves expense with property name resolution")
    void testAddExpense() {
        Property prop = new Property("org-1", "Balaji PG", "Address", "PG", 10, 10.5, 5);
        prop.setId("prop-1");
        when(propertyRepository.findById("prop-1")).thenReturn(Optional.of(prop));
        when(expenseRepository.save(any(Expense.class))).thenAnswer(i -> i.getArgument(0));

        ExpenseDto.Request req = new ExpenseDto.Request();
        req.setPropertyId("prop-1");
        req.setCategory("REPAIRS");
        req.setAmount(1200.0);
        req.setDescription("Plumbing leak fix");
        req.setPaidTo("Sunil Plumber");

        Expense exp = expenseService.addExpense(req, "org-1");

        assertNotNull(exp);
        assertEquals("Balaji PG", exp.getPropertyName());
        assertEquals(1200.0, exp.getAmount());
        assertEquals("REPAIRS", exp.getCategory());
    }

    @Test
    @DisplayName("ComplaintService: Creates complaint and transitions lifecycle to RESOLVED")
    void testComplaintWorkflow() {
        Tenant tenant = new Tenant("org-1", "prop-1", "Balaji PG", "room-1", "101", "Aarav Sharma", "+919876543210", "aarav@test.com", "2026-08-01", 8500, 17000);
        tenant.setId("ten-1");
        when(tenantRepository.findById("ten-1")).thenReturn(Optional.of(tenant));

        when(complaintRepository.save(any(Complaint.class))).thenAnswer(i -> {
            Complaint c = i.getArgument(0);
            c.setId("comp-1");
            return c;
        });

        ComplaintDto.Request req = new ComplaintDto.Request();
        req.setTenantId("ten-1");
        req.setTitle("Tap dripping");
        req.setDescription("Cold water tap dripping");
        req.setCategory("PLUMBING");
        req.setPriority("LOW");

        Complaint created = complaintService.createComplaint(req, "org-1", null);
        assertNotNull(created);
        assertEquals("OPEN", created.getStatus());
        assertEquals("Aarav Sharma", created.getTenantName());

        when(complaintRepository.findById("comp-1")).thenReturn(Optional.of(created));

        ComplaintDto.StatusUpdateRequest updateReq = new ComplaintDto.StatusUpdateRequest();
        updateReq.setStatus("RESOLVED");
        updateReq.setResolutionNotes("Fixed washer");

        Complaint updated = complaintService.updateStatus("comp-1", updateReq);
        assertEquals("RESOLVED", updated.getStatus());
        assertEquals("Fixed washer", updated.getResolutionNotes());
    }

    @Test
    @DisplayName("ReportingService: Accurately calculates dashboard metrics & occupancy")
    void testDashboardMetricsAggregation() {
        Payment p1 = new Payment("org-1", "HOD-1", "t1", "Aarav", "p1", "Balaji", "r1", "101", "b1", 10000, "UPI", "ref", "2026-10-25", null);
        Payment p2 = new Payment("org-1", "HOD-2", "t2", "Rohan", "p1", "Balaji", "r2", "102", "b2", 5000, "CASH", "ref", "2026-10-26", null);
        when(paymentRepository.findByOrgIdOrderByPaymentDateDesc("org-1")).thenReturn(List.of(p1, p2));

        Bill b1 = new Bill("org-1", "INV-1", "t1", "Aarav", "p1", "Balaji", "r1", "101", "Oct", "2026-10-05", 10000, 0, 0, 0, 0, null);
        b1.setBalanceDue(0);
        b1.setStatus("PAID");
        Bill b2 = new Bill("org-1", "INV-2", "t2", "Rohan", "p1", "Balaji", "r2", "102", "Oct", "2026-10-05", 7500, 0, 0, 0, 0, null);
        b2.setBalanceDue(7500);
        b2.setStatus("OVERDUE");
        when(billRepository.findByOrgIdOrderByDueDateDesc("org-1")).thenReturn(List.of(b1, b2));

        Room r1 = new Room("org-1", "p1", "101", "1", "SINGLE", 8500);
        r1.setOccupied(true);
        Room r2 = new Room("org-1", "p1", "102", "1", "SINGLE", 8500);
        r2.setOccupied(false);
        when(roomRepository.findByOrgIdAndArchivedFalse("org-1")).thenReturn(List.of(r1, r2));

        Tenant t2 = new Tenant("org-1", "p1", "Balaji", "r2", "102", "Rohan", "+919812345678", "rohan@test.com", "2026-07-01", 6000, 12000);
        t2.setOutstandingBalance(7500);
        when(tenantRepository.findByOrgId("org-1")).thenReturn(List.of(t2));

        DashboardMetricsDto metrics = reportingService.getDashboardMetrics("org-1", "MONTHLY", 10, 2026, "1Y", java.time.LocalDate.of(2026, 10, 28));

        assertNotNull(metrics);
        assertEquals(15000.0, metrics.getCollectedThisMonth(), 0.001);
        assertEquals(7500.0, metrics.getOutstandingDues(), 0.001);
        assertEquals(1, metrics.getPendingBillsCount());
        assertEquals(2, metrics.getTotalRooms());
        assertEquals(1, metrics.getOccupiedRooms());
        assertEquals(1, metrics.getVacantRooms());
        assertEquals(50.0, metrics.getOccupancyPercentage(), 0.001);
        assertEquals(1, metrics.getTopOutstandingDues().size());
        assertEquals("Rohan", metrics.getTopOutstandingDues().get(0).getTenantName());
    }

    @Test
    @DisplayName("SubscriptionService: Upgrades plan tier and enforces quota limits")
    void testSubscriptionPlanUpgrade() {
        Organization org = new Organization("House of Dreams", "HOD-001", "GROWTH", 50);
        org.setId("org-1");
        when(organizationRepository.findById("org-1")).thenReturn(Optional.of(org));
        when(organizationRepository.save(any(Organization.class))).thenAnswer(i -> i.getArgument(0));
        when(roomRepository.countByOrgIdAndArchivedFalse("org-1")).thenReturn(9L);

        Map<String, Object> details = subscriptionService.getSubscriptionDetails("org-1");
        assertEquals("GROWTH", details.get("plan"));
        assertEquals(50, details.get("roomQuota"));
        assertEquals(9L, details.get("roomsInUse"));
        assertEquals(41L, details.get("remainingSlots"));

        Organization upgraded = subscriptionService.upgradePlan("org-1", "PRO");
        assertEquals("PRO", upgraded.getPlan());
        assertEquals(200, upgraded.getRoomQuota());
    }
}
