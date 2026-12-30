# REST API Contracts Specification — HOD Realty SaaS (`/api/v1`)

## 1. Global Standards & Conventions

### 1.1 Base URL & Content Negotiation
- **Base URL**: `/api/v1`
- **Request/Response Format**: `application/json;charset=UTF-8`
- **Date/Time Standard**: ISO-8601 (`YYYY-MM-DDTHH:mm:ssZ` or `YYYY-MM-DD`)
- **Monetary Values**: Numeric (floating-point or BigDecimal with 2 decimal places in Indian Rupees `₹`)

### 1.2 Standard Error Response Payload
```json
{
  "timestamp": "2026-10-27T12:00:00Z",
  "status": 400,
  "error": "BAD_REQUEST",
  "message": "Validation failed for request fields",
  "path": "/api/v1/rooms",
  "details": [
    {
      "field": "rentAmount",
      "rejectedValue": -500,
      "message": "Rent amount must be greater than zero"
    }
  ]
}
```

---

## 2. Authentication & User Management

### 2.1 Authenticate / Login
- **Endpoint**: `POST /api/v1/auth/login`
- **Request**:
  ```json
  {
    "email": "vikram@hodrealty.in",
    "password": "Password123!"
  }
  ```
- **Response (`200 OK`)**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "user": {
      "id": "usr_001",
      "email": "vikram@hodrealty.in",
      "name": "Vikram Rao",
      "role": "OWNER",
      "organizationId": "org_001"
    }
  }
  ```

### 2.2 Current User Context
- **Endpoint**: `GET /api/v1/auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response (`200 OK`)**: Returns authenticated user profile and roles.

---

## 3. Properties Management

### 3.1 List Properties
- **Endpoint**: `GET /api/v1/properties`
- **Response (`200 OK`)**:
  ```json
  [
    {
      "id": "prop_01",
      "name": "Sunrise PG",
      "type": "PG",
      "address": "HSR Layout, Sector 2, Bengaluru",
      "totalUnits": 4,
      "occupiedUnits": 2,
      "occupancyRate": 50.0
    },
    {
      "id": "prop_02",
      "name": "Lotus Residency",
      "type": "FLAT",
      "address": "Baner Road, Pune",
      "totalUnits": 2,
      "occupiedUnits": 1,
      "occupancyRate": 50.0
    },
    {
      "id": "prop_03",
      "name": "Green Villa",
      "type": "INDEPENDENT_HOUSE",
      "address": "Malviya Nagar, Jaipur",
      "totalUnits": 1,
      "occupiedUnits": 1,
      "occupancyRate": 100.0
    }
  ]
  ```

---

## 4. Rooms & Rental Units

### 4.1 List Rooms
- **Endpoint**: `GET /api/v1/rooms?includeArchived=false&search=`
- **Response (`200 OK`)**:
  ```json
  [
    {
      "id": "room_101",
      "roomNumber": "101",
      "propertyId": "prop_01",
      "propertyName": "Sunrise PG",
      "type": "SINGLE",
      "electricityMode": "POSTPAID",
      "rentAmount": 9000.0,
      "status": "OCCUPIED",
      "tenantName": "Aarav Sharma",
      "isArchived": false
    },
    {
      "id": "room_102",
      "roomNumber": "102",
      "propertyId": "prop_01",
      "propertyName": "Sunrise PG",
      "type": "DOUBLE_SHARING",
      "electricityMode": "PREPAID",
      "rentAmount": 7000.0,
      "status": "OCCUPIED",
      "tenantName": "Priya Nair",
      "isArchived": false
    },
    {
      "id": "room_103",
      "roomNumber": "103",
      "propertyId": "prop_01",
      "propertyName": "Sunrise PG",
      "type": "SINGLE",
      "electricityMode": "POSTPAID",
      "rentAmount": 9500.0,
      "status": "VACANT",
      "isArchived": false
    }
  ]
  ```

### 4.2 Create Room
- **Endpoint**: `POST /api/v1/rooms`
- **Request**:
  ```json
  {
    "propertyId": "prop_01",
    "roomNumber": "104",
    "type": "SINGLE",
    "rentAmount": 9000.0,
    "electricityMode": "POSTPAID"
  }
  ```
