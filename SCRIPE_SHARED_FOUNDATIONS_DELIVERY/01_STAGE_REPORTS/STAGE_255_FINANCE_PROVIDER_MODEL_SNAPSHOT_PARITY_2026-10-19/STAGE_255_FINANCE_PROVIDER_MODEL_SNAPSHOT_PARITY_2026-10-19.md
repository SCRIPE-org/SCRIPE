# Stage 255 — Finance EF snapshot parity across providers

**State:** COMPLETE for the database-free model/snapshot consistency check.

## Scope and finding

After regenerating the PostgreSQL Finance outbox/inbox migration, I checked the current Finance EF model against each provider's last migration snapshot. PostgreSQL, SQL Server, and Oracle all report no pending model changes. This confirms each compiled provider model matches its own snapshot; it does not prove equivalent generated DDL or database runtime behavior.

Source inspection also confirms `Finance.Infrastructure/Persistence/ProviderDbContexts.cs` opts all three Finance contexts into migration-owned outbox tables. `Core.Infrastructure/Outbox/OutboxTableInitializer.cs` skips contexts where `OwnsOutboxMigrations` is true, so it will not independently create Finance's tables before the Finance migration.

## Verification

From `D:\01_PROJECTS\SCRIPE`, using installed .NET SDK 10.0.400 and `--no-build`:

```powershell
dotnet ef migrations has-pending-model-changes --project SCRIPE-Backend\src\Modules\Finance\Finance.Infrastructure --startup-project SCRIPE-Backend\src\Host\API --context PostgreSqlFinanceDbContext --no-build
dotnet ef migrations has-pending-model-changes --project SCRIPE-Backend\src\Modules\Finance\Finance.Infrastructure --startup-project SCRIPE-Backend\src\Host\API --context SqlServerFinanceDbContext --no-build
dotnet ef migrations has-pending-model-changes --project SCRIPE-Backend\src\Modules\Finance\Finance.Infrastructure --startup-project SCRIPE-Backend\src\Host\API --context OracleFinanceDbContext --no-build
```

All three exited **0** and printed “No changes have been made to the model since the last migration.” These commands compare models to snapshots and do not apply migrations or test provider execution.

The migration SQL generation command was then run for all three contexts, piping generated SQL to stdout and discarding it rather than creating script files:

```powershell
dotnet ef migrations script 0 --project SCRIPE-Backend\src\Modules\Finance\Finance.Infrastructure --startup-project SCRIPE-Backend\src\Host\API --context PostgreSqlFinanceDbContext --no-build
dotnet ef migrations script 0 --project SCRIPE-Backend\src\Modules\Finance\Finance.Infrastructure --startup-project SCRIPE-Backend\src\Host\API --context SqlServerFinanceDbContext --no-build
dotnet ef migrations script 0 --project SCRIPE-Backend\src\Modules\Finance\Finance.Infrastructure --startup-project SCRIPE-Backend\src\Host\API --context OracleFinanceDbContext --no-build
```

All three commands exited **0**. This proves each EF provider can render its current migration chain; the generated SQL was not retained or inspected, and no database was contacted.

## Status

- PostgreSQL migration source is EF-generated, but database application was not verified.
- SQL Server and Oracle migration sources were not changed; runtime certification remains unverified.
- No database was intentionally queried in this stage. The earlier EF `migrations remove --force` uncertainty remains recorded in Stage 253; this stage does not resolve database state.
- No Party source changed. Historical strict DoD remains **2/37**.

## Current-source rollback/adoption review (2026-10-19)

The current PostgreSQL migration source `20261018221105_CreateFinanceOutboxInboxTables.cs` uses EF `CreateTable`/`CreateIndex` in `Up` and contains no `migrationBuilder.Sql`. Its generated `Down` drops both queue tables. The existing SQL Server `FinanceSqlServerEnsureOutboxInboxTables` and Oracle `FinanceOracleOutboxInboxOwnership` migrations instead use provider-specific guarded SQL/PLSQL to adopt compatible tables provisioned by the former Core initializer, and their `Down` methods retain the queue tables. Thus PostgreSQL is ORM-generated, but its adoption and rollback semantics are not equivalent to the other provider paths.

The predecessor PostgreSQL Finance migrations do not create these queue tables, so a fresh EF migration chain does not create them twice. However, the prior Core initializer could have provisioned them outside EF migration history. If such a legacy table exists, the current PostgreSQL `CreateTable` migration would fail rather than adopt it; rolling back after queue data is written would drop that data. The owner stated development databases were dropped, but this source review did not verify every database's applied history or connect to any database. Do not claim legacy adoption, safe queue-data rollback, or PostgreSQL migration runtime acceptance. The Finance PostgreSQL acceptance fixture requires the explicit `SCRIPE_FINANCE_POSTGRESQL_TEST` variable and guards the target to `SCRIPE_SHARED_SF_API_TEST`; that variable is absent in the current shell. Resolve the regression/runtime question on the approved scratch target before applying or certifying this migration. No migration source or database was changed in this review.
