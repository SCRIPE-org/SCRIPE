# SCRIPE HRMS Phase 06 — Sprint 01 Execution Report
**Sprint:** Sprint 01 — Payroll Periods, Draft Runs & Gross Earnings  
**Status:** ACCEPTED (Passed All Verification Gates)  
**Date:** 2026-10-28  
**Branch:** `HRMS`  

---

## 1. Executive Summary

Sprint 01 establishes the **Payroll Foundation & Gross Earnings Engine** for SCRIPE HRMS. It delivers an authoritative, multi-wage-basis calculation pipeline strictly grounded in real HR facts (contracts, compensation records, components, attendance logs, and leave records).

### Core Invariants Enforced
1. **Wage Basis Non-Normalization Law:** Multi-wage bases (`Monthly`, `Daily`, `Hourly`) are maintained in their native contract basis and never artificially converted, annualized, or forced into arbitrary `/30` calendar divisors.
2. **Strict Source of Truth:** No duplicate salary state is created. The engine reads exclusively from `CompensationRecord`, `CompensationComponent`, `AttendanceRecord`, and `LeaveRequest`.
3. **Explicit Draft Status & Pending Deductions:** Draft payroll runs are stamped with status `Draft` and labeled prominently in the UI and APIs as **NOT YET STATUTORILY FINAL**.
4. **Candidate Deductions Isolation:** Component items classified as `DeductionCandidate` do not reduce gross earnings in draft runs; they are tracked as candidate line items awaiting statutory and policy resolution in Sprint 02.
5. **Overtime & Anomaly Flagging:** Overtime is calculated only when explicitly approved via `IsOvertimeApproved` and positive `ApprovedOvertimeMinutes`. Missing active compensation or unverified records fail closed by marking the employee result with `RequiresReview = true` and actionable `ReviewNotes`.
6. **Confidentiality:** Endpoints enforce PBAC with `[PermissionRequired("payroll.view")]`, `[PermissionRequired("payroll.calculate")]`, and redact all sensitive salary rates, gross earnings, and line item amounts unless the caller holds `payroll.view-sensitive` or `compensation.view`.

---

## 2. Deliverables & Technical Architecture

### 2.1 Domain Layer (`Hrms.Domain`)
- **Enums:**
  - `PayrollPeriodStatus`: `Open`, `Closed`
  - `PayrollRunStatus`: `Draft`, `NeedsReview`, `ReadyForApproval`, `Finalized`
  - `PayrollLineType`: `BaseWage`, `Allowance`, `Bonus`, `Commission`, `Overtime`, `DeductionCandidate`, `Adjustment`
- **Entities:**
  - `PayrollPeriod`: Tenant-isolated financial calendar periods with start/end bounds and status.
  - `PayrollRun`: Uniquely numbered run (`PR-YYYY-MM-###`) tracking overall gross totals, eligible employee count, review alerts, and execution timestamps.
  - `PayrollEmployeeResult`: Individual employee computation result recording wage basis, base wage rate, payable units, gross earnings, review flags, and line items. Marked with `[AuditRedacted]` on sensitive financial properties.
  - `PayrollLineItem`: Itemized earnings component recording line type, description, rate applied, units applied, calculated amount, and source attribution. Marked with `[AuditRedacted]`.
- **Repository Interfaces:**
  - `IPayrollPeriodRepository`
  - `IPayrollRunRepository`

### 2.2 Persistence & Database Migrations (`Hrms.Infrastructure`)
- **Entity Configurations:**
  - `PayrollPeriodConfiguration.cs`
  - `PayrollRunConfiguration.cs`
  - `PayrollEmployeeResultConfiguration.cs`
  - `PayrollLineItemConfiguration.cs`
- **Multi-Database Migrations:**
  - Generated and verified migration `20261028094501_Phase06_Sprint01_PayrollFoundation` across SqlServer, Oracle, and PostgreSql.
  - Applied cleanly to PostgreSQL:
    - 15 applied migrations, 0 pending.
- **Repository Implementations:**
  - `PayrollPeriodRepository.cs`
  - `PayrollRunRepository.cs`

### 2.3 Application Layer (`Hrms.Application`)
- **Gross Earnings Service:**
  - `IGrossEarningsCalculator` & `GrossEarningsCalculator`: Implements segmented proration for monthly employees (handling mid-month joiners/leavers), daily rate multiplication against approved attendance days, hourly rate calculation from approved attendance duration minutes, component classification, candidate deductions tracking, and 1.5x statutory overtime calculation.
