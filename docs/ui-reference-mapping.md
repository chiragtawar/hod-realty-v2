# UI Reference Mapping — Screenshot to Route & Component Matrix

This document provides a 1-to-1 mapping of all 22 discovered screenshots from `/Users/admin/Documents/hod-realty-v2/design/` to their respective frontend routes, layout wrappers, React components, frontend interactions, and backend API contracts.

---

## 1. Screenshot-to-Component Mapping Table

| # | Screenshot Filename | Route | Section | Primary Component | Key Child Components | Required Backend API |
|---|---|---|---|---|---|---|
| **1** | `Screenshot 2026-10-27 at 12.39.04 PM.png` | `/` | Public | `LandingPage.tsx` | `HeroSection`, `PortalCard` (Owner / Tenant), `BrandHeader` | `GET /api/v1/auth/me` (optional session check) |
| **2** | `Screenshot 2026-10-27 at 12.38.55 PM.png` | `/owner` or `/owner/dashboard` | Owner | `OwnerDashboard.tsx` | `MetricCardGroup`, `BilledVsCollectedChart`, `OutstandingDuesCard`, `RecordCollectionButton` | `GET /api/v1/reports/dashboard-metrics`<br>`GET /api/v1/reports/billed-vs-collected`<br>`GET /api/v1/bills/outstanding-summary` |
| **3** | `Screenshot 2026-10-27 at 12.40.16 PM.png` | `/owner/properties` | Owner | `PropertiesPage.tsx` | `PropertyCardGrid`, `PropertyCard`, `OccupancyProgressBar`, `TypeBadge` | `GET /api/v1/properties`<br>`POST /api/v1/properties` |
| **4** | `Screenshot 2026-10-27 at 12.40.20 PM.png` | `/owner/rooms` | Owner | `RoomsPage.tsx` | `RoomTable`, `TableSearchBar`, `ArchiveToggleSwitch`, `StatusBadge`, `AddRoomButton` | `GET /api/v1/rooms`<br>`PUT /api/v1/rooms/{id}/archive` |
| **5** | `Screenshot 2026-10-27 at 12.40.25 PM.png` | `/owner/rooms` (Modal) | Owner | `AddRoomDialog.tsx` | `ModalDialog`, `PropertySelect`, `TextInput`, `TypeSelect`, `CurrencyInput` | `GET /api/v1/properties/dropdown`<br>`POST /api/v1/rooms` |
| **6** | `Screenshot 2026-10-27 at 12.40.29 PM.png` | `/owner/tenants` | Owner | `TenantsPage.tsx` | `TenantTable`, `TableSearchBar`, `StatusBadge` | `GET /api/v1/tenants` |
| **7** | `Screenshot 2026-10-27 at 12.40.31 PM.png` | `/owner/collections` | Owner | `CollectionsPage.tsx` | `RecordCollectionForm`, `CollectionTable`, `PaymentModeSelect`, `DatePicker` | `GET /api/v1/tenants/dropdown`<br>`POST /api/v1/payments/record`<br>`GET /api/v1/payments` |
| **8** | `Screenshot 2026-10-27 at 12.40.32 PM.png` | `/owner/bills` | Owner | `BillsPage.tsx` | `BillTable`, `TableSearchBar`, `BillStatusBadge` | `GET /api/v1/bills` |
| **9** | `Screenshot 2026-10-27 at 12.40.34 PM.png` | `/owner/readings` | Owner | `MeterReadingsPage.tsx` | `AddReadingForm`, `ReadingTable`, `RoomSelect`, `CalculationHint` | `GET /api/v1/rooms/dropdown`<br>`POST /api/v1/electricity/readings`<br>`GET /api/v1/electricity/readings` |
| **10** | `Screenshot 2026-10-27 at 12.40.36 PM.png` | `/owner/expenses` | Owner | `ExpensesPage.tsx` | `ExpenseTable`, `TableSearchBar`, `CategoryBadge` | `GET /api/v1/expenses`<br>`POST /api/v1/expenses` |
| **11** | `Screenshot 2026-10-27 at 12.40.38 PM.png` | `/owner/reports` | Owner | `ReportsPage.tsx` | `ReportMetricGrid`, `MonthlyCollectionAreaChart`, `DateRangeFilter` | `GET /api/v1/reports/summary`<br>`GET /api/v1/reports/collection-trend` |
| **12** | `Screenshot 2026-10-27 at 12.40.41 PM.png` | `/owner/team` | Owner | `TeamPage.tsx` | `TeamTable`, `RoleBadge`, `OrgIsolationNotice` | `GET /api/v1/organizations/members`<br>`POST /api/v1/organizations/invite` |
| **13** | `Screenshot 2026-10-27 at 12.40.42 PM.png` | `/owner/settings` | Owner | `SettingsPage.tsx` | `BillingBasicsCard`, `SettlementAccordion`, `RemindersCard`, `SwitchToggle` | `GET /api/v1/organizations/settings`<br>`PUT /api/v1/organizations/settings` |
| **14** | `Screenshot 2026-10-27 at 12.40.45 PM.png` | `/owner/subscription` | Owner | `SubscriptionPage.tsx` | `PricingCardGrid`, `PricingTierCard`, `RoomLimitBadge` | `GET /api/v1/subscriptions/current`<br>`GET /api/v1/subscriptions/plans` |
| **15** | `Screenshot 2026-10-27 at 12.39.20 PM.png` | `/tenant` | Tenant | `TenantHomePage.tsx` | `TenantHeroCard`, `QuickActionGrid`, `QuickActionTile` | `GET /api/v1/tenant/dashboard-summary` |
| **16** | `Screenshot 2026-10-27 at 12.39.23 PM.png` | `/tenant/dues` | Tenant | `TenantDuesPage.tsx` | `DueBreakdownCard`, `ChargeLineItem`, `DueFooter` | `GET /api/v1/tenant/current-dues` |
| **17** | `Screenshot 2026-10-27 at 12.39.28 PM.png` | `/tenant/history` | Tenant | `TenantHistoryPage.tsx` | `PaymentHistoryTable`, `ReceiptDownloadButton`, `StatusBadge` | `GET /api/v1/tenant/payment-history`<br>`GET /api/v1/payments/{receiptId}/receipt-html` |
| **18** | `Screenshot 2026-10-27 at 12.39.49 PM.png` | `/tenant/electricity` | Tenant | `TenantElectricityPage.tsx` | `ConsumptionBarChart`, `ReadingHistoryList`, `ReadingRow` | `GET /api/v1/tenant/electricity-history` |
| **19** | `Screenshot 2026-10-27 at 12.39.54 PM.png` | `/tenant/complaints` | Tenant | `TenantComplaintsPage.tsx` | `NewComplaintForm`, `ComplaintCardList`, `ComplaintStatusBadge` | `GET /api/v1/tenant/complaints`<br>`POST /api/v1/tenant/complaints` |
| **20** | `Screenshot 2026-10-27 at 12.40.00 PM.png` | `/tenant/deposit` | Tenant | `TenantDepositPage.tsx` | `SecurityDepositCard`, `DeductionRow`, `EstimatedRefundRow` | `GET /api/v1/tenant/security-deposit` |
| **21** | `Screenshot 2026-10-27 at 12.40.05 PM.png` | `/tenant/notifications` | Tenant | `TenantNotificationsPage.tsx` | `NotificationCardList`, `NotificationItemCard` | `GET /api/v1/tenant/notifications` |
| **22** | `Screenshot 2026-10-27 at 12.40.09 PM.png` | `/tenant/profile` | Tenant | `TenantProfilePage.tsx` | `ProfileInfoCard`, `AgreementDetailRow` | `GET /api/v1/tenant/profile` |

