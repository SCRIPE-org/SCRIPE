# SCRIPE HRMS Phase 05 — Execution Notes & Bounded Preflight Analysis
## Canonical Baselines, Data Ownership Reconciliation & Decision Matrix

**Date:** 2026-10-28  
**Milestone:** SCRIPE HRMS Phase 05 (Compensation Records & HR Overview / Operational Reports)  
**Git Branch / Commit:** `HRMS` (`2d8136d6040de93bf318785ee71734bbf530b384`)  
**Status:** Preflight Complete — Sprint 01 Implementation Ready  

---

### 1. Bounded Preflight Inspection Findings

1. **Contractual Terms vs. Effective Remuneration:**
   - `EmploymentContract` (Phase 02) owns formal contractual agreement terms, including `BaseSalary` (decimal?), `Currency` (string?, default "EGP"), and working hours per week.
   - It represents a point-in-time signed agreement. Historical contracts must remain immutable snapshots; editing compensation must never silently overwrite signed contract terms.
   - Confidentiality is already enforced in `GetEmploymentContractsByStaffMemberQueryHandler`: callers without `employment-contracts.view-salary` have `BaseSalary` server-side stripped to `null`.
2. **Lifecycle Records & History:**
   - `EmploymentLifecycleChange` tracks dated organizational events (Hire, Transfer, Promotion, GradeChange, etc.) with `PreviousSummary` and `NewSummary`.
   - Salary changes should not compete with or duplicate lifecycle events; an effective rate change records an audit trail in `CompensationRecord` history and can optionally link to or generate a lifecycle audit reference.
3. **Leave Settlements & Attendance Invariants:**
   - Phase 04 leave settlements record non-monetary exit entitlement debits (`LeaveBalanceMovementType.Settlement = 7`).
   - The Phase 05 dashboard and reports will strictly treat this as an identified non-monetary entitlement fact, never as paid/disbursed cash.
4. **App Routing & Navigation:**
   - `/hrms` route currently redirects to `/hrms/staff-members` or `/hrms/employees`.
   - In Sprint 03, `/hrms` will host the permissioned HR Overview Dashboard while preserving existing deep links.

---

### 2. Capability Decision Table (REUSE / EXTEND / NEW MINIMAL / DEFER)

| Capability / Entity | Decision | Rationale & Architectural Treatment |
|---|---|---|
| **Contractual Pay Snapshot** (`EmploymentContract`) | **REUSE** | Historical signed contract terms remain untouched. Read-only reference for initial compensation baseline when no separate rate has been recorded. |
| **Effective Base Rate & History** (`CompensationRecord`) | **NEW MINIMAL** | Dedicated entity in `Hrms.Domain` inheriting `AuditableEntity<Guid>`, tracking `StaffMemberId`, `WageBasis` (Monthly, Daily, Hourly), `BaseRate`, `Currency`, `EffectiveFrom`, `EffectiveTo`, `SourceContractId`, and `ChangeReason`. Single authoritative effective rate per date. |
| **Confidentiality & Permission Gates** | **EXTEND** | Introduce `compensation.view` and `compensation.manage` permissions in `HrmsPermissionProvider` and `HRMS_PERMISSIONS`. Server-side strip sensitive rates on all unprivileged projections. |
| **Recurring Allowances & One-Off Facts** | **DEFER to S02** | Fixed allowances, bonuses, external commissions, and deduction proposals belong to Sprint 02. |
| **HR Overview Dashboard & Operational Reports** | **DEFER to S03** | Workforce metrics, attention pulse, attendance/leave snapshots, and wage distribution belong to Sprint 03. |
| **Payroll / Net Pay / Taxes / Social Insurance** | **DEFER (Out of Scope)** | Strictly forbidden in Phase 05; reserved for Phase 06 Egyptian Payroll. |

