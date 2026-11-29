# SCRIPE HRMS — Phase 04 Master Execution Prompt
## Leave Management | 3 Sequential Sprints | Implementation-Ready Handoff

**Owner:** Antigravity implementation agent working inside the **existing SCRIPE repository**.  
**Mission:** Implement a genuinely usable **Egypt-first, industry-agnostic Leave Management** capability inside the **existing HRMS module**, extending the accepted Phase 01, 02, and 03 code. Complete Backend + Frontend + safe database migrations + tests + focused end-to-end smoke evidence in **three sequential sprints**. **Execute; do not stop at planning/scaffolding.**

**Phase 04 only:**
1. **Sprint 1 — Leave Types, Holiday Calendar & Annual Leave Balances.**
2. **Sprint 2 — Leave Requests, Decisions & Employee Profile Integration.**
3. **Sprint 3 — Schedule-Aware Counting, Attendance Reconciliation, Carryover & Reports.**

**Out of scope:** Payroll and monetary settlement, payroll deductions, statutory tax or insurance calculations, a general-purpose rule engine, multi-level approval designer, ESS portal, recruitment, performance reviews, device integrations, biometric features, and jurisdiction packs outside Egypt.

**Non-negotiable:** SCRIPE's current architectural governance, permissions, module ownership, and **Nexus Design System** override assumptions or invented implementations in this prompt. Prefer a narrow extension of actual code. **No overengineering.**

---

## 0. Baseline, precedence & bounded preflight

### Accepted baselines

- **Phase 01:** `StaffMember`, stable employee identity / `EmployeeCode`, branch/department/manager assignments, employee directory/profile, job catalog and legacy Staff Management compatibility.
- **Phase 02:** employment lifecycle, contracts, personal records, confidential documents, and permission-aware employee profile.
- **Phase 03:** `WorkSchedule`, `WorkScheduleDay`, `ShiftTemplate`, `StaffScheduleAssignment`, `StaffShiftAssignment`, `AttendanceRecord`, attendance correction, approved overtime, confirmed absence, and period attendance summary. **`StaffAvailability` is a separate legacy Venue/Scheduling concept and MUST remain untouched.**

Read (in order):
1. Active repo instructions (`AGENTS.md`, relevant nested instructions, SCRIPE backend/frontend architecture rules, available project skills).
2. `docs/hrms/phase-01/PHASE_01_IMPLEMENTATION_EVIDENCE.md`.
3. `docs/hrms/phase-02/PHASE_02_FINAL_ACCEPTANCE.md`.
4. `docs/hrms/phase-03/PHASE_03_FINAL_ACCEPTANCE.md` and the three Sprint 03 reports.
5. Existing HRMS entities/CQRS/controllers/repositories/migrations, HRMS frontend and Nexus components, existing Organization/Identity/Party/Media/tenant/branch/permission readers, and the actual Phase 03 date/shift/attendance conventions.

**Trust priority:** live checked-out code and existing governance rules for implementation facts; the accepted phase reports as evidence/history; this prompt for Phase 04 product scope. When paths differ, resolve them from repo and continue. **Do not invent APIs or claim nonexistent contracts exist.**

**Preflight: one bounded inspection, not a new enterprise audit.** Record `git status --short`, active branch/HEAD, current HRMS migration list and relevant readers. Determine whether leave/holiday primitives already exist anywhere in the platform, and whether HRMS is the correct owner. Reuse when owned/compatible; avoid parallel catalogs.

**Two small carry-forward checks, once, not a Phase 03 re-audit:**
- Phase 02 reported five applied migrations; Phase 03 reported nine after three new sprint migrations. Identify the real extra migration via repository files/EF history and record an explanation. **Never rewrite applied migrations or reset databases** just to reconcile a report.
- If confidential HR documents are referenced as leave attachments, verify the existing HRMS-authorized Media download path is enforced for the **exact document and employee**, and generic Media session creation cannot bypass ownership. Reuse the Phase 02 security mechanism; a confirmed unresolved cross-tenant/confidential file exposure is a blocker. Do not reimplement Media.

Preserve all unrelated local changes. **Never commit, push, merge, create PRs, change branches, hard-reset, or drop/recreate shared databases without explicit operator authorization.**

