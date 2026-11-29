# SCRIPE HRMS — Owner-Grade Full Browser Walkthrough & Playwright E2E Audit

**Mission:** Execute an exhaustive, genuine USER-LEVEL inspection of the COMPLETE currently implemented SCRIPE HRMS, and produce inspectable browser evidence, screenshots, traces, tests, and an honest defect ledger. This is a **TESTING assignment, not a feature implementation or a new architecture project**.

**Owner's direction:** I want to see the agent actually OPEN the application in a browser, navigate every reachable HRMS screen, use every meaningful control, fill and submit forms, check real persistence, test the complete workflows and UI/UX, and capture screenshots WHILE testing. **Do not mark anything PASS solely because earlier automated suites, reports, or builds succeeded.**

**Execution mode:** Start the real browser and real user interaction as soon as a narrowly scoped environment check passes. Stay within the currently implemented product. Continue through all unaffected test areas when one scenario fails. Never treat an uncovered scenario as a PASS.

## 0. Existing context and non-negotiable truth

- Phases 01–06 exist: Employee Core, Lifecycle/Contracts/Personal Records, Scheduling/Attendance, Leaves, Compensation/Reports, Egyptian Payroll.
- Previous full-system audit claimed 231 scenarios passed after stabilization. That is **historical context**, not proof of the present working tree. Read its scenario matrix and evidence, then reconcile against **actual current screens and behaviors**.
- Owner Manual UAT exposed issues that previous green reports missed: Home Branch label absent after save (Slice 1, owner accepted after fix) and stale Employee Directory display after editing Full Legal Name (Slice 2, **NOT yet owner accepted unless separately and explicitly confirmed**). Your audit MUST reproduce and verify the name-update-without-refresh regression, not assume it is closed.
- The app has shown routes `/hrms`, `/hrms/employees`, `/hrms/staff-members`, employee detail pages, and legacy navigation. The **actual route, feature, permission and menu inventories from source/runtime** determine complete coverage; do not invent screens or assume historical URLs are accurate.
- Existing HRMS state and the repository's rules are authoritative. Read applicable root/module `AGENTS.md`, backend/frontend architecture rules, relevant `.agents/skills`, and Nexus/shared UI conventions before adding test automation. Preserve modular monolith boundaries (Identity authentication, Organization org references, Party person/contact ownership where present, HRMS employment, Media bytes/Documents semantics). Use existing CQRS/Result and frontend MVVM conventions.
- Review `docs/hrms/owner-uat-remediation/`, `docs/hrms/full-system-uat/` and the relevant Phase 01–06 acceptance reports **only as needed**, without another open-ended discovery phase.

## 1. Safety / isolation / Git (hard gates)

1. First record exact repository/worktree, branches, HEADs, pending/uncommitted changes, dev servers, bound ports, and active database connection identity. **Preserve all current user work.** Do not commit, push, merge, reset, rebase, create PRs or alter unrelated worktrees.
2. **Do not run any write, delete, import, payroll finalization, schema change or test fixture creation against production or `SCRIPE_SHARED` or another database whose isolation you cannot prove.** Use an explicitly dedicated, disposable UAT PostgreSQL DB and UAT tenant with only fictional employees and accounts. If the running app points to `SCRIPE_SHARED`, do not start destructive scenarios: provision or switch safely through the project's supported procedure; otherwise mark those scenarios `BLOCKED`, continue safe read-only tests, and report the blocker. **Never reset a shared database.**
3. Use actual authorized test accounts/roles obtained from existing safe environment configuration. Do not put passwords, cookies, session tokens, sensitive raw identifiers or real personal data in prompts, screenshots, traces, HAR files, logs or reports. Don't use existing owner employee records for mutation without explicit permission.
4. No actual bank transfers, salary payment, external tax submissions, production email/SMS or external government actions. Payroll tests are simulated and isolated. Destructive HR actions (termination, delete, cancellation, balance settlement, finalized runs) are allowed **only for synthetic disposable fixtures**.
5. This is an **audit-only** run. Do not silently modify product logic, migrations, visual components, permissions or UI to make a failing scenario pass. You may add **tests, test-only fixtures, minimal test helpers and evidence documents**, using existing tooling; capture first-failure evidence before any retest. Produce prioritized remediation proposals for the owner. If infrastructure is genuinely blocking, report it rather than modifying production code without authorization.
6. No installation of a second E2E framework or new elaborate Page Object architecture; reuse SCRIPE's existing Playwright/test helpers. Avoid lengthy generic framework scaffolding and duplicated fixtures.