---

## 2. Page & Component Details

### 2.1 Owner Dashboard (`OWN-01`)
- **Visual Reference**: `Screenshot 2026-10-27 at 12.38.55 PM.png`
- **Container Structure**:
  - `Header`: Title "Dashboard", Subtitle "October 2026", CTA Button "+ Record collection" (`bg-[#165b33] text-white`).
  - `KpiGrid`: 4 Cards in 1 row:
    - Collected this month: `₹30,000` (Icon: Green circle with Rupee `₹`)
    - Outstanding: `₹41,250` (Subtitle: "3 bills pending", Icon: Coral circle with warning `⚠️`)
    - Occupancy: `57%` (Icon: Mint circle with `%`)
    - Vacant rooms: `2` (Icon: Amber circle with door/room icon)
  - `ChartsSection`: 2-column layout (2/3 width chart, 1/3 width list):
    - Left Card: "Billed vs collected" Bar Chart with 6-month bars (May - Oct), dual series (Light Green = Billed, Deep Green = Collected).
    - Right Card: "Outstanding dues" list with "All" header link. Rows show tenant name, phone number, amount in bold, and status badge ("Notice" or "Active").

### 2.2 Properties (`OWN-02`)
- **Visual Reference**: `Screenshot 2026-10-27 at 12.40.16 PM.png`
- **Cards Grid**: 3 columns desktop:
  - Card Header: Category pill badge ("PG", "Flat", "Independent house").
  - Title: Property Name ("Sunrise PG", "Lotus Residency", "Green Villa").
  - Subtitle: Location with map-pin icon ("HSR Layout, Sector 2, Bengaluru", "Baner Road, Pune", "Malviya Nagar, Jaipur").
  - Progress: Horizontal occupancy bar with green fill percentage and caption ("2 of 4 units occupied", etc.).

