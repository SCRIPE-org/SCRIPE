# Stage 139 — Venue no-show reason idempotency

**Date:** 2026-10-16  
**Status:** Implemented and verified by focused/full Venue tests and full backend Release build  
**Acceptance impact:** `VEN-01` remains PARTIAL; strict DoD remains **2/37 (5%)**.

## Defect and correction

T12 no-show persisted a required reason in the append-only booking history but wrote a result-only idempotency receipt. A retry with the same key and reservation but a changed reason returned the first success, silently ignoring the changed business/audit input.

New T09/T10/T12 lifecycle receipts now wrap their result with a version-1 SHA-256 fingerprint over operation, reservation ID, and normalized reason. Same-key changed payloads conflict; identical requests replay without repeating the transition or capacity effects. This also validates the committed winner receipt after a concurrent same-key CAS loss. Live tenant, permission, and operational-scope checks remain ahead of receipt lookup. Older result-only receipts remain readable with reservation-only comparison because their request payload is unavailable. No migration, generic persistence layer, provider-specific SQL, or Party source change was introduced.

## Changed files

- Backend: `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Commands/ReservationLifecycleActionCommandHandlers.cs`
- Backend test: `SCRIPE-Backend/tests/Venue.Application.Tests/Commands/ReservationLifecycleActionCommandHandlerTests.cs`
- Docs portal copy: `SCRIPE-Frontend/src/modules/shared/docs/src/locales/pages/modules/{en,ar,de,es,fr,ru,zh}.ts`
- Delivery docs: this report, progress dashboard, and `VEN-01` acceptance evidence.

## Verification

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`.

| Command | Result |
|---|---|
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~ReservationLifecycleActionCommandHandlerTests.RepeatedNoShowAction_WithChangedReasonConflictsWithoutRepeatingEffects|FullyQualifiedName~ReservationLifecycleActionCommandHandlerTests.RepeatedAction_WithTheSameIdempotencyKey_ReplaysWithoutDuplicateEffects' --logger 'console;verbosity=minimal'` | **Exit 0**, 4 passed, 0 failed, 0 skipped. Confirms identical replay for T09/T10/T12 and changed T12 reason conflict. |
| `dotnet test tests/Venue.Application.Tests/Venue.Application.Tests.csproj -c Release --no-build --no-restore --filter 'FullyQualifiedName!~VenuePostgreSqlAcceptanceTests&FullyQualifiedName!~VenueSqlServerAcceptanceTests' --logger 'console;verbosity=minimal'` | **Exit 0**, 533 passed, 0 failed, 0 skipped. PostgreSQL and SQL Server acceptance classes explicitly excluded. |
| `$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'; dotnet build SCRIPE-Backend.slnx -c Release --no-restore -m:1` | **Exit 0**, 0 errors, 26 warnings, elapsed 5:27.75. The first attempt without telemetry opt-out failed before build because registry access for .NET CLI telemetry was denied. The successful run fell back to an in-process build after MSBuild server startup timed out. |

The build compiled PartyKernel projects but did not run Party runtime tests. Existing warnings include `System.Security.Cryptography.Pkcs` NU1902/NU1903, SDK preview notice, Identity seeder nullability, generated migration naming, and Finance test nullable warning. No provider acceptance, database migration, seed, endpoint E2E, or Oracle test ran in this stage.

The existing Venue booking-workspace docs copy was updated in all seven locales to mention cancellation/no-show reason payload conflicts. Changed-file ESLint passes (exit 0). A rerun of `vitest run src/modules/shared/docs/src/locales/docsDeepAudit.test.ts --reporter=dot` exited 1 before test collection because Vitest could not rename its temporary client file (`EPERM`); **no tests ran** in that attempt. The same all-page/seven-locale audit passed 3/3 in Stage 136 before this text-only locale refinement, and the latest frontend `tsc --noEmit` passed before this string-only update. The current production build remains blocked as recorded in Stage 136.

## Remaining limits

The new payload/replay behavior has E2 unit evidence only. After setting `VSTEST_CONNECTION_TIMEOUT=240`, guarded Venue acceptance attempts for both PostgreSQL (`SCRIPE_SHARED_SF_VENUE_TEST`) and SQL Server LocalDB (`SCRIPE_SHARED_SF_VENUE_SQLSERVER_TEST`) failed to connect to testhost after 240 seconds (exit 1); each matched the test assembly but produced no discovered test/assertion output. The testhost processes exited naturally, and no migration/seed result is claimed. These failures do not establish that either database server is unavailable; this runner did not reach test execution. Oracle has no runtime evidence. Legacy receipts cannot verify reasons. `VEN-01`, `IDEM-01`, and provider gates remain partial.
