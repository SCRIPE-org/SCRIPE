# SCRIPE Venue Release-Readiness Audit — 2026-09-13

**Audit status:** Venue changes are committed and ready for controlled user acceptance testing;
they are not yet a 100% production-readiness approval.

## Scope and local state

- Primary superproject worktree: `E:\Scripe_pro\SCRIPE`, local branch `Venue`, at
  `f52b79cfd5f54246a4cd73f8fbcc60a5376b3698`. It is two local commits ahead of
  `origin/Venue` and has no remote-only commits. Backend and Frontend both match their respective
  `origin/Venue` heads exactly.
- One additional registered worktree exists: `E:\Scripe_pro\SCRIPE-worktrees\venue-exec`, branch
  `venue-m1`, at an older superproject commit. It has distinct uncommitted report changes and a
  dirty Backend submodule (18 tracked RSB files plus one untracked Entitlements test at audit
  time). It must not be deleted until those differences are consciously preserved, merged, or
  explicitly discarded by its owner.
- The primary worktree is clean. The API-test dependency remediation, RSB resource-deletion
  integrity guard, and Frontend audit fixes are committed in their submodules; the superproject's
  two local commits record the evidence/decision package and updated submodule pointers. No change
  is staged or pushed.

## Evidence obtained in this audit

| Gate | Current result |
|---|---|
| Backend solution build | Passed; 0 errors. |
| API integration test project dependency remediation | Passed: `Testcontainers.PostgreSql 4.15.0` resolves `SSH.NET 2026.0.0`; project build has 0 warnings / 0 errors. |
| Full backend tests | Passed for all non-Docker projects; CLI correctly skipped Docker-backed integration tests because Docker is unavailable. |
| Full RSB Application tests after cleanup reconciliation | Passed: **380 / 380**, including the resource-deletion FK guard. |
| Frontend TypeScript | Passed after repairing the current Venue defects and the Slice 6 audit fixes. |
| Frontend Vitest | Passed serially: **110 files / 727 tests**. The default parallel run exhausted machine memory, so its failure is environmental rather than accepted test evidence. |
| Frontend production build | Passed; 133 routes generated. |
| Pending-model-change checks | Passed for RSB and Entitlements on PostgreSQL, SQL Server, and Oracle. |
| `git diff --check` | No whitespace errors in current superproject, Backend, or Frontend diffs. |
| Venue-scoped lint | Passed: 0 warnings / 0 errors after hook-dependency cleanup. |
| Global lint | Frontend `npx eslint . --quiet` completed with no diagnostics. The full Backend `dotnet format --verify-no-changes` runner repeatedly left idle analyzer workers and returned no diagnostic/exit result on this host; it must be repeated in CI or a clean developer host before a 100% formatter claim. |

## Slice-to-evidence reconciliation

All six operator-slice reports exist under `reports/` and were re-read against the current module
layout and test inventory. Their claims are implementation-complete with automated evidence; this
audit does **not** promote them to production-ready while the global-lint and Docker/provider gates
below remain open.

| Slice | Operator outcome | Current conclusion |
|---|---|---|
| 1 | Facility resource profile and safe availability authoring | Implemented; source ownership remains Facility Operations for profiles and RSB for booking-time availability. |
| 2 | Guided booking workspace | Implemented; prior build/type/lint evidence is recorded, with provider integration still environment-unverified. |
| 3 | Operations calendar | Implemented; existing report records bounded tenant-scoped day projection and 133-route production build evidence. |
| 4 | Booking 360 | Implemented; audit fixes corrected real Facility-id and lifecycle-action mismatches rather than adding a parallel authority. |
| 5 | Check-in, completion and no-show operations | Implemented; named CAS transitions and RSB tests remain present. |
| 6 | Cancel, reschedule and change-resource operations | Implemented; 380/380 current RSB tests cover the post-audit branch, and focused frontend/type/lint evidence is green. |

## Defects found and corrected during audit

1. `venue/di.ts` had a malformed block comment that made Booking 360 test files fail to transform.
2. The locale registry redeclared `profileEn`/`profileAr` for the Venue resource profile slice.
3. Venue Overview called a non-existent `getDayProjection` method and relied on fields absent from
   the actual Operations Calendar contract. It now calls the tenant-scoped `getDay` contract after
   resolving the facility's published resources and operating timezone.
