# Stage 220 — Venue frontend retry verification

**State:** PASS for the targeted Venue/shared API/Party-consumer frontend tests, complete TypeScript check, and changed-file lint/format. The full Vitest suite had one unrelated timeout that passed in isolation. The production Next.js build is **NOT_VERIFIED** because its internal TypeScript phase did not return within the bounded run.

## Dependency restoration

`SCRIPE-Frontend/package.json` pins `pnpm@9.15.4` and its lockfile is v9. An exact pnpm 9.15.4 executable was obtained through `npm exec`, version-checked, and used to run `pnpm install --frozen-lockfile` in the frontend workspace. The package manager reported “Lockfile is up to date, resolution step is skipped”; no lockfile change was requested. The restore completed successfully in 36 seconds and installed the locked workspace dependency graph. An initial sandboxed pnpm invocation failed before Vitest because that process used an isolated npm cache and DNS could not resolve `registry.npmjs.org`; no second install was attempted. Subsequent checks used the approved local runner and the cached exact pnpm version.

## Verified behavior

The existing Stage 214 Venue service change maps nine booking mutation intent keys into the existing shared Axios `postWithRetry` contract via the `Idempotency-Key` header, preserving the same key in each body. The targeted tests exercise the Venue `BookingService`, Booking 360, shared API retry behavior, and PartyKernel consumer tests. They confirm the caller key is stable across retry and that the anti-replay nonce is refreshed per attempt. Party source was not modified.

The configured documentation tests also ran in the full suite. The docs deep audit printed **261 registered pages** and the complete all-language audit was among the passing tests. Seven edited locale pages were included in lint and format checks.

## Verification results

| Check | Command | Result |
|---|---|---|
| Targeted frontend tests after final formatting | `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec vitest run src/modules/venue/booking/src/data/services/BookingService.test.ts src/modules/venue/booking-360/src/data/services/Booking360Service.test.ts src/core/services/__tests__/api-service-business-intent.test.ts src/modules/party-kernel/party-kernel/party --reporter=dot` | **PASS**, exit 0; 11 files, 87 passed, 0 failed; 27.62 seconds. |
| Full frontend Vitest | `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec vitest run --reporter=dot` | **PARTIAL**, exit 1; 268 files passed, 1 failed; 2,609 passed and 1 timed out of 2,610. The only timeout was `ValueTypeCatalogView.test.tsx` in Custom Fields at 15 seconds during the full parallel run. |
| Isolated full-suite timeout | Same exact test file, `-t "renders every value type's own label as a row cell reachable via getByRole"` | **PASS**, exit 0; 1 passed, 9 skipped; target test took 4.61 seconds. This supports suite contention as the likely cause; it does not erase the full-run timeout. |
| Frontend TypeScript | `npm exec --yes --package=pnpm@9.15.4 -- pnpm exec tsc --noEmit` | **PASS**, exit 0, no diagnostics. |
| Changed-file ESLint | `pnpm exec eslint` on `BookingService.ts`, its test, and seven edited locale files | **PASS**, exit 0. |
| Changed-file Prettier | `pnpm exec prettier --check` on the same nine files | Initially identified formatting drift in the two Venue service files; those two were formatted. Final check: **PASS**, exit 0; all nine files matched. Target tests were rerun after formatting and passed 87/87. |
| Production build | `npm exec --yes --package=pnpm@9.15.4 -- pnpm run build` | **NOT_VERIFIED**. Next.js 16.2.5 compiled successfully in 4.5 minutes, then remained in “Running TypeScript” for over 12 minutes without result. Read-only process checks showed heavy memory use and no final progress; the invocation was interrupted, exit 1. No build success is claimed. |

## Scope and limits

All checks ran in `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`; exact package version 9.15.4 was used. The frontend source changes covered by the targeted run are an existing Stage 214 change; Stage 220 adds formatting-only edits to its two Venue service files. No Party source was changed. The full Vitest run retains one timed-out test despite its isolated pass. The Next production build, browser E2E, live backend/API compatibility and docs-site deployment remain unverified. Docker and Redis remain deferred by owner instruction. Strict original DoD remains **2/37 (5%)**; this stage does not promote a full acceptance gate.

## Follow-up

Do not repeat the unchanged production build while the worker behavior remains unexplained. The standalone TypeScript check and the successful Next compilation are useful but do not substitute for a completed production build. If continuing frontend verification, first resolve the measured Next internal TypeScript phase runtime or use a documented repository-supported build strategy; do not disable type validation to force a green build.
