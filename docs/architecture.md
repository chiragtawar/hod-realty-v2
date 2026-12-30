# Application & Deployment Architecture — HOD Realty SaaS

## 0. Portal-Separated Package Architecture (v2)

The codebase is organized into three top-level backend packages (`com.hodrealty.owner`, `com.hodrealty.tenant`, `com.hodrealty.security`) and matching portal-separated frontend directories (`owner/`, `tenant/`, `security/`, `shared/`, `public/`):

- **Backend (`com.hodrealty`)**:
  - `owner`: `controller/`, `service/`, `repository/`, `entity/`, `dto/`, `seed/` — APIs under `/api/owner/**`
  - `tenant`: `controller/`, `service/`, `dto/` — APIs under `/api/tenant/**` (reusing `owner` entities and services without duplicating collections)
  - `security`: `controller/`, `service/`, `repository/`, `entity/`, `dto/`, `config/`, `filter/`, `context/`, `common/`, `exception/` — shared auth APIs under `/api/auth/**`, `/api/health`, JWT, `SecurityConfig`, `MongoConfig` (with legacy `_class` type mapping), and global error handling.
- **Frontend (`frontend/src`)**:
  - `owner/`: `pages/`, `components/`, `api/ownerApi.ts`, `types/`, `layout/`
  - `tenant/`: `pages/`, `api/tenantApi.ts`, `types/`, `layout/`
  - `security/`: `auth/LoginPage.tsx`, `auth/authApi.ts`
  - `shared/`: `api/httpClient.ts`, `components/`, `types/`
  - `public/`: `LandingPage.tsx`

## 1. Architectural Principles & Overview

HOD Realty SaaS is architected as a **high-performance modular monolith** designed for simplicity, transactional reliability, strong multi-tenant data isolation, and low operational overhead. 

```
                                    +-----------------------------------------------+
                                    |         User Browser / Mobile PWA             |
                                    +-----------------------------------------------+
                                                           |
                                                  HTTPS / Single Domain
                                                           |
                                                           v
                       +-------------------------------------------------------------------------+
                       |              Spring Boot 3.x Single Deployable JAR (Port 8080)          |
                       |                                                                         |
                       |  +-------------------------------+   +-------------------------------+  |
                       |  |     SPA Resource Handler      |   |        Spring MVC & REST      |  |
                       |  |  (Static Assets & Fallback)   |   |        Controllers Layer      |  |
                       |  |  - /assets/**                 |   |        - /api/v1/**           |  |
                       |  |  - index.html (SPA Fallback)  |   |        - /swagger-ui/**       |  |
                       |  +-------------------------------+   +-------------------------------+  |
                       |                                                     |                   |
                       |  +--------------------------------------------------+----------------+  |
                       |  |                 Security & Tenant Context Filter                  |  |
                       |  |                 (JWT / Session + OrgId Validation)                |  |
                       |  +-------------------------------------------------------------------+  |
                       |                                     |                                   |
                       |  +----------------------------------+--------------------------------+  |
                       |  |                           Service Layer                           |  |
                       |  |  - AuthService         - PropertyService      - RoomService       |  |
                       |  |  - BillingEngine       - ElectricityEngine    - PaymentLedger     |  |
                       |  |  - TenantService       - MaintenanceService   - ReportingService  |  |
                       |  |  - NotificationService - SubscriptionService                      |  |
                       |  +-------------------------------------------------------------------+  |
                       |                                     |                                   |
                       |  +----------------------------------+--------------------------------+  |
                       |  |                     Spring Data MongoDB Layer                     |  |
                       |  |             (Auditing, Compound Indexes, Transactions)            |  |
                       |  +-------------------------------------------------------------------+  |
                       +-------------------------------------------------------------------------+
                                                             |
                                                     MongoDB Protocol
                                                             v
                                              +-----------------------------+
                                              |       MongoDB Database      |
                                              |       (Single or RS)        |
                                              +-----------------------------+
```

