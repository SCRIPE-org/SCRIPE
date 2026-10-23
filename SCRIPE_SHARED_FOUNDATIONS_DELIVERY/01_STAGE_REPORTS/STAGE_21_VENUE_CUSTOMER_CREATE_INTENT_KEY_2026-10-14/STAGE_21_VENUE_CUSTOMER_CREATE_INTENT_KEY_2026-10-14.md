# Stage 21 — Venue Customer Create Intent Key

**State:** COMPLETE for the Venue frontend caller and adapter contract; Party backend persistence behavior remains owner-owned and is not re-certified here.
**Actual stage scope:** Preserve the Venue booking workspace's customer-creation business key across retries after a response may have been lost.
**Decisions and ownership:** Reuse `CustomerCreateOptions.idempotencyKey` and `CustomerPickerService`'s existing Party API header behavior. Change only the Venue-owned caller and its tests; do not modify Party source, tests, schema, policy, or UI.

| Measure | Result |
|---|---|
| Focused booking viewmodel + Party adapter tests | **19 passed, 0 failed** across 2 files |
| Frontend typecheck | **Exit 0** |
| Changed-file ESLint | **Exit 0** |
| PostgreSQL | NOT RUN; Party-owned server replay is outside this caller-only slice |
| Overall DoD | **2/37 — 5%**, unchanged |

## Files and behavior

- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts`: fingerprints the normalized customer name, type, and optional phone; creates one idempotency key for that intent; passes it through `customerRepository.create`; retains it if the call throws and clears it after a successful create.
- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx`: simulates a lost customer-create response followed by a retry and verifies both calls carry the same non-empty key.
- `SCRIPE-Frontend/src/modules/venue/booking/src/data/services/CustomerPickerService.ts` and its existing test: unchanged this stage; they already forward the caller's key to Party person/organization creation and derive a separate stable `:phone` key for the contact-point request. Their explicit-key contract test is part of the executed slice.

Before the change, the Venue viewmodel omitted `CustomerCreateOptions`, causing `CustomerPickerService` to generate a new key on each invocation. After the change, repeated submissions of the same customer creation intent use the same key, so the Party endpoint can apply its existing replay semantics. If the user edits name, type, or phone after a failure, that is a changed business intent and receives a new key.

## Architecture and Party isolation

The change follows the established ViewModel → Repository → Service → API-service flow. It introduces no Core or Party dependency and no new persistence. Party remains the authority for identity creation, contact-point behavior, response replay, and authorization. This verifies the Venue caller's key propagation only; it does not prove that Party backend handlers persist or replay the key under PostgreSQL concurrency. No Party-owned file was edited.

## Verification evidence

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`.

```text
pnpm exec vitest run src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx src/modules/venue/booking/src/data/services/CustomerPickerService.test.ts
Exit code 0
Test Files  2 passed (2)
Tests       19 passed (19)
```

```text
.\node_modules\.bin\tsc.cmd --noEmit --pretty false
Exit code 0
```

```text
.\node_modules\.bin\eslint.cmd src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx src/modules/venue/booking/src/data/services/CustomerPickerService.ts src/modules/venue/booking/src/data/services/CustomerPickerService.test.ts
Exit code 0
```

These are E2 frontend checks. They do not provide E3 Party server/PostgreSQL proof. The approved Party compatibility gate remains partial and must be completed by the Party owner without changing Party policy in this goal.

## Acceptance status

`FRNT-02` gains verified caller-side key reuse for Venue customer creation. `PARTY-01` gains a compatible Venue consumer key handoff but remains **PARTIAL** pending Party-owned provider scope/FLS adoption and its PostgreSQL idempotency/security tests. No Party implementation or policy was changed.
