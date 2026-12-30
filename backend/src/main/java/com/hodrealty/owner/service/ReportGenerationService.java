package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.*;
import com.hodrealty.owner.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportGenerationService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");

    private final PropertyRepository propertyRepository;
    private final RoomRepository roomRepository;
    private final TenantRepository tenantRepository;
    private final BillRepository billRepository;
    private final PaymentRepository paymentRepository;
    private final ExpenseRepository expenseRepository;

    public ReportGenerationService(PropertyRepository propertyRepository,
                                   RoomRepository roomRepository,
                                   TenantRepository tenantRepository,
                                   BillRepository billRepository,
                                   PaymentRepository paymentRepository,
                                   ExpenseRepository expenseRepository) {
        this.propertyRepository = propertyRepository;
        this.roomRepository = roomRepository;
        this.tenantRepository = tenantRepository;
        this.billRepository = billRepository;
        this.paymentRepository = paymentRepository;
        this.expenseRepository = expenseRepository;
    }

    public static class ReportResult {
        private String reportType;
        private String title;
        private String periodFrom;
        private String periodTo;
        private List<String> columns = new ArrayList<>();
        private List<List<String>> rows = new ArrayList<>();
        private Map<String, Double> summary = new LinkedHashMap<>();
        private Map<String, Double> propertyTotals = new LinkedHashMap<>();

        public String getReportType() { return reportType; }
        public void setReportType(String reportType) { this.reportType = reportType; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getPeriodFrom() { return periodFrom; }
        public void setPeriodFrom(String periodFrom) { this.periodFrom = periodFrom; }
        public String getPeriodTo() { return periodTo; }
        public void setPeriodTo(String periodTo) { this.periodTo = periodTo; }
        public List<String> getColumns() { return columns; }
        public void setColumns(List<String> columns) { this.columns = columns; }
        public List<List<String>> getRows() { return rows; }
        public void setRows(List<List<String>> rows) { this.rows = rows; }
        public Map<String, Double> getSummary() { return summary; }
        public void setSummary(Map<String, Double> summary) { this.summary = summary; }
        public Map<String, Double> getPropertyTotals() { return propertyTotals; }
        public void setPropertyTotals(Map<String, Double> propertyTotals) { this.propertyTotals = propertyTotals; }
    }

    public ReportResult generate(String orgId, String reportType, String fromDate, String toDate,
                                 String propertyId, String floor, String roomId, String tenantId, String status) {
        String type = reportType != null ? reportType.toUpperCase() : "MONTHLY_OUTSTANDING";
        LocalDate today = LocalDate.now(ZONE);
        LocalDate[] range = resolveDateRange(type, fromDate, toDate, today);
        LocalDate from = range[0];
        LocalDate to = range[1];

        List<Property> props = propertyRepository.findByOrgId(orgId).stream()
                .filter(p -> propertyId == null || propertyId.isBlank() || propertyId.equals(p.getId()))
                .toList();
        Map<String, Property> propMap = props.stream().collect(Collectors.toMap(Property::getId, p -> p, (a, b) -> a));

        List<Room> rooms = roomRepository.findByOrgIdAndArchivedFalse(orgId).stream()
                .filter(r -> propertyId == null || propertyId.isBlank() || propertyId.equals(r.getPropertyId()))
                .filter(r -> floor == null || floor.isBlank() || floor.equalsIgnoreCase(r.getFloor()))
                .filter(r -> roomId == null || roomId.isBlank() || roomId.equals(r.getId()))
                .toList();
        Map<String, Room> roomMap = rooms.stream().collect(Collectors.toMap(Room::getId, r -> r, (a, b) -> a));

        List<Tenant> tenants = tenantRepository.findByOrgId(orgId).stream()
                .filter(t -> propertyId == null || propertyId.isBlank() || propertyId.equals(t.getPropertyId()))
                .filter(t -> roomId == null || roomId.isBlank() || roomId.equals(t.getRoomId()))
                .filter(t -> tenantId == null || tenantId.isBlank() || tenantId.equals(t.getId()))
                .toList();

        List<Payment> payments = paymentRepository.findByOrgIdOrderByPaymentDateDesc(orgId).stream()
                .filter(p -> !p.isReversed() && !"REVERSED".equalsIgnoreCase(p.getStatus()))
                .filter(p -> propertyId == null || propertyId.isBlank() || propertyId.equals(p.getPropertyId()))
                .filter(p -> floor == null || floor.isBlank() || floor.equalsIgnoreCase(p.getFloor()))
                .filter(p -> roomId == null || roomId.isBlank() || roomId.equals(p.getRoomId()))
                .filter(p -> tenantId == null || tenantId.isBlank() || tenantId.equals(p.getTenantId()))
                .filter(p -> inDateRange(p.getPaymentDate(), from, to))
                .toList();

        List<Expense> expenses = expenseRepository.findByOrgIdOrderByExpenseDateDesc(orgId).stream()
                .filter(e -> propertyId == null || propertyId.isBlank() || propertyId.equals(e.getPropertyId()))
                .filter(e -> inDateRange(e.getExpenseDate(), from, to))
                .toList();

        ReportResult res = new ReportResult();
        res.setReportType(type);
        res.setPeriodFrom(from.toString());
        res.setPeriodTo(to.toString());
        res.setTitle(formatTitle(type));

        if (type.contains("OUTSTANDING")) {
            buildOutstandingReport(res, orgId, tenants, propMap, roomMap, status);
        } else if (type.equals("EXPENSE_REPORT")) {
            buildExpenseReport(res, expenses, propMap);
        } else if (type.equals("INCOME_EXPENSE_SUMMARY") || type.equals("PROPERTY_FINANCIAL_SUMMARY")) {
            buildPropertyFinancialReport(res, props, payments, expenses);
        } else if (type.equals("OCCUPANCY_REPORT")) {
            buildOccupancyReport(res, rooms, propMap);
        } else if (type.equals("SECURITY_DEPOSIT")) {
            buildSecurityDepositReport(res, tenants, propMap);
        } else {
            buildCollectionReport(res, type, payments, propMap);
        }

        return res;
    }

    private void buildOutstandingReport(ReportResult res, String orgId, List<Tenant> tenants,
                                        Map<String, Property> propMap, Map<String, Room> roomMap, String statusFilter) {
        res.setColumns(List.of(
                "Property", "Floor", "Room", "Tenant", "Monthly Rent",
                "Prev Dues", "Maint Dues", "Elec Dues", "Total Outstanding", "Due Day", "Status"
        ));
        double grandTotal = 0;
        for (Tenant t : tenants) {
            if (!"ACTIVE".equalsIgnoreCase(t.getStatus()) && !"NOTICE".equalsIgnoreCase(t.getStatus())) continue;
            Property p = propMap.get(t.getPropertyId());
            Room r = roomMap.get(t.getRoomId());
            if (!roomMap.isEmpty() && r == null) continue;

            double outstanding = Math.max(0, t.getOutstandingBalance());
            String payStatus = outstanding > 0 ? "OUTSTANDING" : "PAID";
            if (statusFilter != null && !statusFilter.isBlank() && !statusFilter.equalsIgnoreCase("ALL")
                    && !statusFilter.equalsIgnoreCase(payStatus)) {
                continue;
            }

            double maint = p != null ? p.getCleaningCharges() + p.getWaterCharges() : 0;
            int dueDay = t.getRentDueDay() > 0 ? t.getRentDueDay() : (p != null && p.getDefaultRentDueDay() > 0 ? p.getDefaultRentDueDay() : 5);
            String propName = p != null ? p.getName() : (t.getPropertyName() != null ? t.getPropertyName() : "-");
            String floorName = r != null && r.getFloor() != null ? r.getFloor() : "Ground Floor";

            res.getRows().add(List.of(
                    propName,
                    floorName,
                    t.getRoomNumber() != null ? t.getRoomNumber() : "-",
                    t.getFullName(),
                    fmtInr(t.getMonthlyRent()),
                    fmtInr(outstanding),
                    fmtInr(maint),
                    fmtInr(0),
                    fmtInr(outstanding),
                    dueDay + "th",
                    payStatus
            ));
            grandTotal += outstanding;
            res.getPropertyTotals().merge(propName, outstanding, Double::sum);
        }
        res.getSummary().put("Total Outstanding", round2(grandTotal));
        res.getSummary().put("Tenants Listed", (double) res.getRows().size());
    }

    private void buildCollectionReport(ReportResult res, String type, List<Payment> payments, Map<String, Property> propMap) {
        res.setColumns(List.of(
                "Date", "Receipt #", "Property", "Room", "Tenant", "Mode",
                "Rent", "Maintenance", "Electricity", "Advance", "Total"
        ));
        double total = 0, rent = 0, maint = 0, elec = 0, adv = 0;
        for (Payment p : payments) {
            if (type.equals("ELECTRICITY_COLLECTION") && p.getElectricityAmount() <= 0) continue;
            if (type.equals("MAINTENANCE_COLLECTION") && p.getMaintenanceAmount() <= 0) continue;
            if (type.equals("ADVANCE_RENT") && p.getAdvanceAmount() <= 0) continue;

            Property prop = propMap.get(p.getPropertyId());
            String propName = prop != null ? prop.getName() : (p.getPropertyName() != null ? p.getPropertyName() : "-");

            res.getRows().add(List.of(
                    p.getPaymentDate() != null ? p.getPaymentDate() : "-",
                    p.getReceiptNumber() != null ? p.getReceiptNumber() : "-",
                    propName,
                    p.getRoomNumber() != null ? p.getRoomNumber() : "-",
                    p.getTenantName() != null ? p.getTenantName() : "-",
                    p.getPaymentMode() != null ? p.getPaymentMode() : "-",
                    fmtInr(p.getRentAmount()),
                    fmtInr(p.getMaintenanceAmount()),
                    fmtInr(p.getElectricityAmount()),
                    fmtInr(p.getAdvanceAmount()),
                    fmtInr(p.getAmount())
            ));
            total += p.getAmount();
            rent += p.getRentAmount();
            maint += p.getMaintenanceAmount();
            elec += p.getElectricityAmount();
            adv += p.getAdvanceAmount();
            res.getPropertyTotals().merge(propName, p.getAmount(), Double::sum);
        }
        res.getSummary().put("Total Collection", round2(total));
        res.getSummary().put("Rent Collection", round2(rent));
        res.getSummary().put("Maintenance Collection", round2(maint));
        res.getSummary().put("Electricity Collection", round2(elec));
        res.getSummary().put("Advance Rent Collection", round2(adv));
    }

    private void buildExpenseReport(ReportResult res, List<Expense> expenses, Map<String, Property> propMap) {
        res.setColumns(List.of("Date", "Property", "Category", "Description", "Amount"));
        double total = 0;
        for (Expense e : expenses) {
            Property prop = propMap.get(e.getPropertyId());
            String propName = prop != null ? prop.getName() : "Organization";
            res.getRows().add(List.of(
                    e.getExpenseDate() != null ? e.getExpenseDate() : "-",
                    propName,
                    e.getCategory() != null ? e.getCategory() : "-",
                    e.getDescription() != null ? e.getDescription() : "-",
                    fmtInr(e.getAmount())
            ));
            total += e.getAmount();
            res.getPropertyTotals().merge(propName, e.getAmount(), Double::sum);
        }
        res.getSummary().put("Total Expenses", round2(total));
    }

    private void buildPropertyFinancialReport(ReportResult res, List<Property> props,
                                              List<Payment> payments, List<Expense> expenses) {
        res.setColumns(List.of("Property", "Rent", "Maintenance", "Electricity", "Total Collection", "Expenses", "Net Income"));
        double totCol = 0, totExp = 0;
        for (Property prop : props) {
            List<Payment> pp = payments.stream().filter(p -> prop.getId().equals(p.getPropertyId())).toList();
            List<Expense> pe = expenses.stream().filter(e -> prop.getId().equals(e.getPropertyId())).toList();

            double rent = pp.stream().mapToDouble(Payment::getRentAmount).sum();
            double maint = pp.stream().mapToDouble(Payment::getMaintenanceAmount).sum();
            double elec = pp.stream().mapToDouble(Payment::getElectricityAmount).sum();
            double col = pp.stream().mapToDouble(Payment::getAmount).sum();
            double exp = pe.stream().mapToDouble(Expense::getAmount).sum();
            double net = col - exp;

            res.getRows().add(List.of(
                    prop.getName(),
                    fmtInr(rent),
                    fmtInr(maint),
                    fmtInr(elec),
                    fmtInr(col),
                    fmtInr(exp),
                    fmtInr(net)
            ));
            totCol += col;
            totExp += exp;
            res.getPropertyTotals().put(prop.getName(), round2(net));
        }
        res.getSummary().put("Total Collection", round2(totCol));
        res.getSummary().put("Total Expenses", round2(totExp));
        res.getSummary().put("Net Income", round2(totCol - totExp));
    }

    private void buildOccupancyReport(ReportResult res, List<Room> rooms, Map<String, Property> propMap) {
        res.setColumns(List.of("Property", "Floor", "Room", "Status", "Tenant", "Monthly Rent"));
        long occupied = 0;
        for (Room r : rooms) {
            Property p = propMap.get(r.getPropertyId());
            if (r.isOccupied()) occupied++;
            res.getRows().add(List.of(
                    p != null ? p.getName() : "-",
                    r.getFloor() != null ? r.getFloor() : "Ground Floor",
                    r.getRoomNumber(),
                    r.isOccupied() ? "OCCUPIED" : "VACANT",
                    r.getCurrentTenantName() != null ? r.getCurrentTenantName() : "-",
                    fmtInr(r.getMonthlyRent())
            ));
        }
        res.getSummary().put("Total Rooms", (double) rooms.size());
        res.getSummary().put("Occupied Rooms", (double) occupied);
        res.getSummary().put("Vacant Rooms", (double) (rooms.size() - occupied));
    }

    private void buildSecurityDepositReport(ReportResult res, List<Tenant> tenants, Map<String, Property> propMap) {
        res.setColumns(List.of("Property", "Room", "Tenant", "Status", "Security Deposit"));
        double total = 0;
        for (Tenant t : tenants) {
            Property p = propMap.get(t.getPropertyId());
            res.getRows().add(List.of(
                    p != null ? p.getName() : (t.getPropertyName() != null ? t.getPropertyName() : "-"),
                    t.getRoomNumber() != null ? t.getRoomNumber() : "-",
                    t.getFullName(),
                    t.getStatus(),
                    fmtInr(t.getSecurityDeposit())
            ));
            total += t.getSecurityDeposit();
        }
        res.getSummary().put("Total Security Deposit", round2(total));
    }

    private LocalDate[] resolveDateRange(String type, String fromStr, String toStr, LocalDate today) {
        if (fromStr != null && !fromStr.isBlank() && toStr != null && !toStr.isBlank()) {
            try {
                return new LocalDate[]{LocalDate.parse(fromStr), LocalDate.parse(toStr)};
            } catch (Exception ignored) {}
        }
        if (type.startsWith("DAILY_")) return new LocalDate[]{today, today};
        if (type.startsWith("WEEKLY_")) return new LocalDate[]{today.minusDays(6), today};
        if (type.startsWith("QUARTERLY_")) return new LocalDate[]{today.minusMonths(3).withDayOfMonth(1), today};
        if (type.startsWith("YEARLY_")) return new LocalDate[]{LocalDate.of(today.getYear(), 1, 1), today};
        YearMonth ym = YearMonth.from(today);
        return new LocalDate[]{ym.atDay(1), ym.atEndOfMonth()};
    }

    private boolean inDateRange(String dateStr, LocalDate from, LocalDate to) {
        if (dateStr == null || dateStr.isBlank()) return false;
        try {
            LocalDate d = LocalDate.parse(dateStr.substring(0, Math.min(10, dateStr.length())));
            return !d.isBefore(from) && !d.isAfter(to);
        } catch (Exception e) {
            return false;
        }
    }

    private String formatTitle(String type) {
        return Arrays.stream(type.split("_"))
                .map(w -> w.isEmpty() ? w : w.charAt(0) + w.substring(1).toLowerCase())
                .collect(Collectors.joining(" "));
    }

    private String fmtInr(double val) {
        return "Rs. " + String.format("%,.0f", Math.round(val));
    }

    private double round2(double val) {
        return Math.round(val * 100.0) / 100.0;
    }
}