### Key Architectural Tenets:
1. **Single Deployment Artifact**: The production system builds into a single self-contained Spring Boot executable JAR that serves both the compiled React frontend static bundle and the `/api/v1/**` REST API.
2. **Strict Multi-Tenant Isolation**: Every tenant-owned and organization-owned record is bound to an `orgId`. Multi-tenant query isolation is enforced server-side.
3. **Deterministic Financial Ledger**: Invoices, payment allocations, security deposit transactions, and meter readings are treated as immutable business events with explicit audit trails.
4. **Clean Decoupling for Future Growth**: Frontend and backend are separated cleanly by REST contracts, allowing future native mobile apps (React Native/Expo) or independent horizontal scaling without redesign.

---

## 2. Single Deployment Architecture

### 2.1 Unified Packaging Pipeline
1. Vite compiles the React TypeScript codebase to `frontend/dist/`.
2. Maven's `frontend-maven-plugin` (or a dedicated build script `scripts/build-unified.sh`) copies the contents of `frontend/dist/` into `backend/src/main/resources/static/`.
3. Spring Boot's Maven plugin bundles the static resources into the final `hod-realty.jar`.
4. The application is run simply as:
   ```bash
   java -jar hod-realty.jar
   ```

### 2.2 SPA Fallback & Static Resource Routing
To satisfy SPA client-side routing (React Router) without breaking backend APIs or returning HTML for missing static files:
- Static resources under `/assets/**`, `favicon.ico`, `manifest.json`, etc. are served directly from classpath static locations.
- REST API requests matching `/api/v1/**` are handled exclusively by Spring MVC Controllers. Any unknown `/api/v1/**` path returns a standard JSON `404 Not Found` (never fallback HTML).
- OpenAPI/Swagger UI endpoints (`/swagger-ui/**`, `/v3/api-docs/**`) are excluded from SPA fallback.
- All non-API, non-file requests (e.g. `/owner/dashboard`, `/tenant/dues`, `/owner/rooms`) are forwarded to `index.html` via an explicit `WebMvcConfigurer` SPA fallback handler.

```java
@Controller
public class SpaFallbackController {
    @GetMapping(value = "{path:^(?!api|assets|swagger-ui|v3)[^\\.]*}/**")
    public String forwardToSpa() {
        return "forward:/index.html";
    }
}
```

---

## 3. Technology Stack Breakdown

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Runtime & Language** | Java (Amazon Corretto) | 21 LTS | High-performance backend execution, virtual threads ready |
| **Backend Framework** | Spring Boot | 3.3.x | Core IoC container, REST APIs, scheduling, validation |
| **Data Persistence** | Spring Data MongoDB | 3.3.x compatible | Document database access, compound indexing, transactions |
| **Security** | Spring Security 6.x | 3.3.x compatible | Stateless JWT authentication, role-based access control |
| **API Documentation** | Springdoc OpenAPI | 2.5.x | Automated Swagger UI & OpenAPI 3.0 specification |
| **Frontend Framework** | React + Vite | 18.x + Vite 5.x | Fast, modern client-side rendering & dev server |
| **Language (UI)** | TypeScript | 5.x | Strict type safety across UI models and API clients |
| **Styling & Components** | Tailwind CSS + Lucide Icons | Latest | Exact visual recreation of the Lovable design system |
| **State & Data Fetching**| TanStack Query (React Query) | 5.x | Server-state caching, optimistic updates, query invalidation |
| **Database** | MongoDB Community | 6.x / 7.x | Schema-flexible document database with replica set support |

---

## 4. Multi-Tenant Data Isolation Model

