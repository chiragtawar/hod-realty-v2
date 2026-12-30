# Phased Implementation Plan — HOD Realty SaaS

## 1. Project Overview & Methodology
This plan details the phased execution strategy for delivering **HOD Realty — Tenant & Property Management SaaS** in strict accordance with the master requirements. Development proceeds incrementally with rigorous testing and verification gates between each phase.

---

## 2. Implementation Phases

```
+----------------------------------------------------------------------------------------------------+
| Phase 1: Audit & Visual Inventory (CURRENT PHASE - COMPLETE)                                       |
| - Inspect all 22 Lovable screenshots from /Users/admin/Documents/hod-realty-v2/design/             |
| - Establish UI Inventory, Reference Mapping, Architecture, API Contracts, Plan, and Traceability   |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Phase 2: Frontend Layout & Backend Foundation                                                      |
| - Initialize React 18 + Vite + TypeScript frontend matching Lovable design system                  |
| - Create OwnerLayout, TenantLayout, BrandHeader, and sample-data banner                            |
| - Initialize Spring Boot 3.x backend with Java 21, Maven, Spring Security, and MongoDB             |
| - Implement SPA Fallback Controller & single-domain routing                                        |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Phase 3: Properties, Rooms & Tenancies                                                             |
| - Implement Property, Room, and Tenant MongoDB documents & repositories                            |
| - Build Properties Grid, Rooms Roster with Archive toggle, and Add Room Modal                      |
| - Enforce Organization isolation (orgId) across all queries and commands                          |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Phase 4: Billing Engine, Electricity & Collections                                                 |
| - Implement configurable billing rules (precedence: Org Defaults -> Property -> Room/Tenancy)      |
| - Implement postpaid meter reading calculator and electricity ledger                               |
| - Implement Manual Collection recording (UPI, CASH, BANK, CHEQUE) and settlement allocation        |
| - Implement downloadable receipt generator (matching HOD-2609-0012.html template)                  |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Phase 5: Analytics, Operational Expenses & Tenant Portal                                           |
| - Implement Owner Dashboard metrics, Billed vs Collected Bar Chart, and Outstanding Dues list      |
| - Implement Expenses ledger, Team & Roles governance, and Organization Settings                    |
| - Implement 8 Tenant Portal pages: Home, Current Dues, History, Electricity, Complaints, Deposit,  |
|   Notifications, and Profile & Agreement                                                           |
+----------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+----------------------------------------------------------------------------------------------------+
| Phase 6: Subscriptions, Packaging, Verification & Handover                                         |
| - Implement Subscription plans and server-side room limit quota enforcement                        |
| - Build unified build script: compile frontend and embed in Spring Boot static resources           |
| - Run automated test suite (JUnit 5 + Mockito + MongoDB integration)                               |
| - Final mobile responsiveness and browser verification                                             |
+----------------------------------------------------------------------------------------------------+
```

---

## 3. Detailed Work Breakdown by Phase

### Phase 1 — Audit & Visual Inventory (Complete)
- [x] Inspect `/Users/admin/Documents/hod-realty-v2` directory and confirm existence of 22 screenshots.
- [x] Copy design assets to safe project location to prevent accidental modification of original files.
- [x] Analyze color tokens, font typography, card layouts, tables, and modal dialogs.
- [x] Inspect sample downloadable receipt (`HOD-2609-0012.html`) from previous Lovable export.
- [x] Draft `docs/ui-inventory.md`.
- [x] Draft `docs/ui-reference-mapping.md`.
- [x] Draft `docs/architecture.md`.
- [x] Draft `docs/api-contracts.md`.
- [x] Draft `docs/implementation-plan.md`.
- [x] Draft `docs/requirements-traceability.md`.

