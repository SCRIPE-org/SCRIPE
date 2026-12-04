# 04 — Phase 01 Acceptance, Testing and Evidence Contract

## 1. Mandatory acceptance matrix

Use status `PASS / FAIL / BLOCKED / NOT RUN` and link each result to test command, API/UI evidence or code file. **A build passing does not mean these behaviors are verified.**

| ID | Required proof |
|---|---|
| AC-01 | Staff reported in 7 old entities/controllers remains intact; stable `StaffMember` technical IDs, lookup/reader contracts and active legacy URLs preserved or compatibility proven |
| AC-02 | Authorized operator creates a real HR staff record with name, branch and hire date only; no login account required; result persists and appears in employee list after reload |
| AC-03 | Employee Code is generated on backend, unique per tenant under parallel creates, independent of branch/department, never reused; deterministic upgrade for preexisting staff with no code |
| AC-04 | Existing staff numbers/legacy numbers remain recoverable with no silent renumbering; import UI not required |
| AC-05 | Directory list/search/paging/filters/detail all enforce tenant + effective branch/org scope; direct API URL cannot bypass, and returned counts agree with scope |
| AC-06 | Basic employee edit validates IDs/existence, current version, feature/permissions; denied requests change nothing |
| AC-07 | One home branch, zero/one primary department, zero/many distinct additional departments in same branch; changing branch cannot leave invalid departments |
| AC-08 | Same tenant Job Definition can be used by multiple employees/branches; job/grade codes unique per tenant; inactivation doesn't orphan historical references |
| AC-09 | Manager can belong to a different department/branch of same tenant; self/cross-tenant/circular reporting are rejected server-side |
| AC-10 | Manager/org relationships never implicitly grant permission; scoped API query/mutation checks verify this |
| AC-11 | History for meaningful changes includes actor/time/event without leaking private fields, using existing audit or dated records without an unnecessary platform engine |
| AC-12 | Existing data and staff lookup/reader/deletion event behavior are migration-safe; no orphaned/rewritten linked staff IDs |
| AC-13 | HRMS soft-delete cleanup verified; no unapproved hard purge of employee or employment records after an assumed 30-day window |
| AC-14 | Current frontend architectural flow and module-owned endpoints adhered to; real API data only, no mock fallback, empty routes or direct view-to-HTTP calls |
| AC-15 | Employees, Quick Add, Profile, Jobs/Grades usable in EN/AR, LTR/RTL, light/dark, desktop/narrow screens with access/empty/loading/error/validation states |
| AC-16 | Legacy seven CRUD entry points/APIs and feature/menu/permission registration not regressed; unauthorized access rejected server-side |
| AC-17 | Clean install and existing-data **upgrade** migration tested for each locally runnable intended provider; unavailable providers explicitly UNVERIFIED, not PASS |
| AC-18 | Phase 01 remains bounded: no contracts, attendance, shift, leave, payroll, broad Person rewrite, dashboard or new HRMS parallel implementation |

## 2. Minimal high-value automated scenarios

### Backend domain/application

- Create employee; required fields and bad branch; optional department/job/manager.
- Branch vs. department consistency, duplicate supporting department and primary overlap.
- Manager self/cross-tenant/cycle and different-branch permitted; test a potential concurrent cycle if relevant to actual update mechanism.
- Job/Grade tenant uniqueness and safe inactivation while referenced.
- Employee code allocation **parallel (>=20 requests)** or equivalent actual DB concurrency proof; no duplicate codes, no accidental duplicate staff when retried.
- Legacy staff code backfill and stable internal staff IDs on a representative upgrade fixture.
- Correct failure/Result mapping and no sensitive payload leakage in error/audit output.

### Database/API/integration

- Two tenants with overlapping employee codes but no accessible cross-tenant details/search.
- One user allowed branch A but not B; try list, direct get-by-ID, create, update, manager lookup and Job settings outside scope.
- Permission-only user role verifies read/edit/create separation.
- Provider-safe migration on clean DB and upgrade from existing HRMS tables and realistic rows where local DBs are available.
- StaffReader/lookup consumer contract tests, menu permission/feature gate parity, soft-delete cleanup safety test.

### Frontend

- Module ViewModel → Repository → Service → API mapping for directory and save; correct cache invalidation after create/update.
- UI form field validation and backend validation errors, no double-submit.
- Navigation and route guards on known legacy vs. new employee paths.
- Arabic/English translation key parity, RTL mixed codes, both themes, responsive/mobile states.

Use the **existing test stack** and actual supported commands. Do not introduce a new test framework simply to implement these checks.

## 3. Manual E2E scripts

**E2E-A (new tenant):** permitted HR operator → create employee → see generated code → profile → edit job/department → refresh → search by code → history. Record screenshots and API result.

**E2E-B (same tenant with scopes):** branch-A scoped actor → view A → attempt B via list filter/direct URL/update/manager picker → deny where required. Manager relationship itself doesn't upgrade permissions.

**E2E-C (manager/org):** manager in another branch is accepted if tenant/admin scope allows; self/cycle/foreign tenant are denied; change home branch with old departments rejected unless reconciled.

**E2E-D (migration):** populate old staff/records/assignments → upgrade → old IDs still resolve via existing staff reader/controller → generated codes consistent → no unexpected purge.

**E2E-E (UX):** EN/LTR light and AR/RTL dark at desktop + 360px; empty states, long Arabic names, simulated API fail/retry, user without Add/Edit permissions.

## 4. Required execution report inside repository

At Phase 01 end produce:

```text
SCRIPE/docs/hrms/phase-01/PHASE_01_IMPLEMENTATION_EVIDENCE.md
```

Sections (concise, factual):

1. Local repos, branches, baseline SHAs/status, worktrees, preservation of preexisting changes.
2. Reconciliation table: reported vs verified current code + Keep/Evolve/Preserve/Defer decisions.
3. What changed by module, with code paths and migrations; old Staff APIs/consumers impacted and outcomes.
4. `AC-01` ... `AC-18`: PASS/FAIL/BLOCKED/NOT RUN, with evidence links.
5. Command + exit code matrix: dotnet build/test, frontend lint/typecheck/build, migration tests/DB versions if actually run. Skipped/unavailable clearly noted.
6. Security and concurrency scenarios, problems, fixes and residual risks.
7. Screenshots/video/URLs for real Employees, Add, Profile, Job Catalog in EN/AR and light/dark if CUA/browser accessible; otherwise specific manual verification steps and blocker reason.
8. Phase 02 handoff gaps only; no Phase 02 code.

## 5. Stop gates and handoff semantics

- Do not use **PASS** for unexecuted browser or database tests.
- Do not silently reset, drop, backfill-with-guesses, purge, or rewrite existing production-style records.
- Do not call Phase 01 production-ready while key tenant isolation, migration or employee-code concurrency gates are blocked.
- Complete all safe local tasks even when one external gate (e.g. unavailable DB provider) is blocked, and deliver a precise final status: `READY FOR ACCEPTANCE` or `BLOCKED` with exact missing evidence.
- Preserve current Git work; **no commit, push, merge, PR, force reset, remote access or cleanup of unrelated worktrees** unless explicitly approved by the owner / binding repo procedure.
