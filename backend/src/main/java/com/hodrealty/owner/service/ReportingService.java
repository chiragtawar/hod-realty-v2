package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.Bill;
import com.hodrealty.owner.entity.Payment;
import com.hodrealty.owner.repository.BillRepository;
import com.hodrealty.owner.repository.PaymentRepository;
import com.hodrealty.owner.entity.Expense;
import com.hodrealty.owner.repository.ExpenseRepository;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import com.hodrealty.owner.dto.DashboardMetricsDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Month;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportingService {

    private final PaymentRepository paymentRepository;
    private final BillRepository billRepository;
    private final TenantRepository tenantRepository;
    private final RoomRepository roomRepository;
    private final PropertyRepository propertyRepository;
    private final ExpenseRepository expenseRepository;

    public ReportingService(PaymentRepository paymentRepository,
                            BillRepository billRepository,
                            TenantRepository tenantRepository,
                            RoomRepository roomRepository) {
        this(paymentRepository, billRepository, tenantRepository, roomRepository, null, null);
    }

    @Autowired
    public ReportingService(PaymentRepository paymentRepository,
                            BillRepository billRepository,
                            TenantRepository tenantRepository,
                            RoomRepository roomRepository,
                            PropertyRepository propertyRepository,
                            ExpenseRepository expenseRepository) {
        this.paymentRepository = paymentRepository;
        this.billRepository = billRepository;
        this.tenantRepository = tenantRepository;
        this.roomRepository = roomRepository;
        this.propertyRepository = propertyRepository;
        this.expenseRepository = expenseRepository;
    }

    private static final ZoneId BUSINESS_ZONE = ZoneId.of("Asia/Kolkata");

    public DashboardMetricsDto getDashboardMetrics(String orgId) {
        LocalDate now = LocalDate.now(BUSINESS_ZONE);
        return getDashboardMetrics(orgId, "MONTHLY", now.getMonthValue(), now.getYear(), "1Y", now);
    }

    public DashboardMetricsDto getDashboardMetrics(String orgId, String mode, Integer month, Integer year, String range) {
        return getDashboardMetrics(orgId, mode, month, year, range, LocalDate.now(BUSINESS_ZONE));
    }

    public DashboardMetricsDto getDashboardMetrics(String orgId, String mode, Integer month, Integer year, String range, LocalDate asOfDate) {
        DashboardMetricsDto dto = new DashboardMetricsDto();
        LocalDate now = asOfDate != null ? asOfDate : LocalDate.now(BUSINESS_ZONE);
        String normalizedMode = "YEARLY".equalsIgnoreCase(mode) ? "YEARLY" : "MONTHLY";
        dto.setMode(normalizedMode);

        List<Payment> allPayments = paymentRepository.findByOrgIdOrderByPaymentDateDesc(orgId).stream()
                .filter(p -> !p.isReversed() && !"REVERSED".equalsIgnoreCase(p.getStatus()) && !"VOIDED".equalsIgnoreCase(p.getStatus()))
                .toList();
        List<Bill> allBills = billRepository.findByOrgIdOrderByDueDateDesc(orgId);
        Map<String, Bill> billsById = allBills.stream()
                .filter(b -> b.getId() != null)
                .collect(Collectors.toMap(Bill::getId, b -> b, (a, b) -> a));
        List<Expense> allExpenses = expenseRepository != null
                ? expenseRepository.findByOrgIdOrderByExpenseDateDesc(orgId)
                : List.of();

        // Determine reporting window
        LocalDate startDate;
        LocalDate endDate;
        String normalizedRange = range != null ? range.toUpperCase() : "1Y";
        int targetYear = year != null && year > 2000 ? year : now.getYear();
        int targetMonth = month != null && month >= 1 && month <= 12 ? month : now.getMonthValue();

        if ("MONTHLY".equals(normalizedMode)) {
            startDate = LocalDate.of(targetYear, targetMonth, 1);
            endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
            String label = Month.of(targetMonth).getDisplayName(TextStyle.FULL, Locale.ENGLISH) + " " + targetYear;
            dto.setMonth(label);
            dto.setPeriodLabel(label);
        } else {
            int endYear = now.getYear();
            int startYear = switch (normalizedRange) {
                case "2Y" -> endYear - 1;
                case "3Y" -> endYear - 2;
                case "4Y" -> endYear - 3;
                case "5Y" -> endYear - 4;
                case "MAX" -> findEarliestYear(allPayments, allBills, allExpenses, endYear);
                default -> endYear; // 1Y
            };
            startDate = LocalDate.of(startYear, 1, 1);
            endDate = LocalDate.of(endYear, 12, 31);
            String label = startYear == endYear ? String.valueOf(endYear) : startYear + " – " + endYear;
            dto.setMonth(label);
            dto.setPeriodLabel(label);
        }

        // Filter payments in period & compute collections without double counting
        double totalCollection = 0;
        double rentCollection = 0;
        double electricityCollection = 0;
        double maintenanceCollection = 0;

        List<Payment> periodPayments = new ArrayList<>();
        for (Payment p : allPayments) {
            LocalDate pDate = parseDateSafe(p.getPaymentDate());
            if (pDate != null && !pDate.isBefore(startDate) && !pDate.isAfter(endDate)) {
                periodPayments.add(p);
                totalCollection += p.getAmount();

                if (p.getAllocations() != null && !p.getAllocations().isEmpty()) {
                    for (Payment.AllocationItem item : p.getAllocations()) {
                        String type = item.getChargeType() != null ? item.getChargeType().toUpperCase() : "";
                        if ("RENT".equals(type)) {
                            rentCollection += item.getAllocatedAmount();
                        } else if ("ELECTRICITY".equals(type)) {
                            electricityCollection += item.getAllocatedAmount();
                        } else if ("MAINTENANCE".equals(type) || "CLEANING".equals(type) || "WATER".equals(type)) {
                            maintenanceCollection += item.getAllocatedAmount();
                        }
                    }
                } else {
                    Bill linked = p.getBillId() != null ? billsById.get(p.getBillId()) : null;
                    if (linked != null && linked.getTotalAmount() > 0) {
                        double ratio = p.getAmount() / linked.getTotalAmount();
                        rentCollection += round2(linked.getRentAmount() * ratio);
                        electricityCollection += round2(linked.getElectricityAmount() * ratio);
                        maintenanceCollection += round2(linked.getOtherCharges() * ratio);
                    } else {
                        rentCollection += p.getAmount();
                    }
                }
            }
        }

        // Filter unpaid bills within reporting window for the graph
        List<Bill> periodOutstandingBills = new ArrayList<>();
        for (Bill b : allBills) {
            if ("PAID".equalsIgnoreCase(b.getStatus()) || b.getBalanceDue() <= 0) {
                continue;
            }
            LocalDate bDate = parseBillDate(b);
            if (bDate != null && !bDate.isBefore(startDate) && !bDate.isAfter(endDate)) {
                periodOutstandingBills.add(b);
            }
        }

        // Compute Total Outstanding as of today (irrespective of selected dashboard month/year filter)
        List<com.hodrealty.owner.entity.Property> propertiesList = propertyRepository != null ? propertyRepository.findByOrgId(orgId) : List.of();
        Map<String, com.hodrealty.owner.entity.Property> propById = propertiesList.stream()
                .filter(p -> p.getId() != null)
                .collect(Collectors.toMap(com.hodrealty.owner.entity.Property::getId, p -> p, (a, b) -> a));
        List<Room> rooms = roomRepository.findByOrgIdAndArchivedFalse(orgId);
        Map<String, Room> roomById = rooms.stream()
                .filter(r -> r.getId() != null)
                .collect(Collectors.toMap(Room::getId, r -> r, (a, b) -> a));
        List<Tenant> tenants = tenantRepository.findByOrgId(orgId);

        OutstandingSummary maturedSummary = computeMaturedOutstandingAsOf(now, tenants, allBills, allPayments, propById, roomById);
        double totalOutstanding = maturedSummary.totalOutstanding;
        long pendingCount = maturedSummary.pendingCount;

        // Filter expenses in period
        double totalExpenses = 0;
        for (Expense e : allExpenses) {
            LocalDate eDate = parseDateSafe(e.getExpenseDate());
            if (eDate != null && !eDate.isBefore(startDate) && !eDate.isAfter(endDate)) {
                totalExpenses += e.getAmount();
            }
        }

        dto.setTotalCollection(round2(totalCollection));
        dto.setTotalOutstanding(round2(totalOutstanding));
        dto.setRentCollection(round2(rentCollection));
        dto.setElectricityCollection(round2(electricityCollection));
        dto.setMaintenanceCollection(round2(maintenanceCollection));
        dto.setTotalExpenses(round2(totalExpenses));
        dto.setNetIncome(round2(totalCollection - totalExpenses));

        dto.setCollectedThisMonth(round2(totalCollection));
        dto.setOutstandingDues(round2(totalOutstanding));
        dto.setPendingBillsCount(pendingCount);

        // Current status cards (always reflects live property/room/tenant counts)
        long totalProperties = propertiesList.size();
        long totalRooms = rooms.size();
        long occupied = rooms.stream().filter(Room::isOccupied).count();
        long vacant = Math.max(0, totalRooms - occupied);
        double occPercentage = totalRooms > 0 ? ((double) occupied / totalRooms) * 100.0 : 0.0;

        long activeTenants = tenants.stream()
                .filter(t -> "ACTIVE".equalsIgnoreCase(t.getStatus()) || "NOTICE".equalsIgnoreCase(t.getStatus()))
                .count();

        dto.setTotalProperties(totalProperties);
        dto.setTotalRooms(totalRooms);
        dto.setOccupiedRooms(occupied);
        dto.setVacantRooms(vacant);
        dto.setActiveTenants(activeTenants);
        dto.setOccupancyPercentage(Math.round(occPercentage * 10.0) / 10.0);

        // Top Outstanding Tenants
        List<DashboardMetricsDto.TenantDueItem> dueItems = tenants.stream()
                .filter(t -> t.getOutstandingBalance() > 0)
                .sorted(Comparator.comparingDouble(Tenant::getOutstandingBalance).reversed())
                .limit(5)
                .map(t -> new DashboardMetricsDto.TenantDueItem(
                        t.getId(),
                        t.getFullName(),
                        t.getPhone(),
                        t.getRoomNumber(),
                        t.getPropertyName(),
                        t.getOutstandingBalance(),
                        t.getStatus()
                ))
                .toList();
        dto.setTopOutstandingDues(dueItems);

        // Collection vs Outstanding Graph
        dto.setCollectionVsOutstanding(buildGraphPoints(
                normalizedMode, normalizedRange, startDate, endDate, periodPayments, periodOutstandingBills
        ));

        // Legacy 6-month trend
        dto.setBilledVsCollected(getBilledVsCollectedTrend(orgId));

        return dto;
    }

    private List<DashboardMetricsDto.CollectionVsOutstandingPoint> buildGraphPoints(
            String mode,
            String range,
            LocalDate startDate,
            LocalDate endDate,
            List<Payment> payments,
            List<Bill> outstandingBills) {

        List<DashboardMetricsDto.CollectionVsOutstandingPoint> points = new ArrayList<>();

        if ("MONTHLY".equals(mode)) {
            int days = startDate.lengthOfMonth();
            double[] collectedByDay = new double[days + 1];
            double[] outstandingByDay = new double[days + 1];

            for (Payment p : payments) {
                LocalDate d = parseDateSafe(p.getPaymentDate());
                if (d != null) collectedByDay[d.getDayOfMonth()] += p.getAmount();
            }
            for (Bill b : outstandingBills) {
                LocalDate d = parseBillDate(b);
                if (d != null) outstandingByDay[d.getDayOfMonth()] += b.getBalanceDue();
            }
            for (int day = 1; day <= days; day++) {
                points.add(new DashboardMetricsDto.CollectionVsOutstandingPoint(
                        String.valueOf(day),
                        round2(collectedByDay[day]),
                        round2(outstandingByDay[day])
                ));
            }
        } else if ("1Y".equals(range)) {
            double[] collectedByMonth = new double[13];
            double[] outstandingByMonth = new double[13];

            for (Payment p : payments) {
                LocalDate d = parseDateSafe(p.getPaymentDate());
                if (d != null) collectedByMonth[d.getMonthValue()] += p.getAmount();
            }
            for (Bill b : outstandingBills) {
                LocalDate d = parseBillDate(b);
                if (d != null) outstandingByMonth[d.getMonthValue()] += b.getBalanceDue();
            }
            for (int m = 1; m <= 12; m++) {
                String label = Month.of(m).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
                points.add(new DashboardMetricsDto.CollectionVsOutstandingPoint(
                        label,
                        round2(collectedByMonth[m]),
                        round2(outstandingByMonth[m])
                ));
            }
        } else {
            int startY = startDate.getYear();
            int endY = endDate.getYear();
            Map<Integer, Double> collectedByYear = new LinkedHashMap<>();
            Map<Integer, Double> outstandingByYear = new LinkedHashMap<>();
            for (int y = startY; y <= endY; y++) {
                collectedByYear.put(y, 0.0);
                outstandingByYear.put(y, 0.0);
            }
            for (Payment p : payments) {
                LocalDate d = parseDateSafe(p.getPaymentDate());
                if (d != null && collectedByYear.containsKey(d.getYear())) {
                    collectedByYear.put(d.getYear(), collectedByYear.get(d.getYear()) + p.getAmount());
                }
            }
            for (Bill b : outstandingBills) {
                LocalDate d = parseBillDate(b);
                if (d != null && outstandingByYear.containsKey(d.getYear())) {
                    outstandingByYear.put(d.getYear(), outstandingByYear.get(d.getYear()) + b.getBalanceDue());
                }
            }
            for (int y = startY; y <= endY; y++) {
                points.add(new DashboardMetricsDto.CollectionVsOutstandingPoint(
                        String.valueOf(y),
                        round2(collectedByYear.get(y)),
                        round2(outstandingByYear.get(y))
                ));
            }
        }

        return points;
    }

    private int findEarliestYear(List<Payment> payments, List<Bill> bills, List<Expense> expenses, int fallbackYear) {
        int min = fallbackYear;
        for (Payment p : payments) {
            LocalDate d = parseDateSafe(p.getPaymentDate());
            if (d != null && d.getYear() < min) min = d.getYear();
        }
        for (Bill b : bills) {
            LocalDate d = parseBillDate(b);
            if (d != null && d.getYear() < min) min = d.getYear();
        }
        for (Expense e : expenses) {
            LocalDate d = parseDateSafe(e.getExpenseDate());
            if (d != null && d.getYear() < min) min = d.getYear();
        }
        return min;
    }

    private LocalDate parseBillDate(Bill b) {
        LocalDate d = parseDateSafe(b.getDueDate());
        if (d != null) return d;
        if (b.getBillingMonth() != null && b.getBillingMonth().matches("\\d{4}-\\d{2}")) {
            return parseDateSafe(b.getBillingMonth() + "-01");
        }
        return null;
    }

    private LocalDate parseDateSafe(String dateStr) {
        if (dateStr == null || dateStr.isBlank()) return null;
        try {
            return LocalDate.parse(dateStr.substring(0, Math.min(10, dateStr.length())));
        } catch (Exception e) {
            return null;
        }
    }

    private record OutstandingSummary(double totalOutstanding, long pendingCount) {}

    private OutstandingSummary computeMaturedOutstandingAsOf(
            LocalDate today,
            List<Tenant> tenants,
            List<Bill> allBills,
            List<Payment> allPayments,
            Map<String, com.hodrealty.owner.entity.Property> propById,
            Map<String, Room> roomById) {

        String ym = today.format(DateTimeFormatter.ofPattern("yyyy-MM"));
        String monthNameYear = today.format(DateTimeFormatter.ofPattern("MMMM yyyy", Locale.ENGLISH));

        Map<String, List<Bill>> billsByTenant = allBills.stream()
                .filter(b -> b.getTenantId() != null)
                .collect(Collectors.groupingBy(Bill::getTenantId));

        Map<String, List<Payment>> paymentsThisMonthByTenant = allPayments.stream()
                .filter(p -> p.getTenantId() != null && p.getPaymentDate() != null && p.getPaymentDate().startsWith(ym))
                .collect(Collectors.groupingBy(Payment::getTenantId));

        double total = 0.0;
        long pendingCount = 0;

        // 1. Sum matured unpaid bills
        Set<String> tenantsWithBillsThisMonth = new HashSet<>();
        for (Bill b : allBills) {
            if (b.getTenantId() != null && b.getBillingMonth() != null &&
                    (b.getBillingMonth().equalsIgnoreCase(ym) || b.getBillingMonth().equalsIgnoreCase(monthNameYear))) {
                tenantsWithBillsThisMonth.add(b.getTenantId());
            }
            if ("PAID".equalsIgnoreCase(b.getStatus()) || b.getBalanceDue() <= 0) continue;
            LocalDate due = parseDateSafe(b.getDueDate());
            if (due == null || !due.isAfter(today)) {
                total += b.getBalanceDue();
                pendingCount++;
            }
        }

        // 2. For active/notice tenants without a current-month bill, check matured rent as of today & any unbilled carried balance
        for (Tenant t : tenants) {
            boolean isActive = "ACTIVE".equalsIgnoreCase(t.getStatus()) || "NOTICE".equalsIgnoreCase(t.getStatus());
            List<Bill> tBills = t.getId() != null ? billsByTenant.getOrDefault(t.getId(), List.of()) : List.of();
            boolean hasAnyOpenBill = t.getId() == null || tBills.stream().anyMatch(b -> !"PAID".equalsIgnoreCase(b.getStatus()) && b.getBalanceDue() > 0);

            if (!hasAnyOpenBill && t.getOutstandingBalance() > 0) {
                total += t.getOutstandingBalance();
                pendingCount++;
            }

            if (isActive && t.getId() != null && !tenantsWithBillsThisMonth.contains(t.getId()) && t.getMonthlyRent() > 0) {
                Room room = t.getRoomId() != null ? roomById.get(t.getRoomId()) : null;
                com.hodrealty.owner.entity.Property prop = t.getPropertyId() != null ? propById.get(t.getPropertyId()) : null;
                int configuredDueDay = t.getRentDueDay() > 0 ? t.getRentDueDay()
                        : (room != null && room.getRentDueDay() > 0 ? room.getRentDueDay()
                        : (prop != null && prop.getDefaultRentDueDay() > 0 ? prop.getDefaultRentDueDay() : 5));
                int clampedDay = Math.min(configuredDueDay, today.lengthOfMonth());
                LocalDate dueDate = LocalDate.of(today.getYear(), today.getMonth(), clampedDay);

                if (!today.isBefore(dueDate)) {
                    double paidRentThisMonth = paymentsThisMonthByTenant.getOrDefault(t.getId(), List.of()).stream()
                            .mapToDouble(p -> p.getRentAmount() > 0 ? p.getRentAmount() : p.getAmount())
                            .sum();
                    double unbilledMaturedRent = Math.max(0.0, t.getMonthlyRent() - paidRentThisMonth);
                    if (unbilledMaturedRent > 0) {
                        total += unbilledMaturedRent;
                        if (!hasAnyOpenBill && t.getOutstandingBalance() <= 0) {
                            pendingCount++;
                        }
                    }
                }
            }
        }

        return new OutstandingSummary(round2(total), pendingCount);
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    public List<DashboardMetricsDto.MonthlyTrendItem> getBilledVsCollectedTrend(String orgId) {
        List<DashboardMetricsDto.MonthlyTrendItem> trend = new ArrayList<>();
        trend.add(new DashboardMetricsDto.MonthlyTrendItem("May", 65000, 62000));
        trend.add(new DashboardMetricsDto.MonthlyTrendItem("Jun", 70000, 69000));
        trend.add(new DashboardMetricsDto.MonthlyTrendItem("Jul", 72000, 71000));
        trend.add(new DashboardMetricsDto.MonthlyTrendItem("Aug", 75000, 73000));
        trend.add(new DashboardMetricsDto.MonthlyTrendItem("Sep", 77000, 76000));
        trend.add(new DashboardMetricsDto.MonthlyTrendItem("Oct", 75000, 45350));
        return trend;
    }
}