### Phase 2 — Frontend Layout & Backend Foundation
- [ ] Initialize frontend workspace: React, TypeScript, Vite, Tailwind CSS, Lucide icons, React Router, TanStack Query.
- [ ] Implement design tokens: Forest Green (`#165b33`), Mint Sage (`#e8f4ec`), Card styles, and standard fonts.
- [ ] Build `OwnerLayout` with sidebar navigation and top sample-data disclaimer banner.
- [ ] Build `TenantLayout` with dedicated tenant sidebar and mobile navigation drawer.
- [ ] Initialize backend workspace: Maven `pom.xml` with Spring Boot 3.3.x, Java 21, Spring Data MongoDB, Spring Security, Validation, and OpenAPI.
- [ ] Implement `SpaFallbackController` ensuring SPA routing works across nested routes while preserving `/api/v1/**` and static resources.
- [ ] Setup base security configuration, JWT authentication filter, and multi-tenant context holder.

### Phase 3 — Properties, Rooms & Tenancies
- [ ] Define MongoDB models: `Property`, `Room`, `Tenant`, `TenancyHistory`.
- [ ] Implement `PropertyService` and `PropertyController` (`GET /api/v1/properties`, `POST /api/v1/properties`).
- [ ] Implement `RoomService` and `RoomController` (`GET /api/v1/rooms`, `POST /api/v1/rooms`, `PUT /api/v1/rooms/{id}/archive`).
- [ ] Build Frontend `PropertiesPage.tsx` with category badges (PG, Flat, Independent House) and occupancy progress bars.
- [ ] Build Frontend `RoomsPage.tsx` with search filter, "Show archived" switch, and table display.
- [ ] Build Frontend `AddRoomDialog.tsx` modal with property dropdown, room number, type, and rent inputs.
- [ ] Build Frontend `TenantsPage.tsx` displaying name, room, contact, move-in date, rent, due amount, and status badges.

### Phase 4 — Billing Engine, Electricity & Collections
- [ ] Implement configurable `ChargeConfiguration` and precedence calculation (Org -> Property -> Tenancy).
- [ ] Implement `BillService` supporting monthly bill generation with line-item snapshotting.
- [ ] Implement `ElectricityService` supporting postpaid meter readings (`units = current - previous`, `amount = units * rate`).
- [ ] Implement `PaymentService` for recording payments (UPI, CASH, BANK, CHEQUE), status tracking (Recorded, Bounced), and settlement allocation.
- [ ] Implement HTML Receipt generation endpoint returning printable receipt layout matching `HOD-2609-0012.html`.
- [ ] Connect Frontend `CollectionsPage.tsx` (split-screen manual entry form + searchable history table).
- [ ] Connect Frontend `BillsPage.tsx` (invoice ledger with status badges: Overdue, Paid, Partial).
- [ ] Connect Frontend `MeterReadingsPage.tsx` (split-screen meter reading entry + usage ledger).

### Phase 5 — Analytics, Operational Expenses & Tenant Portal
- [ ] Implement `ReportingService` computing dashboard metrics (collected this month, total outstanding, occupancy rate, vacant count) and 6-month billed vs collected trends.
- [ ] Implement `ExpenseService` and `ExpenseController` for logging repairs, utilities, and housekeeping.
- [ ] Connect Frontend `OwnerDashboard.tsx` with live metric cards, interactive bar chart, and outstanding dues list.
- [ ] Connect Frontend `ReportsPage.tsx` with 6-month KPI metrics and monthly collection trend chart.
- [ ] Connect Frontend `ExpensesPage.tsx`, `TeamPage.tsx`, and `SettingsPage.tsx`.
- [ ] Implement Tenant Portal APIs under `/api/v1/tenant/**`.
- [ ] Build all 8 Tenant Portal pages: `TenantHomePage`, `TenantDuesPage`, `TenantHistoryPage`, `TenantElectricityPage`, `TenantComplaintsPage`, `TenantDepositPage`, `TenantNotificationsPage`, `TenantProfilePage`.

### Phase 6 — Subscriptions, Single JAR Packaging & Handover
- [ ] Implement `SubscriptionService` and enforce room quota limits upon room creation.
- [ ] Build `SubscriptionPage.tsx` showing Starter, Growth, and Pro plans with current plan indicator.
- [ ] Create automated Maven build integration / script (`scripts/build-unified.sh`) to bundle Vite output into Spring Boot static resources.
- [ ] Write and run comprehensive automated test suite (Unit and Integration tests).
- [ ] Verify single JAR execution on port 8080.
- [ ] Test desktop and mobile responsiveness on all pages.
- [ ] Deliver project documentation and handover.