## 2. MUST open a REAL browser visibly

- Prefer **Antigravity Browser** if it can render the real browser window/panel visibly to the owner. Otherwise use the existing Playwright installation with **headed Chrome/Chromium (`headless: false`)** and set a reasonable `slowMo` for an observable walkthrough. Choose the tool actually available in this environment; do not claim the browser was visible if it was headless.
- Navigate to the actual frontend URL, log in as an authorized UAT persona, and open HRMS. **Perform a few real interactions immediately** and capture initial screenshots: HRMS Overview, expanded sidebar/navigation, Employees Directory, Employee Profile.
- Browser must exercise the genuine Next.js UI, authentic ASP.NET Core endpoints and dedicated PostgreSQL. **Do not intercept/mock successful responses** for browser acceptance; fixture generation by approved APIs is acceptable, but critical create/edit journeys MUST go through the UI.
- If visible headed mode is genuinely impossible, explain why and run real **headless** Playwright with video, traces and screenshots; accurately label visibility mode. Do not stop the whole audit only because Windows cannot display a browser process.
- Do not start duplicate frontend/backend servers if existing instances already work. Capture frontend console exceptions, failed network calls and responses (sanitized); distinguish intentionally expected 400/401/403 validation/access tests from unexpected errors.

## 3. First create the REAL coverage inventory (not just a historical number)

Inspect currently reachable HRMS routes, sidebars, modal actions, tabs, API endpoints, permission-controlled paths, and enabled tenant features. Create a **Route × Page × Action × Persona × State × Viewport** coverage inventory. Include both modern and relevant legacy HRMS pages even if a legacy route redirects.

For each UI page/feature, enumerate **every meaningful user-visible element**: actions/buttons, create/edit/delete, fields, selects, comboboxes, multiselects, date controls, calendars, filters, search, sorting, pagination, tabs, drawers/dialogs, confirm/cancel, attachments/downloads, status changes, exports, empty/loading/error states, cross-links, browser back/forward, route refresh, theme/language controls, and permission-driven visibility. Group purely decorative/non-interactive elements so coverage stays practical.

Use existing `docs/hrms/full-system-uat/HRMS_COMPREHENSIVE_SCENARIO_MATRIX.csv` (if present) as a **starting baseline**, but expand to cover newly added Full Legal Name workflows and every actual current control not in the prior matrix. Keep original scenario IDs and add IDs systematically. Do not claim `231/231` just because a file has 231 rows; the **total is whatever the current inventory genuinely requires**.

For each inventory row, include:
`ScenarioId`, `Phase`, `Route/Page`, `Action`, `Persona`, `Tenant/Branch`, `Fixture`, `Preconditions`, `Input`, `ExpectedUI`, `ExpectedAPI`, `ExpectedPersistence`, `Browser/Desktop/Theme/Locale`, `Actual`, `Status`, `Severity`, `EvidencePaths`, `DefectId`.

Statuses: **PASS / FAIL / BLOCKED / NOT_RUN / NOT_APPLICABLE**. A skipped scenario must be listed and justified; only actual executed assertions can PASS. `NOT_APPLICABLE` requires an explicit reason tied to the current product.

## 4. Mandatory end-to-end journeys (real browser + persistence)

Run EVERY currently implemented workflow, with both positive and negative paths as appropriate. The following is the minimum coverage, **not an exhaustive cap**:

### A. Login, tenant context, navigation and permissions

