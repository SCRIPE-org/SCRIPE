# SCRIPE Academy — S0–S4 Automated Runtime Regression Gate
**Execution Date**: 2026-11-04  
**Status**: PASSED (All Automated Pre-UAT Quality Gates Green)  
**Milestone**: Sprint 4 Completion & Owner-Led UAT Handoff  

---

## 1. Automated Test Verification Summary

| Test Suite / Area | Scope | Executed Tests | Passed | Failed | Status |
|---|---|:---:|:---:|:---:|:---:|
| **`Academy.Application.Tests`** | S0 Security, S1 Programs/Offerings, S2 Athletes/Safeguarding, S3 Trials/Enrollments/Pricing/Finance, S4 Training Groups & Transfers, Coach License Expiry | 89 | 89 | 0 | **PASS** |
| **`SportsCore.Application.Tests`** | Sports taxonomy, sovereign athlete profiles, coach qualifications & suitability | 14 | 14 | 0 | **PASS** |
| **Frontend Vitest (`src/modules/academy`)** | All submodules (overview, programs, offerings, seasons, locations, athletes, trials, enrollments, groups, permissions) | 41 | 41 | 0 | **PASS** |
| **Frontend TypeScript Typecheck** | `pnpm exec tsc --noEmit` | Clean | Clean | 0 | **PASS** |
| **Backend API Solution Build** | `dotnet build src/Host/API/API.csproj` | Clean | Clean | 0 | **PASS** |
| **Multi-Provider Migrations** | EF Core Migrations for PostgreSQL, SQL Server, Oracle (`Sprint4_TrainingGroups` & `CoachSportProfile`) | 6 | 6 | 0 | **PASS** |
| **Playwright Browser Smoke Tests** | Authenticated tenant session, Command Center overview, squads list, squad detail & `GenericSelect` controls | 5 Steps | 5 | 0 | **PASS** |

---

## 2. Invariant & Security Verification

### 2.1 Multi-Tenant & Branch PBAC Containment
- All queries and commands validate `_currentUser.TenantId`. Cross-tenant requests fail closed with `401 Unauthorized`.
- `MultiBranchScopeEvaluator.CanAccessBranch` validates that callers have explicit authority over the branch associated with an offering or training group.
- Cross-branch access attempts return `403 Forbidden` with informative, audit-logged error codes.

### 2.2 Capacity Concurrency Protection
- `ProgramOffering` and `TrainingGroup` utilize EF Core optimistic concurrency tokens (`RowVersion` mapped to `xmin` in PostgreSQL, `rowversion` in SQL Server, and `RAW(8)` in Oracle).
- When concurrent enrollment or group assignment requests exceed remaining capacity, exactly one request succeeds and all competing requests fail closed with `Error.Conflict("CapacityConflict")`.

### 2.3 Youth Safeguarding & PII Protection
- Field-level redaction protects youth PII. Unprivileged roles (such as unassigned coaches or general staff) cannot access full guardian national IDs, unredacted contact numbers, or medical notes.
- Mandatory two-key principle for trials: evaluating coaches record technical observations only; administrative admissions authority is strictly segregated to `academy-trials.review` holders.

### 2.4 CatalogPricing Authority & Finance Idempotency
- Commercial quotes snapshot authoritative server-side pricing from `ICatalogPricingContract`. Client price tampering or expired quotes fail closed.
- Finance handoff via `IFinanceContract` produces deterministic, idempotent invoice numbers (`INV-HILAL-2026-00001`), preventing duplicate receivables upon retry.

### 2.5 Coach Qualification & License Expiry Enforcement
- Canonical SportsCore coach profile verification validates both tenant ownership and active license expiration date (`LicenseExpiryDate == null || LicenseExpiryDate >= today`).
- Assignment of coaches with expired licenses (such as `UEFA-B-EXPIRED`) fails closed with `InvalidOperationException: Coach sport license has expired`.

---

## 3. Database Provider Parity Gate

| Provider | DbContext | Migration Name | Applied Cleanly | Concurrency Token Type |
|---|---|---|:---:|---|
| **PostgreSQL** | `PostgreSqlAcademyDbContext` | `20261101184342_Sprint4_TrainingGroups` | YES | `xmin` (System Column) |
| **SQL Server** | `SqlServerAcademyDbContext` | `20261101184449_Sprint4_TrainingGroups` | YES | `rowversion` / `TIMESTAMP` |
| **Oracle** | `OracleAcademyDbContext` | `20261101184606_Sprint4_TrainingGroups` | YES | `RAW(8)` |
| **PostgreSQL** | `PostgreSqlSportsCoreDbContext` | `20261104000001_CoachSportProfile` | YES | Standard EF Core Table |
| **SQL Server** | `SqlServerSportsCoreDbContext` | `20261104000001_CoachSportProfile` | YES | Standard EF Core Table |
| **Oracle** | `OracleSportsCoreDbContext` | `20261104000001_CoachSportProfile` | YES | Standard EF Core Table |
