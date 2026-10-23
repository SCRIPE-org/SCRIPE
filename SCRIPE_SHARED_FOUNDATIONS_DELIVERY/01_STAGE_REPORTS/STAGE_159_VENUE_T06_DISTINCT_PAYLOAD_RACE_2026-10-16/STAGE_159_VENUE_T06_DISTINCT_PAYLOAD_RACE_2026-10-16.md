# Stage 159 — Venue T06 same-key, different-payload race

**Status:** Focused PostgreSQL and SQL Server LocalDB acceptance passes. The result is limited to T06 confirmation under a simultaneous same-key/different-quote race.

## Change

Extended the existing guarded T06 provider acceptance facts with a second isolated synthetic reservation per provider. Two independent production handler contexts now submit different price-quote IDs under the same tenant, operation, and idempotency key. The Stage 158 test-only command barrier makes both requests reach the `BookingHolds` compare-and-swap before either update executes.

The acceptance requires exactly one successful result and one `OperationConflict`, then replays the winning command successfully and confirms the losing payload still conflicts. Fresh-context persisted checks require one confirmed reservation, one converted hold, one durable receipt, one T06 history row, one hold-conversion ledger row, and one snapshot-bound outbox message. The quota and snapshot boundaries must each run once and the snapshot request must contain the winning quote ID. The race fixture is cleaned up in `finally`.

The reusable helper is test-only in `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`. No production code, migration, schema, Party source, frontend, dependency, or database configuration changed.

## Verification

Command:

```powershell
dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~Confirm_reservation_persists_one_receipt_and_replays_without_repeating_effects' --logger 'console;verbosity=minimal'
```

- Date: 2026-10-16.
- Working directory: generated temporary SDK-pin directory under the system temporary folder; its path was not retained. Stable .NET SDK **10.0.400** was selected by a temporary `global.json`; source and project arguments were absolute.
- PostgreSQL used the loopback host and credentials from API development configuration only in process, with the database replaced by the exact guarded scratch `SCRIPE_SHARED_SF_VENUE_TEST`. SQL Server used LocalDB integrated security and the exact guarded scratch `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST`. The facts enforce these target guards; no connection string or secret was emitted.
- Result: **exit code 0; 2 passed, 0 failed, 0 skipped; 4 seconds**. Each provider fact exercised both the same-payload convergence case and a barrier-controlled distinct-payload race.
- After the focused run, the complete current Venue Release suite ran against the same guarded PostgreSQL and SQL Server LocalDB targets:

```powershell
dotnet test D:\01_PROJECTS\SCRIPE\SCRIPE-Backend\tests\Venue.Application.Tests\Venue.Application.Tests.csproj -c Release --no-build --no-restore --disable-build-servers -m:1 --logger 'console;verbosity=minimal'
```

- Full-suite result: **exit code 0; 558 passed, 0 failed, 0 skipped; 11 seconds**. This provides relevant module regression evidence for the test-only additions; it does not expand their behavioral scope.
- The test project and dependencies compiled with 0 compile errors. Existing `NU1902` and `NU1903` advisories for `System.Security.Cryptography.Pkcs` 9.0.11 were emitted.
- Evidence grade: **E3** for the bounded tested handler/persistence path on PostgreSQL and SQL Server LocalDB.

## Limits

The test uses substitutes for quota and CatalogPricing snapshot contracts; it proves invocation counts and winning quote selection at those boundaries, not distributed or cross-module atomicity. It does not test Oracle, a commit whose response is lost before the caller can observe it, physical crash recovery, provider outage recovery, other T06 payload fields, or every Venue mutation. Existing database and module acceptance gates remain partial.

`VEN-01`, `IDEM-05`, `DB-PG`, and `DB-SS` remain **PARTIAL**. Strict DoD remains **2/37 (5%)**; this test does not imply enterprise readiness.