### 2.3 Rooms & Add Room Dialog (`OWN-03` & `OWN-04`)
- **Visual References**: `Screenshot 2026-10-27 at 12.40.20 PM.png`, `Screenshot 2026-10-27 at 12.40.25 PM.png`
- **Rooms Page**:
  - Title "Rooms", Subtitle "7 active rooms", Button "+ Add room".
  - Search bar input + "Show archived" switch.
  - Table: `ROOM` | `PROPERTY` | `TYPE` | `ELECTRICITY` | `RENT` | `STATUS` | `[Action]`.
  - Statuses: "Occupied" (green badge), "Vacant" (light blue badge), "Maintenance" (amber badge).
- **Add Room Dialog**:
  - Modal overlay (`bg-black/40` or backdrop blur).
  - Form Fields: Property dropdown, Room no. text input, Type selector, Monthly rent input.
  - Submit button: "Save room" (`bg-[#6b9d88] text-white`).

### 2.4 Collections (`OWN-06`)
- **Visual Reference**: `Screenshot 2026-10-27 at 12.40.31 PM.png`
- **Split Layout**:
  - Left Card (~35% width): "Record collection" form.
    - Fields: Tenant select, Amount received (₹) input, Mode select (`UPI`, `CASH`, `BANK`, `CHEQUE`), Date picker.
    - Button: "Record collection".
  - Right Card (~65% width): Searchable history table.
    - Columns: `TENANT` | `DATE` | `MODE` | `AMOUNT` | `STATUS`.
    - Status badges: "Recorded" (mint green), "Bounced" (soft coral red).

### 2.5 Meter Readings (`OWN-08`)
- **Visual Reference**: `Screenshot 2026-10-27 at 12.40.34 PM.png`
- **Split Layout**:
  - Left Card: "Add reading" form.
    - Room dropdown, Current reading numeric input.
    - Button: "Save reading".
  - Right Card: Reading history table.
    - Columns: `ROOM` | `MONTH` | `READING` (e.g. `4120 → 4202`) | `UNITS` (82) | `AMOUNT` (₹738).

### 2.6 Settings (`OWN-12`)
- **Visual Reference**: `Screenshot 2026-10-27 at 12.40.42 PM.png`
- **Sections**:
  - "Billing basics" card: Due day of month (e.g. 5), Grace period days (3), Late fee per day (₹50), Electricity rate (₹9/unit).
  - "Advanced: settlement order & permissions" collapsible accordion.
  - "Reminders" card: Email switch, SMS switch, WhatsApp switch, Remind days before due date (3).
  - Action: Sticky/bottom-right "Save settings" button.

### 2.7 Tenant Dues (`TEN-02`)
- **Visual Reference**: `Screenshot 2026-10-27 at 12.39.23 PM.png`
- **Invoice Card**:
  - Header: Month "Oct 2026", Badge "Overdue".
  - Line Items:
    - Room rent: `₹9,000`
    - Maintenance: `₹500`
    - Electricity (82 units): `₹738`
    - Late fee: `₹212`
  - Total Row: "Due by 5 Oct 2026": `₹10,450`.

### 2.8 Tenant Receipts (`TEN-03`)
- **Visual Reference**: `Screenshot 2026-10-27 at 12.39.28 PM.png`
- **Receipt Template Integration**:
  - Receipt button triggers printable HTML receipt preview matching the audited sample `HOD-2609-0012.html`.
