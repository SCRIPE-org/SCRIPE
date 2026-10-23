# Stage 71 — Backend Release build and authorization coverage

**Date:** 2026-10-15  
**State:** Full backend Release compilation PASS; OrganizationCore backfill refusal/positive-control tests PASS; cross-module authorization completeness suite PARTIAL because of Party-owned gaps.  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Changes and findings

The first full backend Release build exposed a compile break in `tests/AuthorizationGates.Tests/BookingAuthorizationRefusalTests.cs`: the test fixture did not pass the required `IBookingIdempotencyRecordRepository` added to `CreateBookingDraftCommandHandler`. The fixture now supplies a substitute, preserving its existing authorization-refusal intent without touching Venue production behavior.

The authorization completeness scan also exposed a missing machine-readable refusal claim for the goal-owned `BackfillBranchSearchNamesCommandHandler`. Added `OrganizationCoreSearchBackfillAuthorizationTests.cs` in the cross-module authorization test project. It asserts a non-operator is refused before repository access and a platform operator reaches one bounded repository call. The test is annotated with the scanner's `AuthorizationRefusal` attribute.

## Verification

Commands ran from `D:\01_PROJECTS\SCRIPE` on 2026-10-15.

| Check | Command | Result |
|---|---|---|
| Initial full backend Release compilation | `dotnet build SCRIPE-Backend\SCRIPE-Backend.slnx -c Release --no-restore` | Exit 1. Compilation reached the authorization tests and found the missing required idempotency repository argument. This was a real stale test-fixture compile error. |
| Full backend Release compilation after fixture correction | `dotnet build SCRIPE-Backend\SCRIPE-Backend.slnx -c Release --no-restore -m:4` | **PASS**, exit 0, 0 errors, 18 warnings, 33.59 seconds. The full solution including API, all module projects, all test projects, and PartyKernel compiled. Warnings include existing `System.Security.Cryptography.Pkcs` 9.0.11 advisories and generated Integrations migration-name warnings. This bypasses the earlier restore-graph failure with `--no-restore`; it does not prove a fresh restore-inclusive solution build. |
| Goal-owned backfill authorization tests | `dotnet test SCRIPE-Backend\tests\AuthorizationGates.Tests\AuthorizationGates.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName~OrganizationCoreSearchBackfillAuthorizationTests' --logger 'console;verbosity=minimal'` | **PASS**, exit 0; 2 passed, 0 failed, 0 skipped. The project compiled the new test source in Release. |
| Full authorization completeness project | `dotnet test SCRIPE-Backend\tests\AuthorizationGates.Tests\AuthorizationGates.Tests.csproj -c Release --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | **FAIL**, exit 1; 164 passed, 2 failed, 0 skipped. Both failures are completeness-scan findings in Party-owned surfaces: `API.Controllers.PartiesController [HasPermission]` lacks a counted refusal test, and `PartyKernel.Application.Queries.GetPartiesQueryHandler [HasPermission]` is not inventoried. The OrganizationCore backfill gap no longer appears. No Party code, tests, contracts, or data were modified. |

## Architecture, provider and Party boundaries

The new SQL Server test in Stage 70 is isolated to `Finance.Application.Tests`; the two new/updated authorization tests remain test-only. No new Core abstraction, module dependency, persistence owner, public API, or migration was introduced. The backfill remains OrganizationCore-owned and platform-operator-only. PostgreSQL/SQL Server evidence for its bounded HTTP and provider behaviors remains as recorded in earlier stages. PartyKernel was only compiled as part of the solution and surfaced in the authorization scanner's read-only diagnostics; its source and tests were not changed.

## Acceptance effect and remaining work

This stage repairs a full-solution compile failure and adds explicit refusal coverage for the goal-owned backfill. The backend Release compilation is now verified against the restored asset graph, while a restore-inclusive solution build is still unverified. The full authorization suite remains red only for the two Party-owned gaps above; they are outside this goal's permitted write scope and require Party-owner review. No overall acceptance gate is promoted; strict DoD stays **2/37 (5%)**.
