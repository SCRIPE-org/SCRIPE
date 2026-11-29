# SCRIPE HRMS — Phase 06 Master Execution Prompt
## Egyptian Payroll | 3 Sequential Sprints | Bounded Implementation Handoff

**Issued:** 2026-10-28  
**Executor:** Antigravity, operating inside the existing SCRIPE workspace.  
**Instruction type:** EXECUTE WORKING CODE, not a feasibility study or replacement architecture.  
**Target:** A defensible, permission-safe **Egyptian private-sector Payroll** workflow using the already implemented HRMS Employee, Employment, Contract, Compensation, Attendance, and Leave facts. Preserve the exact SCRIPE architecture, design system, database providers, existing domain ownership, and historical records. **No overengineering.**

**Sprint sequence:**

1. **Sprint 01 — Payroll Periods, Draft Runs & Gross Earnings.**
2. **Sprint 02 — Verified Egyptian Income Tax & Social Insurance.**
3. **Sprint 03 — Payroll Review, Finalization, Payslips & Payment/Settlement References.**

After **each** sprint: implement, verify, record evidence, provide a concise operator-facing summary, and automatically advance **only if mandatory sprint gates pass**. End after Phase 06 final acceptance. No separate approval cycle between green sprints. **Stop rather than make up legal calculations** if authoritative rules cannot be established.

> **Critical distinction:** Phase 05 recorded compensation *facts*. Phase 06 calculates *payroll results*. A valid employee compensation record, approved overtime, recorded deduction, or identified leave settlement is NOT proof of payment, statutory treatment, or employer authorization to withhold. A payroll calculation is NOT a bank transfer or a government tax filing.

---

## 0. Accepted baseline, source of truth & short preflight

The user's Phase 01–05 implementation reports are the current **development handoff baseline**, but they are **not independent code review**. Use the actual checkout as the implementation truth. In particular, Phase 05 reported: `CompensationRecord` (Monthly/Daily/Hourly effective-dated rates), `CompensationComponent` (recurring and one-time facts), linked `EmploymentContract`/lifecycle history, `HrmsOverviewView`, **379 backend passed / 4 skipped**, **76 frontend passed**, and **14 applied / 0 pending PostgreSQL HRMS migrations**. Do not blindly hardcode these assertions or assume every claimed API exists: verify the current code **once, narrowly**, then implement.

Read in this order (the files may have moved; find equivalents by symbol if needed):

1. Applicable root/nested `AGENTS.md`, project skills, actual backend/Frontend standards, tenancy/Identity/Organization/Party/Finance module ownership, security, persistence, and current Nexus tokens/component APIs. **Current repository governance wins.**
2. `docs/hrms/phase-01/PHASE_01_IMPLEMENTATION_EVIDENCE.md`.
3. `docs/hrms/phase-02/PHASE_02_FINAL_ACCEPTANCE.md` and any specific confidential documents/salary-security evidence.
4. `docs/hrms/phase-03/PHASE_03_FINAL_ACCEPTANCE.md` (working schedule, shift, attendance, correction, overtime business-date conventions).
5. `docs/hrms/phase-04/PHASE_04_FINAL_ACCEPTANCE.md` (approved leave, outstanding vs recorded vs actually fulfilled settlement, and attendance overlay safeguards).
6. `docs/hrms/phase-05/PHASE_05_FINAL_ACCEPTANCE.md` and three sprint reports (especially contract-linked compensation and category semantics).
7. Actual `Scripe.Module.Hrms.*`, `HrmsDbContext`, controllers, DI, tests, migrations, `EmploymentContract`, `CompensationRecord`, `CompensationComponent`, `AttendanceRecord`, `AttendanceRecordCorrection`, `LeaveRequest`, leave balances/movements/settlements, staff lifecycle, the HRMS Frontend MVVM tree, and existing Finance interfaces/readers where relevant.

**Record once before editing:** current branch/HEAD, `git status --short`, relevant HRMS migration ledger, current modules/permissions/feature gates, exact money/date/time/id contracts and available test environments. Preserve all pre-existing staged, unstaged, and untracked work. Do not reset or switch branches, drop databases, force-push, rewrite applied migrations, or commit/push/create PRs without express authorization.

Write **a concise one-page source map** to `docs/hrms/phase-06/PHASE_06_EXECUTION_NOTES.md`:

| Meaning | Existing authoritative owner | Payroll will consume how | Gaps / explicit review | 
|---|---|---|---|
| Employee and employment eligibility | HRMS `StaffMember` / lifecycle | Existing typed HRMS query/reader | Missing effective employment dates? |
| Agreed signed terms | HRMS `EmploymentContract` | Immutable contract reference/interpretation | Contract salary vs current rate ambiguity? |
| Effective payable base rate | HRMS `CompensationRecord` | Exactly one valid effective rate per calculation segment | No rate / overlap / currency mismatch? |
| Recurring and one-off remuneration | HRMS `CompensationComponent` | Approved eligible input facts only | Tax / insurance classification unknown? |
| Worked days/hours, overtime | HRMS Attendance & schedules | Approved/corrected canonical facts | Incomplete punches and disputed attendance? |
| Approved paid/unpaid leave | HRMS Leave | Immutable leave decision/chargeable day facts | Pending review / unfulfilled settlement? |
| Bank details | HRMS restricted personal record | Restricted destination display only | Never reveal to generic Payroll user |
| Finance settlement/payment | Finance (if contract supports it) | Existing authorized logical handoff/reference | NO invented Finance write or duplicate ledger |

