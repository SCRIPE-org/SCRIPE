# Frontend Acceptance Results

## Current final-state verification — 2026-10-21

From `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`, the Venue customer-create intent ViewModel and view tests passed with the installed Vitest binary: `node_modules\.bin\vitest.cmd run src/modules/venue/customers/src/presentation/viewmodels/useVenueCustomersViewModel.test.tsx src/modules/venue/customers/src/presentation/views/VenueCustomersView.test.tsx --reporter=dot` — **exit 0; 2 files, 6 tests passed**. A sandboxed invocation failed before test discovery on an `EPERM` temporary-file rename; the successful run was executed outside the sandbox. The full frontend type check `node_modules\.bin\tsc.cmd --noEmit --pretty false` passed **exit 0**, with no diagnostics.

The `pnpm.cmd build` wrapper did not start Next: Corepack failed to fetch pinned `pnpm@9.15.4` metadata from the npm registry (exit 1). The already-installed `node_modules\.bin\next.cmd build` then reached Turbopack but failed while spawning its PostCSS worker for `src/app/globals.css` (exit 1). To distinguish that tool path from a source compilation failure, `node_modules\.bin\next.cmd build --webpack` was run outside the sandbox: **exit 0**, Next.js 16.2.5, Webpack compile **88s**, internal TypeScript **67s**, and **149/149** static pages generated. No dependency installation or lockfile change was made. The full Vitest regression suite was not rerun; its latest broad pass remains Stage 308 (2,782/2,782 before the latest Venue customer-create correction). Party browser/API E2E remains unverified.

## Venue customer-import retry acceptance — 2026-10-21

The customer spreadsheet import now retains one idempotency key per parsed-batch row, tracks successful and failed rows, and exposes retry for failed customer rows only. A replay uses the same key; rows already reported successful are skipped. New file parsing creates a new batch key. This uses the existing `CustomerCreateOptions`/Party API idempotency header contract. Court spreadsheet import remains single-attempt because a durable resource-create key contract was not verified.

Post-change verification from `SCRIPE-Frontend`: `node .\node_modules\vitest\vitest.mjs run src/modules/venue/reports/src/utils/excelDataImport.test.ts src/modules/venue/reports/src/presentation/components/ImportDataModal.test.tsx src/modules/venue/reports/src/presentation/views/VenueReportsView.test.tsx src/modules/venue/reports/src/presentation/viewmodels/useVenueReportsViewModel.test.tsx --reporter=dot` — **exit 0; 4 files, 11 tests passed**. The hook test simulates a two-row partial batch: the completed customer is not resubmitted, while the failed customer reuses the identical key. `node_modules\.bin\tsc.cmd --noEmit --incremental false` — **exit 0**. Focused Oxlint — **exit 0** with four existing warnings (unused `sites`, unused parse catch variable, and two state-setting effect warnings); no new warning was reported for the retry behavior. `node_modules\.bin\next.cmd build --webpack` — **exit 0**, compiled successfully, passed Next's TypeScript phase and generated 149/149 static pages. The first sandboxed build attempt failed before compilation with `EPERM` creating a `.next` route directory; the same command passed with authorized workspace write access. Live API replay, browser E2E and full Vitest regression were not run after this change.

## Final closure update — 2026-10-21

## Venue customer-create intent correction — 2026-10-21

The Venue customer-management ViewModel previously called `customerRepository.create` without `CustomerCreateOptions`; `CustomerPickerService` therefore generated a new random key on each invocation. After an ambiguous response, submitting the unchanged form could create a second Party identity under a different durable key. The ViewModel now retains a stable key for the trimmed-name/type fingerprint across failures, rotates it if the payload changes, and clears it after success. Existing Party create endpoints and handlers accept the header and store tenant-scoped receipts; no Party source was changed.

Verification from `SCRIPE-Frontend` using installed dependencies: `node .\\node_modules\\vitest\\vitest.mjs run src/modules/venue/booking/src/data/services/CustomerPickerService.test.ts src/modules/venue/customers/src/presentation/viewmodels/useVenueCustomersViewModel.test.tsx --reporter=dot` — **exit 0, 2 files / 9 tests passed**. `node_modules\\.bin\\tsc.cmd --noEmit --incremental false` — **exit 0**. Focused Oxlint — **exit 0**, with two existing warnings on the initial-fetch effect (`react/set-state-in-effect`, `react-hooks/exhaustive-deps`); no warning was reported for the new key lifecycle. The pnpm wrapper failed before Vitest startup with `unable to open database file`; direct local Vitest was used, with no install or lockfile change. Full frontend suite and production build were not rerun after this change.

