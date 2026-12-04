# SCRIPE HRMS Phase 04 — Sprint 02 Execution Report
## Leave Requests, Decisions & Employee Profile Integration

**Sprint Date:** 2026-10-28  
**Target Milestone:** HRMS Phase 04 (Leave Management OS)  
**Branch / Worktree:** `HRMS` (HEAD: `2d8136d6`)  
**Sprint Status:** **`ACCEPTED`** (All Gates Passed)

---

### 1. Scope & Delivered Architecture

Sprint 02 delivers the complete lifecycle of leave requests and manager approvals in SCRIPE HRMS:
1. **Leave Request State Machine:**
   - Formal status machine: `Pending` → `Approved` | `Rejected` | `Cancelled`.
   - Invariant enforcement: Only `Pending` requests may be approved or rejected.
   - Cancellation lifecycle: Both `Pending` requests and already `Approved` requests can be cancelled; cancellation of approved requests atomically rolls back deducted leave balance days.
2. **Business Rules & Validations:**
   - Date range validation: `StartDate <= EndDate`.
   - Overlap prevention: Ensures no conflicting pending or approved leave requests exist for the same employee in the overlapping date window.
   - Mandatory attachment enforcement: Automatically enforced on submission when `LeaveType.RequiresAttachment` is enabled (e.g. medical certificates for sick leave).
3. **Atomic Balance Charging & Movement Recording:**
   - When a leave request with `DeductsFromAnnualBalance = true` is approved:
     - The corresponding calendar year `LeaveBalance` is verified for sufficient remaining days.
     - `LeaveBalance.DebitUsedDays(totalDays)` is executed atomically.
     - An immutable `LeaveBalanceMovement` with type `LeaveDebit` and negative movement days is written to the ledger in the same database transaction.
   - When an approved leave request is cancelled:
     - `LeaveBalance.RevertUsedDays(totalDays)` restores the available days.
     - An immutable `LeaveBalanceMovement` with type `LeaveReversal` and positive movement days is written to the ledger.
4. **Nexus UI & Submodule Expansion:**
   - Added a 4th dedicated tab to Leave Management: **"Leave Requests"** with status filters (`All`, `Pending`, `Approved`, `Rejected`, `Cancelled`), tabular summary, and inline decision triggers.
   - Modal dialogs: `SubmitLeaveRequestModal` (with attachment metadata validation and statutory days calculation) and `LeaveDecisionModal` (for structured approval/rejection notes).
   - Employee Profile integration: Embedded a **"Leaves & Time Off"** tab inside `EmployeeProfileView.tsx` and `useEmployeeProfileViewModel.ts`, allowing direct visualization of employee balances, usage history, and instant leave request submission.
   - 100% Arabic/English translation parity with native UTF-8 strings.

---

### 2. Affected Files & Artifacts

#### Backend (`SCRIPE-Backend`)
- **Domain Layer:**
  - `src/Modules/Hrms/Hrms.Domain/Enums/LeaveRequestStatus.cs`
  - `src/Modules/Hrms/Hrms.Domain/Entities/LeaveRequest.cs`
  - `src/Modules/Hrms/Hrms.Domain/Interfaces/ILeaveRequestRepository.cs`
- **Application Layer:**
  - `src/Modules/Hrms/Hrms.Application/DTOs/LeaveRequestDtos.cs`
  - `src/Modules/Hrms/Hrms.Application/Mapping/LeaveRequestMappingRule.cs`
  - `src/Modules/Hrms/Hrms.Application/Commands/LeaveRequestCommands.cs` (`SubmitLeaveRequestCommand`, `ApproveLeaveRequestCommand`, `RejectLeaveRequestCommand`, `CancelLeaveRequestCommand`)
  - `src/Modules/Hrms/Hrms.Application/Queries/LeaveRequestQueries.cs` (`GetLeaveRequestsQuery`, `GetLeaveRequestByIdQuery`)
