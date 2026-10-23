# Stage 206 — OrganizationCore SQL Server schema migration rollback

**Date:** 2026-10-16  
**Scope:** Add and execute one LocalDB migration integration fact; production migration unchanged.  
**Repository:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
**Target:** Exact guarded LocalDB scratch `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST`.

## Result

The test project Release build passed with **0 warnings and 0 errors** (12.38 seconds). The focused SQL Server LocalDB integration fact passed **1/1**, 0 failed, 0 skipped, exit code 0, duration 5 seconds.

The test seeds one synthetic `LegalEntity`, confirms the schema-transfer migration is present, migrates down to the immediately preceding migration, verifies `LegalEntities` exists in `dbo` and not `organizationcore`, and reads the original row from `dbo`. It then migrates forward, verifies the table is back in `organizationcore` and absent from `dbo`, and reads the same row through the module EF mapping. The `finally` block reapplies the current migrations and removes only the generated row.

## Verification evidence

Changed test file: `tests/OrganizationCore.Application.Tests/Persistence/OrganizationCoreSqlServerAcceptanceTests.cs`. The focused fact is `Sql_server_schema_transfer_rollback_and_reapply_preserve_existing_data`.

Build, from `SCRIPE-Backend`:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --verbosity minimal -m:1 -nr:false -p:UseSharedCompilation=false
```

Test, from `SCRIPE-Backend`:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~OrganizationCoreSqlServerAcceptanceTests.Sql_server_schema_transfer_rollback_and_reapply_preserve_existing_data' --logger 'console;verbosity=minimal'
```

The process-local `SCRIPE_ORGCORE_SQLSERVER_TEST` value used LocalDB, integrated authentication, and the exact approved database name. It was not written to the report. Actual test output: `Passed! - Failed: 0, Passed: 1, Skipped: 0, Total: 1, Duration: 5 s`.

## Limits and status

This verifies the SQL Server migration's normal `Down`/`Up` path and one row's data preservation. It does not test either migration precondition's collision/missing-source error branch or rollback interruption, and it does not establish Oracle behavior or the complete provider matrix. The broader DB-SS/DB-OR gates remain PARTIAL; strict DoD remains **2/37 (5%)**. No Party source or database was touched.

