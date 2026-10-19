# Stage 264 — Venue Outbox/Inbox forward migration

**Date:** 2026-10-19  
**Status:** PostgreSQL and SQL Server migration acceptance pass; Oracle runtime acceptance remains open.  
**Scope:** Close the confirmed Venue PostgreSQL migration gap while preserving queue data and historical migration IDs.

## Change

The SCRIPE generator created Venue migration sets for all providers:

```powershell
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
node SCRIPE-Dev-Tools/scripe.js db add-migration EnsureVenueOutboxInbox -m Venue --no-build
node SCRIPE-Dev-Tools/scripe.js db add-migration AdoptVenueOutboxInboxTables -m Venue --no-build
```

Both commands exited **0**. PostgreSQL and SQL Server model snapshots had no queue-table diff, so EF generated empty migration bodies. Oracle’s first generated migration includes the required Venue table schema transition. The next forward migration adds narrowly scoped guarded queue table/index adoption for each provider. These guards preserve existing initializer-created tables and rows. `Down` does not drop queue tables because outbox messages and inbox deduplication receipts are durable data. Oracle’s second migration contains only queue adoption; it does not repeat the preceding generated table schema transition.

`VenueProviderDbContexts` now set `IncludeOutboxInMigrations => true` for SQL Server, Oracle, and PostgreSQL. This makes Venue migration ownership explicit and prevents Core startup initialization from remaining the provisioner.

The SCRIPE CLI’s Oracle remove command reported success but left a just-generated migration source pair. The duplicate was verified as created in this stage; only those generated files were removed. Existing migration IDs and the prior schema transition were preserved. A global migration reset was not needed.

## Verification

| Check | Result | Evidence |
|---|---|---|
| Stable .NET 10 Release build | **PASS**, exit 0 | `dotnet.exe exec <SDK 10.0.400>/dotnet.dll build SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore -m:1 /nr:false -p:UseSharedCompilation=false -v:minimal`; 0 warnings, 0 errors. `TargetFramework` remains `net10.0`. |
| Targeted confirmation/replay test | **PASS**, 1/1, exit 0 | VSTest 18.10.0, .NET 10.0.13, 2 seconds; exact guarded loopback database `SCRIPE_SHARED_SF_VENUE_TEST`. |
| Full Venue PostgreSQL acceptance class | **PASS**, 14/14, 0 failed/skipped, exit 0 | Same target and latest compiled assembly; 3 seconds. Tests call `Database.MigrateAsync()` and cover booking concurrency, capacity, confirmation receipt/replay and other Venue persistence behavior. |
| Full Venue SQL Server acceptance class | **PASS**, 13/13, 0 failed/skipped, exit 0 | VSTest 18.10.0 / .NET 10.0.13 against LocalDB `SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST` with integrated authentication; 12 seconds. The class applied pending migrations through the Venue context and ran its migration/schema/concurrency acceptance. |
| SCRIPE CLI migration generation | **PASS**, exit 0 | Both commands above generated SQL Server, Oracle, and PostgreSQL files. |
| Oracle runtime | **NOT RUN** | No Oracle provider runtime certification is claimed. |

Post-change PostgreSQL acceptance command (the connection variable was set privately from `.env.development`, after verifying the original host was loopback and the original database was `SCRIPE_SHARED`; only the database name was changed to the fixture’s exact scratch target):

```powershell
dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~VenuePostgreSqlAcceptanceTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=minimal'
```

The command ran outside the sandbox because earlier sandboxed testhost connections timed out; outside the sandbox it discovered and completed all tests. No connection string, credential, or database contents were printed. PostgreSQL engine version was not emitted by this suite.

SQL Server acceptance command (the test connection was created in-process with LocalDB, integrated security, and only the fixture’s exact approved database name):

```powershell
dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName~VenueSqlServerAcceptanceTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=minimal'
```

This elevated run allowed LocalDB and the testhost process to access their Windows runtime resources. It did not reset the scratch database.

## Failed attempts and safety

- The first generator call failed on a Windows registry telemetry read. Retrying with `DOTNET_CLI_TELEMETRY_OPTOUT=1` and `--no-build` succeeded.
- A default SDK test attempt selected installed .NET 11 RC and exited before assertions. The repository target was not changed.
- Stable SDK 10 builds required `MSBuildEnableWorkloadResolver=false`, single-process MSBuild, and node reuse disabled; the final Release build passed with no warnings/errors.
- Sandboxed VSTest attempts failed to connect to local testhost at 90 seconds and then 180 seconds. The testhost was gone on follow-up. The later elevated, guarded run passed.
- A design-time `dotnet ef database update` attempt ignored the temporary connection override, tried the configured `SCRIPE_SHARED` loopback endpoint, and was denied before connecting. It exited 1 before migration history/schema access. No shared database operation occurred. The guarded application-level acceptance test then applied the forward migration through its Venue context on the scratch database and passed.
- No scratch database reset or direct SQL/CLI data manipulation was performed.

## Remaining work

- Oracle provider behavior needs runtime acceptance before cross-provider certification. Oracle schema-owner permissions and adopted-table compatibility remain unverified.
- The migration’s provider-specific DDL is intentionally limited to guarded table/index adoption because the official snapshots emitted no operations; this is the approved forward-adoption policy.
- Historical strict DoD remains **2/37**. This stage verifies the Venue migration/receipt path on PostgreSQL and SQL Server; it does not imply Oracle or enterprise-wide completion.
