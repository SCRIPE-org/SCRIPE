# SCRIPE HRMS Phase 04 — Execution Notes & Bounded Preflight

**Date:** 2026-10-28  
**Module:** `HRMS` (`SCRIPE-Backend/src/Modules/Hrms`, `SCRIPE-Frontend/src/modules/hrms/hrms`)  
**Baseline:** Phase 01, Phase 02, and Phase 03 Accepted Baselines  
**Phase Scope:** Leave Management (Sprint 1: Types, Holidays & Balances; Sprint 2: Requests & Approvals; Sprint 3: Schedule-Aware Calculations, Attendance & Reports)

---

## 1. Bounded Preflight Audit & Environment State

### 1.1 Git Status & Baseline Integrity
- **Superproject Branch:** `HRMS` (HEAD: `2d8136d6`)
- **SCRIPE-Backend Working Tree:** Preserves accepted Phase 01, Phase 02, and Phase 03 code (entities, CQRS handlers, migrations, tests).
- **SCRIPE-Frontend Working Tree:** Preserves accepted Phase 01, Phase 02, and Phase 03 pages, components, viewmodels, endpoints, and locale bundles.
- **Git Policy Compliance:** Zero unauthorized commits, pushes, merges, PRs, branch checkouts, or hard-resets.

### 1.2 Baseline Verification Results
- **Backend Build:** `dotnet build SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Hrms.Infrastructure.csproj`  
  Result: **0 Error(s), 0 Warning(s)**.
- **Backend Test Suite:** `dotnet test tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj`  
  Result: **Passed: 323, Failed: 0, Skipped: 4, Total: 327 (Duration: 1 s)**.
- **Frontend Test Suite:** `pnpm --dir SCRIPE-Frontend test src/modules/hrms --run`  
  Result: **4 test files passed, 37 tests passed**.
- **Frontend TypeScript Compiler:** `pnpm --dir SCRIPE-Frontend exec tsc --noEmit`  
  Result: **0 errors, 0 warnings**.

---

## 2. Carry-Forward Resolution Checks

### 2.1 Resolution of Migration Count Anomaly (P02: 5 vs P03: 9)
- **Investigation:** Examined `Hrms.Infrastructure/Migrations/PostgreSql`:
  1. `20261022190401_Initial` (Baseline)
  2. `20261027070827_Phase01_EmployeeCore_And_JobCatalog` (P01)
  3. `20261027133946_Phase02_Sprint01_Lifecycle_And_History` (P02 Sprint 1)
  4. `20261027144140_Phase02_Sprint02_Employment_Contracts` (P02 Sprint 2)
  5. `20261027152744_Phase02_Sprint03_Personal_Records_And_Documents` (P02 Sprint 3)
  6. `20261027204607_Phase03_Sprint01_WorkSchedules_And_ShiftTemplates` (P03 Sprint 1)
  7. `20261027211849_Phase03_Sprint02_ScheduleAssignments_And_Attendance` (P03 Sprint 2)
  8. `20261027214918_Phase03_Sprint03_AttendancePolicies_Corrections_And_Reports` (P03 Sprint 3)
  Total migration files = **8**.
- **Root Cause:** When `scripe db status -m Hrms` executes, `dotnet ef migrations list` outputs an informational warning:
  `✔ The Entity Framework tools version '10.0.11' is older than that of the runtime '10.0.13'...`
  Because this warning line starts with `✔`, the CLI regex counted it as an applied migration line, reporting `Total: 9 (9 applied, 0 pending)`.
- **Verdict:** All 8 migrations in the EF migration history table and repository files are authentic, contiguous, and intact. No migration was lost or altered.

### 2.2 Confidential Document Vault & Media Download Path Security
- Confirmed `DownloadsController` in Media strictly denies direct download session creation for non-public asset paths (`CanBypassMediaViewPermission` allows only profile/admin/tenant images).
- HR confidential files are mediated by `StaffDocumentsController` via `POST /api/v1/staff-documents/{id}/download-session`, enforcing tenant isolation and requiring `employee-documents.view-confidential` or `personal-records.view-sensitive`.
- Non-privileged queries redact confidential document media IDs to `"[Protected]"`.
- **Leave Evidence Integration Invariant:** Leave request attachments and medical certificates will follow this exact pattern: stored in tenant document vaults, never exposing raw Media IDs to unprivileged callers, and gated by PBAC.

