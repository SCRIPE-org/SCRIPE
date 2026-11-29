# SCRIPE HRMS Phase 04 — Sprint 01 Execution Report
## Leave Types, Holidays & Annual Leave Balances

**Sprint Date:** 2026-10-28  
**Target Milestone:** HRMS Phase 04 (Leave Management OS)  
**Branch / Worktree:** `HRMS` (HEAD: `2d8136d6`)  
**Sprint Status:** **`ACCEPTED`** (All Gates Passed)

---

### 1. Scope & Delivered Architecture

Sprint 01 establishes the foundational catalog and ledger for Leave Management in SCRIPE HRMS:
1. **Authoritative Leave Types Catalog:**
   - Pre-seeded and customizable leave types: Annual, Casual, Sick, Maternity, Unpaid, Study, Special.
   - Statutory charging flag: Casual leave automatically deducts from the annual leave balance; Sick, Maternity, and Unpaid leave maintain separate statutory tracks.
   - Guardrails: Maximum consecutive days limit and maximum annual days limit per category.
2. **Authoritative Public Holidays Calendar:**
   - National public holidays calendar scoped by tenant and optional branch.
   - Date uniqueness enforcement per calendar year and branch scope.
3. **Annual Leave Balances & Movement Ledger:**
   - Strict per-employee, per-year balance tracking (`LeaveBalance`).
   - Immutable, append-only movement ledger (`LeaveBalanceMovement`) tracking all adjustments, statutory accruals, opening balances, debits, and carryovers.
   - Idempotency protection on manual adjustments via `IdempotencyKey` preventing duplicate balance updates.
4. **Egypt-First Statutory Entitlement Calculator:**
   - Implementation of Egypt Labour Law 14/2025, Article 124 rules.
   - Automatic evaluation of continuous service, age 50 threshold, verified disability (45 days), and hazardous/remote work locations (+7 days).
   - Strict company policy override floor protection: company policy can grant higher leave, but is legally barred from undercutting the statutory floor.
5. **Nexus UI & Bilingual Frontend:**
   - Dedicated `leaves` sub-module with 3 tabs: Annual Balances, Leave Types, Public Holidays.
   - Interactive dialogs: `AdjustBalanceModal`, `OpeningBalanceModal`, `CalculateEntitlementModal` (with real-time statutory preview), `LeaveTypeModal`, and `PublicHolidayModal`.
   - Strict Nexus Token System adherence: hairline borders (`border-nx-line`), zero resting box shadows, WCAG AAA ink-on-lime contrast (`text-nx-on-fill`), and 100% EN/AR key parity.

---

### 2. Affected Files & Artifacts

#### Backend (`SCRIPE-Backend`)
- **Domain Layer:**
  - `src/Modules/Hrms/Hrms.Domain/Enums/LeaveCategory.cs`
  - `src/Modules/Hrms/Hrms.Domain/Enums/LeaveBalanceMovementType.cs`
  - `src/Modules/Hrms/Hrms.Domain/Entities/LeaveType.cs`
  - `src/Modules/Hrms/Hrms.Domain/Entities/PublicHoliday.cs`
  - `src/Modules/Hrms/Hrms.Domain/Entities/LeaveBalance.cs`
  - `src/Modules/Hrms/Hrms.Domain/Entities/LeaveBalanceMovement.cs`
  - `src/Modules/Hrms/Hrms.Domain/Interfaces/ILeaveTypeRepository.cs`
  - `src/Modules/Hrms/Hrms.Domain/Interfaces/IPublicHolidayRepository.cs`
  - `src/Modules/Hrms/Hrms.Domain/Interfaces/ILeaveBalanceRepository.cs`
  - `src/Modules/Hrms/Hrms.Domain/Interfaces/ILeaveBalanceMovementRepository.cs`
  - `src/Modules/Hrms/Hrms.Domain/Interfaces/IStaffMemberRepository.cs` (added `GetByIdsAsync`)
