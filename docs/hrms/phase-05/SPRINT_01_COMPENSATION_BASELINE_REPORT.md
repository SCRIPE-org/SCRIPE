# SCRIPE HRMS Phase 05 — Sprint 01 Execution Report
## Compensation Baseline & Salary History

- **Phase:** 05 (Compensation Baseline, Salary History, Allowances, Deductions, and Operational Dashboards)
- **Sprint:** 01 (Compensation Baseline & Salary History)
- **Status:** COMPLETED & ACCEPTED
- **Timestamp:** 2026-10-28T11:15:00Z
- **Baseline Integrity:** Phases 01, 02, 03, and 04 preserved with zero regressions.

---

### 1. Executive Summary

Sprint 01 establishes the authoritative, effective-dated employee compensation baseline and salary history ledger within the SCRIPE HRMS module. 

In strict adherence to the Phase 05 scope boundary, this sprint **does not implement payroll, statutory deductions, social insurance, or net pay calculations**. Instead, it introduces an immutable remuneration baseline model that reconciles existing signed `EmploymentContract` snapshots with ongoing operational rate adjustments while enforcing confidentiality rules and preventing date interval overlaps.

---

### 2. Architecture Decisions & Invariants Enforced

| Rule / Invariant | Implementation Mechanism | Verification Result |
|---|---|---|
| **No Competing Parallel Salaries** | When no operational `CompensationRecord` exists, `GetStaffCompensationQuery` synthesizes a baseline from the active signed `EmploymentContract` with source provenance `EmploymentContractBaseline`. | Verified via unit tests (`GetStaffCompensation_WhenNoRecordButContractExists_ShouldSynthesizeBaseline`) |
| **Contract Immutability** | `EmploymentContract.BaseSalary` remains an unmutated historical snapshot representing the legal agreement at signing. | Verified: contracts are read-only referenced via `SourceContractId`. |
| **Temporal Overlap Prevention** | `ICompensationRecordRepository.HasOverlappingRateAsync` enforces that an employee cannot have overlapping active remuneration records. | Verified: `RegisterCompensationRate_WithOverlappingDate_ShouldFailConflict` returns 409 Conflict. |
| **Server-Side Confidentiality** | `BaseRate` is stripped server-side (`BaseRate = null`) if the caller lacks `compensation.view` or `employment-contracts.view-salary`. Base rate fields carry `[AuditRedacted]`. | Verified: `GetStaffCompensation_WhenCallerLacksPermission_ShouldRedactBaseRate` tests redaction. |
| **Multi-Wage Basis (No Imaginary Conversions)** | Explicit `WageBasis` (`Monthly = 1`, `Daily = 2`, `Hourly = 3`) with default currency `EGP`. | Enforced across Domain, Application, and Frontend. |

---

### 3. Deliverables

#### Backend (Clean Architecture & AstraFlow CQRS)
- **Domain Entities & Enums:**
  - `WageBasis.cs`: Enum with values `Monthly = 1`, `Daily = 2`, `Hourly = 3`.
  - `CompensationRecord.cs`: Entity inheriting `AuditableEntity<Guid>`, `ITenantAwareEntity`, with `[AuditRedacted]` base rate.
  - `ICompensationRecordRepository.cs`: Contract defining temporal range, active date queries, and overlap detection.
- **Infrastructure Persistence:**
  - `CompensationRecordConfiguration.cs`: EF Core mapping with decimal precision `(18, 2)`, indexes on `(TenantId, StaffMemberId, EffectiveFrom)`.
  - `CompensationRecordRepository.cs`: Implementation with date-range overlap detection.
  - `HrmsDbContext.cs`: Registered `DbSet<CompensationRecord> CompensationRecords`.
  - `DependencyInjection.cs`: Registered `ICompensationRecordRepository`.
  - `HrmsPermissionProvider.cs`: Seeded `compensation.view` and `compensation.manage`.