**Must reconcile before computing anything:** signed contract rate vs Phase 05 effective rate; lifecycle salary events; employer legal entity; paid vs unpaid leave; the absence of an assumed monthly conversion for Daily/Hourly wages; prior payroll/tax-year calculations; leave entitlement *identified* for settlement vs actually legally settled. Report `REUSE / EXTEND / NEW MINIMAL / DEFER` (no new large discovery cycle).

**Two carry-forward acceptance checks, once only:**
- Verify compensation confidentiality (general staff directory/contract/history/dashboard cannot disclose salary without the appropriate independent pay permission). Fix only a confirmed release-blocking leak.
- Verify previously recorded leave `Settlement` movement cannot be treated as evidence of cash payout; do not destroy outstanding employee liability. If the existing data cannot reliably distinguish settlement *identification* vs *execution*, fail closed and use `RequiresReview` rather than guessing a payment.

---

## 1. Architecture and privacy laws of SCRIPE — absolute constraints

### 1.1 Backend and boundaries

- Extend **the existing HRMS module**, following **3-project Clean Architecture** (`Scripe.Module.Hrms.Domain`, `.Application`, `.Infrastructure`), AstraFlow CQRS, `Result<T>`/Result, validators, specifications/readers, audit/outbox, DI, module registration, and API/controller patterns. No parallel `PayrollMicroservice`, generic payroll expression DSL, custom event-sourcing runtime, rules designer, or replacement framework.
- **Module-owned `hrms` schema** for payroll state; respect existing EF provider and migration conventions for PostgreSQL, SQL Server and Oracle. Cross-module links **logical GUIDs/contracts/readers only**, no EF foreign keys/navigations/direct other-module DbContexts. Use secure external ID transport per current SCRIPE standards.
- HRMS owns **payroll calculations, employee payslips, employer payroll liability snapshots**. Reuse existing Finance for **actual disbursement/ledger/payment truth** if an established contract exists; if none, expose an audited **external payment reference / unverified reported payment state** only and explicitly DEFER real payment sync. No Finance DB write from HRMS; no duplication of customer billing, platform subscription billing or invoices.
- Do not treat employee identity/Party contacts as payroll employees. Employment is HRMS-owned and may exist without an Identity login.
- Tenant ID is server-authoritative, enforce legal employer (if defined), employee and branch scope **in every handler/query, payroll run calculation, payslip detail, export, aggregate and reprint**. Direct manager alone is not permission. Respect feature/edition/quota constraints and existing PBAC/RBAC naming patterns. A Payroll Admin cannot automatically see private medical or bank details.
- Protect **salary, tax, social insurance, National ID, bank details, payslips and draft/finalized payroll** as restricted information. Sensitive fields must be redacted at the **API projection**, not hidden only in React. Audit redaction, download access authorization, scoped short-lived download sessions, no exposed raw `DocumentMediaId`/storage URL, no sensitive log/exceptions/telemetry. Deny cross-tenant and unauthorized cross-branch requests even with a valid encrypted entity ID.
- Do not infer all tenant employees are subject to identical Egyptian legal regimes; Phase 06 MVP targets **Egyptian private-sector employment where the relevant laws apply**. Any unknown/exempt employment classification gets **`RequiresReview`** and cannot be finalized with fabricated statutory results.

### 1.2 Frontend and design system

- Preserve strict `View → ViewModel (hook) → Repository → Service → IApiService → HTTP` and existing DI, endpoint registry, typed mapper, TanStack Query and Zustand conventions; **no raw `fetch()`/axios inside Views or hooks**.
- Only the established **SCRIPE Nexus Design System**, semantic tokens `bg-nx-ground`, `bg-nx-surface`, `border-nx-line`, `text-nx-ink`, accessible contrast on `--nx-accent-fill`, shared `@core/ui/*`, established `@core/crud` where appropriate. No new design library, gradients, shadow-heavy cards, fantasy KPI values, or redesign of accepted Employee/HR Overview.
- Full **EN/AR LTR/RTL**, Light/Dark, 390px mobile and desktop, keyboard and screen reader basics, loading/empty/restricted/error states, disabled/busy submit, genuine API-backed data.
- Separate **editable draft** from **finalized immutable payroll** visibly; show currency, rate basis, period, source timestamp, withheld reason, adjustment explanation, and visible `RequiresReview` per employee. Never label a merely recorded item as Paid.

### 1.3 Numeric and time correctness

