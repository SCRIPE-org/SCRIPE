# Stage 238 — Venue Click-to-Book hold expiry correction

**Date:** 2026-10-18  
**Repository:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`  
**Branch:** `codex/shared-foundations-ui-resume-2026-10-18`  
**Commit:** `085a11951` — `fix(venue): renew expired booking hold intents`

## Finding and correction

The post-Stage-237 full Vitest regression exposed four failures in `ClickToBookModal.test.tsx`. The fixture still modeled the old customer lookup API and omitted customer creation and booking-intent repository behavior. Correcting that fixture exposed a real lifecycle gap: replacing the modal's previous per-hold key reference had dropped the server expiry timestamp, so a closed/reopened dialog could retry an expired hold with the same key.

The modal now retains each hold key with its draft key and server expiry. A same-draft retry reuses an unexpired key; once the server-reported expiry has passed, it generates a new hold key while keeping the draft key stable. Confirmation from an expired hold returns the UI to the form and asks the user to place a new hold. The test fixture now follows the actual `ICustomerRepository` methods and models stable intent reuse and clear-on-success behavior.

## Verification

| Check | Command | Result |
|---|---|---|
| Combined focused suites | `.\node_modules\.bin\vitest.cmd run src/core/services/__tests__/api-service-idempotency-intent.test.ts src/core/services/__tests__/api-service-business-intent.test.ts src/modules/venue/booking/src/data/services/BookingService.test.ts src/modules/venue/booking/src/data/services/bookingIntentStore.test.ts src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx src/modules/venue/booking/src/presentation/components/BookingSummaryActions.test.tsx src/modules/venue/commercial/src/data/services/CommercialPricingService.test.ts src/modules/venue/commercial/src/presentation/viewmodels/useResourcePricingViewModel.test.tsx src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx --reporter=dot` | **Exit 0; 9 files, 68 passed, 0 failed.** |
| Full Vitest regression | `npm run test:regression` | **Exit 0; shard 1: 904/904 (90 files), shard 2: 758/758 (89 files), shard 3: 956/956 (89 files); total 2,618 passed, 0 failed across 268 files.** |
| Production build | `.\node_modules\.bin\next.cmd build` | **Exit 0; Next.js 16.2.5 Turbopack compiled, TypeScript completed in 51s, 144/144 static pages generated.** |

## Full-suite evidence and limitation

The first elevated post-change regression run completed shard 1 with **899 passed, 4 failed across 90 files**, exit 1, duration about 231 seconds. All four failures were in `ClickToBookModal.test.tsx`; fixture/API mismatches and expired-hold key reuse were corrected. The final three-shard rerun then passed **2,618/2,618 tests across 268 files**, exit 0. An earlier sandboxed run emitted no test results and was interrupted after no progress. The final result is after the correction commit.

## Scope and acceptance

Only the Venue Click-to-Book component and its tests are in commit `085a11951`. No Party-owned source, backend, database, migration, or deployment was changed. The frontend slice is focused-test and build verified; broader full-suite verification remains open. Backend persistence enforcement, PostgreSQL/provider acceptance, and the original strict acceptance gates are unaffected; historical DoD remains **2/37**.
