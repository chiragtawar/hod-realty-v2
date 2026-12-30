# HOD Realty — Production System Handover & Operations Guide

## 1. Executive Summary
**HOD Realty** is a production-ready, full-stack multi-tenant Property & Tenant Management SaaS designed specifically for the Indian rental ecosystem (PGs, shared rooms, flats, and independent houses).

The application is engineered as a **Single Executable Monolith**:
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide icons (strictly preserving 22 Lovable UI screenshots, Indian Rupee tokens, and Brand green `#165b33`).
- **Backend**: Java 21, Spring Boot 3.3.4, Spring Data MongoDB, Spring Security with JWT, OpenAPI/Swagger.
- **Embedded Deployment**: The production React bundle is compiled and embedded into Spring Boot's static resources, packaged into a single standalone JAR:
  `/Users/admin/Documents/hod-realty-v2/backend/target/hod-realty-backend-1.0.0.jar`

---

## 2. Quick Start Commands

All commands are run directly from `/Users/admin/Documents/hod-realty-v2`:

### 2.1 Start Application
```bash
./scripts/start.sh
```
*If port 8080 is already held by another application on your system, run:*
```bash
PORT=8081 ./scripts/start.sh
```

### 2.2 Direct JAR Execution
```bash
java -jar backend/target/hod-realty-backend-1.0.0.jar
# Or with custom port:
PORT=8081 java -jar backend/target/hod-realty-backend-1.0.0.jar
```

### 2.3 One-Click Unified Rebuild
```bash
./scripts/build-unified.sh
```
Compiles Vite frontend, copies static assets to `backend/src/main/resources/static/`, runs the 26 automated unit tests, and packages the executable JAR.

---

## 3. URLs and Portals

- **Web Application Root**: `http://localhost:8080` (or `http://localhost:8081`)
- **Owner Portal Dashboard**: `http://localhost:8080/owner`
- **Owner Bills Ledger**: `http://localhost:8080/owner/bills`
- **Owner Collections & Receipts**: `http://localhost:8080/owner/collections`
- **Owner Sub-Meter Readings**: `http://localhost:8080/owner/meter-readings`
- **Owner Expenses Ledger**: `http://localhost:8080/owner/expenses`
- **Owner Reports & Analytics**: `http://localhost:8080/owner/reports`
- **Owner Team & Roles**: `http://localhost:8080/owner/team`
- **Owner Subscription & Quota**: `http://localhost:8080/owner/subscription`
- **Tenant Portal Home**: `http://localhost:8080/tenant`
- **Tenant Dues & UPI Payment**: `http://localhost:8080/tenant/dues`
- **Tenant Payment History & Receipts**: `http://localhost:8080/tenant/history`
- **Tenant Sub-Meter Usage**: `http://localhost:8080/tenant/electricity`
- **Tenant Maintenance Tickets**: `http://localhost:8080/tenant/complaints`
- **Interactive Swagger / OpenAPI Docs**: `http://localhost:8080/swagger-ui/index.html`

---

## 4. Default Seeded Credentials

| Persona | Name | Email | Password | Role / Access |
|---|---|---|---|---|
| **Owner** | Vikram Malhotra | `vikram@hodrealty.in` | `Password@123` | Full Owner & Financial Access |
| **Manager** | Sneha Patel | `sneha@hodrealty.in` | `Password@123` | Properties, Rooms & Tenants |
| **Caretaker** | Ramesh Kumar | `ramesh@hodrealty.in` | `Password@123` | Meter Logging & Complaints |
| **Tenant** | Aarav Sharma | `aarav@example.com` | `Password@123` | Room 101 Self-Service Portal |

---

## 5. Automated Test Suite Results
Total Automated Tests: **26 passing, 0 failures, 0 errors**:
- `BillingElectricityPaymentServiceTest` (5 tests): Units consumed calculation, non-negative delta validation, monthly invoice generation with meter integration, payment allocation & receipt numbering, HTML receipt generation.
- `OperationsAndReportingServiceTest` (4 tests): Operational expense logging, maintenance ticket lifecycle (`OPEN` -> `RESOLVED`), dashboard metrics aggregation, subscription quota upgrades (`GROWTH` -> `PRO`).
- `PropertyRoomTenantServiceTest` (6 tests): Property creation, room creation, subscription room limit quota enforcement, tenant onboarding, room status binding.
- `OrganizationIsolationTest` (2 tests): Multi-tenant database boundary verification.
- `AuthSecurityTest` (3 tests): JWT token generation, role extraction, credential rejection.
- `SpaFallbackTest` (6 tests): Client-side deep-link routing preservation.