---

## 1. Architecture, security & design — mandatory

### Backend

- Extend existing `Scripe.Module.Hrms.Domain`, `.Application`, `.Infrastructure` and current Host/API registrations. Retain **Clean Architecture, AstraFlow CQRS, `Result<T>`/Result Pattern, FluentValidation**, module ownership, existing DI, and tenant-owned `hrms` schema.
- Follow existing audit/soft-delete/retention, concurrency, SecureId API transport and repository/reader conventions. No direct EF access to another module's `DbContext`; no cross-module foreign keys or navigation properties. Cross-module references via existing **logical IDs and authorized readers**.
- Use server-authoritative tenant ID, permitted branch scope, feature/edition/quotas and fine-grained RBAC/PBAC action checks for **every read, create, approve, reject, cancel, adjust, import/export and report**. `DirectManagerId` **never grants approval rights implicitly**. Authorized users may act only within the organizational scope they actually hold.
- Guard against IDOR: a valid leave request ID or staff ID must **not** bypass employee/tenant/branch access checks. Do not leak another tenant's presence via error messages.
- Store sensitive leave reasons and supporting documents with restricted projections and existing Media access contracts. An ordinary leave list should not expose medical diagnoses or raw confidential `DocumentMediaId`s. Do not collect unnecessary clinical details.
- Handle optimistic concurrency / atomic transactions at balance mutations and approval boundaries; retry or return a controlled conflict according to existing conventions. Do not make the frontend responsible for ledger correctness.
- Generate provider-specific HRMS EF migrations for **PostgreSQL, SQL Server and Oracle** in the repository's existing pattern. Runtime-test PostgreSQL safely; mark unavailable provider engines **NOT RUNTIME VERIFIED**.

### Frontend

- Follow **`View → ViewModel (hook) → Repository → Service → IApiService → HTTP`**; existing TanStack Query/Zustand/DI conventions, actual module API endpoint registries and typed DTO-to-domain mapping. **No `fetch()`/axios in views and no duplicate data-layer architecture.**
- Use the existing **Nexus semantic tokens** (`bg-nx-ground`, `bg-nx-surface`, `border-nx-line`, `text-nx-ink`, etc.), `@core/ui/*`, shared dialogs/tables/forms, appropriate accent contrast and existing `@core/crud` only where suitable. **No alternate HR theme, improvised colors, generic CRUD dumps, resting-shadow-heavy cards, or new component library.**
- Accessible, compact operational UX: EN/AR locale parity; LTR/RTL; light/dark; desktop/tablet/mobile (~390px); empty/loading/validation/forbidden/error states; keyboard navigation; safe submit/disabled/loading feedback; meaningful field labels.
- Actual API-backed data and permission-aware actions. No mock balances or fabricated success metrics in production views.

### Core date semantics

- **Leave is based on local calendar business dates, not an arbitrary count of UTC 24-hour intervals**. Follow actual Phase 03 schedule/shift timezone and business-date convention (Egypt/Africa-Cairo only where that is the approved tenant/branch convention), including overnight shifts and DST. An overnight shift belongs to the established **scheduled business date**.
- Calculate leave days using the employee's **effective-dated** work schedule and shift overrides, rest days and relevant authorized public-holiday entries. Changes to future schedules must not silently rewrite already approved/historical charged days.
- Persist the **chargeable day count / applicable date breakdown at approval** (or a technically equivalent immutable approved decision snapshot) so future policy changes do not silently alter past balances.

---

## 2. Egypt legal baseline — verify, do not guess

This is an **Egypt-first private-sector product**. Law 14/2025 has applicability limits; do not mark every tenant or employee statutorily covered without validating the context. Company policies may be more generous but must not silently undercut the applicable statutory minimum.

**Primary verification source:** Official Gazette / Egyptian Tax Authority-hosted text of **Egyptian Labour Law 14/2025**:  
`https://portal.eta.gov.eg/sites/default/files/2026-03/law.no_.14.of_.2025.pdf`  
See especially leave **Articles 124–131**, including Article 124 (annual leave eligibility/tiering and rest/official holidays), Article 125 (taking leave, periodic balance/cash-equivalent settlement), and Article 128 (casual leave). Check applicable amendments, implementing decisions and current requirements before encoding rules. Ministry of Labour legislation index: `https://www.labour.gov.eg/en/laws-and-legislations`.

