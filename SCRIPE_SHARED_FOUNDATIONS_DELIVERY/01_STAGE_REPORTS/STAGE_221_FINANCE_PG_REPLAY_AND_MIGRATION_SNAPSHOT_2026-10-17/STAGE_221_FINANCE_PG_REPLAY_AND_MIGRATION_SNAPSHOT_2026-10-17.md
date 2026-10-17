# Stage 221 — Finance PostgreSQL replay authorization and migration snapshot

**Date:** 2026-10-17  
**Status:** Partial; no strict DoD gate promoted.  
**Strict DoD:** **2/37 (5%)**, unchanged.

## Verified change

Added PostgreSQL scratch integration facts to `SCRIPE-Backend/tests/Finance.Application.Tests/Integration/FinancePostgreSqlAcceptanceTests.cs` for allocation and refund replay after permission revocation. Each test commits an authorized first mutation, retries the same key without the required permission, expects `Forbidden`, then reads the owning Finance rows and verifies exactly one effect and the expected payment/invoice totals. The refund test fixture cleanup is scoped to its synthetic invoice and payment markers.

Command:

```powershell
dotnet test <Finance.Application.Tests.csproj> -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~AllocatePayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult|FullyQualifiedName~RefundPayment_ReplayRequiresCurrentPermissionAndDoesNotExposeTheStoredResult' --logger 'console;verbosity=normal'
```

**Result:** exit 0; **2 passed, 0 failed**, 3.1923 seconds test duration. The process used .NET SDK 10.0.400 and the approved disposable PostgreSQL catalog `SCRIPE_SHARED_SF_API_TEST`; connection values were not emitted. This run did not print the server version. An earlier refund attempt failed during cleanup because `finance.outbox_messages` was absent; the test-only cleanup was narrowed to the marked synthetic fixture and the final run passed.

## Migration finding

Running `MigrateAsync` in the Finance acceptance path did not provision `finance.inbox_messages` or `finance.outbox_messages`. The historical Finance PostgreSQL `Up` files do not create these tables. The PostgreSQL model snapshots mark both `ExcludeFromMigrations`, while current `BaseDbContext` maps the entities and defaults `IncludeOutboxInMigrations` to `true`; `OutboxTableInitializer` skips contexts that report migration ownership.

The required generator was used:

```powershell
scripe db add-migration AddFinanceOutboxInboxPersistence -m Finance -p PostgreSql -e development
```

The official CLI exited 0 after an elevated local build, but EF generated an empty `Up` and `Down`: the current model snapshot already described the entities. The empty generated migration was removed with `scripe db remove-migration -m Finance -p PostgreSql -e development` (exit 0). Neither command applied a database schema change. No migration files were hand-written or hand-edited.

The separate Debug API build used to explain the initial CLI failure succeeded with 27 warnings and 0 errors:

```powershell
dotnet build SCRIPE-Backend\src\Host\API\API.csproj -c Debug --no-restore --disable-build-servers -m:1 -v:minimal
```

EF’s default restore/build initially failed quickly with exit 1 and 0 warnings/0 errors in the sandbox. The official add-migration command later succeeded with approved local filesystem/package-cache access, which isolated the remaining issue to migration snapshot/history rather than code compilation.

## Remaining release blocker

There is an explicit governance conflict requiring an owner ruling. Accepted ADR-009 says the Core initializer owns default outbox/inbox provisioning and ordinary module migrations exclude the tables; `.agents/rules/backend-architecture.md` requires every module to migrate the tables and prohibits exclusions. The current default (`IncludeOutboxInMigrations => true`) also conflicts with ADR-009, and the Finance runtime test confirms the initializer skip leaves its tables absent on the disposable target. Do not unilaterally change the accepted ADR or root rule. Once ownership is decided, make the smallest coherent correction, generate any required migration with `scripe db add-migration`, preserve legacy rows, and verify on disposable PostgreSQL. SQL Server and Oracle remain separate runtime checks.

Related source evidence: Venue has a PostgreSQL migration `20261016235416_IncludeOutboxInMigrations` with empty `Up`/`Down` and a designer snapshot that includes the two tables. This shows the same generator/snapshot risk but does not prove that the Venue runtime tables are absent.

No Finance production handler, Party source, database schema, Git history, or remote was changed in this stage. Current Git provenance remains subject to the previously documented nested metadata access restriction.
