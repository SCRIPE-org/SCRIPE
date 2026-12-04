# SCRIPE HRMS — Phase 02 Sprint 02 Execution Report
## Employment Contracts & Agreements

**Date:** 2026-10-27  
**Module:** `HRMS` (`SCRIPE-Backend/src/Modules/Hrms`, `SCRIPE-Frontend/src/modules/hrms/hrms`)  
**Status:** **ACCEPTED & READY FOR SPRINT 03**  

---

## 1. Executive Summary

Sprint 02 of HRMS Phase 02 has been implemented and verified end-to-end, building directly upon the accepted Phase 01 baseline and Phase 02 Sprint 01 lifecycle capabilities.

Key outcomes delivered:
1. **Employment Contract Domain Aggregate:** Created `EmploymentContract` domain entity inheriting `AuditableEntity<Guid>, ITenantAwareEntity` capturing `ContractType` (FixedTerm, IndefiniteTerm, Probationary, Temporary, Consultancy, Internship), `Status` (Draft, Active, Renewed, Terminated, Expired), unique sequential `ContractNumber` (`CNT-{YYYY}-{0000}`), tenure periods (`StartDate`, `EndDate`, `SignedDate`), working conditions (`WorkingHoursPerWeek`, `NoticePeriodDays`, `LegalEmployerName`), compensation terms (`BaseSalary`, `Currency`), and renewal audit references (`PreviousContractId`, `AmendmentReason`).
2. **Renewal, Amendment & Termination Workflows:**
   - **Renewal & Amendment Command:** Replaces the current active contract with an explicit new contract, marks the previous contract as `Renewed`, links `PreviousContractId`, enforces mandatory amendment rationale, and records lifecycle provenance.
   - **Contract Termination Command:** Explicitly terminates active contract terms without physical soft-delete purges, enforcing auditable termination dates and reasons.
   - **Draft Updates:** Allows safe modification of terms while the contract remains in `Draft` status, preventing unrecorded mutations once active.
3. **Field-Level Security (FLS) & Masking:** Handlers for `GetEmploymentContractsByStaffMemberQuery` and `GetEmploymentContractByIdQuery` inspect the caller's permissions via `ICurrentUser.HasPermission("employment-contracts.view-salary")`. When the caller lacks this permission, `BaseSalary` is automatically masked to `null` in API responses, ensuring confidential compensation data is protected across generic reads.
4. **Multi-Provider Database Migrations & Status:**
   - Generated idempotent migrations for **PostgreSQL**, **SQL Server**, and **Oracle**: `20261027144140_Phase02_Sprint02_Employment_Contracts`.
   - Applied migration to active PostgreSQL database via `scripe db update -m Hrms`.
   - Introspected status with `scripe db status -m Hrms`: **5 applied, 0 pending**.
5. **Nexus-Compliant Contracts UI & Tab:**
   - Extended `EmployeeProfileView` with a dedicated **Contracts** tab (`activeTab === "contracts"`).
   - Active Contract Hero Card displaying contract number badge, contract type pill, status badge, expiry alerts (warning within 30 days, destructive on expired), tenure grid, working hours, notice period, unmasked/restricted compensation indicator, and document attachment links.
   - Full contractual chain and amendment history list showing all historical agreements with amendment reasons.
   - Three Nexus-compliant dialogs (`Create Contract`, `Renew / Amend Contract`, `Terminate Contract`) built with 100% `@core/ui` primitives and semantic tokens.
6. **Bilingual Locale Parity:** Updated `staff-member.en.ts` and `staff-member.ar.ts` with complete translations for all contract terms, types, statuses, dialog fields, and actions.
7. **Quality Gates Passed:**
   - Backend build: **0 errors, 0 warnings**.
   - Backend test suite: **276 passed, 0 failed, 4 skipped**.
   - Frontend build (Turbopack): **Exit code 0** (all 153 routes compiled).
   - Frontend tests: **10 passed, 0 failed** in `src/modules/hrms`.
   - Endpoint casing contract: **2 passed, 0 violations**.

---

## 2. Changes Implemented

### 2.1 Backend (Domain, Application, Infrastructure, API)

