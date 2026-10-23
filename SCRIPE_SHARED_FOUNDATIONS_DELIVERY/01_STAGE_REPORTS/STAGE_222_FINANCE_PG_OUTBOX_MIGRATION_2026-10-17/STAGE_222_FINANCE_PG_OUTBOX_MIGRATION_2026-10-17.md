# Stage 222 — Finance PostgreSQL Outbox/Inbox Migration

**Date:** 2026-10-17  
**Result:** Generated migration applied by the PostgreSQL acceptance fixture; Finance PostgreSQL acceptance passed.  
**Strict DoD:** 2/37 (5%), unchanged.

## Change

Applied the owner-approved migration ownership decision: ADR-009 is superseded by ADR-011, which requires each module to own and migrate its outbox/inbox tables. The Finance PostgreSQL migration was generated only through `scripe db add-migration`; no migration source was hand-authored. EF Core’s differ suppresses a table change if either model snapshot marks it excluded. The CLI therefore generated an empty migration while the stale snapshot still contained the excluded entities. A temporary model override was used only to generate a snapshot transition through the CLI; it was removed before the final migration generation.

The resulting generated migrations are:

- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Migrations/PostgreSql/20261017025359_RemoveExcludedOutboxFromFinanceSnapshot.cs` (intentional empty Up/Down snapshot transition).
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Migrations/PostgreSql/20261017025450_CreateFinanceOutboxInboxTables.cs` (creates `finance.inbox_messages` and `finance.outbox_messages`, their primary keys and `processed_on` indexes; Down drops both tables).
- Corresponding generated designer files and updated PostgreSQL model snapshot.

The temporary source override was removed. Runtime test migration application on the approved loopback scratch `SCRIPE_SHARED_SF_API_TEST` exercised the generated migrations. No connection value is recorded here.

## Verification

Build command, from repository root:

```powershell
dotnet build SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1
```

**Exit 0**; 13 warnings, 0 errors; SDK `11.0.100-rc.2.26504.105`, target `net10.0`. Warnings are EF1002 interpolated-SQL analyzer warnings in existing Core files.

PostgreSQL acceptance command, from repository root:

```powershell
dotnet test SCRIPE-Backend\tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-build --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

**Exit 0; 16 passed, 0 failed, 0 skipped; 5 seconds.** The test class calls `MigrateAsync`; PostgreSQL version was not printed by this run. The target database name is recorded for safety and reproducibility; no credentials were emitted. The test scratch had been checked for the expected tables to be absent before migration. This proves this Finance migration path on the named scratch, not SQL Server or Oracle compatibility.

## Risk and boundary

The `Down` migration drops the queue tables and can destroy unprocessed messages if used after they contain data. Treat rollback as data-loss-sensitive; drain or back up queues before rollback. The generated `CreateTable` migration expects the tables not to exist in the target schema when its migration is applied; deployments with manually provisioned tables but absent migration history need an explicit reconciliation. SQL Server and Oracle migration histories remain unverified. No Party source was changed by this stage.