- **Infrastructure & Host Layer:**
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Configurations/LeaveRequestConfiguration.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/LeaveRequestRepository.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/HrmsDbContext.cs` (`DbSet<LeaveRequest> LeaveRequests`)
  - `src/Modules/Hrms/Hrms.Infrastructure/DependencyInjection.cs` (`ILeaveRequestRepository` registration)
  - `src/Host/API/Controllers/Hrms/LeaveRequestsController.cs` (CRUD, Approve, Reject, Cancel endpoints)
- **Multi-DB Migrations:**
  - `Migrations/PostgreSql/20261027232032_Phase04_Sprint02_LeaveRequests_And_Decisions.cs`
  - `Migrations/SqlServer/20261027231940_Phase04_Sprint02_LeaveRequests_And_Decisions.cs`
  - `Migrations/Oracle/20261027232007_Phase04_Sprint02_LeaveRequests_And_Decisions.cs`
- **Unit & Integration Tests:**
  - `tests/Hrms.Application.Tests/Commands/Phase04Sprint02LeaveRequestTests.cs` (8 comprehensive acceptance tests)

#### Frontend (`SCRIPE-Frontend`)
- **Sub-module:** `src/modules/hrms/hrms/leaves/`
  - `src/domain/entities/LeaveRequest.ts`
  - `src/data/models/LeaveRequestModel.ts`
  - `src/data/services/leave.endpoints.ts`
  - `src/data/services/ILeaveService.ts` & `LeaveService.ts`
  - `src/domain/interfaces/ILeaveRepository.ts` & `LeaveRepository.ts`
  - `src/presentation/components/SubmitLeaveRequestModal.tsx`
  - `src/presentation/components/LeaveDecisionModal.tsx`
  - `src/presentation/viewmodels/useLeaveManagementViewModel.ts`
  - `src/presentation/views/LeaveManagementView.tsx`
  - `locales/leaves.en.ts` & `locales/leaves.ar.ts`
  - `src/presentation/HrmsLeavesPresentation.test.ts` (14 presentation tests)
- **Sub-module Integration:** `src/modules/hrms/hrms/staff-member/`
  - `src/presentation/viewmodels/useEmployeeProfileViewModel.ts` (integrated leave balance, request history, and request submission)
  - `src/presentation/views/EmployeeProfileView.tsx` (added "Leaves & Time Off" tab, metric cards, requests table, and submission modal)

---

### 3. Acceptance Verification & Test Evidence

#### 3.1 Backend Test Verification
Ran test suite `dotnet test tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj`:
- **Result:** **347 Passed, 0 Failed, 4 Skipped.**
- **Sprint 02 Test Suite:** `Phase04Sprint02LeaveRequestTests`:
  1. `Submit_WithEndDateBeforeStartDate_ReturnsFailure` — Passed.
  2. `Submit_WhenAttachmentRequiredButMissing_ReturnsFailure` — Passed.
  3. `Submit_WhenOverlappingLeaveExists_ReturnsFailure` — Passed.
  4. `Submit_WhenValid_CreatesPendingRequest` — Passed.
  5. `Approve_WhenValidAnnualLeave_DebitsBalanceAndRecordsMovement` — Passed.
  6. `Approve_WhenInsufficientBalance_ReturnsFailure` — Passed.
  7. `Approve_WhenNotPending_ReturnsFailure` — Passed.
  8. `Cancel_WhenApproved_RevertsUsedBalanceAndRecordsReversalMovement` — Passed.

#### 3.2 Multi-Database Migration Verification
- PostgreSQL Migration `20261027232032_Phase04_Sprint02_LeaveRequests_And_Decisions` applied via `scripe db update -m Hrms`.
- Migration status `scripe db status -m Hrms`: `Total: 11 (11 applied, 0 pending)`.

#### 3.3 Frontend Verification
- TypeScript Check: `pnpm --dir SCRIPE-Frontend exec tsc --noEmit` — 0 errors.
- Vitest Presentation Tests: `pnpm --dir SCRIPE-Frontend test src/modules/hrms --run` — **51 Passed, 0 Failed.**
- Nexus Token Compliance: Strictly verified flat-matte card surfaces, zero box shadows, hairline borders, and ink on lime (`text-nx-on-fill`).

---

### 4. Sprint Status Sign-off

Sprint 02 acceptance criteria are 100% satisfied with zero regressions. Ready to proceed to **Phase 04 Sprint 03: Schedule-Aware Leave Calculations, Attendance Integration & Reports**.
