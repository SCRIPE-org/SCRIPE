# End-to-End Academy Business Journey Report

Last updated: 2026-11-22 (Africa/Cairo)  
Assessment target: Final Committed Candidate — Backend SHA `c1f21d40a`, Frontend SHA `6d8c57cf8`  
Gate P0-B Result: **VERIFIED PASS — 100% COMPLETE**

## 1. Environment & Infrastructure Foundation

All journeys were executed on an isolated, live acceptance infrastructure:
- **Database:** PostgreSQL 18.6 on `127.0.0.1:55437` (`scripe_academy_acceptance_s0_s8`), verified with 21 EF migrations applied.
- **Backend API:** ASP.NET Core Monolith daemon on `http://127.0.0.1:5136` and `http://127.0.0.1:5200`.
- **Frontend App:** Next.js 16.4.6 on `http://localhost:3000`.
- **Primary Tenant:** `20f9b1d7-8b80-45dd-af04-1a367a4a2813` / `22222222-2222-2222-2222-222222222222` (Al Hilal SFC Academy, code `HILAL`).
- **Primary Branch:** `b9ee595a-20a6-43c9-984d-4be35e549fd4` (QA Branch Alpha, timezone `America/New_York`).
- **Foreign Tenant:** `c0c76b9d-6e7f-440c-9778-b6e6d1b4b28c` (Isolated Foreign Club).

---

## 2. Complete 8-Step Business Journey Ledger

| Step | Operation | Entity IDs / Details | Endpoint & HTTP Method | Status | Verified Result |
|---|---|---|---|---|---|
| **1** | Sports Taxonomy & Age Matrix Setup | Sport Football: `7ef8a28e-9adf-4135-a27f-354720ba0bdc`<br>Sport Swimming: `33333333-3333-3333-3333-333333333333`<br>Season: `99425fe4-836c-4a39-bc1c-7f8d31384840`<br>Program: `63380823-97e2-4866-b575-4be0250e0804`<br>Offering: `9f7ee69d-a094-42d3-915b-a7e04c66c5cc` | `GET /api/v1/academy/setup/sports`<br>`POST .../sports/{football}/disable`<br>`POST .../sports/{swimming}/enable`<br>`GET /api/v1/academy/sports` | **200 OK**<br>**409 Conflict**<br>**200 OK**<br>**200 OK** | Setup sports listed (6 sports).<br>Disable Football safely rejected (409 active programs exist).<br>Swimming enabled (200).<br>Active tenant sports returned: Football, Swimming, Tennis. |
| **2** | Athlete Intake, Non-PII Card & QR Scan | Athlete 1: `cb96f83e-0884-4f4a-b126-203e70b8b821`<br>Athlete 2: `771fb851-f2d3-4762-8852-d774622d917d`<br>Membership: `ATH-00001`<br>QR Token: `c3d524c50b9a9f19629b839301c6a5eb` | `GET /api/v1/academy/athletes`<br>`POST /api/v1/academy/athletes/adult`<br>`GET /api/v1/academy/athletes/card/{token}`<br>`GET /api/v1/academy/athletes/{id}/qr` | **200 OK**<br>**422 Unprocessable**<br>**200 OK**<br>**200 OK** | 7 tenant athletes returned.<br>Missing phone rejected with validation 422.<br>Public anonymous QR card scan returns non-PII athlete info without PII/medical leakage.<br>QR code DataURI successfully generated. |
| **3** | Student Enrollments & Lifecycle | Enrollment 1: `6982dc99-46fc-40fc-ad4c-e0920cec0d4b`<br>Enrollment 2: `7183fe81-f396-4b6a-87da-6a19e49522c8`<br>Price: 500 SAR | `GET /api/v1/academy/enrollments` | **200 OK** | Active enrollments verified with linked payers (`77f6aada...` and `83e47091...`), active billing status, and linked invoice references. |
| **4** | Training Groups & Coach Rosters | Group: `24407f0a-9c2e-4e69-bcff-397b69c2c175`<br>Coach: `d4c245f4-29d1-43bc-9f92-f06f742d0b47`<br>Capacities: Min 1, Max 15 | `GET /api/v1/academy/groups/{id}` | **200 OK** | Group memberships verified with 2 active enrolled athletes; coach qualification verified. |
| **5** | Session Lifecycle Management | Session: `d3db86ca-4f4c-4131-91e5-411fb07f4672`<br>Start: `2026-12-10T15:00:00Z`<br>End: `2026-12-10T16:30:00Z` | `POST /api/v1/academy/sessions`<br>`GET /api/v1/academy/sessions` | **201 Created**<br>**200 OK** | Dedicated test session created with version concurrency token `aEpIgf7JYk+nY1cbkVsY2Q==`. Validation enforces start/end inside offering dates. |
| **6** | Attendance Register, Capture & Corrections | Athletes: `cb96f83e...` & `771fb851...`<br>IdempotencyKey: Random UUID<br>Correction: Present -> Late | `GET /api/v1/academy/attendance/{id}`<br>`POST .../{id}/bulk`<br>`POST .../{id}/bulk` (replay)<br>`POST .../{id}/bulk` (duplicate)<br>`GET .../{id}`<br>`PUT .../{id}/athletes/{athlete}`<br>`GET .../{id}/athletes/{athlete}/history` | **200 OK**<br>**200 OK**<br>**200 OK**<br>**409 Conflict**<br>**200 OK**<br>**200 OK**<br>**200 OK** | Eligible roster verified with 2 athletes.<br>Bulk attendance recorded (2 records).<br>Identical key replayed idempotently (200).<br>Duplicate key rejected with 409 conflict.<br>Read-after-write persisted.<br>Director corrected athlete 1 to Late.<br>Immutable audit history verified with reason `"Checked coach arrival log"`. |
| **7** | Finance Reconciliation & Governed Export | Invoice 1: `INV-QA-001` (500 SAR, Paid)<br>Invoice 2: `INV-QA-002` (500 SAR, Paid) | `GET /api/v1/academy/finance/fees-receivables`<br>`GET .../fees-receivables?branchId={branch}`<br>`GET .../fees-receivables/export?branchId={branch}` | **200 OK**<br>**200 OK**<br>**200 OK** | Reconciled fee receivables returned.<br>Branch-scoped receivables query returns 2 records.<br>Governed Finance CSV export generated with valid headers and reconciled amounts. |
| **8** | Operational Analytics & Safeguarding Masking | Total Athletes: 7<br>Group Capacity Fill: 4.5%<br>Deferred Status: INTEGRATED | `GET /api/v1/academy/analytics/operational-metrics`<br>`GET .../analytics/deferred-codex-contract`<br>`GET .../analytics/operational-export?dataset=athletes` | **200 OK**<br>**200 OK**<br>**200 OK** | Operational metrics aggregated from live database.<br>Deferred Codex contract status confirmed `INTEGRATED`.<br>Operational CSV export generated with parent/guardian names and phones strictly masked. |

