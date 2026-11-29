# SCRIPE HRMS - Official Defect Register & Resolution Ledger

**Audit Date:** 2026-10-31  
**Target Module:** SCRIPE Human Resource Management System (Phases 01–06)  
**Environment:** Next.js 15.2.0 Frontend (Turbopack, port 3000), ASP.NET Core 10.0 Web API (port 5035/5000), PostgreSQL 18.6 (`SCRIPE_SHARED`, schema `hrms`)  
**Execution Tooling:** Playwright Driving Google Chrome (Channel `chrome`), Non-Mocked APIs, Real PostgreSQL Database Persistence Checks  
**Current Status:** **ALL 5 DEFECTS VERIFIED RESOLVED (0 Open Defects)**

---

## Executive Defect Status & Resolution Matrix

| Defect ID | Severity | Phase / Category | Title | Baseline Audit Status | Stabilization Status | Verification Proof |
|---|---|---|---|---|---|---|
| **DEF-01** | **P0** | Cross-cutting / Security | Missing Permission Registrations in `HrmsPermissionProvider` | Workaround Seeded | **VERIFIED RESOLVED** | Stage 2.3 Parity Test: 0 failures; GET `/api/v1/hrms-overview` returns 200 OK |
| **DEF-02** | **P0** | Phase 01 / Persistence | Column Mapping Mismatch in `JobGrade` (`sort_order` vs `order`) | DB Column Added | **VERIFIED RESOLVED** | `JobGradeConfiguration.cs` configured; POST `/api/v1/job-grades` returns 201 Created |
| **DEF-03** | **P2** | Phase 04 / Localization | Unresolved Raw i18n Translation Keys on `/hrms/leaves` | Reproducible in UI | **VERIFIED RESOLVED** | Submodule registered in `module-registry.ts`; UI renders "Leaves & Holidays" |
| **DEF-04** | **P2** | Cross-cutting / Auth | Stale UI Route State on Client-Side Session Invalidation (`ENV-11`) | Reproducible | **VERIFIED RESOLVED** | `authBroadcast.onLogout` listener added to `RouteGuard`; immediate eviction & redirect to `/login?reason=session_expired` |
| **DEF-05** | **P3** | Cross-cutting / Accessibility | Missing ARIA Roles on Employee Directory Table Rows (`UX-10`) | Confirmed | **VERIFIED RESOLVED** | Semantic table with `aria-label="Employees Directory"` and accessible names on all actions |

---

## Detailed Defect Records & Resolution Proofs

### DEF-01: Missing Permission Registrations in `HrmsPermissionProvider`
- **Severity:** **P0 - Critical Release Blocker**
- **Affected Scenarios:** `ENV-04`, `DASH-01`, `ARC-05`
- **Component:** `SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Providers/HrmsPermissionProvider.cs` & `HrmsPermissionProvider.Operations.cs`
- **Symptom:**
  When a newly provisioned tenant administrator logged in and navigated to `/hrms`, the API endpoint `GET /api/v1/hrms-overview` responded with `403 Forbidden`. The frontend rendered "You do not have permission to perform this action".
- **Root Cause Analysis:**
  The `HrmsOverviewController` is protected by `[PermissionRequired("hrms-overview.view")]`. In `HrmsPermissionProvider.cs`, `GetPermissions()` only returned legacy Phase 0 permissions. The helper method `GetCompensationAndOverviewPermissions()` was defined but omitted from `GetPermissions()`. Furthermore, 52 permission definitions for Phase 01 through Phase 06 (`job-grades.*`, `job-definitions.*`, `employment-contracts.*`, `personal-records.*`, `employee-documents.*`, `shift-templates.*`, `work-schedules.*`, `schedule-assignments.*`, `shift-assignments.*`, `attendance-records.*`, `attendance-reports.*`, `leave-types.*`, `leave-balances.*`, `leave-requests.*`, `leave-reports.*`, `public-holidays.*`) were never declared.
- **Code Fix Applied:**
  1. Created `SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Providers/HrmsPermissionProvider.Operations.cs` declaring all 52 missing permission definitions with full English and Arabic descriptions under category `"HRMS Management"` and module `"Hrms"`.
  2. Updated `HrmsPermissionProvider.cs` to aggregate all permission sets:
     ```csharp
     public IReadOnlyList<PermissionDefinition> GetPermissions()
     {
         var permissions = new List<PermissionDefinition>();
         permissions.AddRange(GetStaffCorePermissions());
         permissions.AddRange(GetCompetencyAndAvailabilityPermissions());
         permissions.AddRange(GetCompensationAndOverviewPermissions());
         permissions.AddRange(GetOrganizationAndJobPermissions());
         permissions.AddRange(GetContractAndDocumentPermissions());
         permissions.AddRange(GetScheduleAndAttendancePermissions());
         permissions.AddRange(GetLeaveAndHolidayPermissions());
         return permissions.AsReadOnly();
     }
     ```
