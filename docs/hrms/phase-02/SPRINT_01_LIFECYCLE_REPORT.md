# SCRIPE HRMS — Phase 02 Sprint 01 Execution Report
## Employee Lifecycle & History

**Date:** 2026-10-27  
**Module:** `HRMS` (`SCRIPE-Backend/src/Modules/Hrms`, `SCRIPE-Frontend/src/modules/hrms/hrms`)  
**Status:** **ACCEPTED & READY FOR SPRINT 02**  

---

## 1. Executive Summary

Sprint 01 of HRMS Phase 02 has been implemented and verified end-to-end, building directly on the accepted Phase 01 baseline without regression or overengineering.

Key outcomes delivered:
1. **Employment Lifecycle Statuses:** Persisted support for `Pending Start` (`StartDate > Today`), `Active`, and `Ended` (with explicit `EndDate`, `TerminationReason`, and `TerminationNotes`).
2. **Probation Tracking:** Probation date tracking (`ProbationStartDate`, `ProbationEndDate`), evaluation outcomes (`Passed`, `Extended`, `Failed`), notes, and controlled HR evaluation operations without automatic employment termination.
3. **Controlled HR Lifecycle Operations:** Dedicated CQRS commands and API endpoints for:
   - **Branch & Department Transfer:** Validated against existing `IBranchReader` and `IDepartmentReader` to enforce branch-department containment.
   - **Job / Grade Promotion & Reclassification:** Validated against `IJobGradeRepository` to track lateral moves vs. promotions.
   - **Direct Manager Reassignment:** Validated with depth-bounded acyclic hierarchy traversal (`CheckManagerCycleAsync`) to prevent circular reporting relationships.
   - **Probation Evaluation:** Controlled probation completion or extension with validation on mandatory extension end dates.
   - **Controlled Termination:** Explicit HR termination capturing effective end date, structured reason, and notes without premature automated terminations.
4. **Purpose-Built Audit Timeline:** Implemented `EmploymentLifecycleChange` entity with composite indexes and dedicated query endpoint (`GET /api/v1/StaffMembers/{id}/history`) providing human-readable previous/new values, effective dates, reasons, and operator attribution.
5. **Nexus-Compliant UI:** Upgraded `EmployeeProfileView` with dynamic tenure metrics, probation status banners, 5 controlled action dialogs, and a chronological history timeline supporting both English and Arabic (RTL) layouts with 100% `@core/ui` primitives.

---

## 2. Changes Implemented

### 2.1 Backend (Domain, Application, Infrastructure, API)

| Layer | File | Description |
|---|---|---|
| **Domain** | `StaffMember.cs` | Added `EndDate`, `TerminationReason`, `TerminationNotes`, `ProbationStartDate`, `ProbationEndDate`, `ProbationOutcome`, `ProbationNotes`. Updated `Status` logic (`PendingStart`, `Active`, `Ended`). |
| **Domain** | `EmploymentLifecycleChange.cs` | New immutable domain entity inheriting `AuditableEntity<Guid>, ITenantAwareEntity` for tracking lifecycle actions with previous/new values. |
| **Domain** | `IEmploymentLifecycleChangeRepository.cs` | Repository contract for lifecycle change history. |
| **Domain** | `IStaffMemberRepository.cs` | Added `CheckManagerCycleAsync(tenantId, employeeId, proposedManagerId)` for acyclic hierarchy enforcement. |
| **Infrastructure** | `StaffMemberRepository.cs` | Implemented cycle detection loop up to hierarchy root with defensive depth bound. |
| **Infrastructure** | `EmploymentLifecycleChangeRepository.cs` | Implemented query and write operations for lifecycle changes. |
| **Infrastructure** | `StaffMemberConfiguration.cs` | EF Core mapping for new termination and probation fields. |
| **Infrastructure** | `EmploymentLifecycleChangeConfiguration.cs` | EF Core mapping with composite indexes on `(TenantId, StaffMemberId, EffectiveDate)` and `(TenantId, StaffMemberId, CreatedAt)`. |
| **Infrastructure** | `HrmsDbContext.cs` | Added `DbSet<EmploymentLifecycleChange> EmploymentLifecycleChanges`. |
| **Infrastructure** | `DependencyInjection.cs` | Registered `IEmploymentLifecycleChangeRepository, EmploymentLifecycleChangeRepository`. |
| **Infrastructure** | `Migrations/*` | Generated multi-provider migrations for SqlServer, Oracle, and PostgreSql: `Phase02_Sprint01_Lifecycle_And_History`. |
| **Application** | `TransferEmployeeCommand.cs` + Handler | Branch/department transfer with cross-branch department integrity verification via `IBranchReader`/`IDepartmentReader`. |
| **Application** | `ChangeEmployeeJobCommand.cs` + Handler | Job/grade reclassification with promotion detection via `IJobGradeRepository`. |
| **Application** | `ChangeEmployeeManagerCommand.cs` + Handler | Manager change with self-assignment and acyclic graph validation. |
| **Application** | `EvaluateProbationCommand.cs` + Handler | Probation evaluation with mandatory extension end date validation. |
| **Application** | `TerminateEmploymentCommand.cs` + Handler | HR-controlled termination setting `EndDate` and status. |
| **Application** | `GetStaffMemberHistoryQuery.cs` + Handler | Chronological lifecycle history retrieval. |
| **Application** | `EmploymentLifecycleDTOs.cs` | Request and response contracts for all 5 lifecycle operations and history items. |
| **Application** | `StaffMemberMappingRule.cs` | AstraFlow mapping for lifecycle fields. |
| **Application** | `EmploymentLifecycleChangeMappingRule.cs` | AstraFlow mapping for history items. |
| **API** | `StaffMembersController.cs` | Added 6 endpoints: `transfer`, `change-job`, `change-manager`, `evaluate-probation`, `terminate`, and `history`. |

