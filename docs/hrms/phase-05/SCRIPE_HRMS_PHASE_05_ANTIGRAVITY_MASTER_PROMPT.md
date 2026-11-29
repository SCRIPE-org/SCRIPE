# SCRIPE HRMS — Phase 05 Master Execution Prompt
## Compensation Records & HR Overview/Reports | Three Sequential Sprints | Antigravity Implementation Handoff

**Owner:** Antigravity agent operating inside the existing SCRIPE workspace.  
**Status:** IMPLEMENTATION INSTRUCTION — not a proposal to redesign HRMS.  
**Goal:** Extend the **existing** HRMS implementation accepted through Phase 04 with practical compensation administration and a scoped HR dashboard/reports. Ship real backend + frontend + safe provider-aware persistence + focused tests in three sequential sprints. Avoid unnecessary architecture, entities, pages, rules engines, and premature Payroll.

**Sprint plan:**
1. **Sprint 01 — Compensation Baseline & Effective-Dated Salary History.**
2. **Sprint 02 — Allowances, Bonuses, Commissions & Recorded Deductions.**
3. **Sprint 03 — HR Overview Dashboard & Operational Reports.**

**Strict boundary:** **Phase 05 is NOT Payroll.** Do not calculate a payslip, net salary, statutory income tax, social insurance, statutory deduction, wage payment, bank transfer, commission formula, or any automated deduction based on attendance/leave. Phase 06 owns Egyptian Payroll. Do not launch Phase 06, recruitment, performance, ESS, or a finance/accounting module.

**Product posture:** Egypt-first and industry-agnostic, suitable for a factory, software firm, hospital, academy, or construction business; no sport-specific compensation rules. **EGP is the default currency** for this phase, following existing money/currency conventions in the repository. Monthly, daily, and hourly wage bases are supported. Legal classification of salary elements remains explicit and is **not** silently treated as taxable, insurable, or deductible in this phase.

---

## 0. Canonical baselines, evidence hierarchy & bounded preflight

Phase 01 (Employee Core), Phase 02 (Lifecycle, Contracts, Personal Records), Phase 03 (Schedules & Attendance) and Phase 04 (Leaves) are the accepted **development baselines as reported by the implementation agent**. Phase 04's final correction reported **362 backend passed / 4 environment-guarded skipped, 56 frontend passed, and 12 applied / 0 pending PostgreSQL migrations**. These are historical **reported** results, not a replacement for inspecting the actual current checkout.

Read just the relevant repository sources:

1. Applicable root/nested `AGENTS.md`, backend/frontend module architecture and security rules, project skills, existing Nexus design tokens and shared component contracts. **Repository governance is authoritative.**
2. `docs/hrms/phase-01/PHASE_01_IMPLEMENTATION_EVIDENCE.md`.
3. `docs/hrms/phase-02/PHASE_02_FINAL_ACCEPTANCE.md`.
4. `docs/hrms/phase-03/PHASE_03_FINAL_ACCEPTANCE.md`.
5. `docs/hrms/phase-04/PHASE_04_FINAL_ACCEPTANCE.md` and any pertinent leave settlement/history notes.
6. **Actual code** for `EmploymentContract` (including `BaseSalary` and salary read permissions), `EmploymentRecord`, `StaffMember`, lifecycle records and compensation/salary change history, existing monetary types, current permissions, current HRMS profile screens, existing reporting/query patterns, and current HRMS migration files/ledger.

**One bounded preflight, then implement.** Record branch/HEAD and `git status --short`; discover current `Hrms` ownership and any existing compensation/rate models and readers; establish how salary terms in signed contracts and lifecycle adjustments are persisted. Map each needed capability as **REUSE / EXTEND / NEW MINIMAL / DEFER** in a short decision table in execution notes. Do NOT create a parallel compensation or salary source before resolving the existing canonical data owner.

