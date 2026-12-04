# HRMS Full System E2E Audit — Environment & Test Data Specification

This document records the exact runtime environment, database schema, operational accounts, and synthetic test datasets used during the End-to-End (E2E) Acceptance and Architectural Audit of the SCRIPE HRMS module (Phases 01–06).

---

## 1. Runtime Environment & Service Topology

| Service / Component | Specification / Endpoint | Notes |
|---|---|---|
| **Host Operating System** | Windows 11 Pro 64-bit (`x86_64`) | Direct execution on host shell |
| **Backend API Host** | `http://localhost:5035` & `http://localhost:5000` | ASP.NET Core 9.0 Web API (`API.csproj`), PID 23256 |
| **Backend Environment** | `ASPNETCORE_ENVIRONMENT=Development` | In-memory cache fallback active, Swagger UI redirect enabled |
| **Frontend Web App** | `http://localhost:3000` | Next.js 15.2.0 (Turbopack, App Router), Node.js v24.19.0, PID 20988 |
| **Database Engine** | PostgreSQL 18.6 on `localhost:5432` | Native x64 service (`msvc-19.44.35228`) |
| **Database Instance** | `SCRIPE_SHARED` | Dedicated development & test instance |
| **HRMS Database Schema** | `hrms` (34 relational tables) | Fully isolated schema; zero cross-schema foreign keys |
| **Browser Driver** | Google Chrome `156.0.8078.74` | Driven via `@playwright/test` v1.64.1 |

---

## 2. PostgreSQL Schema & Table Inventory (`hrms.*`)

The `hrms` schema contains 34 verified tables covering the complete Phase 01–06 data architecture:

1. `hrms.additional_department_assignments`
2. `hrms.attendance_record_corrections`
3. `hrms.attendance_records`
4. `hrms.certifications`
5. `hrms.compensation_components`
6. `hrms.compensation_records`
7. `hrms.employment_contracts`
8. `hrms.employment_lifecycle_changes`
9. `hrms.employment_records`
10. `hrms.inbox_messages`
11. `hrms.job_definitions`
12. `hrms.job_grades`
13. `hrms.leave_balance_movements`
14. `hrms.leave_balances`
15. `hrms.leave_requests`
16. `hrms.leave_types`
17. `hrms.outbox_messages`
18. `hrms.payroll_employee_results`
19. `hrms.payroll_line_items`
20. `hrms.payroll_periods`
21. `hrms.payroll_runs`
22. `hrms.public_holidays`
23. `hrms.qualifications`
24. `hrms.shift_templates`
25. `hrms.staff_assignments`
26. `hrms.staff_availabilities`
27. `hrms.staff_competencies`
28. `hrms.staff_documents`
29. `hrms.staff_members`
30. `hrms.staff_personal_records`
31. `hrms.staff_schedule_assignments`
32. `hrms.staff_shift_assignments`
33. `hrms.work_schedule_days`
34. `hrms.work_schedules`

---

## 3. Verified Personas & Test Accounts

| Persona Name | Username / Email | Password | Tenant Scope | Role / Privileges |
|---|---|---|---|---|
| **SuperAdmin** | `admin-seif@scripe.org` (`superadmin`) | `P@ssw0rd` | Platform (`null`) | Full platform superadministrator |
| **Al-Ahly Admin** | `ahly.admin@scripe-dev.local` (`ahlyadmin`) | `P@ssw0rd` | `944caec0-f3fd-454c-878a-da833a3c7c6c` | Tenant HR Administrator for Al-Ahly |
| **Falcons Admin** | `falcon.admin@scripe-dev.local` (`falconadmin`) | `P@ssw0rd` | `1f4d4c15-076b-48f2-be34-de96868bddfc` | Tenant HR Administrator for Desert Falcons |
| **Restricted User** | `test.free.1792942264586@scripe-test.org` | `P@ssw0rd123!` | Free Test Tenant | Non-HRMS Tenant Member (No HRMS Entitlement) |

---

## 4. Synthetic Test Data Policy

All test data created during this audit strictly conforms to the fictional UAT naming convention to prevent accidental mixing with pre-seeded data:
- **Tenant ID for Primary UAT:** `944caec0-f3fd-454c-878a-da833a3c7c6c` (Al-Ahly Club)
- **Tenant ID for Cross-Tenant Negative Tests:** `1f4d4c15-076b-48f2-be34-de96868bddfc` (Desert Falcons)
- **Primary Employee Code:** `EMP-UAT-001` (Omar Farouk)
- **Secondary Employee Code:** `EMP-UAT-002` (Mona Radwan)
- **Tertiary Employee Code (Cross-Tenant):** `EMP-UAT-FALCON` (Youssef Mansour)
- **Primary Job Position:** `UAT-ENG-01` (Lead Operations Engineer)
- **Primary Job Grade:** `UAT-GRD-07` (Grade 7 Senior Specialist)
- **Primary Shift Template:** `UAT-SHIFT-STD` (Standard 09:00–17:00 Shift)
- **Primary Work Schedule:** `UAT-SCHED-STD` (5-Day Sun-Thu Standard Work Schedule)
- **Primary Leave Type:** `UAT-ANNUAL` (Annual Leave - Egypt Standard)
- **Primary Payroll Run:** `UAT-PR-2026-10` (October 2026 Monthly Payroll)

---

## 5. Evidence Artifact Directory Structure

```
docs/hrms/full-system-uat/
├── README.md
├── ENVIRONMENT_AND_TEST_DATA.md
├── SCENARIO_EXECUTION_MATRIX.csv
├── E2E_BROWSER_EXECUTION_REPORT.md
├── UI_UX_DESIGN_ACCESSIBILITY_AUDIT.md
├── BACKEND_ARCHITECTURE_SECURITY_DATA_AUDIT.md
├── PAYROLL_INDEPENDENT_FINANCIAL_VERIFICATION.md
├── DEFECT_REGISTER.md
├── FINAL_HRMS_UAT_VERDICT.md
└── evidence/
    ├── screenshots/
    │   ├── ENV-*.png
    │   ├── LEG-*.png
    │   ├── EMP-*.png
    │   ├── ORG-*.png
    │   ├── JOB-*.png
    │   ├── LIF-*.png
    │   ├── CON-*.png
    │   ├── PII-*.png
    │   ├── DOC-*.png
    │   ├── SCH-*.png
    │   ├── ATT-*.png
    │   ├── LEV-*.png
    │   ├── CMP-*.png
    │   ├── DASH-*.png
    │   ├── PAY-*.png
    │   ├── TAX-*.png
    │   ├── SEC-*.png
    │   ├── UX-*.png
    │   ├── ARC-*.png
    │   └── PERF-*.png
    └── logs/
        ├── audit_execution.log
        ├── network_traffic.log
        └── browser_console.log
```