Every tenant and property manager belongs to an `Organization`.
- **Organization Boundary**: Every business entity (`Property`, `Room`, `Tenant`, `Bill`, `Payment`, `MeterReading`, `Expense`, `Complaint`) contains an indexed `orgId` field.
- **Tenant Context Resolution**:
  - The authenticated user's JWT or SecurityContext holds their `userId`, assigned `roles`, and associated `organizationId`.
  - For Tenant role users, their context also restricts access to their assigned `tenantId` and `tenancyId`.
- **Enforcement Layer**:
  - Services automatically inject the validated `orgId` into MongoDB repository criteria queries.
  - Custom Spring Security expressions (e.g. `@PreAuthorize("hasPermission(#orgId, 'ORG_ACCESS')")`) prevent cross-organization parameter tampering.

---

## 5. Billing Engine & Settlement Architecture

The billing engine handles automatic and manual invoicing with hierarchical configuration precedence:

```
+-------------------------------------------------------+
|              Organization Billing Defaults            |
|  - Due Day (e.g., 5th of month)                       |
|  - Grace Period (e.g., 3 days)                        |
|  - Daily Late Fee (e.g., ₹50/day)                     |
|  - Electricity Rate (e.g., ₹9/unit)                   |
|  - Allocation Order: Rent -> Maint -> Elec -> Penalty |
+-------------------------------------------------------+
                           |
                           v  (Overridden by)
+-------------------------------------------------------+
|                 Property Level Settings               |
|  - Property-specific utility rates                    |
|  - Customized due dates or maintenance fees           |
+-------------------------------------------------------+
                           |
                           v  (Overridden by)
+-------------------------------------------------------+
|                 Room / Tenancy Overrides              |
|  - Agreed base rent (e.g., ₹9,000)                    |
|  - Fixed maintenance (e.g., ₹500)                     |
|  - Meter sub-account type (Postpaid vs Prepaid)       |
+-------------------------------------------------------+
```

### 5.1 Financial Snapshot & Immutability
- Generated bills store an immutable snapshot of all computed line items (`rent`, `maintenance`, `electricityConsumption`, `unitsBilled`, `ratePerUnit`, `lateFees`).
- Subsequent changes to organization settings or utility rates never alter finalized historical bills.
- Payment allocations are recorded against specific bill line items according to the configured settlement priority order.

---

## 6. Electricity Sub-System Architecture

The platform supports both postpaid sub-metering and prepaid electricity:
1. **Postpaid Model**:
   - Monthly meter readings capture `previousReading`, `currentReading`, `readingDate`, and `recordedBy`.
   - Units consumed = `currentReading - previousReading`. Negative values are blocked by validation rules.
   - Billed electricity = `unitsConsumed × effectiveRate`.
   - Automatically included as an electricity charge line item on the monthly bill.
2. **Prepaid Model**:
   - Tenants recharge their electricity account via top-up entries.
   - Top-up balance is converted to kWh units or held as a monetary balance.
   - Periodic meter consumption deductions are logged to the electricity transaction ledger.

---

## 7. Notification & Integration Abstraction

To decouple business operations from third-party communication providers:
- `NotificationService` interface defines:
  ```java
  public interface NotificationService {
      void sendRentReminder(String tenantId, BillDto bill);
      void sendPaymentReceipt(String tenantId, PaymentDto payment);
      void sendComplaintUpdate(String tenantId, ComplaintDto complaint);
  }
  ```
- Modular adapters:
  - `MockNotificationAdapter`: Default local/dev adapter logging rich formatted notifications to system logs and populating the tenant notification database.
  - `EmailNotificationAdapter`, `SmsNotificationAdapter`, `WhatsAppNotificationAdapter`: Pluggable production channels configured via environment variables.

---

## 8. Backup & Operational Continuity
- MongoDB database dumps can be executed with standard utilities:
  ```bash
  mongodump --uri="mongodb://localhost:27017/hod_realty" --out=/backups/$(date +%Y%m%d_%H%M%S)
  ```
- Spring Boot Actuator endpoints provide `/actuator/health` and `/actuator/info` for container and process monitoring.