- **Response (`201 Created`)**: Newly created room object.

---

## 5. Tenants & Tenancies

### 5.1 List Tenants
- **Endpoint**: `GET /api/v1/tenants?search=`
- **Response (`200 OK`)**:
  ```json
  [
    {
      "id": "ten_01",
      "name": "Aarav Sharma",
      "roomNumber": "101",
      "phone": "+91 98450 11223",
      "moveInDate": "2025-06-01",
      "rentAmount": 9000.0,
      "outstandingDue": 10450.0,
      "status": "ACTIVE"
    },
    {
      "id": "ten_02",
      "name": "Priya Nair",
      "roomNumber": "102",
      "phone": "+91 99000 44556",
      "moveInDate": "2026-01-10",
      "rentAmount": 7000.0,
      "outstandingDue": 0.0,
      "status": "ACTIVE"
    },
    {
      "id": "ten_03",
      "name": "Rohan Kulkarni",
      "roomNumber": "A-201",
      "phone": "+91 98220 77889",
      "moveInDate": "2024-11-15",
      "rentAmount": 24000.0,
      "outstandingDue": 26800.0,
      "status": "NOTICE"
    }
  ]
  ```

---

## 6. Collections & Payment Ledger

### 6.1 Record Manual Collection
- **Endpoint**: `POST /api/v1/payments/record`
- **Request**:
  ```json
  {
    "tenantId": "ten_01",
    "amountReceived": 10120.0,
    "paymentMode": "UPI",
    "paymentDate": "2026-09-04",
    "referenceNumber": "UPI-98234812384"
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "paymentId": "pay_01",
    "receiptNumber": "HOD-2609-0012",
    "tenantName": "Aarav Sharma",
    "amount": 10120.0,
    "mode": "UPI",
    "date": "2026-09-04",
    "status": "RECORDED"
  }
  ```

### 6.2 List Payments History
- **Endpoint**: `GET /api/v1/payments?search=`
- **Response (`200 OK`)**: List of payments matching the owner collections table view.

---

## 7. Bills & Invoices

### 7.1 List Bills
- **Endpoint**: `GET /api/v1/bills?search=`
- **Response (`200 OK`)**:
  ```json
  [
    {
      "id": "bill_01",
      "tenantName": "Aarav Sharma",
      "billingMonth": "Oct 2026",
      "dueDate": "2026-10-05",
      "totalAmount": 10450.0,
      "paidAmount": 0.0,
      "status": "OVERDUE"
    },
    {
      "id": "bill_02",
      "tenantName": "Aarav Sharma",
      "billingMonth": "Sept 2026",
      "dueDate": "2026-09-05",
      "totalAmount": 10120.0,
      "paidAmount": 10120.0,
      "status": "PAID"
    }
  ]
  ```

---

## 8. Electricity & Meter Readings

### 8.1 Record Meter Reading
- **Endpoint**: `POST /api/v1/electricity/readings`
- **Request**:
  ```json
  {
    "roomId": "room_101",
    "currentReading": 4202.0,
    "readingDate": "2026-10-01"
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "id": "read_01",
    "roomNumber": "101",
    "month": "Oct 2026",
    "previousReading": 4120.0,
    "currentReading": 4202.0,
    "unitsConsumed": 82.0,
    "ratePerUnit": 9.0,
    "totalAmount": 738.0
  }
  ```

---

## 9. Reports & Dashboard Metrics

### 9.1 Owner Dashboard Metrics
- **Endpoint**: `GET /api/v1/reports/dashboard-metrics`
- **Response (`200 OK`)**:
  ```json
  {
    "month": "October 2026",
    "collectedThisMonth": 30000.0,
    "outstandingDues": 41250.0,
    "pendingBillsCount": 3,
    "occupancyPercentage": 57.0,
    "vacantRooms": 2,
    "topOutstandingDues": [
      {
        "tenantName": "Rohan Kulkarni",
        "phone": "+91 98220 77889",
        "amount": 26800.0,
        "status": "NOTICE"
      },
      {
        "tenantName": "Aarav Sharma",
        "phone": "+91 98450 11223",
        "amount": 10450.0,
        "status": "ACTIVE"
      },
      {
        "tenantName": "Meera Joshi",
        "phone": "+91 94140 33221",
        "amount": 4000.0,
        "status": "ACTIVE"
      }
    ]
  }
  ```

