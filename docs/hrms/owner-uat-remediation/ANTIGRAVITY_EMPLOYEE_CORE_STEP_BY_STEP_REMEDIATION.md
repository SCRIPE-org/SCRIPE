# SCRIPE HRMS — Employee Core Owner-UAT Remediation (Step-by-Step)

**Date:** 2026-11-02  
**Mission:** Resolve confirmed Owner-UAT issues in the **existing** SCRIPE HRMS Employee Core, one narrowly bounded slice at a time, with real tests and owner sign-off **before starting the next slice**.  
**Execution mode:** **IMPLEMENT + VERIFY + HAND OFF EACH SLICE**, not audit-only and not a six-phase rewrite.  
**Initial authorization:** **EXECUTE SLICE 1 ONLY.** After Slice 1, stop and wait for the owner to explicitly approve continuation. This hold applies again after every subsequent slice.

---

## 0. Existing context and observed evidence

The owner manually opened `/hrms/employees`, added a new fictional employee, and inspected Employee Directory / Employee Profile. Do **not** restart the 231-scenario system-wide audit.

Owner-UAT observations (not all are proven root causes):

| ID | Evidence / symptom | Priority | Proposed slice |
|---|---|---|---|
| HR-FUNC-001 | During Quick Add, **Home Branch = `Gezira Main Campus`** was visibly selected for employee **`Ahmed HRMS-UAT` / `EMP-000006`**; after successful creation, Employee Directory shows `—` under Home Branch. | P1, investigate | 1 |
| HR-FUNC-002 | **`Mohamed Emad` / `EMP-000004`** has blank organizational labels in directory/profile even though the owner reports having entered organizational information. Whether it was actually persisted is unknown. | P1, investigate | 1 |
| HR-FUNC-003 | Other `Position`/`Department`/`Grade`/`Manager` options were visible in dropdown screenshots; **visibility/opening a dropdown does not prove the value was selected or submitted**. Verify each actual value separately. | Verification | 3 |
| HR-UX-001 | Quick Add requires separate `First Name` + `Last Name` inputs. Owner prefers one **Full Legal Name** field, suitable for Arabic / Egyptian multi-part names. Earlier Phase 01 specification also preferred Full Name as the user-facing required field. | P2 product/UX | 2 |
| HR-UX-002 | Quick Add is tall, requires inner scrolling, and mixes minimum entry with several optional organizational fields. | P2 UX | 4 |
| HR-UX-003 | Employee Profile tabs stretch beyond the available width and some tabs/actions appear clipped or hard to discover. | P2 UX | 4 |
| HR-UX-004 | HRMS sidebar still emphasizes legacy `Staff Members`, `Employment Records`, `Staff Assignments`, `Staff Availability`, etc., despite implemented Employees, Attendance, Leaves, Compensation, Payroll. | P1 UX/navigation | 5 |

**Evidence sources:** Owner-supplied screenshots from 2026-11-02, accepted Phases 01–06 reports, actual repository and runtime. A screenshot proves rendered UI only; code, API, persisted data and executed tests determine technical truth.

### Constraints and architectural authority

1. Read repository `AGENTS.md`, existing skills/governance, `docs/hrms/phase-01/` through `phase-06/` only as needed, and the present frontend/backend module organization. **Actual code is source of truth.**
2. Keep the existing `Hrms` module: Clean Architecture / existing CQRS + Result pattern / tenant-isolated EF schema and provider conventions; keep frontend View → ViewModel → Repository → Service → API and the shared UI conventions (`@core/ui/*`, existing token system; inspect the actual Nexus implementation).
3. Respect canonical module ownership: **OrganizationCore** owns branches/departments; **PartyKernel** owns canonical person/contact details where the current approved integration actually exists; **Identity** owns login/access; **HRMS** owns employment/assignments. Use existing logical-ID Readers/contracts; no cross-module physical FKs, no duplicate modules, no global rewrites.
4. Preserve legacy staff APIs, IDs, readers (`IStaffReader`), routes and existing consumers in Venue/Academy/other modules. Do not silently overwrite historical employee data.
5. No schema migration unless a demonstrated persistence defect requires one; if required, generate provider-specific safe migrations, test a fresh/upgrade PostgreSQL path, and clearly state unverified provider engines. Never manually patch shared DB schema as the 'fix'.
6. **Keep all product data isolated.** Verify the connection string / selected tenant before any write. Run tests against isolated UAT/scratch data and fictional staff. Never delete, reset, reseed, or perform mass updates on `SCRIPE_SHARED`, production or any shared environment without explicit owner authorization. For legacy employee `EMP-000004` inspect read-only unless owner explicitly approves mutation.
7. Preserve existing worktree changes; inspect `git status` before and after. **No commit, push, merge, rebase, branch reset or PR** without authorization.
8. Do not implement Attendance, Leaves, Payroll, new HR features, major styling overhaul, a new form framework, a new navigation shell, new permissions engines or a PartyKernel rewrite.

