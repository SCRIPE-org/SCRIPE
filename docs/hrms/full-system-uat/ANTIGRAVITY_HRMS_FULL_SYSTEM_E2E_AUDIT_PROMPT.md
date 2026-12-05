# SCRIPE HRMS — Full-System Browser E2E, UAT, UX, Architecture, Security & Financial Audit

**Mode:** EXECUTE TESTS, NOT IMPLEMENT FEATURES  
**Scope:** Existing HRMS Phases 01–06, all reachable HRMS user journeys, real backend/database, and actual integrated SCRIPE interfaces  
**Reference:** Companion `HRMS_COMPREHENSIVE_SCENARIO_MATRIX.csv` (mandatory coverage ledger)  
**Output directory:** `docs/hrms/full-system-uat/`  
**Default posture:** Read-only code audit + controlled synthetic test data + browser test automation. **Do not fix product code as part of this audit without separate authorization.**

## 0. Your mission — begin actual browser execution

I am the SCRIPE product owner. Perform a **genuine, comprehensive, end-to-end audit of the entire existing HRMS system**. I want to see whether it works like a real enterprise HRMS, not whether code merely compiles. **You must open and operate a real browser using the available browser automation tool / Playwright, interact with the actual Next.js UI, observe actual HTTP requests to the running ASP.NET Core API, and verify persisted results against a real test PostgreSQL database.** In addition, run targeted code/architecture reviews, automated tests, security checks, accessibility checks, and UX/design reviews.

This is a **testing and defect-discovery assignment**, not a new feature sprint, refactor, redesign, compliance self-certification, or full-repository architecture rewrite. **Do not stop after discovery/planning or after a green build.** Make real test fixtures, open pages, fill forms, submit, verify, switch users, try negative cases, capture evidence, and keep going through all testable scenarios.

Previous Antigravity reports claim Phases 01–06 are implemented and accepted. **Those reports are input hypotheses, not proof.** The code currently checked out, migrations, feature flags, authorization behavior, and **observed live application behavior** are the authoritative reality. Never fabricate evidence or mark a test PASS merely because a report says it passed.

## 1. Non-negotiable safety / scope controls

1. Read repository rules first (`AGENTS.md`, `.agents/skills`, applicable SCRIPE architecture, module governance, verification and Nexus design rules). Apply the installed/project skills relevant to frontend, backend, orchestration, and browser verification. Keep scope **HRMS plus necessary cross-module contract boundaries**.
2. Work on the **currently checked-out HRMS baseline**. Record repository names, branch, HEAD, dirty/staged/untracked state, and report versions at the start. Preserve all user changes. **No commits, pushes, merges, rebases, hard resets, branch recreation, or PRs.** Do not interpret `git status --short` being empty as proof of work performed.
3. **NEVER use production data, real employees, real bank accounts, real national IDs, real financial transfers, or an uncontrolled tenant.** Prefer an existing **isolated dev/UAT environment with disposable DB and a dedicated HRMS-UAT tenant**; create it only through repository-approved setup. Do not drop/reset/clean/overwrite `SCRIPE_SHARED` or any database not demonstrably disposable and dedicated. If a safe environment cannot be established, do **all safe non-destructive checks**, mark unsafe E2E steps `BLOCKED`, and record the specific setup requirement.
4. Keep HRMS, Organization/Contacts/Party, Identity, Media, Finance and other module ownership rules. Do not inject cross-module FKs, work around authentication, or edit production settings. Do not bypass RBAC/PBAC to make tests succeed. Credentials and tokens must be handled privately, never written to screenshots, logs, reports, HAR files, fixtures, or git.
5. Test with **fictional, clearly tagged UAT records**. All destructive operations (delete, cancellation, termination, finalization, migrations, mass import) must happen **only inside isolated disposable test data**. Payroll is dry-run **only**: no actual payment, bank integration, external government submission, or claim that test transfers were completed.
6. **Do not modify product feature/business logic code or rewrite the UI during this audit**. You MAY create/update test specs, test fixtures, local test configuration, and reports, provided all are scoped and non-destructive. If a defect blocks a large part of the suite, record a P0/P1 issue with reproduction evidence, continue unaffected scenarios, and propose a bounded fix to the owner rather than silently fixing and losing the original evidence.
7. Do not install a new test framework or heavy dependencies if SCRIPE already has Playwright, Vitest, xUnit, or equivalent. Use the existing infrastructure; browser automation must be **unmocked** for acceptance. Mocked/unit tests are additional evidence, not a substitute for live browser tests.
8. Do not run uncontrolled fuzzers, destructive security scanners, or load tests against shared services. Concurrency/performance tests must be explicitly bounded in the disposable environment.
9. Existing SQL Server / Oracle migration generation is **not** proof of runtime compatibility: state the provider status accurately. PostgreSQL real integration is the default runtime acceptance target where available.