- Money is **decimal**, never floating-point `double`/`float`; follow the existing Money/precision and rounding conventions. Record per-line calculation precision, rounding stage/mode and explained gross-to-net reconciliation. Currency **EGP** for this Egypt-first phase; if existing policy supports other contractual currencies, **do not silently convert** or invent FX rates: mark unsupported/needs authorized conversion review.
- Store payroll-period local dates and effective employment dates distinct from UTC instants. Respect approved HRMS tenant/branch timezone (Africa/Cairo where applicable), DST/overnight shift **business dates**, calendar/leap-year boundaries. Do not assume every month has 30 days or every day has eight payable hours.
- For changes mid-period, split into **dated earning segments** using actual effective compensation, schedule, employment, approved leave, attendance and authorized component histories; never apply the end-of-month rate retroactively by accident.
- Calculate from source snapshots or deterministic persisted approved input references so **recomputing an older finalized run cannot silently mutate its result** when upstream HR changes later.
- Concurrency/idempotency: use existing optimistic concurrency, unique constraints, transactions and command-idempotency pattern for creation, regeneration, approval and payment-reference recording. Prevent double-counting one-off items/approved overtime/leave liabilities across multiple runs and retries. Database uniqueness must be accompanied by graceful retry or meaningful conflict; don't claim uniqueness alone guarantees every concurrent request succeeds.

---

## 2. Egyptian legal and statutory research gate — DO NOT GUESS

This is a **high-stakes financial feature**, not a generic arithmetic widget. Before encoding any statutory calculation in Sprint 02, create **`docs/hrms/phase-06/EGYPT_PAYROLL_STATUTORY_RULES_2026.md`**, with a traceable decision table for the actual requested tax/payroll period and employee category. The sources below are **official starting points, not automatic approval of any particular rate**.

### Verified official navigation / starting sources (checked 2026-10-28)

- **Egyptian Tax Authority (ETA), income-tax laws and amendments:** `https://www.eta.gov.eg/ar/content/qwanyn-aldrybt-ly-aldkhl`. Includes Law **91/2005**, amendments including **Law 7/2024**, and lists **Law 151/2026** amending income-tax law. **Inspect whether each amendment actually affects payroll** and its effective date; do not assume it changes wage tax simply because listed.
- **ETA, 2026 monthly payroll tax calculation forms:** `https://www.eta.gov.eg/ar/payroll-forms` (2026 private-sector monthly form and 2026 public-sector counterpart; choose correct applicability).
- **ETA, payroll tax system guidance and official submission context:** `https://www.eta.gov.eg/ar/content/payroll-services`. External filings are out of scope; input/output semantics should not preclude future integration.
- **National Organization for Social Insurance (NOSI), 2026 insured-salary bounds notice:** `https://www.nosi.gov.eg/ar/News/Pages/2025-11-30.aspx`. Official notice says minimum **EGP 2,700** and maximum **EGP 16,700** **from 2026-01-01** (insured contribution wage bounds, **NOT** employee take-home pay, universal minimum wage, or contribution percentages). Recheck official rule and employee applicability before seeding.
- **NOSI legal/decision library:** `https://www.nosi.gov.eg/` — **Social Insurance and Pensions Law 148/2019**, executive regulation, annual decisions, contribution eligibility/basis/rates.
- **Egyptian Labour Law 14/2025** and applicable official Gazette/ministry texts: use the source currently accepted by Phase 04 and Ministry of Labour. Distinguish statutory labor entitlements, overtime, employer costs, unpaid leave, separation and approved leave from payroll tax/insurance bases.

**Do not copy fixed percentages/thresholds from old blogs, outdated FAQ examples or previous agent summaries.** Rules change by effective date and classification. A claim of compliance needs primary law + applicable amendments/decisions + tests of the actual formula. If accessible legal sources conflict, record the conflict and mark the relevant employee/run `RequiresReview`; do not ask a model to invent a legal reconciliation.

### Mandatory statutory decision table (short, precise, versioned)

| Rule / dimension | Applicable worker/employer class | Official authority + article / decision | Effective from / until | Verified input facts & classification | Formula, precision and example | Source citation | Tests / unresolved |
|---|---|---|---|---|---|---|---|
| Personal allowance / wage-tax brackets | ... | ... | ... | tax-year/YTD/past jobs | ... | ... | ... |
| Treatment of each earnings/component category | ... | ... | ... | taxable/insurable/conditionally exempt | ... | ... | ... |
| Employee insurance contribution | ... | ... | ... | insured wage basis + ceiling/floor | ... | ... | ... |
| Employer insurance contribution | ... | ... | ... | employer cost separate from employee net | ... | ... | ... |
| Approved overtime / leave / termination payout | ... | ... | ... | labor treatment + tax treatment | ... | ... | ... |
| Prior employer, start/end and annual tax reconciliation | ... | ... | ... | verified cumulative inputs | ... | ... | ... |

**The legal table must state source retrieval/verification date and an explicit applicable law/rule version.** Have a qualified Egyptian payroll/HR-tax reviewer approve any ambiguous interpretation **before a live production payroll finalization**, not necessarily before building deterministic tested code for already verified unambiguous rules. Distinguish legally **verified** formula, employer policy choice, and manually entered evidence; do not quietly treat a configurable rule as legally valid.

