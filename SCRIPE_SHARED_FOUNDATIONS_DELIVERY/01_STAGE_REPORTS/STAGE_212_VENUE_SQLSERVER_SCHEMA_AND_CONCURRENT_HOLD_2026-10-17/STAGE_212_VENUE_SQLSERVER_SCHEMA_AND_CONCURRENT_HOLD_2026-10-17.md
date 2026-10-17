# STAGE 212 — Venue SQL Server schema alignment and hold race

**State:** PARTIAL — PostgreSQL and SQL Server Venue suites pass; SQL Server surfaces a transient deadlock on the first competing hold attempt, and Oracle remains unverified.

## Verified correction

The first SQL Server LocalDB run failed before meaningful acceptance with `Invalid object name 'venue.CapacityLedgerEntries'`. Runtime `VenueDbContext` resolves the SQL Server module schema as `venue`, while the SQL Server migration snapshot had no default schema and legacy migration operations created tables in the default schema. The generated SQL Server migration `20261016211543_AlignVenueSqlServerModuleSchema` now creates `venue` and moves the 17 Venue-owned tables from the default schema to `venue`; EF updated the SQL Server model snapshot. It was generated for SQL Server only because PostgreSQL already has runtime evidence with its configured `venue,public` search path. The SQL Server test's `MigrateAsync` applied this migration to the approved LocalDB scratch target, after which Venue entity queries reached the expected schema.

No cross-module persistence code or Party source changed. Core owns the outbox/inbox initializer; those tables are provisioned through the existing `OutboxTableInitializer`, not included among the 17 Venue-owned tables moved by this migration.

## SQL Server concurrency behavior

Added `VenueSqlServerAcceptanceTests.Concurrent_first_use_holds_commit_one_booking_and_one_capacity_allocation`. It uses the real Venue `CreateHoldCommandHandler`, repositories, allocator, unit of work, two independent SQL Server contexts, and an insert barrier. SQL Server selected one same-key capacity-bucket insert transaction as deadlock victim (`SqlException.Number == 1205`) while the other completed. The test retries the failed request once with the exact original reservation and idempotency key, then verifies one successful hold, one `OperationConflict`, one held reservation and T04 history, two ledger entries, two buckets each consumed once, two durable outcomes, and matching quota reserve/release behavior.

This demonstrates safe same-intent recovery through a caller retry. **Production does not automatically retry the deadlocked handler:** the first request can surface the transient exception. This stage does not add a production retry policy or claim that every client retries this failure automatically. PostgreSQL's direct concurrent handler request returns one success and one conflict without this observed SQL Server retry in Stage 211.

## Additional provider-suite correction

The first full two-provider run had **561 passed, 1 failed**. The failing pre-existing SQL Server confirmation acceptance queried `venue.OutboxMessages` without invoking the existing module-owned `InitializeOutboxTablesAsync` fixture helper. Added that initializer immediately after its migrations. The focused confirmation acceptance then passed, followed by the full two-provider run.

## Files

- `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Migrations/SqlServer/20261016211543_AlignVenueSqlServerModuleSchema.cs` — generated additive schema-alignment migration.
- `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Migrations/SqlServer/20261016211543_AlignVenueSqlServerModuleSchema.Designer.cs` — generated target model for the new migration.
- `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Migrations/SqlServer/SqlServerVenueDbContextModelSnapshot.cs` — updated model snapshot with the runtime `venue` schema.
- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs` — SQL Server real-handler race fact and outbox initializer correction for the confirmation fact.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/00_PROGRESS_DASHBOARD.md` and `02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md` — current results and limitations.

## Execution evidence

| Check | Command / conditions | Result |
|---|---|---|
| Venue Infrastructure Release build | `dotnet build SCRIPE-Backend\src\Modules\Venue\Venue.Infrastructure\Venue.Infrastructure.csproj -c Release --no-restore -m:1`; SDK 10.0.400 | **Exit 0; 0 warnings, 0 errors.** |
| API startup Release build | `dotnet build SCRIPE-Backend\src\Host\API\API.csproj -c Release --no-restore -m:1`; SDK 10.0.400 | **Exit 0; 0 errors, 14 existing warnings; 9:02.97.** |
| Migration generation | SCRIPE CLI `db add-migration AlignVenueSqlServerModuleSchema -m Venue -p SqlServer` failed twice in its internal EF build despite the successful direct project builds. The same `dotnet ef migrations add ... --no-build --verbose` operation used the existing built design-time assemblies and generated the migration successfully. | **Generation succeeded; no migration application occurred in this command.** |
| SQL Server concurrency acceptance | Focused SQL Server acceptance test, stable SDK 10.0.400; integrated `MSSQLLocalDB`; exact scratch `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` | **Exit 0; 1 passed.** The passing fact asserts the observed first-attempt 1205 and retries with the same key. |
| SQL Server confirmation/outbox acceptance | Focused existing SQL Server confirmation fact after initializer setup | **Exit 0; 1 passed.** |
| Venue full project, both providers | `dotnet test <absolute Venue.Application.Tests.csproj> -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'`; SDK 10.0.400; PostgreSQL redirected in process to `SCRIPE_SHARED_SF_VENUE_TEST` with `venue,public`; SQL Server LocalDB redirected to `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` | **Exit 0; 562 passed, 0 failed, 0 skipped.** |

The PostgreSQL launcher validated loopback and the exact configured source database before redirecting. No credential or connection value was printed or persisted. The SQL Server target used integrated authentication. No Docker, Redis, production/shared database, Party database, package restore, or dependency installation was used. The API build compiled PartyKernel dependencies as part of the monolith reference graph; no Party source was modified by this stage. PostgreSQL server version was not emitted in this run.

## Migration and architecture limits

The schema move was generated by EF for the existing SQL Server model delta, rather than hand-written SQL. The migration uses EF `EnsureSchema` and `RenameTable` operations, preserves row data through SQL Server schema transfer semantics, and its generated `Down` moves those tables back. Runtime migration `Up` is exercised by the SQL Server acceptance target; an explicit Down/Up data-preservation regression, source/target collision branch, and partially migrated database case have not been executed. Production rollout assumes the legacy Venue tables are in the default SQL Server schema and that `venue` does not already contain conflicting copies. These conditions need an explicit migration acceptance gate before broad rollout.

SQL Server deadlock retry is simulated by the acceptance test at the request boundary; it is not automatic server-side retry. Oracle schema compatibility and the same concurrency behavior remain **NOT_RUN**. Strict DoD remains **2/37 (5%)**; no broad acceptance gate is promoted. The previously recorded whole-worktree Git provenance limitation remains unresolved.
