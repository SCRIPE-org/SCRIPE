# Stage 230 — Finance SQL Server Migration Ownership and Acceptance Gate

**Date:** 2026-10-17  
**Purpose:** Bounded release verification after the Finance SQL Server migration-source discrepancy.  
**Result:** **BLOCKED BEFORE ASSERTIONS; no test code or database migration ran.**  
**Source implementation changed:** No.  
**Database changed:** No.  
**Party-owned source changed:** No.

## Evidence reviewed

- `Finance.Infrastructure/Persistence/ProviderDbContexts.cs`: `PostgreSqlFinanceDbContext` opts into migration ownership; `SqlServerFinanceDbContext` and `OracleFinanceDbContext` inherit `IncludeOutboxInMigrations == false`.
- `Core.Infrastructure/Database/BaseDbContext.cs:70-80,159-199`: the ownership property is exposed to the initializer, while `OnModelCreating` unconditionally maps the outbox and inbox entities. It does not make migration-model inclusion depend on the ownership flag.
- `Finance.Infrastructure/Migrations/SqlServer/SqlServerFinanceDbContextModelSnapshot.cs`: the snapshot includes both Finance queue entities.
- The current SQL Server migrations contain no `CreateTable` operations for the queue tables. `20261017125651_AlignFinanceSqlServerModuleOwnership` transfers seven Finance business tables into `finance`. The empty migrations `20261017105145_ExcludeFinanceOutboxFromSqlServerSnapshot` and `20261017134949_FinanceSqlServerOutboxSnapshotTransition` do not create queues. The generated `20261017135257_FinanceSqlServerCreateOutboxInboxTables` files are no longer present after the earlier supported CLI removal attempt.
- This is a migration-model/history mismatch: the model snapshot says queue entities are represented, while the historical SQL Server migration operations do not create them. Merely toggling the initializer ownership flag cannot create a migration diff because the property does not currently change the model.

## Finance SQL Server runtime attempt

Both attempts targeted only the test fixture's exact LocalDB scratch name, `SCRIPE_SHARED_SF_FINANCE_SQLSERVER_STAGE227_TEST`, with integrated security. The connection value was process-scoped and was not written to output or files. The test fixture checks LocalDB, integrated security, and the exact database name before running.

1. Under stable .NET SDK **10.0.400**, this focused command compiled the Finance test assembly and then failed before assertions when VSTest could not connect to testhost after **90 seconds**:

   ```powershell
   dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore -m:1 --disable-build-servers --filter "FullyQualifiedName~FinanceSqlServerAcceptanceTests.RecordPayment_ConcurrentSameKeyReplaysOnceAndRejectsChangedPayload" --logger "console;verbosity=minimal"
   ```

   **Exit 1; assertions 0; database migration not started.**

2. One bounded retry used VSTest's documented timeout adjustment (**180 seconds**) and `--no-build`:

   ```powershell
   dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --disable-build-servers --filter "FullyQualifiedName~FinanceSqlServerAcceptanceTests.RecordPayment_ConcurrentSameKeyReplaysOnceAndRejectsChangedPayload" --logger "console;verbosity=minimal"
   ```

   **Exit 1; assertions 0; database migration not started.** VSTest again failed to connect to testhost. Its reported process exited after the runner returned. The temporary SDK pin and process-scoped environment variables were removed.

The failed test runs do not establish SQL Server runtime behavior and do not constitute a test failure in the Finance handler itself. No third retry was made under this unchanged host condition.

## Disposition

Finance SQL Server queue-table ownership remains **NOT_VERIFIED** against ADR-011. Keep `SqlServerFinanceDbContext` on the current initializer fallback until a supported, data-preserving migration path exists; setting its ownership flag now would risk a fresh database with no queue tables. Do not apply the empty migrations or claim they establish ownership. Generating an adoption migration is not safe until the model/snapshot transition and behavior for databases where initializer-created queue tables already contain rows are both defined and testable.

This stage closes no original acceptance gate. PostgreSQL, frontend, and search evidence remains the prior stage evidence; this stage did not rerun those suites. Runtime Oracle, Party owner adoption, complete repository provenance, Docker and Redis remain independently classified in the release closure docs.
