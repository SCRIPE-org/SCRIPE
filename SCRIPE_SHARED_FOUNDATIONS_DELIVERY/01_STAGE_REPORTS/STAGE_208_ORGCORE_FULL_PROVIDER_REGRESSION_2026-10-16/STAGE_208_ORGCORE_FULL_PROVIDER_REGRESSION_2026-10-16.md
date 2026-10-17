# Stage 208 — OrganizationCore full provider regression

**Date:** 2026-10-16  
**Scope:** Full current OrganizationCore Release test project after adding the SQL Server migration rollback and collision facts.  
**Repository:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
**Targets:** Loopback PostgreSQL scratch `SCRIPE_SHARED_SF_ORGCORE_TEST`; LocalDB scratch `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`; Oracle fact skipped because its guarded connection variable was not configured.

## Result

The full Release test project passes **286 passed, 0 failed, 1 skipped** (287 total), exit code 0, duration 24 seconds. The sole skip is `OrganizationCoreOracleAcceptanceTests.Oracle_migrations_and_fuzzy_branch_search_work_in_isolated_schema`.

The run executes the OrganizationCore unit/application suite, six PostgreSQL acceptance facts, and all three SQL Server LocalDB acceptance facts. The latter cover the forward fuzzy-search/schema path, normal migration rollback and reapply with row preservation, and destination-collision rejection with no partial table transfer. The PostgreSQL facts cover multilingual branch lookup, literal wildcard handling, stable bounded pagination, authorization-scoped count/page behavior, tenant-scoped fuzzy ranking and query-plan/index behavior.

## Verification evidence

Command, from `SCRIPE-Backend`:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --logger 'console;verbosity=minimal'
```

The PG test connection was derived from the configured development file without printing its value, host-resolved and restricted to loopback, then overridden to the exact approved scratch database. The SQL Server test used LocalDB, integrated authentication, and the exact approved scratch database. Actual output: `Passed! - Failed: 0, Passed: 286, Skipped: 1, Total: 287, Duration: 24 s`.

The immediately preceding Release build of this test project passed with **0 warnings and 0 errors** (Stage 207). Oracle was skipped by its test attribute because no `SCRIPE_ORGCORE_ORACLE_TEST` target was supplied; this is not Oracle verification.

## Limits and status

This is a module-level regression result, not the whole backend solution or all three-provider proof. It does not test the migration missing-source guard, Oracle, every module's tenant/FLS paths, or every search performance workload. No original DoD gate is promoted; strict DoD remains **2/37 (5%)**. No Party source or database was accessed.

