# Stage 237 — Frontend booking mutation intent slice

**Date:** 2026-10-18  
**Repository:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`  
**Branch:** `codex/shared-foundations-ui-resume-2026-10-18`  
**Commit:** `6494b09cb3fb49ddb7c7d9e6d29537a93d01866b` — `feat(venue): persist mutation intents across booking retries`

## Delivered

The shared API mutation contract now accepts a stable idempotency intent and maps it to the `Idempotency-Key` header while retaining legacy header options. Retry is enabled only when a nonempty key is provided. Venue booking draft/hold/confirmation flows and CatalogPricing mutations reuse caller-owned keys. Booking keys persist in session-scoped storage with hashed semantic fingerprints and an in-memory fallback. The calendar quick-book flow now creates a customer through its repository and sends a stable key rather than fabricating a local customer record.

This is frontend retry-intent wiring. It does not prove the backend endpoints durably enforce every key or close backend acceptance gates.

## Verification

| Check | Command | Result |
|---|---|---|
| Focused Vitest | `.\node_modules\.bin\vitest.cmd run src/core/services/__tests__/api-service-idempotency-intent.test.ts src/core/services/__tests__/api-service-business-intent.test.ts src/modules/venue/booking/src/data/services/BookingService.test.ts src/modules/venue/booking/src/data/services/bookingIntentStore.test.ts src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx src/modules/venue/booking/src/presentation/components/BookingSummaryActions.test.tsx src/modules/venue/commercial/src/data/services/CommercialPricingService.test.ts src/modules/venue/commercial/src/presentation/viewmodels/useResourcePricingViewModel.test.tsx` | **Exit 0; 8 files, 63 passed, 0 failed.** |
| Production build | `.\node_modules\.bin\next.cmd build` | **Exit 0; Next.js 16.2.5 Turbopack compiled, TypeScript completed in 46s, 144/144 static pages generated.** Required elevated process access after the sandboxed attempt failed to start Turbopack's CSS worker. |
| Staged diff whitespace | `git diff --cached --check` | **Exit 0.** |

The standalone `tsc --noEmit` invocation before the build failed because `.next/types` had not been generated. The production build subsequently generated the required types and completed its TypeScript phase successfully. The first sandboxed production-build attempt failed in Turbopack child-process startup; the same command passed with process access. No dependency installation or lockfile change was made.

## Scope and preservation

The commit contains 22 frontend files: shared API service/interface, Venue booking and commercial pricing adapters/viewmodels, operations-calendar booking flow, locale strings, and focused tests. No PartyKernel-owned source paths are included. No backend, database, migration, deployment, or production data was changed. The parent monorepo remains on `Feature/Party`; its status reports `? SCRIPE-Backend` and `M SCRIPE-Frontend`, so no parent-repository commit was made. The backend's exact untracked change remains outside this frontend slice and its ownership is unresolved.

## Acceptance status

- Frontend booking-intent slice: **implemented and verified** by focused tests and production build.
- Strict historical acceptance ledger: remains **2/37**; this stage promotes no original gate.
- Functional implementation, PostgreSQL release, cross-provider certification, deployment readiness, and Party owner adoption: remain at the statuses in the progress dashboard. This slice does not close those dimensions.