- Login/logout; tenant selection; active tenant context visibility; permitted vs denied feature/menu/navigation; direct deep links; reload, back/forward, browser history, session expiry/logout cache clearing; accounts with distinct authorization scopes.
- Inspect legacy sidebar (`Staff Members`, `Employment Records`, `Staff Assignments`, `Staff Competencies`, `Qualifications`, `Certifications`, `Staff Availability`) and new HRMS routes; ensure no duplicate confusing destination, broken route, inaccessible key flow or misleading breadcrumb. **Report UX findings without redesigning**.
- Positive and negative role tests (HR admin, HR viewer/operator, branch-scoped user, employee/linked Identity, user without HRMS, payroll-sensitive reader where legitimately configured). Two genuinely isolated tenants where supported. Test direct API access denied, not only hidden buttons.

### B. Employees — Phase 01 and owner-regression critical path

- Employee Directory: search (exact, Arabic fragment, English fragment), multi-filter, sorting and pagination where implemented, correct organization labels, totals, empty/no-results, list loading/error/retry, row actions, deep link.
- Quick Add: `Full Legal Name` (4-part Arabic, English, mixed script, long valid string, blank/invalid/overlong), optional email/phone, mandatory branch, hire date, optional primary/additional department, job position/grade, manager, status. Validate duplicate/invalid inputs; ensure a failed save creates no partial records.
- Actual save → Directory → Profile → Edit → back to Directory **WITHOUT any manual browser refresh**; assert fresh full name, branch, job, department and manager as applicable. Search must reflect latest values immediately. Then do hard reload to verify persistence. **Specifically reproduce owner's Slice 2 bug:** update a Full Legal Name in Profile, Save, navigate Back to Directory; no stale name. Repeat edit twice; test old-name/new-name search; test browser back/forward and revisiting a preloaded directory.
- Existing pre-Slice-2 names must still display correctly; employee codes remain stable, non-duplicated in tenant, and not re-used; check ID and tenant constraints and clean creation under concurrent requests with bounded tests.
- Employee Profile tabs, Edit dialog preselection, validation and save/cancel semantics, linked/unlinked Identity status where supported, read-only sensitive fields; consistency across list/profile/dashboard.

### C. Organization, jobs, manager and lifecycle — Phases 01–02

- Job Position and Grade catalog: create/update/search/filter/active-inactive, required validation, duplicate codes, sorting, persistence, role restrictions.
- Branch, primary and additional department selection and changes; correct labels at every consuming screen; invalid cross-branch and cross-tenant references rejected by backend; hierarchy/manager assignment, self-manager and reporting cycle prevention; no implicit permission grant from being a manager.
- Pending Start → Active → Ended where current UX allows; probation data/evaluation; promotion/role change; manager change; branch/department transfer; valid/invalid effective dates; no lost historical events; career timeline correct after revisit.
- Record state and legacy `StaffAvailability`, competencies, qualifications, certifications only within their actual owned business functions; verify legacy screens still work without expanding them.

### D. Contracts, personal/private records and documents — Phase 02

- Contract create, edit/amend/renew, fixed/indefinite, dates and overlaps, expiration indicators, salary visibility restrictions, attachment links, original records/historical chain; do not mutate existing signed records or approved historical data.
- Personal/emergency/family/government/insurance/banking/occupational fitness data entry: required fields, validation, edit, save, revisit, masks for unauthorized roles; **no real national IDs, bank information or clinical diagnoses**. Check that UI, API list/detail responses and browser caches do not leak restricted data.
- Document upload via real UI to existing storage integration, preview/metadata, authorized download, denied confidential/cross-tenant download (including generic media endpoint direct access where relevant), expiry badges, delete/detach only test fixtures, and preservation according to current retention implementation.

### E. Scheduling, shifts and attendance — Phase 03