| Layer | File | Description |
|---|---|---|
| **Domain** | `EmploymentContract.cs` | Domain entity inheriting `AuditableEntity<Guid>, ITenantAwareEntity` with contract types, statuses, dates, terms, and renewal linkage. |
| **Domain** | `IEmploymentContractRepository.cs` | Repository contract defining contract retrieval, active contract lookup, expiry filtering, and sequential contract number generation. |
| **Infrastructure** | `EmploymentContractRepository.cs` | Repository implementation with tenant-isolated queries and atomic sequential contract number formatting (`CNT-{YYYY}-{0000}`). |
| **Infrastructure** | `EmploymentContractConfiguration.cs` | EF Core mapping with composite indexes on `(TenantId, StaffMemberId, IsActive)`, `(TenantId, ContractNumber)` unique, and `(TenantId, EndDate)`. |
| **Infrastructure** | `HrmsDbContext.cs` | Added `DbSet<EmploymentContract> EmploymentContracts`. |
| **Infrastructure** | `DependencyInjection.cs` | Registered `IEmploymentContractRepository, EmploymentContractRepository`. |
| **Infrastructure** | `HrmsPermissionProvider.cs` | Added permissions: `employment-contracts.view`, `create`, `update`, `delete`, and `view-salary`. |
| **Infrastructure** | `Migrations/*` | Generated multi-provider migrations for SqlServer, Oracle, and PostgreSql: `20261027144140_Phase02_Sprint02_Employment_Contracts`. |
| **Application** | `EmploymentContractDTOs.cs` | Request and response contracts for contract creation, renewal, termination, and draft updates. |
| **Application** | `EmploymentContractMappingRule.cs` | AstraFlow mapping rule for contract entities to response DTOs. |
| **Application** | `CreateEmploymentContractCommand.cs` + Handler | Command creating a contract with overlap checks against existing active contracts. |
| **Application** | `RenewEmploymentContractCommand.cs` + Handler | Command linking previous contract, setting previous status to `Renewed`, and creating new contract. |
| **Application** | `TerminateEmploymentContractCommand.cs` + Handler | Command marking contract as `Terminated` with effective date and reason. |
| **Application** | `UpdateEmploymentContractDraftCommand.cs` + Handler | Command modifying terms of draft contracts only. |
| **Application** | `GetEmploymentContractsByStaffMemberQuery.cs` + Handler | Query returning all contracts for an employee with salary masking based on permissions. |
| **Application** | `GetEmploymentContractByIdQuery.cs` + Handler | Query returning specific contract with salary masking. |
| **Application** | `GetExpiringContractsQuery.cs` + Handler | Query returning contracts expiring within a configurable threshold. |
| **Application** | `Phase02Sprint02EmploymentContractTests.cs` | 6 unit tests covering creation, renewal, termination, immutable active updates, and salary masking. |
| **API** | `EmploymentContractsController.cs` | REST controller with endpoints: `GET staff/{staffMemberId}`, `GET {id}`, `GET expiring`, `POST`, `POST renew`, `PUT {id}`, `POST {id}/terminate`. |

### 2.2 Frontend (UI, Data Layer, Locales)

| Layer | File | Description |
|---|---|---|
| **Domain** | `EmploymentContract.ts` | Domain entity with getters, contract type, status, and computed properties (`isExpiringSoon`, `isExpired`). |
| **Data** | `EmploymentContractModel.ts` | TypeScript interfaces for request and response DTOs. |
| **Data** | `EmploymentContractMapper.ts` | Data mapper converting API DTOs into domain entities with sensible defaults. |
| **Data** | `employment-contract.endpoints.ts` | Local endpoint definitions using kebab-case (`api/v1/employment-contracts`). |
| **Data** | `IEmploymentContractService.ts` & `EmploymentContractService.ts` | Data service invoking API endpoints via `IApiService`. |
| **Data** | `IEmploymentContractRepository.ts` & `EmploymentContractRepository.ts` | Data repository integrating service and mapper. |
| **DI** | `di.ts` | Registered `employmentContractService` and `employmentContractRepository` in `HrmsContainer`. |
| **Presentation** | `useEmployeeProfileViewModel.ts` | Extended with `contracts` tab state, queries, dialog controls, and mutation handlers for create, renew, and terminate. |
| **Presentation** | `EmployeeProfileView.tsx` | Added Contracts tab button, Active Contract Hero Card, Expiring Soon banner, Contract History table, and 3 Nexus-compliant dialogs. |
| **Locales** | `staff-member.en.ts` & `staff-member.ar.ts` | Added bilingual translation keys for contracts, statuses, types, form fields, and actions. |
| **Tests** | `HrmsPresentation.test.ts` | Added tests for `EmploymentContract` domain invariants, mapper round-trip, and bilingual locale key parity. |

