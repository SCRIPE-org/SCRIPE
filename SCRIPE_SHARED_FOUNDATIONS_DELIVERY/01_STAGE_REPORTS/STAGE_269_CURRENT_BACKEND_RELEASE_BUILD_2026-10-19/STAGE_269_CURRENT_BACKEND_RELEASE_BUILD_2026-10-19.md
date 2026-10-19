# Stage 269 — Current backend Release build

**Status:** Backend solution compiles successfully on the current source. This stage closes no original acceptance gate and does not certify enterprise readiness.

## Decision on migration reset

No module migration histories were deleted or regenerated. The verified defects so far have scoped forward corrections, and the current goal says to preserve working migration history. A wholesale reset would rewrite all module/provider histories without evidence that those histories are broken. The Venue outbox/inbox forward adoption migration remains the previously owner-approved, module-scoped approach; Stage 264 already records its PostgreSQL and SQL Server acceptance.

## Verification

**Working directory:** `D:\01_PROJECTS\SCRIPE`
**SDK:** .NET 10.0.400 (stable)
**Command:**

```powershell
dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build 'SCRIPE-Backend/SCRIPE-Backend.slnx' -c Release --no-restore -m:1 /nr:false -p:UseSharedCompilation=false
```

**Result:** exit 0; **45 warnings, 0 errors**; 25.59 seconds. Warnings include existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` and `.Xml` 10.0.12. The first invocation’s output session was not retained; after that build process exited, a second incremental invocation captured the complete successful result. No source or migration files changed for this stage.

The Venue PostgreSQL acceptance class was also run against the test guard’s exact loopback scratch target `SCRIPE_SHARED_SF_VENUE_TEST`, with the connection assembled from API development configuration in process memory and only the database name overridden:

```powershell
dotnet.exe exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test 'SCRIPE-Backend/tests/Venue.Application.Tests/Venue.Application.Tests.csproj' -c Release --no-build --no-restore --filter 'FullyQualifiedName~VenuePostgreSqlAcceptanceTests' -m:1 /nr:false -p:UseSharedCompilation=false --logger 'console;verbosity=minimal'
```

Result: exit 0; **14 passed, 0 failed, 0 skipped**, 4 seconds. This was a repeat of already recorded Stage 264 acceptance, so it is not counted as new gate evidence. It confirms the current test assembly still passes on the guarded Venue scratch; this run did not emit PostgreSQL version or assert a specific migration ID was newly applied.

## Migration status command limitation

A read-only `node SCRIPE-Dev-Tools/scripe.js db status -m Venue -e development --json` attempt returned exit 0 but reported a connection error for the configured `SCRIPE_SHARED` database and listed migration statuses as unapplied. The CLI did not honor the process-scoped connection override used for the scratch target. Treat this output as **invalid migration-state evidence**; no database changes were requested by that command, and the command was not retried. The test suite above was independently guarded to the disposable Venue scratch database.

## Current state

Stable full-backend compile is verified. Venue PostgreSQL tests pass, but that suite result already existed in Stage 264. Migration status from the CLI remains unknown. No Party-owned source was changed, no commit was created, and the historical strict DoD remains **2/37**. Oracle runtime certification, Party owner adoption, and other partial acceptance gates remain open.
