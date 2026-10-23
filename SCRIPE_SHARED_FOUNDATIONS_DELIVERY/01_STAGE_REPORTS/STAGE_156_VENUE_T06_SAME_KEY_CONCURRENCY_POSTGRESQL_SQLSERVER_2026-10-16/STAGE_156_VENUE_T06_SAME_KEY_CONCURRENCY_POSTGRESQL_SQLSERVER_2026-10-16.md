# STAGE 156 — Venue T06 same-key concurrency on PostgreSQL and SQL Server

**State:** COMPLETE for the focused same-key T06 race on the two tested providers. This does not close broad module idempotency, live cross-module atomicity, Oracle, or enterprise readiness.

## Scope and change

Updated the existing provider acceptance cases in `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`. Instead of performing the initial T06 confirmation serially, each provider case now invokes the production `ConfirmReservationCommandHandler` twice concurrently through separate `VenueDbContext` instances, using the same tenant, reservation, payload, and idempotency key. Both calls must return the same successful reservation result. The existing follow-up fresh-context replay, changed-quote conflict, and persisted one-receipt/one-history/one-conversion-ledger/one-outbox assertions remain in place, along with assertions that quota and snapshot contracts are called only once.

This is test-only code. No production behavior, Party source, migrations, schema, frontend, or package references changed. It makes the existing T06 race claim executable rather than adding another abstraction.

## Verification

Command:

```powershell
dotnet test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~Confirm_reservation_persists_one_receipt_and_replays_without_repeating_effects' --logger 'console;verbosity=minimal'
```

- Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.
- Runtime: stable .NET SDK 10.0.400, selected through a temporary `global.json` outside the repository; testhost was run outside the restricted sandbox after prior sandbox IPC failures.
- Database targets: `SCRIPE_SHARED_SF_VENUE_TEST` (PostgreSQL configured from the development host settings with only the database name overridden in process) and `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` (LocalDB integrated security). Test guards require these exact disposable database names. No connection string or credential was written to the report or output.
- Result: **exit 0; 2 passed, 0 failed, 0 skipped; 5 seconds**. One PostgreSQL fact and one SQL Server LocalDB fact matched the filter. Their existing test setup applied migrations and removed synthetic rows.
- The test invocation compiled the changed test project and relevant dependencies successfully. Existing `NU1902` and `NU1903` advisories for `System.Security.Cryptography.Pkcs` 9.0.11 were reported; there were no compile errors.
- Evidence grade: **E3**, limited to the tested T06 race and persisted assertions on these two provider environments. Oracle is **NOT_RUN**.

## Interpretation and remaining limits

The production handler already serializes the hold conversion using a provider-side compare-and-swap, and this run demonstrates that two same-key requests converge to successful results on PostgreSQL and SQL Server LocalDB while durable lifecycle side effects remain singular. The test does not create a deterministic lock-step barrier inside the database; it starts both independently scoped handlers concurrently. It does not test two different payloads racing at T06, unknown commit outcomes, real Entitlements quota or CatalogPricing persistence, authorization changes during replay, transient failover, load behavior, or Oracle.

`VEN-01`, `IDEM-05`, `DB-PG`, and `DB-SS` remain **PARTIAL**. Strict DoD remains **2/37 (5%)**; no broad acceptance gate is closed by this stage.
