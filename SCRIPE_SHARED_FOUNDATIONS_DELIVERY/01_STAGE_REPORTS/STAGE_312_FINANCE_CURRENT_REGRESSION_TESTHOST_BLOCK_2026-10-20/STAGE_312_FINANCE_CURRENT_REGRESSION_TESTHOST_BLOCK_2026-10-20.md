# Stage 312 — Current Finance regression attempt

**State:** PARTIAL — current Finance project tests pass; provider acceptance remains unverified in this stage.

**Scope:** Compile and execute the current `Finance.Application.Tests` Release project without provider opt-ins. No source, test, database, or Git changes were made.

**Initial command (sandboxed testhost failure):**

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Finance.Application.Tests/Finance.Application.Tests.csproj --configuration Release --no-restore -m:1 --logger 'console;verbosity=minimal' -p:NuGetAudit=false
```

**Working directory:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
**Initial result:** Exit 1. Finance and referenced Core/Entitlements assemblies and the Finance test assembly compiled, but `vstest.console` failed to connect to testhost after 90 seconds and aborted before discovery. No tests or database integration ran. The reported testhost process was absent on follow-up inspection. `NU1900` vulnerability-feed timeout warning appeared; advisory status remains unverified.

**Changed-condition retry (local testhost IPC, already-built assembly):**

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Finance.Application.Tests/Finance.Application.Tests.csproj --configuration Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'
```

**Retry result:** Exit 0; **46 passed, 0 failed, 25 skipped, 71 total**, 785 ms. Stable .NET SDK 10.0.400, target `net10.0`. The retry was run with local process IPC access. Skips include all PostgreSQL and SQL Server acceptance facts because the corresponding provider opt-ins were explicitly cleared. This verifies current project/unit behavior only; it is not provider runtime evidence.

**Database safety:** No database connection was attempted. PostgreSQL and SQL Server process-only opt-ins were absent. The current `.env.development` `Database__ConnectionString` value was passed in memory to the Finance output's Npgsql connection-string builder; parsing raised `ArgumentException`, so no host/database was accepted as a safe source. In this shell process, the `SCRIPE_` database override was absent; the API User Secrets file was absent. Base/local appsettings database values exist but were not used as a fallback or connected. No connection value or exception message was logged.

**Disposition:** `Finance.Application.Tests` current unit/project test status is **VERIFIED** for this run; PostgreSQL/SQL Server integration remains **NOT_VERIFIED** here. The sandboxed invocation's testhost failure was resolved by changing to local process IPC access. Do not claim those skipped tests as passes. Resume PostgreSQL acceptance only after establishing a valid effective Npgsql connection source and deriving the disposable target without fallback guessing.

**Party / architecture:** No Party-owned files, migration, source code, or database were touched. No Git operations were performed.
