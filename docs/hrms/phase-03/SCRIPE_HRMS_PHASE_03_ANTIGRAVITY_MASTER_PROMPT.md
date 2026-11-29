# SCRIPE HRMS — Phase 03 Master Execution Prompt
## Working Schedules, Shifts & Attendance | 3 Sequential Sprints

**Role:** You are the implementation agent operating in the **existing SCRIPE monorepo**, not a greenfield project.

**Mission:** Deliver an operational, Egypt-first and industry-agnostic **HRMS Phase 03** in **three sequential, bounded sprints** using the accepted Phase 01/02 implementation. Implement backend, frontend, database migrations, tests, real user flows and written evidence. **Do the work; do not stop at analysis, scaffolding or documentation.** After EACH sprint write a report and tell the operator what was done, verified and remains, then move to the next sprint automatically **only if that sprint's mandatory gates pass**.

**Scope for Phase 03 ONLY:**
1. Sprint 1 — Working Schedules & Shift Templates.
2. Sprint 2 — Schedule/Shift Assignments & Attendance Recording/Import.
3. Sprint 3 — Attendance Policies, Corrections & Monthly Reporting.

**Absolutely NOT in this phase:** Leave Management, Compensation/Payroll, statutory salary deductions, recruitment, performance, employee self-service punch-in, biometric/GPS/face recognition devices, direct device integrations, AI rostering or a generalized rule/approval engine.

---

## 0. Accepted baseline, evidence and precedence

Phase 01 delivered Employee Core & Workspace: `StaffMember`, stable employee IDs and employee codes, job definitions/grades, organization links, direct managers, Employee Directory/Profile and original seven HRMS resources. Phase 02 delivered lifecycle/history, employment contracts, personal/government/bank/fitness records and employee documents. **Preserve all existing data, contracts, URLs and accepted functionality.**

Read, **in this order**, the current repository guidance (`AGENTS.md`, scoped instructions and architecture skills/docs), then:

- `docs/hrms/phase-01/PHASE_01_IMPLEMENTATION_EVIDENCE.md`
- `docs/hrms/phase-02/PHASE_02_FINAL_ACCEPTANCE.md`
- the current HRMS Domain/Application/Infrastructure/Host/API and frontend code and relevant tests
- the actual ownership/integration contracts of **Organization, Identity, Party/Contacts, Venue/Scheduling, Media, permission/feature gates, tenant/branch scoping, and any existing shared import/export or date-time primitives**.

Treat documents as intent/evidence, **the checked-out code as implementation truth**, and the repository's active governance/architecture rules as authoritative. If a named file/path differs, find its current equivalent, document the difference and continue; do not invent nonexistent APIs. Use the most recent accepted code and evidence, not older synthetic migration IDs from previous narrative reports.

**Bounded preflight (one pass, no broad audit):** record branch, HEAD, dirty worktree, actual module touchpoints and existing relevant schedule/attendance capabilities. Confirm that `StaffAvailability` currently serves staff availability for Scheduling/Venue; **it is not HR working schedules or attendance**. Reuse genuinely relevant components/contracts where correct, but do not redefine/break `StaffAvailability` or create a parallel employee source.

**Carry-forward security gate:** Phase 02 noted a possible direct generic Media download-session bypass for confidential HR files. Conduct **one focused negative-path regression check** against the real Media authorization path using a raw known `DocumentMediaId` without HRMS permission. If still exploitable, fix the smallest necessary ownership/authorization enforcement using current SCRIPE abstractions and test it. Do **not** use identifier hiding alone as protection. If it is safe, document proof and move on. If unresolved with actual confidential-data exposure, **stop as BLOCKED**; do not declare Phase 03 acceptance on top of a known serious exploit. This is a limited safety gate, **not** a restart of Phase 02.

No database reset; no changes to unrelated modules except a narrowly demonstrated integration/security fix. Respect all uncommitted changes. **Do not commit, push, merge, open PRs, switch/reset branches or change submodule pointers without explicit authorization.**

