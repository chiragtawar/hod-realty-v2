# UI Inventory — HOD Realty SaaS Platform

## 1. Executive Summary
This document provides a comprehensive inventory of all user interface screens, layouts, states, navigation flows, and components discovered during the visual and architectural audit of the Lovable prototype screenshots for **HOD Realty — Tenant & Property Management SaaS**.

A total of **22 desktop/mobile-responsive viewport screenshots** (2880 × 1800 resolution) were audited from `/Users/admin/Documents/hod-realty-v2/design/`. The application represents a unified, multi-tenant property management platform tailored for the Indian rental ecosystem (PGs, shared rooms, flats, independent houses).

---

## 2. Design System & Visual Hierarchy

### 2.1 Color Palette
- **Primary Brand / Action Color**: Deep Forest Green (`#165b33` / `#1e6b42` / `hsl(148, 55%, 27%)`)
  - Used in top hero banners, primary action buttons (`+ Record collection`, `+ Add room`, `Save settings`, `Submit`), and active state accents.
- **Secondary / Highlight Color**: Mint / Sage Light Green (`#e8f4ec` / `#d1ebd9` / `hsl(145, 45%, 92%)`)
  - Used for sidebar active item highlights, metric pill icons, and positive status badges ("Active", "Occupied", "Recorded", "Paid", "Resolved").
- **Alert / Overdue / Warning Color**: Coral Pink / Salmon Red (`#fdf0ef`, `#d9534f`, `#b91c1c`)
  - Used for "Overdue" badges, "Bounced" payment status, negative deduction line items (`-₹2,500`), and warning icons.
- **Attention / Pending / Notice Color**: Warm Amber / Sand Yellow (`#fff4d6`, `#f59e0b`, `#b45309`)
  - Used for "Notice" tenant badge, "Maintenance" room status, "In Progress" complaint status, and the top sample-data disclaimer banner.
- **Neutral Backgrounds**: Soft Off-White / Sage Mist (`#f7faf8`, `#ffffff`)
- **Card Surfaces**: Clean pure white (`#ffffff`) with subtle border (`border: 1px solid #e2eae5`), rounded corners (`12px` / `0.75rem`), and light elevated box-shadow (`0 1px 3px rgba(0,0,0,0.05)`).
- **Typography & Neutrals**:
  - Headings: Heavy Charcoal (`#1c2b25`)
  - Body & Labels: Dark Slate (`#2d3f37`)
  - Subtitles & Hints: Muted Olive Grey (`#5c7167` / `#73887d`)
  - Borders & Dividers: Neutral Sage Border (`#e5ece8`)

### 2.2 Typography & Spacing
- Font Family: Inter / System UI Sans-serif
- Heading Scales:
  - Page Titles: `text-2xl` to `text-3xl` (`font-bold`, `tracking-tight`)
  - Section Headers: `text-lg` to `text-xl` (`font-semibold`)
  - Table & Card Headers: `text-sm` (`font-semibold`, uppercase tracking for tables)
  - Data / Currency Values: `text-2xl` to `text-3xl` (`font-bold`, with Rupee symbol `₹`)
- Spacing: 8pt grid with consistent container padding (`px-8 py-6` desktop, `px-4 py-4` mobile).

---

## 3. Discovered Pages Inventory

The application is structured into three primary spaces:
1. **Public Landing & Role Selection** (`/`)
2. **Owner / Manager Portal** (`/owner/**`) — 12 screens & modals
3. **Tenant Portal** (`/tenant/**`) — 8 screens

---

### Group A: Public & Navigation
| Page ID | Route | Screen Name | Key Purpose | Primary Actions |
| :--- | :--- | :--- | :--- | :--- |
| **PUB-01** | `/` | **Landing / Role Selection** | Hero gateway presenting value proposition and routing users to either the Owner or Tenant workspace. | • "Open demo →" (Owner)<br>• "Open demo →" (Tenant) |

---

