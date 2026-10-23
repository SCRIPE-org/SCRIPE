# STAGE 188 — CatalogPricing audit retry coverage

**State:** PARTIAL — a module-owned PostgreSQL regression fact was added, but this checkout could not produce usable build/test output.  
**Actual stage scope:** Extend committed-effect / failed-save audit retry coverage to CatalogPricing, an existing non-Party module context. No production implementation changed.

## Decision and behavior

The acceptance ledger already records real PostgreSQL same-context failed-save retry coverage for Identity, Venue, and Finance, but not CatalogPricing. The new test inserts a synthetic `CatalogItem`, injects one exception after the audit interceptor has captured the first snapshot, changes the item name, and retries through the same context. It asserts the business row contains the retry value and exactly one durable CatalogPricing outbox audit event exists with the original event ID and final snapshot.

The test uses `CatalogPricingDbContext`, CatalogPricing’s own migration assembly and outbox schema, and existing Core audit interceptors. It adds no cross-module persistence access, service, or production layer. Party source/context/migrations are not referenced by the new test.

## Changed file

- `SCRIPE-Backend/tests/CatalogPricing.Application.Tests/Integration/CatalogPricingPostgreSqlAcceptanceTests.cs`
  - Added `Failed_save_retry_coalesces_audit_snapshot_in_catalogpricing_context` guarded by `CatalogPricingPostgreSqlFact`.
  - Extended the private context factory to accept multiple `SaveChangesInterceptor`s so the test can use the existing audit, transaction, and one-time failure interceptors together.
  - Added a test-only `FailOnceCatalogItemSaveInterceptor`.

## Verification

The process privately derived the PostgreSQL connection from `src/Host/API/.env.development`, validated loopback, and set only `SCRIPE_CATALOGPRICING_POSTGRESQL_TEST` to the exact `SCRIPE_SHARED_SF_CATALOG_TEST` scratch database. No connection string or credentials were emitted.

| Check | Result |
|---|---|
| Targeted `dotnet test` with `--no-restore` and the test-name filter | **INCOMPLETE / NOT_VERIFIED.** A captured-output attempt left only the PowerShell wrapper live; it was interrupted after confirming no `dotnet`, `testhost`, or `MSBuild` process remained. A direct-streaming retry emitted the preview SDK and existing NU1902/NU1903 warnings, then the wrapper stalled after the .NET process disappeared; it was interrupted. No test discovery/assertion result was obtained. |
| CatalogPricing project build | `dotnet build tests/CatalogPricing.Application.Tests/CatalogPricing.Application.Tests.csproj -c Release --no-restore --verbosity minimal` | **FAIL before source compilation evidence**, exit 1; preview SDK and two NU1902/NU1903 warnings, 0 compiler errors. |
| Stable SDK CatalogPricing project build | `dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' build tests/CatalogPricing.Application.Tests/CatalogPricing.Application.Tests.csproj -c Release --no-restore --verbosity minimal` | **FAIL**, exit 1; NU1902/NU1903 warnings, 0 compiler errors. The project assets file contains only those two warning records. |
| Stable SDK normal-verbosity diagnostic | Same project and configuration, `--verbosity normal` | **FAIL**, exit 1. MSBuild identifies `ResolvePackageAssets` as the failing target and emits only NU1902/NU1903 warnings (0 errors); the specific task failure reason is not surfaced. No C# compilation is evidenced. |
| Backend solution Release build | `dotnet build SCRIPE-Backend.slnx -c Release --no-restore` | **FAIL**, exit 1; MSBuild server unavailable then in-process fallback, preview SDK message, 0 warnings / 0 errors. No changed-test compilation evidence was produced. |
| Fresh compilation evidence | **NOT_VERIFIED.** `tests/CatalogPricing.Application.Tests/bin/Release/net10.0/CatalogPricing.Application.Tests.dll` timestamp remained `2026-10-16 14:07:54 UTC`, predating this test change and the run. |
| PostgreSQL migration/result | **NOT_VERIFIED.** The configured target was the approved disposable CatalogPricing scratch database, but no test output confirms whether the test body or migration started. |

The command was not repeated again after the two attempts with different output handling. No test result is claimed. No production data target was selected. If the test process had reached migration work, it was confined to the named CatalogPricing scratch database; no Party migration was part of this test’s context or migration assembly.

## Acceptance impact

This adds test coverage but closes no gate. `SEC-02`, `DB-PG`, and `FINAL-01` remain partial/blocked; strict DoD remains **2/37 (5%)**. Before accepting the change, compile and execute this exact test in an environment where the .NET testhost process can complete. No source-level claim is upgraded to runtime evidence.