---

## 1. Non-negotiable SCRIPE architecture and design contracts

### Backend

- Extend **the existing `Scripe.Module.Hrms`** Domain / Application / Infrastructure projects and the existing Host/API wiring. Maintain Clean Architecture, AstraFlow CQRS, Result pattern, FluentValidation, repository/reader boundaries and existing module-owned `hrms` schema.
- Follow existing tenant-aware entities, filters, soft-delete/audit and Secure-ID transport conventions. Internal references must follow the project's established stable logical-ID representation. No cross-module EF foreign keys, navigation properties or direct other-module DbContext access. Cross-module data is validated via **existing readers/contracts**, not copied tables.
- Enforce tenant isolation, branch scope and granular backend permissions at command/query/list/detail/import/export endpoints. **Reporting-manager relationship never automatically grants authorization.** Reuse current feature gates/quotas and permission patterns; add only the smallest new action permissions necessary.
- Use the repository's EF provider-specific migration conventions for PostgreSQL, SQL Server and Oracle. Test PostgreSQL runtime against safe isolated data; generated migrations for unavailable providers must be labeled **structurally checked / NOT runtime verified**. Safe upgrade with existing Phase 01/02 data is mandatory.

### Frontend

- Work inside existing HRMS frontend architecture and routes, preserving `View → ViewModel → Repository → Service → IApiService → HTTP`, TanStack Query, DI and API endpoint ownership. No direct `fetch`/HTTP from components, no parallel query/repository implementation.
- Use existing **Nexus semantic design tokens**, `@core/ui/*`, shared table/form/dialog and responsive conventions. No new theme, UI kit or invented component library. Maintain **EN/AR, LTR/RTL, light/dark, desktop and mobile (~390px)** parity. Use the actual SCRIPE visual baseline, not image mockups as architectural or styling authority.
- Prioritize a coherent HRMS workspace with simple navigation, clear actions and progressive disclosure. No raw generic CRUD screen dump as the primary UX. Real API-backed data; never ship fake figures or placeholder success states.

### Correct temporal semantics

- Use the platform's verified date/time conventions, with the **local business date/time and explicit relevant timezone** (Egypt/Africa-Cairo by default if consistent with current tenant/org design). Avoid silent server-local conversions. Store instants and local schedule definitions in an unambiguous way following SCRIPE conventions; ensure midnight crossing, DST changes, rest days and reports across date boundaries are correct.
- Preserve effective-date history and distinguish a template definition from an employee's dated schedule/shift assignment. Do not rewrite history when editing a future template.

---

## 2. Sprint 1 — Working Schedules & Shift Templates

### Product outcome

HR can maintain practical reusable schedules and shifts for a company with office staff and variable-shift workers, **without** an automatic rota engine.

### Required behavior

1. **Weekly Work Schedule**: tenant-scoped name/code or stable identifier, active/inactive state, working days, rest days, expected start/end, break definitions and **expected payable/working duration as appropriate to current platform terminology**. Support a normal office schedule and a weekly pattern with differing day hours. Validate incomplete/overlapping time segments, invalid break placement and impossible durations.
2. **Shift Template**: reusable start/end, overnight flag inferred/validated, breaks, net scheduled duration and clear human-readable time presentation. A template can represent, for example, 22:00–06:00 next day; never treat `end < start` as zero or negative hours.
3. **Policy placement**: leave advanced attendance rules for Sprint 3. Include only the minimum schedule/shift fields Sprint 3 will require. **Grace/late/early settings must be attached to the relevant working schedule or shift**, not an automatic global tenant rule engine.
4. Handle tenant scoping, archive/inactivation without destroying historical assignments, code uniqueness where appropriate, and permission-aware listing and maintenance.
5. Frontend: accessible **Schedules** and **Shift Templates** screens/tabs within the current HRMS navigation, with create/edit, searchable listing, weekly preview, active/inactive indicator, validation and all standard UI states. Prefer existing UI primitives; a full calendar drag-and-drop editor is explicitly unnecessary.