---

## 3. Verification & Acceptance Evidence

### 3.1 Backend Test Execution

```powershell
dotnet test SCRIPE-Backend/tests/Hrms.Application.Tests/Hrms.Application.Tests.csproj
```

**Results:**
- **Failed:** 0
- **Passed:** 276
- **Skipped:** 4 (external PostgreSql container tests)
- **Total:** 280
- **Exit Code:** 0

Unit tests specifically verifying Sprint 02 functionality (`Phase02Sprint02EmploymentContractTests.cs`):
1. `CreateContract_CreatesActiveContract_AndDeactivatesPrevious()` — **PASSED**
2. `RenewContract_LinksPreviousContract_AndMarksItRenewed()` — **PASSED**
3. `TerminateContract_MarksContractTerminated_AndDeactivatesIt()` — **PASSED**
4. `UpdateDraft_OnActiveContract_ReturnsConflictError()` — **PASSED**
5. `GetContracts_WithoutViewSalaryPermission_MasksBaseSalary()` — **PASSED**
6. `GetContracts_WithViewSalaryPermission_ReturnsBaseSalary()` — **PASSED**

### 3.2 Database Migration Verification

```powershell
node SCRIPE-Dev-Tools/scripe.js db status -m Hrms
```

**Output:**
```text
[Hrms] Applied Migrations (5):
  - 20261027101828_Initial_Hrms_PostgreSql
  - 20261027113110_Phase01_StaffMember_Core
  - 20261027120713_Phase01_StaffMember_Refinements
  - 20261027133615_Phase02_Sprint01_Lifecycle_And_History
  - 20261027144140_Phase02_Sprint02_Employment_Contracts
[Hrms] Pending Migrations: None (database is up to date).
```

### 3.3 Frontend Verification

1. **Next.js Production Build (Turbopack):**
   ```powershell
   pnpm --dir SCRIPE-Frontend build
   ```
   - Compiled successfully: **153/153 routes**
   - Routes `/hrms/employees` and `/hrms/employees/[id]` verified
   - Exit code: **0**

2. **Frontend Unit Tests:**
   ```powershell
   pnpm --dir SCRIPE-Frontend test src/modules/hrms --run
   ```
   - **Passed:** 10 / 10 tests
   - Includes entity invariants, mapper round-tripping, and bilingual parity

3. **Endpoint Casing Contract Guard:**
   ```powershell
   pnpm --dir SCRIPE-Frontend test src/core/config/api-endpoints/__tests__/endpoint-casing-contract.test.ts --run
   ```
   - **Passed:** 2 / 2 tests
   - Verified that `/employment-contracts`, `/staff-members`, `/job-definitions`, and `/job-grades` all comply with kebab-case route transformer conventions.

---

## 4. Phase 01 & System Regression Audit

- **Phase 01 Baseline:** `StaffMember.Id`, `EmployeeCode` generation, `IStaffReader`, and all 7 legacy HRMS endpoints remain untouched and fully functioning.
- **Sprint 01 Baseline:** Lifecycle actions (transfer, job change, manager change, probation, termination) and history timeline continue to operate with 100% test coverage.
- **Multi-Tenant Isolation:** All `EmploymentContract` queries filter strictly by `TenantId`. Unique indexes on `ContractNumber` are scoped per tenant (`TenantId, ContractNumber`).
- **Data Protection:** Confidential compensation information (`BaseSalary`) is masked on unauthorized reads.

---

## 5. Sprint 03 Readiness

Sprint 02 acceptance criteria are 100% satisfied. The repository is clean, builds with 0 errors, passes all backend and frontend tests, and is ready for sequential execution of **Sprint 03: Personal Records & Employee Documents**.