- Work Schedule create/edit/weekly days, breaks, grace settings, inactive templates; shift template assignment, overlapping assignments/date-effective history, overnight shifts and cross-midnight boundaries, rest-day/holiday consistency.
- Attendance manual check-in/out, incomplete punch, present/late/early/confirmed absence distinctions, manual correction reason and immutable before/after audit, overtime recorded vs approved; reject invalid/duplicate punches and unauthorized changes.
- CSV/Excel import **where implemented**: preview row errors, valid batch, duplicate re-import idempotency, conflicts, rejected rows; reconcile real DB and attendance report results. Do not assume XLSX import exists if only CSV was built.
- Period summary and filtering, employee/branch scope, paging/export where implemented. Changing approved inputs must not silently rewrite finalized payroll.

### F. Leave Management — Phase 04

- Leave type/holiday catalog, entitlement/opening balance, adjustments, leave requests (full/partial working dates if supported), submit/approve/reject/cancel with real role restrictions, approved balance debit exactly once, cancellation reversal exactly once, cross-year holidays/rest days and schedule-aware working day count.
- Missing schedule requiring explicit operator review, overlapping requests, missing balance, approved leave vs attendance OnLeave, punch preservation, absence conflicts and cancelled leave not becoming confirmed absence.
- Carryover and exit settlement on synthetic balances: no silently discarded statutory entitlement, before/after movement ledger, no duplicate settlement and **never interpret mere recording of days as proof of money paid**. No monetary leave payments in this E2E test.
- Reports: pending, upcoming, balances, entitlement history, filtering and summaries.

### G. Compensation, HR overview and reports — Phase 05

- Monthly/daily/hourly wage records with effective dates; baseline contract and compensation source consistency; rate history and valid overlaps, allowances/bonuses/commissions/deductions recurring vs one-time, cancellation, restricted salary access.
- HR Overview: headcount, primary-department-only counts, status metrics, needs-attention, leaves, attendance, expiring contracts, missing compensation, branch/date filters. Compare numbers with fixture records; verify updates appear **without manual refresh after save + navigation** where expected. Operational report drill-down and filters.
- Don't sum daily/hourly rates as comparable monthly wages without actual units; no salary/PII leak to HR viewer or other tenants.

### H. Egyptian payroll — Phase 06 (SAFETY CRITICAL)

- Draft period/run creation, valid and invalid period dates, employee inclusion and scope, effective compensation source, day/hour units, attendance, approved overtime, unpaid leave, one-time bonus and approved deductions; dry-run only.
- Test single-month and multi-period **same-employee** calculations, mid-year raises/bonuses, mid-month joiners, finalized run immutability, recalculation behavior, payslip viewing, sensitive redaction, self-view only for linked user, payment reference marked unverified (no real payments).
- **Independently establish expected numbers from legally current Egyptian sources and effective dates** (2025/2026), verify the right insurable wage caps, personal exemption vs 0%-bracket separation, progressive tiers, tax-base rounding, and **cumulative/year-to-date withholding**. Previous synthetic one-period vectors are not sufficient. Record formulas, period assumptions and discrepancies; tests do **not** certify legal compliance or replace independent payroll professional review.
- Exclude external bank transfer, production posting and tax authority filing; report missing functionality clearly instead of simulating success.

## 5. Mandatory UI/UX / design audit while browsing

You must **visually inspect every distinct HRMS route and major dialog**, not just run a DOM assertion. Evaluate:

- Actual Nexus design tokens and shared primitives, color contrast, typography, spacing, density, section hierarchy, placement of primary actions, consistent labels, error messages, states and helpful empty states.
- Navigation clarity: legacy `Staff Management` vs modern HRMS workspaces, hidden routes, breadcrumbs, context-switching, and excessive steps to a common task.
- Modal usability: Quick Add height and scroll, select popovers clipped by dialogs/viewport, keyboard tab order, focus trapping/restoration, escaped dialogs, submit visibility, disabled/loading controls, double submit.
- Employee Profile horizontal tabs on narrow screens: no inaccessible or hidden tabs, discoverable scrolling/overflow, logical information architecture, clear hierarchy of daily operational information vs compliance metadata.
- English LTR and Arabic RTL: real translated strings not raw localization keys; numbers, IDs, dates and mixed-script names; no clipped labels or wrong arrow direction.
- Dark and Light themes. Screen sizes: desktop **1440px**, tablet **768px**, mobile **390px** (and test one very narrow mobile viewport if issues appear). At minimum cover every page at desktop, and representative data-entry, dense tables, profile, attendance, leaves and payroll at tablet/mobile. Expand coverage when issues are detected.
- Keyboard operation and accessible labels/semantics, focus visibility, screen reader roles for data tables, color meaning not used alone. Use axe or existing a11y tooling only if already installed; manual keyboard checks remain required.
- Record issues as **actionable UX findings with screenshots**, not vague statements such as 'looks modern' or 'premium'. No unauthorized redesign in this audit.

## 6. Evidence requirements — screenshots DURING testing, not after

**All screenshots must come from real application state.** Do not generate mockup images and present them as evidence.

For **EVERY distinct route/page** capture at least:
- `desktop_dark` loaded screenshot;
- at least one screenshot of its **primary functional action / meaningful interacted state** (e.g. dropdown populated, form filled, validation error, confirmation, updated row);
- a screenshot of each **confirmed failure**, before any workaround/retry;
- additional Arabic/light/mobile screenshots for the assigned representative matrix (and all pages with observed locale/theme/responsiveness problems).

For **each critical end-to-end business journey**, capture before/after screenshots and a Playwright trace; enable video where supported and proportionate. Use meaningful file names such as `EMP-014_profile_rename_saved.png`, `EMP-014_directory_after_back_NO_REFRESH.png`, `LEAVE-022_approved_balance_change.png`, `PAY-031_draft_breakdown.png`.

Store under:
`docs/hrms/full-system-uat/owner-browser-deep-audit/evidence/screenshots/`
`docs/hrms/full-system-uat/owner-browser-deep-audit/evidence/traces/`
`docs/hrms/full-system-uat/owner-browser-deep-audit/evidence/videos/` (if enabled)
`docs/hrms/full-system-uat/owner-browser-deep-audit/evidence/logs/` (sanitized).

For each screenshot, the evidence index must state **Scenario ID, route, tenant/persona, state/action shown, timestamp and related assertion**. Do not take 100 near-identical images without meaning; still cover every route and meaningful state. Record errors, API responses, expected vs actual and DB checks with evidence links. Treat login/sensitive response material as secrets and sanitize artifacts.

## 7. Run method, regression, and honesty rules

- Use real browser actions for the UI. API/DB/code checks SUPPLEMENT browser tests; they do not count as browser evidence. For security bypass cases, direct authenticated HTTP checks are mandatory in addition to UI role checks.
- Verify **round-trip and cross-view synchronization** after every significant mutation: Save → UI updated → navigate away/back **without reload** → filter/search/list/overview displays latest → then hard reload to prove persistence. Cover stale data for names, branches, departments, positions, managers, contracts, schedules, leaves, compensation and attendance. Check query invalidation in actual runtime if stale behavior occurs; do not fix during audit.
- Include normal flow, invalid/missing inputs, conflicting changes, cancel/back, duplicate click/submission, permission denied, empty, loading and error behavior. Where applicable run bounded concurrency/retry tests in isolated DB only.
- Screenshot/trace each failure before retry. Record **flaky** separately even if later passes; unexpected server 500s and silent lost data are defects. Do not silently alter database columns, grant permissions, spoof API data or patch runtime state to force success.
- Never say `100% PASSED` if some scenarios are unexecuted/blocked or passed via workaround. Keep **original as-found** evidence separate from any follow-up retest. If new bugs are found, avoid expanding into an uncontrolled remediation loop; finish unaffected tests and propose fixes in owner-prioritized slices.
- P0: severe data loss/tenant or payroll security breach; P1: broken core journey, wrong stored values, wrong financial result; P2: meaningful usability/feature defect; P3: minor cosmetic/a11y wording impact. Record actual impact and repro, not labels alone.
- When existing manual UAT remediation slices remain unaccepted, preserve that status. A green agent test does not overwrite **Owner Acceptance**.

