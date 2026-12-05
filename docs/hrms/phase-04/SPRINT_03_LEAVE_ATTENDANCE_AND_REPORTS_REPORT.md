# SCRIPE HRMS Phase 04 — Sprint 03 Execution Report
## Schedule-Aware Leave Calculations, Attendance Integration & Reports

**Sprint Date:** 2026-10-28  
**Target Milestone:** HRMS Phase 04 (Leave Management OS)  
**Branch / Worktree:** `HRMS` (HEAD: `2d8136d6`)  
**Sprint Status:** **`ACCEPTED`** (All Gates Passed)

---

### 1. Scope & Delivered Architecture

Sprint 03 delivers the final operational tier of Leave Management in SCRIPE HRMS:
1. **Schedule-Aware Working Day Calculations:**
   - Contract & Implementation: `IScheduleAwareLeaveCalculator` and `ScheduleAwareLeaveCalculator`.
   - Schedule resolution: Resolves the active assigned `WorkSchedule` for the employee via `IStaffScheduleAssignmentRepository`.
   - Charging rules: Accurately counts chargeable working days by checking daily schedule configuration (`IsWorkingDay`), excluding designated weekly rest days (e.g. Friday/Saturday), and excluding overlapping active national or branch-specific `PublicHoliday` records.
   - Failsafe fallback: When an employee has no active schedule assignment, the engine flags `RequiresReview = true` with a detailed review reason while safely defaulting to calendar days for operator inspection.
   - Dynamic UI breakdown: `SubmitLeaveRequestModal.tsx` queries `POST /api/v1/LeaveRequests/calculate-working-days` upon date entry and displays an instant breakdown widget showing calendar days, excluded rest days, excluded public holidays, and net chargeable days.
2. **Attendance Reconciliation & "On Leave" Overlay:**
   - Domain extension: Added `AttendanceStatus.OnLeave = 4` to `AttendanceStatus` enum.
   - Entity linkage: Added `LeaveRequestId` foreign key and navigation property to `AttendanceRecord`.
   - Confirmed Absence Conflict Guard: On leave request approval, checks existing daily attendance records. If any date in the leave window has `IsConfirmedAbsence = true`, approval is rejected with an explicit `ConfirmedAbsenceConflict` (409) preventing silent data corruption.
   - Automatic Overlay: Approved leaves create or update daily `AttendanceRecord` entries with `Status = AttendanceStatus.OnLeave` and link `LeaveRequestId`, safely preserving raw biometric punch records (`CheckInTime`, `CheckOutTime`).
   - Rollback Preservation: When an approved leave is cancelled, associated attendance records are reverted from `OnLeave` to `Absent` (or `Present` if check-in punches exist) and `LeaveRequestId` is decoupled.
3. **Annual Leave Carryover Engine:**
   - Command & Handler: `ExecuteAnnualLeaveCarryoverCommand` processes all staff members across an organization or branch.
   - Rollover logic: Carries forward unused positive remaining balance from `fromYear` to `toYear` opening balance, strictly capped at `maxCarryoverCap` (policy cap).
   - Expiration rule: Balances exceeding the cap expire permanently without monetary compensation.
   - Provenance: Logs atomic, immutable `LeaveBalanceMovement` entries with `MovementType = LeaveBalanceMovementType.Carryover`.
4. **Strict Non-Monetary Exit Settlement Recording:**
   - Command & Handler: `RecordLeaveSettlementCommand` debits settled leave balance days upon employee departure or exit clearance.
   - Invariant: Records non-monetary HR entitlement facts only (`LeaveBalanceMovementType.Settlement = 7`). Does not compute, estimate, or process monetary sums, severance pay, or cash equivalents.
5. **Consolidated Reports & Lookahead Analytics:**
   - Balance Summary Report: `GetLeaveBalancesSummaryReportQuery` computes staff count, entitled pool, taken days, remaining pool, average utilization rate, review flags count, and low-balance (< 5 days) alerts.
   - Lookahead Reconciliation Calendar: `GetUpcomingApprovedLeavesQuery` returns upcoming approved leaves within configurable lookahead windows (7, 14, 30, 60, 90 days) for operational roster planning.
   - Nexus UI: Added a 5th tab to Leave Management: **"Reports & Analytics"** with 7 metric cards, lookahead attendance reconciliation table, balance audit register, and modal triggers for carryover and settlement.

