# Stage 239 — Persist Venue hold expiry with booking intent

**Date:** 2026-10-18  
**Repository:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`  
**Branch:** `codex/shared-foundations-ui-resume-2026-10-18`  
**Commit:** `2de452d43` — `fix(venue): persist booking hold expiry across reloads`

## Delivered

Stage 238 kept a server-reported hold expiry in the modal component. Since the booking keys survive page reload in `sessionStorage`, a reload could restore an expired hold key without its expiry and replay the stale hold indefinitely. The booking intent store now records the expiry alongside opaque keys. On resumed lookup it rotates only the hold key when the stored expiry has passed, while preserving the draft and confirmation keys. Memory-only fallback applies the same expiry rule. The Booking service/repository contract exposes the narrow operation that records the server's hold expiry; Click-to-Book records it after a successful hold response and returns to the booking form if the hold is already expired.

## Verification

| Check | Command | Result |
|---|---|---|
| Affected frontend suites | Focused Vitest command listed in Stage 238, plus `bookingIntentStore.test.ts` updated for expiry persistence | **Exit 0; 9 files, 69 passed, 0 failed.** |
| Full frontend regression | `npm run test:regression` | **Exit 0; shard 1: 905/905 (90 files), shard 2: 758/758 (89 files), shard 3: 956/956 (89 files); total 2,619 passed, 0 failed across 268 files.** |
| Production build | `.\node_modules\.bin\next.cmd build` | **Exit 0; Next.js 16.2.5, TypeScript completed in 47s, 144/144 static pages generated.** |
| Store/workspace/modal subset | `.\node_modules\.bin\vitest.cmd run src/modules/venue/booking/src/data/services/bookingIntentStore.test.ts src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.test.tsx --reporter=dot` | **Exit 0; 3 files, 27 passed, 0 failed.** |

The full three-shard Vitest regression passed **2,619/2,619** after Stage 239, so the current frontend source has focused, full-suite, and production-build evidence.

## Scope and acceptance

Ten frontend files in the Booking domain/service/repository contracts and Click-to-Book, plus focused tests, are in commit `2de452d43`. No Party-owned source, backend, database, migration, deployment, or production data was changed. Historical strict DoD remains **2/37**. PostgreSQL/backend enforcement, providers, deployment, and Party adoption remain open as recorded in the dashboard.
