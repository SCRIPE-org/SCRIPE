# Stage 186 — Venue confirmation ambiguous-retry recovery

**Date:** 2026-10-16  
**Status:** Code and regression test added; verification is blocked in this workspace.  
**Strict DoD:** 2/37 (5%), unchanged. No acceptance gate is promoted by this stage.

## Change

The Venue booking workspace previously routed a non-conflict confirmation error through the generic `operationFailed` action. That action changed the stage to `error`; `BookingSummaryActions` only exposes confirmation while the stage is `held` or `confirming`. As a result, after an ambiguous confirmation response, the user saw the generic error and the workflow no longer presented a direct confirmation retry, even though the view model retained the confirmation idempotency key.

The view model now dispatches `confirmationFailed`. The reducer restores `held` only while the current state is still `confirming`, preserving an intervening `holdExpired` transition. The error remains visible through the existing workspace alert, and another confirmation attempt reuses the retained key. A regression test covers a lost confirmation response, held-state recovery, same-key retry, and eventual confirmation.

Changed paths:

- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceState.ts`
- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts`
- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/views/BookingWorkspaceView.tsx`
- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx`

## Architecture and scope

The change is confined to Venue's booking sub-module. It adds a state transition to the existing view-model workflow; it adds no shared transport, API, persistence, DI, or cross-module abstraction. No Party-owned source was intentionally edited by this stage. Repository-wide Party isolation cannot be certified here because Git metadata access for the nested frontend repository is denied; do not infer clean provenance from the scoped edit list alone.

## Verification

| Check | Command | Result |
|---|---|---|
| Focused Venue booking tests | `pnpm exec vitest run src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.test.tsx` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | **NOT_RUN** — exit 1 before test discovery: `vitest` is not recognized; `node_modules/vitest` and `node_modules/.bin/vitest.cmd` are absent. |
| Frozen dependency restoration | `pnpm install --frozen-lockfile` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | **BLOCKED** — exit 1 before install work: pnpm reports `unable to open database file`. The matching Vitest virtual-store directory exists but contains no package files or executable. No lockfile/version changes were made. |
| pnpm TypeScript wrapper | `pnpm exec tsc --noEmit` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | **NOT_RUN** — exit 1 before compiler invocation: `unable to open database file`. |
| Direct TypeScript compiler | `node_modules/.bin/tsc.cmd --noEmit` from the frontend worktree | **INCOMPLETE** — emitted no diagnostics, remained running for roughly one minute, then was interrupted. No pass is claimed. |
| Targeted reducer typecheck | `node_modules/.bin/tsc.cmd --noEmit --strict --target ES2022 --moduleResolution bundler --module esnext --skipLibCheck src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceState.ts` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend` | **PASS**, exit 0, no diagnostics. Scope is the changed reducer and its imported local domain types only; this does not typecheck the view model, view, or regression test. |
| Changed-file ESLint | `node_modules/.bin/eslint.cmd src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceState.ts src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts src/modules/venue/booking/src/presentation/views/BookingWorkspaceView.tsx src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx` from the frontend worktree | **BLOCKED**, exit 1 before file analysis: the incomplete local dependency tree cannot resolve `@babel/types`. |
| Git diff inspection | `git diff -- <four Venue paths>` from the frontend worktree | **BLOCKED** — Git could not enter `D:/01_PROJECTS/SCRIPE/.git/modules/NEXORA-Frontend` (`Permission denied`). No retry was made. |

No dependency installation, build, database operation, migration, or Party operation was performed in this stage. Existing dependencies and lockfile were not modified by an install command.

## Acceptance impact and remaining work

This closes no strict acceptance gate. The regression test is authored but has not executed; the behavior remains unverified by runtime test evidence. Before treating this correction as accepted, restore the exact lockfile dependency graph through the approved workspace setup, then run the focused test and frontend typecheck. Continue only after checking the nested-repository diff/provenance under an authorized Git context. No full-suite or production-readiness claim is made.