### Sprint 1 acceptance gate

Backend/domain validations, persistence/migration, authorized/unauthorized/tenant-scoped operations, overnight/DST-relevant temporal tests where applicable, UI forms and EN/AR/RTL/light/dark responsive behavior all verified. Existing Phase 01/02 tests remain green.

**Publish:** `docs/hrms/phase-03/SPRINT_01_SCHEDULES_REPORT.md`, summarize progress to operator, then start Sprint 2 if mandatory gates pass.

---

## 3. Sprint 2 — Schedule/Shift Assignments & Attendance Capture

### Product outcome

HR/supervisors can assign working time to employees and reliably record attendance for actual employees through **manual entry, bounded bulk entry and CSV import**. No employee self-check-in, device integration or AI scheduling.

### Required behavior

1. **Employee schedule assignments**: assign a weekly schedule to a `StaffMember` from an effective start date and optional end date. Record actor/timestamps; avoid ambiguous overlapping primary schedule assignments. Preserve historical assignments. Validate the employee's applicable employment status and tenant/branch permissions; do not assume `IdentityUserId` is required.
2. **Dated shift assignments**: manually assign/override an employee's scheduled shift on selected dates, with limited multi-employee/date bulk assignment only where practical. Validate conflicting overlapping shifts, effective dates, tenant/branch scope and overnight carryover. **Shift assignment is not `StaffAvailability`** and must not silently mutate Venue/Scheduling availability.
3. **Attendance records**: capture check-in/check-out or clearly defined worked interval(s), original source (`Manual` / `Import`), business date, related schedule/shift context where available, time zone, and status such as **present / incomplete / needs review** as warranted by real values. A missing punch/record is **unknown/incomplete**, not automatically proven absence. Distinguish a raw observation from a human-confirmed absence or excuse.
4. **Manual entry and simple bulk entry**: HR or a scope-authorized supervisor can create/update records. Enforce valid time ordering, midnight support, duplicates/conflicts and clear actionable validation. Do not make direct manager status itself an access grant.
5. **CSV attendance import**: use existing platform file/import infrastructure if present. Support a small documented CSV template with employee code or resolved employee reference, date, check-in/out, timezone/convention and optional source external row key. Validate per row; provide dry-run/preview and an outcome report (accepted, invalid, duplicate, conflicting), with actionable row errors and bounded file/row limits. Make retries **idempotent** against a stable import identity/composite key; do not silently overwrite manually corrected or previously approved data. Avoid an elaborate ETL platform. **Excel/XLSX** only if a proven existing platform import facility supports it without new complexity; otherwise document CSV as supported and spreadsheet export-to-CSV as the workaround.
6. UI: **Attendance Workspace** with practical day/date-range table (staff, branch, scheduled shift, check-in/out, completeness, origin), filters, manual-entry dialog, bulk-entry tool and import flow with preview/results; add a sensible **Schedule/Assignments** entry point and relevant employee-profile contextual link if the current UX supports it without clutter.
7. Keep sensitive or restricted employee fields out of generic attendance lookups and exports; resolve employees through existing HRMS/Organization readers and bounded permission-aware search.

### Sprint 2 acceptance gate

Prove schedule and shift assignments and date history, same-tenant and branch authorization, cross-midnight check-in/out, repeated/overlapping records, missing punches, idempotent import, bad employee identifiers, unauthorized import and preservation of existing data. Verify actual backend/frontend user journeys, not only DTO-level mocks.

**Publish:** `docs/hrms/phase-03/SPRINT_02_ATTENDANCE_CAPTURE_REPORT.md`, summarize progress, then start Sprint 3 if mandatory gates pass.

---

## 4. Sprint 3 — Simple Attendance Policies, Corrections & Reporting

### Product outcome

Provide understandable attendance interpretation and an auditable monthly attendance summary. **Do not implement payroll calculations or automated monetary penalties.**

### Required behavior