**Requirements for implementation:**
1. Capture a short **legal decision table** in the Sprint 1 report: rule, source/article, applicability, effective date, validated input fields, expected behavior and tests. In cases needing a legal or HR interpretation that is not established by the available code/authoritative source, **do not invent an automatic entitlement rule**. Provide a controlled, auditable HR entry instead and record the limitation for legal validation.
2. Annual leave baseline: handle where applicable the law's annual tiers (15 days in first year; 21 from second; 30 for eligible 10-year service or over-50 cases; 45 for specified disability/dwarfism categories), the six-month condition for partial-year entitlement, and applicable special +7 days only with **verified eligible category designation**, not guesswork. Prior service years need a validated/authorized input rather than being inferred from current hire date alone. Verify each detail against primary law before shipping.
3. **Casual/emergency leave** is not an extra free annual balance: where law applies, the statutory casual allowance (up to seven days/year and up to two consecutive days per incident under Article 128) draws from annual leave, but any other legally distinct leave in the same article (e.g., a paid childbirth-day entitlement) must **not** be charged to annual by default. Never conflating types is a hard acceptance gate.
4. Sick, maternity, exam/study, special, unpaid, etc. are **distinct categories** with their own eligibility/required evidence; **do not apply the annual entitlement formula to all types**, invent universal fixed balances or calculate statutory sick pay/compensation in Phase 04. Allow administrative recording under verified category-specific rules without creating payroll effects.
5. Preserve the Article 125 obligation for settlement of annual leave balance or cash equivalent at the applicable period (not more than three years), and termination implications, as **HR obligations/records or due indicators**; **DO NOT automatically forfeit leave, pay cash, or create salary entries**. Carryover is not unlimited automatic rollover for every category. Determine when accrual/carryover/splitting restrictions apply before implementation.
6. **Official public holidays are not interchangeable with leave requests.** Use an existing reliable holiday source/calendar if present; otherwise provide minimal tenant/year holiday date maintenance authorized by HR. Do not hard-code permanent Islamic/variable holidays from guesswork, and do not add a third-party holiday API dependency.
7. Keep statutory rule references and assumptions visible to authorized HR admins/technical documentation; do not claim certified legal compliance without external legal confirmation.

Avoid a general legal policy DSL, per-country engines, employee demographic disclosure or dozens of tenant-configurable formula knobs. Implement the **smallest testable Egypt-oriented calculation service** compatible with current architecture, with legally necessary inputs and allowed company-benefit override only.

---

## 3. Sprint 1 — Leave Types, Holidays & Balances

### Outcome

HR can configure/read practical leave types, know which leave deducts which balance, view annual leave opening/current balances and authorized adjustments, and maintain holiday dates needed for date-accurate counting.

### Required behavior

1. **Leave types**: maintain an appropriate tenant-owned catalog with recognizable labels and a simple status and charging behavior. Provide sensible Egypt-oriented entries: `Annual`, `Casual` (draws **Annual**), `Sick`, `Maternity`, `Unpaid`, `Study/Exam`, `Special/Statutory` as validated. Avoid separate balances for every category unless legally/business required. Prefer bounded, stable seed/upsert over duplicate types or complicated tenant-specific rule builders. Leave catalog records must preserve historical references when inactivated.
2. **One annual balance concept per employee/leave year**: support lawful entitlement, imported **opening balance**, approved leave debits, manual adjustments (actor/reason/date), and optional earned/carryover/settlement transactions **only as needed**. Maintain **inspectable provenance**; do not implement a full event-sourcing engine. Use an append-only balance movement/history or an equivalent existing platform pattern; **no single un-audited editable `RemainingDays` field**.
3. **Simple entitlement**: safe year-by-year Egypt-first annual entitlement calculation based on verified information and source rule. Explicit company entitlement must be at least the applicable statutory requirement. Only authorized HR can change benefit overrides/opening balances, with reason and audit. **If eligibility cannot be established from validated data, avoid producing an authoritative invented number**; show requires review and allow an approved opening/adjustment path.
4. **Holiday calendar**: reuse existing module-owned authoritative public holiday calendar if available, otherwise bounded tenant/year list with date, display name, optional scope when existing organization conventions require it, and permissions. No automatic recurring religious-date formulas. Avoid duplicates and maintain effective historical meaning.
5. **Precision**: choose a simple consistent unit (normally day with an exact or decimal representation if existing conventions require it), avoid floating-point balance drift. Default to whole working-day leave; only implement half-day/partial-day leave if already supported by stable schedule/leave components without broad new complexity. State the supported granularity clearly.
6. **Employment eligibility**: no leave charged outside valid employment dates, across another tenant, or on improperly authorized employee records. Respect `PendingStart`, `Active`, `Ended` and existing effective-dated lifecycle rules.
7. **Frontend**: minimal **HRMS → Leave Management** entry with clear **Leave Types & Balances** views or compact settings tabs; employee-profile **Leave Balance** card/link where appropriate. Enable authorized opening-balance adjustment with visible audit/history and actionable errors.