### Group B: Owner & Property Manager Workspace (`/owner/**`)
| Page ID | Route | Screen Name | Key Purpose | Primary Actions & Elements |
| :--- | :--- | :--- | :--- | :--- |
| **OWN-01** | `/owner` or `/owner/dashboard` | **Owner Dashboard** | High-level operational command center showing collections, outstanding dues, occupancy rate, vacancies, billed-vs-collected chart, and overdue tenants. | • "+ Record collection" button<br>• Metric cards (Collected, Outstanding, Occupancy, Vacant rooms)<br>• 6-Month Billed vs Collected Bar Chart<br>• Outstanding dues quick list with "All" shortcut |
| **OWN-02** | `/owner/properties` | **Properties Management** | Portfolio view of all buildings, flats, and PG accommodations managed by the organization. | • Property cards with category badges (PG, Flat, Independent House)<br>• Address display<br>• Occupancy progress bar (e.g. "2 of 4 units occupied") |
| **OWN-03** | `/owner/rooms` | **Rooms & Units Roster** | Comprehensive table of rental units across all properties, tracking room types, billing modes, rent, and occupancy states. | • "+ Add room" trigger<br>• Search filter<br>• "Show archived" toggle<br>• Room table (Room #, Property, Type, Electricity mode, Rent, Status: Occupied/Vacant/Maintenance)<br>• Archive button per room |
| **OWN-04** | `/owner/rooms` (Modal) | **Add Room Dialog** | Form modal to provision a new room or rental unit under a specific property. | • Property selector<br>• Room number input<br>• Unit type selector (Single, Double sharing, 1BHK, 2BHK, Independent)<br>• Monthly rent (₹) input<br>• "Save room" button |
| **OWN-05** | `/owner/tenants` | **Tenants Directory** | Master directory of all active and notice-period tenants with contact info, room assignment, tenure, rent, and live outstanding balance. | • Search filter by name/phone/room<br>• Table: Name, Room, Phone, Since date, Monthly Rent, Outstanding Due, Status (Active, Notice) |
| **OWN-06** | `/owner/collections` | **Collections & Payment Entry** | Dual-pane interface to manually record tenant payments and audit the ledger of recent payment entries. | • Left pane: "Record collection" form (Tenant selector, Amount received, Payment mode [UPI, CASH, BANK, CHEQUE], Date)<br>• Right pane: Searchable collection history with receipt status (Recorded, Bounced) |
| **OWN-07** | `/owner/bills` | **Bills & Invoicing** | Central billing registry tracking generated monthly invoices, due dates, total amounts, payments received, and invoice status. | • Search filter<br>• Invoices table: Tenant, Billing Month, Due Date, Total Amount, Paid Amount, Status (Overdue, Paid, Partial) |
| **OWN-08** | `/owner/readings` | **Meter Readings & Utility Billing** | Utility management workspace to record current sub-meter electricity readings and review auto-calculated consumption charges. | • Left pane: "Add reading" form (Room selector, Current reading)<br>• Right pane: Meter readings ledger (Room, Month, Reading transition [prev → curr], Units consumed, Amount @ ₹9/unit) |
| **OWN-09** | `/owner/expenses` | **Operational Expenses** | Expense ledger recording property operational costs (geyser repairs, common electricity, cleaning/housekeeping). | • Search filter<br>• Expenses table: Date, Property, Category, Note/Description, Amount |
| **OWN-10** | `/owner/reports` | **Financial & Operational Analytics** | Multi-metric reporting suite summarizing 6-month collections, outstanding debt, monthly operational burn, bounce counts, and visual collection trends. | • Timeframe filter ("Last 6 months")<br>• 4 KPI cards: 6-month collections, Outstanding balance, October expenses, Bounced transactions<br>• Smooth area chart displaying monthly collection trends |
| **OWN-11** | `/owner/team` | **Team & Role-Based Access** | Staff governance interface listing organization members and their role assignments. | • Member roster: Name, Work Email, Role badge (Owner, Manager, Caretaker)<br>• Subtitle emphasizing server-side organization isolation |
| **OWN-12** | `/owner/settings` | **Organization Settings & Billing Rules** | Configurable business engine settings including due dates, grace periods, daily late fees, electricity rates, settlement orders, and automated reminder channels. | • Billing basics card (Due day of month, Grace period days, Late fee per day ₹, Electricity rate ₹/unit)<br>• Collapsible section: "Advanced: settlement order & permissions"<br>• Reminders card: Channel toggles (Email, SMS, WhatsApp) & lead-time notification days<br>• "Save settings" button |
| **OWN-13** | `/owner/subscription` | **SaaS Plan & Subscription** | Organization subscription management detailing current tier, room limits, and upgrade paths. | • Pricing tier cards: Starter (₹2,999/yr, 15 rooms), Growth (₹7,999/yr, 50 rooms - "Current plan"), Pro (₹19,999/yr, 200 rooms)<br>• Annual billing details and room quota indicators |

---

### Group C: Tenant Portal Workspace (`/tenant/**`)
| Page ID | Route | Screen Name | Key Purpose | Primary Actions & Elements |
| :--- | :--- | :--- | :--- | :--- |
| **TEN-01** | `/tenant` | **Tenant Home** | Personal tenant dashboard providing an immediate snapshot of current outstanding dues, room info, and shortcuts to key tasks. | • Greeting ("Hi, Aarav") with property & room tag<br>• Total Due hero card (`₹10,450`) with "See breakdown" CTA<br>• 4 Navigation tiles: Electricity (Postpaid), Payments (History), Complaints (Raise), Monthly Rent (`₹9,000`) |
| **TEN-02** | `/tenant/dues` | **Current Dues & Breakdown** | Itemized invoice breakdown of all charges constituting the current outstanding balance. | • Invoice period badge ("Oct 2026", "Overdue")<br>• Line items: Room rent, Maintenance, Electricity (with unit count), Late fees<br>• Clear total due with payment due date notice |
| **TEN-03** | `/tenant/history` | **Payment History & Receipts** | Historical payment record allowing tenants to verify past settlements and download official HTML/PDF receipts. | • Payment history table: Date, Receipt Number (e.g. `HOD-2609-0012`), Mode (UPI, CASH), Amount, Status ("Recorded")<br>• "[Download] Receipt" action button that downloads/prints receipt template |
| **TEN-04** | `/tenant/electricity` | **Electricity Usage & History** | Tenant utility consumption transparency view with month-by-month bar charts and meter reading audit trails. | • Mode indicator ("Mode: postpaid")<br>• Monthly unit consumption bar chart (last 5 months)<br>• Reading cards displaying previous vs current meter readings, units consumed, effective rate, and billed amount |
| **TEN-05** | `/tenant/complaints` | **Complaints & Maintenance** | Tenant maintenance desk to submit service requests (plumbing, electrical, Wi-Fi) and track status updates. | • "New complaint" form: Issue title input, Category dropdown, Details textarea, "Submit" button<br>• Complaint status cards: Title, Category & date, Status badge ("In Progress", "Resolved") |
| **TEN-06** | `/tenant/deposit` | **Security Deposit Ledger** | Deposit transparency statement showing initial deposit held, estimated deductions (e.g. wall painting), and expected refund. | • Statement card: Initial deposit held amount with start date, line items for estimated deductions (highlighted in red), Net estimated refund amount |
| **TEN-07** | `/tenant/notifications` | **Tenant Notifications** | Notification center for bill overdue notices, maintenance schedule updates, and payment receipt availability. | • Notification list cards with titles, descriptions, and timestamps |
| **TEN-08** | `/tenant/profile` | **Profile & Tenancy Agreement** | Profile record showing tenant details, lease terms, property assignment, rent, and deposit terms. | • Key-value tenancy details: Name, Phone, Email, Property, Room type, Move-in date, Monthly rent, Security deposit |

---

## 4. Navigation & Layout Structures

### 4.1 Owner Layout (`OwnerLayout`)
- **Sidebar**:
  - Logo: House icon + "House Of Dreams Realty"
  - Section header: "OWNER PANEL"
  - Links (12 items): Dashboard, Properties, Rooms, Tenants, Collections, Bills, Meter readings, Expenses, Reports, Team & roles, Settings, Subscription.
- **Top Disclaimer**:
  - Sample data disclaimer banner: `⚠️ Sample data — not connected to a live backend` (configurable for mock vs live mode).
- **Responsive Handling**:
  - On viewports `< 1024px`, sidebar converts to a collapsible drawer or slide-over with top sticky header and hamburger trigger.

### 4.2 Tenant Layout (`TenantLayout`)
- **Sidebar**:
  - Logo: House icon + "House Of Dreams Realty"
  - Section header: "TENANT"
  - Links (8 items): Home, Dues, History, Electricity, Complaints, Security deposit, Notifications, Profile & agreement.
- **Top Disclaimer**:
  - Sample data disclaimer banner matching the owner view.
- **Responsive Handling**:
  - Optimized for mobile phone screens with touch-friendly navigation and bottom action bars where appropriate.

---

## 5. Completeness & Reusability Assessment

1. **Visual Completeness**: 100% of the screens required for the end-to-end landlord and tenant journeys are visually documented in high-resolution detail.
2. **Component Reusability**: The design uses consistent card wrappers, data tables, status badges, buttons, form controls, and search inputs. These can be implemented as modular, reusable components using Tailwind CSS and shadcn/ui.
3. **Backend Integration Opportunities**: All mock tables, cards, charts, and form submissions correspond directly to distinct REST endpoints. No artificial UI components need to be invented.