- **CQRS Handlers:**
  - `CreatePayrollPeriodCommand` + `CreatePayrollPeriodCommandValidator`
  - `GenerateDraftPayrollRunCommand` (selects all eligible staff active during the period, runs the gross earnings engine, aggregates review flags, and persists the draft run)
  - `RecalculateDraftPayrollRunCommand` (deletes previous draft results and recomputes fresh calculations against latest upstream attendance/compensation updates)
  - `GetPayrollPeriodsQuery`
  - `GetPayrollRunsQuery` (with PBAC salary redaction)
  - `GetPayrollRunByIdQuery` (with PBAC salary redaction)
  - `GetEmployeePayrollBreakdownQuery` (with PBAC salary redaction)

### 2.4 Host API Layer (`API.Controllers`)
- `PayrollPeriodsController.cs`:
  - `GET /api/v1/payroll-periods`
  - `POST /api/v1/payroll-periods`
- `PayrollRunsController.cs`:
  - `GET /api/v1/payroll-runs?periodId=...`
  - `GET /api/v1/payroll-runs/{id}`
  - `GET /api/v1/payroll-runs/{id}/employees/{employeeResultId}`
  - `POST /api/v1/payroll-runs/draft`
  - `POST /api/v1/payroll-runs/{id}/recalculate`
- **Navigation & PBAC:**
  - Registered `payroll.view`, `payroll.calculate`, `payroll.view-sensitive`, and `payroll.approve` in `HrmsPermissionProvider.cs`.
  - Added "Payroll" navigation item to HRMS rail in `HrmsMenuProvider.cs`.

### 2.5 Frontend Layer (`SCRIPE-Frontend`)
- **Submodule:** `src/modules/hrms/hrms/payroll/`
  - `src/data/models/PayrollModels.ts`: TypeScript contracts matching backend responses.
  - `src/data/services/payroll.endpoints.ts`: REST endpoint constants using `V1`.
  - `src/data/services/PayrollService.ts` & `src/data/repositories/PayrollRepository.ts`.
  - `src/data/mappers/PayrollMapper.ts`: Null-safe mapping to domain entities.
  - `src/domain/entities/PayrollEntities.ts`: Rich entities (`PayrollPeriod`, `PayrollRun`, `PayrollEmployeeSummary`, `PayrollEmployeeDetail`, `PayrollLineItem`).
  - `src/domain/interfaces/IPayrollService.ts` & `IPayrollRepository.ts`.
  - `src/presentation/viewmodels/usePayrollViewModel.ts`: Reactive state hook for period selection, draft generation, recalculation, filtering, and employee breakdown modal.
  - `src/presentation/components/`:
    - `CreatePeriodModal.tsx`: Creation modal for financial periods.
    - `GenerateRunModal.tsx`: Draft generation modal with draft status alert.
    - `RecalculateRunModal.tsx`: Recalculation modal prompting for audit reason.
    - `EmployeeBreakdownDrawer.tsx`: Detailed modal showing base wage rate, payable units, review alerts, and every calculation line item.
  - `src/presentation/views/PayrollManagementView.tsx`: Complete management dashboard with period selector, run summary metrics, prominent "NOT YET STATUTORILY FINAL" banner, searchable employee calculation table, and review-alert filters.
  - `locales/payroll.en.ts` & `locales/payroll.ar.ts`: 100% key parity registered in `module-registry.ts`.
  - Route Page: `src/app/(modules)/(workspace-hrms)/hrms/payroll/page.tsx`.

---

## 3. Verification & Quality Gates

| Verification Gate | Command | Result | Details |
|---|---|---|---|
| **Backend Tests (Sprint 01)** | `dotnet test --filter Phase06Sprint01PayrollTests` | **PASSED** | 8 passed, 0 failed. Full wage basis, proration, and redaction test coverage. |
| **All HRMS Backend Tests** | `dotnet test tests/Hrms.Application.Tests` | **PASSED** | 387 passed, 0 failed, 4 skipped. Zero regressions across Phases 01–05. |
| **Full Backend Build** | `scripe build backend` | **PASSED** | 0 errors across all solution projects. |
| **Database Migrations** | `scripe db status -m Hrms` | **PASSED** | 15 applied, 0 pending on PostgreSQL. |
| **Frontend Unit Tests** | `npx vitest run src/modules/hrms/hrms/payroll` | **PASSED** | 10 passed, 0 failed. |
| **All HRMS Frontend Tests** | `npx vitest run src/modules/hrms` | **PASSED** | 86 passed, 0 failed across 8 suites. |
| **Frontend TypeScript Gate** | `npx tsc --noEmit` | **PASSED** | 0 errors across entire frontend repository. |
| **Frontend Build Gate** | `scripe build frontend` | **PASSED** | Clean production compilation. |

---

## 4. Acceptance Decision

**Verdict: ACCEPTED**  
Phase 06 Sprint 01 fulfills all mandatory specifications, constraints, and architecture invariants.

**Ready to advance to Sprint 02:** Egyptian Statutory Tax & Social Insurance.