1. **Simple schedule-/shift-specific policy**: configurable grace minutes for late arrival / early departure as warranted by the business. Keep actual deviation and policy-based classification separate: late-by-5-minutes and within grace can be presented without mislabeling. No visual rules builder, configurable penalty engine, attendance points system or multidimensional policy matrix.
2. **Classifications**: present, late, early departure, incomplete/unmatched punch, confirmed absence (only after authorized explicit action and a defined scheduled workday), day off/holiday when an existing authoritative calendar is available. An approved leave in future Phase 04 should be integrable without forcing a leave engine now. Record conflicting or unknown cases as needing review rather than inventing an employee fault.
3. **Overtime**: keep **recorded additional time** distinct from **authorized/approved overtime** (simple approval or authorization action by appropriate role; no multiparty workflow). Handle overnight and rest-day work sanely. Approval does **not** create a payroll entry or guaranteed statutory rate.
4. **Audited corrections**: authorized changes require reason, actor, timestamp, previous/new values and safe concurrency handling. Corrections should retain original source and import provenance; users must not be able to erase history silently. Avoid full event sourcing; use the existing audit mechanics plus the minimum explicit correction history necessary to explain business changes.
5. **Monthly/period attendance view**: per employee and authorized branch, show scheduled days, recorded presence, late/early incidents, missing check-ins/outs, explicitly confirmed absences, overtime recorded vs approved, and exceptions requiring review. Use bounded server-side pagination/filtering and current shared export functionality only if available. Avoid inventing unsupported legal leave balances or salary deductions.
6. UI: policy fields inside schedule/shift maintenance, attendance exception and correction actions, period summary/report screen and meaningful empty/loading/error/forbidden states; reuse the platform's Nexus design/components and responsive behavior.
7. **Historical determinism**: changing a schedule or policy later must not silently recalculate an already confirmed period without a deliberate, auditable rule; choose the smallest safe existing-convention solution (effective-dated assignment/policy reference or relevant snapshot) and test it. Avoid implementing a period lock/payroll close engine for this phase.

### Sprint 3 acceptance gate

Test both sides of grace thresholds, incomplete vs absent, authorized vs unauthorized overtime, audit/reason and old-value retention, timezone/date-boundary behavior, branch/tenant restrictions, historical policy changes, period aggregation and real screen workflow; P01/P02 regressions remain green.

**Publish:** `docs/hrms/phase-03/SPRINT_03_POLICIES_AND_REPORTS_REPORT.md` and the final consolidated acceptance report.

---

## 5. Bounded engineering and UX decisions

- **Only required persistence concepts**: reusable schedule/template, dated employee assignment/override, attendance record, minimal correction/approval facts and required indexes/uniqueness. Derive exact entity names/cardinality from current code; do not create seven extra aggregates just because a document mentions them.
- Choose a consistent rule for when scheduled working time crosses midnight and which business date owns the shift. Document it in code/tests and display correctly.
- Never infer absence solely because a log, imported row, or check-out is missing. Never mark absence or enforce a deduction without an authorized HR process.
- Respect dates and time zones; handle DST according to actual platform/runtime facilities. If platform lacks an approved time library, prefer .NET built-in time facilities correctly used over adding a date platform.
- Do not build payroll deduction formulas, tax/insurance, leave accrual, external time clocks, staff location tracking, employee-facing self-punch, biometric data, approval workflow engine or generalized policy DSL.
- Do not introduce extra cross-module table joins/FKs, new API service abstractions, new access-control systems, new colors or an isolated HR theme.
- Only the actual repo may determine permission identifiers and exact file organization; preserve existing permissions. Add targeted permissions for scheduling, attendance, correction, overtime and reporting using normal providers and gates.
- Keep terminology understandable to HR operators; never display a raw technical model name as the only user-facing label.

---

## 6. Verification, safety and migration requirements

For **every sprint**:

1. Build the affected backend and run targeted HRMS Domain/Application/Integration regression suites. Track pass/fail/**skipped** counts, not only exit codes.
2. Check and apply generated PostgreSQL migrations **only to explicitly designated safe development/scratch databases**; verify clean-install and upgrade from existing populated Phase 02 schema using disposable copies/fixtures. **Never wipe or recreate `SCRIPE_SHARED` or a production/shared database**. If an existing local shared DB requires an upgrade, inspect scope and follow project migration rules without destructive resets; state what was actually applied.
3. Generate/check migrations for SQL Server and Oracle when current repository rules require them. Real provider engines unavailable = `NOT RUNTIME VERIFIED`, never `PASS`.
4. Run frontend TypeScript, relevant lint/unit tests and production build according to current project scripts. Perform focused actual browser smoke against a running backend if environment permits; otherwise mark `NOT VERIFIED` and explain whether it blocks acceptance.
5. Verify negative authorization paths for read/create/update/import/export and prevent cross-tenant/cross-branch leaks. Confirm logical ID and encryption transport patterns and preserve EmployeeCode and historical HRMS integrations.
6. Exercise one normal working week, an overnight shift, a missing punch, an import retry, an unauthorized access attempt and a correction; validate expected behavior and actual persisted data.
7. Report exactly what was run with commands/results; never fabricate green tests, screenshots, migration status, accessibility claims or legal compliance.

If an acceptance-critical check fails, fix only a confirmed in-scope defect and rerun targeted checks; if it cannot be safely fixed, classify `BLOCKED` and do **not** automatically continue. Avoid large exploratory audit loops.

---

## 7. Operator reports and deliverables

Write evidence under:

```text
docs/hrms/phase-03/
  PHASE_03_EXECUTION_NOTES.md
  SPRINT_01_SCHEDULES_REPORT.md
  SPRINT_02_ATTENDANCE_CAPTURE_REPORT.md
  SPRINT_03_POLICIES_AND_REPORTS_REPORT.md
  PHASE_03_FINAL_ACCEPTANCE.md
```

**After EACH sprint**, produce a visible progress update **before starting the next sprint** containing:
- completed functionality (backend/frontend), files/migrations changed and preserved integrations;
- real scenario/screen(s) executed and screenshots/artifact paths where captured;
- exact commands, exit codes, counts and database/provider verification status;
- scoped tenant/branch/permission tests, temporal edge cases and P01/P02 regression status;
- defects fixed, known limits, whether quality gate passed and next sprint status;
- Git branch/HEAD and working-tree status (no unauthorized commits/pushes).

The final `PHASE_03_FINAL_ACCEPTANCE.md` must map each Sprint requirement to concrete evidence, explicitly cover legacy `StaffAvailability` non-regression, deferred Phase 04 Leave integration boundary, and separately state PostgreSQL, SQL Server and Oracle verification levels. Verdict is exactly one of **ACCEPTED**, **ACCEPTED WITH NON-BLOCKING FOLLOW-UPS**, or **BLOCKED**. Do not claim Phase 03 accepted if mandatory tenant security, migration safety, attendance calculation integrity or actual integration is unverified.

**No commit, push, PR, merge, force push, branch switch/reset, submodule pointer change or deletion of user work** without permission. Phase 01/02 baseline is preserved.

---

## 8. Start now

1. Read the narrow governing references and inspect real Phase 02 code/branch/worktree.
2. Run the **single bounded** Media bypass regression gate; document its outcome and apply a minimal confirmed security fix only if necessary.
3. Identify existing `StaffAvailability`/Scheduling contracts and design the smallest non-conflicting HR schedules/attendance model consistent with current repository conventions.
4. **Implement Sprint 1 now**, verify it, publish its report and progress update.
5. If Sprint 1 mandatory gates pass, implement Sprint 2; report. Then Sprint 3; report.
6. Publish the final evidence-backed acceptance verdict. **Do not wait for approval between successful sprints and do not ask for a new planning assignment.** Stop only on a genuine blocker or an action needing authorization under repository rules.
