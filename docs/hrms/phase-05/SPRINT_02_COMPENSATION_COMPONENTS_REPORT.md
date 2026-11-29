# SCRIPE HRMS Phase 05 — Sprint 02 Execution Report
## Allowances, Bonuses, Commissions & Recorded Deductions

- **Phase:** 05 (Compensation Baseline, Salary History, Allowances, Deductions, and Operational Dashboards)
- **Sprint:** 02 (Allowances, Bonuses, Commissions & Recorded Deductions)
- **Status:** COMPLETED & ACCEPTED
- **Timestamp:** 2026-10-28T11:45:00Z
- **Baseline Integrity:** Phases 01, 02, 03, 04, and Phase 05 Sprint 01 preserved with zero regressions.

---

### 1. Executive Summary

Sprint 02 implements explicit, auditable remuneration components and administrative deductions in the SCRIPE HRMS module.

In strict compliance with the Phase 05 scope boundaries:
- **This is NOT Payroll:** Does not calculate net pay, automate tax brackets, social insurance formulas, or automatic attendance/absence penalties.
- Remuneration components (`Allowance`, `Bonus`, `Commission`) and administrative `Deduction` items (e.g., salary advance repayment, company asset/equipment damage recovery) represent documented, explicit administrative line items.
- Cancellations are immutable terminal events with required reason, timestamp, and user audit metadata.
- Confidentiality protections apply server-side: component amounts and summary category totals are redacted unless the caller holds `compensation-components.view` or `compensation.view`.

---

### 2. Architecture Invariants Enforced

| Invariant | Implementation Mechanism | Verification Result |
|---|---|---|
| **Explicit Non-Payroll Boundary** | Line items represent verified administrative records. No automatic payroll calculations or automatic absence penalty deductions. | Enforced in domain entities and CQRS handlers. |
| **Terminal Immutable Cancellation** | Once cancelled, a component records `CancellationReason`, `CancelledAt`, and `CancelledByUserId`. Subsequent updates fail with 400 Bad Request (`CannotUpdateCancelled`). | Verified in backend tests (`CancelCompensationComponent_WhenCancelled_ShouldRecordAuditAndPreventUpdate`). |
| **Server-Side Confidentiality** | `Amount` fields carry `[AuditRedacted]` attribute. If caller lacks permission, handler redacts `Amount = null` on all records and returns `null` for category totals. | Verified in backend tests (`GetCompensationComponents_WhenCallerLacksPermission_ShouldRedactAmounts`). |
| **Frequency Separation** | Strict separation between `MonthlyRecurring` (continuous operational impact) and `OneTime` (discrete disbursement or recovery). | Enforced in summary calculations and frontend metric tiles. |
| **Multi-DB Isolation & Schema** | All tables placed in dedicated `hrms` schema (`hrms.compensation_components`). | Applied via multi-DB EF Core migrations across SQL Server, Oracle, and PostgreSQL. |

---

### 3. Deliverables

#### Backend (Clean Architecture & AstraFlow CQRS)
- **Domain Entities & Enums:**
  - `CompensationComponentCategory.cs`: `Allowance = 1`, `Bonus = 2`, `Commission = 3`, `Deduction = 4`.
  - `CompensationComponentFrequency.cs`: `MonthlyRecurring = 1`, `OneTime = 2`.
  - `CompensationComponentStatus.cs`: `Active = 1`, `Inactive = 2`, `Cancelled = 3`.
  - `CompensationComponent.cs`: Domain entity inheriting `AuditableEntity<Guid>`, `ITenantAwareEntity`, with `[AuditRedacted]` on `Amount`.
  - `ICompensationComponentRepository.cs`: Data access contract for active/historical component intervals and category summaries.
- **Infrastructure Persistence:**
  - `CompensationComponentConfiguration.cs`: EF Core configuration with `(18, 2)` decimal precision, indexes on `(TenantId, StaffMemberId, Category)` and `(TenantId, Status)`.
  - `CompensationComponentRepository.cs`: Concrete repository implementation.
  - `HrmsDbContext.cs`: Added `DbSet<CompensationComponent> CompensationComponents`.
  - `DependencyInjection.cs`: Registered `ICompensationComponentRepository`.
  - `HrmsPermissionProvider.cs`: Seeded `compensation-components.view` and `compensation-components.manage`.
