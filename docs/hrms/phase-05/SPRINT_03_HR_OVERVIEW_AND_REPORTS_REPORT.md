# SCRIPE HRMS Phase 05 — Sprint 03 Execution Report
## HR Overview Dashboard & Operational Reports

- **Phase:** 05 (Compensation Baseline, Salary History, Allowances, Deductions, and Operational Dashboards)
- **Sprint:** 03 (HR Overview Dashboard & Operational Reports)
- **Status:** COMPLETED & ACCEPTED
- **Timestamp:** 2026-10-28T12:05:00Z
- **Baseline Integrity:** Phases 01, 02, 03, 04, and Phase 05 Sprints 01 & 02 preserved with zero regressions.

---

### 1. Executive Summary

Sprint 03 delivers a unified, permission-safe HR Overview Dashboard (`/hrms`) and Operational Reports (Workforce Census & Expiring Contracts) within the SCRIPE HRMS module.

In strict compliance with the Phase 05 architectural invariants:
- **Accidental Redirect Eliminated:** The former `/hrms/page.tsx` redirect to `/hrms/employees` has been permanently replaced with the native `<HrmsOverviewView />`. All preexisting routes (`/hrms/employees`, `/hrms/attendance`, `/hrms/leaves`, `/hrms/jobs`, `/hrms/schedules`) remain 100% compatible.
- **Truthful Attendance Aggregates:** Reuses the verified Phase 03/04 attendance truth model. Approved leave and missing/incomplete punches are strictly isolated from confirmed absences.
- **Primary Department Invariant:** Workforce distribution exclusively groups by `PrimaryDepartmentId`, preventing any double-counting of staff with secondary department memberships.
- **Compensation Confidentiality & Non-Normalization Law:** When the viewer lacks `compensation.view`, compensation metrics are redacted at the server level (`IsRedacted = true`) and rendered with an explicit confidentiality notice. `Comparable Monthly Base Rate` strictly aggregates active employees on a `Monthly` wage basis. Employees with `Daily` and `Hourly` wage bases are reported as discrete headcounts and are never artificially converted, annualized, or aggregated into a fabricated "monthly payroll cost."
- **Server-Side Branch & Tenant Isolation:** All aggregations, counts, and report lines strictly enforce tenant ID and caller branch scope before candidate query execution.

---

### 2. Architecture Invariants Enforced

| Invariant | Implementation Mechanism | Verification Result |
|---|---|---|
| **No Accidental Redirect** | `/hrms/page.tsx` renders `HrmsOverviewView` with tenant header, branch selector, and operational modal. | Verified in route rendering and frontend unit tests. |
| **Department Non-Double-Counting** | Grouping query in `HrmsOverviewRepository` filters exclusively on `s.PrimaryDepartmentId != null`. Secondary department memberships are ignored for census allocation. | Enforced in repository aggregation query and tested in `Phase05Sprint03OverviewTests`. |
| **Attendance Truth Separation** | `Present`, `Late`, `ApprovedLeave`, `ConfirmedAbsent`, and `IncompletePunches` are computed as distinct mutual states. Approved leaves and missing punches are never counted as confirmed absences. | Enforced in `AttendanceOverviewCounts` query and tested in `Phase05Sprint03OverviewTests`. |
| **Wage Basis Non-Normalization Law** | `TotalMonthlyComparableBaseRate` only sums `WageBasis == Monthly`. `Daily` and `Hourly` are tracked as discrete headcounts. | Enforced in repository and verified in `Phase05Sprint03OverviewTests`. |
| **Confidentiality Redaction** | `GetHrmsOverviewQueryHandler` inspects `_currentUserService.HasPermission("compensation.view")`. If absent, compensation figures are nulled and `IsRedacted = true` is set. | Verified in `Phase05Sprint03OverviewTests` (`GetHrmsOverview_WhenCallerLacksCompensationPermission_ShouldRedactCompensationMetrics`). |
| **Server-Side Scoping** | All overview and report queries apply `TenantId` and branch filter before group-by or pagination. | Enforced in `IHrmsOverviewRepository` and verified across backend queries. |

---

### 3. Deliverables

#### Backend (Clean Architecture & AstraFlow CQRS)
- **Domain Layer (`Hrms.Domain`):**
  - `IHrmsOverviewRepository.cs`: Data access contract declaring `GetOverviewCountsAsync`, `GetWorkforceCensusReportAsync`, and `GetExpiringContractsReportAsync` along with raw aggregate value records (`WorkforceOverviewCounts`, `ExpiringContractSummary`, `PendingLeaveSummary`, `AttendanceOverviewCounts`, `CompensationOverviewCounts`, `HrmsOverviewRawData`, `WorkforceCensusRow`, `ExpiringContractRow`).
- **Infrastructure Layer (`Hrms.Infrastructure`):**
  - `HrmsOverviewRepository.cs`: High-performance EF Core aggregate query repository performing single-pass grouping across `StaffMembers`, `EmploymentContracts`, `LeaveRequests`, `AttendanceRecords`, `LeaveTypes`, and `JobGrades`.
  - `DependencyInjection.cs`: Registered `services.AddScoped<IHrmsOverviewRepository, HrmsOverviewRepository>();`.
  - `HrmsPermissionProvider.cs`: Seeded `hrms-overview.view` and `hrms-reports.view`.
