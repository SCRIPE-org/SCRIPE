# Stage 277 — Venue PostgreSQL row-version and acceptance closure

**Date:** 2026-10-20  
**Scope:** Repair the verified Venue PostgreSQL persistence failures and close the Venue PostgreSQL acceptance run.  
**Database:** `SCRIPE_SHARED_SF_VENUE_TEST`, local disposable PostgreSQL scratch target. Connection values were derived in memory from the local development configuration and were not written to this report.

## Findings and changes

The clean EF-generated Venue baseline applied successfully, but the first acceptance run failed 8 of 14 cases. PostgreSQL reported `23502` for `row_version` on `reservations` and `resource_capacity_buckets`. `VenueDbContext` already generated application-managed row versions on non-SQL Server providers, but only for entities implementing `IHasRowVersion`; other mapped entities used `[Timestamp]`/`.IsRowVersion()` metadata and were treated as database-generated. The context now marks every mapped `byte[] RowVersion` as a concurrency token with `ValueGenerated.Never` on PostgreSQL and Oracle, and assigns a fresh value to every added or modified tracked entity. SQL Server's native database-managed rowversion path is unchanged.

Two test-harness problems were corrected without weakening expectations:

* The draft-creation acceptance fixture created a Draft resource although the production handler requires `PublicationStatus.Published`; it now seeds a Published resource.
* The T06 concurrency barrier matched SQL Server's `BookingHolds` spelling but not PostgreSQL's `booking_holds`; it now recognizes both so the two calls are synchronized at the intended compare-and-swap statement.

The PostgreSQL migration baseline was generated and applied only through the SCRIPE CLI. Static inspection of the generated migration found ORM operations, no raw SQL, and tables in the `venue` schema, including `outbox_messages` and `inbox_messages`.

## Verification

| Check | Command / target | Result |
|---|---|---|
| Venue PostgreSQL acceptance | `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore -p:NuGetAudit=false --filter 'FullyQualifiedName~VenuePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'` against the authorized scratch DB | **PASS**, exit 0; 14 passed, 0 failed, 0 skipped |
| Full Venue Application suite | `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore -p:NuGetAudit=false --logger 'console;verbosity=minimal'` with PG acceptance variable pointed to the same scratch DB | **PASS**, exit 0; 592 passed, 0 failed, 13 skipped, 605 total |
| Backend solution Release build | `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -p:NuGetAudit=false -m:1 -v:q` | **PASS**, exit 0; 0 errors, 107 warnings |
| Migration model drift | `node SCRIPE-Dev-Tools/scripe.js db diff --module Venue --provider PostgreSql --env development` | **PASS**, exit 0; zero pending model changes |
| Migration status | `node SCRIPE-Dev-Tools/scripe.js db status --module Venue --env development` | **PASS**, exit 0; PostgreSQL `InitialVenue` 1/1 applied, 0 pending |

The full build emitted repeated `NU1900` warnings because `api.nuget.org` vulnerability metadata requests timed out, plus existing obsolete API/migration warnings. Those warnings did not fail the build. The installed project test assembly targets `net10.0`.

## Limits

This verifies Venue behavior against PostgreSQL only. SQL Server and Oracle runtime acceptance were not run. The SCRIPE backend submodule's Git metadata was inaccessible to the current process (`D:/01_PROJECTS/SCRIPE/.git/modules/SCRIPE-Backend`, permission denied), so a trustworthy repository diff/status could not be captured in this execution. No Party-owned business logic was changed. This milestone does not close the historical 37-gate DoD or certify the full Shared Foundations objective.

## Next

Continue with the next finite release-critical gap from the existing ledger: verify Finance/CatalogPricing PostgreSQL persistence against current source only where current-state evidence is missing, then close remaining audit/outbox/security and Search acceptance gaps. Keep SQL Server/Oracle, frontend and Party owner adoption separately labeled until verified.