---

## Execution protocol — STRICT ONE-SLICE-AT-A-TIME

**Do not launch all slices concurrently. Do not delegate parallel code changes. Do not claim the whole assignment COMPLETE after passing only Slice 1.**

For every slice, in this order:

1. **Reproduce** the issue against a running real application (headed/visible browser if supported; otherwise collect trace/video/screenshot), recording exact tenant, route, steps, API responses and actual stored values.
2. **Locate and explain root cause** using the smallest relevant path in UI payload → API contract/controller → CQRS handler → repository/EF → database → query/DTO → frontend mapping → rendered UI. Do not guess and immediately add new fields.
3. **Apply the smallest safe fix**, keeping approved ownership and existing architectural conventions intact.
4. **Verify** targeted unit tests, real PostgreSQL integration where data persistence is involved, and actual headed-browser interactions with real backend. Include positive, negative and reload checks. Run TypeScript/lint/build or relevant backend build as touched.
5. **Report evidence**: before/after screenshots, relevant network status, database persistence assertions where applicable, changed files, executed commands + exit codes, passing/failing/blocked criteria, and any caveats.
6. **OWNER CHECKPOINT:** Provide exact URL, affected test employee/tenant, and 3–6 concise steps for the owner to manually try. Mark slice `READY FOR OWNER UAT`, **stop**, and **wait for explicit owner approval** (e.g., “كمل”, “approve slice 1”) before touching the next slice. If a mandatory gate fails, mark `BLOCKED` and fix only within the same slice; do not proceed automatically.

No additional full-system audit between slices; run only the affected regression tests and a final focused smoke pass at the end.

---

## Slice 1 (EXECUTE NOW): Employee Home Branch persistence & display

**Goal:** A selected/authorized Home Branch survives create and update and is correctly displayed in Directory, Profile, and Edit; legacy rows are classified accurately. Do not change the Full Name UI or sidebar in this slice.

### Investigation