### Sprint 1 acceptance gate

- Leave types seeded/upserted once; casual type charges annual; sick/maternity/unpaid never silently debit annual.
- Same-tenant/branch authorization; restricted adjustment permissions; historical staff preservation.
- Correct annual entitlement representative tests (new hire, six-month boundary, second year, 10-year credited service, age 50 threshold, protected legal categories only if verified and authorized inputs exist) and safe handling of unknown inputs.
- Holiday date override/duplicate checks; balance adjustments immutable or fully auditable; repeated adjustment command does not double-credit.
- Backend/domain tests, safe migrations, frontend type/lint/tests/build and focused real UI checks completed as feasible.

**Output:** `docs/hrms/phase-04/SPRINT_01_LEAVE_TYPES_AND_BALANCES_REPORT.md` and progress summary. If and only if mandatory acceptance gates pass, proceed to Sprint 2 automatically.

---

## 4. Sprint 2 — Leave Requests, Decisions & Employee UX

### Outcome

A permissioned HR operator can create a leave request on behalf of an employee, review pending requests, approve/reject/cancel and see clear balances with trustworthy audit/history — **without** building an ESS or workflow engine.

### Required behavior

1. **Request data**: stable ID and tenant/staff/type, inclusive start/end dates, optional narrowly relevant reason, optional protected evidence document reference, creator, timestamps, calculated duration preview, actual approved charge, status and decision metadata. Validate date ordering, employee/employment eligibility and same-tenant references.
2. **Minimal states**: `Pending`, `Approved`, `Rejected`, `Cancelled`. Enforce valid, explicit transitions. One authorized decision actor; no approval chains/escalation framework. A direct manager may approve only if independently authorized **and within scope**. The employee does not need an `Identity` login.
3. **Overlap**: reject overlapping Pending/Approved requests for the same employee where their dates collide (unless documented source exceptions are justified); prevent duplicate button submissions and stale decision races; no cross-employee or cross-tenant confusion.
4. **Balance semantics**: Pending leaves **must not debit the authoritative balance**; approval debits **exactly once** and atomically; rejection does not debit; cancelling approved leave reverses **exactly once** with linked reason/audit and appropriate date/attendance reconciliation; cancelled/rejected requests cannot be re-approved by a stale command. Reject insufficient balance by default unless a **specific existing authorized override** and verified lawful policy explicitly allow otherwise. Concurrency tests must prove simultaneous approvals cannot overspend balance or double debit.
5. **Review & evidence**: simple `LeaveRequest` list with status/type/employee/date/charge, filters and bounded pagination. Side panel or detail dialog displays legal/chargeable breakdown, current available balance, requests overlap and necessary minimal supporting evidence (via existing protected Media patterns). Restrict private reasons and documents by backend permission, not presentation hiding.
6. **UI**: `/hrms/leaves` or an existing canonical route matching current HRMS conventions; **Requests**, **Balances**, and optionally **Types & Holidays** tabs for administrators; concise **New Leave Request**, **Approve / Reject / Cancel** dialogs, confirmation for irreversible decisions, responsive list and mobile cards as existing design dictates; employee profile `Leaves` tab/history. Do not create separate generic CRUD pages for every low-level table.
7. **Compatibility**: existing profile tabs, Phase 03 attendance, schedules and `StaffAvailability` must remain intact. Do **not** manipulate punches or confirmed absence records silently during approval in this sprint; full reconciliation comes in Sprint 3.

