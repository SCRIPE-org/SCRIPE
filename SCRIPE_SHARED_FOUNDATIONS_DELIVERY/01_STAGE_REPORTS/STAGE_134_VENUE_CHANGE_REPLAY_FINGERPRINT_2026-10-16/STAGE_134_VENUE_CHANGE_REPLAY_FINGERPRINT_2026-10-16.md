# Stage 134 — Venue move/change replay authorization and payload identity

**Date:** 2026-10-16  
**Status:** Implemented; focused and full Venue non-provider tests pass.  
**DoD:** 2/37 (5%), unchanged. No owner gate is promoted.

## Verified defect and correction

`ConfirmedReservationChangeCommandHandlerBase` returned a durable T14/T15 receipt before resolving the reservation, source resource, requested target resource, or their current operational scope. It also stored only the result, so a key reused for a different target interval or quote could replay the previous success.

The handler now resolves the tenant-owned reservation and checks live scope for the current resource and requested target before reading a receipt. Successful T14/T15 receipts use a version-1 fingerprint over reservation ID, target resource ID, UTC interval, and optional quote ID. A changed payload returns `OperationConflict`. Compare-and-swap losers use the same validation when reading the committed winner's receipt. Existing result-only receipts remain readable; their current allocation is checked against the requested target and interval, while their original quote cannot be reconstructed.

Changed files:

- `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/ReservationChangeOperationCommandHandlers.cs`
- `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/BookingSlotPolicyLifecycleTests.cs`

No new database schema, migration, dependency, abstraction, or cross-module persistence access was added. Party source and tests were not modified.

## Verification

| Command / working directory | Result | Evidence |
|---|---|---|
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~BookingSlotPolicyLifecycleTests' --logger 'console;verbosity=minimal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 9 passed, 0 failed, 0 skipped, including scope-revoked replay and same-key/different-interval conflict. | E2 |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName!~VenuePostgreSqlAcceptanceTests&FullyQualifiedName!~VenueSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 531 passed, 0 failed, 0 skipped. Provider acceptance classes were excluded. | E2 |

The focused compilation retained existing `System.Security.Cryptography.Pkcs` 9.0.11 NU1902/NU1903 advisories. A guarded retry of `VenuePostgreSqlAcceptanceTests` derived the connection in process from API `.env.development`, validated a loopback endpoint and configured `SCRIPE_SHARED` without printing values, then changed only the database to `SCRIPE_SHARED_SF_VENUE_TEST`. It exited 1 after VSTest failed to connect to testhost at 90 seconds; no test discovery/assertion or migration result was produced. The testhost process exited afterward. No further identical retry is planned until the runner condition changes.

## Remaining limits

The focused replay tests use repositories and scope test doubles; they do not exercise persisted T14/T15 receipt JSON or provider concurrency. The Stage 132 and Stage 134 guarded PostgreSQL acceptance attempts both failed before discovery because VSTest could not connect to testhost after 90 seconds, so this stage adds no provider evidence. Legacy receipts cannot verify the original quote ID. Oracle, current SQL Server behavior, production-scale concurrency, and full Venue idempotency remain open.

