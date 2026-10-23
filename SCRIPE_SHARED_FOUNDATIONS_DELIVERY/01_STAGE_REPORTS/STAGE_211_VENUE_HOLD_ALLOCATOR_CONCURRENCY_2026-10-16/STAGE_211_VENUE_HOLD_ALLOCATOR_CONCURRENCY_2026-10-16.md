# STAGE 211 — Venue concurrent first-use hold allocation

**State:** PARTIAL — the real Venue command-handler path passes on PostgreSQL; SQL Server and Oracle runtime parity remain unverified.

## Verified behavior

Added `Concurrent_first_use_holds_commit_one_booking_and_one_capacity_allocation` to `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs`. It executes the actual `CreateHoldCommandHandler`, Venue repositories, `CapacityBucketAllocator`, `VenueUnitOfWork`, PostgreSQL DbContexts, and migrations from two independent contexts. The test uses distinct reservation IDs and idempotency keys but the same capacity-one resource and interval. A `SaveChangesInterceptor` synchronizes both requests at persistence so they race on initially absent capacity buckets.

The persisted assertions verify one successful hold and one `OperationConflict`; exactly one active hold, one Held reservation, one T04 transition, two half-hour `HoldCreated` ledger rows, and two capacity buckets each consumed once at version 1; and two durable per-operation idempotency outcomes. Quota reservation is called twice and its compensation is called once. Availability, quota, feature, current-user, encryption, localization, and operational-scope dependencies are boundary substitutes; the handler and persistence/allocator path are real. Generated rows are removed in the test's `finally` cleanup from the approved Venue scratch database.

This extends Stage 210's repository-level first-use race test. The production repository correction remains in `ResourceCapacityBucketRepository.GetOrCreateAsync`: it recovers only when a failed new bucket insert is followed by visibility of the exact persisted natural-key winner and transaction savepoints are supported. This stage changes no production code.

## Implementation and evidence files

- `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs` — adds the real consumer concurrency test; imports `Core.Domain.Primitives` and `Venue.Domain.ConflictEngine`; exposes the barrier's completed state as `BothArrived` so the assertion verifies both contenders reached the synchronization point without assuming a fixed number of later saves.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/00_PROGRESS_DASHBOARD.md` — current stage and counts updated.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md` — adds this stage's bounded result.

## Execution results

| Check | Command / conditions | Result |
|---|---|---|
| Focused real-handler PostgreSQL acceptance | `dotnet test <absolute Venue.Application.Tests.csproj> -c Release --no-restore -m:1 --filter 'FullyQualifiedName~Concurrent_first_use_holds_commit_one_booking_and_one_capacity_allocation' --logger 'console;verbosity=minimal'`; stable SDK 10.0.400; approved loopback scratch DB `SCRIPE_SHARED_SF_VENUE_TEST`; search path `venue,public` | **Exit 0; 1 passed, 0 failed, 0 skipped.** |
| Venue PostgreSQL acceptance class | Same project/options, filter `FullyQualifiedName~VenuePostgreSqlAcceptanceTests` | **Exit 0; 14 passed, 0 failed, 0 skipped.** |
| Full Venue test project | Same project/options, `--no-build` and no filter | **Exit 0; 550 passed, 0 failed, 11 skipped (561 total).** Eleven SQL Server acceptance facts were skipped because their guarded SQL Server connection was not configured. |

The launcher read the development connection value only in process, required a loopback host and exact configured source database `SCRIPE_SHARED`, then redirected to `SCRIPE_SHARED_SF_VENUE_TEST` and set `Search Path=venue,public`. Credentials and connection values were not printed or persisted. PostgreSQL server version was not emitted in this run. No Docker, Redis, production/shared database, Party database, package restore, migration source edit, or dependency installation was used. The successful test command ran with SDK 10.0.400 from a temporary SDK-pin directory; the pin was removed after execution.

One earlier focused launch selected .NET SDK 11.0.100-rc.2 because the temporary SDK pin was not in the command's working-directory ancestry. That compile surfaced three defects in the new test (two missing imports and an assertion that assumed exactly two total saves). The test was corrected, rerun under SDK 10.0.400, and then passed against PostgreSQL. That failed launch did not reach database assertions. The unrelated existing EF1002 raw-SQL analyzer warnings appeared during the successful build and are outside this test-only stage.

## Architecture, ownership, and limits

Venue remains the owner of capacity buckets, booking lifecycle, and allocation behavior. The test invokes the Venue application handler and Venue infrastructure persistence; it creates no cross-module DbContext/repository dependency and changes no Party source or migration. This proves the tested PostgreSQL race path, not all hold paths, all feature/quota policies, external effects, cross-process crash recovery, or general provider parity. SQL Server was not enabled in this run; Oracle was not run. The current Venue full suite's 11 guarded SQL Server facts were skipped, so they count as skipped, not passing.

**Acceptance impact:** Adds PostgreSQL evidence to the Venue capacity race and booking transaction rows. No strict acceptance gate is promoted: strict DoD remains **2/37 (5%)**. The worktree-wide provenance limitation previously recorded in the dashboard remains unresolved; this stage makes no claim about other concurrent worktree changes.

**Next highest-value actions:** verify the same handler race against an approved isolated SQL Server target; continue the remaining PostgreSQL-backed critical acceptance gaps; keep Oracle and end-to-end provider claims partial until those environments execute the owning tests. Docker and Redis remain deferred under the owner's instruction.
