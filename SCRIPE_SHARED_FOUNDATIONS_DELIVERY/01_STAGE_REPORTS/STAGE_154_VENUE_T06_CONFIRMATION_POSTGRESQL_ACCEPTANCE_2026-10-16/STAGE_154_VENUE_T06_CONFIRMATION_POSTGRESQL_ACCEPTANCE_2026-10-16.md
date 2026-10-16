# STAGE 154 — Venue T06 confirmation PostgreSQL acceptance

**State:** COMPLETE for this bounded provider acceptance; broader Venue/provider gates remain partial.  
**Actual stage scope:** Exercise Venue confirmation (T06) through the production command handler, Venue EF repositories and unit of work against PostgreSQL.  
**Decisions and ownership:** Test-only change in Venue's owning test project. Existing Venue and Core contracts are reused; CatalogPricing snapshot capture and Entitlements quota are external module contracts and are substituted at the boundary. No production implementation or Party-owned source was changed.

## Files and real code changes

- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`
  - Adds `Confirm_reservation_persists_one_receipt_and_replays_without_repeating_effects` and a helper that composes the real T06 handler with real Venue repositories and `VenueUnitOfWork`.
  - Seeds synthetic published resource, Held reservation and active hold in the Venue scratch database. The test confirms once, retries the same command in a new context, then reuses the key with a different quote ID.

## Before → after behavior

Before this stage, PostgreSQL acceptance covered selected Venue draft, no-show, cancellation, audit, and transaction paths, but did not execute T06 confirmation receipt/replay through the real Venue persistence path. Now a real PostgreSQL run asserts: the reservation becomes Confirmed and binds the expected opaque snapshot ID; the active hold becomes Converted; exactly one T06 history row, hold-conversion ledger row, durable idempotency receipt, and commercial handoff outbox event exist; the retry succeeds without re-capturing/binding the price snapshot or reconfirming quota; changing the quote under the same key returns `OperationConflict`.

This is sequential lost-response replay evidence. It does **not** establish a two-context concurrent T06 race, live CatalogPricing/Entitlements cross-database atomicity, or real quota persistence.

## PostgreSQL evidence

- **Target:** `SCRIPE_SHARED_SF_VENUE_TEST`, explicitly approved disposable loopback scratch database. The connection was derived privately from API `.env.development`; only the database name was overridden. No connection values were printed or saved.
- **Version:** PostgreSQL 18.6 was observed on the same configured development PostgreSQL server in Stage 151. This Stage 154 test did not emit `ServerVersion` itself.
- **Focused test:** `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --disable-build-servers --filter 'FullyQualifiedName~Confirm_reservation_persists_one_receipt_and_replays_without_repeating_effects' --logger 'console;verbosity=minimal'` — **exit 0; 1 passed, 0 failed, 0 skipped; 5 seconds**. Stable SDK **10.0.400**. The runner was launched outside the restricted sandbox after sandboxed testhost communication timed out. The test completed its `finally` cleanup.
- **Focused T06 unit suite:** `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --disable-build-servers --filter 'FullyQualifiedName~ConfirmReservationCommandHandlerTests' --logger 'console;verbosity=minimal'` — **exit 0; 30 passed, 0 failed, 0 skipped; 388 ms** under stable SDK 10.0.400. This is handler unit coverage, not provider evidence.
- **Venue test project build:** `dotnet build SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 -v:minimal` — **exit 0; 0 errors; 7 warnings** (NU1900 vulnerability-feed availability and existing NU1902/NU1903 Pkcs advisories).

## Other provider status and architecture

- **SQL Server:** NOT_RUN for this new T06 path. Existing Venue SQL Server evidence from other stages does not prove T06 provider parity.
- **Oracle:** NOT_RUN; no live Oracle runtime evidence.
- T06 remains in Venue's owning Application/Infrastructure path. The test does not access Party persistence and preserves PartyKernel ownership. No new shared abstraction, migration, service, or dependency was introduced.

## Acceptance and residual risk

`VEN-01`, `IDEM-05`, and `DB-PG` gain bounded PostgreSQL behavior evidence but remain **PARTIAL**. T06 same-key concurrent requests, quota failure/reconciliation against a live Entitlements store, real CatalogPricing snapshot persistence, SQL Server/Oracle T06 behavior, and broader receipt failure boundaries remain open. Strict DoD remains **2/37 (5%)**; this stage does not certify enterprise readiness.
