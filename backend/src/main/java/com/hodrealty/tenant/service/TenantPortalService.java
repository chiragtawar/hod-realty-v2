package com.hodrealty.tenant.service;

import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.entity.RoomMeter;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomMeterRepository;
import com.hodrealty.owner.repository.TenantRepository;
import com.hodrealty.security.repository.UserRepository;
import com.hodrealty.tenant.dto.TenantPortalDto;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class TenantPortalService {

    private final TenantRepository tenantRepository;
    private final PropertyRepository propertyRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final MeterReadingRepository meterReadingRepository;
    private final RoomMeterRepository roomMeterRepository;
    private final UserRepository userRepository;

    public TenantPortalService(TenantRepository tenantRepository,
                               PropertyRepository propertyRepository,
                               BillRepository billRepository,
                               PaymentRepository paymentRepository,
                               MeterReadingRepository meterReadingRepository,
                               RoomMeterRepository roomMeterRepository,
                               UserRepository userRepository) {
        this.tenantRepository = tenantRepository;
        this.propertyRepository = propertyRepository;
        this.billRepository = billRepository;
        this.paymentRepository = paymentRepository;
        this.meterReadingRepository = meterReadingRepository;
        this.roomMeterRepository = roomMeterRepository;
        this.userRepository = userRepository;
    }

    private List<Tenant> findAllTenancies(String tenantIdOrEmail) {
        List<Tenant> all = tenantRepository.findAll();
        if (tenantIdOrEmail == null || tenantIdOrEmail.isBlank()) {
            return all.stream().filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus())).toList();
        }

        String digitsOnly = tenantIdOrEmail.replaceAll("[^0-9]", "");
        String last10 = digitsOnly.length() >= 10 ? digitsOnly.substring(digitsOnly.length() - 10) : digitsOnly;

        return all.stream()
                .filter(t -> t.getId().equals(tenantIdOrEmail) ||
                             (t.getEmail() != null && t.getEmail().equalsIgnoreCase(tenantIdOrEmail)) ||
                             (t.getPhone() != null && !last10.isEmpty() && t.getPhone().replaceAll("[^0-9]", "").endsWith(last10)))
                .toList();
    }

    private Tenant resolvePrimaryTenant(String tenantIdOrEmail) {
        List<Tenant> matches = findAllTenancies(tenantIdOrEmail);
        if (matches.isEmpty()) {
            return tenantRepository.findAll().stream()
                    .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()))
                    .findFirst()
                    .orElse(null);
        }
        // Prioritize ACTIVE tenancy, or latest
        return matches.stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()))
                .findFirst()
                .orElse(matches.get(0));
    }

    public TenantPortalDto.SummaryResponse getSummary(String tenantIdOrEmail) {
        Tenant tenant = resolvePrimaryTenant(tenantIdOrEmail);
        TenantPortalDto.SummaryResponse res = new TenantPortalDto.SummaryResponse();

        if (tenant != null) {
            res.setTenantName(tenant.getFullName());
            res.setPropertyName(tenant.getPropertyName());
            res.setRoomNumber(tenant.getRoomNumber());
            res.setFloor(tenant.getFloor() != null ? tenant.getFloor() : "Ground Floor");
            res.setMonthlyRent(tenant.getMonthlyRent());
            res.setTotalDue(tenant.getOutstandingBalance());
            res.setSecurityDeposit(tenant.getSecurityDeposit());
            res.setMoveInDate(tenant.getStartDate());

            if (tenantIdOrEmail != null) {
                userRepository.findByEmail(tenantIdOrEmail.toLowerCase())
                        .ifPresent(u -> res.setAppearanceMode(u.getAppearanceMode() != null ? u.getAppearanceMode() : "LIGHT"));
            }

            if (tenant.getPropertyId() != null) {
                propertyRepository.findById(tenant.getPropertyId()).ifPresent(p -> {
                    res.setPropertyAddress(p.getAddress());
                    res.setPropertyThemeKey(p.getThemeKey() != null ? p.getThemeKey() : "classic");
                    res.setPropertyLogoData(p.getLogoData());
                    res.setElectricityUnitPrice(p.getElectricityRatePerUnit() > 0 ? p.getElectricityRatePerUnit() : 10.5);
                });
            }

            if (tenant.getRoomId() != null) {
                roomMeterRepository.findFirstByOrgIdAndRoomIdAndStatus(tenant.getOrgId(), tenant.getRoomId(), "ACTIVE")
                        .ifPresent(m -> {
                            res.setActiveMeterNumber(m.getMeterNumber());
                            res.setCurrentMeterReading(m.getCurrentReading());
                            res.setPaidThroughReading(m.getPaidThroughReading());
                        });
            }

            List<MeterReading> tReadings = meterReadingRepository.findByTenantIdOrderByReadingDateDesc(tenant.getId());
            if (!tReadings.isEmpty()) {
                res.setLatestElectricityAmount(tReadings.get(0).getTotalAmount());
                if (res.getCurrentMeterReading() == 0) {
                    res.setCurrentMeterReading(tReadings.get(0).getCurrentReading());
                }
            }

            List<Bill> bills = billRepository.findByTenantIdOrderByDueDateDesc(tenant.getId());
            if (!bills.isEmpty()) {
                res.setDueDate(bills.get(0).getDueDate());
            }
        } else {
            res.setTenantName("Tenant");
            res.setPropertyName("HOD Realty Property");
            res.setPropertyAddress("");
            res.setRoomNumber("-");
            res.setMonthlyRent(0);
            res.setTotalDue(0);
            res.setSecurityDeposit(0);
            res.setMoveInDate("-");
        }
        return res;
    }

    public TenantPortalDto.DuesBreakdown getCurrentDues(String tenantIdOrEmail) {
        Tenant tenant = resolvePrimaryTenant(tenantIdOrEmail);
        TenantPortalDto.DuesBreakdown res = new TenantPortalDto.DuesBreakdown();
        List<TenantPortalDto.DuesBreakdown.LineItem> items = new ArrayList<>();

        if (tenant != null) {
            List<Bill> bills = billRepository.findByTenantIdOrderByDueDateDesc(tenant.getId());
            Bill latestBill = bills.stream()
                    .filter(b -> !"PAID".equalsIgnoreCase(b.getStatus()))
                    .findFirst()
                    .orElse(bills.isEmpty() ? null : bills.get(0));

            if (latestBill != null) {
                res.setBillingMonth(latestBill.getBillingMonth());
                res.setStatus(latestBill.getStatus());
                res.setDueDate(latestBill.getDueDate());
                res.setTotalDue(latestBill.getBalanceDue());

                items.add(new TenantPortalDto.DuesBreakdown.LineItem("Monthly Room Rent", latestBill.getRentAmount()));
                if (latestBill.getElectricityAmount() > 0) {
                    items.add(new TenantPortalDto.DuesBreakdown.LineItem(
                            String.format("Electricity (%s units @ ₹%s)", latestBill.getElectricityUnits(), latestBill.getElectricityRate()),
                            latestBill.getElectricityAmount()
                    ));
                }
                if (latestBill.getOtherCharges() > 0) {
                    items.add(new TenantPortalDto.DuesBreakdown.LineItem(
                            latestBill.getOtherChargesDescription() != null ? latestBill.getOtherChargesDescription() : "Maintenance / Amenities",
                            latestBill.getOtherCharges()
                    ));
                }
            } else {
                res.setBillingMonth("October 2026");
                res.setStatus("PAID");
                res.setDueDate("2026-10-05");
                res.setTotalDue(0);
                items.add(new TenantPortalDto.DuesBreakdown.LineItem("Monthly Room Rent (Settled)", tenant.getMonthlyRent()));
            }
        } else {
            res.setBillingMonth("October 2026");
            res.setStatus("OVERDUE");
            res.setDueDate("2026-10-05");
            res.setTotalDue(9844);
            items.add(new TenantPortalDto.DuesBreakdown.LineItem("Monthly Room Rent", 8500));
            items.add(new TenantPortalDto.DuesBreakdown.LineItem("Electricity (128 units @ ₹10.5)", 1344));
        }

        res.setLineItems(items);
        return res;
    }

    public List<Payment> getHistory(String tenantIdOrEmail) {
        List<Tenant> allTenancies = findAllTenancies(tenantIdOrEmail);
        if (!allTenancies.isEmpty()) {
            List<String> tenantIds = allTenancies.stream().map(Tenant::getId).toList();
            return paymentRepository.findByTenantIdInOrderByPaymentDateDesc(tenantIds);
        }
        return List.of();
    }

    public List<MeterReading> getElectricityReadings(String tenantIdOrEmail) {
        List<Tenant> allTenancies = findAllTenancies(tenantIdOrEmail);
        if (!allTenancies.isEmpty()) {
            List<MeterReading> readings = new ArrayList<>();
            for (Tenant t : allTenancies) {
                readings.addAll(meterReadingRepository.findByTenantIdOrderByReadingDateDesc(t.getId()));
            }
            return readings;
        }
        return List.of();
    }

    public List<TenantPortalDto.NotificationItem> getNotifications(String tenantIdOrEmail) {
        List<TenantPortalDto.NotificationItem> notifications = new ArrayList<>();
        notifications.add(new TenantPortalDto.NotificationItem("n-1", "Invoice Generated for October 2026", "Your rent & electricity bill of ₹9,844 is due on 05 Oct 2026.", "01 Oct 2026", "BILL"));
        notifications.add(new TenantPortalDto.NotificationItem("n-2", "Payment Received - ₹9,850", "Payment verified via UPI. Receipt #HOD-2609-0012 is ready to download.", "26 Oct 2026", "RECEIPT"));
        notifications.add(new TenantPortalDto.NotificationItem("n-3", "Water Tank Cleaning Notice", "Scheduled maintenance on Sunday 10:00 AM - 01:00 PM.", "24 Oct 2026", "MAINTENANCE"));
        return notifications;
    }
}