**Preflight handoff checks (no new broad audit):**
- Understand whether Phase 02 already treats `EmploymentContract.BaseSalary` as an agreed contractual snapshot, an effective rate, or both. Preserve its legal/historical meaning; do not silently rewrite signed contract terms from a compensation edit.
- Understand salary/promotion references in `StaffLifecycleRecord` and whether a salary-change action actually mutates a rate today. Avoid dual competing authoritative amounts and double-created history events.
- Review Phase 04's leave exit settlement representation only to ensure the new reporting/dashboard does **not** label **identified/recorded entitlement** as a cash-settled payment. Do not reopen the entire Leave implementation.
- Check whether `/hrms` currently redirects to `/hrms/employees`; Sprint 03 may replace the redirect with an HR overview while retaining all deep links and backward compatibility.

**Precedence:** Actual repository code/conventions for implementation facts > approved current architecture/ownership rules > accepted phase reports as history > this document for Phase 05 product requirements. If this prompt uses a type/API name that differs from the current repository, adapt to the **existing equivalent** and explain briefly; do not invent a phantom dependency.

**Operator safety:** preserve user/uncommitted work, do not switch/reset branches, rewrite applied migrations, drop/create shared databases, modify other module storage directly, or commit/push/merge/open PRs without express authorization. A successful test must be reported accurately with commands, exit codes and pass/fail/**skipped** counts. No claims of complete production readiness without the required actual verification.

---

## 1. Non-negotiable implementation boundaries

### 1.1 Backend and data ownership

- Extend **existing HRMS module** under `SCRIPE-Backend/src/Modules/Hrms/` and relevant Host/API controllers only. Respect the canonical three-project Clean Architecture (`Domain`, `Application`, `Infrastructure`), **AstraFlow CQRS**, `Result<T>`/Result Pattern, validators, repository patterns, EF tenant filters, audit and soft deletion conventions.
- Use **HRMS-owned tables within `hrms` schema** only if genuinely required. No cross-module physical foreign keys, EF navigation properties, direct cross-module database contexts, hidden joins or duplicated Organization/Identity/Contacts/Finance entities.
- Use existing authorized Organization/Party/Identity/Finance contracts only when already available and required. Job grade is a classification, **not** an automatic compensation formula. `StaffAvailability` must remain unaffected.
- Use platform money/decimal precision rules (no `float`/`double` for monetary values), currency handling and employee external ID transport conventions. Effective dates are **business dates**, independent of creation timestamps.
- Enforce tenant + action permission + organizational (e.g. branch) scope for **every** read, mutation, history, search, aggregate and export. Reporting manager relationships and HR job titles do not auto-grant compensation visibility.
- Sensitive values must be excluded/masked **server-side** from list/detail/history/search/export and cross-module lookup responses for callers without compensation-specific authorization. Protect audit/outbox payloads and free-text notes against salary/PII leakage using the current audit/restricted-field mechanisms.
- Existing `employment-contracts.view-salary` permission and compensation-specific permissions must have a **clear, non-contradictory policy**. Do not assume HRMS general `view`, employee access or profile view implies salary visibility. Reuse existing permission providers and edition/feature gates; create only the few permissions actually necessary.
- Never let employee branch or organization membership mutate Identity permissions.

### 1.2 Frontend and UX

- Preserve **`View → ViewModel (hook) → Repository → Service → IApiService → HTTP`** and existing HRMS DI/module structure, Zustand/TanStack Query conventions, domain/DTO mappers, and module locale registry. No `fetch`/axios calls in views, no new global state framework.
- Reuse `@core/ui/*`, `@core/crud` when appropriate, existing app shell/menu/profile tabs, Nexus semantic tokens (e.g. `bg-nx-ground`, `bg-nx-surface`, `border-nx-line`, `text-nx-ink`, established Signal Lime contrast rule). **No hardcoded new theme, giant gradients, resting-card shadows, mock data, static KPI fabrication or independent design system.**
- English / Arabic parity, correct LTR/RTL and keyboard/focus/error/empty/loading states; mobile screens should be genuinely usable and match platform responsive patterns.
- Favor **Employee Profile → Compensation** for an individual's current rates and history; a small tenant-authorized `/hrms/compensation` operational screen only if operators genuinely need it. Prefer lightweight tabs/actions over one page per table.
- Keep private pay details and summary cards hidden **and unrequested by the client** if the active actor lacks permission; backend independently enforces protection.

### 1.3 Phase 05 does NOT do

- No PayrollRun, Payslip, net pay, employer tax/insurance computation, Egyptian payroll law engine, payroll close/lock, payment execution, automatic bank files or Finance journal entries.
- No automatic pay deductions for lateness/absence/unpaid leave, no automatic overtime monetary valuation. Existing approved overtime is operational **minutes/hours**, not automatically paid money.
- No complex formula builder, salary-grade grids/bands, salary benchmark data, commission-rate engine, piece-rate manufacturing wages, currency FX conversions, multi-country pay rules, approval workflow designer, employee self-service portal or standalone BI/data warehouse.
- No new employee lifecycle, contract renewal, leave settlement or attendance implementation. Reuse their existing facts as **read inputs**, without duplicating them.

---

## 2. Minimum domain contract — resolve existing salary truth FIRST

**Problem to solve:** Phase 02 already has **contractual pay terms** on `EmploymentContract` and **salary-change history** in lifecycle records. Phase 05 must produce a **single unambiguous effective compensation view for a given employee and effective date** without corrupting a signed contractual snapshot.

**Required behavioral model, not mandatory class names:**

| Concept | Semantics | Implementation direction |
|---|---|---|
| Contractual salary terms | What a particular signed agreement states | Preserve historical `EmploymentContract` fields/renewal/amendment chain; never mutate a historical signed agreement to change today's salary. |
| Effective base rate | Employee's active agreed remuneration at an effective date, with Monthly / Daily / Hourly basis and currency | Reuse current canonical rate source if present; otherwise introduce the **smallest HRMS-owned effective-dated record/history** necessary. Do **not** have two independently editable “current basic salary” fields. |
| Recurring allowance | Fixed amount agreed for a known effective date range | Associate with the same employee/effective pay context using a minimal component/record only if not already modeled. |
| One-off earning/deduction fact | A documented authorized amount for a specified business period/date | Record as a **payroll input candidate**, not as paid/unpaid payroll result or bank movement. |
| History/audit | Who changed what, why, and since when | Append/retain material rate changes and links to existing lifecycle/contract facts; history never silently reinterpreted after later edits. |

Minimum agreed fields for an effective pay rate: `StaffMember` logical reference, wage basis (`Monthly`, `Daily`, `Hourly`), `BaseRate` decimal with enforced precision/positive bounds, `Currency` (default EGP), `EffectiveFrom`, optional `EffectiveTo` (only if needed per current model), optional `SourceContractId` / source change link, actor/reason and audit metadata. **Avoid all-new scaffolding if existing state already satisfies this.**

**Rules:**
- One authoritative effective base rate on any given date; reject overlapping effective periods, ambiguous rates, future/retroactive collisions, stale updates and cross-tenant references. Future-dated changes may be recorded safely, but cannot rewrite the active rate prematurely.
- A new contract/amendment may supply updated agreed terms if explicitly accepted and the current contract-lifecycle pattern supports it. A compensation change must be linked or reconciled with contract terms rather than secretly overwriting the contract. If their rates intentionally differ, surface source and date to HR and document the invariant.
- Salary changes already tracked as lifecycle events must not be duplicated as independent conflicting career events; one meaningful history entry per action with stable provenance.
- Preserve past/current employee rate retrieval after transfer, promotion, department/branch change or exit. Termination does not erase historical monetary data.
- Do **not** invent arbitrary salaries for existing staff. Legacy employees with a contract but no separate rate should resolve deterministically **only if the existing contract terms are authoritative**; otherwise show `Not configured / Needs HR review`. Migrations are additive, reversible where feasible and preserve current records.
- At most a clear minimum set of statuses; prefer date-driven active/history over a long payroll approval state machine.

---

## 3. Sprint 01 — Compensation Baseline & Salary History

### Outcome

An appropriately authorized HR user can open an employee's profile, see their **effective pay basis and base rate** (or a clear missing-setup state), register/update an effective-dated salary agreement/change, and inspect a trustworthy change history. Unauthorized staff cannot extract salary via API or UI.

### Build — smallest usable vertical slice

1. **Source-of-truth reconciliation first:** implement the table in Section 2 as a short note in `PHASE_05_EXECUTION_NOTES.md` referencing the actual current `EmploymentContract`, lifecycle and HRMS pay-related types. Reuse existing data/handlers where possible. New tables/commands only for gaps that actually exist.
2. **Pay basis:** support `Monthly`, `Daily`, `Hourly`. An entered base rate is explicitly a **rate for its basis**, not a normalized monthly salary. Do not use imaginary standard days/hours to convert or calculate take-home pay.
3. **Effective dating:** register base rate and effective date, optional note/reason, optional contract link when valid; reject overlapping active rate histories, negative/zero base rates where inappropriate, missing currency, invalid employee status/date and unauthorized backdating. Keep old rates immutable or auditable; never erase prior changes.
4. **Existing contract compatibility:** preserve contracted salary fields and confidentiality controls; if contract amendment is needed to change contractual terms, use the Phase 02 lifecycle rather than bypassing signed history. A change requested against a signed contract must show whether it is a separate effective pay revision and why.
5. **Security:** create/view/change/history operations restricted server-side by existing access patterns; non-payroll HR viewers can still view ordinary employee profile without leaked rates in `EmployeeProfile`, `StaffMember` lists, Contract, History, search or audit APIs.
6. **Employee UX:** add **Compensation** profile tab/card behind permission; show current wage basis, base rate/currency, effective-from, source and history timeline; small edit/register rate dialog with clear effective-date semantics; empty state `No compensation configured`. A quick-add employee must **not** become a long compensation form.
7. **Tests:** monthly/daily/hourly rates, first setup, future effective change, overlapping effective dates, boundary date history, linked contract unchanged, legacy missing-data behavior, unauthorized salary read/write and branch/tenant scope, concurrency and idempotent resubmission where mutations can be retried.

### Sprint 01 gate

- A single reproducible effective rate at a date (or explicit Needs Review), with signed contracts untouched and provenance retained.
- Employee UI really creates/reads/edits through proper layers and persists, not mock arrays.
- Denials verified on **API projections**, including history and employee lookup; no leakage from existing salary fields.
- Backend, safe provider migrations, frontend type/tests/build, focused browser path evidence recorded. **Block next sprint on source-of-truth ambiguity, salary leakage or unsafe migration.**

**Report:** `docs/hrms/phase-05/SPRINT_01_COMPENSATION_BASELINE_REPORT.md`; provide operator-visible summary and proceed automatically to Sprint 02 only if the mandatory gate passes.

---

## 4. Sprint 02 — Allowances, Bonuses, Commissions & Recorded Deductions

### Outcome

An authorized operator can maintain a small number of recurring **fixed** compensation elements and register approved one-off pay-related facts, with exact provenance and reporting readiness, **without calculating or authorizing Payroll disbursement**.

### Build

1. **Minimal component semantics:** support simple types, reusing any current model if available:
   - **Fixed recurring allowance** (e.g., transport, housing), effective-dated amount and optional end date.
   - **One-off bonus** recorded amount and effective business period/date.
   - **Approved commission amount** already calculated/authorized externally (not a sales commission formula engine).
   - **Other authorized earning/adjustment** where a common business case exists; do not create an endless component taxonomy.
   - **Recorded deduction/withholding proposal** with amount, reason, source/reference and explicit state as a **record for future Payroll validation**, not a cash transfer, automatic net-pay subtraction or presumption that the deduction is legally permissible.
2. **Amounts and frequencies:** decimal amount, EGP by default, record kind, business date/period, description, actor, applicable employee/tenant and optional supporting authorized reference. For recurring elements, preserve effective dates; for one-offs preserve event date. Define minimum sensible constraints, not an expression DSL.
3. **Safe status/approval meaning:** distinguish `Recorded` (not a paid/posted Payroll item) from an **authorized** source approval where an existing HRMS permission/process captures it. If the company needs an approval flag, implement only a straightforward permitted explicit action; do not build multi-step approval engine. Avoid recording a bonus as “paid” or deduction as “executed.”
4. **Idempotency / correction:** repeated submission/import cannot duplicate amount facts; use existing command/idempotency conventions. Material corrections are explicit and audited (reverse/recreate or existing edit/audit conventions), not silent backdated edits. Do not delete audit history; no double-credit or double-deduct in future integrations.
5. **No auto-integration with Attendance/Leaves:** show optional informational references to approved overtime, unpaid leave and other existing HR facts where useful, but **do not derive monetary amounts, apply penalties or mark leave settlement paid**. Phase 06 will decide calculations and legal treatment.
6. **UX:** within profile Compensation view, show **Base Rate**, **Recurring Allowances**, **One-Off Items / Adjustments** and **History**. Add modest dialogs for allowance and one-off entries with effective date, amount, reason and validation. Use concise clear wording: “Recorded for payroll review”, not “Paid”, “Net Pay” or “Tax Due”. Avoid extra top-level pages unless current UX makes a small compensation admin list necessary.
7. **Security:** distinct access to view/modify compensation based on existing providers; absolutely no values in general HR dashboard, table counts, browser network payloads, exports, tooltips or generic employee search for actors not allowed to see pay. The ability to manage attendance or leave does **not** grant pay-detail access.
8. **Tests:** start/end of allowance; overlapping or conflicting recurring definitions; bonus and commission one-off (no formula); negative/zero/out-of-range amount rejection; historical correction; duplicate submission; unauthorized different-tenant/branch and salary redaction; absence of Payroll side effects.

### Sprint 02 gate

- Authorized operators can add/read/adjust components and see correct effective date histories; unprivileged actors cannot extract them.
- At least one real profile UI journey and one negative API access test; changes persisted with audit.
- No payroll/net-pay/tax/insurance calculation, no automatic attendance deductions, no Finance DB writes, no conflicting salary source.
- Backend/frontend/database verification passed or explicitly blocked.

**Report:** `docs/hrms/phase-05/SPRINT_02_COMPENSATION_COMPONENTS_REPORT.md`; share visible summary, then automatically proceed to Sprint 03 if gate passes.

---

## 5. Sprint 03 — HR Overview Dashboard & Operational Reports

### Outcome

The `/hrms` workspace becomes a useful **real-data** HR overview for a permitted user with high-signal counts/actions. HR can filter and read a few practical reports already backed by Phase 01–05 data. No elaborate analytics platform, persisted metric cache, charting engine, or fake growth metrics.

### Dashboard (single cohesive overview)

**Suggested blocks** — display only when the actor has the required permission and data are available:

1. **Workforce:** total employed/current staff, active, pending start, ended within a selected period; branch/department distribution with accurate primary-department counting (additional department memberships must not double-count headcount).
2. **Attention needed:** contracts nearing expiry (use existing contract dates and configurable/normal filter window); current leave requests awaiting decision; records needing operator review (e.g., missing schedule/leave entitlement review) if a query exists safely. Separate total from action items.
3. **Attendance pulse:** scheduled/present/incomplete/confirmed absent/approved leave and simple late/early metrics for a clearly labeled selected **business date/period**, using Phase 03 records and Phase 04 approved leave overlay. Missing punch is **not** confirmed absence; leave is not absence. Do not imply real-time if data are batch-entered.
4. **Compensation overview** **only for compensation-authorized roles**: distribution/count of employees with configured wage basis and an appropriately permissioned aggregate of base rates when **comparable**; do not sum unlike monthly/daily/hourly rates into a “monthly payroll cost”. Show `Not comparable`/group by basis rather than fabricate normalized costs. No net pay or payroll expense KPI.
5. **Navigation/action links:** authorized shortcuts to Employees, Contracts, Attendance, Leave Management, and employee compensation; preserve existing route deep links and menu/feature gates. If dashboard is not authorized, continue to an authorized HRMS landing screen rather than expose counts.

### Minimal report views

- Workforce by branch, **primary** department, job position and employment status; bounded filters/date context.
- Attendance period overview with existing Phase 03 truthful metrics and confirmed absence/leave separation; reuse existing report queries rather than duplicating calculators.
- Leave requests/balances snapshot and upcoming approved leave from Phase 04; **unsettled leave entitlement is not money already settled**.
- Contracts approaching expiration from Phase 02 with appropriate employee scope and date window.
- Compensation summary strictly permissioned; e.g., headcount by pay basis, base-rate history/changes or amount aggregates within a single wage basis. **Do not display sensitive salary or bank/identity data to ordinary HR viewers.**

Keep these in **one HR Overview + lightweight existing report tabs/links** rather than creating five new generic CRUD pages. Prefer simple cards, compact tables and obvious navigation. Only add charts if matching **existing Nexus chart components** and they improve a real decision; otherwise use robust tables/cards. Real data only: no fabricated KPIs or marketing percentages.

### Correctness and scope

- Reuse current read models and services; read from HRMS-owned datasets and authorized readers. If across internal HRMS aggregates is cheaper/clearer through one bounded query, follow current CQRS patterns. Do not introduce warehouse, cross-module EF coupling or heavy pre-aggregation caches.
- Apply **server-side tenant and authorized branch scope before aggregation**, including when the filter is omitted. Unauthorized users cannot infer financial amounts or out-of-scope headcount through counts, groupings, totals, exports, filter options or empty/404 differences.
- Use exact operational definitions: “current active” vs “ever employed,” “approved leave” vs “pending,” “recorded overtime” vs “approved overtime.” Report a date range and timezone/as-of date. Avoid comparing incomparable wage bases or returning percentages with a zero denominator.
- Guard filters/pagination/export under existing permission conventions. CSV/XLSX export **only if reusable export infrastructure already exists**; otherwise defer export and do not introduce a reporting/export subsystem just for this phase. If export exists, enforce same scope and redaction server-side.
- Favor no-data, partial-data and recent-data indicators over invented entries. UI has loading/empty/error and permission-safe partial dashboard cards, EN/AR/RTL, Light/Dark and mobile layouts.

### Sprint 03 gate

- Actual HRMS home no longer an accidental redirect for authorized HR; all preexisting routes remain compatible.
- One real-data browser scenario verifies a new employee/contract/attendance/leave item appears in the correctly scoped dashboard/report, and a permission-limited actor sees only authorized metrics.
- Cross-tenant and restricted-branch aggregation security tested (not only row lists), with compensation metrics absent for ordinary viewers.
- Monthly vs daily/hourly values not improperly summed or annualized; no fake KPIs.
- Backend/front/build/testing/migration provider evidence collected.

**Report:** `docs/hrms/phase-05/SPRINT_03_HR_OVERVIEW_AND_REPORTS_REPORT.md`, followed by `PHASE_05_FINAL_ACCEPTANCE.md`.

---

## 6. UI/UX execution reference — current SCRIPE visual identity only

Use actual current Nexus components/tokens (not conceptual image styles) and deliver a coherent workspace:

```text
HRMS
├── Overview                  (/hrms)                         [Sprint 03]
├── Employees                 (/hrms/employees)               [unchanged canonical]
│   └── Employee Profile      (/hrms/employees/[id])
│       ├── Overview / Employment / History                 [existing]
│       ├── Contracts / Personal Details / Documents       [existing]
│       ├── Attendance / Leave (if existing)                [preserved]
│       └── Compensation                                     [Sprint 01–02; guarded]
├── Attendance / Schedules / Shifts / Leaves                [existing]
└── Settings / Job Positions / Grades                       [existing]
```

Do not mechanically clone this navigation if the real menu/provider is structured differently. Minimum UX details:
- Accessible status/permission feedback, semantic labels/inputs/dialogs, keyboard handling and confirmation for consequential edits.
- Date-effective salary changes must explicitly show **from when** the change applies and **what prior rate it supersedes**; indicate contract reference without rewriting the contract.
- Clear differentiation of Monthly / Daily / Hourly rates, no hidden conversion; note **EGP** visibly.
- Restricted Compensation tab does not show redacted numbers in DOM/tooltip/state while APIs return full payload; avoid making unauthorized requests for sensitive data.
- HR overview metrics are scoping-aware, refresh after relevant mutations, and don't claim to be realtime unless actually sourced live.
- Responsive mobile cards/tables using existing shared patterns; RTL icon/alignment and Arabic form validation.

---

## 7. Verification, database safety & acceptance evidence

**Run all relevant checks after each sprint (prefer targeted commands until final integration):**

1. **Backend:** build affected projects and final solution per repo norms; run relevant HRMS Domain/Application tests and affected integration cases. List exact exit codes, passed/failed/**skipped** counts and warnings. Do not confuse a source compile with a validated behavior.
2. **Database:** inspect current actual migration ledger before adding any. Generate provider-appropriate PostgreSQL/SQL Server/Oracle migrations if model changes require them. Verify PostgreSQL clean install + upgrade of a data-bearing Phase 04 baseline in a **designated isolated scratch/dev DB**; ensure base contracts and compensation history survived. Never reset, drop or recreate shared/production data. On a shared dev DB, apply changes only if explicitly safe and consistent with repo instructions and current operator setup; record database/schema and applied/pending counts. SQL Server/Oracle generated/compiled is **NOT RUNTIME VERIFIED** without actual engine tests. **If no persistence change is necessary, do not generate a no-op migration.**
3. **Frontend:** scoped TypeScript, lint, HRMS tests and production build following real `pnpm` scripts. Use browser-based smoke on the running frontend + backend where available; document route, actor/scope and outcomes, screenshots only if genuinely captured.
4. **Security:** at minimum verify unauthorized list/detail/history/export (if present), salary on contract DTO, salary in lifecycle timeline, hidden HR overview/aggregates, other tenant/branch access, and allowed actor within branch. Permission grants must be bounded; do not use SuperAdmin-only testing as proof of regular role correctness.
5. **Temporal/integrity:** effective date boundary, future change, overlapping change, mixed pay basis, salary change vs signed contract, recurring allowance changes, deduped one-off entry, missing legacy salary, termination/transfer history, and no false payroll action. Test realistic source data, not only mappers.
6. **Regressions:** EmployeeCode, Job Catalog, Employee Profile, signed contract history, existing Phase 03 Attendance and Phase 04 Leave balances, approved leave / outstanding settlement state, `StaffAvailability`, server-side scoped queries and Nexus EN/AR/RTL/light/dark/mobile behavior.
7. **Business/Legal caution:** this phase records HR-approved compensation facts; statutory deductions/penalties/tax treatment **must not be inferred from type labels**. No claim of Egyptian statutory payroll compliance from Phase 05. Never destroy entitled leave balance to create a reported 'settled' amount.
8. **Evidence accuracy:** do not claim 0 skipped when tests were bypassed. Report unavailable services and blockers honestly. Do not claim UI accessibility certification or provider parity without evidence.

**Stop conditions:** if mandatory compensation privacy, source-of-truth safety, database migration preservation, tenant/branch scope, or core actual UI-to-API flow is broken and cannot be safely repaired within sprint, mark **BLOCKED** and stop; do not advance on a paper-only or mock-only PASS. For an in-scope confirmed defect, fix the smallest possible slice, retest and proceed when green.

---

## 8. Deliverables, reporting & Git governance

Write source-backed evidence under:

```text
docs/hrms/phase-05/
  SCRIPE_HRMS_PHASE_05_ANTIGRAVITY_MASTER_PROMPT.md  # this instruction
  PHASE_05_EXECUTION_NOTES.md
  SPRINT_01_COMPENSATION_BASELINE_REPORT.md
  SPRINT_02_COMPENSATION_COMPONENTS_REPORT.md
  SPRINT_03_HR_OVERVIEW_AND_REPORTS_REPORT.md
  PHASE_05_FINAL_ACCEPTANCE.md
```

After **each** Sprint, provide a concise operator-visible summary **before moving on**:
- implemented user journeys and important files/commands/queries/DTOs/migrations;
- what was REUSED versus ADDED (especially salary source and contract/lifecycle linkage);
- data/security/report integrity evidence, exact commands/outcomes/pass-fail-skip, runtime DB providers and real browser checks;
- what remains blocked/deferred, git branch+HEAD and `git status --short`, any risks needing operator input;
- gate decision and whether the next Sprint will begin.

Do **not** wait for new user approval between sprints with passed mandatory gates. Stop if genuine blocker requires operator decision or forbidden destructive action.

**Final acceptance matrix (evidence required):**

| Gate | Meaning |
|---|---|
| C-01 | Existing `EmploymentContract`, lifecycle changes and effective base rate remain non-contradictory; no independent duplicate salary truth. |
| C-02 | Monthly, Daily, Hourly base-rate records/effective history correct and historical contracts preserved. |
| C-03 | Effective dates, overlaps, invalid amounts, future changes and concurrency handled safely. |
| C-04 | Recurring fixed allowances and one-offs recorded with provenance; no fake paid/net/Payroll calculations. |
| C-05 | Compensation/contract salary protected in list/detail/history/search/lookup/exports (where supported). |
| C-06 | Tenant, branch, permission and confidential history protection applied at backend query/aggregate layer. |
| C-07 | HR overview/workforce metrics accurately defined; no secondary-department double counting. |
| C-08 | Attendance/leave/contract report metrics reuse existing source-of-truth and correctly distinguish statuses. |
| C-09 | Mixed wage bases not inappropriately summed, converted or labeled payroll expense. |
| C-10 | Real Nexus UI workflows, translations EN/AR, RTL/LTR, Light/Dark, responsiveness and access states. |
| C-11 | PostgreSQL safe clean/upgrade/migration evidence; SQL Server/Oracle runtime state honestly separated. |
| C-12 | Tests and browser evidence actually executed, previous phases preserved, no unauthorized git/data operations. |

Set final verdict to exactly one of **`ACCEPTED`**, **`ACCEPTED WITH NON-BLOCKING FOLLOW-UPS`**, or **`BLOCKED`**. Explain any remaining non-blocking items precisely. If important authorization/data correctness is unproven, do not certify acceptance.

**Git:** No commit, push, merge, PR, branch switching or worktree reset unless the user explicitly authorizes it. Record changed/untracked files; **do not claim the working tree is clean merely because no commits were made**.

---

## 9. Execute Phase 05 now — no new planning loop

1. Conduct **one focused preflight** on compensation truth, current contracts/lifecycle and HRMS governance; write concise REUSE/EXTEND/NEW/DEFER findings.
2. **Immediately implement Sprint 01** end-to-end; verify and report.
3. If mandatory Sprint 01 gate passes, **implement Sprint 02**; verify and report.
4. If mandatory Sprint 02 gate passes, **implement Sprint 03**; verify and report.
5. Publish `PHASE_05_FINAL_ACCEPTANCE.md` and STOP. **Do not begin Phase 06 Egyptian Payroll.**

**The deliverable is working, accurate HR compensation records and a permission-safe HR Overview inside the existing SCRIPE HRMS architecture — not an alternative HRMS, not a Payroll product, and not a planning-only document.**