## 2. Required preflight (bounded; proceed directly to tests)

**Inventory only what's required to test.** Inspect current routes/pages/controllers, menu/feature providers, existing HRMS test/evidence files, and the phase 01–06 reports, plus the previous manual UAT guide if present (`docs/hrms/uat/`). Map actual paths: `/hrms`, `/hrms/employees`, employee profile, jobs/grades, contracts, documents, schedules, shift templates, attendance, leaves, compensation, reports, and payroll. The actual code/menu wins over historical assumed paths.

Start **real API + Next.js frontend + isolated test PostgreSQL** using repo-supported scripts. Confirm HTTP health, DB identity, HRMS migration history/pending state, feature gates/edition quota, and ability to authenticate as test roles. **Do not apply migrations against a non-disposable shared database.** If the codebase lacks a safe fixture strategy, add the smallest test-only setup using sanctioned APIs/seeders and document it.

Prepare realistic but synthetic fixtures, using the **browser UI for critical create/edit journeys** (preseeding reference organization/user records is allowed if necessary):
- At least **two test tenants**, each with **two branches**, at least two departments and overlapping employee names/codes to challenge tenant isolation; if the system cannot provision both safely, mark cross-tenant scenarios blocked rather than simulate them.
- HR Admin; HR Operator (restricted scope); HR Viewer (read-only); Branch Manager; Payroll/Finance-authorized user; ordinary Employee linked to Identity; and a user with **no HRMS access**, **where those roles actually exist**. Do not invent product roles; map existing permissions to personas and report mapping.
- Monthly, daily, hourly employees; active, pending-start, and ended employment; manager and direct report; primary + additional department; contracts; sensitive/standard documents; wage history/components; fixed schedule + overnight shift; attendance punches, absence and correction; annual leaves/holidays; payroll periods; positive and negative edge-case fixtures.
- Use deterministic dates away from changing public holidays for simple assertions, then separately test holiday and cross-year boundaries. Use stable scenario IDs and test run identifier such as `HRMS-UAT-<run-id>`; ensure each new test's expected data and cleanup are documented.

**Browser evidence first:** Open the authenticated app and take initial screenshots of HRMS home, sidebar and Employee Directory before running scripted test suites. Confirm backend requests succeed and no unexpected console errors appear. If a browser is unavailable or credentials cannot be obtained safely, do not claim any browser scenario passed.

## 3. Mandatory browser test method (for each applicable scenario)

For every scenario in the companion matrix:

1. Record `ID`, persona/tenant/branch, exact page/route, preconditions and synthetic input data.
2. **Navigate through the real browser**, enter or select values, execute the user action. For backend-only security/architecture scenarios, supplement browser with authenticated HTTP/integration tests; label their execution method truthfully.
3. Assert **observable expected behavior**: UI state, validation, status, correct HTTP status, relevant persisted state (through re-query/refresh or test-only DB inspection), side effects in related HRMS views, and audit/permission behavior.
4. **Reload the page, revisit the record, or sign out/sign back in where relevant** to prove persistence rather than merely optimistic local state. Test browser Back/Forward/deep-link refresh for core routes.
5. Record PASS/FAIL/BLOCKED/NOT_RUN/NOT_APPLICABLE plus **linked evidence** (screenshots, test output, trace/video if useful, safe network and SQL assertion summary). A PASS requires an actual executed assertion. A screenshot alone does not establish backend authorization or database integrity.
6. On a failure, retain the **first-failure evidence**, minimize and document reproduction, classify severity/priority, and proceed to safe unaffected tests. Never quietly retry until a flaky test goes green without reporting instability.

**Use actual browser interactions:** buttons, menus, modals, tables, pagination, forms, date pickers, select/search pickers, document upload/download, language/theme switch, permission-dependent navigation, and errors. Exercise **happy paths, validation failures, cancellation/back navigation, retry/duplicate submission, re-open/update flows, and recovery states**. Where relevant, test a second role and second tenant in a separate browser context/session (no token reuse).

Save reproducible Playwright/spec files using existing E2E conventions when available; keep them deterministic and independently runnable. **Do not replace E2E with unit test count.** It is acceptable to group scenarios into suites, but the ledger must retain per-scenario results.

## 4. Test inventory — every scenario must be accounted for

The companion `HRMS_COMPREHENSIVE_SCENARIO_MATRIX.csv` contains the required **scenario-level minimum coverage**, IDs grouped by domain. Read it completely and add a row for any **actual existing HRMS control/flow** that is missing. The matrix is a baseline, **not a cap**. Do not invent features to make the matrix green: if a scenario is for a genuinely nonexistent/noncontracted function, record `NOT_APPLICABLE` with evidence and a justified scope note; if it should exist in Phases 01–06, classify it as a **functional gap**, not an assumed success.

### A. Entry, navigation, environment and existing/legacy HRMS (ENV / NAV / LEG)
- Login/logout and tenant context; enabled/disabled module; edition and staff quota; default workspace; role-based sidebar; direct deep links/refresh; existing legacy Staff Management URLs/7 resources; save/cancel/back; server errors; network failures and retry; no silent 200-with-empty-list disguising authorization failure.

### B. Phase 01 — Employee Core & Job Catalog (EMP / ORG / JOB)
- Quick add required/optional fields, sequential tenant-scoped employee code, duplicate submission, display after reload; directory search/code filter, pagination, status and branch filters, no second-department double counting; view/edit, stale write conflict, audit history; branch/dept cross-reference; manager direct report cross-branch, self-link and cycles; active/inactive positions/grades, duplicate catalog codes and historical references; Party/Contacts/Identity linkage and no accidental duplicated person/login requirement.

### C. Phase 02 — Lifecycle, contracts, personal data and Media documents (LIF / CON / PII / DOC)
- Pending Start/Active/Ended transitions and invalid transitions; branch transfer, promotion, grade/manager changes with effective dates, chronological history; probation and termination safeguards; fixed/indefinite contracts, end-date validation, amendments/renewal, contract expiry alert, salary visibility by permission; national ID format and masked API response (no DOB prefix), bank/social insurance/tax data, dependents/emergency contact and occupational fitness *without clinical history*; authorized and unauthorized upload/download, confidential files, guessed/known `DocumentMediaId` via **generic Media download session**, cross-tenant/employee access, file retention, invalid type/size, existing doc soft-delete rules.

### D. Phase 03 — Schedules, shifts, attendance (SCH / ATT)
- Weekly patterns and days off, breaks, late/early grace, overnight/different dates, timezones and DST where relevant; valid/overlapping schedule/shift assignment, effective changes and historical schedule; missing punches (`Incomplete` ≠ confirmed absence); manual capture, bulk entry, two-step CSV preview/import, duplicates/idempotency/errors; reasoned immutable correction history, overtime recorded vs approved, explicit absence confirmation, reporting and role scoping; preservation of legacy `StaffAvailability` for Venue/Scheduling.

