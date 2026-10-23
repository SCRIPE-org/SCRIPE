# Stage 133 — Venue mutation replay authorization

**Date:** 2026-10-16  
**Status:** Implemented; focused tests and full Venue non-provider suite pass.  
**DoD:** 2/37 (5%), unchanged. No owner gate is promoted.

## Verified defects and correction

A targeted review of remaining Venue booking mutation handlers found that `CreateHoldCommandHandler` and the T09/T10/T12 lifecycle handler returned a durable receipt before resolving the reservation and checking current operational scope. `CancelReservationCommandHandler` checked its permission but did not check the reservation's current operational scope before applying or replaying the operation.

The handlers now resolve the reservation in the active tenant, resolve its Venue resource, and enforce `VenueOperationalScopeGuard` before returning a receipt. A success receipt whose reservation ID differs from the request returns `OperationConflict`. Cancellation now applies that same scope guard before both replay and mutation. Existing permission checks remain in front of the work, and authorized replay still avoids repeating mutation, quota, and capacity effects.

Changes:

- `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/CreateHoldCommandHandler.cs`
- `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/ReservationLifecycleActionCommandHandlers.cs`
- `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/ReservationChangeOperationCommandHandlers.cs` (T13 cancellation only)
- `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/CreateHoldCommandHandlerTests.cs`
- `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/ReservationLifecycleActionCommandHandlerTests.cs`
- `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/CancelReservationReplayAuthorizationTests.cs`

No new abstraction, table, migration, dependency, or cross-module persistence access was introduced. Party source and tests were not modified.

## Verification

| Command / working directory | Result | Evidence |
|---|---|---|
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~CreateHoldCommandHandlerTests|FullyQualifiedName~ReservationLifecycleActionCommandHandlerTests|FullyQualifiedName~ConfirmReservationCommandHandlerTests|FullyQualifiedName~CancelReservationReplayAuthorizationTests' --logger 'console;verbosity=minimal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 86 passed, 0 failed, 0 skipped. | E2 |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName!~VenuePostgreSqlAcceptanceTests&FullyQualifiedName!~VenueSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend` | Exit 0; 529 passed, 0 failed, 0 skipped. Provider acceptance classes were excluded. | E2 |

The focused compilation retained pre-existing `System.Security.Cryptography.Pkcs` 9.0.11 NU1902/NU1903 advisories. No database migration, seed, or provider test ran in this stage.

## Remaining limits

The reservation move/price-change handler still reads its replay receipt before checking source and target operational scope; that is the next narrow Venue review item. Current tests use repository/scope doubles and do not verify these paths against PostgreSQL, SQL Server, or Oracle. Historical receipts without stored input fingerprints can confirm target ownership but cannot prove original payload equality. Venue provider acceptance and broader idempotency guarantees remain partial.