### 9.2 Billed vs Collected Trend
- **Endpoint**: `GET /api/v1/reports/billed-vs-collected`
- **Response (`200 OK`)**:
  ```json
  [
    {"month": "May", "billed": 65000.0, "collected": 62000.0},
    {"month": "Jun", "billed": 70000.0, "collected": 69000.0},
    {"month": "Jul", "billed": 72000.0, "collected": 71000.0},
    {"month": "Aug", "billed": 75000.0, "collected": 73000.0},
    {"month": "Sep", "billed": 77000.0, "collected": 76000.0},
    {"month": "Oct", "billed": 75000.0, "collected": 30000.0}
  ]
  ```

---

## 10. Tenant Portal APIs

### 10.1 Tenant Home Summary
- **Endpoint**: `GET /api/v1/tenant/dashboard-summary`
- **Headers**: Authenticated tenant session
- **Response (`200 OK`)**:
  ```json
  {
    "tenantName": "Aarav",
    "propertyName": "Sunrise PG",
    "roomNumber": "101",
    "totalDue": 10450.0,
    "electricityMode": "Postpaid",
    "monthlyRent": 9000.0
  }
  ```

### 10.2 Tenant Current Dues Breakdown
- **Endpoint**: `GET /api/v1/tenant/current-dues`
- **Response (`200 OK`)**:
  ```json
  {
    "billingMonth": "Oct 2026",
    "status": "OVERDUE",
    "dueDate": "2026-10-05",
    "lineItems": [
      {"description": "Room rent", "amount": 9000.0},
      {"description": "Maintenance", "amount": 500.0},
      {"description": "Electricity (82 units)", "amount": 738.0},
      {"description": "Late fee", "amount": 212.0}
    ],
    "totalDue": 10450.0
  }
  ```

### 10.3 Tenant Receipt Document
- **Endpoint**: `GET /api/v1/payments/{receiptNumber}/receipt-html`
- **Response (`200 OK`)**: Returns printable HTML receipt document matching the verified prototype template.


## Owner Panel Additional APIs
- `POST /api/v1/payments/preview-allocation`: Calculate payment distribution across maintenance, electricity, and rent.
- `GET /api/v1/payments/{id}/attachment`: Authenticated download of payment proof image/PDF.
- `POST /api/v1/payments/{id}/reverse`: Audited reversal of a collection.
- `GET /api/v1/rooms/{id}/details`: Complete room profile, active stay duration, and chronological occupancy history.
- `GET /api/v1/tenants/{id}/full-profile`: Tenant profile, documents, bills, and cross-property stay ledger.
- `POST /api/v1/tenants/{id}/documents`: Secure upload of tenant agreements and KYC documents.
- `GET /api/v1/tenants/{id}/documents/{docId}`: Authenticated document download.
- `DELETE /api/v1/tenants/{id}/documents/{docId}`: Delete tenant document.
- `POST /api/v1/tenants/{id}/vacate-preview`: Calculate final settlement including prorated rent, meter reading, and deposit deductions.
- `POST /api/v1/tenants/{id}/vacate-confirm`: Close tenancy, archive settlement, and release room to Vacant.
- `POST /api/v1/properties/with-rooms`: Create multi-floor property with automatic room number series generation.
- `POST /api/v1/team/members`: Create staff member with credentials, role, and permission scopes.
- `PUT /api/v1/team/members/{id}/password`: Reset staff login password.
- `PUT /api/v1/team/members/{id}/status`: Toggle active / inactive status.
- `POST /api/v1/auth/otp/send`: Generate 6-digit OTP with 60s cooldown and 5-min expiry.
- `POST /api/v1/auth/otp/verify`: Verify OTP and issue JWT authenticated session.