- **Application CQRS:**
  - `CompensationDTOs.cs`: `CompensationRecordResponse`, `StaffCompensationSummaryResponse`, `RegisterCompensationRequest`, `UpdateCompensationRequest`.
  - `CompensationMappingRule.cs`: Auto-registered mapping rule with encrypted IDs.
  - `RegisterCompensationRateCommand.cs`: Command, handler, and FluentValidation validator with overlap checks.
  - `UpdateCompensationRateCommand.cs`: Command, handler, and validator with exclude-self overlap verification.
  - `GetStaffCompensationQuery.cs`: Query with contract fallback synthesis and permission-based redaction.
  - `GetCompensationHistoryQuery.cs`: History query with salary redaction.
- **Host API Controller:**
  - `CompensationController.cs`: Endpoints `/api/v1/compensation/staff/{staffMemberId}`, `/api/v1/compensation/staff/{staffMemberId}/history`, `/api/v1/compensation` (POST), `/api/v1/compensation/{id}` (PUT).
- **Multi-DB Migrations:**
  - Generated: `Phase05_Sprint01_CompensationBaseline` across `SqlServer`, `Oracle`, and `PostgreSql`.
  - Applied: PostgreSql migration applied cleanly (`20261028075545_Phase05_Sprint01_CompensationBaseline`).

#### Frontend (Sub-Module MVVM & Nexus Design System)
- **Domain & Data:**
  - `CompensationModels.ts`: TypeScript interfaces for DTOs and WageBasis.
  - `CompensationRecord.ts`: Domain entities `CompensationRecord` and `StaffCompensationSummary`.
  - `compensation.endpoints.ts`: REST endpoint constants with lowercase kebab-case paths.
  - `CompensationService.ts` & `CompensationRepository.ts`: Service and repository abstractions.
  - `di.ts`: Container wiring for `compensationService` and `compensationRepository`.
  - `permission-constants.ts`: Added `COMPENSATION_VIEW` and `COMPENSATION_MANAGE`.
- **Presentation:**
  - `RegisterCompensationModal.tsx`: Accessible dialog using `@core/ui/*` primitives for recording wage changes.
  - `CompensationTab.tsx`: Profile tab rendering active remuneration baseline, provenance badge, and historical adjustment ledger.
  - `useEmployeeProfileViewModel.ts`: Added `activeTab: "compensation"`, `loadCompensation`, and `registerCompensationRate`.
  - `EmployeeProfileView.tsx`: Integrated tab button and content guarded by `COMPENSATION_VIEW`.
- **Bilingual Localization:**
  - `staff-member.en.ts` & `staff-member.ar.ts`: Full key parity for all compensation labels, tooltips, validation messages, and table headers.

---

### 4. Verification & Quality Gates

| Verification Gate | Command | Result |
|---|---|---|
| **Backend API Build** | `dotnet build SCRIPE-Backend/src/Host/API/API.csproj` | **0 Errors, 8 Warnings (Existing)** |
| **Sprint 01 Unit Tests** | `dotnet test --filter "Phase05Sprint01CompensationTests"` | **Passed: 6, Failed: 0, Skipped: 0** |
| **All HRMS Backend Tests** | `dotnet test SCRIPE-Backend/tests/Hrms.Application.Tests/` | **Passed: 368, Failed: 0, Skipped: 4** |
| **PostgreSQL Migration** | `scripe db status --all` | **Hrms: 13 applied, 0 pending** |
| **Frontend TypeScript** | `cd SCRIPE-Frontend && npx tsc --noEmit` | **0 Errors** |
| **HRMS Frontend Tests** | `cd SCRIPE-Frontend && npx vitest run src/modules/hrms/` | **Passed: 62, Failed: 0** |

---

### 5. Sprint 01 Acceptance Decision

**Verdict: ACCEPTED**
All requirements for Sprint 01 have been satisfied, verified, and regression-tested.
Proceeding automatically to **Sprint 02: Allowances, Bonuses, Commissions & Recorded Deductions**.