- **Application Layer (`Hrms.Application`):**
  - `HrmsOverviewDTOs.cs`: Strongly typed response contracts:
    - `HrmsOverviewResponse`: Root dashboard contract.
    - `WorkforcePulseDto`: Active, Probation, OnLeave, Suspended, Terminated headcounts and department distribution.
    - `AttentionPulseDto`: Expiring contracts (30, 60, 90 days), pending leaves (total and emergency), unassigned compensation.
    - `AttendanceSnapshotDto`: Present, late, on leave, absent, and incomplete punches.
    - `CompensationOverviewDto`: Monthly base sum, daily count, hourly count, unassigned count, redaction flag.
    - `WorkforceCensusReportItemDto` & `ExpiringContractReportItemDto`: Bounded operational report rows.
  - `GetHrmsOverviewQuery.cs` & Handler: Orchestrates overview aggregation with server-side permission checks.
  - `GetWorkforceCensusReportQuery.cs` & Handler: Bounded paginated workforce census report query with branch and status filtering.
  - `GetExpiringContractsReportQuery.cs` & Handler: Bounded paginated contract expiration report query.
- **Host API Layer (`Host/API`):**
  - `HrmsOverviewController.cs`: `GET /api/v1/hrms-overview` guarded by `[PermissionRequired("hrms-overview.view")]`.
  - `HrmsReportsController.cs`: `GET /api/v1/hrms-reports/workforce-census` and `GET /api/v1/hrms-reports/expiring-contracts` guarded by `[PermissionRequired("hrms-reports.view")]`.
- **Database Migrations:**
  - Evaluated persistence requirements: Sprint 03 consumes existing tables (`staff_members`, `employment_contracts`, `attendance_records`, `leave_requests`, `compensation_records`). Zero schema changes required. No unnecessary migration added. Total applied: 14, pending: 0.

#### Frontend (Sub-Module MVVM & Nexus Design System)
- **Submodule Architecture (`src/modules/hrms/hrms/overview/`):**
  - `HrmsOverviewModels.ts`: TypeScript DTOs and query parameter contracts.
  - `HrmsOverview.ts`: Rich entities `HrmsOverview`, `WorkforcePulse`, `AttentionPulse`, `AttendanceSnapshot`, `CompensationOverview`, `WorkforceCensusItem`, and `ExpiringContractItem`.
  - `hrms-overview.endpoints.ts`: REST endpoints (`/api/v1/hrms-overview`, `/api/v1/hrms-reports/...`).
  - `IHrmsOverviewService.ts` & `HrmsOverviewService.ts`: HTTP service implementation.
  - `IHrmsOverviewRepository.ts` & `HrmsOverviewRepository.ts`: Clean Architecture repository implementation.
  - `di.ts`: Wired `hrmsOverviewService` and `hrmsOverviewRepository` into HRMS DI container.
  - `permission-constants.ts`: Registered `HRMS_OVERVIEW_VIEW` and `HRMS_REPORTS_VIEW`.
- **Presentation Layer:**
  - `useHrmsOverviewViewModel.ts`: React hook managing overview loading, branch filter state, report pagination, tab selection, and modal visibility.
  - `WorkforcePulseCard.tsx`: Metric card with total headcount, active status breakdown, and primary department distribution bars.
  - `AttentionPulseSection.tsx`: Actionable alerts for contracts expiring in 30/60/90 days, pending leave requests with emergency badges, and unassigned compensation.
  - `AttendanceSnapshotCard.tsx`: Operational card displaying Present, Late, Approved Leave, Confirmed Absent, and Incomplete Punches with semantic status indicators.
  - `CompensationOverviewCard.tsx`: Metric card showing comparable monthly base rate, discrete daily/hourly headcounts, unassigned count, or confidentiality banner if redacted.
  - `OperationalReportsModal.tsx`: Accessible dialog with tabbed views for Workforce Census and Expiring Contracts, search input, status filter, and pagination controls.
  - `HrmsOverviewView.tsx`: Main overview stage integrating all pulse cards, branch selector, and report launch action.
- **Route Integration:**
  - `src/app/(modules)/(workspace-hrms)/hrms/page.tsx`: Updated to render `<HrmsOverviewView />`.
- **Bilingual Localization:**
  - `overview.en.ts` & `overview.ar.ts`: 72 translation keys with 100% key parity, registered in `core/locales/module-registry.ts`.

---

### 4. Verification & Quality Gates

| Verification Gate | Command | Result |
|---|---|---|
| **Backend API Build** | `dotnet build SCRIPE-Backend/src/Host/API/API.csproj` | **0 Errors, 8 Warnings (Existing)** |
| **Sprint 03 Unit Tests** | `dotnet test --filter "Phase05Sprint03OverviewTests"` | **Passed: 5, Failed: 0, Skipped: 0 (99ms)** |
| **All HRMS Backend Tests** | `dotnet test SCRIPE-Backend/tests/Hrms.Application.Tests/` | **Passed: 379, Failed: 0, Skipped: 4** |
| **PostgreSQL Migration** | `scripe db status --all` | **Hrms: 14 applied, 0 pending** |
| **Frontend TypeScript** | `cd SCRIPE-Frontend && npx tsc --noEmit` | **0 Errors** |
| **Sprint 03 Frontend Tests** | `cd SCRIPE-Frontend && npx vitest run src/modules/hrms/hrms/overview/src/presentation/Phase05Sprint03OverviewPresentation.test.ts` | **Passed: 7, Failed: 0** |
| **All HRMS Frontend Tests** | `cd SCRIPE-Frontend && npx vitest run src/modules/hrms/` | **Passed: 76, Failed: 0** |

---

### 5. Sprint 03 Acceptance Decision

**Verdict: ACCEPTED**
- All Sprint 03 gates passed with zero errors or regressions.
- Proceeding immediately to Phase 05 Master Final Acceptance.