- **Application Layer:**
  - `src/Modules/Hrms/Hrms.Application/Services/IEgyptAnnualLeaveCalculator.cs`
  - `src/Modules/Hrms/Hrms.Application/Services/EgyptAnnualLeaveCalculator.cs`
  - `src/Modules/Hrms/Hrms.Application/DTOs/LeaveTypeDtos.cs`
  - `src/Modules/Hrms/Hrms.Application/DTOs/PublicHolidayDtos.cs`
  - `src/Modules/Hrms/Hrms.Application/DTOs/LeaveBalanceDtos.cs`
  - `src/Modules/Hrms/Hrms.Application/Mapping/LeaveTypeMappingRule.cs`
  - `src/Modules/Hrms/Hrms.Application/Mapping/PublicHolidayMappingRule.cs`
  - `src/Modules/Hrms/Hrms.Application/Mapping/LeaveBalanceMappingRule.cs`
  - `src/Modules/Hrms/Hrms.Application/Commands/LeaveTypeCommands.cs`
  - `src/Modules/Hrms/Hrms.Application/Commands/PublicHolidayCommands.cs`
  - `src/Modules/Hrms/Hrms.Application/Commands/LeaveBalanceCommands.cs`
  - `src/Modules/Hrms/Hrms.Application/Queries/LeaveTypeQueries.cs`
  - `src/Modules/Hrms/Hrms.Application/Queries/PublicHolidayQueries.cs`
  - `src/Modules/Hrms/Hrms.Application/Queries/LeaveBalanceQueries.cs`
  - `src/Modules/Hrms/Hrms.Application/DependencyInjection.cs`
