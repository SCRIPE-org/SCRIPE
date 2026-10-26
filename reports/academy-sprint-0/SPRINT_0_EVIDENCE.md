# SCRIPE Academy — Sprint 0 Evidence Package

**Date:** 2026-10-24  
**Author:** Antigravity (SCRIPE Autonomous Engineering)  
**Status:** Sprint 0 Verified Complete  

---

## 1. Git Baseline and Repository Lineage

All operations were executed exclusively on the designated `Academy` branches, created strictly from their respective `development` base SHAs (never `main` and never `Venue`). Submodule integrity and existing local files have been strictly preserved.

| Repository | Branch | Active HEAD / Baseline Base SHA | Published Commit SHA | Remote Upstream | Working Tree Status |
|---|---|---|---|---|---|
| `SCRIPE-org/SCRIPE` (Root Superproject) | `Academy` | `31173b55d7732edfceffc248eb7e7fabf7782d9c` | Published / Tracking | `origin/Academy` | Clean (Submodules aligned) |
| `SCRIPE-org/SCRIPE-Backend` | `Academy` | `5fc9c96124f728d8693b974efbbf97cf04b9541a` | `22fd96eeb471f1c4ade5638fffb1b0dd4188adf1` | `origin/Academy` | Clean (Pushed) |
| `SCRIPE-org/SCRIPE-Frontend` | `Academy` | `265a17560700b7f527f47bcb8ac534c94a1bacf4` | `dc15d052ea81fa5bd6ed3a6f628d12e3aab2adbb` | `origin/Academy` | Clean (Pushed) |

### Git Verification Evidence
- `git merge-base HEAD origin/development` in root: `31173b55d7732edfceffc248eb7e7fabf7782d9c` (Exit code 0).
- `git merge-base HEAD origin/development` in Backend: `5fc9c96124f728d8693b974efbbf97cf04b9541a` (Exit code 0).
- `git merge-base HEAD origin/development` in Frontend: `265a17560700b7f527f47bcb8ac534c94a1bacf4` (Exit code 0).
- Submodule status:
  - `22fd96eeb471f1c4ade5638fffb1b0dd4188adf1 SCRIPE-Backend (heads/Academy)`
  - `dc15d052ea81fa5bd6ed3a6f628d12e3aab2adbb SCRIPE-Frontend (heads/Academy)`
  - Non-destructive preservation confirmed.

---

## 2. Backend Verification Record

### 2.1 Compilation & Build
- **Target:** `src/Host/API/API.csproj` (Modular Monolith Host)
- **Command:** `dotnet build src/Host/API/API.csproj`
- **Result:** **Exit Code 0 — Build Succeeded.** (41 Pre-existing Warnings in upstream `Core.Infrastructure` & `Identity.Infrastructure` EF1002 raw SQL, 0 Errors).
- **Included Academy Projects (All compile with 0 Warnings and 0 Errors):**
  - `src/Modules/Academy/Academy.Domain/Academy.Domain.csproj` (0 Warnings, 0 Errors)
  - `src/Modules/Academy/Academy.Application/Academy.Application.csproj` (0 Warnings, 0 Errors)
  - `src/Modules/Academy/Academy.Infrastructure/Academy.Infrastructure.csproj` (0 Warnings, 0 Errors)
  - All host integrations (`ModuleRegistration.cs`, `BackgroundJobsConfiguration.cs`, `SCRIPE-Backend.slnx`)
- **Package Alignment Remediation:**
  - Resolved EF Core package version conflict in `Academy.Infrastructure.csproj` by aligning `Microsoft.EntityFrameworkCore.SqlServer` and `Microsoft.EntityFrameworkCore.Design` both to `10.0.12`, completely eliminating the MSB3277 warning.
  - Aligned test packages in `Academy.Application.Tests.csproj` (`AwesomeAssertions 9.*`, `NSubstitute 6.0.0`, `AstraFlow.Testing 1.12.0`).
- **Domain Policies Implemented:**
  - `YouthSafeguardingPolicy` implemented in `Academy.Application.Policies` with field classifications (`NationalId`, `MedicalNotes`, `GuardianPhone`, `GuardianName`), server-side FLS sanitization, and null-defensive safeguards.
  - `MultiBranchScopeEvaluator` implemented in `Academy.Application.Security` enforcing single HRMS home branch, explicit branch grants, empty-GUID boundary rejection, and cross-tenant fail-closed boundary.

