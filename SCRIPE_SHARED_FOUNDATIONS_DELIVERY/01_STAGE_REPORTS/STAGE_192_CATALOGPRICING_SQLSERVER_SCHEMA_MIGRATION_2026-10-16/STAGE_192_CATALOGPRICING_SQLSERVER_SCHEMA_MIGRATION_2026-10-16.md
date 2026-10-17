# Stage 192 — CatalogPricing SQL Server schema migration

**Date:** 2026-10-16 (UTC)  
**State:** The observed SQL Server module-schema mismatch is corrected and the forward upgrade was exercised by existing integration tests. Rollback and the optional legacy queue-transfer branch remain unverified.

## Finding and correction

The existing CatalogPricing runtime context uses the `catalogpricing` default schema (`CatalogPricingDbContext.cs`, `ModuleName` and `Schema`), while its historical SQL Server migrations created the business tables without a schema and the model snapshot had no default schema. Before correction, the two enabled LocalDB tests ran `Database.MigrateAsync()` and then failed with `Invalid object name 'catalogpricing.PriceQuotes'`; cleanup exposed the absent mapped table. The SQL Server model therefore did not match the schema produced by the migration chain.

Added `SCRIPE-Backend/src/Modules/CatalogPricing/CatalogPricing.Infrastructure/Migrations/SqlServer/20261016170000_MoveCatalogPricingTablesToSchema.cs`, its EF designer, and updated `SqlServerCatalogPricingDbContextModelSnapshot.cs`. The additive migration transfers all 15 CatalogPricing-owned tables from `dbo` to `catalogpricing` using EF schema/table migration operations, preserving rows and constraints. Its `Down` reverses those 15 transfers. For dynamic Core outbox/inbox tables, the migration conditionally transfers a legacy `dbo` table only if the module-schema table is absent; both-existing collisions stop with an explicit reconciliation error. Extended-property provenance marks only queues moved by this migration, so rollback leaves pre-existing `catalogpricing` queues where they are and reverses only transfers performed by this migration. The snapshot and migration target model now have matching CatalogPricing schema and current SQL Server outbox/inbox mapping.

An independent static review found no blocking issue in the final migration shape. An initial compile found the new designer missing `Microsoft.EntityFrameworkCore.Migrations`; that namespace import was added. The corrected source then compiled.

## Verification

All commands ran from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, using .NET SDK 10.0.400.

| Check | Command / scope | Result |
|---|---|---|
| First post-migration build | `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\CatalogPricing.Application.Tests\CatalogPricing.Application.Tests.csproj -c Release --no-restore --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false` | **FAIL**, exit 1, 0 warnings, 2 errors: missing `MigrationAttribute`/`Migration` namespace in generated designer. Corrected. |
| Corrected Release build | Same command after the import fix | **PASS**, exit 0, 0 warnings, 0 errors; 12.57 seconds. The migration, designer, updated snapshot, infrastructure, and test assembly compiled. |
| Guarded LocalDB acceptance | Two existing tests filtered by `CalculateQuote_persists_replays_and_resolves_same_and_changed_payload_races_on_localdb` and `CalculateQuote_scopes_same_idempotency_key_to_each_tenant_on_sql_server`; `--no-build --no-restore` | **PASS**, exit 0, 2 passed, 0 failed, 0 skipped; 7 seconds. Target was exact test-owned `SCRIPE_SHARED_SF_CATALOG_SQLSERVER_TEST` through `(localdb)\MSSQLLocalDB` with integrated security. The test migration upgraded the existing scratch schema, and both replay/race and tenant-key scenarios passed. |

LocalDB metadata was read-only inspected before testing: `MSSQLLocalDB` version 17.0.4025.3, owned by the current Windows account; it was stopped at inspection and auto-started for the normal test connection. No manual database creation/deletion, file attachment, database CLI query, or data-directory operation was performed. The tests use synthetic data and their own cleanup.

The passing cases execute the business-table `dbo`→`catalogpricing` migration path on the existing guarded scratch database. They do not prove the conditional queue-transfer branch, any collision scenario, or `Down` rollback. The exact database target is the named LocalDB scratch database; no credentials were used or emitted.

## Risk and scope

This corrects the concrete SQL Server mismatch rather than claiming universal provider parity. If both dbo and module-schema queue tables exist, migration deliberately fails and requires explicit reconciliation to avoid dropping or silently ignoring queued events/inbox deduplication. This stage does not test that failure branch. Oracle migration/schema compatibility remains unverified. PostgreSQL evidence is recorded separately in Stages 190–191.

No Party source, test, migration, or contract was changed. Git metadata access remains blocked, so repository-wide Git provenance is not certified. No global Core behavior was changed in this stage.

## Acceptance impact

This proves the two SQL Server CatalogPricing quote-calculation acceptance scenarios after migration. It does not close the whole idempotency/provider acceptance gate; strict DoD remains **2/37 (5%)**.