### Statutory implementation rules

1. Implement only a **small set of date-effective Egyptian payroll parameters and typed calculators** needed by the verified use cases: tax brackets/exemptions/allowances, social-insurance basis/min/max/contribution shares, item inclusion/exclusion by verified category. **No generic expression editor, arbitrary tenant tax tables, international jurisdiction plugin or code-interpreted formulas.** Versioned parameters are controlled by the application/release/config authority; ordinary tenants cannot weaken law through configuration.
2. Correctly distinguish **gross cash earnings, taxable income, insured contribution wage, employee social insurance withholding, employer social insurance liability, employee income tax withholding, other valid deductions and net payable**. Do not equate gross with taxable or insured income.
3. Use the legally appropriate **annual/YTD tax calculation and period allocation/withholding** rules, with prior payroll within tax year, entry/exit/other employer information if required, taxable one-offs, tax treatment of benefits, statutory relief and rounding. If required historical cumulative inputs are missing, **fail closed to Needs Review**. Do not substitute annualized `monthly × 12` as a universal truth.
4. Support statutory rule **effective-date changes** without retroactively rewriting finalized historical periods. Test boundaries 2025/2026 and 2026 month/annual limits using officially evidenced expected values, not fixture formulas copied from implementation.
5. Clearly separate employee deductions vs **employer-only costs**. Do not subtract employer insurance from employee net pay. Do not classify every Phase 05 `Recorded Deduction` as legally permitted or automatically subtract it.
6. Insured salary and employer enrollment data may be absent or disputed. Do not silently choose insured wage = base salary, invent insurance numbers, or assume every worker has identical treatment. A real 2026 insured wage ceiling is not enough to prove insurance deductions: eligibility, rates, worker share and basis need verification.
7. External ETA/NOSI filing and government APIs are **not** in scope. Do not claim returns were submitted or liabilities paid.
8. A legally unresolved case must be visible per employee and per run. **A run with unresolved mandatory tax/insurance inputs or unsupported treatment cannot be finalized as compliant.** Provide correction/review without speculative automatic workaround. The implementation can still complete other verified cases; report blocked/limited coverage precisely.

---

## 3. Sprint 01 — Payroll Periods, Draft Runs & Gross Earnings

### Goal

Authorized Payroll staff can open a payroll period for a specified tenant and legally appropriate employer scope, generate a **draft run** for eligible employees, inspect exact source-derived earnings calculations and exception flags, make justified input corrections upstream, rerun the draft deterministically, and see a **NOT YET STATUTORILY FINAL** label. **No net-pay finalization during Sprint 01.**

### Build the smallest complete vertical slice

**3.1 Period and run identity**
- Use existing periodic/Finance concepts only when actual module ownership supports it; otherwise add **minimal** `PayrollPeriod`, `PayrollRun` and `PayrollLine/PayrollEmployeeResult` inside HRMS (names adapt to existing patterns). One unambiguous employer+year/month scope and a unique active draft/finalized run identity. Period calendar dates explicit, EGP, prepared actor/time, source snapshot/version and status.
- Prefer simple statuses `Draft`, `NeedsReview`, `ReadyForApproval`, `Finalized` (or existing equivalent). **Do not** add configurable workflows. Distinguish employee-level issues from run-level status. Historical payroll results must remain immutable upon finalization.
- Select only **eligible employed staff for the relevant dates**, including mid-period joiners/leavers and legally eligible portions. No `IsActive`-today-only filter that excludes someone who worked earlier in the month. Prevent staff from being counted twice across overlapping runs / employer scopes.

**3.2 Calculate period gross from real facts**
- Effective dated `CompensationRecord` with contract-lifecycle link and source semantics; reject ambiguous dual rate, missing wage basis, invalid currency, conflicting contract rate that lacks approved interpretation.
- **Monthly** base: documented eligible-period proration policy, anchored in validated local employment/workday dates, not a universal hardcoded `/30`; the exact lawful/employer contract interpretation must be explicit and testable.
- **Daily** base: multiply authorized payable days by daily rate; distinguish worked days, paid leave/holidays and unconfirmed absence; no assumption every calendar day is payable.
- **Hourly** base: multiply approved payable hours by hourly rate; preserve actual vs paid hours and overnight business date. No auto-assumed 8 hours/day or using the daily grace minutes as wage reduction.
- Split at mid-period rate/contract/employee status changes. Respect effective recurring allowances and **one-time** approved component facts; do not double-count one-time items across runs or recalc attempts.
- **Overtime:** only approved overtime is potentially payable, and the legally/employer-verified overtime compensation rule is needed before adding a monetary overtime line. Otherwise show approved minutes as `Needs Rate/Rule Review`, not an invented amount. Leave stays as source facts; absence requires explicit confirmed absence or the proper approved unpaid-leave treatment. Never turn missing punch into payroll deduction automatically.
- **Deductions:** Phase 05 recorded deductions remain candidates requiring legal/HR authorization and source evidence. The gross-income calculator must not reduce net pay merely because the record exists.
- **Leave exit settlement:** carry `Outstanding / Identified / Verified Payable / Actually Paid` facts distinctly. Do not automatically debit leave balance or show a paid settlement because an HR administrative movement says `Settlement`.
- Source attribution on every line: source type, logical source ID, effective period, calculation inputs, decimal amount, employee category and whether statutory interpretation remains pending. Immutable draft snapshot on every controlled recalculation/revision; do not retain stale gross after upstream source changes.

