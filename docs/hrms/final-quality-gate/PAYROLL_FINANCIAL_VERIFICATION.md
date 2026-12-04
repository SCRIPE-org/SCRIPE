# SCRIPE HRMS — Payroll Financial Integrity & Lifecycle Verification

- **Branch:** `HRMS`
- **Database Verified:** PostgreSQL 18 (`SCRIPE_UAT`, `localhost:5432`)
- **Providers Not Executed Locally (`NOT_VERIFIED`):** SQL Server, Oracle

---

## 1. Financial Calculation & Lifecycle Defects Identified and Fixed

1. **Mid-Period Compensation Rate Revisions (`GrossEarningsCalculator.cs`):**
   - Previously, multiple non-overlapping compensation rate records within the same payroll period (e.g., days `1–15` at rate A and days `16–30` at rate B) falsely triggered `"Multiple compensation records overlap this period"`.
   - Fixed to clip each non-overlapping segment to `[periodStart, periodEnd]`, prorate each segment accurately, sum base earnings, and match Daily/Hourly punches by punch date — while still flagging genuine overlapping date ranges for review.

2. **One-Time Component Cross-Period Leakage (`EgyptianStatutoryCalculator.cs`):**
   - Added `IsComponentActiveInPeriod(...)` so prior-month `OneTime` allowances, bonuses, or deductions with `EffectiveTo == null` do not bleed into subsequent payroll periods' `activeInsurableComponents`, `nonTaxableEarnings`, or `approvedDeductions`.

3. **Mid-Period Expiration Repository Query Bug:**
   - Updated `ICompensationRecordRepository` / `CompensationRecordRepository.cs` (`GetRatesForPeriodAsync`), `ICompensationComponentRepository` / `CompensationComponentRepository.cs` (`GetForPeriodAsync`), `GenerateDraftPayrollRunCommand`, and `RecalculateDraftPayrollRunCommand` from `EffectiveTo >= period.EndDate` to proper interval overlap (`EffectiveFrom <= periodEnd && (!EffectiveTo.HasValue || EffectiveTo.Value >= periodStart)`). Previously, rate segments ending mid-period were silently omitted from DB queries.

4. **Draft Payroll Recalculation Persistence Bug on Real PostgreSQL (`PayrollRunRepository.cs`, `RecalculateDraftPayrollRunCommand.cs`):**
   - **Root Cause Found in Live PostgreSQL E2E:** Calling `run.EmployeeResults.Clear()` without hard-deleting prior `PayrollEmployeeResult`/`PayrollLineItem` rows triggered EF Core circular dependency errors against unique index `(tenant_id, payroll_run_id, staff_member_id)`, and `BaseDbContext` converts `RemoveRange` into soft-delete (`IsDeleted = true`) while `GetEmployeeResultsByRunIdAsync` has no soft-delete filter. Furthermore, calling `DbSet.Update(run)` on tracked runs with `Guid.NewGuid()` IDs caused EF Core to emit `UPDATE` for new `PayrollEmployeeResult` rows before `INSERT`ing child `PayrollLineItem` rows (`Npgsql 23503`).
   - **Fix Applied:** Compute recalculated results first; hard-delete prior `PayrollLineItem` and `PayrollEmployeeResult` rows for `runId` via `ExecuteDeleteAsync` inside `RemoveEmployeeResultsAsync`; detach stale tracked entries from `ChangeTracker`; and explicitly mark newly constructed results and line items (`CreatedAt == default`) as `EntityState.Added` inside `UpdateRunAsync`.
   - Also preserved immutability guard rejecting recalculation of `Finalized` payroll runs (`409 RunFinalized`).

---

## 2. Live Financial & Lifecycle Scenarios Verified

### 2.1 Independent Unit Test Suite (`IndependentPayrollClosureTests.cs`)
Covered within `Hrms.Application.Tests` (**`541 passed, 0 failed, 4 skipped`**):
- Monthly prorated & mid-period revision segments.
- Daily and Hourly wage bases with attendance punches & approved overtime (`1.5x` hourly).
- Recurring allowances, one-time bonus/deduction period isolation, unconfirmed attendance flags, recalculation idempotency, finalization immutability, and payment reference persistence.

### 2.2 Live PostgreSQL API E2E (`Closure Gate 3A` in `e2e/hrms-3closure-gates.spec.ts`)
Passed live (**`1.4s`**) against `:5035` and `SCRIPE_UAT`:
1. Created employee with split monthly compensation segments in November 2026 -> verified computed `BaseEarnings = 18,750.00` EGP and total `GrossEarnings = 21,750.00` EGP match hand-calculated expectation to the piaster.
2. Verified prior-month `OneTime` components remained isolated and did not affect the period.
3. Reconciled summary `grossEarnings`, `netPayable`, and employee payslip (`authorizedDeductions = 500`).
4. Verified `ahly.pitch_mgr@scripe-dev.local` payslip access refused with **`403 Forbidden`**.
5. Executed `POST /api/v1/payroll-runs/{runId}/recalculate` -> **`200 OK`** with identical `totalNetPayable` (idempotent persistence confirmed on real PostgreSQL).
6. Finalized run (`POST /finalize` -> `200 OK`), confirmed post-finalization `/recalculate` is rejected (`409`), recorded bank reference `CLOSURE-BANK-2026-11` (`BankTransfer`), and verified UI display on `/hrms/payroll`.

---

## 3. Statutory Scope Boundaries
- Egyptian NOSI Law 148/2019 contribution caps and ETA cumulative tax methodology are verified against SCRIPE's documented rule specification in [EGYPT_PAYROLL_STATUTORY_RULES_2026.md](file:///d:/Projects/Scripe/SCRIPE/docs/hrms/phase-06/EGYPT_PAYROLL_STATUTORY_RULES_2026.md).
- Production legal/tax compliance for future statutory decrees, bracket updates, or company-specific exemptions remains an operational configuration responsibility.
