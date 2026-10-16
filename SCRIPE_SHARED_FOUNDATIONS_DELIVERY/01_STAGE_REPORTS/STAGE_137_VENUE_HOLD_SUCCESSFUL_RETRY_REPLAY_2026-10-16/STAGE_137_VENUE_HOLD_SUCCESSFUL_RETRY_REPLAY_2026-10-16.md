# Stage 137 — Venue successful hold retry replay

**Date:** 2026-10-16  
**Status:** Implemented and verified by focused and full non-provider tests  
**Acceptance impact:** `VEN-01` remains PARTIAL; strict DoD remains **2/37 (5%)**.

## Defect and correction

`CreateHoldCommandHandler` checked whether the reservation could transition to `Held` before it read the idempotency receipt. After a successful first request, the reservation is already `Held`; a retry with the same key therefore returned `OperationConflict` instead of the original successful result. The pre-existing replay test used a still-`Requested` test reservation and missed this production state.

Moved the lifecycle eligibility check after the receipt lookup. Tenant ownership and current Venue operational scope are still resolved before receipt access. Requests without a prior successful receipt continue through the lifecycle guard and the existing database compare-and-swap transition. Updated the replay test to use a reservation already in `Held` state.

## Changed files

- Backend: `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/CreateHoldCommandHandler.cs`
- Backend test: `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/CreateHoldCommandHandlerTests.cs`
- Progress/acceptance docs: this report, `00_PROGRESS_DASHBOARD.md`, and the `VEN-01` ledger evidence.

No new abstraction, schema, migration, provider-specific SQL, Party change, or persistence ownership change was introduced.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

| Command | Result |
|---|---|
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~CreateHoldCommandHandlerTests.Handle_ShouldReturnCachedResult_WithoutReevaluatingOrReReserving_WhenIdempotencyKeyAlreadyUsed' --logger 'console;verbosity=minimal'` before handler change | **Exit 1**, 1 failed. The reservation was already `Held`, and the retry incorrectly returned failure. This reproduces the defect. |
| Same focused command after handler change | **Exit 0**, 1 passed, 0 failed, 0 skipped. |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName!~VenuePostgreSqlAcceptanceTests&FullyQualifiedName!~VenueSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` after the change | **Exit 0**, 531 passed, 0 failed, 0 skipped. Both provider acceptance classes were explicitly excluded. |
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -m:1` after the change | **Exit 0**, 0 errors, 18 warnings, elapsed 54.46 seconds. PartyKernel and all other solution projects compiled as dependencies; this does not assert runtime compatibility. |

The focused compile emitted existing `System.Security.Cryptography.Pkcs` 9.0.11 NU1902/NU1903 advisories. The solution build also retained those package advisories and related project warning instances. These are E2 application/build results only. No PostgreSQL, SQL Server, Oracle, migration, database, or endpoint/E2E assertion ran in this stage.

## Remaining limits

The added regression verifies service orchestration with test doubles, not persisted receipt behavior or concurrent database contexts. Existing Venue provider acceptance history does not prove this new retry behavior. PostgreSQL, SQL Server, and Oracle acceptance for this correction remain unverified; `VEN-01` and provider gates remain partial.