---

### 2. Affected Files & Artifacts

#### Backend (`SCRIPE-Backend`)
- **Domain Layer:**
  - `src/Modules/Hrms/Hrms.Domain/Enums/AttendanceStatus.cs` (added `OnLeave = 4`)
  - `src/Modules/Hrms/Hrms.Domain/Enums/LeaveBalanceMovementType.cs` (added `Settlement = 7`)
  - `src/Modules/Hrms/Hrms.Domain/Entities/AttendanceRecord.cs` (added `LeaveRequestId` and `virtual LeaveRequest? LeaveRequest`)
  - `src/Modules/Hrms/Hrms.Domain/Interfaces/ILeaveBalanceRepository.cs` (added `GetAllForYearAsync`)
  - `src/Modules/Hrms/Hrms.Domain/Interfaces/ILeaveRequestRepository.cs` (added `GetUpcomingApprovedLeavesAsync`)
- **Application Layer:**
  - `src/Modules/Hrms/Hrms.Application/DTOs/LeaveCalculationDtos.cs` (`CalculateWorkingDaysRequest`, `CalculateWorkingDaysResponse`, `WorkingDayBreakdownDto`)
  - `src/Modules/Hrms/Hrms.Application/DTOs/LeaveReportDtos.cs` (`ExecuteCarryoverRequest/Response`, `RecordLeaveSettlementRequest/Response`, `LeaveBalancesSummaryReportResponse`, `UpcomingApprovedLeaveDto`)
  - `src/Modules/Hrms/Hrms.Application/Services/IScheduleAwareLeaveCalculator.cs`
  - `src/Modules/Hrms/Hrms.Application/Services/ScheduleAwareLeaveCalculator.cs`
  - `src/Modules/Hrms/Hrms.Application/Commands/LeaveSprint03Commands.cs` (`ExecuteAnnualLeaveCarryoverCommand`, `RecordLeaveSettlementCommand`)
  - `src/Modules/Hrms/Hrms.Application/Commands/LeaveRequestCommands.cs` (integrated `IScheduleAwareLeaveCalculator`, attendance overlay on approve, conflict checks, and cancellation rollback)
  - `src/Modules/Hrms/Hrms.Application/Queries/LeaveSprint03Queries.cs` (`CalculateLeaveWorkingDaysQuery`, `GetLeaveBalancesSummaryReportQuery`, `GetUpcomingApprovedLeavesQuery`)
  - `src/Modules/Hrms/Hrms.Application/DependencyInjection.cs` (registered `IScheduleAwareLeaveCalculator`)
