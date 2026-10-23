# Stage 207 — OrganizationCore SQL Server migration guards

**Date:** 2026-10-16  
**Scope:** Add and run the schema-transfer migration collision integration fact with the existing LocalDB acceptance class.  
**Repository:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
**Target:** Exact guarded LocalDB scratch `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`.

## Result

The Release test-project build passed with **0 warnings and 0 errors** (10.23 seconds). The complete `OrganizationCoreSqlServerAcceptanceTests` class passed **3/3**, 0 failed, 0 skipped, exit code 0, duration 3 seconds.

The class now verifies:

1. SQL Server migrations and fuzzy branch search, including normalized candidate indexing.
2. Schema-transfer rollback and reapply, with a synthetic `LegalEntity` row preserved across schema moves.
3. A pre-existing destination-table collision throws SQL error 51000 and leaves earlier table transfers rolled back; `finally` removes only the synthetic collision table and restores the current migration.

## Verification evidence

Changed test file: `tests/OrganizationCore.Application.Tests/Persistence/OrganizationCoreSqlServerAcceptanceTests.cs`. The new fact is `Sql_server_schema_transfer_collision_aborts_without_partial_moves`; the rollback/reapply fact was added in Stage 206.

Build, from `SCRIPE-Backend`:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false
```

Test, from `SCRIPE-Backend`:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'
```

The process-local connection used LocalDB, integrated authentication, and only the exact approved scratch database. Output: `Passed! - Failed: 0, Passed: 3, Skipped: 0, Total: 3, Duration: 3 s`.

## Limits and status

The tests exercise the forward path, normal `Down`/`Up` data preservation, and destination collision branch. The missing-source guard and interruption recovery are not separately exercised. This is not Oracle evidence and does not close the overall DB-SS or DB-OR gate. Strict DoD remains **2/37 (5%)**. No Party source or database was touched.