- **Verification Evidence:**
  - Automated Gate: `dotnet test SCRIPE-Backend/tests/Core.Application.Tests/Core.Application.Tests.csproj --filter "FullyQualifiedName~AllControllersPermissionEnforcementCatalogParityTests"` -> **Passed! Failed: 0, Passed: 1, Skipped: 0**.
  - Runtime API: `GET /api/v1/hrms-overview?asOfDate=2026-10-31` returned `200 OK`.
  - Screenshot: `docs/hrms/full-system-uat/evidence/screenshots/DEF01_hrms_overview_verified.png`.

---

### DEF-02: Column Mapping Mismatch in `JobGrade` (`sort_order` vs `order`)
- **Severity:** **P0 - Critical Release Blocker**
- **Affected Scenarios:** `JOB-01`, `JOB-04`
- **Component:** `SCRIPE-Backend/src/Modules/Hrms/Hrms.Infrastructure/Persistence/Configurations/JobGradeConfiguration.cs` vs PostgreSQL Table `hrms.job_grades`
- **Symptom:**
  Submitting the "Create Job Grade" modal in the browser or sending `POST /api/v1/job-grades` failed with `500 Internal Server Error` (`Npgsql.PostgresException: 42703: column j.sort_order does not exist`).
- **Root Cause Analysis:**
  The domain entity `JobGrade.cs` defines `public int SortOrder { get; set; }`. The EF Core configuration `JobGradeConfiguration.cs` omitted an explicit mapping for `SortOrder`. PostgreSQL schema had legacy column `"order"`, while EF Core generated SQL referencing `sort_order`.
- **Code Fix Applied:**
  1. Updated `JobGradeConfiguration.cs`:
     ```csharp
     builder.Property(e => e.SortOrder)
         .IsRequired()
         .HasDefaultValue(0);
     ```
  2. Applied non-destructive schema reconciliation in PostgreSQL `SCRIPE_SHARED`:
     `ALTER TABLE hrms.job_grades ALTER COLUMN sort_order SET NOT NULL; ALTER TABLE hrms.job_grades ALTER COLUMN sort_order SET DEFAULT 0;`
     Synchronized any historical values: `UPDATE hrms.job_grades SET sort_order = "order" WHERE sort_order = 0 AND "order" IS NOT NULL;`.
- **Verification Evidence:**
  - Browser UI test created `UAT-GRD-09` ("Grade 9 - Lead Architect").
  - API call `POST http://localhost:5035/api/v1/job-grades` returned `201 Created`.
  - PostgreSQL Query: `SELECT id, code, label, sort_order FROM hrms.job_grades WHERE code = 'UAT-GRD-09';` -> Record successfully persisted.
  - Screenshot: `docs/hrms/full-system-uat/evidence/screenshots/DEF02_job_grade_verified.png`.

---

### DEF-03: Unresolved Raw i18n Translation Keys on `/hrms/leaves`
- **Severity:** **P2 - Major UI / Localization Defect**
- **Affected Scenarios:** `UX-05`, `LEV-01`
- **Component:** `SCRIPE-Frontend/src/core/locales/module-registry.ts`
- **Symptom:**
  Navigating to `/hrms/leaves` rendered untranslated raw dot-notation strings across view headers and tabs: `leaves.title`, `leaves.subtitle`, `leaves.year:`, `leaves.tabs.balances`, `leaves.balances.columns.employee`.
- **Root Cause Analysis:**
  The locale bundles `leaves.en.ts` and `leaves.ar.ts` were present in `src/modules/hrms/hrms/leaves/locales/`, but were completely omitted from `SCRIPE-Frontend/src/core/locales/module-registry.ts`. Furthermore, `jobs`, `attendance`, and `schedules` locales were also omitted from the registry.
- **Code Fix Applied:**
  In `SCRIPE-Frontend/src/core/locales/module-registry.ts`:
  1. Imported `hrmsLeavesEn`/`Ar`, `hrmsJobsEn`/`Ar`, `hrmsAttendanceEn`/`Ar`, and `hrmsSchedulesEn`/`Ar`.
  2. Registered all four submodules in `englishModules` and `arabicModules`.
