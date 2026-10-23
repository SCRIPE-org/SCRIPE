# STAGE 183 — Provider outbox schema conformance

**State:** PARTIAL

## Actual stage scope

Compare the actual SQL Server, PostgreSQL, and Oracle module model snapshots with Core's startup DDL, then align the DDL and Identity ownership policy with the current provider-specific model.

## Decisions and ownership

Core Infrastructure provisions outbox/inbox tables for contexts whose provider model excludes them from EF migrations. Contexts whose migrations own the tables skip the initializer. Current snapshot inventory found provider-specific Identity ownership: PostgreSQL Identity excludes both tables; SQL Server and Oracle Identity include them. `IdentityDbContext` therefore no longer sets one global provider policy: each provider context now explicitly matches its own snapshot.

Current snapshot inventory (E1, source only): 17 snapshots per provider contain both entities. All 17 PostgreSQL snapshots exclude both tables; 16 of 17 SQL Server snapshots and 16 of 17 Oracle snapshots exclude both. Identity is the SQL Server/Oracle migration-owned exception.

## Files and real code changes

| Path | Symbols / change |
|---|---|
| `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxTableInitializer.cs` | SQL Server creation now targets `OutboxMessages` / `InboxMessages`, matching model snapshots. Oracle creation now targets `OUTBOX_MESSAGES` / `INBOX_MESSAGES` and uses snapshot column names/types (`VARCHAR2`, `CLOB`, `TIMESTAMP`, `NUMBER`). Stage 182's PostgreSQL `TIMESTAMP WITH TIME ZONE` correction remains. |
| `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/ProviderDbContexts.cs` | SQL Server and Oracle Identity contexts opt into migration ownership; PostgreSQL explicitly opts into initializer ownership. |
| `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/IdentityDbContext.cs` | Removed the provider-agnostic ownership override so ownership is selected by concrete provider context. |
| `SCRIPE-Backend/tests/Core.Application.Tests/OutboxTableInitializerTests.cs` | Model tests now assert PostgreSQL Identity exclusion and SQL Server/Oracle Identity migration ownership. |
| `SCRIPE-Backend/tests/API.IntegrationTests/Persistence/CommittedEntityAuditPostgreSqlTests.cs` | Existing guarded Venue PostgreSQL/SQL Server path now checks PostgreSQL timestamp types and SQL Server table/column shape after provisioning. |
| `docs/en/technical-docs/23-infrastructure/06-outbox-pattern.md` | Documents provider-specific identifiers, UTC timestamps, and non-destructive legacy handling. |
| `docs/ar/technical-docs/23-infrastructure/06-outbox-pattern.md` | Documents the same behavior and ownership in Arabic. |

## Before → after behavior

Before, SQL Server initialization created snake-case tables despite its model mapping to PascalCase table names. Oracle initialization created legacy unseparated names and columns, and used national character/CLOB variants that differ from current snapshots. PostgreSQL used the right table identifiers but timezone-naive timestamp DDL. New table DDL now matches the current per-provider table/column conventions and timestamp types. The initializer still does not rename, drop, or convert existing legacy objects.

## Production adopter / module impact

Every module registered with `OutboxTableInitializer` is affected only when its provider model delegates these tables to Core initialization. Identity uses provider-specific ownership as above. Venue remains the real non-Party audit/outbox acceptance path. No module business state moved to Core.

## Security, architecture and Party compatibility

The change stays in shared persistence infrastructure and concrete Identity Infrastructure provider contexts. It introduces no cross-module repository access, global receipt storage, or Party coupling. No Party source, tests, migrations, workspace, database, or UI was changed. Backend submodule Git metadata is inaccessible, so exact source provenance remains unverified.

## PostgreSQL evidence

The PostgreSQL Venue integration path now queries `information_schema.columns` for the three timestamp columns and expects `timestamp with time zone`. The test is **NOT_RUN**. No PostgreSQL database was accessed during this stage. PostgreSQL status remains **UNVERIFIED / E1 source-only**.

## Other provider status

SQL Server now has a guarded integration assertion for expected table/column names and `datetime2` fields, but it is **NOT_RUN**. Oracle has source/snapshot alignment only; no Oracle runtime test was run or added. SQL Server/Oracle runtime parity remains **NOT_RUN**. Provider-specific DDL syntax is not certified by snapshot comparison alone.

## Build and test evidence

No successful build or tests ran after the Stage 181–183 code changes. The current test tooling's earlier exits/hang before assertions are recorded in Stage 181; this stage did not repeat those attempts. The added model and relational assertions have no test counts and are not claimed as passing. No migrations, database commands, package restore, or dependency changes occurred.

## Current-state reconciliation

Stage 181's snapshot summary described Identity PostgreSQL as migration-owned. Current source inspected in this stage shows that snapshot now contains `ExcludeFromMigrations()` for both tables, while Identity Oracle and SQL Server snapshots do not. The PostgreSQL snapshot file's current last-write time is 2026-10-16 17:26 local. Because backend Git metadata remains inaccessible, the origin and exact diff of this snapshot change cannot be attributed. Stage 183's provider-specific ownership reflects current files and supersedes the earlier provider-wide statement; do not treat this as proof that the migration history itself was runtime-tested.

## Known problems and unverified claims

- Existing objects created under the earlier SQL Server/Oracle wrong names are not removed or automatically renamed. Their existence/content is unknown; reconcile with module-owned migrations before deleting or moving anything.
- The guarded PostgreSQL test host migration failure and current .NET build/test invocation failure remain unresolved; no acceptance path reached the new assertions.
- PostgreSQL/SQL Server table data types were checked against snapshots only. Oracle DDL has not been executed.
- The earlier authorized `SCRIPE_SHARED` reset/seed failure remains as documented in Stage 180; this stage did not access the database.

## Acceptance IDs closed / still open

No original acceptance gate closed. `REL-01`, `DB-PG`, `DB-SS`, and `DB-OR` remain **PARTIAL / UNVERIFIED**. Strict DoD remains **2/37 — 5%**.

## Next stage dependencies and concrete actions

1. Resolve the current test invocation failure using new diagnostic evidence, then run the focused ownership tests and Core suite.
2. Run the guarded Venue PostgreSQL acceptance and verify timestamp types, actual audit outbox writes, and redelivery assertions.
3. Run equivalent SQL Server acceptance, then a guarded Oracle model/DDL acceptance if an isolated Oracle target is available; do not alter unknown legacy objects automatically.
