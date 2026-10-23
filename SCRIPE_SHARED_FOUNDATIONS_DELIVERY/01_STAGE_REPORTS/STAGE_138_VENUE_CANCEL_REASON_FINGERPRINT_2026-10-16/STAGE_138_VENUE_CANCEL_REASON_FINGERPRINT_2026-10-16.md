# Stage 138 — Venue cancellation reason idempotency

**Date:** 2026-10-16  
**Status:** Implemented; focused/full Venue tests and full backend Release build pass  
**Acceptance impact:** `VEN-01` remains PARTIAL; strict DoD remains **2/37 (5%)**.

## Defect and correction

T13 cancellation persisted a required operator reason in booking history but stored only the result in its idempotency receipt. Reusing a successful key for the same reservation with a different reason replayed success and silently discarded the changed business input.

New cancellation receipts now persist a version-1 SHA-256 request fingerprint over the reservation ID and normalized reason, alongside the result, in the existing Venue receipt record. A changed reason returns `OperationConflict`. Current tenant, permission, resource, and operational-scope checks remain before receipt lookup. Legacy result-only receipts remain readable and retain the previous reservation-ID comparison because their reason cannot be recovered. No schema, migration, generic abstraction, provider-specific SQL, or Party change was added.

## Changed files

- Backend: `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/ReservationChangeOperationCommandHandlers.cs`
- Backend test: `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/CancelReservationReplayAuthorizationTests.cs`
- Delivery docs: this report, progress dashboard, and `VEN-01` acceptance evidence.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

| Command | Result |
|---|---|
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~CancelReservationReplayAuthorizationTests' --logger 'console;verbosity=minimal'` | **Exit 0**, 2 passed, 0 failed, 0 skipped. Includes revoked-scope denial and changed-reason conflict after a successful cancellation; asserts one status transition/history append. |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName!~VenuePostgreSqlAcceptanceTests&FullyQualifiedName!~VenueSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` | **Exit 0**, 532 passed, 0 failed, 0 skipped. PostgreSQL and SQL Server acceptance classes explicitly excluded. |
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -m:1` | **Exit 0**, 0 errors, 18 warnings, elapsed 45.39 seconds. All solution projects compiled, including PartyKernel; compilation does not prove runtime behavior. |

The focused test compile retained the existing `System.Security.Cryptography.Pkcs` 9.0.11 NU1902/NU1903 advisories. Provider-backed replay, concurrent different-reason requests, migrations, database seeding, endpoint E2E, and Oracle were not executed in this stage.

## Provider attempt boundary

The API `.env.development` connection was parsed by its semicolon-separated fields without printing values. The source host and catalog were guarded as loopback `SCRIPE_SHARED`, then only the database name was changed to `SCRIPE_SHARED_SF_VENUE_TEST`. The first test invocation exited before VSTest because .NET telemetry attempted a registry read denied by the sandbox. Retrying with `DOTNET_CLI_TELEMETRY_OPTOUT=1` bypassed that startup issue, but VSTest again failed to connect to `testhost.exe` after 90 seconds (exit 1). One test assembly matched; no test cases/assertions were reported and no migration or seed result exists. The reported lingering process exited on its own. This does **not** establish that PostgreSQL is down; the provider test did not reach a verifiable test execution. Earlier guarded Venue PostgreSQL attempts recorded in Stages 132/134 had the same testhost failure. Do not claim provider verification.

## Residual risk

Receipt fingerprinting is covered by a sequential handler regression. Cross-context races, database persistence, legacy receipt reason equality, and all-provider parity remain open. The change does not close `VEN-01`, `IDEM-01`, `DB-PG`, `DB-SS`, or `DB-OR`.
