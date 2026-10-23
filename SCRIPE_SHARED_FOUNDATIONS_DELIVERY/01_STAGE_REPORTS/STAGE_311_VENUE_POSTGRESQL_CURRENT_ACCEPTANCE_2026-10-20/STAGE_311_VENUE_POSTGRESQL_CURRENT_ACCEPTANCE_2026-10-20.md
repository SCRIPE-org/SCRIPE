# Stage 311 — Current Venue PostgreSQL acceptance

**Date:** 2026-10-20  
**State:** Complete for this named module/provider suite; not enterprise-wide provider certification.

## Scope and result

The build-enabled `VenuePostgreSqlAcceptanceTests` class passed **14/14, 0 failed, 0 skipped**, exit code **0**, duration 3 seconds after compilation. It exercised current Venue persistence paths against PostgreSQL, including booking/idempotency and transaction behavior, explicit audit commit/rollback, cancellation rollback, and related outbox assertions.

## Execution

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
Runtime: stable .NET SDK `10.0.400`, target `net10.0`.  
Database: approved disposable loopback `SCRIPE_SHARED_SF_VENUE_TEST`. The test-only connection was derived from the API's `.env.development` `Database__ConnectionString` in process, checked to target local `SCRIPE_SHARED`, rewritten to the exact approved Venue scratch, and assigned to `SCRIPE_VENUE_POSTGRESQL_TEST`. Its value was not printed or saved. PostgreSQL engine version was not emitted.

Command:

```powershell
dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~VenuePostgreSqlAcceptanceTests" --logger "console;verbosity=minimal" -p:NuGetAudit=false
```

The build-enabled invocation compiled the test project and its relevant dependency graph, then ran the acceptance class. It emitted existing NuGet vulnerability-feed `NU1900` warnings; compilation and tests completed successfully. Test fixtures use synthetic IDs and their test cleanup paths; no database reset, direct business-data manipulation, or migration-source change occurred.

## Limits

This is E3 evidence for the named Venue PostgreSQL tests only. It does not certify every Venue API path, provider parity, SQL Server/Oracle, or the full backend solution. The solution-wide current build remains a separate open check. No Party-owned source was changed.

