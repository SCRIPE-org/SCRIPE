# Stage 263 — CatalogPricing and Venue PostgreSQL Acceptance

## CatalogPricing

Three previously unverified PostgreSQL cases passed on `SCRIPE_SHARED_SF_CATALOG_TEST`: quote persistence/replay with current scope and concurrent same/changed-payload recovery; same idempotency key isolation by tenant; and pending-capture normalized-key replay, intent conflict, and serialized race.

- **Command:** `C:\Program Files\dotnet\dotnet.exe exec C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll test tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~CalculateQuote_persists_replays_with_current_scope|FullyQualifiedName~CalculateQuote_scopes_same_idempotency_key|FullyQualifiedName~CapturePending_persists_atomically" --logger "console;verbosity=minimal" -m:1 -nr:false -p:UseSharedCompilation=false`
- **Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`
- **Result:** exit 0; 3 passed, 0 failed, 1 skipped, 4 total; 5 seconds. The extra match was a SQL Server-named fact and was skipped because the SQL Server connection variable was not set; it is not SQL Server evidence.
- **Target:** loopback disposable `SCRIPE_SHARED_SF_CATALOG_TEST`, derived in process from development configuration with only the database name replaced. No credential values were emitted.

## Venue

The current Venue PostgreSQL acceptance class compiled and ran against `SCRIPE_SHARED_SF_VENUE_TEST`. **13 passed, 1 failed, 0 skipped, exit 1.** The failing test is `Confirm_reservation_persists_one_receipt_and_replays_without_repeating_effects`, at `VenuePostgreSqlAcceptanceTests.cs:513`; its `finally` cleanup cannot query `OutboxMessages` because PostgreSQL reports `42P01: relation "venue.outbox_messages" does not exist`. The scratch database may retain this test's synthetic fixture rows because cleanup stopped at that missing relation. The target is disposable; no shared development or Party database was used.

## Root cause evidence

- Venue’s current PostgreSQL test invokes `Database.MigrateAsync()` before exercising the production handler (`VenuePostgreSqlAcceptanceTests.cs:380–381`), then reads the mapped module outbox table during cleanup (line 513).
- `20261016235416_IncludeOutboxInMigrations.cs` has empty `Up` and `Down` methods (lines 11–20).
- Its predecessor `20261016150758_AddSchemaPartitioning.Designer.cs` marks the mapped outbox/inbox tables `ExcludeFromMigrations`; the later migration designer removes those exclusions without adding DDL.
- `VenueDbContext` does not opt into module-owned outbox migrations. The current root decision ledger’s ADR-011 requires each module/provider migration set to own outbox/inbox schema and says the Core initializer may not be relied on for production schema provisioning.

Thus PostgreSQL behavior is not fully accepted: the reservation handler suite exposes a real schema-ownership gap despite the earlier Stage 99 full Venue suite passing before the October 16 migration sequence. This is not evidence of an idempotency logic failure in the failing test; it fails while reading the absent outbox relation after the exercise.

## Migration-policy constraint

The accepted `scripe db` workflow generated the current no-op migration, but this excluded-to-included model transition produced no table operations. A safe forward migration must account for existing deployments where the Core initializer may already have provisioned queue tables, while a simple unconditional `CreateTable` can collide with those tables. The repository prohibits hand-editing generated migrations; the owner directive permits resetting only confirmed disposable history and requires forward compatibility for retained environments. The migration choice is pending owner direction. No Venue source, migration, snapshot, or test was modified in this stage.

## Limits

- PostgreSQL server version was not emitted; not claimed.
- SQL Server/Oracle Venue runtime certification remains unverified.
- The passed 13 cases and CatalogPricing 3 cases are scoped class evidence, not complete provider certification.
- Historical strict DoD remains **2/37**.
