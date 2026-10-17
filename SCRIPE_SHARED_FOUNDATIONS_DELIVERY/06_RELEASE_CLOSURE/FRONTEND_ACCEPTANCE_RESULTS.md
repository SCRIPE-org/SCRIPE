# Frontend Acceptance Results

**Result:** useful targeted evidence, but frontend release acceptance remains open. Strict DoD remains **2/37**.

## Current evidence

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

1. Resolve the stale Next build lock safely after confirming no build process is active, then complete the production build without weakening type validation.
2. Run a bounded full Vitest command to a real summary. Explain or fix the single full-suite timeout under a justified runner/test configuration; do not count isolated pass as full-suite pass.
3. Preserve the exact lockfile and Party-owned source boundary.