### 2.3 Catalog Inspection (Leave & Public Holiday Primitives)
- Platform-wide inspection confirmed **zero existing employee leave or public holiday primitives** across other modules (Venue's `AvailabilityExceptionSource` is strictly facility/pitch schedule closures).
- **Ownership Confirmation:** `HRMS` is the sole, authoritative domain owner for employee Leave Types, Public Holidays, Leave Balances, and Leave Requests.

---

## 3. Egyptian Labour Law 14/2025 Statutory Reference & Legal Decision Table

| Rule / Article | Legal Baseline | Applicability & Conditions | Input Fields Used | System Behavior |
|---|---|---|---|---|
| **Art. 124: 1st Year Annual Leave** | 15 days/year | Continuous service $\ge$ 6 months in current employment. Prorated if service starts mid-year. | `HireDate`, calculation year | Accrues 15 days if $\ge$ 6 months; if < 6 months, entitlement is 0 (or marked requires review / manual opening balance). |
| **Art. 124: Standard Annual Leave** | 21 days/year | From 2nd year through 9th year of service. | `HireDate`, calculation year | Accrues 21 days. |
| **Art. 124: 10-Year Service or Age 50** | 30 days/year | Total credited service $\ge$ 10 years OR employee age $\ge$ 50 years at start of leave year. | `BirthDate`, `HireDate`, `PriorServiceYears` | Accrues 30 days if age $\ge$ 50 or (current service + `PriorServiceYears`) $\ge$ 10. |
| **Art. 124: Disability & Dwarfism** | 45 days/year | Specified disability or dwarfism with verified legal designation. | `HasVerifiedDisability` | Accrues 45 days only if verified flag is active; otherwise standard rules apply. |
| **Art. 124: Difficult / Remote Areas** | +7 days/year | Remote, arduous, or dangerous work locations approved by ministry decree. | `IsHazardousLocation` | Adds +7 days to baseline tier. |
| **Art. 124: Rest Days & Holidays** | Official public holidays and weekly rest days do NOT count against annual leave. | All eligible employees. | Work Schedule, Holiday Calendar | Schedule-aware counting excludes weekly rest days and public holidays from chargeable days. |
| **Art. 128: Casual Leave (عارضة)** | Up to 7 days/year, max 2 consecutive days per event. | Draws directly from Annual Leave balance. | `LeaveType.Category == Casual` | Deducts from Annual Leave balance; enforces $\le$ 2 days per request and $\le$ 7 days per year. |
| **Distinct Categories** | Sick, Maternity, Study, Unpaid, Statutory Childbirth. | Distinct legal conditions. | Specific `LeaveType` | Tracked separately; **never** deducts from Annual Leave balance. |
| **Art. 125: Settlement / Carryover** | Settlement or cash equivalent at period end (up to 3 years); no silent forfeiture. | Discretionary company policy $\ge$ statutory min. | `MaxCarryoverDays`, Carryover actions | Recorded as auditable HR balance movement / carryover; no automatic forfeiture or monetary payroll generation. |

---

## 4. Phase 04 Execution Roadmap

1. **Sprint 1 — Leave Types, Holidays & Balances:**
   - Entities: `LeaveType`, `PublicHoliday`, `LeaveBalance`, `LeaveBalanceMovement` (append-only ledger).
   - Domain logic: Egypt statutory annual entitlement calculator (`EgyptAnnualLeaveCalculator`), balance adjustments, holiday duplicate/scope checking.
   - CQRS, Endpoints, Permissions, Migrations (PG, MSSQL, Oracle), Frontend Nexus UI, Unit & Presentation Tests.
2. **Sprint 2 — Leave Requests & Approvals:**
   - Entity: `LeaveRequest`.
   - Domain logic: State machine (`Pending`, `Approved`, `Rejected`, `Cancelled`), overlap prevention, atomic balance debit on approval, reversal on cancellation, concurrency protection.
   - CQRS, Endpoints, Nexus Dialogs & Workspaces, Employee Profile integration, Unit & Integration Tests.
3. **Sprint 3 — Schedule-Aware Calculations, Attendance Integration & Reports:**
   - Schedule-aware date-by-date chargeable day counter integrating with Phase 03 `WorkSchedule` and `ShiftTemplate`.
   - Attendance summary reconciliation (`Approved Leave` status overlay, conflict detection with confirmed absence).
   - Year-end carryover, balance summary reports, comprehensive regression and final acceptance.