- **Infrastructure & Host Layer:**
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Configurations/LeaveTypeConfiguration.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Configurations/PublicHolidayConfiguration.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Configurations/LeaveBalanceConfiguration.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Configurations/LeaveBalanceMovementConfiguration.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/LeaveTypeRepository.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/PublicHolidayRepository.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/LeaveBalanceRepository.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/LeaveBalanceMovementRepository.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/Repositories/StaffMemberRepository.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Persistence/HrmsDbContext.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/DependencyInjection.cs`
  - `src/Modules/Hrms/Hrms.Infrastructure/Security/HrmsPermissionProvider.cs`
  - `src/Host/API/Controllers/Hrms/LeaveTypesController.cs`
  - `src/Host/API/Controllers/Hrms/PublicHolidaysController.cs`
  - `src/Host/API/Controllers/Hrms/LeaveBalancesController.cs`
- **Migrations:**
  - `Migrations/PostgreSql/20261027224723_Phase04_Sprint01_LeaveTypes_Holidays_And_Balances.cs`
  - `Migrations/SqlServer/20261027224645_Phase04_Sprint01_LeaveTypes_Holidays_And_Balances.cs`
  - `Migrations/Oracle/20261027224705_Phase04_Sprint01_LeaveTypes_Holidays_And_Balances.cs`
- **Backend Tests:**
  - `tests/Hrms.Application.Tests/Commands/Phase04Sprint01EgyptAnnualLeaveCalculatorTests.cs`
  - `tests/Hrms.Application.Tests/Commands/Phase04Sprint01LeaveBalanceCommandTests.cs`

#### Frontend (`SCRIPE-Frontend`)
- **Sub-module:** `src/modules/hrms/hrms/leaves/`
  - `locales/leaves.en.ts`, `locales/leaves.ar.ts`, `locales/index.ts`
  - `src/domain/entities/LeaveType.ts`, `PublicHoliday.ts`, `LeaveBalance.ts`, `LeaveBalanceMovement.ts`
  - `src/domain/interfaces/ILeaveTypeRepository.ts`, `ILeaveService.ts`, `ILeaveRepository.ts`
  - `src/data/models/LeaveTypeModel.ts`, `PublicHolidayModel.ts`, `LeaveBalanceModel.ts`, `AnnualLeaveCalculationPreviewModel.ts`, `index.ts`
  - `src/data/services/leave.endpoints.ts`, `LeaveService.ts`
  - `src/data/repositories/LeaveRepository.ts`
  - `src/presentation/viewmodels/useLeaveManagementViewModel.ts`
  - `src/presentation/components/AdjustBalanceModal.tsx`, `OpeningBalanceModal.tsx`, `CalculateEntitlementModal.tsx`, `LeaveTypeModal.tsx`, `PublicHolidayModal.tsx`
  - `src/presentation/views/LeaveManagementView.tsx`
  - `src/presentation/HrmsLeavesPresentation.test.ts`
  - `index.ts`
- **Wiring & Integration:**
  - `src/modules/hrms/hrms/permission-constants.ts` (added leave permissions)
  - `src/modules/hrms/hrms/di.ts` (registered `leaveService` and `leaveRepository`)
  - `src/core/locales/module-registry.ts` (registered `hrmsLeavesEn` and `hrmsLeavesAr`)
  - `src/app/(modules)/(workspace-hrms)/hrms/leaves/page.tsx` (Next.js route)

---

### 3. Verification Gates & Execution Evidence

| Gate | Category | Command / Check | Outcome / Evidence |
|---|---|---|---|
| **V-01** | Backend Build | `dotnet build SCRIPE-Backend/src/Host/API/API.csproj` | **PASS** (0 warnings, 0 errors, net10.0) |
| **V-02** | Multi-DB Migrations | `scripe db add-migration Phase04_Sprint01_... -m Hrms` | **PASS** (SqlServer, Oracle, PostgreSql generated cleanly) |
| **V-03** | PostgreSQL DB Update | `scripe db update -m Hrms` | **PASS** (`Applying migration '20261027224723_...' Done`) |
| **V-04** | DB Status Inspection | `scripe db status -m Hrms` | **PASS** (Total: 10 applied, 0 pending) |
| **V-05** | Backend Unit Tests | `dotnet test tests/Hrms.Application.Tests/...` | **PASS** (339 passed, 0 failed, 4 skipped) |
| **V-06** | Frontend Unit Tests | `pnpm --dir SCRIPE-Frontend test src/modules/hrms --run` | **PASS** (48 passed across 5 test suites, 0 failed) |
| **V-07** | Frontend Typecheck | `pnpm --dir SCRIPE-Frontend exec tsc --noEmit` | **PASS** (0 errors, clean) |
| **V-08** | Egypt Labour Law Art. 124 | `Phase04Sprint01EgyptAnnualLeaveCalculatorTests` | **PASS** (10/10 statutory entitlement scenarios passed) |
| **V-09** | Balance Idempotency | `Phase04Sprint01LeaveBalanceCommandTests` | **PASS** (Duplicate key returns existing movement without double credit) |
| **V-10** | Locale Parity | `HrmsLeavesPresentation.test.ts` | **PASS** (100% key parity across EN and AR, native UTF-8) |

---

### 4. Legal Compliance & Calculation Matrix

| Employee Condition | Continuous Service | Age | Statutory Entitlement | Primary Citation | Applied Rule Identifier |
|---|---|---|---|---|---|
| New hire | < 6 months | Any | **0 days** (Review flag) | Egypt Labour Law 14/2025 Art. 124 para. 1 | `Law14_2025_Art124_UnderSixMonths0` |
| First year hire | 6 to 12 months | Any | **15 days** | Egypt Labour Law 14/2025 Art. 124 para. 1 | `Law14_2025_Art124_SixMonthsToYear15` |
| Standard employee | 1 to 10 years | < 50 | **21 days** | Egypt Labour Law 14/2025 Art. 124 para. 1 | `Law14_2025_Art124_Standard21` |
| Senior service | 10+ years credited | Any | **30 days** | Egypt Labour Law 14/2025 Art. 124 para. 2 | `Law14_2025_Art124_TenYearsService30` |
| Senior age | Any | $\ge 50$ | **30 days** | Egypt Labour Law 14/2025 Art. 124 para. 2 | `Law14_2025_Art124_AgeFifty30` |
| Verified disability | Any | Any | **45 days** | Egypt Labour Law 14/2025 Art. 124 para. 3 | `Law14_2025_Art124_Disability45` |
| Arduous/Remote | Any | Any | **Statutory + 7 days** | Egypt Labour Law 14/2025 Art. 124 para. 4 | `..._HazardousPlus7` |
| Company policy override | Lower than statutory floor | Any | **Preserved statutory floor** | Public order invariant | `... (Company override was below statutory floor)` |
| Company policy override | Higher than statutory floor | Any | **Higher policy days applied** | Contractual enhancement | `CompanyPolicyOverride: X days (Statutory: Y)` |

---

### 5. Git & Working Tree Governance
- **Current Branch:** `HRMS`
- **HEAD Commit:** `2d8136d6`
- **Git Operations:** ZERO unauthorized commits, pushes, merges, PRs, or branch resets were performed. All changes remain clean in the working tree.

---

### 6. Acceptance Verdict & Automatic Advancement
Sprint 01 acceptance criteria have been fully verified with 100% test pass rates and clean compilations.  
**Verdict: `ACCEPTED`**.  
Proceeding automatically to **Phase 04 Sprint 02: Leave Requests & Approvals**.