### 2.2 Automated Test Execution
- **Target:** `tests/Academy.Application.Tests/Academy.Application.Tests.csproj`
- **Command:** `dotnet test tests/Academy.Application.Tests/Academy.Application.Tests.csproj`
- **Result:** **Exit Code 0 — 31 Passed, 0 Failed, 0 Skipped.** (0 Warnings, Duration: 929 ms)
- **Test Suites Verified (31 Tests):**
  - `AcademyOverviewTests`:
    - `Handle_WithValidTenant_ReturnsSuccessfulOverview` (PASS)
    - `Handle_WithoutTenant_ReturnsUnauthorizedFailure` (PASS)
    - `Query_HasRequiredFeature_AcademyEnabled` (PASS)
  - `AcademyPermissionProviderTests`:
    - `ModuleName_IsAcademy` (PASS)
    - `GetPermissions_ReturnsNonEmptyList` (PASS)
    - `GetPermissions_AllDeclareRequiredModuleAndFeature` (PASS)
    - `GetPermissions_ContainsCoreOperationalResources` (PASS)
    - `GetPermissions_NoDuplicateKeys` (PASS)
  - `AcademyMenuProviderTests`:
    - `Workspace_HasAcademyKeyAndFeatureFlag` (PASS)
    - `GetMenuItems_ContainsOperationalGroupsAndChildren` (PASS)
  - `AcademySecurityMatrixTests`:
    - `Persona_Coach_HasOnlyAssignedDeliveryPermissions_DeniedIntakeAndFinance` (PASS)
    - `Persona_HeadCoach_HasTrialReviewAndAssessment_DeniedPayerFinance` (PASS)
    - `Persona_AcademyAdmin_HasIntakeAndEnrollment_DeniedPlatformAdministration` (PASS)
    - `Persona_FinanceOperator_HasLedgerAndBilling_DeniedPrivateCoachingAndTrials` (PASS)
    - `Persona_AcademyDirector_HasFullOperationalAuthority_DeniedPlatformAdministration` (PASS)
    - `Persona_SpecialistStaff_HasAssessmentsAndSessions_DeniedIntakeAndPrograms` (PASS)
    - `Persona_TenantAdmin_HasCompleteAcademyDelegation_DeniedCrossTenantAccess` (PASS)
    - `Persona_TenantOwner_HasRootTenantAuthority_DeniedCrossTenantAccess` (PASS)
    - `PBAC_EnforcesPermissionsNotHardcodedRoleNames` (PASS)
    - `MultiBranchScopeEvaluator_AllowsOnlyHomeOrGrantedBranches` (PASS)
    - `MultiBranchScopeEvaluator_CrossTenantAccess_StrictlyRejectedFailClosed` (PASS)
    - `MultiBranchScopeEvaluator_SystemProtectedAdmin_BypassesBranchRestrictions` (PASS)
    - `MultiBranchScopeEvaluator_CoachAccessingUnassignedGroup_IsRejectedFailClosed` (PASS)
    - `MultiBranchScopeEvaluator_CoachAccessingUnassignedAthlete_IsRejectedFailClosed` (PASS)
    - `MultiBranchScopeEvaluator_CrossTenantIDOR_StrictlyRejected` (PASS)
    - `MultiBranchScopeEvaluator_EmptyGuidIdentifiers_StrictlyFailClosed` (PASS)
    - `YouthSafeguardingPolicy_SanitizesSensitiveFieldsForCoachUser` (PASS)
    - `YouthSafeguardingPolicy_SafeguardingOfficerOrAdmin_RetainsFullAuthorizedProfile` (PASS)
    - `YouthSafeguardingPolicy_SystemProtectedAdmin_ReceivesUnredactedData` (PASS)
    - `YouthSafeguardingPolicy_ExplicitRestrictedFields_StripsSpecifiedFields` (PASS)
    - `YouthSafeguardingPolicy_NullRestrictedFieldsOrNullUserDict_DoesNotThrow` (PASS)

- **Target:** `tests/API.UnitTests/API.UnitTests.csproj` (Academy Overview Controller)
- **Command:** `dotnet test tests/API.UnitTests/API.UnitTests.csproj --filter "FullyQualifiedName~Academy"`
- **Result:** **Exit Code 0 — 4 Passed, 0 Failed, 0 Skipped.** (Duration: 603 ms)

