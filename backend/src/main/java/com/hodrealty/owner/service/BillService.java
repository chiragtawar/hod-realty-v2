package com.hodrealty.owner.service;

import com.hodrealty.owner.dto.BillDto;
import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class BillService {

    private final BillRepository billRepository;
    private final TenantRepository tenantRepository;
    private final RoomRepository roomRepository;
    private final PropertyRepository propertyRepository;
    private final MeterReadingRepository meterReadingRepository;

    public BillService(BillRepository billRepository,
                       TenantRepository tenantRepository,
                       RoomRepository roomRepository,
                       PropertyRepository propertyRepository,
                       MeterReadingRepository meterReadingRepository) {
        this.billRepository = billRepository;
        this.tenantRepository = tenantRepository;
        this.roomRepository = roomRepository;
        this.propertyRepository = propertyRepository;
        this.meterReadingRepository = meterReadingRepository;
    }

    public List<Bill> generateMonthlyBills(BillDto.GenerateRequest req, String orgId) {
        List<Tenant> activeTenants = tenantRepository.findByOrgId(orgId).stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()) || "NOTICE".equalsIgnoreCase(t.getStatus()))
                .toList();

        String billingMonth = (req.getBillingMonth() != null && !req.getBillingMonth().isBlank())
                ? req.getBillingMonth()
                : LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM yyyy"));

        String dueDate = (req.getDueDate() != null && !req.getDueDate().isBlank())
                ? req.getDueDate()
                : LocalDate.now().withDayOfMonth(Math.min(5, LocalDate.now().lengthOfMonth())).toString();

        long existingCount = billRepository.countByOrgId(orgId);
        List<Bill> generatedBills = new ArrayList<>();

        int index = 1;
        for (Tenant tenant : activeTenants) {
            String invoiceNumber = String.format("INV-%s-%04d",
                    LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM")),
                    existingCount + index++);

            Room room = tenant.getRoomId() != null
                    ? roomRepository.findById(tenant.getRoomId()).orElse(null)
                    : null;

            String roomNumber = room != null ? room.getRoomNumber() : (tenant.getRoomNumber() != null ? tenant.getRoomNumber() : "-");
            String propertyId = tenant.getPropertyId() != null ? tenant.getPropertyId() : (room != null ? room.getPropertyId() : null);
            String propertyName = tenant.getPropertyName() != null ? tenant.getPropertyName() : "Property";
            if (propertyId != null && (propertyName.equals("Property") || propertyName.isBlank())) {
                propertyName = propertyRepository.findById(propertyId).map(Property::getName).orElse("Property");
            }

            double rentAmount = tenant.getMonthlyRent();
            double elecUnits = 0.0;
            double elecAmount = 0.0;
            double elecRate = 10.5;

            if (room != null) {
                List<MeterReading> unbilledReadings = meterReadingRepository.findByRoomIdAndBilledFalse(room.getId());
                for (MeterReading mr : unbilledReadings) {
                    elecUnits += mr.getUnitsConsumed();
                    elecAmount += mr.getTotalAmount();
                    elecRate = mr.getRatePerUnit();
                    mr.setBilled(true);
                    meterReadingRepository.save(mr);
                }
            }

            Bill bill = new Bill(
                    orgId,
                    invoiceNumber,
                    tenant.getId(),
                    tenant.getFullName(),
                    propertyId,
                    propertyName,
                    room != null ? room.getId() : null,
                    roomNumber,
                    billingMonth,
                    dueDate,
                    rentAmount,
                    elecUnits,
                    elecRate,
                    elecAmount,
                    0.0,
                    null
            );

            try {
                if (LocalDate.parse(dueDate).isBefore(LocalDate.now())) {
                    bill.setStatus("OVERDUE");
                }
            } catch (Exception ignored) {
            }

            Bill savedBill = billRepository.save(bill);

            // Update unbilled readings with the billId
            if (room != null) {
                List<MeterReading> updatedReadings = meterReadingRepository.findByRoomIdOrderByReadingDateDesc(room.getId());
                for (MeterReading mr : updatedReadings) {
                    if (mr.isBilled() && mr.getBillId() == null) {
                        mr.setBillId(savedBill.getId());
                        meterReadingRepository.save(mr);
                    }
                }
            }

            // Increment tenant balance
            tenant.setOutstandingBalance(tenant.getOutstandingBalance() + savedBill.getTotalAmount());
            tenantRepository.save(tenant);

            generatedBills.add(savedBill);
        }

        return generatedBills;
    }

    public List<Bill> listBills(String orgId, String status) {
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            return billRepository.findByOrgIdAndStatusOrderByDueDateDesc(orgId, status.toUpperCase());
        }
        return billRepository.findByOrgIdOrderByDueDateDesc(orgId);
    }

    public Bill getBillById(String id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Bill not found: " + id));
    }
}