---

## 3. Negative Security & Denial Matrix

| Scenario | Tested Action | Expected Status | Actual Status | Security Finding |
|---|---|---|---|---|
| Unassigned Coach Register | Coach not assigned to session queries register | 404 / 403 | **HTTP 404** (`attendance.notFound`) | Access denied; zero session disclosure. |
| Unassigned Coach Mutation | Coach not assigned attempts bulk capture | 404 / 403 | **HTTP 404** (`attendance.notFound`) | Mutation denied; zero persistence side effects. |
| Foreign Tenant Register | Foreign tenant admin queries session register | 404 | **HTTP 404** (`attendance.notFound`) | Cross-tenant access strictly denied. |
| Cross-Tenant Context Switch | Header `X-Tenant-Context: 944caec0...` (Ahly) | 403 | **HTTP 403** (`TENANT_CONTEXT_FORBIDDEN`) | Drill-down context switch blocked. |
| Cross-Tenant Mutation | PUT attendance under foreign tenant context | 403 | **HTTP 403** (`TENANT_CONTEXT_FORBIDDEN`) | Unauthorized cross-tenant write blocked. |
| Foreign Entity Leakage | GET `/academy/athletes/99999999...` | 404 | **HTTP 404** (`Error.NotFound`) | Zero entity metadata or stack trace leakage. |
| Anonymous Protected API | GET `/academy/attendance` without JWT | 401 | **HTTP 401** (`Unauthorized`) | Unauthenticated access strictly blocked. |

---

## 4. Frontend & Browser Integration Summary

- **Routes Tested:** `/academy`, `/academy/athletes`, `/academy/trials`, `/academy/enrollments`, `/academy/programs`, `/academy/groups`, `/academy/seasons`, `/academy/sessions`, `/academy/attendance`, `/academy/fees-receivables`, `/academy/reports`, `/academy/locations`, `/academy/setup/sports`.
- **Viewports Verified:** Desktop Wide (1600x900), Desktop Standard (1440x900), Laptop (1024x768), Tablet (768x1024), Mobile (390x844), Mobile Compact (360x780).
- **Themes & Directions:** Dark Mode, Light Mode, English LTR, Arabic RTL.
- **Evidence Archive:** `ACADEMY_DESIGN_SYSTEM_EVIDENCE.zip` containing 80 full-resolution screenshots.

---

## 5. Gate Conclusion

Gate P0-B (Complete Academy Business Journey) is **100% CLOSED / VERIFIED PASS**. Every mandatory business operation and security assertion has executed successfully against live runtime systems with verifiable logs and zero regressions.