### 2.2 Frontend (UI, State, Locales)

| Layer | File | Description |
|---|---|---|
| **Domain** | `StaffMember.ts` | Added getters for `endDate`, `terminationReason`, `probationStartDate`, `probationEndDate`, `probationOutcome`, `probationNotes`, and updated status computation. |
| **Data** | `StaffMemberModel.ts` | Added lifecycle response and DTO fields. |
| **Data** | `StaffMemberMapper.ts` | Added mapping for lifecycle properties. |
| **Data** | `EmploymentLifecycleModel.ts` | Contract definitions for transfer, job change, manager change, probation, termination requests and history responses. |
| **Data** | `EmploymentLifecycleChange.ts` | Domain entity for history timeline items. |
| **Data** | `IStaffMemberService.ts` & `StaffMemberService.ts` | Added API methods for all 5 lifecycle endpoints + history. |
| **Data** | `IStaffMemberRepository.ts` & `StaffMemberRepository.ts` | Added repository methods calling service and mapping to domain models. |
| **Presentation** | `useEmployeeProfileViewModel.ts` | Added history query, 5 dialog state handlers, form data state, and mutation handlers with TanStack query invalidation. |
| **Presentation** | `EmployeeProfileView.tsx` | Enhanced status badges (`PendingStart`, `Ended`); upgraded `Employment` tab with Tenure & Probation panels and 5 action buttons; updated `History` tab with dynamic lifecycle timeline; added 5 Nexus-compliant action dialogs. |
| **Locales** | `staff-member.en.ts` & `staff-member.ar.ts` | Added bilingual translations for all lifecycle actions, fields, statuses, probation outcomes, and confirmation dialogs. |

---

## 3. Verification & Acceptance Evidence

### 3.1 Automated Tests (Backend)
- **Suite:** `tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj`
- **Command:** `dotnet test tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj`
- **Result:** **PASSED**
  - Total Tests: 274
  - Passed: **270**
  - Failed: **0**
  - Skipped: 4 (pre-existing integration stubs)
  - Execution Time: ~1.8s
- **New Unit Tests Added (`Phase02Sprint01LifecycleCommandTests.cs`):**
  1. `TransferEmployee_WithValidBranchAndDepartment_ShouldSucceedAndRecordHistory`
  2. `TransferEmployee_WithDepartmentInDifferentBranch_ShouldFail`
  3. `ChangeEmployeeJob_WithPromotion_ShouldSucceedAndRecordPromotion`
  4. `ChangeEmployeeManager_ToSelf_ShouldFail`
  5. `ChangeEmployeeManager_WithCyclicReporting_ShouldFail`
  6. `EvaluateProbation_WithPassedOutcome_ShouldSucceed`
  7. `EvaluateProbation_WithExtendedOutcomeMissingEndDate_ShouldFail`
  8. `TerminateEmployment_WithValidReason_ShouldSetStatusToEndedAndRecordHistory`

### 3.2 Backend Solution Build
- **Command:** `dotnet build SCRIPE-Backend.slnx`
- **Result:** **PASSED (0 Errors, 99 pre-existing Warnings)**

### 3.3 Database Migrations & Status (PostgreSQL)
- **Target Database:** `localhost:5432/SCRIPE_SHARED` (PostgreSQL)
- **Command:** `scripe db status -m Hrms`
- **Result:**
  - `20261026040510_Phase01_Initial_Hrms_Schema` (Applied)
  - `20261026084534_Phase01_Refined_Staff_Indexes` (Applied)
  - `20261027101834_Phase01_Targeted_Closure_EmployeeCode_Constraints` (Applied)
  - `20261027133946_Phase02_Sprint01_Lifecycle_And_History` (Applied)
  - **Pending Migrations:** **0**

### 3.4 Frontend Compilation & Typecheck
- **Command:** `pnpm --dir SCRIPE-Frontend build`
- **Result:** **PASSED (0 Errors)**
  - Next.js 16.4.2 Turbopack compilation succeeded in 59.8s.
  - 153/153 static and dynamic routes compiled successfully.

---

## 4. Architectural Invariants & P01 Baseline Check

1. **Phase 01 Preservation:**
   - `StaffMember.Id` remains the authoritative logical GUID.
   - `EmployeeCode` generation and unique index per tenant preserved.
   - `IStaffReader` contract and 7 legacy HRMS resources remain untouched and backward compatible.
2. **Cross-Module Boundaries:**
   - Branch and department validation uses `IBranchReader` and `IDepartmentReader` from `Scripe.Core.Application.Contracts`.
   - Zero physical foreign keys or direct context references to foreign module schemas.
3. **Nexus Token System & Theme Compliance:**
   - All new dialogs, buttons, timeline badges, and cards use semantic tokens (`--nx-ground`, `--nx-surface`, `--nx-raised`, `--nx-ink`, `--nx-line`, `text-nx-on-fill`, `bg-nx-accent-fill`).
   - Flat-matte cards without resting drop shadows or pseudo-gradient borders.
   - High-contrast law enforced on Signal Lime pills and buttons.
4. **Git Discipline:**
   - Zero unauthorized commits or branch operations performed.

---

## 5. Next Steps

Sprint 01 acceptance criteria have been fully verified. Proceeding directly to **Sprint 02: Employment Contracts**.