**3.3 Backend**
- Minimal CQRS handlers and validators to create period/run, preview/generate draft, get employee breakdown, recalculate a draft, list runs. Use module-owned transactions/idempotency keys/uniqueness and handle same-run concurrent operations. Read Compensation/Attendance/Leave through their **existing HRMS interfaces**; avoid new generic microservice/event bus for same-module facts.
- Must never overwrite `EmploymentContract`, `CompensationRecord`, `CompensationComponent`, `AttendanceRecord`, `LeaveBalanceMovement`, or `StaffLifecycleRecord` from a payroll recompute. All corrections to those source facts follow **their authoritative existing commands and audit**, then recalculate the draft.

**3.4 Frontend**
- Introduce `/hrms/payroll` as a guarded workspace item (actual existing menu naming may differ). Include **Payroll Periods/Run list**, **Draft Run detail** with overall employee count/Needs Review, employee breakdown, errors, amount composition, and controlled Recalculate; reuse existing HRMS layout/tokens. Add a restricted Payroll summary in HRMS Overview **only if existing dashboard standards allow it**; don't leak payroll to generic HR viewers.
- Show at least `Base earnings`, `Recurring allowances`, `One-off earnings`, `Approved overtime — pending rule if applicable`, `Payroll input deductions — pending validation`, and `Gross earnings`. Tax, insurance, net and Paid remain visibly **pending**.

**3.5 Focused tests**
- Monthly, daily and hourly with independent unit semantics; partial employment month; overlapping effective-rate segments; future-dated rate not applied early; paid vs unpaid leave; weekend/holiday schedule; DST/overnight; approved vs recorded overtime; incomplete punch not absent; recurring/one-off only once; duplicate requests; scope cross-tenant/branch/employer; future/past run stability; missing source data flags; unauthorized views.
- One real frontend-to-backend draft run smoke path. Record the exact used test DB; no destructive operations on `SCRIPE_SHARED`.

**Sprint 01 release gate:** real DB persistence and API-backed UI with coherent source-derived gross / explicit exceptions, no fictitious statutory amounts, idempotent draft regeneration and pay confidentiality. Mandatory failure => fix narrowly or mark `BLOCKED`, do not proceed to Sprint 02.

**Report:** `docs/hrms/phase-06/SPRINT_01_PAYROLL_FOUNDATION_REPORT.md`.

---

## 4. Sprint 02 — Egyptian Statutory Tax, Insurance & Withholdings

### Goal

For **verified, applicable Egyptian private-sector categories**, the run computes auditable employee statutory withholdings and employer contributions using date-effective verified tax/insurance policy, reconciles them to gross earnings, and labels genuinely unresolved employee cases **Needs Review**. No VAT, customer invoices, other-country tax support, government filing or bank API.

### Mandatory legal source gate before code

- Complete `EGYPT_PAYROLL_STATUTORY_RULES_2026.md` with real primary references and **applicability**. Validate any 2026 wage-tax amendments and 2026 social-insurance contribution parameters, tax-year/YTD handling, monthly calculation and tax form semantics. Get authoritative worked examples or independently derived cases vetted against official materials.
- If legally relevant figures cannot be verified or applicable policy is ambiguous, **do not invent rates**. Mark the affected statutory calculation and Payroll run `RequiresReview`. Implement any verified subset and report missing coverage; a fully compliant production acceptance cannot be claimed.

### Minimum capabilities

1. **Typed, small statutory calculators**, not a general rule engine; versioned validated rule rows/config with an effective period and official provenance. Explicit mapping per employee for income-tax status/insured status/employer and any relevant approved exceptions.
2. **Taxable income calculation:** distinguish taxable/non-taxable compensation categories **only when legally established**; respect eligible deductions/reliefs and annual/YTD accumulation and actual tax-period rules. No universal tax-on-gross or fixed monthly scalar.
3. **Insurance wage calculation:** determine relevant insured-salary basis and 2026 official limits **only for applicable insured workers**. Compute employee withholding and separate employer contribution with verified effective rates. Do not assume EGP 2,700/16,700 are tax exemptions, salary minimum/maximum, or employee contribution amount.
4. **Other recorded deductions:** include only if supported by explicit employee/HR authorization and legality, no automatic penalties from lateness/absence or unresolved leave. Show reason and source, limit validation, and correct repeated/one-off treatment.
5. **Payroll equation:** per employee `NetPayable = GrossEarnings - EmployeeStatutoryWithholdings - OtherLegallyAuthorizedDeductions +/− DocumentedCorrections`, using verified line-level classification and money rounding. **Employer insurance is an employer expense, not employee deduction.** Preserve net reconciliation down to line items, tax year and source version.
6. **Employee + run exceptions:** no National ID/insurance status/authoritative tax treatment? `NeedsReview` with useful action; no fake zeros, permissive approvals, silent exemptions or misleading compliance badges. Distinguish `not subject to insurance (evidenced)` from `insurance details missing`.
7. **Historical calculation invariants:** 2025 vs 2026 effective rule dates, midyear joiner, multi-earning one-time tax treatment, employee whose wage exceeds insured maximum, employee under minimum where applicable, variable basis without verified insured-wage mapping, prior payroll YTD, end-of-year adjustment scenarios as in scope. Do not re-run old tax rules on finalized historical runs.
8. **Security:** independent permissions for `payroll.view`, `payroll.calculate`, `payroll.view-sensitive` / existing provider equivalents, `payroll.approve` to come in Sprint 03, and scoped per-employee payslip retrieval. Employee Identity linking alone never grants someone access to another worker's payslip.

