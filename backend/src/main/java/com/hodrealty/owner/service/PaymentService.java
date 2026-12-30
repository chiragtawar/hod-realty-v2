package com.hodrealty.owner.service;

import com.hodrealty.owner.dto.MeterReadingDto;
import com.hodrealty.owner.dto.PaymentCalendarDto;
import com.hodrealty.owner.dto.PaymentDto;
import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.RoomMeter;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomMeterRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BillRepository billRepository;
    private final TenantRepository tenantRepository;
    private final RoomRepository roomRepository;

    @Autowired(required = false)
    private PropertyRepository propertyRepository;
    @Autowired(required = false)
    private RoomMeterRepository roomMeterRepository;
    @Autowired(required = false)
    private MeterReadingRepository meterReadingRepository;
    @Autowired(required = false)
    private MeterReadingService meterReadingService;

    public PaymentService(PaymentRepository paymentRepository,
                          BillRepository billRepository,
                          TenantRepository tenantRepository,
                          RoomRepository roomRepository) {
        this.paymentRepository = paymentRepository;
        this.billRepository = billRepository;
        this.tenantRepository = tenantRepository;
        this.roomRepository = roomRepository;
    }

    public PaymentDto.RoomCollectionContextResponse getRoomCollectionContext(String roomId, String orgId) {
        Room room = roomRepository.findByIdAndOrgId(roomId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found: " + roomId));

        Property property = (propertyRepository != null && room.getPropertyId() != null)
                ? propertyRepository.findByIdAndOrgId(room.getPropertyId(), orgId).orElse(null)
                : null;

        Tenant tenant = resolveActiveTenantForRoom(room, orgId);

        double elecRate = property != null && property.getElectricityRatePerUnit() > 0
                ? property.getElectricityRatePerUnit()
                : 10.5;
        double cleaning = property != null ? Math.max(0, property.getCleaningCharges()) : 0.0;
        double water = property != null ? Math.max(0, property.getWaterCharges()) : 0.0;

        double currentReading = 0.0;
        double paidThrough = 0.0;
        String activeMeterNumber = null;

        if (meterReadingService != null) {
            RoomMeter active = meterReadingService.ensureActiveMeter(orgId, room);
            if (active != null) {
                currentReading = active.getCurrentReading();
                paidThrough = active.getPaidThroughReading();
                activeMeterNumber = active.getMeterNumber();
            }
        } else if (meterReadingRepository != null) {
            currentReading = meterReadingRepository.findFirstByRoomIdOrderByReadingDateDesc(roomId)
                    .map(MeterReading::getCurrentReading)
                    .orElse(0.0);
            paidThrough = currentReading;
        }

        double prevOutstanding = tenant != null ? Math.max(0, tenant.getOutstandingBalance()) : 0.0;
        double monthlyRent = tenant != null && tenant.getMonthlyRent() > 0
                ? tenant.getMonthlyRent()
                : room.getMonthlyRent();

        double maturedOutstanding = prevOutstanding;
        if (tenant != null) {
            List<Bill> openBills = billRepository.findByTenantIdAndStatusInOrderByDueDateAsc(
                    tenant.getId(), List.of("PENDING", "OVERDUE", "PARTIAL"));
            if (!openBills.isEmpty()) {
                LocalDate today = LocalDate.now();
                double billSum = openBills.stream()
                        .filter(b -> {
                            if (b.getDueDate() == null || b.getDueDate().isBlank()) return true;
                            try {
                                return !LocalDate.parse(b.getDueDate()).isAfter(today);
                            } catch (Exception e) {
                                return true;
                            }
                        })
                        .mapToDouble(Bill::getBalanceDue)
                        .sum();
                maturedOutstanding = Math.max(prevOutstanding, billSum);
            }
        }

        PaymentDto.RoomCollectionContextResponse res = new PaymentDto.RoomCollectionContextResponse();
        res.setRoomId(room.getId());
        res.setRoomNumber(room.getRoomNumber());
        res.setFloor(room.getFloor() != null ? room.getFloor() : "Ground Floor");
        res.setPropertyId(room.getPropertyId());
        res.setPropertyName(property != null ? property.getName() : "");
        res.setTenantId(tenant != null ? tenant.getId() : null);
        res.setTenantName(tenant != null ? tenant.getFullName() : room.getCurrentTenantName());
        res.setApplicableMonthlyRent(monthlyRent);
        res.setCleaningCharges(cleaning);
        res.setWaterCharges(water);
        res.setElectricityUnitPrice(elecRate);
        res.setCurrentElectricityReading(currentReading);
        res.setPaidThroughReading(paidThrough);
        res.setActiveMeterNumber(activeMeterNumber);
        res.setPreviousOutstanding(prevOutstanding);
        res.setTotalMaturedOutstanding(maturedOutstanding);
        int dueDay = tenant != null && tenant.getRentDueDay() > 0
                ? tenant.getRentDueDay()
                : (room.getRentDueDay() > 0 ? room.getRentDueDay() : (property != null && property.getDefaultRentDueDay() > 0 ? property.getDefaultRentDueDay() : 5));
        res.setRentDueDay(dueDay);
        return res;
    }

    public PaymentDto.AllocationPreviewResponse previewAllocation(PaymentDto.AllocationPreviewRequest req, String orgId) {
        Tenant tenant = null;
        Room room = null;

        if (req.getTenantId() != null && !req.getTenantId().isBlank()) {
            tenant = tenantRepository.findByIdAndOrgId(req.getTenantId(), orgId)
                    .orElseThrow(() -> new NoSuchElementException("Tenant not found: " + req.getTenantId()));
            if (tenant.getRoomId() != null) {
                room = roomRepository.findById(tenant.getRoomId()).orElse(null);
            }
        } else if (req.getRoomId() != null && !req.getRoomId().isBlank()) {
            room = roomRepository.findByIdAndOrgId(req.getRoomId(), orgId)
                    .orElseThrow(() -> new NoSuchElementException("Room not found: " + req.getRoomId()));
            tenant = resolveActiveTenantForRoom(room, orgId);
            if (tenant == null) {
                throw new IllegalArgumentException("No active tenant assigned to Room " + room.getRoomNumber());
            }
        } else {
            throw new IllegalArgumentException("Either tenantId or roomId is required");
        }

        String allocationType = req.getAllocationType() != null ? req.getAllocationType().toUpperCase() : "REGULAR";
        BreakupResult breakup = computeBreakup(
                orgId, tenant, room, req.getAmount(), false,
                allocationType, req.getAdvanceMonths(), req.isIncludeAdvanceMaintenance(), req.isAllocateExcessToElectricity());

        PaymentDto.AllocationPreviewResponse res = new PaymentDto.AllocationPreviewResponse();
        res.setTenantId(tenant.getId());
        res.setTenantName(tenant.getFullName());
        res.setPropertyName(tenant.getPropertyName());
        res.setRoomNumber(tenant.getRoomNumber());
        res.setPreviousBalance(tenant.getOutstandingBalance());
        res.setAmountReceived(req.getAmount());
        res.setAllocations(breakup.items);
        res.setUnallocatedCredit(breakup.unallocatedCredit.doubleValue());
        res.setRemainingUnallocatedAmount(breakup.unallocatedCredit.doubleValue());
        res.setAllocationType(allocationType);
        res.setAdvanceAmount(breakup.advanceAllocated.doubleValue());
        res.setAdvanceBreakup(breakup.advanceAllocations);
        double maturedSettled = Math.max(0.0, req.getAmount() - breakup.advanceAllocated.doubleValue() - breakup.unallocatedCredit.doubleValue());
        res.setRemainingBalance(Math.max(0.0,
                BigDecimal.valueOf(tenant.getOutstandingBalance())
                        .subtract(BigDecimal.valueOf(maturedSettled))
                        .setScale(2, RoundingMode.HALF_UP)
                        .doubleValue()));

        res.setRentAmount(breakup.rentAllocated.doubleValue());
        res.setCleaningAmount(breakup.cleaningAllocated.doubleValue());
        res.setWaterAmount(breakup.waterAllocated.doubleValue());
        res.setMaintenanceAmount(breakup.cleaningAllocated.add(breakup.waterAllocated).setScale(2, RoundingMode.HALF_UP).doubleValue());
        res.setElectricityAmount(breakup.electricityAllocated.doubleValue());
        res.setElectricityUnitPrice(breakup.unitPrice.doubleValue());
        res.setElectricityUnits(breakup.electricityUnits.doubleValue());
        res.setPreviousReading(breakup.previousReading.doubleValue());
        res.setCalculatedNewReading(breakup.calculatedNewReading.doubleValue());
        return res;
    }

    public Payment recordPayment(PaymentDto.RecordRequest req, String orgId, String userId, String userName) {
        if (req.getIdempotencyKey() != null && !req.getIdempotencyKey().isBlank()) {
            Optional<Payment> existing = paymentRepository.findByOrgIdAndIdempotencyKey(orgId, req.getIdempotencyKey().trim());
            if (existing.isPresent()) {
                return existing.get();
            }
        }

        Tenant tenant = tenantRepository.findByIdAndOrgId(req.getTenantId(), orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found: " + req.getTenantId()));

        Room room = (req.getRoomId() != null && !req.getRoomId().isBlank())
                ? roomRepository.findById(req.getRoomId()).orElse(null)
                : (tenant.getRoomId() != null ? roomRepository.findById(tenant.getRoomId()).orElse(null) : null);

        String floor = req.getFloor();
        if ((floor == null || floor.isBlank()) && room != null) {
            floor = room.getFloor();
        }
        if (floor == null || floor.isBlank()) {
            floor = "Ground Floor";
        }

        long existingCount = paymentRepository.countByOrgId(orgId);
        String yymm = LocalDate.now().format(DateTimeFormatter.ofPattern("yyMM"));
        String receiptNumber = String.format("HOD-%s-%04d", yymm, existingCount + 1);

        String paymentDate = (req.getPaymentDate() != null && !req.getPaymentDate().isBlank())
                ? req.getPaymentDate()
                : LocalDate.now().toString();
        String paymentMode = (req.getPaymentMode() != null && !req.getPaymentMode().isBlank())
                ? req.getPaymentMode().toUpperCase()
                : "UPI";
        String refNumber = req.getReferenceNumber() != null ? req.getReferenceNumber() : "";

        double prevBalance = tenant.getOutstandingBalance();
        String allocationType = req.getAllocationType() != null ? req.getAllocationType().toUpperCase() : "REGULAR";
        BreakupResult breakup = computeBreakup(
                orgId, tenant, room, req.getAmount(), true,
                allocationType, req.getAdvanceMonths(), req.isIncludeAdvanceMaintenance(), req.isAllocateExcessToElectricity());

        double maturedSettled = Math.max(0.0, req.getAmount() - breakup.advanceAllocated.doubleValue() - breakup.unallocatedCredit.doubleValue());
        double remBalance = Math.max(0.0,
                BigDecimal.valueOf(prevBalance)
                        .subtract(BigDecimal.valueOf(maturedSettled))
                        .setScale(2, RoundingMode.HALF_UP)
                        .doubleValue());
        tenant.setOutstandingBalance(remBalance);
        tenantRepository.save(tenant);

        // Update meter paidThroughReading (settling any replaced meter unpaid dues first)
        String meterNumberSnapshot = null;
        double prevPaidThroughSnapshot = 0.0;
        double updatedPaidThroughSnapshot = 0.0;

        if (room != null && roomMeterRepository != null) {
            RoomMeter activeBefore = meterReadingService != null
                    ? meterReadingService.ensureActiveMeter(orgId, room)
                    : roomMeterRepository.findFirstByOrgIdAndRoomIdAndStatus(orgId, room.getId(), "ACTIVE").orElse(null);
            if (activeBefore != null) {
                meterNumberSnapshot = activeBefore.getMeterNumber();
                prevPaidThroughSnapshot = activeBefore.getPaidThroughReading();
                updatedPaidThroughSnapshot = activeBefore.getPaidThroughReading();
            }
            if (breakup.electricityAllocated.compareTo(BigDecimal.ZERO) > 0) {
                settleRoomMeterElectricity(orgId, room, breakup, req.isConfirmPhysicalMeterReading(), paymentDate);
                RoomMeter activeAfter = roomMeterRepository.findFirstByOrgIdAndRoomIdAndStatus(orgId, room.getId(), "ACTIVE").orElse(null);
                if (activeAfter != null) {
                    updatedPaidThroughSnapshot = activeAfter.getPaidThroughReading();
                }
            }
        }

        Property propSnapshot = (propertyRepository != null && tenant.getPropertyId() != null)
                ? propertyRepository.findByIdAndOrgId(tenant.getPropertyId(), orgId).orElse(null)
                : null;

        Payment payment = new Payment(
                orgId,
                receiptNumber,
                tenant.getId(),
                tenant.getFullName(),
                tenant.getPropertyId(),
                tenant.getPropertyName(),
                tenant.getRoomId(),
                tenant.getRoomNumber(),
                breakup.primaryBillId != null ? breakup.primaryBillId : req.getBillId(),
                req.getAmount(),
                paymentMode,
                refNumber,
                paymentDate,
                req.getNotes()
        );
        payment.setFloor(floor);
        payment.setIdempotencyKey(req.getIdempotencyKey());
        payment.setRecordedBy(userId);
        payment.setRecordedByName(userName);
        payment.setAllocations(breakup.items);
        payment.setUnallocatedCredit(breakup.unallocatedCredit.doubleValue());
        payment.setPreviousBalance(prevBalance);
        payment.setRemainingBalance(remBalance);

        // Persist detailed breakup and electricity impact
        payment.setAllocationType(allocationType);
        payment.setAdvanceAmount(breakup.advanceAllocated.doubleValue());
        payment.setIncludeAdvanceMaintenance(req.isIncludeAdvanceMaintenance());
        payment.setAdvanceAllocations(breakup.advanceAllocations);
        payment.setRentAmount(breakup.rentAllocated.doubleValue());
        payment.setCleaningAmount(breakup.cleaningAllocated.doubleValue());
        payment.setWaterAmount(breakup.waterAllocated.doubleValue());
        payment.setMaintenanceAmount(breakup.cleaningAllocated.add(breakup.waterAllocated).setScale(2, RoundingMode.HALF_UP).doubleValue());
        payment.setElectricityAmount(breakup.electricityAllocated.doubleValue());
        payment.setElectricityUnitPrice(breakup.unitPrice.doubleValue());
        payment.setElectricityUnits(breakup.electricityUnits.doubleValue());
        payment.setPreviousElectricityReading(breakup.previousReading.doubleValue());
        payment.setCalculatedNewReading(breakup.calculatedNewReading.doubleValue());
        payment.setPhysicalMeterConfirmed(req.isConfirmPhysicalMeterReading());

        // Snapshot branding & electricity paid-through details for historical receipt consistency
        if (propSnapshot != null) {
            payment.setPropertyAddress(propSnapshot.getAddress());
            payment.setPropertyThemeKey(propSnapshot.getThemeKey() != null ? propSnapshot.getThemeKey() : "classic");
            payment.setPropertyLogoData(propSnapshot.getLogoData());
        }
        payment.setOwnerContact(userName);
        if (!breakup.advanceAllocations.isEmpty()) {
            String labels = breakup.advanceAllocations.stream()
                    .map(Payment.AdvanceMonthAllocation::getMonthLabel)
                    .reduce((a, b) -> a + ", " + b)
                    .orElse("");
            payment.setRentalPeriod("Advance: " + labels);
        } else {
            payment.setRentalPeriod(LocalDate.parse(paymentDate.substring(0, Math.min(10, paymentDate.length())))
                    .format(DateTimeFormatter.ofPattern("MMMM yyyy")));
        }
        payment.setMeterNumber(meterNumberSnapshot);
        payment.setPreviousPaidThroughReading(prevPaidThroughSnapshot);
        payment.setUpdatedPaidThroughReading(updatedPaidThroughSnapshot);

        if (req.getAttachmentData() != null && !req.getAttachmentData().isBlank()) {
            payment.setAttachmentFilename(req.getAttachmentFilename());
            payment.setAttachmentContentType(req.getAttachmentContentType());
            payment.setAttachmentData(req.getAttachmentData());
        }

        return paymentRepository.save(payment);
    }

    private void settleRoomMeterElectricity(String orgId, Room room, BreakupResult breakup,
                                            boolean confirmPhysical, String paymentDate) {
        List<RoomMeter> meters = meterReadingService != null
                ? meterReadingService.listMetersForRoom(orgId, room.getId())
                : roomMeterRepository.findByOrgIdAndRoomIdOrderByCreatedAtDesc(orgId, room.getId());

        BigDecimal remainingElecAmt = breakup.electricityAllocated;

        // 1. Settle any replaced meters with unpaid electricity first (oldest first)
        List<RoomMeter> replacedWithDues = new ArrayList<>(meters.stream()
                .filter(m -> "REPLACED".equalsIgnoreCase(m.getStatus()) && m.getUnpaidElectricityAmount() > 0)
                .toList());
        Collections.reverse(replacedWithDues);

        for (RoomMeter rm : replacedWithDues) {
            if (remainingElecAmt.compareTo(BigDecimal.ZERO) <= 0) break;
            BigDecimal due = BigDecimal.valueOf(rm.getUnpaidElectricityAmount());
            BigDecimal settled = remainingElecAmt.min(due);
            rm.setUnpaidElectricityAmount(due.subtract(settled).setScale(2, RoundingMode.HALF_UP).doubleValue());
            BigDecimal settledUnits = settled.divide(breakup.unitPrice, 2, RoundingMode.HALF_UP);
            rm.setPaidThroughReading(BigDecimal.valueOf(rm.getPaidThroughReading()).add(settledUnits).setScale(2, RoundingMode.HALF_UP).doubleValue());
            roomMeterRepository.save(rm);
            remainingElecAmt = remainingElecAmt.subtract(settled);
        }

        // 2. Advance active meter's paidThroughReading (and optionally physical reading if explicitly confirmed)
        if (remainingElecAmt.compareTo(BigDecimal.ZERO) > 0) {
            final BigDecimal activeElecAmt = remainingElecAmt;
            meters.stream()
                    .filter(m -> "ACTIVE".equalsIgnoreCase(m.getStatus()))
                    .findFirst()
                    .ifPresent(active -> {
                        BigDecimal units = activeElecAmt.divide(breakup.unitPrice, 2, RoundingMode.HALF_UP);
                        BigDecimal newPaidThrough = BigDecimal.valueOf(active.getPaidThroughReading())
                                .add(units)
                                .setScale(2, RoundingMode.HALF_UP);
                        active.setPaidThroughReading(newPaidThrough.doubleValue());

                        if (confirmPhysical && meterReadingService != null) {
                            MeterReadingDto.Request mrReq = new MeterReadingDto.Request();
                            mrReq.setRoomId(room.getId());
                            mrReq.setCurrentReading(Math.max(active.getCurrentReading(), newPaidThrough.doubleValue()));
                            mrReq.setReadingDate(paymentDate);
                            mrReq.setRatePerUnit(breakup.unitPrice.doubleValue());
                            meterReadingService.recordReading(mrReq, orgId);
                        } else {
                            roomMeterRepository.save(active);
                        }
                    });
        }
    }

    private Tenant resolveActiveTenantForRoom(Room room, String orgId) {
        if (room.getCurrentTenantId() != null) {
            Optional<Tenant> t = tenantRepository.findByIdAndOrgId(room.getCurrentTenantId(), orgId);
            if (t.isPresent()) return t.get();
        }
        return tenantRepository.findByOrgIdAndRoomId(orgId, room.getId()).stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()) || "NOTICE".equalsIgnoreCase(t.getStatus()))
                .findFirst()
                .orElse(null);
    }

    private static class BreakupResult {
        BigDecimal rentAllocated = BigDecimal.ZERO;
        BigDecimal cleaningAllocated = BigDecimal.ZERO;
        BigDecimal waterAllocated = BigDecimal.ZERO;
        BigDecimal electricityAllocated = BigDecimal.ZERO;
        BigDecimal advanceAllocated = BigDecimal.ZERO;
        BigDecimal unallocatedCredit = BigDecimal.ZERO;
        BigDecimal unitPrice = BigDecimal.valueOf(10.5);
        BigDecimal previousReading = BigDecimal.ZERO;
        BigDecimal electricityUnits = BigDecimal.ZERO;
        BigDecimal calculatedNewReading = BigDecimal.ZERO;
        String primaryBillId;
        List<Payment.AllocationItem> items = new ArrayList<>();
        List<Payment.AdvanceMonthAllocation> advanceAllocations = new ArrayList<>();
    }

    private BreakupResult computeBreakup(String orgId, Tenant tenant, Room room, double rawAmount, boolean applyToBills) {
        return computeBreakup(orgId, tenant, room, rawAmount, applyToBills, "REGULAR", List.of(), true, false);
    }

    private BreakupResult computeBreakup(String orgId, Tenant tenant, Room room, double rawAmount, boolean applyToBills,
                                         String allocationType, List<String> advanceMonths,
                                         boolean includeAdvanceMaintenance, boolean allocateExcessToElectricity) {
        BreakupResult res = new BreakupResult();

        Property property = (propertyRepository != null && tenant.getPropertyId() != null)
                ? propertyRepository.findByIdAndOrgId(tenant.getPropertyId(), orgId).orElse(null)
                : null;

        BigDecimal unitPrice = BigDecimal.valueOf(
                property != null && property.getElectricityRatePerUnit() > 0 ? property.getElectricityRatePerUnit() : 10.5
        );
        res.unitPrice = unitPrice;

        // Determine previous paid-through reading from active meter or latest meter reading
        BigDecimal prevReading = BigDecimal.ZERO;
        if (room != null && meterReadingService != null) {
            RoomMeter active = meterReadingService.ensureActiveMeter(orgId, room);
            if (active != null) {
                prevReading = BigDecimal.valueOf(active.getPaidThroughReading());
            }
        } else if (room != null && meterReadingRepository != null) {
            prevReading = BigDecimal.valueOf(
                    meterReadingRepository.findFirstByRoomIdOrderByReadingDateDesc(room.getId())
                            .map(MeterReading::getCurrentReading)
                            .orElse(0.0)
            );
        }
        res.previousReading = prevReading;

        BigDecimal pool = BigDecimal.valueOf(rawAmount).setScale(2, RoundingMode.HALF_UP);

        if ("ELECTRICITY_ONLY".equalsIgnoreCase(allocationType)) {
            if (pool.compareTo(BigDecimal.ZERO) > 0) {
                if (unitPrice.compareTo(BigDecimal.ZERO) <= 0) {
                    throw new IllegalArgumentException("Electricity unit price must be greater than zero before allocating electricity units.");
                }
                res.electricityAllocated = pool;
                res.items.add(new Payment.AllocationItem("ELECTRICITY",
                        "Electricity Charges (@ ₹" + unitPrice.stripTrailingZeros().toPlainString() + "/unit)",
                        null, pool.doubleValue(), pool.doubleValue(), 0.0));
                res.electricityUnits = res.electricityAllocated.divide(unitPrice, 2, RoundingMode.HALF_UP);
                res.calculatedNewReading = prevReading.add(res.electricityUnits).setScale(2, RoundingMode.HALF_UP);
            } else {
                res.calculatedNewReading = prevReading.setScale(2, RoundingMode.HALF_UP);
            }
            return res;
        }

        List<Bill> openBills = billRepository.findByTenantIdAndStatusInOrderByDueDateAsc(
                tenant.getId(), List.of("PENDING", "OVERDUE", "PARTIAL"));

        BigDecimal rentDueTotal = BigDecimal.ZERO;
        BigDecimal cleaningDueTotal = BigDecimal.ZERO;
        BigDecimal waterDueTotal = BigDecimal.ZERO;

        List<Payment> allValidPayments = paymentRepository.findByTenantIdOrderByPaymentDateDesc(tenant.getId()).stream()
                .filter(p -> !p.isReversed() && !"REVERSED".equalsIgnoreCase(p.getStatus()))
                .toList();

        if (!openBills.isEmpty()) {
            // Allocate against open bills (older first) in priority: 1. Rent -> 2. Cleaning -> 3. Water -> 4. Electricity
            for (Bill bill : openBills) {
                if (pool.compareTo(BigDecimal.ZERO) <= 0) break;
                if (res.primaryBillId == null) res.primaryBillId = bill.getId();

                BigDecimal billRemaining = BigDecimal.valueOf(bill.getBalanceDue());
                if (billRemaining.compareTo(BigDecimal.ZERO) <= 0) continue;

                // Track how much of the bill's components are still unpaid
                BigDecimal alreadyPaid = BigDecimal.valueOf(bill.getAmountPaid());
                BigDecimal billRent = BigDecimal.valueOf(bill.getRentAmount());
                BigDecimal billOther = BigDecimal.valueOf(bill.getOtherCharges());
                BigDecimal billElec = BigDecimal.valueOf(bill.getElectricityAmount());

                BigDecimal paidOnRent = alreadyPaid.min(billRent);
                BigDecimal remAfterRent = alreadyPaid.subtract(paidOnRent);
                BigDecimal paidOnOther = remAfterRent.min(billOther);

                BigDecimal unpaidRent = billRent.subtract(paidOnRent).max(BigDecimal.ZERO);
                BigDecimal unpaidOther = billOther.subtract(paidOnOther).max(BigDecimal.ZERO);
                BigDecimal unpaidElec = billRemaining.subtract(unpaidRent).subtract(unpaidOther).max(BigDecimal.ZERO);

                BigDecimal appliedToThisBill = BigDecimal.ZERO;

                // 1. Rent
                if (unpaidRent.compareTo(BigDecimal.ZERO) > 0 && pool.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal alloc = pool.min(unpaidRent);
                    res.rentAllocated = res.rentAllocated.add(alloc);
                    res.items.add(new Payment.AllocationItem("RENT", "Base Room Rent (" + bill.getBillingMonth() + ")",
                            bill.getId(), unpaidRent.doubleValue(), alloc.doubleValue(), unpaidRent.subtract(alloc).doubleValue()));
                    pool = pool.subtract(alloc);
                    appliedToThisBill = appliedToThisBill.add(alloc);
                }

                // 2 & 3. Cleaning & Water (split unpaidOther using property ratio if configured)
                if (unpaidOther.compareTo(BigDecimal.ZERO) > 0 && pool.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal cfgClean = property != null ? BigDecimal.valueOf(Math.max(0, property.getCleaningCharges())) : BigDecimal.ZERO;
                    BigDecimal cfgWater = property != null ? BigDecimal.valueOf(Math.max(0, property.getWaterCharges())) : BigDecimal.ZERO;
                    BigDecimal cleanDue = cfgClean.compareTo(BigDecimal.ZERO) > 0 ? unpaidOther.min(cfgClean) : unpaidOther;
                    BigDecimal waterDue = unpaidOther.subtract(cleanDue).max(BigDecimal.ZERO);

                    if (cleanDue.compareTo(BigDecimal.ZERO) > 0 && pool.compareTo(BigDecimal.ZERO) > 0) {
                        BigDecimal alloc = pool.min(cleanDue);
                        res.cleaningAllocated = res.cleaningAllocated.add(alloc);
                        res.items.add(new Payment.AllocationItem("CLEANING", "Sweeper / Cleaning Charges",
                                bill.getId(), cleanDue.doubleValue(), alloc.doubleValue(), cleanDue.subtract(alloc).doubleValue()));
                        pool = pool.subtract(alloc);
                        appliedToThisBill = appliedToThisBill.add(alloc);
                    }
                    if (waterDue.compareTo(BigDecimal.ZERO) > 0 && pool.compareTo(BigDecimal.ZERO) > 0) {
                        BigDecimal alloc = pool.min(waterDue);
                        res.waterAllocated = res.waterAllocated.add(alloc);
                        res.items.add(new Payment.AllocationItem("WATER", "Water Charges",
                                bill.getId(), waterDue.doubleValue(), alloc.doubleValue(), waterDue.subtract(alloc).doubleValue()));
                        pool = pool.subtract(alloc);
                        appliedToThisBill = appliedToThisBill.add(alloc);
                    }
                }

                // 4. Billed Electricity
                if (unpaidElec.compareTo(BigDecimal.ZERO) > 0 && pool.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal alloc = pool.min(unpaidElec);
                    res.electricityAllocated = res.electricityAllocated.add(alloc);
                    res.items.add(new Payment.AllocationItem("ELECTRICITY", "Electricity Charges",
                            bill.getId(), unpaidElec.doubleValue(), alloc.doubleValue(), unpaidElec.subtract(alloc).doubleValue()));
                    pool = pool.subtract(alloc);
                    appliedToThisBill = appliedToThisBill.add(alloc);
                }

                if (applyToBills && appliedToThisBill.compareTo(BigDecimal.ZERO) > 0) {
                    bill.setAmountPaid(bill.getAmountPaid() + appliedToThisBill.doubleValue());
                    billRepository.save(bill);
                }
            }
        } else {
            // Direct collection without pre-generated bills: allocate against room/property obligations (subtracting already paid this month & advance for this month)
            String monthPrefix = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy-MM"));
            List<Payment> monthPayments = allValidPayments.stream()
                    .filter(p -> p.getPaymentDate() != null && p.getPaymentDate().startsWith(monthPrefix)
                            && !"ADVANCE_RENT".equalsIgnoreCase(p.getAllocationType()))
                    .toList();

            double alreadyPaidRent = monthPayments.stream().mapToDouble(Payment::getRentAmount).sum();
            double alreadyPaidClean = monthPayments.stream().mapToDouble(Payment::getCleaningAmount).sum();
            double alreadyPaidWater = monthPayments.stream().mapToDouble(Payment::getWaterAmount).sum();

            for (Payment p : allValidPayments) {
                if (p.getAdvanceAllocations() != null) {
                    for (Payment.AdvanceMonthAllocation adv : p.getAdvanceAllocations()) {
                        if (monthPrefix.equals(adv.getMonth())) {
                            alreadyPaidRent += adv.getRentAmount();
                            alreadyPaidClean += adv.getCleaningAmount();
                            alreadyPaidWater += adv.getWaterAmount();
                        }
                    }
                }
            }

            double baseRent = tenant.getMonthlyRent() > 0 ? tenant.getMonthlyRent() : (room != null ? room.getMonthlyRent() : 0);
            double cfgClean = property != null ? Math.max(0, property.getCleaningCharges()) : 0;
            double cfgWater = property != null ? Math.max(0, property.getWaterCharges()) : 0;

            rentDueTotal = BigDecimal.valueOf(Math.max(0, baseRent - alreadyPaidRent)).setScale(2, RoundingMode.HALF_UP);
            cleaningDueTotal = BigDecimal.valueOf(Math.max(0, cfgClean - alreadyPaidClean)).setScale(2, RoundingMode.HALF_UP);
            waterDueTotal = BigDecimal.valueOf(Math.max(0, cfgWater - alreadyPaidWater)).setScale(2, RoundingMode.HALF_UP);

            if (rentDueTotal.compareTo(BigDecimal.ZERO) > 0 && pool.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal alloc = pool.min(rentDueTotal);
                res.rentAllocated = res.rentAllocated.add(alloc);
                res.items.add(new Payment.AllocationItem("RENT", "Base Room Rent", null,
                        rentDueTotal.doubleValue(), alloc.doubleValue(), rentDueTotal.subtract(alloc).doubleValue()));
                pool = pool.subtract(alloc);
            }
            if (cleaningDueTotal.compareTo(BigDecimal.ZERO) > 0 && pool.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal alloc = pool.min(cleaningDueTotal);
                res.cleaningAllocated = res.cleaningAllocated.add(alloc);
                res.items.add(new Payment.AllocationItem("CLEANING", "Sweeper / Cleaning Charges", null,
                        cleaningDueTotal.doubleValue(), alloc.doubleValue(), cleaningDueTotal.subtract(alloc).doubleValue()));
                pool = pool.subtract(alloc);
            }
            if (waterDueTotal.compareTo(BigDecimal.ZERO) > 0 && pool.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal alloc = pool.min(waterDueTotal);
                res.waterAllocated = res.waterAllocated.add(alloc);
                res.items.add(new Payment.AllocationItem("WATER", "Water Charges", null,
                        waterDueTotal.doubleValue(), alloc.doubleValue(), waterDueTotal.subtract(alloc).doubleValue()));
                pool = pool.subtract(alloc);
            }
        }

        // Automatic Advance Rent allocation when no matured rent/maintenance dues exist (or explicit advanceMonths provided)
        boolean hasExplicitAdvance = "ADVANCE_RENT".equalsIgnoreCase(allocationType) && advanceMonths != null && !advanceMonths.isEmpty();
        boolean noMaturedRentOrMaintDue = res.rentAllocated.compareTo(BigDecimal.ZERO) == 0
                && res.cleaningAllocated.compareTo(BigDecimal.ZERO) == 0
                && res.waterAllocated.compareTo(BigDecimal.ZERO) == 0;

        if (pool.compareTo(BigDecimal.ZERO) > 0 && (hasExplicitAdvance || noMaturedRentOrMaintDue)) {
            double baseRent = tenant.getMonthlyRent() > 0 ? tenant.getMonthlyRent() : (room != null ? room.getMonthlyRent() : 0);
            double cfgClean = includeAdvanceMaintenance && property != null ? Math.max(0, property.getCleaningCharges()) : 0;
            double cfgWater = includeAdvanceMaintenance && property != null ? Math.max(0, property.getWaterCharges()) : 0;

            List<String> targetMonths = new ArrayList<>();
            if (hasExplicitAdvance) {
                targetMonths.addAll(advanceMonths.stream().filter(m -> m != null && !m.isBlank()).distinct().sorted().toList());
            } else {
                // Automatically identify the next unpaid future rental month
                java.time.YearMonth cursor = java.time.YearMonth.now().plusMonths(1);
                for (int i = 0; i < 24; i++) {
                    String mKey = cursor.toString();
                    double advPaidTotal = 0;
                    for (Payment p : allValidPayments) {
                        if (p.getAdvanceAllocations() != null) {
                            for (Payment.AdvanceMonthAllocation adv : p.getAdvanceAllocations()) {
                                if (mKey.equals(adv.getMonth())) {
                                    advPaidTotal += adv.getTotalAmount();
                                }
                            }
                        }
                    }
                    double monthFull = baseRent + cfgClean + cfgWater;
                    if (advPaidTotal + 0.01 < monthFull) {
                        targetMonths.add(mKey);
                        break;
                    }
                    cursor = cursor.plusMonths(1);
                }
            }

            for (String mKey : targetMonths) {
                if (pool.compareTo(BigDecimal.ZERO) <= 0) break;
                double advPaidRent = 0;
                double advPaidClean = 0;
                double advPaidWater = 0;
                for (Payment p : allValidPayments) {
                    if (p.getAdvanceAllocations() != null) {
                        for (Payment.AdvanceMonthAllocation adv : p.getAdvanceAllocations()) {
                            if (mKey.equals(adv.getMonth())) {
                                advPaidRent += adv.getRentAmount();
                                advPaidClean += adv.getCleaningAmount();
                                advPaidWater += adv.getWaterAmount();
                            }
                        }
                    }
                }

                BigDecimal rentRem = BigDecimal.valueOf(Math.max(0, baseRent - advPaidRent)).setScale(2, RoundingMode.HALF_UP);
                BigDecimal cleanRem = BigDecimal.valueOf(Math.max(0, cfgClean - advPaidClean)).setScale(2, RoundingMode.HALF_UP);
                BigDecimal waterRem = BigDecimal.valueOf(Math.max(0, cfgWater - advPaidWater)).setScale(2, RoundingMode.HALF_UP);

                BigDecimal allocRent = pool.min(rentRem);
                pool = pool.subtract(allocRent);
                BigDecimal allocClean = pool.min(cleanRem);
                pool = pool.subtract(allocClean);
                BigDecimal allocWater = pool.min(waterRem);
                pool = pool.subtract(allocWater);

                BigDecimal monthTotal = allocRent.add(allocClean).add(allocWater).setScale(2, RoundingMode.HALF_UP);
                if (monthTotal.compareTo(BigDecimal.ZERO) > 0) {
                    String mLabel = mKey;
                    try {
                        mLabel = java.time.YearMonth.parse(mKey).format(DateTimeFormatter.ofPattern("MMMM yyyy"));
                    } catch (Exception ignored) {}

                    res.rentAllocated = res.rentAllocated.add(allocRent);
                    res.cleaningAllocated = res.cleaningAllocated.add(allocClean);
                    res.waterAllocated = res.waterAllocated.add(allocWater);
                    res.advanceAllocated = res.advanceAllocated.add(monthTotal);
                    res.advanceAllocations.add(new Payment.AdvanceMonthAllocation(
                            mKey, mLabel,
                            allocRent.doubleValue(), allocClean.doubleValue(), allocWater.doubleValue(), monthTotal.doubleValue()));
                    res.items.add(new Payment.AllocationItem(
                            "ADVANCE_RENT",
                            "Advance Rent (" + mLabel + ")",
                            null,
                            rentRem.add(cleanRem).add(waterRem).doubleValue(),
                            monthTotal.doubleValue(),
                            rentRem.add(cleanRem).add(waterRem).subtract(monthTotal).max(BigDecimal.ZERO).doubleValue()
                    ));
                }
            }
        }

        // Remaining pool goes to Electricity Charges (never negative)
        if (pool.compareTo(BigDecimal.ZERO) > 0) {
            if (unitPrice.compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("Electricity unit price must be greater than zero before allocating electricity units.");
            }
            res.electricityAllocated = res.electricityAllocated.add(pool);
            res.items.add(new Payment.AllocationItem("ELECTRICITY",
                    "Electricity Charges (@ ₹" + unitPrice.stripTrailingZeros().toPlainString() + "/unit)",
                    null, pool.doubleValue(), pool.doubleValue(), 0.0));
        }

        if (res.electricityAllocated.compareTo(BigDecimal.ZERO) > 0) {
            if (unitPrice.compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException("Electricity unit price must be greater than zero.");
            }
            res.electricityUnits = res.electricityAllocated.divide(unitPrice, 3, RoundingMode.HALF_UP);
            res.calculatedNewReading = prevReading.add(res.electricityUnits).setScale(3, RoundingMode.HALF_UP);
        } else {
            res.electricityUnits = BigDecimal.ZERO;
            res.calculatedNewReading = prevReading.setScale(3, RoundingMode.HALF_UP);
        }

        return res;
    }

    public List<Payment> listPayments(String orgId) {
        return paymentRepository.findByOrgIdOrderByPaymentDateDesc(orgId);
    }

    public Payment getPaymentById(String id, String orgId) {
        return paymentRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Payment record not found with id: " + id));
    }

    public Payment getPaymentByReceiptNumber(String receiptNumber) {
        return paymentRepository.findByReceiptNumber(receiptNumber)
                .orElseThrow(() -> new NoSuchElementException("Receipt not found: " + receiptNumber));
    }

    public Payment reversePayment(String paymentId, String reason, String orgId, String userId, String userName) {
        Payment payment = getPaymentById(paymentId, orgId);
        if (payment.isReversed() || "REVERSED".equalsIgnoreCase(payment.getStatus())) {
            throw new IllegalStateException("This payment has already been reversed.");
        }

        payment.setReversed(true);
        payment.setStatus("REVERSED");
        payment.setReversalReason(reason);
        payment.setReversedAt(Instant.now());
        payment.setReversedBy(userName);

        if (payment.getTenantId() != null) {
            tenantRepository.findByIdAndOrgId(payment.getTenantId(), orgId).ifPresent(tenant -> {
                tenant.setOutstandingBalance(tenant.getOutstandingBalance() + payment.getAmount());
                tenantRepository.save(tenant);
            });
        }

        if (payment.getBillId() != null) {
            billRepository.findById(payment.getBillId()).ifPresent(bill -> {
                bill.setAmountPaid(Math.max(0, bill.getAmountPaid() - payment.getAmount()));
                billRepository.save(bill);
            });
        }

        return paymentRepository.save(payment);
    }

    public PaymentCalendarDto.CalendarResponse getRoomPaymentCalendar(String orgId, String roomId, int year) {
        Room room = roomRepository.findByIdAndOrgId(roomId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found: " + roomId));
        Property prop = propertyRepository != null && room.getPropertyId() != null
                ? propertyRepository.findByIdAndOrgId(room.getPropertyId(), orgId).orElse(null)
                : null;
        List<Tenant> roomTenants = tenantRepository.findByOrgIdAndRoomId(orgId, roomId);
        Tenant activeTenant = resolveActiveTenantForRoom(room, orgId);

        PaymentCalendarDto.CalendarResponse res = new PaymentCalendarDto.CalendarResponse();
        res.setScope("ROOM");
        res.setTargetId(roomId);
        res.setYear(year);
        res.setPropertyId(room.getPropertyId());
        res.setPropertyName(prop != null ? prop.getName() : "");
        res.setFloor(room.getFloor() != null ? room.getFloor() : "Ground Floor");
        res.setRoomId(room.getId());
        res.setRoomNumber(room.getRoomNumber());
        res.setTenantId(activeTenant != null ? activeTenant.getId() : null);
        res.setTenantName(activeTenant != null ? activeTenant.getFullName() : room.getCurrentTenantName());

        double baseRent = activeTenant != null && activeTenant.getMonthlyRent() > 0
                ? activeTenant.getMonthlyRent()
                : room.getMonthlyRent();
        double clean = prop != null ? Math.max(0, prop.getCleaningCharges()) : 0;
        double water = prop != null ? Math.max(0, prop.getWaterCharges()) : 0;
        res.setMonthlyRent(baseRent);
        res.setCleaningCharges(clean);
        res.setWaterCharges(water);
        res.setMonthlyMaintenance(clean + water);
        int dueDay = activeTenant != null && activeTenant.getRentDueDay() > 0
                ? activeTenant.getRentDueDay()
                : (room.getRentDueDay() > 0 ? room.getRentDueDay() : (prop != null && prop.getDefaultRentDueDay() > 0 ? prop.getDefaultRentDueDay() : 5));
        res.setDueDay(dueDay);

        buildCalendarMonths(res, orgId, year, roomTenants, prop, room, dueDay);
        return res;
    }

    public PaymentCalendarDto.CalendarResponse getTenantPaymentCalendar(String orgId, String tenantId, int year) {
        Tenant tenant = tenantRepository.findByIdAndOrgId(tenantId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Tenant not found: " + tenantId));
        Room room = tenant.getRoomId() != null
                ? roomRepository.findById(tenant.getRoomId()).orElse(null)
                : null;
        Property prop = propertyRepository != null && tenant.getPropertyId() != null
                ? propertyRepository.findByIdAndOrgId(tenant.getPropertyId(), orgId).orElse(null)
                : null;

        PaymentCalendarDto.CalendarResponse res = new PaymentCalendarDto.CalendarResponse();
        res.setScope("TENANT");
        res.setTargetId(tenantId);
        res.setYear(year);
        res.setPropertyId(tenant.getPropertyId());
        res.setPropertyName(prop != null ? prop.getName() : tenant.getPropertyName());
        res.setFloor(room != null && room.getFloor() != null ? room.getFloor() : "Ground Floor");
        res.setRoomId(tenant.getRoomId());
        res.setRoomNumber(tenant.getRoomNumber());
        res.setTenantId(tenant.getId());
        res.setTenantName(tenant.getFullName());

        double baseRent = tenant.getMonthlyRent() > 0 ? tenant.getMonthlyRent() : (room != null ? room.getMonthlyRent() : 0);
        double clean = prop != null ? Math.max(0, prop.getCleaningCharges()) : 0;
        double water = prop != null ? Math.max(0, prop.getWaterCharges()) : 0;
        res.setMonthlyRent(baseRent);
        res.setCleaningCharges(clean);
        res.setWaterCharges(water);
        res.setMonthlyMaintenance(clean + water);
        int dueDay = tenant.getRentDueDay() > 0
                ? tenant.getRentDueDay()
                : (room != null && room.getRentDueDay() > 0 ? room.getRentDueDay() : (prop != null && prop.getDefaultRentDueDay() > 0 ? prop.getDefaultRentDueDay() : 5));
        res.setDueDay(dueDay);

        buildCalendarMonths(res, orgId, year, List.of(tenant), prop, room, dueDay);
        return res;
    }

    private void buildCalendarMonths(PaymentCalendarDto.CalendarResponse res, String orgId, int year,
                                     List<Tenant> tenants, Property prop, Room defaultRoom, int defaultDueDay) {
        LocalDate today = LocalDate.now(java.time.ZoneId.of("Asia/Kolkata"));
        double cfgClean = prop != null ? Math.max(0, prop.getCleaningCharges()) : 0;
        double cfgWater = prop != null ? Math.max(0, prop.getWaterCharges()) : 0;

        // Preload bills and valid payments for relevant tenants
        List<Bill> allBills = new ArrayList<>();
        List<Payment> allPayments = new ArrayList<>();
        for (Tenant t : tenants) {
            allBills.addAll(billRepository.findByTenantIdOrderByDueDateDesc(t.getId()));
            allPayments.addAll(paymentRepository.findByTenantIdOrderByPaymentDateDesc(t.getId()).stream()
                    .filter(p -> !p.isReversed() && !"REVERSED".equalsIgnoreCase(p.getStatus()))
                    .toList());
        }

        double totalRentAndCharges = 0;
        double totalPaid = 0;
        double totalMaturedOutstanding = 0;
        double futureAdvancePaid = 0;

        List<PaymentCalendarDto.MonthEntry> entries = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            java.time.YearMonth ym = java.time.YearMonth.of(year, m);
            String monthKey = ym.toString(); // YYYY-MM
            String monthLabel = ym.format(DateTimeFormatter.ofPattern("MMMM yyyy"));
            String shortLabel = ym.format(DateTimeFormatter.ofPattern("MMM"));
            LocalDate monthStart = ym.atDay(1);
            LocalDate monthEnd = ym.atEndOfMonth();
            int clampedDueDay = Math.min(Math.max(1, defaultDueDay), ym.lengthOfMonth());
            LocalDate dueDate = ym.atDay(clampedDueDay);
            boolean isFuture = dueDate.isAfter(today);

            PaymentCalendarDto.MonthEntry entry = new PaymentCalendarDto.MonthEntry();
            entry.setMonthNumber(m);
            entry.setMonthKey(monthKey);
            entry.setMonthLabel(monthLabel);
            entry.setShortLabel(shortLabel);
            entry.setDueDate(dueDate.toString());

            // Find tenants whose occupancy overlaps this month
            List<Tenant> activeInMonth = tenants.stream().filter(t -> {
                LocalDate moveIn = parseDateSafe(t.getStartDate());
                LocalDate moveOut = parseDateSafe(t.getEndDate());
                if (moveIn != null && moveIn.isAfter(monthEnd)) return false;
                if (moveOut != null && moveOut.isBefore(monthStart)) return false;
                return true;
            }).toList();

            if (activeInMonth.isEmpty()) {
                entry.setStatus("VACANT");
                entries.add(entry);
                continue;
            }

            double mBaseRent = 0;
            double mClean = 0;
            double mWater = 0;
            double mElec = 0;
            double mOther = 0;
            double mPaid = 0;
            double mAdvanceAdj = 0;
            java.util.LinkedHashSet<String> payDates = new java.util.LinkedHashSet<>();

            for (Tenant t : activeInMonth) {
                List<Bill> tBills = allBills.stream()
                        .filter(b -> t.getId().equals(b.getTenantId()) &&
                                (monthKey.equals(b.getBillingMonth()) || monthLabel.equalsIgnoreCase(b.getBillingMonth())))
                        .toList();

                double tRent = 0;
                double tClean = 0;
                double tWater = 0;
                double tElec = 0;
                double tOther = 0;
                double tPaid = 0;
                double tAdv = 0;

                if (!tBills.isEmpty()) {
                    for (Bill b : tBills) {
                        tRent += b.getRentAmount();
                        tElec += b.getElectricityAmount();
                        tOther += b.getOtherCharges();
                        tPaid += b.getAmountPaid();
                    }
                    if (tOther > 0) {
                        tClean = Math.min(tOther, cfgClean);
                        tWater = Math.max(0, tOther - tClean);
                    }
                } else {
                    tRent = t.getMonthlyRent() > 0 ? t.getMonthlyRent() : (defaultRoom != null ? defaultRoom.getMonthlyRent() : 0);
                    tClean = cfgClean;
                    tWater = cfgWater;
                }

                // Gather payments & advance allocations for this tenant & month
                for (Payment p : allPayments) {
                    if (!t.getId().equals(p.getTenantId())) continue;
                    boolean matchedTx = false;
                    double txAmtForMonth = 0;

                    if (p.getAdvanceAllocations() != null && !p.getAdvanceAllocations().isEmpty()) {
                        for (Payment.AdvanceMonthAllocation adv : p.getAdvanceAllocations()) {
                            if (monthKey.equals(adv.getMonth())) {
                                tAdv += adv.getTotalAmount();
                                txAmtForMonth += adv.getTotalAmount();
                                matchedTx = true;
                            }
                        }
                    }

                    if (!"ADVANCE_RENT".equalsIgnoreCase(p.getAllocationType())
                            && p.getPaymentDate() != null && p.getPaymentDate().startsWith(monthKey)) {
                        if (tBills.isEmpty()) {
                            tPaid += p.getAmount();
                        }
                        txAmtForMonth += p.getAmount();
                        matchedTx = true;
                    }

                    if (matchedTx) {
                        if (p.getPaymentDate() != null) payDates.add(p.getPaymentDate());
                        PaymentCalendarDto.TransactionItem tx = new PaymentCalendarDto.TransactionItem();
                        tx.setPaymentId(p.getId());
                        tx.setReceiptNumber(p.getReceiptNumber());
                        tx.setPaymentDate(p.getPaymentDate());
                        tx.setAmount(Math.round(txAmtForMonth * 100.0) / 100.0);
                        tx.setPaymentMode(p.getPaymentMode());
                        tx.setAllocationType(p.getAllocationType());
                        tx.setTenantName(p.getTenantName());
                        tx.setRoomNumber(p.getRoomNumber());
                        entry.getTransactions().add(tx);
                    }
                }

                // Include advance allocations into paid amount if bills didn't already count them
                double effectivePaid = tBills.isEmpty() ? (tPaid + tAdv) : Math.max(tPaid, tAdv);
                double tTotal = tRent + tClean + tWater + tElec;

                mBaseRent += tRent;
                mClean += tClean;
                mWater += tWater;
                mElec += tElec;
                mOther += tOther;
                mPaid += effectivePaid;
                mAdvanceAdj += tAdv;

                PaymentCalendarDto.OccupancyBreakup occ = new PaymentCalendarDto.OccupancyBreakup();
                occ.setTenantId(t.getId());
                occ.setTenantName(t.getFullName());
                occ.setRoomNumber(t.getRoomNumber());
                occ.setMoveInDate(t.getStartDate());
                occ.setMoveOutDate(t.getEndDate());
                occ.setRentAmount(tTotal);
                occ.setPaidAmount(effectivePaid);
                occ.setStatus(effectivePaid >= tTotal ? "PAID" : (isFuture ? (effectivePaid > 0 ? "ADVANCE_PAID" : "UPCOMING") : (effectivePaid > 0 ? "PARTIALLY_PAID" : "OUTSTANDING")));
                entry.getOccupancies().add(occ);
            }

            double mPayable = Math.round((mBaseRent + mClean + mWater + mElec) * 100.0) / 100.0;
            double mPaidRounded = Math.round(mPaid * 100.0) / 100.0;
            double mOutstanding = isFuture ? 0.0 : Math.max(0.0, Math.round((mPayable - mPaidRounded) * 100.0) / 100.0);

            entry.setBaseRent(mBaseRent);
            entry.setCleaningCharges(mClean);
            entry.setWaterCharges(mWater);
            entry.setElectricityCharges(mElec);
            entry.setOtherCharges(mOther);
            entry.setTotalPayable(mPayable);
            entry.setPaidAmount(mPaidRounded);
            entry.setAdvanceAdjusted(Math.round(mAdvanceAdj * 100.0) / 100.0);
            entry.setOutstandingAmount(mOutstanding);
            entry.setPaymentDates(new ArrayList<>(payDates));

            if (mPayable <= 0) {
                entry.setStatus("VACANT");
            } else if (isFuture) {
                if (mPaidRounded >= mPayable) {
                    entry.setStatus("ADVANCE_PAID");
                    entry.setPartialAdvance(false);
                } else if (mPaidRounded > 0) {
                    entry.setStatus("ADVANCE_PAID");
                    entry.setPartialAdvance(true);
                } else {
                    entry.setStatus("UPCOMING");
                }
                futureAdvancePaid += mPaidRounded;
            } else {
                if (mPaidRounded >= mPayable) {
                    entry.setStatus("PAID");
                } else if (mPaidRounded > 0) {
                    entry.setStatus("PARTIALLY_PAID");
                } else {
                    entry.setStatus("OUTSTANDING");
                }
                totalMaturedOutstanding += mOutstanding;
            }

            totalRentAndCharges += mPayable;
            totalPaid += mPaidRounded;
            entries.add(entry);
        }

        res.setTotalRentAndCharges(Math.round(totalRentAndCharges * 100.0) / 100.0);
        res.setTotalPaid(Math.round(totalPaid * 100.0) / 100.0);
        res.setTotalMaturedOutstanding(Math.round(totalMaturedOutstanding * 100.0) / 100.0);
        res.setFutureAdvancePaid(Math.round(futureAdvancePaid * 100.0) / 100.0);
        res.setMonths(entries);
    }

    private LocalDate parseDateSafe(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return LocalDate.parse(raw.substring(0, Math.min(10, raw.length())));
        } catch (Exception e) {
            return null;
        }
    }
}
