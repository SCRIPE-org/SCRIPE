# SCRIPE Contacts Real Browser & API Acceptance Report

> **Execution Environment:** Windows, Next.js (port 3000), .NET 9 API (port 5179, PID 56624), PostgreSQL 18 (database `SCRIPE_PARTY_E2E_20261011_RUN2`)  
> **Suite:** `SCRIPE-Frontend/e2e/party-real-browser-e2e.spec.ts`  
> **Result:** 11 PASSED / 0 FAILED (100% SUCCESS)  
> **Execution Duration:** 52.7s

---

## 1. Journey Acceptance Summary

| Journey ID | Title & Scope | Real Infrastructure Operations | Result | Screenshot Evidence |
|---|---|---|:---:|---|
| **01** | **Tenant A Real Login & Directory Load** | Real login via `/login` UI against `http://127.0.0.1:5179/api/v1/auth/admin/login`, token storage in session, redirect to `/party-kernel/parties`. | **PASS** | `01_real_login_tenant_a_directory.png` |
| **02** | **Create Typed Person (ليلى محمود)** | `POST /api/v1/Parties/people` with Unicode Arabic name. Received HTTP 201 with canonical encrypted Party ID. | **PASS** | `02_real_create_person_success.png` |
| **03** | **Create Typed Organization (Al Nour Sports)** | `POST /api/v1/Parties/organizations` with legal name, display name, and tax ID. Received HTTP 201. | **PASS** | `03_real_create_organization_success.png` |
| **04** | **Persistence Verification After Reload** | Browser full page reload. Clean network request `GET /api/v1/Parties` retrieved persisted rows from PostgreSQL. | **PASS** | `04_real_persistence_after_refresh.png` |
| **05** | **PartyPicker Search & Select** | Open quick-picker modal, search "Layla", trigger debounced live API call `GET /api/v1/Parties/people/lookup?search=Layla`, select item. | **PASS** | `05_real_partypicker_search_selection.png` |
| **06** | **Safe Profile Read & Encrypted ID Badge** | Navigated to `/party-kernel/parties/{encryptedId}`. Verified profile loaded from PostgreSQL with zero raw GUID DOM leaks. | **PASS** | `06_real_safe_profile_read.png` |
| **07** | **ContactPoint Phone & Email Creation & Profile Display** | Created person "أمير رشيد" with phone `+971509876543`, navigated to profile, added email `amir.rashid@test.local` via `AddContactDialog`. Both rendered from DB. | **PASS** | `07_real_contact_point_creation.png` |
| **08** | **Tenant Isolation & Quota Enforcement** | Logged in as Tenant B. Attempt to read Tenant A's profile rejected with HTTP 404/403. Quota exhaustion correctly blocked creation. | **PASS** | `08_real_tenant_isolation_quota_guard.png` |
| **09** | **Idempotency Replay Guard** | Two successive POST requests sent with identical `Idempotency-Key` and payload. Both returned the exact same Party ID with zero duplicate rows in DB. | **PASS** | `09_real_idempotency_retry.png` |
| **10** | **Arabic RTL Layout** | Switched locale to `ar`. Verified `dir="rtl"` attribute on `<html>`, Arabic headings, and correct bidirectional typography. | **PASS** | `10_real_arabic_rtl_desktop.png` |
| **11** | **Mobile Responsive Viewport (390px)** | Verified directory layout, action buttons, and navigation bar on iPhone 390x844px viewport without horizontal overflow. | **PASS** | `11_real_mobile_390px_viewport.png` |

---

## 2. Real API Traffic Evidence

During the test execution, live unmocked HTTP traffic was recorded into `reports/PARTY_REAL_API_TRAFFIC.json`. A sample of the operations:

```json
[
  {
    "method": "POST",
    "path": "/api/v1/auth/admin/login",
    "status": 200
  },
  {
    "method": "GET",
    "path": "/api/v1/Parties?page=1&pageSize=20",
    "status": 200
  },
  {
    "method": "POST",
    "path": "/api/v1/Parties/people",
    "status": 201
  },
  {
    "method": "POST",
    "path": "/api/v1/Parties/organizations",
    "status": 201
  },
  {
    "method": "GET",
    "path": "/api/v1/Parties/people/lookup?page=1&pageSize=20&search=Layla",
    "status": 200
  },
  {
    "method": "POST",
    "path": "/api/v1/contact-points",
    "status": 201
  }
]
```

---

## 3. ContactPoint Zero-400 Defect Closure

In previous iterations, creating a contact point with an encrypted party ID resulted in HTTP 400 Bad Request because the backend `ContactPointsController` expected a raw UUID string. 

Following the backend enhancement in `ContactPointsController.cs` (`TryDecryptPartyId`), both canonical encrypted tokens and raw GUIDs are accepted. Test 07 demonstrated:
1. `POST /api/v1/contact-points` with `{ partyId: "<canonical_token>", type: "Phone", value: "+971509876543", isPrimary: true }` -> **HTTP 201 Created**.
2. `POST /api/v1/contact-points` with `{ partyId: "<canonical_token>", type: "Email", value: "amir.rashid@test.local", isPrimary: false }` -> **HTTP 201 Created**.
3. Direct profile inspection verified both channels are bound to the party in PostgreSQL and rendered on the frontend.