- **Application CQRS:**
  - `CompensationComponentDTOs.cs`: Complete request/response contracts for creation, updating, cancellation, and category breakdown summaries.
  - `CompensationComponentMappingRule.cs`: Auto-registered mapping rule with encrypted IDs.
  - `CreateCompensationComponentCommand.cs`: Command with FluentValidation validation.
  - `UpdateCompensationComponentCommand.cs`: Command with terminal cancellation protection.
  - `CancelCompensationComponentCommand.cs`: Command capturing cancellation reason and user audit stamps.
  - `GetStaffCompensationComponentsQuery.cs`: Staff components query with confidential amount redaction.
  - `GetCompensationComponentsSummaryQuery.cs`: Aggregates active monthly recurring allowances, bonuses, commissions, deductions, and net monthly recurring total.
- **Host API Controller:**
  - `CompensationComponentsController.cs`: Exposes REST endpoints at `/api/v1/compensation-components`.
- **Database Migrations:**
  - Migration `20261028082737_Phase05_Sprint02_CompensationComponents` generated for SqlServer, Oracle, and PostgreSql.
  - Applied cleanly to PostgreSQL database (`14 applied, 0 pending`).

#### Frontend (Sub-Module MVVM & Nexus Design System)
- **Domain & Data:**
  - `CompensationComponentModels.ts`: TypeScript DTO contracts and enum types.
  - `CompensationComponent.ts`: Rich entities `CompensationComponent` and `CompensationComponentsSummary`.
  - `compensation-component.endpoints.ts`: REST endpoint constants with lowercase kebab-case paths.
  - `ICompensationComponentService.ts` & `CompensationComponentService.ts`: API service implementation.
  - `ICompensationComponentRepository.ts` & `CompensationComponentRepository.ts`: Repository implementation.
  - `di.ts`: DI container registered `compensationComponentService` and `compensationComponentRepository`.
  - `permission-constants.ts`: Registered `COMPENSATION_COMPONENT_VIEW` and `COMPENSATION_COMPONENT_MANAGE`.
- **Presentation:**
  - `CreateCompensationComponentModal.tsx`: Accessible dialog for adding components with validation and category select.
  - `CompensationTab.tsx`: Profile tab updated with 4 category summary tiles (Active Allowances, Bonuses, Commissions, Recorded Deductions), components ledger table, cancel dialog, and status badges.
  - `useEmployeeProfileViewModel.ts`: Wired `loadCompensationComponents`, `createCompensationComponent`, and `cancelCompensationComponent`.
  - `EmployeeProfileView.tsx`: Integrated components state and callbacks guarded by `COMPENSATION_COMPONENT_MANAGE`.
- **Bilingual Localization:**
  - `staff-member.en.ts` & `staff-member.ar.ts`: Complete key parity (40 keys added in both languages).

---

### 4. Verification & Quality Gates

| Verification Gate | Command | Result |
|---|---|---|
| **Backend API Build** | `dotnet build SCRIPE-Backend/src/Host/API/API.csproj` | **0 Errors, 8 Warnings (Existing)** |
| **Sprint 02 Unit Tests** | `dotnet test --filter "Phase05Sprint02CompensationComponentTests"` | **Passed: 6, Failed: 0, Skipped: 0** |
| **All HRMS Backend Tests** | `dotnet test SCRIPE-Backend/tests/Hrms.Application.Tests/` | **Passed: 374, Failed: 0, Skipped: 4** |
| **PostgreSQL Migration** | `scripe db status --all` | **Hrms: 14 applied, 0 pending** |
| **Frontend TypeScript** | `cd SCRIPE-Frontend && npx tsc --noEmit` | **0 Errors** |
| **Phase 05 Frontend Tests** | `cd SCRIPE-Frontend && npx vitest run src/modules/hrms/hrms/staff-member/src/presentation/Phase05CompensationPresentation.test.ts` | **Passed: 13, Failed: 0** |
| **All HRMS Frontend Tests** | `cd SCRIPE-Frontend && npx vitest run src/modules/hrms/` | **Passed: 69, Failed: 0** |

---

### 5. Sprint 02 Acceptance Decision

**Verdict: ACCEPTED**
All acceptance criteria for Sprint 02 have been verified and confirmed.
Proceeding automatically to **Sprint 03: HR Overview Dashboard & Operational Reports**.