- **Infrastructure & Host Layer:**
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Configurations/AttendanceRecordConfiguration.cs` (configured `LeaveRequest` FK with `SetNull` on delete)
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/LeaveBalanceRepository.cs` (implemented `GetAllForYearAsync`)
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/LeaveRequestRepository.cs` (implemented `GetUpcomingApprovedLeavesAsync`)
  - `src/Host/API/Controllers/Hrms/LeaveRequestsController.cs` (added `POST calculate-working-days`)
  - `src/Host/API/Controllers/Hrms/LeaveBalancesController.cs` (added `POST carryover` and `POST settlement`)
  - `src/Host/API/Controllers/Hrms/LeaveReportsController.cs` (created with `GET summary` and `GET upcoming`)
- **Multi-DB Migrations:**
  - `Migrations/PostgreSql/20261027235442_Phase04_Sprint03_ScheduleAware_Leaves_And_AttendanceOverlay.cs`
  - `Migrations/SqlServer/20261027235442_Phase04_Sprint03_ScheduleAware_Leaves_And_AttendanceOverlay.cs`
  - `Migrations/Oracle/20261027235442_Phase04_Sprint03_ScheduleAware_Leaves_And_AttendanceOverlay.cs`
- **Unit & Integration Tests:**
  - `tests/Hrms.Application.Tests/Commands/Phase04Sprint03ScheduleAwareLeaveTests.cs` (6 comprehensive acceptance tests)

#### Frontend (`SCRIPE-Frontend`)
- **Domain Layer:**
  - `src/modules/hrms/hrms/leaves/src/domain/entities/LeaveBalanceMovement.ts` (added `Settlement` type)
  - `src/modules/hrms/hrms/leaves/src/domain/interfaces/ILeaveService.ts` & `ILeaveRepository.ts` (added Sprint 03 methods & DTOs)
- **Data Layer:**
  - `src/modules/hrms/hrms/leaves/src/data/models/LeaveReportModels.ts` (defined calculation, carryover, settlement, and report models)
  - `src/modules/hrms/hrms/leaves/src/data/models/index.ts` (exported models)
  - `src/modules/hrms/hrms/leaves/src/data/services/leave.endpoints.ts` (added Sprint 03 endpoints)
  - `src/modules/hrms/hrms/leaves/src/data/services/LeaveService.ts` & `LeaveRepository.ts` (implemented HTTP and repository calls)
- **Presentation Layer:**
  - `src/modules/hrms/hrms/leaves/src/presentation/components/CarryoverModal.tsx` (annual carryover modal)
  - `src/modules/hrms/hrms/leaves/src/presentation/components/LeaveSettlementModal.tsx` (non-monetary exit settlement modal)
  - `src/modules/hrms/hrms/leaves/src/presentation/components/SubmitLeaveRequestModal.tsx` (integrated dynamic schedule calculation & breakdown widget)
  - `src/modules/hrms/hrms/leaves/src/presentation/viewmodels/useLeaveManagementViewModel.ts` (added reports tab, queries, mutations, modal states)
  - `src/modules/hrms/hrms/leaves/src/presentation/views/LeaveManagementView.tsx` (added 5th tab "Reports & Analytics", metric cards, upcoming leaves table, and audit register)
  - `src/modules/hrms/hrms/leaves/locales/leaves.en.ts` & `locales/leaves.ar.ts` (100% bilingual parity)
  - `src/modules/hrms/hrms/leaves/src/presentation/HrmsLeavesPresentation.test.ts` (5 comprehensive Sprint 03 tests)

---

### 3. Acceptance Verification & Test Evidence

#### 3.1 Backend Test Verification
Ran test suite `dotnet test tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj`:
- **Result:** **354 Passed, 0 Failed, 4 Skipped (Total: 358).**
- **Sprint 03 Test Suite:** `Phase04Sprint03ScheduleAwareLeaveTests`:
  1. `CalculateWorkingDays_WhenScheduleAssigned_ExcludesRestDaysAndHolidays` — Passed.
  2. `CalculateWorkingDays_WhenNoSchedule_FlagsReviewAndDefaultsToCalendarDays` — Passed.
  3. `ApproveLeaveRequest_WhenConfirmedAbsenceExists_ReturnsConflictFailure` — Passed.
  4. `ApproveLeaveRequest_OverlaysAttendanceRecordAsOnLeave` — Passed.
  5. `ExecuteCarryover_CapsAtMaxAndExpiresExcessDays` — Passed.
  6. `RecordSettlement_DebitsRemainingBalanceAndLogsSettlementMovement` — Passed.

#### 3.2 Frontend Test & Type Verification
- **TypeScript Typecheck:** `pnpm --dir SCRIPE-Frontend exec tsc --noEmit` exited with code 0 (zero errors).
- **Vitest Unit Tests:** `pnpm --dir SCRIPE-Frontend test src/modules/hrms --run`:
  - `HrmsLeavesPresentation.test.ts`: 19 tests passed.
  - Overall HRMS frontend suite: 5 test files passed, 56 tests passed.

#### 3.3 Multi-Database Migration Verification
- Applied migration: `20261027235442_Phase04_Sprint03_ScheduleAware_Leaves_And_AttendanceOverlay`
- Status: `Total: 12 (12 applied, 0 pending)`.

---

### 4. Invariant & Governance Compliance

1. **Non-Monetary Invariant:**
   - Settlement records only non-monetary leave entitlement debits in HRMS.
   - Zero cash calculations, payroll adjustments, or indemnity formulas were introduced.
2. **Clean Architecture & Boundary Rules:**
   - Separation across Domain, Application, and Infrastructure strictly preserved.
   - Zero direct references from Identity or Payroll to HRMS leaves.
3. **SCRIPE Nexus Design System:**
   - 100% adherence to Nexus design tokens (`bg-nx-ground`, `bg-nx-surface`, `border-nx-line`, `text-nx-ink`).
   - Signal Lime accessibility: `text-nx-on-fill` applied on all primary buttons.
   - Zero resting box shadows and zero raw Tailwind color hexes.
