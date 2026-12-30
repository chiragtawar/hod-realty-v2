package com.hodrealty;

import com.hodrealty.owner.dto.BillDto;
import com.hodrealty.owner.dto.MeterReadingDto;
import com.hodrealty.owner.dto.PaymentDto;
import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.service.BillService;
import com.hodrealty.owner.service.MeterReadingService;
import com.hodrealty.owner.service.PaymentService;
import com.hodrealty.owner.service.ReceiptGeneratorService;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class BillingElectricityPaymentServiceTest {

    @Mock
    private MeterReadingRepository meterReadingRepository;
    @Mock
    private BillRepository billRepository;
    @Mock
    private PaymentRepository paymentRepository;
    @Mock
    private RoomRepository roomRepository;
    @Mock
    private PropertyRepository propertyRepository;
    @Mock
    private TenantRepository tenantRepository;

    private MeterReadingService meterReadingService;
    private BillService billService;
    private PaymentService paymentService;
    private ReceiptGeneratorService receiptGeneratorService;

    @BeforeEach
    void setUp() {
        meterReadingService = new MeterReadingService(meterReadingRepository, roomRepository, propertyRepository, tenantRepository);
        billService = new BillService(billRepository, tenantRepository, roomRepository, propertyRepository, meterReadingRepository);
        paymentService = new PaymentService(paymentRepository, billRepository, tenantRepository, roomRepository);
        receiptGeneratorService = new ReceiptGeneratorService();
    }

    @Test
    @DisplayName("MeterReading: Correctly calculates units consumed and total amount")
    void testRecordReadingCalculation() {
        Room room = new Room("org-1", "prop-1", "101", "1", "SINGLE", 8500);
        room.setId("room-1");
        room.setCurrentTenantId("ten-1");
        room.setCurrentTenantName("Aarav Sharma");

        Property prop = new Property("org-1", "Balaji PG", "Address", "PG", 10, 10.5, 5);
        prop.setId("prop-1");

        when(roomRepository.findById("room-1")).thenReturn(Optional.of(room));
        when(propertyRepository.findById("prop-1")).thenReturn(Optional.of(prop));

        MeterReading prevReading = new MeterReading();
        prevReading.setCurrentReading(1420.0);
        when(meterReadingRepository.findFirstByRoomIdOrderByReadingDateDesc("room-1")).thenReturn(Optional.of(prevReading));

        when(meterReadingRepository.save(any(MeterReading.class))).thenAnswer(invocation -> invocation.getArgument(0));

        MeterReadingDto.Request req = new MeterReadingDto.Request();
        req.setRoomId("room-1");
        req.setCurrentReading(1548.0);
        req.setRatePerUnit(10.5);

        MeterReading saved = meterReadingService.recordReading(req, "org-1");

        assertNotNull(saved);
        assertEquals(1420.0, saved.getPreviousReading());
        assertEquals(1548.0, saved.getCurrentReading());
        assertEquals(128.0, saved.getUnitsConsumed(), 0.001);
        assertEquals(1344.0, saved.getTotalAmount(), 0.001);
        assertFalse(saved.isBilled());
    }

    @Test
    @DisplayName("MeterReading: Throws error when current reading is less than previous reading")
    void testRecordReadingInvalidCurrLessThanPrev() {
        Room room = new Room("org-1", "prop-1", "101", "1", "SINGLE", 8500);
        room.setId("room-1");
        when(roomRepository.findById("room-1")).thenReturn(Optional.of(room));

        Property prop = new Property("org-1", "Balaji PG", "Address", "PG", 10, 10.5, 5);
        when(propertyRepository.findById("prop-1")).thenReturn(Optional.of(prop));

        MeterReading prevReading = new MeterReading();
        prevReading.setCurrentReading(1500.0);
        when(meterReadingRepository.findFirstByRoomIdOrderByReadingDateDesc("room-1")).thenReturn(Optional.of(prevReading));

        MeterReadingDto.Request req = new MeterReadingDto.Request();
        req.setRoomId("room-1");
        req.setCurrentReading(1400.0); // Invalid! Less than 1500

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class, () ->
                meterReadingService.recordReading(req, "org-1")
        );
        assertTrue(ex.getMessage().contains("cannot be less than previous reading"));
    }

    @Test
    @DisplayName("BillService: Generates monthly bill with rent and unbilled electricity")
    void testGenerateMonthlyBills() {
        Tenant tenant = new Tenant("org-1", "prop-1", "Balaji PG", "room-1", "101", "Aarav Sharma", "+919876543210", "aarav@test.com", "2026-08-01", 8500, 17000);
        tenant.setId("ten-1");
        tenant.setStatus("ACTIVE");
        tenant.setOutstandingBalance(0.0);

        when(tenantRepository.findByOrgId("org-1")).thenReturn(List.of(tenant));

        Room room = new Room("org-1", "prop-1", "101", "1", "SINGLE", 8500);
        room.setId("room-1");
        when(roomRepository.findById("room-1")).thenReturn(Optional.of(room));

        MeterReading unbilled = new MeterReading("org-1", "prop-1", "Balaji PG", "room-1", "101", "ten-1", "Aarav Sharma", "2026-10-25", 1420, 1548, 10.5);
        when(meterReadingRepository.findByRoomIdAndBilledFalse("room-1")).thenReturn(List.of(unbilled));

        when(billRepository.countByOrgId("org-1")).thenReturn(0L);
        when(billRepository.save(any(Bill.class))).thenAnswer(invocation -> {
            Bill b = invocation.getArgument(0);
            b.setId("bill-new-1");
            return b;
        });

        BillDto.GenerateRequest req = new BillDto.GenerateRequest();
        req.setBillingMonth("October 2026");
        req.setDueDate("2026-10-05");

        List<Bill> bills = billService.generateMonthlyBills(req, "org-1");

        assertEquals(1, bills.size());
        Bill generated = bills.get(0);
        assertEquals(8500.0, generated.getRentAmount());
        assertEquals(128.0, generated.getElectricityUnits(), 0.001);
        assertEquals(1344.0, generated.getElectricityAmount(), 0.001);
        assertEquals(9844.0, generated.getTotalAmount(), 0.001);
        assertEquals(9844.0, generated.getBalanceDue(), 0.001);
        assertTrue(unbilled.isBilled());
        verify(tenantRepository).save(tenant);
        assertEquals(9844.0, tenant.getOutstandingBalance(), 0.001);
    }

    @Test
    @DisplayName("PaymentService: Allocates payment to bills, settles balance, and generates HOD receipt number")
    void testRecordPaymentSettlementAndReceiptNumber() {
        Tenant tenant = new Tenant("org-1", "prop-1", "Balaji PG", "room-1", "101", "Aarav Sharma", "+919876543210", "aarav@test.com", "2026-08-01", 8500, 17000);
        tenant.setId("ten-1");
        tenant.setOutstandingBalance(9844.0);

        when(tenantRepository.findByIdAndOrgId("ten-1", "org-1")).thenReturn(Optional.of(tenant));
        when(paymentRepository.countByOrgId("org-1")).thenReturn(11L);

        Bill bill = new Bill("org-1", "INV-2026-10-0001", "ten-1", "Aarav Sharma", "prop-1", "Balaji PG", "room-1", "101", "October 2026", "2026-10-05", 8500, 128, 10.5, 1344, 0, null);
        bill.setId("bill-1");
        bill.setBalanceDue(9844.0);
        bill.setStatus("OVERDUE");

        when(billRepository.findByTenantIdAndStatusInOrderByDueDateAsc(eq("ten-1"), any())).thenReturn(new ArrayList<>(List.of(bill)));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        PaymentDto.RecordRequest req = new PaymentDto.RecordRequest();
        req.setTenantId("ten-1");
        req.setAmount(9844.0);
        req.setPaymentMode("UPI");
        req.setReferenceNumber("UPI-9823412093");

        Payment payment = paymentService.recordPayment(req, "org-1", "user-1", "Admin User");

        assertNotNull(payment);
        assertTrue(payment.getReceiptNumber().startsWith("HOD-"));
        assertTrue(payment.getReceiptNumber().endsWith("-0012")); // 11 + 1 = 12
        assertEquals(9844.0, payment.getAmount());

        // Verify bill settled to PAID
        assertEquals("PAID", bill.getStatus());
        assertEquals(0.0, bill.getBalanceDue(), 0.001);
        assertEquals(9844.0, bill.getAmountPaid(), 0.001);

        // Verify tenant balance cleared
        assertEquals(0.0, tenant.getOutstandingBalance(), 0.001);
    }

    @Test
    @DisplayName("ReceiptGeneratorService: Produces valid HTML with words, currency formatting, and print stylesheet")
    void testHtmlReceiptGeneration() {
        Payment payment = new Payment(
                "org-1",
                "HOD-2609-0012",
                "ten-1",
                "Aarav Sharma",
                "prop-1",
                "Balaji PG",
                "room-1",
                "101",
                "bill-1",
                9850.0,
                "UPI",
                "UPI-9823412093",
                "2026-10-26",
                "Full settlement"
        );

        String html = receiptGeneratorService.generateHtmlReceipt(payment);

        assertNotNull(html);
        assertTrue(html.contains("HOD-2609-0012"), "HTML must contain receipt number");
        assertTrue(html.contains("Aarav Sharma"), "HTML must contain tenant name");
        assertTrue(html.contains("9,850.00"), "HTML must format currency");
        assertTrue(html.contains("Nine Thousand Eight Hundred Fifty Rupees Only"), "HTML must contain amount in words");
        assertTrue(html.contains("UPI-9823412093"), "HTML must contain payment ref");
        assertTrue(html.contains("@media print"), "HTML must have print styles");
    }
}