### Verification

- Real PostgreSQL integration tests for persisted rules/runs and concurrency. Golden-vector **hand-computed** expected amounts derived from verified primary source examples (do not copy calculations from implementation). Include precise boundary date/rate, high/low insured-salary, annual/YTD cumulative, employer/employee split, rounding, withholding prohibition on unsupported deductions, unknown classification blocking finalization, unauthorized salary/tax leakage, cross-tenant/branch scope.
- Tax-rate accuracy and classification must be separately verifiable; do not use tests that assert against the same formula they are meant to test.
- UI shows line-by-line **Gross / Taxable / Insured / Employee Insurance / Income Tax / Other Authorized Deduction / Employer Contributions / Net**, each clearly explained; sensitive details masked and access-gated.

**Sprint 02 release gate:** statutory rule provenance and effective dates evidenced, application to permitted employee categories correct, arithmetic and privacy validated, all unresolved legal/employee cases flagged and prevented from misleading finalization. If mandatory legal source cannot be verified: **`BLOCKED — LEGAL VERIFICATION`**, no auto-advance to Sprint 03; report precise missing authority/interpretation rather than claiming acceptance.

**Report:** `docs/hrms/phase-06/SPRINT_02_EGYPT_STATUTORY_PAYROLL_REPORT.md`.

---

## 5. Sprint 03 — Payroll Review, Finalization, Payslips & Payment References

### Goal

A properly permissioned Payroll operator can review a fully and lawfully calculated run, resolve/categorize exceptions, approve/finalize an immutable period snapshot, generate a confidential per-employee payslip, and record payment **evidence/reference** without pretending to move money or complete government submission.

### Workflow — simple and governed

1. **Draft / NeedsReview / ReadyForApproval / Finalized** (use equivalent existing states if already present). No arbitrary multi-stage approval designer. Separate right to prepare vs right to finalize, following existing permission architecture; any separation-of-duties company rule must be explicit, not accidentally bypassable.
2. Finalization must recheck: employee and run scope; no unreviewed statutory classification; missing rate/insured wage or source contradictions; one-off duplication; leave settlement status; unresolved attendance/approved overtime; period date; HRMS source versions; tenant/employer approval authority. **A changed source since draft generation must cause controlled recalculation or conflict, not silent acceptance.**
3. **Atomic immutable snapshot** per employee and period: full explanation lines (sources+versions), employer, wage basis, gross, taxable, insured, statutory withholding, legal deductions, net, employer liabilities, calculation-rule versions/effective date, approved actor/time and period. Approved results cannot be overwritten by later changes to contracts, rates, attendance, leave or tax parameters.
4. **Corrections:** fix an unfinalized draft by recalculation. After finalization, use an explicitly linked **next-period adjustment/correction run** or accepted repo adjustment mechanism with provenance and approvals; never directly edit/delete a finalized calculation, never automatically re-finalize.
5. **Payslip:** secure screen + print/download using existing PDF/document export solution only if present; if no safe PDF facility, a permissioned printable payslip with the required fields is acceptable and report PDF export as a bounded non-blocking follow-up **only if export isn't a mandatory product acceptance requirement in current repo**. Do not claim PDF exists when it doesn't. Include period, employer, employee code, wage basis, earnings/withholdings, net payable, date, no National ID or bank secrets unless required and authorized. Use `DocumentMediaId` session restrictions for generated private export artifacts when used.
6. **Payment tracking:** show `NotReported / PaymentReported / Reconciled` (or minimal repo equivalent) as a separate factual status from Payroll finalization. A user-submitted bank transfer reference **is not verified payment**. If Finance exposes an **existing** valid payroll disbursement contract, use it via logical contract without direct DB access; otherwise record an audited, restricted **operator-supplied external reference** and label it `Unverified`, not `Paid`/`Settled`. No bank transfer or payment gateway/Finance posting invented in this phase.
7. **Final settlement:** include verified payable termination components/unused leave *only with documented HR entitlement provenance*, legally verified valuation and authorized approval. Outstanding leave days **never** become cash-paid just because Phase 04 reduced or tagged a balance. If evidence is insufficient, `NeedsReview`, do not eliminate liability or fabricate a payout. No full severance/redundancy law engine.
8. **Exports and privacy:** scoped payroll-run summary and employee payslips (restricted CSV/Excel/PDF only if supported by current stack). The general HR Dashboard remains aggregate-only and permission-safe. Employee self-service portal, automated bank file formats, tax authority submissions and Finance ledger integrations beyond existing typed contract are deferred.
9. **Negative/error UX:** unauthorized forbidden, partial employee exception list, error details without PII, duplicate finalize, network retries, already finalized run, tenant branch mismatch, stale approval, conflicting legal rules, no verified tax rule. Help the authorized operator correct inputs without permitting insecure overrides.

