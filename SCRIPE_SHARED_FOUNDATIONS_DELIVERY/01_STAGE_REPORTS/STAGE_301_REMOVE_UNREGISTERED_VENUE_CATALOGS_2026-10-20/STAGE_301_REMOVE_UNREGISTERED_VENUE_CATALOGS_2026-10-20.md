# Stage 301 — Remove obsolete Venue wiring and consolidate unit of work

**Date:** 2026-10-20  
**Scope:** Remove proven-dead catalog implementations and move active Venue consumers from deprecated unit-of-work aliases to the canonical module contract.

## Result

Removed `ResourceSchedulingBookingEntityTypeCatalog` and `FacilityOperationsEntityTypeCatalog`. Stage 275 had already stopped registering these catalogs in `AddVenueApplication`; repository source search found no remaining production references. Their only remaining references were tests that instantiated the obsolete catalog classes directly, so those tests validated non-production definitions and duplicate behavior.

Moved catalog coverage to the active `VenueEntityTypeCatalog`: a regression test verifies all nine legacy keys remain registered with `Venue` ownership, non-empty permission resources, and expected frontend-screen flags. Existing aliases and existence checkers remain in place.

The source review showed the deprecated `IResourceSchedulingBookingUnitOfWork` and `IFacilityOperationsUnitOfWork` aliases were still used throughout active Venue handlers, background jobs, and tests. Instead of deleting their behavior, all 53 in-repository consumer files now use the existing `IVenueUnitOfWork`. `ClearTrackingAfterFailedSave`, required by booking receipt recovery after a failed save, now belongs to that canonical contract and remains implemented by `VenueUnitOfWork`. Removed the deprecated aliases and registrations after verifying no remaining C# references across the SCRIPE monorepo. Removed stale `[Obsolete]` markers from active handlers, the registered booking hold expiry job, `VenueUnitOfWork`, and `AddVenueModule`, which is still the API host's registration entry point. No booking, persistence, or authorization behavior was intentionally changed.

## Changed files

- Deleted `SCRIPE-Backend/src/Modules/Venue/Venue.Application/ResourceSchedulingBookingEntityTypeCatalog.cs`.
- Deleted `SCRIPE-Backend/src/Modules/Venue/Venue.Application/FacilityOperationsEntityTypeCatalog.cs`.
- Deleted their two test files, which directly tested only the unregistered classes.
- Extended `SCRIPE-Backend/tests/Venue.Application.Tests/VenueEntityTypeCatalogTests.cs` with active-registry coverage for every legacy alias.
- Updated 53 in-repository call sites to depend on `IVenueUnitOfWork` and moved the failed-save tracking cleanup member to that canonical interface.
- Deleted the obsolete unit-of-work alias interfaces and removed their DI registrations and stale obsolete markers from active entry points.

## Verification

| Command | Result |
|---|---|
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~VenueEntityTypeCatalogTests --logger "console;verbosity=minimal"` from `SCRIPE-Backend` | **PASS**, output: 4 passed, 0 failed, 0 skipped. Test assembly targets `net10.0`; installed SDK was `11.0.100-rc.2.26504.105` and emitted preview SDK plus existing NU1900/CS0612/EF1002 warnings. |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --logger "console;verbosity=minimal"` | **PASS**, 571 passed, 27 skipped, 0 failed. Provider-gated tests were skipped. |
| `dotnet test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-restore --filter FullyQualifiedName~BookingHoldExpiryJobTests --logger "console;verbosity=minimal"` | **PASS**, 12 passed, 0 skipped, 0 failed. |
| `dotnet test tests/API.UnitTests/API.UnitTests.csproj -c Release --no-restore --filter FullyQualifiedName~BackgroundJobLifecycleExecutionTests --logger "console;verbosity=minimal"` | **PASS**, 3 passed, 0 skipped, 0 failed. |
| `dotnet test tests/AuthorizationGates.Tests/AuthorizationGates.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~BookingAuthorizationRefusalTests --logger "console;verbosity=minimal"` | **PASS**, 13 passed, 0 skipped, 0 failed. |
| `rg -n 'ResourceSchedulingBookingEntityTypeCatalog|FacilityOperationsEntityTypeCatalog' src tests --glob '*.cs'` from `SCRIPE-Backend` | No matches (exit 1, expected). |
| `rg -n 'IResourceSchedulingBookingUnitOfWork|IFacilityOperationsUnitOfWork' D:\01_PROJECTS\SCRIPE --glob '*.cs'` | No matches (ripgrep exit 1, expected for no results). |

The successful test commands built the affected Venue and API dependency graphs, including PartyKernel as an unchanged project dependency. Existing .NET 11 preview-SDK selection, NU1900 vulnerability-feed timeouts, and unrelated EF1002/migration naming diagnostics remain. These tests do not add PostgreSQL runtime evidence. No database, migration, Party-owned source, or active Party business behavior was changed. Git diff inspection could not be completed because Git metadata access to the nested backend repository returned `Permission denied`; the one successful initial read-only status showed pre-existing Core/OrganizationCore changes, which were left untouched. The removed public C# compatibility interface names can affect an external assembly that directly referenced these module abstractions; no such in-repository consumer exists, and HTTP/API payloads are unchanged.

## Acceptance effect

This removes dead duplicate registration implementations and stale Venue deprecation wiring while preserving booking behavior on the canonical module contract. It does not close any additional historical acceptance gate; strict DoD remains **2/37**.