The current customer spreadsheet import still uses its existing duplicate-screening path and does not supply a durable per-row intent key; it was not changed or certified as retry-idempotent by this fix.

The newest recorded full frontend regression remains Stage 308: **2,782 tests across 291 files passed** in three sequential shards (each process exit 0). Stage 300 records TypeScript, Oxlint and Next.js Webpack production build passing, including 149/149 static pages. Those broad checks predate the Venue customer-create correction above; after that change, the focused customer suites, full TypeScript check and focused lint were run, but the full regression suite and production build were not. Party consumer/browser E2E and live API adoption remain unverified.

**Result:** the full current Vitest regression suite and a full TypeScript-validated Webpack production build passed. Frontend release acceptance remains open for broader release/Party-owner gates. Strict DoD remains **2/37**.

## Latest final-state verification — 2026-10-20 (Stage 279)

The final full Vitest run passes **2,774/2,774 tests across 291 files**, split across three sequential one-worker shards (953 + 803 + 1,018; each exit 0). The production build `pnpm --dir SCRIPE-Frontend build` exits 0 under Next.js 16.2.5 Turbopack; TypeScript completes in 2.3 minutes and 149/149 pages generate. Standalone `tsc --noEmit` exits 0, and ESLint for the six changed files exits 0 with zero warnings. Stage 279 fixed the actual Venue pricing retry timestamp drift and refreshed stale test fixtures. See [Stage 279](../01_STAGE_REPORTS/STAGE_279_FRONTEND_FINAL_REGRESSION_AND_PRICING_RETRY_2026-10-20/STAGE_279_FRONTEND_FINAL_REGRESSION_AND_PRICING_RETRY_2026-10-20.md) for commands, first-run failure counts, and changed-file list.

This supersedes earlier incomplete frontend full-suite/build status for the current source snapshot. It does not close browser E2E, live API integration, Party adoption, or the overall 37-gate DoD.

## Stage 223 final-state verification

The previous Stage 220 timeout and stalled build are superseded by the bounded, completed Stage 223 checks below. The earlier failures remain useful environmental history but are not current final-state results.

| Check | Exact command | Result |
|---|---|---|
| Full regression | `npm run test:regression` from `SCRIPE-Frontend` | **Exit 0; 269 files, 2,610 tests passed, 0 failed, 0 skipped.** Existing script runs three sequential one-worker shards (899 + 757 + 954 tests). The test that timed out in Stage 220 passed in the completed run. |
| Production build | ` .\node_modules\.bin\next.cmd build --webpack` from `SCRIPE-Frontend` (omit the leading display space when executing) | **Exit 0.** Next 16.2.5 compile 2.2 minutes, TypeScript validation 2.8 minutes, 146 static pages generated, route output finalized. TypeScript was not disabled. |

Direct default Turbopack build separately panicked while spawning/processing `globals.css` in this environment. Webpack completed the production build with the same Next application and full type gate. No source or lockfile change was made in Stage 223. The earlier Stage 220 full-run timeout, 15-minute two-worker hang and TypeScript-phase stall are superseded only for the completed checks above.

## Current evidence

### Documentation portal focused verification — 2026-10-17

The focused docs navigation, deep-audit, and Party contract documentation suites passed using Vitest's thread pool and a task-writable temporary directory. **Exit 0; 3 files, 7 tests passed.** Command from `SCRIPE-Frontend`:

```powershell
$env:TEMP = 'C:\Users\seifmoustafa\.codex\visualizations\2026\10\09\01a12166-b4c7-7b12-8066-94f405438037\vitest-docs-temp'
$env:TMP = $env:TEMP
& '.\node_modules\.bin\vitest.cmd' run src/modules/shared/docs/src/locales/docsNavigation.test.ts src/modules/shared/docs/src/locales/docsDeepAudit.test.ts src/modules/shared/docs/src/locales/partyKernelContractDocs.test.ts --pool=threads --maxWorkers=1
```

The initial default-pool attempt failed before collecting tests because the sandbox denied a rename in its temporary worker directory; the completed retry used a writable temporary directory outside the repository. This is focused docs validation only and does not replace the full-suite and build results above.