### Sprint 03 tests

- Draft → review → finalized E2E (real backend/DB/browser), duplicate finalize idempotency, parallel approval race, source changes between draft and approval, immutable finalized amounts after upstream compensation/attendance edits, per-employee payslip content/protection, unauthorized role and other tenant, correct employer/branch, authorized vs operator-reported payment, correction/adjustment linkage, final settlement cannot erase outstanding leave liability. Real browser screenshots/evidence only if captured.

**Sprint 03 release gate:** production-safe finalize invariants, accurate employee net calculations for verified categories, immutable snapshots, permissioned payslip, no unsupported `Paid` or compliance claims, linked adjustments, real frontend/back/database smoke. If mandatory tax/insurance legislation is unresolved, **do not finalize or claim production-ready**.

**Report:** `docs/hrms/phase-06/SPRINT_03_PAYROLL_FINALIZATION_REPORT.md`.

---

## 6. UI/UX execution scope — Nexus only

```text
HRMS
├── Overview                            /hrms                    [existing; payroll figures restricted]
├── Employees                           /hrms/employees          [existing]
│   └── Employee Profile               /hrms/employees/[id]
│       ├── Overview / Employment / History / Contracts      [existing]
│       ├── Attendance / Leave / Documents / Compensation    [existing or preserved]
│       └── Payroll / Payslips                              [new or link to payroll; permissioned]
├── Schedules / Attendance / Leaves / Compensation           [existing]
└── Payroll                            /hrms/payroll            [new minimal workspace]
    ├── Payroll Periods / Runs
    ├── Run Review (employee rows and exception states)
    └── Payslip Detail (restricted)
```

Do not hardcode this navigation if the existing menu provider has a different canonical pattern. Use the existing HRMS sidebar/menu provider, permission/feature gates, naming and component styles.

**Workflow details:**
- Period select → generate/recalculate draft → employee breakout → tax/insurance breakdown → review exceptions → approve/finalize → payslip/print → (optional) record external payment reference.
- Operational labels explicitly distinguish `Base Rate`, `Gross Earnings`, `Employee Deductions`, `Employer Contributions`, `Net Payable`, `Payment Reference (Unverified)` and `Actually Reconciled (only if authoritative)`.
- Show Monthly/Daily/Hourly basis as entered; do not invent monthly equivalence. Multi-branch or legal employer selector only when existing Organization model actually supports scope.
- Persistent review flags for missing contributions/tax status, disputed leave, incomplete punches, unapproved overtime, missing compensation history, possible 2026 regulation changes. Meaningful action to navigate to authoritative source record.
- Small responsive tables with safe drill-down, RTL numeric formatting correctly presented, mobile cards/scroll for wide payroll rows. Do not leak banking identifiers in UI or errors.

---

## 7. Tests, migrations and evidence — non-negotiable

**After every sprint**, run the real repo commands that exist. Do not claim actual verifications from this instruction alone. Minimum categories:

- .NET build targeted HRMS/API and final solution build (collect exit code, warning/error counts).
- HRMS unit + application + PostgreSQL integration tests on isolated scratch/test DB including **data-bearing upgrade**; no destructive DB operations on shared `SCRIPE_SHARED` or production. Test legacy Phase 01–05 migration compatibility and confidential records preserved.
- TypeScript `tsc --noEmit`, frontend lint, scoped Vitest, production build, focused browser smoke on live frontend+backend with permitted/restricted actor. Record skipped tests and reasons.
- Provider-specific EF migrations for **PostgreSQL / SQL Server / Oracle** only when schema changes. No SQL syntax copied between providers; no rewriting past applied migrations. Mark SQL Server/Oracle **NOT RUNTIME VERIFIED** if no engines available. No no-op migration.
- `git status --short`, change list, no unauthorized commits/pushes.
- Security: cross-tenant, legal-employer/branch, unauthorized salary+tax+social-insurance access in **API list/detail/history/payslip/export**, PDF download/session, unsafe generic Media ID reference, stale Query Cache exposure on tenant change.
- Monetary reconciliation: line sum equals gross; gross minus employee deductions yields net to documented rounding tolerance; employer contributions only in employer liabilities. Golden vectors tax/insurance from official verified expectations; year boundaries; mixed wage basis; approved overtime; paid/unpaid leave; retroactive adjustments; missing data blocks finalize.
- Regression: StaffMember employee codes, Phase 02 employment/contracts/confidential documents, Phase 03 overnight attendance and approved overtime, Phase 04 leave reconciliation/retention/settlement, Phase 05 source-of-truth and wage-basis non-normalization, Nexus light/dark + EN/AR + responsive. Don't re-run unrelated massive suites repeatedly without a concrete signal.
- No secrets or real employee PII in screenshots, fixture documents, evidence artifacts, console logs or source files. Use synthetic data in isolated testing.