### E. Phase 04 — Leave Management (LEV)
- Leave type policy and different entitlement types, Egypt statutory annual bands where supported and verified, opening balance and adjustment, public holidays/branch holidays; request by authorized HR, overlap, balances, working-day calculation with rest days/holidays/overnight schedules, missing-schedule review; approve/reject/cancel with permissions and idempotency; approved leave attendance overlay vs raw punches; cancellation must not create confirmed absence; carryover over cap preserves outstanding statutory days; settlement records distinguished from *actually paid*; expiry/review audit and report accuracy.

### F. Phase 05 — Compensation & HR Reports (CMP / DASH)
- Contract-linked effective-dated compensation baseline, monthly/daily/hourly rates, amendment history and non-overlap; fixed/variable/one-off allowances, bonus, commission, recorded deduction and cancellation; deduction not automatically deemed lawful or charged in attendance; confidential salary redaction in APIs, employee profile, dashboard and exports; actual headcount from primary dept, no double counting, expiring contracts, attendance/leave summaries, mixed-wage non-normalization, scope correctness and real (nonmock) KPIs.

### G. Phase 06 — Egyptian Payroll (PAY / TAX)
- Draft payroll period/run: eligible employee selection, run re-generation/idempotency, same employee not double-included; correct wage basis, partial period, attendance/unpaid leave and approved overtime *only with verified pay rule*, one-time vs recurring component, tax/insurance eligibility and input requirements; independent official-source-based 2025/2026 tax/insurance vectors and threshold boundaries including high-income band changes, 10 EGP taxable rounding where applicable, employee vs employer contribution, taxable/non-taxable/insurable components, annual/YTD transitions and annual exemption handling; explicit Needs Review for missing mandatory facts; authorized finalization/override, frozen snapshots and immutable payslips after upstream edits, payment references stay `Unverified`, no fake bank transfer, sensitive pay access and self-payslip isolation.

**Critical:** DO NOT mark the statutory calculation engine legally accepted merely because tests assert the implementation's own calculated values. Independently compare at least representative low/mid/high earners, all statutory transition boundaries, effective-year cases and edge cases to current **Egyptian official primary sources**, recording laws, applicable sections, effective dates and assumptions. Where interpretation is ambiguous, record `LEGAL_REVIEW_REQUIRED` with a specific question and block **financial production sign-off** until qualified Egyptian payroll/tax review. The browser may show values correctly while the underlying financial formula is wrong; test both independently.

### H. Cross-system architecture/security/quality (SEC / ARC / UX / PERF)
- Backend ownership: Clean Architecture Domain/Application/Infrastructure, AstraFlow CQRS/Result, EF schema isolation/no cross-module physical FKs; existing Contracts/Organization/Party/Identity/Media boundaries; database migration ledger, provider parity and non-destructive upgrade evidence; frontend MVVM (`View → ViewModel → Repository → Service → IApiService → HTTP`), no direct HTTP in view, no raw HTML where shared components required, `@core/ui`, `@core/crud`, TanStack Query cache consistency, no mock business data in production; menu/feature/permission providers aligned.
- Security (use safe bounded tests): Tenant/branch record-level isolation on **list, detail, lookup, search, download, mutation, reports, payroll, payslips and exports**; field-level projection masking, server-side write restrictions; secure/opaque IDs, no IDOR through foreign employee or document IDs, no generic Media bypass, staff quota enforceable server-side, role changes not granted via manager/department alone; rate limits and safe file type handling; sensitive data absent from app logs, audit payloads, browser storage, error pages, source maps and analytics network requests where relevant.
- UX/design: **Existing SCRIPE Nexus tokens and components** (not a newly invented theme), layout, navigation taxonomy, density, typography, forms, hierarchy, labels, dialogs, actionable validation, search/filter clarity, feedback and accessibility; EN/AR with real RTL/LTR, light/dark, 1440px desktop, ~768px tablet, 390px and 360px mobile, keyboard-only flow, visible focus, zoom 200%, WCAG-relevant contrast and names/labels; all empty/loading/error/forbidden/not-enabled states. Capture **one full-page screenshot per major screen** in English/light desktop, plus representative Arabic/dark mobile and any defects. Use the SCRIPE existing logo/assets.
- Performance (safe bounded checks only): real response timings for directory/pagination, profile, attention reports, leave preview and draft payroll under **documented UAT fixture sizes**; cache behavior and duplicate network requests; server error/noise; note suspected N+1 or unbounded queries using traces/code evidence. Do not invent arbitrary performance SLA or stress shared environments.