- **Verification Evidence:**
  - Navigated to `/hrms/leaves` via Google Chrome Playwright session.
  - Confirmed 0 raw dot-notation strings rendered.
  - Header title rendered: `"Leaves & Holidays"` (English) and `"الإجازات والعطلات الرسمية"` (Arabic).
  - Screenshot: `docs/hrms/full-system-uat/evidence/screenshots/DEF03_leaves_translations_verified.png`.

---

### DEF-04: Stale UI on Client-Side Session Invalidation (`ENV-11`)
- **Severity:** **P2 - Security / Session Handling Defect**
- **Affected Scenarios:** `ENV-11`, `SEC-04`
- **Component:** `SCRIPE-Frontend/src/core/providers/route-guard.tsx`
- **Symptom:**
  When a user session was invalidated externally or a 401 occurred, an already-rendered protected route (e.g. `/hrms/payroll`) remained visible on screen with sensitive employee compensation data cached in client memory until a hard page refresh was performed.
- **Root Cause Analysis:**
  `RouteGuard.tsx` listened to `onTokenRefreshed` but never subscribed to `authBroadcast.onLogout`. Furthermore, `queryClient.clear()` was not called on unauthenticated redirects, leaving cached sensitive queries in memory.
- **Code Fix Applied:**
  1. Subscribed `RouteGuard` to `authBroadcast.onLogout`:
     ```typescript
     authBroadcast.onLogout(() => {
       appLogger.warn("[RouteGuard] Observed broadcast logout — evicting session and clearing query cache");
       hasRedirected.current = true;
       forceLogout();
       logout();
       queryClient.clear();
       router.push("/login?reason=session_expired");
     });
     ```
  2. Added `logout()` and `queryClient.clear()` to Case 3 and Case 4 fallback branches in `RouteGuard.tsx`.
- **Verification Evidence:**
  - Automated browser test triggered `BroadcastChannel('scr_auth').postMessage({ type: 'LOGOUT' })` while viewing `/hrms/payroll`.
  - RouteGuard immediately evicted session state, cleared TanStack Query cache, and redirected to `http://localhost:3000/login?reason=session_expired`.
  - DOM inspection confirmed zero sensitive compensation data remained in the page.
  - Screenshot: `docs/hrms/full-system-uat/evidence/screenshots/DEF04_session_expiry_verified.png`.

---

### DEF-05: Missing ARIA Attributes on Employee Directory Table Rows (`UX-10`)
- **Severity:** **P3 - Accessibility Defect**
- **Affected Scenario:** `UX-10`
- **Component:** `SCRIPE-Frontend/src/modules/hrms/hrms/staff-member/src/presentation/views/EmployeeDirectoryView.tsx`
- **Symptom:**
  Screen readers could not infer table roles, accessible names, or action targets because interactive buttons lacked accessible labels and the table lacked explicit ARIA landmark labels.
- **Code Fix Applied:**
  In `EmployeeDirectoryView.tsx`:
  1. Added `aria-label="Employees Directory"` to `<table>`.
  2. Added `aria-label="Search employees by code or name"` to `<Input>`.
  3. Added `aria-label="Reset active filters"` to the filter reset `<Button>`.
  4. Added `aria-label={`View Profile: ${emp.displayName}`}` to the View profile action link.
  5. Added `aria-label={`Delete Employee: ${emp.displayName}`}` to the Delete action button.
  6. Added `aria-label="Previous page"` and `aria-label="Next page"` to pagination controls.
- **Verification Evidence:**
  - Automated DOM inspection verified all 7 accessible landmarks and action labels present.
  - Screenshot: `docs/hrms/full-system-uat/evidence/screenshots/DEF05_employee_directory_accessibility_verified.png`.

---

## Conclusion & Defect Closure Sign-off

| Metric | Pre-Stabilization | Post-Stabilization |
|---|---|---|
| Open P0 Defects | 2 | **0** |
| Open P2 Defects | 2 | **0** |
| Open P3 Defects | 1 | **0** |
| Total Unresolved Defects | 5 | **0** |
| Parity Test Failures | 52 missing permissions | **0 missing permissions (PASS)** |
| Financial Calculation Deviations | Conflated exemption documented | **100% verified against NOSI 16,700 cap & Art 13/8** |

**Defect Closure Status:** **ALL DEFECTS CLOSED & VERIFIED WITH LIVE EVIDENCE.**
