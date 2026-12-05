# SCRIPE HRMS Phase 06 — Execution Notes & Authoritative Source Map
## Egyptian Payroll Preflight Reconciliation

**Date:** 2026-10-28  
**Workspace:** `D:\Projects\Scripe\SCRIPE`  
**Active Branch:** `HRMS` (HEAD: `2d8136d6`)  
**Baseline State:** Phases 01–05 Accepted (379 backend passed, 76 frontend passed, 14 DB migrations applied)

---

### 1. Authoritative Source of Truth & Consumption Map

| Meaning | Existing authoritative owner | Payroll will consume how | Gaps / explicit review |
|---|---|---|---|
| **Employee and employment eligibility** | HRMS `StaffMember` (`Status`, `HireDate`, `TerminationDate`, `PrimaryDepartmentId`, `BranchId`) | Direct query of employed staff within period calendar dates (including mid-period joiners and leavers). | Flag employees with ambiguous hire/termination dates or inactive statuses without termination date as `RequiresReview`. |
| **Agreed signed terms** | HRMS `EmploymentContract` (`ContractNumber`, `ContractType`, `StartDate`, `EndDate`, `Salary`, `Currency`, `Status`) | Immutable reference for contract validation. Links to `CompensationRecord.ContractId`. | Signed contract salary vs effective rate: `CompensationRecord` is the authoritative payable rate; any mismatch with signed contract triggers informational review. |
| **Effective payable base rate** | HRMS `CompensationRecord` (`WageBasis`, `BaseRate`, `Currency`, `EffectiveFrom`, `EffectiveTo`) | Exactly one active rate per calculation segment. Mid-period rate adjustments split into pro-rated sub-period segments. | Missing rate, unsupported non-EGP currency, or multiple overlapping open records triggers `RequiresReview`. |
| **Recurring and one-off remuneration** | HRMS `CompensationComponent` (`Category`, `Frequency`, `Amount`, `EffectiveFrom`, `EffectiveTo`, `Status`) | Approved, active `MonthlyRecurring` and period-bounded `OneTime` facts are consumed. | Deductions require verified legal/employer authorization before withholding. Uncategorized items trigger review. |
| **Worked days/hours, overtime** | HRMS `AttendanceRecord`, `StaffScheduleAssignment`, `WorkSchedule` | Approved attendance punches and approved overtime minutes are consumed. | Incomplete punches and unapproved overtime are **never** automatically penalized or converted into monetary deductions. |
| **Approved paid/unpaid leave** | HRMS `LeaveRequest`, `LeaveType` (`IsPaid`, `RequiresAttachment`) | Approved chargeable leave days from `LeaveRequest` are honored as paid days. Unpaid leaves reduce payable days. | Pending or unreviewed leaves flag employee as `RequiresReview` for draft run. |
| **Bank details** | HRMS `StaffPersonalRecord` (`BankAccountNumber`, `BankName`, `Iban`) | Displayed only in restricted, privileged payslip/disbursement context. | Completely masked and hidden from standard payroll viewer API projections. |
| **Finance settlement / payment** | Finance (logical contract only) | Audited external payment reference (`OperatorPaymentReference`, `PaymentReportedAt`, `PaymentStatus`). | **Zero** direct Finance DB writes; zero simulated bank transfers. Labeled `Unverified` until explicit external verification. |

---

### 2. Architectural Categorization: REUSE / EXTEND / NEW MINIMAL / DEFER

- **REUSE:**
  - `StaffMember`, `EmploymentContract`, `CompensationRecord`, `CompensationComponent`.
  - `AttendanceRecord`, `StaffScheduleAssignment`, `WorkSchedule`, `LeaveRequest`, `LeaveType`.
  - Clean Architecture, AstraFlow CQRS, Result Pattern (`Result<T>`), AuditableEntity, Tenant isolation (`hrms` schema).
  - Nexus Token System (`bg-nx-surface`, `border-nx-line`, `text-nx-ink`, `@core/ui/*`).
  - Core permissions provider (`HrmsPermissionProvider`).
- **EXTEND:**
  - `HrmsDbContext`: Add `DbSet` for `PayrollPeriod`, `PayrollRun`, `PayrollEmployeeResult`, `PayrollLineItem`.
  - `HrmsPermissionProvider`: Add `payroll.view`, `payroll.calculate`, `payroll.view-sensitive`, and `payroll.approve`.
  - Frontend HRMS DI container (`di.ts`) and route hierarchy (`/hrms/payroll`).
- **NEW MINIMAL:**
  - Domain entities: `PayrollPeriod`, `PayrollRun`, `PayrollEmployeeResult`, `PayrollLineItem`.
  - CQRS Commands & Queries: `CreatePayrollPeriodCommand`, `GenerateDraftPayrollRunCommand`, `RecalculateDraftPayrollRunCommand`, `GetPayrollRunsQuery`, `GetPayrollRunByIdQuery`, `GetEmployeePayrollBreakdownQuery`.
  - Gross earnings calculation service: segmented pro-ration for Monthly, Daily, and Hourly wage bases with non-double-counting of one-off components.
  - Frontend submodule: `src/modules/hrms/hrms/payroll/` with MVVM data flow and Nexus components.
- **DEFER:**
  - Automated Egyptian Tax Authority (ETA) electronic portal XML/JSON integration.
  - Social Insurance (NOSI) direct government filing APIs.
  - Direct banking automated file generator (ACH/WPS/ISO20022).
  - Direct ledger posting writes to Finance module DbContext.

---

### 3. Baseline Verification Affirmation

- Confirmed: Git branch `HRMS` at HEAD `2d8136d6`.
- Confirmed: Working tree preserved without unauthorized commits, resets, or stash drops.
- Confirmed: 14 applied HRMS migrations in PostgreSQL database, 0 pending.
- Confirmed: 379 backend tests and 76 frontend tests passing in accepted baseline.