**Acceptance matrix (must attach evidence, not just PASS labels):**

| Gate | Requirement |
|---|---|
| P6-01 | Actual HRMS/Finance contract ownership and compensation vs contract source truth reconciled; prior phases unchanged. |
| P6-02 | Period/run scope and effective dated eligibility correct; uniqueness, idempotency, concurrency controlled. |
| P6-03 | Monthly/Daily/Hourly gross computation accurate with applicable schedule/employment changes; no assumed universal conversions. |
| P6-04 | Allowances and one-offs included once; incomplete attendance and unapproved overtime never trigger fictitious payments/deductions. |
| P6-05 | Egypt tax statute, insurance rule sources, applicability, versions and effective dates evidence-backed; review cases fail closed. |
| P6-06 | Gross/taxable/insured/employee tax+insurance/employer insurance/other deductions/net reconciled with golden vectors. |
| P6-07 | Financial & employee details confidential; tenant, branch, employer and API IDOR guarded, including exports and payslips. |
| P6-08 | Draft recalculation safe; finalized payroll immutable under source changes; adjustments separately tracked. |
| P6-09 | Review/finalize governed by permissions, controlled exceptions and audit; no double-finalize or unseen source drift. |
| P6-10 | Payslips true to approved snapshots and secure; payment reporting never masquerades as verified disbursement. |
| P6-11 | Actual Nexus EN/AR+RTL, Light/Dark, responsive and real API-backed UX verified; no fake dashboard data. |
| P6-12 | Safe PostgreSQL migrations/integration verified; SQL Server/Oracle evidence honestly classified; git state preserved. |

**Mandatory blocking issues:** legal rates/classification unverified for employee cohort included as finalizable; material salary privacy breach; data-loss migration; taxes/insurance incorrectly treated as zero; incorrect net/gross reconciliation; duplicate one-off payout; payroll finalization without authorization; retroactively edited finalized payroll; conflicting Finance/payment truth; unresolved tenant/employer isolation.

**Verdicts:** `ACCEPTED`, `ACCEPTED WITH NON-BLOCKING FOLLOW-UPS`, or `BLOCKED`. Say precisely whether accepted is **development baseline** or **production-enabled cohort**. `BLOCKED` if mandatory legal correctness or financial integrity cannot be proven. No '100% legally compliant' marketing claim from passing unit tests alone.

---

## 8. Required files, reporting and stopping conditions

Produce in the actual repository:

```text
docs/hrms/phase-06/
  SCRIPE_HRMS_PHASE_06_ANTIGRAVITY_MASTER_PROMPT.md  # this file
  PHASE_06_EXECUTION_NOTES.md
  EGYPT_PAYROLL_STATUTORY_RULES_2026.md
  SPRINT_01_PAYROLL_FOUNDATION_REPORT.md
  SPRINT_02_EGYPT_STATUTORY_PAYROLL_REPORT.md
  SPRINT_03_PAYROLL_FINALIZATION_REPORT.md
  PHASE_06_FINAL_ACCEPTANCE.md
```

At the end of each sprint, operator summary MUST say: built features/screens and changed paths; source-truth reconciliation; legal validation achieved/unverified; exact test commands, exit codes, passed/failed/**skipped** counts; PostgreSQL DB used + migration state; other provider runtime status; browser proof if available; safety/security evidence; git status, blocking/follow-up issues and next step.

**Do not fabricate legal values, claim a bank disbursement or governmental filing, hide skipped tests, call a unit test a DB integration test, or treat screenshot/design mockup as functional UI evidence.**

**Git controls:** preserve all user changes and staging; no branch changes/reset, commit, push, merge, PR or migration rewrite without explicit owner approval. Never run destructive migration tests on shared/production databases. Respect secrets and production security even if credentials are available.

### Execute now — no extra planning loop

1. Inspect only relevant accepted HRMS/Finance baseline and repo rules. Update one concise source-map note.
2. Implement **Sprint 01** end-to-end, verify, report. Fix confirmed blockers narrowly.
3. Establish verified official statutory rule table; implement **Sprint 02** only with legally defensible formulas. Verify, report. Stop if mandatory legal data cannot be established.
4. If green, implement **Sprint 03** end-to-end, verify including actual finalize and payslip restrictions, report.
5. Publish final evidence-backed Phase 06 acceptance report and **STOP**. Do not start another HRMS phase, rewrite prior features or make unauthorized Git changes.

**Success definition:** a working Egyptian private-sector Payroll system for the **explicitly verified eligible worker categories**, grounded in the actual SCRIPE HRMS facts, with secure audited gross-to-net calculations and immutable payslips — **not** a speculative tax calculator, not a new ERP, and not a collection of scaffolded pages.