The updated shared-foundations page was synchronized to the generated English and Arabic technical-docs outputs with the SCRIPE docs generator. The scoped sync exited 0 for each language; a content-hash check confirmed the generated Markdown matches the app locale registry. `node SCRIPE-Dev-Tools/scripe.js docs validate --category infrastructure --lang en` and the corresponding `--lang ar` command each exited 0 and reported 17 unchanged pages, 14 stale pages, and 3 broken links at the whole-category level. Those aggregate findings are not attributed to the shared-foundations page. See [Stage 233](../01_STAGE_REPORTS/STAGE_233_MULTILINGUAL_SHARED_FOUNDATIONS_DOCS_SYNC_2026-10-17/STAGE_233_MULTILINGUAL_SHARED_FOUNDATIONS_DOCS_SYNC_2026-10-17.md) for exact generator invocations and source limits.

The Stage 220 report records exact pnpm **9.15.4** restored with `pnpm install --frozen-lockfile`; the package manager reported the lockfile was current and skipped dependency resolution. The restore succeeded in 36 seconds without a lockfile change. Stage 220 is the primary report for frontend results and commands.

| Check | Command / scope | Result |
|---|---|---|
| Targeted suite | `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec vitest run src/modules/venue/booking/src/data/services/BookingService.test.ts src/modules/venue/booking-360/src/data/services/Booking360Service.test.ts src/core/services/__tests__/api-service-business-intent.test.ts src/modules/party-kernel/party-kernel/party --reporter=dot` | **Exit 0; 11 files, 87 passed.** Includes Venue booking, Booking 360, shared Axios business intent and Party consumer compatibility tests. |
| Full Vitest (Stage 220) | `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec vitest run --reporter=dot` | **Exit 1; 2,609 passed, 1 timed out, 268 files passed, 1 failed.** `ValueTypeCatalogView.test.tsx` timed out at 15 seconds under the full parallel run. |
| Isolated timeout | Same test file with `-t "renders every value type's own label as a row cell reachable via getByRole"` | **Exit 0; 1 passed, 9 skipped**, 4.61 sec. It suggests contention; it does not convert the full run into a pass. |
| Full semantic TypeScript check during Stage 220 | `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec tsc --noEmit` | **Exit 0**, no diagnostics. |
| Follow-up forced TypeScript check | `.\node_modules\.bin\tsc.cmd --noEmit --incremental false --extendedDiagnostics` | **Exit 0**, 63.26 sec; 6,136 files, 677,108 TS lines, semantic check 34.10 sec, peak memory 2,287,930K. This is full non-incremental check evidence. |
| Full Vitest follow-up | `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec vitest run --maxWorkers=2 --reporter=dot` | Did not produce a summary after more than 15 minutes; interrupted, exit 1. No pass/fail counts; **NOT_VERIFIED**. |
| Production build | Stage 220: `npm exec --yes --package=pnpm@9.15.4 -- pnpm run build` | Next 16.2.5 compiled in 4.5 minutes, then remained in TypeScript phase >12 minutes; interrupted, exit 1. **NOT_VERIFIED**. |
| Alternate Webpack build | `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec next build --webpack` | Failed before build with “Another next build process is already running.” A `.next/lock` file existed. No lock/process cleanup was performed. |

Changed-file ESLint and Prettier passed in Stage 220 for the nine files in its scope; formatting was applied to the two Venue booking service files and the 87 targeted tests were rerun. See the stage report for the per-file command details. These checks do not validate the whole frontend repository.

## Scope and compatibility

Stage 214 wires nine Venue booking mutations through explicit stable-key retry behavior and updates retry documentation in seven locales. Shared Axios separates the business `Idempotency-Key` from per-attempt `X-Request-Nonce` in tested paths. Stage 220 records no Party source changes; Party consumers were included in compatibility tests. Evidence does not establish every frontend mutation caller, a live API contract, browser E2E behavior, or the production build.

Docker and Redis are deferred by owner direction. No frontend architecture-wide refactor is indicated by the current evidence.

## Closure conditions

1. Preserve the exact lockfile and Party-owned source boundary; no source was changed for Stage 223.
2. Treat Webpack as the verified production-build path in this environment; investigate Turbopack only if it is a release requirement.
3. Party production adoption and live browser E2E remain separate owner gates; these frontend checks do not close them.
## Final bounded reconciliation — 2026-10-21