## 5. Recommended execution waves (follow this ordering; do NOT stop between waves)

**Wave 0 — Safe baseline / inventory / permission map:** environment, Git status, modules, migrations, test tenants/users, existing automated suites, authoritative routes. Create `ENVIRONMENT_AND_TEST_DATA.md` and initialize scenario ledger.

**Wave 1 — Browser journey from zero:** login → HRMS dashboard → create jobs/grades → employee & manager → employment/contract/personal/documents → schedule/shift/attendance → leave → compensation → payroll dry-run → payslip. Record each screenshot and cross-module persisted assertion. This establishes **real end-to-end continuity**, not isolated unit successes.

**Wave 2 — Browser all-page / all-action coverage:** systematically exercise every **visible action** and all actual HRMS routes, dialogs, tabs, filters, empty states, errors, history and legacy navigation. Use the scenario matrix to close gaps. Test EN/AR, light/dark, mobile/tablet/desktop. Execute Playwright suites and browser interactions on the running app, not static mocks.

**Wave 3 — Negative/business/security/financial cases:** role/tenant/branch isolation via browser contexts **and direct authenticated API calls**, input validation, stale edits, repeated submits, midnight/holiday/carryover/idempotency, document token bypass, payroll rounding/YTD/snapshot/financial disclosure. Run independent payroll legal spot-checks, bounded concurrency/DB integrity tests.

**Wave 4 — Architecture/DB/quality/performance:** inspect actual code paths and no-regression cross-module contracts, compile/tests/builds, PostgreSQL migration status and isolated DB tests, SQL Server/Oracle structural verification only if engines unavailable, browser accessibility checks, targeted performance/query analysis.

**Wave 5 — Defect reconciliation and final evidence:** dedupe bugs, assign severity, attach reproducible steps/sanitized screenshots/traces, identify owner/module, differentiate product bugs from environment blockers, propose minimum fixes ordered by impact. **Do not claim overall acceptance with mandatory tests unexecuted or failing.** Produce final audit package and stop; do not begin a new implementation phase.

## 6. Reports and evidence — mandatory, not optional

Create/update under `docs/hrms/full-system-uat/` (use repository naming conventions when they differ):

