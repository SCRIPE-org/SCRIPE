# Stage 229 — Finance PostgreSQL and provider-specific outbox ownership

**State:** COMPLETE for the Finance PostgreSQL acceptance slice; overall Shared Foundations remains IN PROGRESS.  
**Date:** 2026-10-17.  
**Actual scope:** Correct a Finance outbox-initializer regression found by the current PostgreSQL acceptance run, then rerun the complete Finance PostgreSQL acceptance class. No Party files, migrations, or production/shared databases were changed.

## Decisions and ownership

`FinanceDbContext` is the shared module base and is also subclassed by legacy-schema test contexts. The migration-ownership flag is provider-specific rather than set on the shared base. The PostgreSQL context retains its established migration-owner setting. SQL Server and Oracle are left on the Core initializer path because their current migrations do not create the queue tables; marking them migration-owned now would disable needed provisioning. Their ADR-011 migration ownership remains unfinished.

## Code change and behavior

Changed:

- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/FinanceDbContext.cs`: removed the base-class override that made every Finance-derived context appear to own Outbox/Inbox migrations.
- `SCRIPE-Backend/src/Modules/Finance/Finance.Infrastructure/Persistence/ProviderDbContexts.cs`: keep `IncludeOutboxInMigrations` on the concrete PostgreSQL context only; SQL Server and Oracle inherit the Core initializer behavior until their module migrations actually own those tables.

Before the change, `LegacySchemaFinanceDbContext` inherited `true`; `OutboxTableInitializer.StartAsync` therefore skipped its legacy schema upgrade path. The test `Outbox_initializer_renames_legacy_schema_and_preserves_pending_messages` failed when it queried the renamed table. After the change, that test context inherits the default `false`, so the initializer performs the compatibility upgrade. PostgreSQL retains its explicit migration-owner flag; SQL Server and Oracle keep initializer provisioning until their migration ownership is made real and safely upgradeable.

## PostgreSQL evidence

The test reads the backend Development provider and connection setting in-process, then uses the test-only override `SCRIPE_API_TEST_POSTGRESQL` for the exact `SCRIPE_SHARED_SF_API_TEST` database. The source host was verified as loopback; the test guard also requires that database name. The runner used stable .NET SDK 10.0.400 and project target `net10.0`. No connection-string value was printed or stored.

Command, from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`:

```powershell
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~FinancePostgreSqlAcceptanceTests" --logger "console;verbosity=minimal"
```

The first current-source run exited 1: **16 passed, 1 failed**. The failure was the legacy-schema initializer case above. After the source correction, this focused command exited 0 (**1/1 passed**):

```powershell
dotnet test tests\Finance.Application.Tests\Finance.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~Outbox_initializer_renames_legacy_schema_and_preserves_pending_messages" --logger "console;verbosity=minimal"
```

The full filtered class then exited 0 (**17 passed, 0 failed, 0 skipped**). It exercises Finance payment/refund idempotency replay and changed-payload conflicts, concurrent requests, current-permission replay checks, audit commit/rollback, and Outbox/Inbox delivery behavior. This is PostgreSQL runtime evidence for these Finance test cases, not proof of all Finance endpoints or all Shared Foundations gates. PostgreSQL server version was not emitted in this run.

The `dotnet test` invocations built the relevant test project and referenced project graph. Test setup uses the context's `MigrateAsync` calls; migration state was not separately inspected in this stage. No direct SQL, reset, or database drop was run. The legacy-schema test creates and cleans up its own uniquely named schema.

The current API host Release build was then run from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` with stable SDK 10.0.400:

```powershell
dotnet build src\Host\API\API.csproj -c Release --no-restore --verbosity minimal
```

Result: **exit 0, build succeeded, 0 warnings, 0 errors**. No database was accessed.

After the final SQL Server/Oracle ownership adjustment, `dotnet build src\Modules\Finance\Finance.Infrastructure\Finance.Infrastructure.csproj -c Release --no-restore --verbosity minimal` also passed on SDK 10.0.400: **exit 0, 0 warnings, 0 errors**. This compiles the final changed project; it is not a fresh full API build after that last provider-flag-only change.

## Other providers, architecture, and isolation

- **PostgreSQL:** current Finance acceptance class PASS, 17/17.
- **SQL Server:** NOT_RUN in this stage. The generated `20261017125651_AlignFinanceSqlServerModuleOwnership` migration remains in source; its `Up` moves seven Finance business tables into `finance` but contains no Outbox/Inbox table creation. SQL Server therefore remains on the Core initializer path in current source; ADR-011 ownership and migration rollout are incomplete.
- **Oracle:** NOT_RUN; current Finance Oracle context remains on the Core initializer path because its module migration ownership is not verified.
- **Architecture:** provider migration ownership is declared on concrete provider contexts; legacy-derived contexts continue using Core initialization. Whether every existing deployed module schema is safely reconciled remains unverified.
- **Party:** no Party-owned code or migrations were modified. Existing nested Git metadata access restrictions still prevent full repository provenance inspection.

## Failed or superseded attempts

- The first Finance PostgreSQL acceptance run exposed the legacy-context regression (16/17); it is superseded by the corrected 17/17 run.
- `scripe db remove-migration -m Finance -p SqlServer -e development` exited 1 and the wrapper suppressed the underlying `dotnet-ef` diagnostic. The migration remained untouched by that command. An automatic review rejected a repeat because it would retry the same failed removal and could delete migration source/snapshot. No bypass or direct database operation was performed.

## Acceptance status and remaining work

This closes only the current Finance PostgreSQL test-class slice. It does **not** promote the historical 37-gate ledger or imply overall completion. The SQL Server Finance migration/snapshot discrepancy remains an open correctness issue; Oracle runtime compatibility, complete endpoint-level acceptance, other modules' PostgreSQL gates, the full frontend Vitest suite, and Party owner adoption remain outstanding or separately classified in the living acceptance ledger.