Latest recorded complete regression is Stage 308: 2,782 tests across 291 files passed, with no failures, using the documented sequential one-worker shards. The recorded TypeScript and production build success is Stage 300; no frontend build or suite was rerun during this final reconciliation. Earlier completed build evidence must not be represented as a fresh final-run result. Party consumer compatibility evidence is scoped to the named tests in the stage records; Party-owned feature adoption and browser/API end-to-end certification remain separate owner/runtime gates. No frontend source was changed in this final pass.


## Current full regression — 2026-10-21 (post-Venue retry changes)

Ran the existing installed Vitest runner serially outside the restricted sandbox. Each shard used `--no-file-parallelism --maxWorkers=1`; no source, dependency, or lockfile changes were made for this verification.

| Exact command (from `SCRIPE-Frontend`) | Exit | Result | Start / duration |
|---|---:|---:|---|
| `.\node_modules\.bin\vitest.cmd run --no-file-parallelism --maxWorkers=1 --shard=1/3 --reporter=dot` | 0 | 98 files, 957 tests passed | 19:04:32; 340.94 s |
| `.\node_modules\.bin\vitest.cmd run --no-file-parallelism --maxWorkers=1 --shard=2/3 --reporter=dot` | 0 | 98 files, 810 tests passed | 19:10:34; 352.03 s |
| `.\node_modules\.bin\vitest.cmd run --no-file-parallelism --maxWorkers=1 --shard=3/3 --reporter=dot` | 0 | 98 files, 1,021 tests passed | 19:16:34; 328.51 s |

**Combined: 294 test files, 2,788 tests passed, 0 failed, 0 skipped; all three processes exited 0.** The sandboxed first-shard attempt stopped before tests because Vitest could not rename its temporary client file (`EPERM`); running the same test command with authorized filesystem access resolved the runner restriction. Test output includes expected logged API errors and failure-case traces from tests; none were reported as failed assertions. This is full unit/component regression evidence, not live API, browser E2E, or Party receipt replay evidence.

## Current API-service intent/retry checks — 2026-10-22

From `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`, the installed Vitest runner executed `& .\node_modules\.bin\vitest.cmd run src/core/services/__tests__/api-service-idempotency-intent.test.ts src/core/services/__tests__/api-service-business-intent.test.ts --reporter=dot` with `TEMP` and `TMP` set to a unique directory under the frontend workspace. Exit 0: **2 files, 21 tests passed, 0 failed** (Vitest 4.1.2; 2.06s). The temporary directory was removed after execution. These tests exercise stable business intent keys across actual 503/network retries, distinct per-attempt nonces, no mutation retries without an explicit key, changed-payload conflict handling, and a blob timeout boundary. This is client unit evidence only; it does not verify live backend replay or browser/API end-to-end behavior.

## Current full regression — 2026-10-23

The package script `pnpm test:regression` exited **1 before Vitest startup** with `unable to open database file`. The already-installed Vitest runner was then invoked directly through Node, using the same three single-worker shard settings as the existing package script. A sandboxed attempt failed all 99 shard-1 files before test discovery with temporary-directory rename `EPERM`; the successful run used approved filesystem access for Vitest's temporary-file rename. No source, dependency, lockfile, or test configuration changed.

| Exact command (from `SCRIPE-Frontend`) | Exit | Result | Runner start / duration |
|---|---:|---:|---|
| `node node_modules\vitest\vitest.mjs run --no-file-parallelism --maxWorkers=1 --shard=1/3 --reporter=dot` | 0 | 99 files, 961 tests passed | 02:03:43; 299.00 s |
| `node node_modules\vitest\vitest.mjs run --no-file-parallelism --maxWorkers=1 --shard=2/3 --reporter=dot` | 0 | 98 files, 810 tests passed | 02:08:44; 224.00 s |
| `node node_modules\vitest\vitest.mjs run --no-file-parallelism --maxWorkers=1 --shard=3/3 --reporter=dot` | 0 | 98 files, 1,021 tests passed | 02:12:29; 250.48 s |

**Combined: 295 test files, 2,792 tests passed, 0 failed, 0 skipped.** Test stderr included expected simulated offline/HTTP-error and business-failure cases; Vitest reported all assertions passing. This verifies the current frontend unit/component suite, including shared Axios intent/retry tests; it does not establish live API, browser E2E, Party receipt replay, TypeScript, or production-build results for this date. Those remain supported only by their separately dated evidence above.