### Sprint 2 acceptance gate

- Create pending → approve; pending → reject; pending/approved → cancel; invalid/stale transitions rejected.
- Approval by permission + scope, not manager link; unauthorized user cannot view other branches' requests or medical/supporting documents.
- Balance changes exactly once, cancellation reversal once, idempotent retry, simultaneous approvals for two requests consuming same limited balance.
- Overlap and duration validation; secure employee/document resolution; employee login not mandatory.
- Real user flow via frontend and backend plus all relevant tests with accurate pass/fail/skip evidence.

**Output:** `docs/hrms/phase-04/SPRINT_02_LEAVE_REQUESTS_AND_APPROVALS_REPORT.md`, progress summary, then Sprint 3 only if gates pass.

---

## 5. Sprint 3 — Schedule-Aware Days, Attendance, Carryover & Reports

### Outcome

Approved leave is reflected accurately in the existing schedule/attendance context, HR can view usable leave reports, and annual opening/carryover/settlement records are traceable without monetary Payroll logic.

### Required behavior

1. **Day counting**: compute chargeable leave working dates from the employee's effective work schedule and dated shift overrides established in Phase 03; exclude weekly rest days and relevant official public holidays where applicable. Count **business dates** rather than UTC duration. Prevent overnight shift double-charge; handle schedule changes during the requested period; no schedule => do not guess weekdays—show a clear validation/review outcome or use a previously approved documented fallback.
2. **Date breakdown and history**: return date-by-date preview and persist approved charged-day total/breakdown or equivalent immutable decision snapshot; ensure revisions to schedules, holidays or employment after approval do not silently alter past balances. If a historical correction is necessary, use a deliberate permissioned audit action; no retroactive silent recalculation.
3. **Attendance reconciliation**: approved leave must prevent a scheduled day from being automatically labeled absence in the Phase 03 summary. Distinguish `Approved Leave` from `Present`, `Incomplete`, `Confirmed Absence`, `Rest Day` and `Holiday`. **Do not delete/change raw punches or overwrite a confirmed absence automatically.** If approved leave conflicts with an explicit confirmed absence or existing attendance/shift facts, surface a controlled conflict requiring an authorized reconciliation/correction and preserve both histories. Pending and rejected leave have no attendance effect.
4. **Year-end and carryover**: support minimal **authorized, auditable opening balance, carryover, manual adjustment, and settlement recording** appropriate to the validated annual leave rule. No silent forfeiture, auto-expiry, unlimited carryover, or automated cash payout. Treat settlement record as a non-monetary HR fact/handoff to later Payroll when needed; **do not calculate cash equivalent**.
5. **Cancellation after approval**: reverse leave debit once; update the attendance overlay safely; never silently restore a formerly conflicting confirmed absence or modify punches. Always preserve actor, reason, timestamps, original approval state and balance movements.
6. **Reporting**: HR view of balances, year/filter, requests by status/type, upcoming approved leave, low/negative/needs-review balances, year-to-year adjustments/carryover and date-period summary. Enforce server-side tenant/branch scopes, bounded pagination and accurate query performance; use existing shared export only if established, with redacted/protected fields.
7. **UI polish & integration**: add/finish a coherent Leave Workspace with compact summary cards, Requests / Balances / Calendar or Holiday Settings where warranted, actionable approval queue and employee profile history. Attendance daily/period views show `On Approved Leave` rather than `Absent` when appropriate. Existing Nexus tokens, internationalization, accessibility and mobile responsiveness are mandatory.
8. **Use live integrations**: show one complete scenario using an active employee with an assigned work schedule, rest day, holiday, an approved multi-day leave, and attendance summary with consistent chargeable days. A mocked DTO-only test does **not** satisfy the integration gate.

### Sprint 3 acceptance gate

