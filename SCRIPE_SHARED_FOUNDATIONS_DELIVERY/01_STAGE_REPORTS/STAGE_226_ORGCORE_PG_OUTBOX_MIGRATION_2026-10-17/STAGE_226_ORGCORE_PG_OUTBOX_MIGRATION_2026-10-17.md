# Stage 226 — OrganizationCore PostgreSQL Outbox/Inbox Migration

**Date:** 2026-10-17  
**Result:** OrganizationCore PostgreSQL migration ownership is implemented and the provider-enabled acceptance class passed on a fresh isolated scratch database.  
**Strict original DoD:** 2/37 (5%), unchanged.

## Change

The PostgreSQL OrganizationCore model snapshot had `ExcludeFromMigrations()` on its outbox/inbox tables, while the accepted ADR-011 assigns those tables to the module's migrations. The historical `OutboxTableInitializer` was therefore still the runtime schema owner. Through the SCRIPE CLI, two migrations were generated:

- `20261017031005_RemoveExcludedOutboxFromOrganizationCoreSnapshot` is an intentional empty snapshot transition.
- `20261017031102_CreateOrganizationCoreOutboxInboxTables` creates `organizationcore.inbox_messages` and `organizationcore.outbox_messages` plus processed-time indexes; its Down drops both tables.

`PostgreSqlOrganizationCoreDbContext` now reports migration ownership, so the Core initializer skips this context. The OrganizationCore PostgreSQL acceptance guard now targets the separately created database `SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST`; the earlier `SCRIPE_SHARED_SF_ORGCORE_TEST` database was preserved. No Party files changed. No migration code was hand-authored or edited.

## Verification

Migration generation used these official commands from the repository root:

```powershell
scripe db add-migration RemoveExcludedOutboxFromOrganizationCoreSnapshot -m OrganizationCore -p PostgreSql -e development
scripe db add-migration CreateOrganizationCoreOutboxInboxTables -m OrganizationCore -p PostgreSql -e development
```

Both commands exited 0. The first generated empty Up/Down; the second generated only the two module-owned queue tables and indexes. Neither CLI command applied a database migration.

The fresh test database was created only after verifying that the configured PostgreSQL host was loopback and the exact new database name did not already exist. The configured application database was not selected or changed. The test class applied migrations through `MigrateAsync`.

```powershell
dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests' --logger 'console;verbosity=detailed'
```

**Exit 0; 7 passed, 0 failed, 0 skipped; 19.6497 seconds total.** PostgreSQL version output: **18.6**. The class includes the fail-save audit retry, branch search/transaction, punctuation handling, bounded stable paging, lookup scope and FLS, fuzzy matching, and tenant-leading candidate query-plan fact. The plan test seeded 5,001 synthetic branches; its candidate-term path used an index-only scan (0.611 ms reported plan execution) and its pending-index fallback used the tenant/version index (0.066 ms for the zero-row probe). End-to-end repository timing was 149.612 ms in this single run; it is a measurement, not a production latency guarantee.

## Limits

This verifies OrganizationCore/PostgreSQL only. Existing queue-table rows in older environments require careful migration-history reconciliation before applying the generated create migration; its Down is data-destructive. Other module contexts, SQL Server/Oracle migration ownership, worker lease/fencing, and Party-owned migration/adoption remain open. Do not promote the strict DoD score.