4. The venue DI container used a mismatched Facility Resource Profile picker property name.
5. Venue Overview passed an unsupported `label` prop to `LoadingSpinner` and had one unused icon
   import.
6. Slice 6 resource change passed the reservation Resource id where its same-Facility candidate
   filter required a Facility id; it now uses the resolved Facility identity.
7. Slice 6 cancellation exposed only Held and Confirmed despite T13 being legal from Draft,
   Requested, Held, PendingApproval, and Confirmed; UI and view-model eligibility now match the
   backend lifecycle matrix.
8. The older `venue-exec` worktree exposed one missing integrity guard not present on the primary
   branch: a SchedulableResource could be soft-deleted while a Reservation retained its restrictive
   same-module FK. The primary branch now rejects that deletion, including when the reservation is
   soft-deleted, so the resource purge cannot become permanently blocked. The remaining worktree
   changes are superseded by newer CAS, availability-validation, resolver, and capacity logic.

## Release blockers and explicit limitations

1. **Backend formatter evidence is incomplete.** The full verify-only formatter hung in this host
   with idle analyzer workers and emitted neither diagnostics nor an exit result. Repeat the exact
   command in CI or a clean developer host; then fix any reported files before claiming global
   formatter compliance.
2. **Docker-backed/API integration tests remain unverified.** Docker CLI is installed, but its user
   configuration is inaccessible and the daemon pipe is absent. Per the current user-testing scope,
   this is explicitly deferred; it still blocks a production-readiness approval.
3. **Worktree deletion still needs an explicit discard decision.** The reviewed `venue-exec`
   changes are no longer needed for the primary branch after carrying its one missing integrity
   guard forward, but force-removing it would irreversibly discard its uncommitted patch and
   untracked regression test.

## Safe cleanup decision

- Removed confirmed generated workspace caches: `.codex-temp`, `.codex-audit-npm-cache`,
  `.dotnet-cli`, and the redundant `scripe.bundle` backup.
- Keep `E:\Scripe_pro\SCRIPE-worktrees\venue-exec` until its owner explicitly confirms disposal;
  Git safety review correctly rejected a forced removal while it remains dirty.

## Required next actions before commit/push approval

1. Repeat `dotnet format SCRIPE-Backend.sln --verify-no-changes --no-restore` in CI or a clean
   developer host and fix any real diagnostics.
2. Run Docker-backed API/integration and provider migration checks in a Docker-capable environment
   before a production-readiness claim (deferred for the immediate user-testing scope).
3. Explicitly approve disposal of the now-superseded `venue-m1` worktree, then remove its Git
   registration and confirm a single-worktree topology.
4. Push the two current superproject commits, plus this documentation correction once committed,
   when the user authorizes a remote push.

## Proposed commit boundaries once the remaining gates are closed

The Backend and Frontend commit groups below are already committed and their submodules match
`origin/Venue`. The superproject evidence package is committed locally but not yet pushed.

1. **`fix(venue): harden booking operations and overview contracts`** in `SCRIPE-Frontend` — the
   16 current frontend files: Booking 360 action eligibility, Facility-id handoff, hook cleanup,
   DI/locale repair, and the Overview calendar-contract correction plus their tests.
2. **`fix(rsb): protect resource deletion while reservations retain its FK`** in
   `SCRIPE-Backend` — the repository/handler/localization/test change that rejects deletion while
   any Reservation references the SchedulableResource; tested by the 380-test RSB suite.
3. **`chore(test): upgrade PostgreSQL test container dependency`** in `SCRIPE-Backend` — only
   `tests/API.IntegrationTests/API.IntegrationTests.csproj`, upgrading
   `Testcontainers.PostgreSql` 3.10.0 → 4.15.0 and eliminating the vulnerable SSH.NET graph.
4. **`docs(venue): reconcile operator slices and release evidence`** in the superproject — the
   Slice 1–6 reports, baseline/decision records, handoff, execution ledger, and this audit report.

The staging review must exclude every `venue-exec` file unless its owner explicitly chooses a
separate merge.