## 8. Deliverables (create all; keep them navigable)

Base folder: `docs/hrms/full-system-uat/owner-browser-deep-audit/`

1. `README.md` — run ID, branch/HEAD/environment, exact safe DB, browser visibility mode, personas, start/finish conditions and artifact navigation.
2. `ROUTE_ACTION_COVERAGE_INVENTORY.csv` — every actual HRMS route/action/state/role, with scenario IDs; flag routes not visible due to a permission/feature gate.
3. `SCENARIO_EXECUTION_LEDGER.csv` — PASS/FAIL/BLOCKED/NOT_RUN/NOT_APPLICABLE for **every** inventory scenario, expected/actual and precise evidence path.
4. `SCREENSHOT_INDEX.md` — page-by-page gallery index with links to **actual screenshot files** and what each shows.
5. `BROWSER_WALKTHROUGH_REPORT.md` — chronological navigation and real user actions with screenshots; note failures, reload/no-reload checks, language/theme/mobile views.
6. `DEFECT_REGISTER.md` — repro steps, P0–P3, frontend/API/DB findings, suspected vs proven cause clearly separated, and smallest recommended corrections; group by logical slice. Never overwrite existing historic defect report.
7. `UI_UX_DESIGN_REVIEW.md` — page-specific observations against actual SCRIPE Nexus components/tokens with screenshot links, accessibility, responsiveness, translations and navigation.
8. `SECURITY_ARCHITECTURE_AND_DATA_CHECKS.md` — bounded permission/tenant, API field exposure, HRMS/Organization/Party/Identity/Media boundaries, migrations and data integrity; no speculative wide refactor.
9. `PAYROLL_FINANCIAL_RECONCILIATION.md` — independent expected results, statutory source/effective dates, sample calculations, cumulative multi-period outcomes, suspected gaps; no compliance overclaims.
10. `FINAL_OWNER_BROWSER_AUDIT.md` — route/action counts, true executed statuses, screenshot/trace counts, first blocking issues, recommended owner-verification order and **one** verdict: `READY FOR OWNER REVIEW` or `BLOCKED BY CONFIRMED DEFECTS` or `PARTIAL — ENVIRONMENT BLOCKED`.
11. Playwright specs/test helpers in the repository's **existing E2E test location** (not under docs) with commands to rerun selected suites. Don't add extensive infrastructure or new dependencies.

For every major HRMS domain, include at least one **working screenshot index entry that can be opened directly**. Screenshots without corresponding execution assertions are **not** proof of passing.

## 9. Completion and communication behavior

- **Begin by opening the real visible browser and navigating HRMS** after the minimal safety preflight. Do not spend the entire assignment on discovery, builds or writing plans.
- Work through the current route/action inventory in coherent waves: Environment & Navigation → Employee Core/Organization → Lifecycle/Contracts/Personal/Documents → Scheduling/Attendance → Leave → Compensation/Dashboards → Payroll → Roles/Security → UI/UX/Responsive/RTL → Final ledger reconciliation.
- Update the ledger and write evidence as you execute each wave. On scenario failure, record and continue unaffected waves; avoid early stopping after the first defect.
- Send short progress notes **at major wave boundaries** with actual scenario status counts and artifact locations. Do not declare success until the inventory is reconciled.
- At the end show **precise coverage**, including what could not be executed and why, along with clickable screenshot gallery paths. Do not self-certify production readiness; owner UAT and statutory/financial sign-off remain separate gates.
- **Do not begin Slice 3 or any unrelated implementation. Do not close Slice 2 as Owner Accepted.** Testing now; product fixes need separate owner authorization.

**START NOW: verify safe environment, open the visible browser, interact with `/hrms` and `/hrms/employees`, capture first screenshots, then execute the complete coverage inventory.**
