# Stage 158 — Venue T06 deterministic compare-and-swap contention

**Status:** Focused PostgreSQL and SQL Server LocalDB acceptance passes. This stage corrects the concurrency evidence quality for one Venue operation; it does not close broad idempotency, database-provider, or enterprise acceptance gates.

## Change

Review of Stage 156 found that `Task.WhenAll` only launched two requests concurrently; it did not prove both reached the database hold compare-and-swap before either request proceeded. The test also asserted only `ReservationId`, although the public result includes `BookingHoldId`.

In `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`, the PostgreSQL and SQL Server T06 tests now attach a test-only EF `DbCommandInterceptor` to both independent contexts. The interceptor recognizes the `UPDATE` command for `BookingHolds`, pauses each request before database execution, and releases both only after the second request reaches that statement. A bounded 20-second wait fails the test if the two requests do not meet at the intended point. The tests assert two barrier arrivals and verify each successful result contains the expected reservation and booking-hold identifiers. Persisted receipt, status history, capacity ledger, outbox, and exactly-once quota/snapshot assertions remain unchanged.

No production source, migration, schema, Party source, frontend, dependency, or database configuration file was changed by this stage. The test project build updated normal ignored build output.

## Verification

Command:

```powershell
dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~Confirm_reservation_persists_one_receipt_and_replays_without_repeating_effects' --logger 'console;verbosity=minimal'
```

- Checkpoint date: 2026-10-16.
- Working directory: temporary SDK-pin directory under the system temporary folder; its generated path was not retained. A temporary `global.json` selected stable .NET SDK **10.0.400**. The test project and source paths were absolute.
- Targets: the API development environment supplied the PostgreSQL server settings in process; the database name was replaced in memory with the exact guarded scratch database `SCRIPE_SHARED_SF_VENUE_TEST`, and the test itself rejects a non-loopback host unless explicitly allowlisted. SQL Server used LocalDB integrated security and exact guarded scratch database `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST`. No connection string or credential was printed or written to this report.
- Result: **exit code 0; 2 passed, 0 failed, 0 skipped; test duration 7 seconds**. One PostgreSQL and one SQL Server LocalDB fact matched.
- The invocation compiled the changed Venue test project and its referenced projects with no compile errors. Existing NuGet advisories `NU1902` and `NU1903` for `System.Security.Cryptography.Pkcs` 9.0.11 were emitted.
- Evidence grade: **E3**, bounded to the production T06 handler's same-key/same-payload concurrent behavior and persisted assertions on these two configured test providers.

## Interpretation and remaining limits

Both requests are now proven to reach the provider command for hold conversion before either command executes. The run verifies that both return the same reservation and hold identifiers while one durable receipt, status transition, conversion ledger entry, and handoff outbox event remain persisted, and the quota/snapshot boundaries are each called once. Fresh-context same-key replay and changed-quote conflict remain covered by the same facts.

This does not test a different-payload race at T06, a lost response after an unknown commit, live Entitlements quota or CatalogPricing persistence, transaction behavior during a provider outage, Oracle, or broader Venue lifecycle operations. PostgreSQL and SQL Server results do not establish Oracle compatibility. Existing package security advisories also remain unresolved.

Stage 156's test-quality limitation is superseded only for this T06 scenario. `VEN-01`, `IDEM-05`, `DB-PG`, and `DB-SS` remain **PARTIAL**; strict DoD remains **2/37 (5%)**. No enterprise-readiness claim is made.
