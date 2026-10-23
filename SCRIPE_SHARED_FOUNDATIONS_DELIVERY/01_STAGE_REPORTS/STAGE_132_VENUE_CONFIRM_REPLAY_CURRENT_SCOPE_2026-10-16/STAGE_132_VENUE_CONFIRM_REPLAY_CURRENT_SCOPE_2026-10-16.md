# Stage 132 — Venue confirmation replay safety

**Date:** 2026-10-16  
**Status:** Implemented; focused and full non-provider tests pass. PostgreSQL acceptance could not start because VSTest failed to connect to its testhost before discovery.  
**DoD:** 2/37 (5%), unchanged. No owner gate is promoted.

## Verified defects and correction

`ConfirmReservationCommandHandler` previously returned a stored confirmation receipt before resolving the reservation/resource and checking current Venue operational scope. A user retaining the coarse `reservations.confirm` permission but losing the site/facility grant could receive a cached confirmation response. The old unit test only proved that replay did not convert the hold or charge quota again.

The handler now resolves the requested reservation, verifies its tenant explicitly, and runs the existing `VenueOperationalScopeGuard` before reading the receipt. It does not rerun mutable booking rules for an authorized replay. Successful receipts now include a version-1 SHA-256 fingerprint over canonical reservation and price-quote IDs. Reusing the key with a different reservation or price quote returns `OperationConflict`. When confirmation loses the hold compare-and-swap, it rolls back, checks for the winning receipt, and replays it only when its fingerprint matches; an expiry loss with no winning receipt remains a conflict. Receipts written before this change remain readable; because they did not store the quote input, legacy replay can validate only the reservation ID.

Changes:

- `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/ConfirmReservationCommandHandler.cs`
- `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/ConfirmReservationCommandHandlerTests.cs`

The existing Venue idempotency record payload is used; no new table, migration, dependency, abstraction, middleware, or Party source change was made. The confirmation transaction and post-commit quota behavior are unchanged.

## Verification

| Command / working directory | Result | Evidence level |
|---|---|---|
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~ConfirmReservationCommandHandlerTests' --logger 'console;verbosity=minimal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 30 passed, 0 failed, 0 skipped. Covers current-scope denial, foreign-tenant rejection, different-reservation conflict, same-reservation/different-quote conflict, same-key compare-and-swap loser replay, and no duplicate quota/lifecycle effect. | E2 |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName!~VenuePostgreSqlAcceptanceTests&FullyQualifiedName!~VenueSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 524 passed, 0 failed, 0 skipped. Provider acceptance classes were explicitly excluded. | E2 |
| Guarded `VenuePostgreSqlAcceptanceTests` run from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; connection was derived in process from API `.env.development`, loopback and configured `SCRIPE_SHARED` were validated without printing values, and only the DB name was changed to `SCRIPE_SHARED_SF_VENUE_TEST`. | Exit 1; VSTest failed to connect to testhost after 90 seconds, then aborted before discovery/assertions. No PostgreSQL result is claimed. No unchanged retry was made. | No test evidence |
| Initial focused test build | Exit 1 because the test source lacked `using Venue.Application.Authorization`; import was added. The succeeding focused run above compiled and passed. | E2 failure then corrected |

Existing `System.Security.Cryptography.Pkcs` 9.0.11 NU1902/NU1903 advisories appeared during compilation. No credentials, connection values, or database contents were emitted. No migration or seed operation ran in this stage.

## Architecture and scope

The correction stays in Venue Application, where confirmation policy, receipt composition, and the Venue operational scope guard already live. Venue repositories continue to own reservation/resource reads; no cross-module persistence access was introduced. Authorization failure follows existing not-found behavior to avoid revealing whether an out-of-scope reservation exists. The fingerprint is versioned and local to Venue's existing receipt payload; the shared Core key contract is unchanged. Party source, tests, and databases were not touched by this stage.

## Remaining limits

The new tests use repository and scope test doubles; the compare-and-swap race test controls the losing outcome rather than racing database contexts. They do not prove provider-backed confirm replay, old-receipt same-reservation quote equality, multi-host races, SQL Server/Oracle behavior, or full Venue idempotency completeness. The PostgreSQL run did not reach discovery, so this stage adds no provider evidence. Prior Stage 131 OrganizationCore, Stage 130 Finance, and earlier Venue provider evidence remains limited to its recorded scenarios.

## Next actions

1. Continue with an independent open acceptance gap; do not repeat the unchanged VSTest launch.
2. Rerun Venue PostgreSQL acceptance only after the testhost launch condition changes, using only `SCRIPE_SHARED_SF_VENUE_TEST`.
3. Keep `VEN-01`, `IDEM-01`, PostgreSQL provider status, and overall DoD partial until broader acceptance evidence exists.


