# Stage 18 — Venue Hold Intent Retry

**State:** PARTIAL — frontend hold intent now survives an ambiguous response; the backend contract was reused without modification.  
**Actual stage scope:** Correct the real Venue booking UI's retry-key lifecycle when a hold may have committed but its response is lost.  
**Decisions and ownership:** The Venue module already accepts and durably records hold idempotency keys. Reuse that existing contract. Party source and policy remain unchanged.

| Measure | Result |
|---|---|
| Relevant focused tests | 10 passed, 0 failed |
| Changed-file ESLint | Exit 0 |
| PostgreSQL | NOT RUN in this frontend-only slice; the separate Stage 17 OrgCore invocation exited 1 with empty output |
| DoD | **2/37 — 5%**, unchanged |

## Files and behavior

- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts`: stores a hold key alongside the selected customer/candidate fingerprint. A retry for the same draft reuses that key, including after a network error that may have occurred after server commit. A different draft fingerprint, hold conflict/expiry, or “create another” clears the key.
- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx`: adds a regression test that simulates a lost first response, retries, and proves the same reservation draft and same hold key are reused before the workspace reaches `held`.

Before the change, every `createHold` invocation generated a new UUID. If the backend committed a hold but the client lost the response, the next user attempt used a different key, so the backend could not replay the successful result. After the change, that retry is the same business intent and uses the persisted receipt key.

## Verification evidence

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`.

```text
pnpm exec vitest run src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx
Test Files  1 passed (1)
Tests       10 passed (10)
Exit code   0
```

```text
pnpm exec eslint src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx
Exit code 0
```

These are focused frontend tests; the test uses the repository mock and does not prove a live network retry or database receipt. Earlier Axios adapter tests independently verify stable request key and rotating replay nonce on a 503/network retry and 401 refresh.

## Known gap and next work

T01 `CreateBookingDraftCommandHandler` still creates a Reservation and history row without an idempotency key or receipt. If that draft commits and its response is lost before the frontend stores `reservationId`, a retry can create a second draft. This stage does not claim the booking lifecycle is fully idempotent. Next, define a backward-compatible, payload-conflict-safe Venue-owned draft receipt using the existing `BookingIdempotencyRecord` and transaction conventions, then verify it on the approved PostgreSQL scratch database. Stage 17's filtered PostgreSQL fuzzy search remains unverified because its only captured invocation exited 1 with empty output.