- 5-calendar-day request overlapping a weekly rest day/holiday charges only legally applicable working dates; same employee with a different shift pattern yields the appropriately different result.
- Correct overnight/DST and schedule effective-date behavior; no double counting.
- Approved leave overrides automated absence classification but does not silently destroy punches/confirmed absence; genuine conflicts require explicit handling.
- Carryover and adjusted balances retain provenance; cancellation / repeated approval / concurrent approvals never double charge or refund; no accidental Payroll/finance transactions.
- Branch-/tenant-scoped list, detail, reports and exports; comprehensive regression of Phase 01–03 key flows; full responsive EN/AR/RTL/light/dark acceptance.

**Output:** `docs/hrms/phase-04/SPRINT_03_LEAVE_ATTENDANCE_AND_REPORTS_REPORT.md` and final consolidated Phase 04 acceptance report.

---

## 6. Implementation design limits — keep it small

- **Minimum viable domain concepts**, only if missing from the current code: simple `LeaveType`, `LeaveRequest`, an auditable **annual leave balance movement** record (or correct existing equivalent), plus a small holiday-date resource only if an authoritative calendar does not already exist. A dedicated derived read model/materialized balance is permitted only with a measured need. Do not automatically create `LeavePolicy`, `LeaveAccrualSchedule`, `LeaveApprovalFlow`, `LeavePeriodClose`, `LeaveSettlementInvoice`, `LeaveBalanceSnapshot`, etc. as standalone subsystems without demonstrated necessity.
- **No custom rules language, approval workflow engine, policy builder, background auto-settlement, payroll cost accounting or multi-country abstractions**. Prefer small explicit methods, enums and guard clauses following established code.
- Do not interpret lack of attendance punches as absence. Do not auto-edit historical confirmed absences. Leave requests from an HR operator must work even if no Identity user exists for the employee.
- Leave requests remain HRMS-owned; Organization owns topology, Identity owns login/access, Media owns storage, Party/Contacts owns canonical person data. Reuse cross-module readers/permissions; no mirrored tables or physical cross-module FKs.
- Use existing `EmployeeCode`, internal staff GUID and secure API ID conventions; don't regenerate employee IDs, reorganize existing job/contract models, or add salary/financial fields to leave balances.
- All backend permissions must align with actual permission provider/feature gate naming; add only small `leave-types`, `leave-requests`, `leave-balances`, `leave-holidays`, `leave-report` actions if equivalent permissions do not already exist. Do not give managers blanket cross-branch visibility.
- Be explicit about supported granularity (whole days by default), partial entitlement eligibility, historical corrections and records retention. If something legally unresolved remains, constrain behavior safely and report it; never silently encode guesses.

---

## 7. Mandatory verification, privacy and database safety

**For each sprint:**

1. Backend affected-project build, targeted HRMS Domain/Application tests and relevant integration tests; report **passed / failed / skipped** numbers. Run a real PostgreSQL scratch DB integration test for migrations, uniqueness and concurrent balance/approval invariants. Existing shared/production data must not be destructively modified.
2. Migrations: compare current EF migration history before any additions. Generate/check **PostgreSQL, SQL Server and Oracle** provider-appropriate migration artifacts; PostgreSQL clean-install AND upgrade with preserved Phase 03 data/fixtures. Real engine not available -> label `NOT RUNTIME VERIFIED`, never `PASS`.
3. Frontend scripts actually present in the repo: TypeScript, scoped lint, HRMS tests, production build. Browser smoke against a real backend for the sprint's core HR actions. When unavailable, say `NOT VERIFIED` and whether acceptance is blocked; do not manufacture screenshots.
4. Negative security paths: unauthorized staff/branch read, different-tenant leave type/holiday references, non-authorized balance adjustments/approvals, confidential supporting documents and request reasons; API/DTO projection checks not just UI hiding.
5. Temporal/business tests: fresh hire, year boundary, holiday/rest-day overlap, overnight shift, missing schedule, casual leave draw from annual balance, simultaneous approval, repeated submit, cancellation/rejection and no debit, attendance conflict and schedule-change historical determinism.
6. Stability: legacy `StaffAvailability`, Phase 01–03 CRUD/routing/employee profile, attendance reports, preserved historical records, media download enforcement, locale parity and correct responsive states.
7. No claims of Egyptian-law certification, WCAG AAA, performance metrics or full multi-provider support without measured evidence.

