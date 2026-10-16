# STAGE 155 — Venue T06 SQL Server provider parity

**State:** COMPLETE for the tested SQL Server LocalDB path; Oracle and broader provider guarantees remain partial.  
**Actual stage scope:** Run the T06 confirmation receipt/replay contract on SQL Server LocalDB using the same persisted assertions as the PostgreSQL Stage 154 acceptance.  
**Decisions and ownership:** Test-only changes in Venue's owning acceptance test file. The existing T06 command handler composition helper is shared by provider tests. No production service, abstraction, migration, Party source, or Party database was changed.

## Files and behavior

- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`
  - Makes the existing test-only `CreateConfirmReservationHandler` helper internal to the test assembly so the SQL Server acceptance uses the identical handler/repository composition.
  - Adds `VenueSqlServerAcceptanceTests.Confirm_reservation_persists_one_receipt_and_replays_without_repeating_effects`.
  - Exercises confirmation, same-key replay from a new context, changed-quote conflict, persisted status/hold/receipt/history/ledger/outbox assertions, and exactly one quota/snapshot contract call.

The SQL Server test mirrors the PostgreSQL scenario from Stage 154. It covers real Venue provider persistence and SQL translation for the tested T06 path. The quota and immutable pricing snapshot services are substituted at their module boundaries; no claim is made about live cross-database atomicity.

## Verification

- **SQL Server target:** `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST`, LocalDB, integrated Windows authentication. Connection configuration was constructed in process; it contained no credentials and was not printed. The test guard requires the exact LocalDB target.
- **Focused SQL Server fact:** `dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --disable-build-servers --filter 'FullyQualifiedName~VenueSqlServerAcceptanceTests.Confirm_reservation_persists_one_receipt_and_replays_without_repeating_effects' --logger 'console;verbosity=minimal'` — **exit 0; 1 passed, 0 failed, 0 skipped; 6 seconds**, stable SDK 10.0.400. Executed outside the restricted sandbox after testhost IPC failures inside it; migrations and synthetic-row cleanup completed.
- **Build after parity test addition:** `dotnet build SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 -v:minimal` — **exit 0; 0 errors; 6 existing NU1902/NU1903 Pkcs warnings**.
- **PostgreSQL parity:** Stage 154 passes **1/1** on the approved loopback `SCRIPE_SHARED_SF_VENUE_TEST`. PostgreSQL 18.6 was observed on the same configured server in Stage 151, though Stage 154 itself did not emit the version.
- Existing T06 handler unit suite remains **30/30** from Stage 154.

## Other provider status and residual risk

- **PostgreSQL:** PASS for this bounded T06 contract (Stage 154).
- **SQL Server LocalDB:** PASS for this bounded T06 contract (this stage).
- **Oracle:** NOT_RUN; no live Oracle service was used.
- Concurrent T06 two-context confirmation, real Entitlements quota persistence/failure recovery, real CatalogPricing snapshot persistence, unknown commit outcome recovery, and broader provider/mutation coverage remain open. `VEN-01`, `IDEM-05`, `DB-PG`, and `DB-SS` remain **PARTIAL**. Strict DoD remains **2/37 (5%)**; this is not an enterprise-readiness claim.
