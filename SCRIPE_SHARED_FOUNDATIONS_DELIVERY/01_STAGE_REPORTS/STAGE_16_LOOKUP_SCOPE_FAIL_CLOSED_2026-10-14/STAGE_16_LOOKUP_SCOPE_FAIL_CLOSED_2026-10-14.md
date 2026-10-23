# Stage 16 — Shared Lookup Scope and Field-Visibility Fail-Closed Gates

**Date:** 2026-10-14  
**Status:** Implemented; focused Core and adopter tests pass. The overall Shared Foundations goal remains IN PROGRESS.  
**Scope:** Generic entity lookup security contract only. PartyKernel source, tests, migrations, UI, and business policy were not modified.

## Dashboard and DoD

| Measure | Result |
|---|---:|
| Strict accepted DoD gates | **2 / 37 — 5%** |
| Partial | 23 / 37 |
| Blocked | 10 / 37 |
| Not implemented | 1 / 37 |
| Deferred | 1 / 37 |
| Stage 16 focused tests | **152 passed, 0 failed** across 4 test runs |
| PostgreSQL tests in this stage | NOT RUN |

The percentage is a strict acceptance-gate ratio, not code-volume or effort completion. Stage 16 improves security containment but does not close the broader search, Party, database-provider, or end-to-end acceptance gates.

| Area | Status | Evidence | Remaining work |
|---|---|---|---|
| Registry query-level scope | ✅ Implemented and focused-tested | Core registry 39/39; Identity 48/48; HRMS 16/16; OrganizationCore 49/49 | Live negative tests across all providers and full solution/API contract coverage |
| Generic Party search | ⏸️ Fail-closed | Party provider defaults to `EnforcesScopeInSearchQuery == false`; Core rejects before calling it | Party owner adds tenant/platform and visibility predicates before match/count/rank/page, tests, and explicit opt-in |
| Generic Party by-id labels | ⏸️ Fail-closed | Party provider defaults to `EnforcesFieldVisibilityForResolution == false`; Core rejects before projection | Party owner enforces field visibility before projection, tests, and explicit opt-in |
| Backend idempotency | ⚠️ Partial | Existing acceptance ledger records selected CatalogPricing and Finance key/replay cases | Receipts, transaction/quota/outbox atomicity, every module consumer, provider parity, retention, and response-loss boundaries remain open |
| Frontend idempotency / Axios | ⚠️ Selected behavior verified | Shared `ApiService` uses Axios; explicit `Idempotency-Key` survives selected 503/network/401-refresh retries while per-attempt nonce rotates; full Vitest result is recorded in the dashboard/ledger | Not every UI intent lifecycle or live client-to-server receipt path is proven; do not claim all mutation paths complete or replace Axios without evidence of a defect |
| PostgreSQL, SQL Server, Oracle | ⚠️ Incomplete | Historical PostgreSQL runs are documented in the ledger | Stage 16 did not run database tests; latest OrganizationCore filtered fuzzy test still needs inspectable output; SQL Server/Oracle live matrix remains incomplete |
| Party isolation/provenance | ⚠️ Source boundary respected; full Git proof unavailable | No Party source/test/migration/UI edits in this stage; no Git mutations or access retries | Existing Git metadata restrictions leave whole-worktree provenance and overlap unverified |

## Change and behavior

Before this stage, `EntityLookupRegistry.SearchAsync` could call any registered provider, then remove out-of-scope rows after receiving the page while retaining the provider’s aggregate `TotalCount`. That could expose a count or page boundary influenced by rows the caller was not allowed to see. `ResolveAsync` also trusted each provider to return a field-safe display projection; its tenant check alone could not enforce Party field restrictions.

The shared interface now has secure-default capability declarations:

- `EnforcesScopeInSearchQuery` defaults to `false`. Paged search fails with the generic `ENTITY_LOOKUP_SCOPE_UNAVAILABLE` error before provider invocation unless the owning module promises that tenant and row-visibility predicates are applied before matching, ranking, count, order, and pagination.
- `EnforcesFieldVisibilityForResolution` defaults to `false`. By-id lookup fails with the same generic error before provider invocation unless the owning module promises that its projection is safe for the caller’s field visibility.
- When an opted-in search provider nevertheless returns an out-of-scope row, Core rejects the entire result. It does not return the page’s potentially contaminated count.
- Existing tenant-scope rechecking on by-id results remains in place after provider execution for opted-in providers; missing and out-of-scope records still collapse to not-found.

Identity user/admin, HRMS staff, and OrganizationCore branch/team providers opt into the capabilities. Their repository calls receive the effective tenant scope before paged results are counted and returned; module tests pin the scoped arguments and safe projections. Party person/organization providers were not changed, do not opt in, and are not invoked by the generic paged or by-id registry paths.

## Architecture and ownership

The change is in `Core.Application` because `IEntityLookupRegistry` owns cross-module authorization dispatch and must prevent unsafe provider results from reaching consumers. Core owns the enforcement contract and safe failure response; each module continues to own its query predicates, persistence, and field policy. No module DbContext or repository was moved into Core. No persistence schema, migration, DTO, or Party contract was changed.

The new booleans are declarations, not automatic static verification of SQL. Each owning module remains responsible for truthful opt-in and tests against its repository query. The Party owner still must implement its own predicates and FLS behavior; the Core gate is containment until that happens.

## Files changed