**If a mandatory gate fails:** fix only a confirmed in-scope defect, rerun its tests and relevant regressions; if a genuine environment or architecture blocker remains, report `BLOCKED` with exact evidence and **do not automatically advance to the next sprint**. Do not restart a broad audit cycle.

**Commit policy:** never commit/push/merge/open PR, switch branches or reset worktrees without authorization. Keep evidence and source changes in the current working tree; state exact status and pending files.

---

## 8. Required reports and operator-facing updates

Create/update files under:

```text
docs/hrms/phase-04/
  SCRIPE_HRMS_PHASE_04_ANTIGRAVITY_MASTER_PROMPT.md  # this file
  PHASE_04_EXECUTION_NOTES.md
  SPRINT_01_LEAVE_TYPES_AND_BALANCES_REPORT.md
  SPRINT_02_LEAVE_REQUESTS_AND_APPROVALS_REPORT.md
  SPRINT_03_LEAVE_ATTENDANCE_AND_REPORTS_REPORT.md
  PHASE_04_FINAL_ACCEPTANCE.md
```

**After every sprint, provide the operator a visible progress update** (but no need to wait for confirmation when its gate passed) stating:

- Implemented backend/frontend/API/database changes and affected files.
- Which accepted Phase 01–03 models/contracts were reused and preserved.
- Actual UX paths exercised; screenshot paths only for screenshots actually captured.
- Exact commands, exit codes, pass/fail/skip counts, real DB migration names and current applied/pending count, provider status, browser evidence and authorization tests.
- Legal-policy interpretation table with sources/limitations for every implemented entitlement or carryover calculation.
- Defects found/fixed, known gaps, **ACCEPTED** or **BLOCKED** sprint decision and next step.
- Current branch/HEAD, `git status --short`, and confirmation no unauthorized Git operations.

Final report must cover:

| Gate | Mandatory evidence |
|---|---|
| L-01 | Staff + Leave Type + Holiday + Annual Balance ownership, tenant and branch restrictions |
| L-02 | Egypt applicability/annual/casual rules with primary-law citations and safe unverified cases |
| L-03 | Accurate year/opening balances/adjustments, audit, idempotency |
| L-04 | Request state machine, overlaps, permissioned one-step decisions |
| L-05 | Atomic approval debit, rejection/no debit, cancellation reversal, concurrent approvals |
| L-06 | Schedule/shift/holiday chargeable-days calculation incl. overnight and year boundaries |
| L-07 | Attendance overlay and explicit confirmed-absence conflict resolution |
| L-08 | Sensitive reasons/evidence documents and scoped API/list/report projection security |
| L-09 | Complete real UI flows, EN/AR/RTL, light/dark and responsive behavior |
| L-10 | PostgreSQL clean install/upgrade + SQL Server/Oracle migration status clearly distinguished |
| L-11 | P01–P03 legacy compatibility, no `StaffAvailability` regressions, no Payroll side effects |
| L-12 | Real tests/reports/known limits and no unauthorized Git/data operations |

**Final verdict:** exactly one of **`ACCEPTED`**, **`ACCEPTED WITH NON-BLOCKING FOLLOW-UPS`**, or **`BLOCKED`**. Mandatory tenant security, legal-balance correctness, attendance conflict safety and atomic approval cannot be labeled accepted without appropriate proof.

---

## 9. Start execution now

1. Perform the **single bounded preflight** and document only factual discrepancies that affect Phase 04.
2. **Implement Sprint 1** immediately; verify and report.
3. **Implement Sprint 2** if Sprint 1 mandatory gates passed; verify and report.
4. **Implement Sprint 3** if Sprint 2 mandatory gates passed; verify and report.
5. Produce the final consolidated acceptance report and STOP. **Do not begin Phase 05 Compensation/HR Reports, Phase 06 Payroll, or unrelated HRMS features.**

**Do the work inside the existing SCRIPE HRMS module, use the current architecture and Nexus Design System, and deliver working operational leave flows—not just entities, mock screens or documentation.**
