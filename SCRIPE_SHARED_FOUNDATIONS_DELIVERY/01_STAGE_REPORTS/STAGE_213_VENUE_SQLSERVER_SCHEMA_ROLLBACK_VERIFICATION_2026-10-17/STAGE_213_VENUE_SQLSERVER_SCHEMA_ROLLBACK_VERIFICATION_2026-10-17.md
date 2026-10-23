# STAGE 213 — Venue SQL Server schema migration rollback verification

**State:** PARTIAL — the Venue SQL Server schema move preserves tested rows through Down/Up; collision and partially migrated states remain unverified.

## Change

Added `VenueSqlServerAcceptanceTests.Schema_alignment_migration_down_up_preserves_venue_rows` to `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`. Against the approved disposable LocalDB database, it applies all current Venue migrations, inserts one synthetic `SchedulableResource` row, migrates down to `20261007193640_FixVenueIssues` (reversing the new schema-alignment migration), migrates forward to the latest migration, and verifies the same tenant/resource row remains queryable through the runtime `venue` schema. Its `finally` path reapplies latest migrations and removes only that generated resource row.

This verifies one-row data preservation across the generated schema transfer's Up and Down operations. It does not exercise destination collisions, missing source tables, interruption midway through the migration, or production data distributions. No production code or migration source changed in this stage.

## Verification

| Check | Command / conditions | Result |
|---|---|---|
| Focused SQL Server migration rollback/reapply fact | `dotnet test <absolute Venue.Application.Tests.csproj> -c Release --no-restore -m:1 --filter 'FullyQualifiedName~VenueSqlServerAcceptanceTests.Schema_alignment_migration_down_up_preserves_venue_rows' --logger 'console;verbosity=minimal'`; stable SDK 10.0.400; integrated LocalDB scratch `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` | **Exit 0; 1 passed, 0 failed, 0 skipped.** |
| Full Venue project, PostgreSQL + SQL Server | `dotnet test <absolute Venue.Application.Tests.csproj> -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'`; PostgreSQL redirected in process to `SCRIPE_SHARED_SF_VENUE_TEST` with `venue,public`; SQL Server LocalDB redirected to `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` | **Exit 0; 563 passed, 0 failed, 0 skipped.** |

The PostgreSQL launcher required loopback and the exact configured source database `SCRIPE_SHARED` before redirecting to the approved scratch target. No connection values or credentials were printed or persisted. No package restore, Docker, Redis, production/shared database, or Party database was used. PostgreSQL server version was not emitted. Oracle remains NOT_RUN.

## Acceptance impact

This closes the migration rollback/data-preservation question for the single tested SQL Server row only. It promotes no strict gate. Overall strict DoD remains **2/37 (5%)**. SQL Server's observed first-attempt 1205 deadlock remains a caller-retry path rather than an automatic production retry; Oracle provider behavior, broader migration collision safety, frontend verification, and whole-worktree provenance remain open.