1. `README.md` — run ID, summary, execution instructions, links to all evidence.
2. `ENVIRONMENT_AND_TEST_DATA.md` — exact repo/branch/HEAD, frontend/API URLs, DB name **without secrets**, migrations, sample fictional fixtures, role/scope map, environment isolation proof.
3. `SCENARIO_EXECUTION_MATRIX.csv` — **one row per companion scenario** plus any newly discovered ones; preserve ID and category; actual run status, persona, route, exact assertion, evidence path, severity/issue ID, notes, environment limitations. Never inflate totals by counting unexecuted or mocked cases as passed.
4. `E2E_BROWSER_EXECUTION_REPORT.md` — browser suites, timestamps, tool/framework, route journey evidence, Playwright trace/video artifacts when available, screenshot manifest, network/console problems, real persisted data checks.
5. `UI_UX_DESIGN_ACCESSIBILITY_AUDIT.md` — professional severity-ranked screen-by-screen review of visual hierarchy, density, spacing, component compliance, information architecture, responsive behavior, EN/AR RTL, light/dark, keyboard/accessibility, copy, loading/error/empty states, consistency with SCRIPE; link concrete screenshots, not generic praise.
6. `BACKEND_ARCHITECTURE_SECURITY_DATA_AUDIT.md` — architecture findings with file/line evidence, ownership, permissions/tenant scope matrix, DB uniqueness and migration checks, safe concurrency/retention checks, API data leak tests; clearly distinguish reviewed vs runtime-tested claims.
7. `PAYROLL_INDEPENDENT_FINANCIAL_VERIFICATION.md` — date-effective legal-source table with primary-source URLs, threshold/golden test vectors, independent expected-versus-actual calculations and cent-level differences; assumptions, unsupported populations and legal-review gates. **Do not self-certify production financial compliance.**
8. `DEFECT_REGISTER.md` — one issue per reproducible defect: `ID`, priority `P0/P1/P2/P3`, affected tenant/role, precise steps, expected vs actual, screenshots/logs (redacted), likely owner, small recommended fix, regression test to add. Classify gaps separately from defects.
9. `FINAL_HRMS_UAT_VERDICT.md` — phase 01–06 and cross-cutting **PASS / CONDITIONAL / BLOCKED** verdicts, totals per category (`PASS/FAIL/BLOCKED/NOT_RUN/NOT_APPLICABLE`), tested coverage %, unresolved P0/P1, production risks, **top 5–10 fixes**, and **specific owner actions**, not vague advice.
10. `evidence/` — safe screenshots, browser traces/videos if available, HTML accessibility excerpts, test logs, API/DB assertion summaries, sanitized repro assets. Never store credentials, PII, JWTs, live national IDs, actual payslips or raw sensitive HTTP bodies.

**Mandatory source-of-truth rules:**
- Every PASS needs one or more executed test/assertion identifiers and evidence; static code exists ≠ behavior passed.
- Don't claim browser E2E if only mocked Playwright pages, screenshots of a design reference, or unit tests were used.
- Real browser behavior ≠ independent database/security/statutory correctness. Report all separately.
- A blocked scenario is **not** a passed scenario. A skipped test is **not** a passed test. `NOT_APPLICABLE` requires an explicit scope justification.
- If the available browser/setup cannot cover some cases, clearly report what ran and what did not. **Never silently shorten the scope** or state “all scenarios passed” without the scenario ledger.

## 7. Quality gates & final verdict

**Overall UAT must be BLOCKED** if any of the following remains: a real P0/P1 defect in an agreed core HRMS flow; unauthorized cross-tenant/branch/employee or sensitive-pay/document exposure; destructive/irreversible data integrity defect; payroll formula failing independently verified applicable statutory cases; ability to finalize a run with unresolved mandatory statutory data; inability to prove any real-browser execution of core journeys. A launch decision must also remain blocked for **financial production** when Egyptian payroll/tax legality and applicability lack required independent/qualified sign-off, regardless of green technical tests.

Minor visual problems/P2 or P3 can be logged as conditional acceptance if they don't block workflow, integrity or security. Mark test **coverage** honestly: high coverage is desirable, but missing crucial negative scenarios cannot be offset by many trivial passes. Do not invent a blanket minimum percent as a substitute for critical-case gates.

At the end, report in chat:
- Actual URLs/environment tested; exact browser runs and user journeys observed.
- Total scenario counts broken down as PASS/FAIL/BLOCKED/NOT_RUN/NOT_APPLICABLE, plus phase totals.
- Which artifacts were written and their relative paths.
- Top verified issues in priority order and recommended next action.
- Explicit verdicts for **functional UAT**, **UX/design**, **architecture/security**, and **financial production readiness** separately.
- Any unsafe/unavailable test dependencies and the precise reason for each.

**Do not stop after writing a plan. Launch the real browser, execute the coverage matrix against the running application and produce evidence. Start Wave 0 and Wave 1 immediately, then complete the remaining waves within this assignment.**
