# SCRIPE Academy — S0–S4 Owner-Led UAT Handoff Package
**Milestone**: Sprint 4 Completion & Acceptance Handoff  
**Date**: 2026-11-04  
**Target Audience**: Product Owner / Business Acceptance Lead  
**Handoff State**: Implementation Complete, Multi-Database Migrations Applied, Real UAT Environment Active, **Awaiting Owner UAT Sign-Off**  

---

## 1. Handoff Confirmation

Antigravity has completed the full full-stack implementation and environment activation of **SCRIPE Academy Sprints 0 through 4**:
- **S0**: Targeted Security Closure, Multi-Branch PBAC, Zero-Venue Isolation.
- **S1**: Academy Setup, Seasons, Multi-Sport Programs (Football & Swimming), External Locations, Offerings with Capacity Tokens.
- **S2**: Sovereign Athlete Intake, Canonical PartyKernel Guardians, Sibling Linking, SportsCore Sovereign Profiles, Youth Safeguarding.
- **S3**: Two-Key Trials & Coach Evaluations, Governed Enrollment, Server CatalogPricing Authority, Idempotent Finance Invoicing Handoff.
- **S4**: Training Groups / Operational Squads, Effective-Dated Memberships, Coach Staff & SportsCore Qualification Parity, Governed Group Transfers.

All automated compiler, migration, unit test, and typecheck gates have completed cleanly with **zero errors and zero failing tests**:
- Backend: 89/89 Academy tests pass, 3/3 SportsCore tests pass.
- Frontend: 308/308 module test suites pass, TypeScript `tsc --noEmit` exits with 0 errors.
- Real Playwright browser smoke test passed across tenant authentication, Academy Command Center overview, training groups list, and group detail.

In strict adherence to instructions:
> **Automated tests do NOT constitute Product Owner approval.**  
> **Antigravity stops here at Owner UAT Handoff. Sprint 5 has NOT been started.**

---

## 2. Active Non-Production UAT Environment

The dedicated non-production Academy tenant has been activated and verified against live PostgreSQL persistence.

### Host and Service Ports
- **Backend API**: `http://localhost:5035` (Health check: `GET /health/live`, Diagnostics: `GET /api/v1/academy/admin/uat/diagnostics`)
- **Frontend App**: `http://localhost:3000` (Direct tenant login: `http://localhost:3000/login?_tenant=HILAL`)

### Tenant Details
- **Tenant ID**: `11111111-1111-1111-1111-111111111111`
- **Tenant Code**: `HILAL`
- **Tenant Name**: `Al-Hilal Academy Non-Prod`
- **Country / Timezone**: `SA` / `Asia/Riyadh`
- **Entitlements**: `Academy.Enabled = true`, `Venue.Enabled = false` (Zero-Venue isolation verified)

### Branches
- **Riyadh Main Campus**: `aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa`
- **Jeddah Satellite Branch**: `bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb`

---

## 3. Personas & Test Credentials

All non-production test accounts are provisioned with the standard test password:
> **Default Password**: `P@ssw0rd`

| Persona | Role Template | Username / Email | Scope & Authorization Responsibilities |
|---|---|---|---|
| **Platform SuperAdmin** | `SYSTEM_SUPER_ADMIN` | `superadmin` / `superadmin@scripe-dev.local` | Platform-wide unconstrained administrative oversight |
| **Tenant SuperAdmin** | `TENANT_SUPER_ADMIN` | `uat.tenantadmin` / `uat.tenantadmin@hilal.local` | Full tenant authority, Academy administration, branch operations |
| **Academy Director** | `ACADEMY_DIRECTOR` | `uat.academydirector` / `uat.academydirector@hilal.local` | Multi-branch curriculum, program approval, staff assignments |
| **Branch Manager** | `ACADEMY_ADMIN` | `uat.branchmanager` / `uat.branchmanager@hilal.local` | Riyadh Main Campus scoped operations, group management |
| **Head Coach (Football)** | `HEAD_COACH` | `uat.coach` / `uat.coach@hilal.local` | Football trial evaluations, squad rosters, session attendance |
| **Coach (Swimming)** | `COACH` | `uat.swimcoach` / `uat.swimcoach@hilal.local` | Swimming squad coach, technical evaluations, session attendance |
| **Front Desk / Intake** | `SPECIALIST_STAFF` | `uat.frontdesk` / `uat.frontdesk@hilal.local` | Search-before-create intake, guardian registration, trial bookings |
| **Finance Operator** | `FINANCE_OPERATOR` | `uat.finance` / `uat.finance@hilal.local` | Enrollment invoicing, payment clearance verification |
| **Auditor (Read-Only)** | `AUDITOR` | `uat.auditor` / `uat.auditor@hilal.local` | Read-only compliance, safeguarding oversight, audit trails |
| **End-User Guardian** | `END_USER` | `uat.guardian` / `fahad.mansour@hilal.local` | Guardian of child athletes (Tariq & Sara Al-Mansour) |

---

## 4. Live Synthetic Operational Data Fixture

The following synthetic records are active in the non-production database:

### Taxonomy & Curriculums
- **Football (Soccer)**: Code `FOOTBALL`, canonical taxonomy ID `11111111-1111-1111-1111-111111111111`
- **Swimming**: Code `SWIMMING`, canonical taxonomy ID `33333333-3333-3333-3333-333333333333`
- **Offerings**:
  - `Football U10 Term 1` (`55555555-0001-0000-0000-000000000001`), Riyadh Main Campus, Max Capacity 20, Enrolled 1
  - `Swimming Juniors` (`55555555-0002-0000-0000-000000000002`), Jeddah Satellite Branch, Max Capacity 15, Enrolled 1

### Athletes & Family Linking (PartyKernel Integration)
- **Guardian**: Fahad Al-Mansour (`PartyId: 22222222-0001-0000-0000-000000000001`, Phone: `+966500000001`)
- **Child Athlete 1**: Tariq Al-Mansour (`AthleteId: f3954310-5c33-400f-8726-3a449584205a`, Linked Guardian: Fahad)
- **Child Athlete 2 (Sibling)**: Sara Al-Mansour (`AthleteId: 8cc095be-d2b4-4d82-95b0-49f6328c6e27`, Linked Guardian: Fahad)
- **Adult Athlete**: Khaled Omar (`AthleteId: 59156b66-0be1-4f70-b4ca-61679ede2016`, Self-paying, No Guardian)

### Coaches & SportsCore Qualifications
- **Tarek El-Sayed**: Staff ID `12345678-0001-0000-0000-000000000001`, Football License `UEFA-PRO-2026-001`, Expiry: `2028-11-03` (**VALID**)
- **Ziad Mostafa**: Staff ID `12345678-0002-0000-0000-000000000002`, Swimming License `FINA-COACH-2026-002`, Expiry: `2028-11-03` (**VALID**)
- **Expired Coach (Negative Testing)**: Staff ID `12345678-0003-0000-0000-000000000003`, License `UEFA-B-EXPIRED`, Expiry: `2025-11-03` (**EXPIRED / BLOCKED**)

### Training Groups & Squads (Sprint 4)
- **U10 Football Falcons**: `66666666-0001-0000-0000-000000000001`, Capacity: 12, Active Members: 1 (Tariq Al-Mansour), Assigned Coach: Tarek El-Sayed
- **U10 Football Eagles**: `66666666-0002-0000-0000-000000000002`, Capacity: 12, Active Members: 0 (Target group for transfer testing)
- **Juniors Swim Dolphins**: `66666666-0003-0000-0000-000000000003`, Capacity: 10, Active Members: 1 (Sara Al-Mansour), Assigned Coach: Ziad Mostafa

### Finance Invoicing Integration
- **Issued Invoice**: `INV-HILAL-2026-00001` (Amount: 500.00 SAR, State: Issued, Idempotency Reference: `ENR-88888888-0001-0000-0000-000000000001`)

---

## 5. Live Smoke Test Evidence & Screenshots

All smoke test runs were conducted using Playwright against the live running API (`:5035`) and Frontend (`:3000`). Verified visual evidence artifacts are located in:
[`reports/academy-execution/screenshots/`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/screenshots/)

1. **`01_tenant_login_screen.png`**: Tenant-branded pre-auth domain resolution view at `/login?_tenant=HILAL`.
2. **`02_tenant_post_login.png`**: Successful authentication handshake, tenant workspace resolution, and session initialization.
3. **`03_academy_overview.png`**: Academy Command Center overview showing multi-branch metrics, setup progression, and quick-action navigation cards.
4. **`04_training_groups_list.png`**: Operational training squads listing with status filters, search capability, and "New Training Group" action button.
5. **`05_training_group_detail.png`**: Group detail view (`U10 Football Falcons`) with active roster, coach staff assignments, and user-friendly `GenericSelect` controls for athletes, coaches, and governed group transfers.

---

## 6. Key Documents Index

1. **Owner UAT Runbook (30 Scenarios — All Marked `NOT RUN`)**:  
   [`reports/academy-execution/S0_S4_OWNER_UAT_RUNBOOK.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/S0_S4_OWNER_UAT_RUNBOOK.md)
2. **Automated Regression Quality Gate**:  
   [`reports/academy-execution/S0_S4_RUNTIME_REGRESSION_GATE.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/S0_S4_RUNTIME_REGRESSION_GATE.md)
3. **UAT Defect & Issue Log**:  
   [`reports/academy-execution/S0_S4_UAT_ISSUE_LOG.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/S0_S4_UAT_ISSUE_LOG.md)
4. **Sprint 4 Acceptance Matrix**:  
   [`reports/academy-execution/04_SPRINT_4_ACCEPTANCE_MATRIX.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/04_SPRINT_4_ACCEPTANCE_MATRIX.md)
5. **Sprint 4 Technical Report**:  
   [`reports/academy-execution/04_SPRINT_4_REPORT.md`](file:///E:/Scripe_pro/SCRIPE/reports/academy-execution/04_SPRINT_4_REPORT.md)

---

## 7. Next Steps for the Product Owner

1. Review this handoff document and the 30 acceptance scenarios in `S0_S4_OWNER_UAT_RUNBOOK.md`.
2. Execute the acceptance scenarios using the test fixture personas.
3. Record any business observations or feedback in `S0_S4_UAT_ISSUE_LOG.md`.
4. Sign the Product Owner Acceptance Sign-off Matrix in `S0_S4_OWNER_UAT_RUNBOOK.md` when satisfied.
