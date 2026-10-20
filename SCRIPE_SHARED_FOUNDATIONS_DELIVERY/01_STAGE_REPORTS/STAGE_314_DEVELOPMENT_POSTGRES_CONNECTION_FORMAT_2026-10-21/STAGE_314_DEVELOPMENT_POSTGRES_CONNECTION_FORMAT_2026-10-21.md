# Stage 314 — Development PostgreSQL connection-string format

**State:** COMPLETE for local development connection-string syntax and Finance PostgreSQL revalidation.

**Actual stage scope:** Repair the local API `.env.development` connection-string syntax after direct Npgsql parsing failed. Preserve all five field values and all other file contents. Re-run the guarded Finance PostgreSQL class using the repaired setting, redirecting only the database name in process.

**Configuration evidence:** The API launch profiles set `ASPNETCORE_ENVIRONMENT=Development`, and `HostConfiguration` loads `.env.development` after JSON settings; prefixed environment variables and User Secrets are applied later. In this command environment, the `SCRIPE_` database override and API User Secrets file were absent. The connection setting contained exactly the standard `Host`, `Port`, `Database`, `Username`, and `Password` fields. The unmodified combined value failed Npgsql parsing although field-wise values were accepted. The connection was reconstructed with `NpgsqlConnectionStringBuilder`, preserving those parsed values, and written back only to the existing `Database__ConnectionString` line. The source was revalidated as loopback / `SCRIPE_SHARED` without connecting to it. A post-write reverse substitution verified all other `.env.development` content remained byte-for-byte the same. No credential values were emitted or written to reports.

**File changed:** `SCRIPE-Backend/src/Host/API/.env.development` — connection-string formatting only; no application source, tests, migrations, lockfiles, or Party files changed.

**Before → after:** API development connection value rejected Npgsql parsing → canonical Npgsql-generated connection value parses, retaining the same field values and original source target.

**Post-change PostgreSQL verification:** The current `FinancePostgreSqlAcceptanceTests` class passed **18/18, 0 failed/skipped**, exit 0, duration 6 seconds, stable .NET SDK 10.0.400. The script parsed the repaired `.env.development` value directly, verified loopback / `SCRIPE_SHARED`, changed only the database name in memory to the class's exact guarded disposable `SCRIPE_SHARED_SF_API_TEST`, and passed the resulting connection through the test class's own guard. The source database was not contacted. No reset occurred. PostgreSQL version was not emitted by this run.

Command:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Finance.Application.Tests/Finance.Application.Tests.csproj --configuration Release --no-build --no-restore -m:1 --filter 'FullyQualifiedName~FinancePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

The command ran with local testhost IPC. It is E3 evidence for this Finance acceptance class only; it does not certify all Finance paths or SQL Server/Oracle. Stage 312's **46 passed / 25 provider skips** full-project run remains separate unit/project evidence.

**Known limits:** This establishes the configuration file and launch-profile path in the inspected shell, not the environment block of a separately running API process. If another host-level override is added later, it may supersede this value. The API host graph build is recorded in Stage 309; no API server was started.

**Party / architecture:** No Party-owned code, test, migration, database, or UI changed. No provider business logic or persistence ownership changed.