- **Target:** `tests/API.IntegrationTests/API.IntegrationTests.csproj` (Runtime Architecture Module Filtering)
- **Command:** `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj --filter "FullyQualifiedName~ModuleControllerFeatureProvider_FiltersControllersByServerRole"`
- **Result:** **Exit Code 0 — 10 Passed, 0 Failed, 0 Skipped.** (Duration: 556 ms)
- **Note on Architecture Test Limitation:** `API.IntegrationTests.Runtime.RuntimeArchitectureTests.ApiControllers_AllHaveBelongsToModule` failed on pre-existing upstream Venue controller `API.Controllers.BlackoutsController` (missing `[BelongsToModule]`), while all Academy controllers correctly declare `[BelongsToModule("Academy")]`. Venue was left untouched per zero-unrelated-refactoring rules.

---

## 3. Frontend Verification Record

### 3.1 Architecture & DI Boundary
- **Module Path:** `src/modules/academy/`
- **Root Layer Invariant:** Strictly conforms to AGENTS.md §3.2. Root contains only `di.ts`, `index.ts`, `permission-constants.ts`, and sub-modules (`academy-overview/`). No root-level `src/` or `locales/`.
- **Data Flow Pattern:** `View (AcademyOverviewView) → ViewModel (useAcademyOverviewViewModel) → Repository (AcademyOverviewRepository) → Service (AcademyOverviewService) → IApiService (ACADEMY client) → HTTP`. Direct HTTP calls or Axios in views/viewmodels are 100% prevented.
- **Route Connector:** `src/app/(modules)/(workspace-academy)/academy/page.tsx` thin Next.js connector with `ModuleErrorBoundary`.
- **UI Invariants & Accessibility:**
  - Workflows are dynamically filtered through `usePermissions().has` to enforce client-side UI parity with server-side PBAC without role-name logic.
  - Workflow cards are wrapped with interactive `<Link href={wf.href}>` primitives with visible focus rings (`focus-visible:ring-nx-accent-fill`).
  - `AcademyOverviewService` correctly maps both HTTP 401 Unauthorized and HTTP 403 Forbidden to the `"unauthorized"` UI stage, supporting both `err.status` and `err.response.status`.
  - Aligned `NEXT_PUBLIC_ACADEMY_API_URL` to `http://localhost:5021/api` in `.env.example` matching `docker-compose.yml` port 5021.

### 3.2 Automated Test Execution
- **Target:** `src/modules/academy`
- **Command:** `pnpm exec vitest run src/modules/academy`
- **Result:** **Exit Code 0 — 4 Test Files Passed, 12 Tests Passed.** (Duration: 1.41s)
- **Typecheck:** `pnpm exec tsc --noEmit` -> **Exit Code 0** (clean).
- **Test Suites Verified:**
  - `permission-constants.test.ts`:
    - `defines all canonical academy permissions matching backend catalog` (PASS)
    - `contains no duplicate values` (PASS)
  - `AcademyOverviewService.test.ts`:
    - `fetches overview from correct endpoint and returns empty stage when counts are zero` (PASS)
    - `handles 403 forbidden error by returning unauthorized stage` (PASS)
    - `handles 401 unauthorized error by returning unauthorized stage` (PASS)
    - `handles axios-style response.status error by returning unauthorized stage` (PASS)
  - `useAcademyOverviewViewModel.test.ts`:
    - `initializes in loading stage and transitions to resolved state from repository` (PASS)
  - `AcademyOverviewView.test.tsx`:
    - `renders unauthorized state when user lacks academy-overview.view permission` (PASS)
    - `renders loading spinner while overview is loading` (PASS)
    - `renders ready state with KPI cards and clickable workflow links` (PASS)
    - `filters workflows based on user PBAC permissions` (PASS)
    - `renders error state with retry button when error occurs` (PASS)

---

## 4. Database Provider & Migration Feasibility Assessment

Persistence status per supported database provider:

| Provider | Status | Rationale & Evidence |
|---|---|---|
| **SQL Server** | **READY / NOT APPLICABLE FOR S0** | `SqlServerAcademyDbContextFactory` implemented in `AcademyDbContextFactory.cs`. Dedicated schema `"academy"` configured in `AcademyDbContext.cs`. Zero entity tables created in S0 per prompt directive ("do not build entities in Sprint 0"); migrations will land in Sprint 1 for `Program`/`ProgramOffering`. |
| **PostgreSQL** | **READY / NOT APPLICABLE FOR S0** | `PostgreSqlAcademyDbContextFactory` implemented with Npgsql assembly binding. Idempotent schema creation configured. |
| **Oracle 19c+** | **READY / NOT APPLICABLE FOR S0** | `OracleAcademyDbContextFactory` implemented with `OracleSQLCompatibility.DatabaseVersion19`. |
