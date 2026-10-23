# Stage 23 — Venue Commercial Intent Replay

**State:** PARTIAL — stable quote/pricing request identities are implemented in the identified Venue consumers; selected caller-level retries pass, while the operations-calendar modal and live provider path still lack direct acceptance.
**Actual stage scope:** Reuse existing CatalogPricing idempotency contracts in Venue quote calculation, quote override, and rental-price configuration callers when a response may have been lost.
**Decisions and ownership:** CatalogPricing owns quote/configuration persistence and conflict semantics. Venue clients now preserve the complete retry payload identity, including quote expiry. No server contract, database schema, or Party code was changed.

| Measure | Result |
|---|---|
| Focused tests | **40 passed, 0 failed** across 4 suites |
| Frontend typecheck | **Exit 0** |
| ESLint on changed consumers, tests, and docs | **Exit 0** |
| PostgreSQL | NOT RUN in this frontend caller stage; live Venue PG acceptance is separately NOT VERIFIED due the VSTest testhost timeout in Stage 19. |
| Overall DoD | **2/37 — 5%**, unchanged |

## Files and behavior

- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts`: quote calculation now reuses its idempotency key and exact `expiresAtUtc` for retry of the same customer/resource/offering/price interval. It retires the pending quote intent after a successful response. Quote override uses a stable key for the same quote, adjustment, and reason, and retires it on success.
- `SCRIPE-Frontend/src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx`: covers a lost quote response followed by replay with identical key/expiry and an ambiguous override response followed by replay with the same key.
- `SCRIPE-Frontend/src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.ts`: caches quote intent by reservation/payer/resource/offering/currency/quantity/time range, including the exact expiry and returned quote ID. A retry after quote or confirmation response loss reuses that quote instead of creating another quote row. Successful state-changing actions clear the short-lived viewmodel cache.
- `SCRIPE-Frontend/src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.test.tsx`: covers quote calculation response loss, stable key and expiry reuse, and the subsequent single confirmation call.
- `SCRIPE-Frontend/src/modules/venue/operations-calendar/src/presentation/components/ClickToBookModal.tsx`: quote retries for the same resource/customer/offering/currency/time range reuse a stable key and fixed expiry. The key state resets when a new modal intent opens.
- `SCRIPE-Frontend/src/modules/venue/commercial/src/presentation/viewmodels/useResourcePricingViewModel.ts`: the same pricing form payload reuses its configuration key across a failed/ambiguous save and retires it after success.
- `SCRIPE-Frontend/src/modules/venue/commercial/src/presentation/viewmodels/useResourcePricingViewModel.test.tsx`: simulates an ambiguous committed configuration response and verifies same-key retry.
- `SCRIPE-Frontend/src/modules/venue/resources/src/presentation/viewmodels/useResourceDetailViewModel.ts`: resource price updates reuse both the key and `effectiveFromUtc` for an unchanged intent; this avoids a retry becoming a different version because a fresh timestamp was generated.
- `SCRIPE-Frontend/src/modules/venue/resources/src/presentation/viewmodels/useResourceDetailViewModel.test.ts`: verifies key and timestamp equality across an ambiguous response and retry.
- `SCRIPE-Frontend/src/modules/shared/docs/src/data/content/tutorials/user-journey-venue-booking.ts`: adds the actual CatalogPricing quote endpoint and request body, with an explicit sample key and a filename instruction to reuse the same body/key for retry.

Before this stage, each listed handler call generated a fresh key. Quote requests also generated a fresh expiry; CatalogPricing compares expiry as part of the request payload. Thus retrying with a new key could create duplicate quote rows, and simply stabilizing the key without stabilizing expiry would trigger a same-key/different-payload conflict. After this stage, tested callers repeat the same key and payload for an ambiguous operation. Resource-price updates similarly preserve the effective time along with the key.

## Architecture, security, and test limits

The code remains in existing Venue viewmodels/components and the established commercial-pricing repository/service path. CatalogPricing remains the owner of price calculation, durable quote identity, and configuration receipts. The caller changes do not bypass tenant, permission, resource-scope, or feature checks. Party remains untouched.

The 40 tests use repository mocks. They prove caller payload/key reuse and retry sequencing but not server persistence, unique-index collision behavior, or PostgreSQL transaction semantics. The ClickToBookModal change has static type/lint evidence but no direct component retry test. No SQL Server or Oracle runtime check ran. Existing operation callers outside these paths were not comprehensively certified.

## Verification evidence

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Frontend`.

```text
pnpm exec vitest run src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.test.tsx src/modules/venue/booking-360/src/presentation/viewmodels/useBooking360ViewModel.test.tsx src/modules/venue/commercial/src/presentation/viewmodels/useResourcePricingViewModel.test.tsx src/modules/venue/resources/src/presentation/viewmodels/useResourceDetailViewModel.test.ts
Exit code 0; 4 test files passed; 40 tests passed.
```

The changed-file ESLint command and `tsc --noEmit --pretty false` both exited 0. Exact commands are retained in `05_EVIDENCE/stage23-venue-commercial-intent-checks.log`.

## Acceptance status and next action

`FRNT-02` gains stronger tested key/expiry reuse in four Venue commercial flows. `IDEM-01`, `CAT-01`, and `VEN-01` are not closed by this client slice; all remain limited by their broader module/provider requirements. Next prioritize an inspectable PostgreSQL acceptance run for the previously added Venue T01 test only when the VSTest host can start, and add a direct ClickToBookModal retry test before treating that consumer as fully verified. The Stage 22 frontend production build gate also remains unpassed.