- `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs` — documents the scope-before-aggregate and field-safe-resolution provider contracts with secure defaults.
- `SCRIPE-Backend/src/Core/Core.Application/Services/EntityLookupRegistry.cs` — gates search and resolution before unsafe provider calls; rejects contradictory scoped pages without returning counts.
- `SCRIPE-Backend/src/Core/Core.Application/Localization/ErrorCodes.cs` — adds the generic lookup-security-unavailable error code.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityUserLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Services/IdentityAdminLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/Hrms/Hrms.Application/Services/HrmsStaffLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Application/Services/OrganizationBranchLookupProvider.cs`
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Application/Services/OrganizationTeamLookupProvider.cs` — these five providers explicitly declare tested scoped-search and safe-resolution behavior.
- `SCRIPE-Backend/tests/Core.Application.Tests/EntityLookupRegistryTests.cs` — tests secure defaults, no unsafe provider invocation, out-of-scope page rejection, and count non-disclosure.
- `SCRIPE-Backend/tests/Identity.Application.Tests/IdentityAdminLookupProviderTests.cs`
- `SCRIPE-Backend/tests/Identity.Application.Tests/IdentityUserLookupProviderTests.cs`
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Services/OrganizationBranchLookupProviderTests.cs`
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Services/OrganizationTeamLookupProviderTests.cs` — aligns fake repository outputs with query-level scope and retains assertions that the owner repository receives scope.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md` — records the new fail-closed behavior and Party owner actions.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md`
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/00_PROGRESS_DASHBOARD.md`

## Verification

Working directory for all commands: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. Configuration: local .NET SDK, Debug, `--no-restore`, test projects target `net10.0`; no database environment is used by these filtered unit/provider tests.

| Command | Exit | Result |
|---|---:|---|
| `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~EntityLookupRegistryTests" --logger "console;verbosity=minimal"` | 0 | 39 passed, 0 failed, 0 skipped; duration 206 ms |
| `dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~IdentityUserLookupProviderTests|FullyQualifiedName~IdentityAdminLookupProviderTests" --logger "console;verbosity=minimal"` | 0 | 48 passed, 0 failed, 0 skipped; duration 192 ms |
| `dotnet test tests\Hrms.Application.Tests\Hrms.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~HrmsStaffLookupProviderTests" --logger "console;verbosity=minimal"` | 0 | 16 passed, 0 failed, 0 skipped; duration 174 ms |
| `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~OrganizationBranchLookupProviderTests|FullyQualifiedName~OrganizationTeamLookupProviderTests" --logger "console;verbosity=minimal"` | 0 | 49 passed, 0 failed, 0 skipped; duration 185 ms |
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore` | 1 (stopped) | The solution compiled multiple Core and module projects, then MSBuild repeatedly failed copying assemblies into the API Release output because a running `API` process (PID 30956) held those files. The build was stopped after repeated `MSB3026`/`MSB3027` lock retries; no API process was terminated. This is not a passing Release build. |
| `dotnet build SCRIPE-Backend.slnx -c Release --no-restore -p:DirectoryBuildPropsPath=<TEMP>\SCRIPE-Stage16-Directory.Build.props` | 1 | A second attempt routed each project's output to a temporary per-project directory while importing the repository's existing `Directory.Build.props`. MSBuild reported `MSB5021` and canceled the `Core.Domain` compiler task after 7.19 seconds, with 0 errors reported. The output does not establish why the build was canceled; no further retries were made. This is not a passing Release build. |

An earlier run of Identity (46/48) and OrganizationCore (45/49) failed because real-registry tests fed foreign/platform rows through mocked repository responses despite the provider passing a tenant predicate. The fixtures were corrected to model the repository’s scoped query result; the separate provider contract tests still assert scope is passed before paging. The final runs above pass. This was a test-fixture mismatch, not evidence that production PostgreSQL behavior was executed in this stage.

The attempted Release builds also reported `NU1902`/`NU1903` for the existing Finance test dependency `System.Security.Cryptography.Pkcs` 9.0.11, generated Integrations migration `CS8981` naming warnings, and a nullable warning in `FinancePostgreSqlAcceptanceTests.cs`. Filtered test projects compiled Core, module application/infrastructure, and API Debug references. A clean Release build remains unverified: the normal output path is locked by the running API process, and the isolated-output attempt canceled without a diagnosed cause.

## Explicit limits and next work

This stage did not execute PostgreSQL, SQL Server, Oracle, migration, API-host, frontend, or full-solution tests. It does not close Party’s owned implementation gap. The opt-in declarations need production-query verification in each database provider. Search remains a bounded OrganizationCore branch-name adopter, not a universal Party contact or identity-resolution system. Backend idempotency remains partial; the Axios client and selected frontend business-intent retry behavior are verified as recorded in the dashboard, but end-to-end intent creation and durable server receipt behavior remain unproven.

The next three useful actions are: (1) resolve the API Release-output lock or the unexplained isolated-build cancellation, then obtain one clean backend Release build and runtime registry/host composition result; (2) obtain the inspectable PostgreSQL OrganizationCore regression run and verify scope before candidate/count/rank; (3) continue remaining acceptance gates only where a concrete consumer test can close a gate, leaving Party-owned query/FLS implementation with its owner.

**Stage decision:** preserve and continue the implementation after this stage. Do not mark Shared Foundations complete; the strict DoD remains 2/37 (5%), and critical PostgreSQL, integration, Party-owner, and provider-matrix acceptance remains open.