- Reproduce the owner-visible case: selected `Gezira Main Campus` on Quick Add of `Ahmed HRMS-UAT` (`EMP-000006`), then directory renders `—`.
- Inspect (read-only) the existing `EMP-000006` DB row, matching record by internal ID and **tenant**; inspect `EMP-000004` too (the user's report of filled fields is evidence to investigate, not proof of persistence).
- Check whether the selected value is an Organization **branch, site or another unit type**; confirm its ID, tenant ownership, active state and cross-module Reader contract. Do not coerce site IDs into branch IDs.
- Trace Quick Add form state, `HomeBranchId` payload and server response, Create/Update staff handlers, repository persistence and EF mapping, `GetStaffMembers` list projection, detail query, frontend mapper, and branch-name lookup/rendering.
- Identify whether the problem is **lost input, backend failure to persist, scope/filtering, wrong identifier type, DTO omission, stale cache, or missing label resolution**. More than one cause may exist.
- Check existing branch-required validation and legacy record behavior. An old staff row with no persisted branch must not be displayed as if assigned.

### Acceptance scenarios (mandatory, real API/DB)

1. Create a *new fictional test employee in isolated UAT* with an existing authorized Home Branch: API succeeds; tenant-qualified DB record persists correct **HomeBranchId**; Directory, Profile Overview, Employment tab and Edit preselection all show **correct branch label**, including after hard reload/re-login.
2. Change branch via supported edit flow (if changing it is permitted): branch ID and labels update consistently; dependent primary/additional departments are validated/cleared/reconciled per current domain rules; audit/history correctly reflects a material change.
3. Cross-tenant, nonexistent and unauthorized branch IDs must be rejected by the **backend**, with no partial writes; do not infer permission from manager or department membership.
4. Search, branch filtering and server-side pagination continue returning correctly scoped, named results; no extra client-side-only security filter.
5. `EMP-000004` and `EMP-000006`: report actual stored organization fields and why each currently displays `—`. **Do not backfill or edit these owner records without permission.** If one truly lacks stored branch, state `unassigned/legacy` accurately instead of inventing a name. Offer a safe targeted repair action after owner review.
6. Existing modules/legacy routes/reader contracts stay intact; no new cross-module EF FK.
7. Add targeted automated regression tests reproducing the exact defect, plus browser screenshot/trace and DB assertion; do not count in-memory mocked save as sufficient persistence evidence.

### Slice 1 closure report

Create/update:

`docs/hrms/owner-uat-remediation/SLICE_01_BRANCH_PERSISTENCE_AND_DISPLAY.md`

Include a one-line conclusion: **`PASS — READY FOR OWNER UAT`** or **`BLOCKED`**, with a proof table. When PASS, **STOP. Ask the owner to manually verify and authorize Slice 2.**

---

## Slice 2 (ONLY AFTER OWNER APPROVAL): Full Legal Name input and canonical data semantics

**Product requirement:** During employee creation, user should enter **one `Full Legal Name / الاسم الكامل`**, not be forced to choose a split of a multi-part Egyptian/Arabic name. Use a natural example `أحمد محمد عبد الرحمن السيد`. Optional display/preferred name only if already supported or clearly justified. No mandatory English name.

**Before implementation:** trace canonical Party/person ownership and current `StaffMember.FirstName` / `LastName` usage, legacy contracts, searches, field-level audit redaction, profiles, and non-HR consumers. Identify an **honest, non-lossy persistence contract**. Do **NOT** automatically split a full Arabic name at first/last whitespace and pretend the split is legally accurate. Do **NOT** store fake last names or silently create divergent independent canonical person records.

Keep the most compatible small change possible. If a safe non-lossy solution requires an incremental API/model change, document and test it; preserve old stored names, serializers, list/search behavior, and existing authorized linked Party profile semantics. Do not introduce a generic naming engine or refactor PartyKernel.

**Acceptance:** create and edit Arabic 3–5-part names, English names, mixed-script names and long names; exact persisted/retrieved value and search parity; old staff still display correctly; no name leakage in audit logs; no arbitrary truncation; accessibility/RTL checks; actual browser verification. Report `SLICE_02_FULL_LEGAL_NAME.md`, then **STOP for owner approval**.

---

## Slice 3 (ONLY AFTER OWNER APPROVAL): Other organizational fields round-trip

For `Primary Department`, `Job Position`, `Job Grade`, `Direct Manager`, and supported additional departments:

- Separate **opened dropdown** from **selected-and-submitted** values; previous screenshots do not prove all options were saved.
- On isolated fictional employee, explicitly select each value, submit, then verify **request, persisted logical IDs, detail DTO, directory/profile labels, edit preselection, filtering** after reload.
- Validate department belongs to selected branch; cross-tenant references fail closed; manager cannot report to self/form cycle; no permission grants inferred from manager.
- Confirm when the as-built editor creates an immediate assignment vs a dated lifecycle change. Preserve timeline/audit and existing assignment source of truth; no parallel staff-assignment system.
- If the data already works, write proof and **make no code change**.

Report `SLICE_03_ORGANIZATIONAL_FIELDS.md`, then **STOP for owner approval**.

---

## Slice 4 (ONLY AFTER OWNER APPROVAL): Quick Add & Profile UX refinement

Keep the approved Nexus system; **improve ergonomics, not business scope**.

- Quick Add: show only mandatory essentials by default (`Full Legal Name`, `Home Branch`, `Hire Date`) plus optional work contact if well justified. Put existing optional `Department`, `Position`, `Grade`, `Manager` under a simple **expandable `Additional Employment Details`** area; keep all options and behavior available. No multi-step wizard.
- Keep submit/cancel actions **always reachable** (sticky footer or correct dialog layout), keyboard focus/focus trap and scroll behavior accessible at 1366/1440px and ~390px; empty/loading/error/validation states; avoid nested clipped dropdowns.
- Profile: make tab navigation discoverable and keyboard accessible at desktop/mobile (sensible horizontal scroll with visible affordance or existing shared tab pattern; do not silently hide Compensation/Documents/Leaves); selected tab and focus must be visible; protect sensitive tabs by permissions.
- Technical retention/compliance notices should not overwhelm everyday HR info; keep necessary content reachable in an appropriate secondary section rather than delete legal information.
- Verify EN/AR, RTL/LTR, dark/light, and long localized labels against the real UI; no new UI library or global design-system edits.

Report `SLICE_04_EMPLOYEE_UX.md`, with before/after screenshots, then **STOP for owner approval**.

---

## Slice 5 (ONLY AFTER OWNER APPROVAL): HRMS navigation / legacy compatibility

Replace the everyday `Staff Management` **menu presentation** with business-oriented navigation across existing, authorized pages: `HR Overview`, `Employees`, `Attendance`, `Work Schedules`, `Shift Templates`, `Leave Management`, `Compensation` (if an existing route is appropriate; otherwise employee-profile tab), `Payroll`, `Reports`, `HR Settings → Jobs / Grades`.

- Inspect **existing** `HrmsMenuProvider`, module menu seeding, entitlement gates, roles and permissions, workspace shell and route registration; follow native SCRIPE menu UX. Avoid duplicate entries and inaccessible/dead links.
- Legacy staff records, assignments, qualifications, certifications, competencies, availability still exist and **must remain accessible by appropriate legacy URLs / employee profile / secondary settings**; do not delete DB entities, services or routes as a cosmetic fix.
- Do not imply every company has payroll access: feature gate and server permission-based visibility are mandatory, and deep links still enforce server authorization.
- Verify navigation in a freshly provisioned test tenant (no manual menu seeding), authorized and unauthorized roles, AR/EN, tablet/mobile, browser reload and deep links.

Report `SLICE_05_HRMS_NAVIGATION.md`, then **STOP for owner approval**.

---

## Final focused closure (only after Slice 5 owner approval)

- Run one bounded user journey: Quick Add by Full Name → selected Branch and optional Department/Job/Manager → Directory/Search → Profile/Edit → navigate Contracts/Attendance/Leaves/Payroll *without modifying these modules*, confirming authorized routes remain reachable.
- Run touched backend/frontend builds, relevant regression tests and a real PostgreSQL acceptance test. List actual commands, exit codes, PASS/FAIL/SKIPPED; distinguish tests that were not run.
- Summarize actual fixed bugs vs verified-no-fix, deferred items and any residual risks. No generic “231/231 passed” without executing them again.
- Update `docs/hrms/owner-uat-remediation/FINAL_EMPLOYEE_CORE_OWNER_UAT_HANDOFF.md` and provide exact manual owner verification routes.
- **Do not call the whole HRMS production-ready** based solely on this Employee Core work.

## Response format at end of EACH slice

1. **Slice & verdict:** PASS — READY FOR OWNER UAT / BLOCKED.
2. **Root cause or verified-as-working:** exactly which layer(s), not assumptions.
3. **What changed:** smallest files/contracts/migrations; no unrelated changes.
4. **Test proof:** commands/exit codes, real API and DB evidence, headed browser screenshots/trace.
5. **Owner test now:** exact URL and concise reproduction/verification sequence.
6. **Next step:** `WAITING FOR OWNER APPROVAL` — do not proceed until instructed.

**Start now with Slice 1 only: prove and repair Home Branch persistence/display.**
