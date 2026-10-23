# Stage 123 — OrganizationCore PostgreSQL Arabic-confusable acceptance attempt

**Date:** 2026-10-15  
**Status:** Test case added and compiled; provider acceptance did not execute because the VSTest host channel timed out.  
**DoD:** No gate closed; strict acceptance remains **2/37 (5%)**.

## Change

Extended the existing OrganizationCore PostgreSQL acceptance fact `Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count` with a synthetic tenant-owned branch named `فرع القاهرة`. The production `EntityLookupRegistry`/`OrganizationBranchLookupProvider` path is asked to search for `فرع القاهره`; the assertion requires success with an empty page and zero count. The fixture uses its existing transaction and rollback, and only the approved `SCRIPE_SHARED_SF_ORGCORE_TEST` target is allowed by the test guard.

Changed file: `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs` around lines 436, 484, and 544. No Party source or database was touched.

## Verification

- `dotnet build tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --verbosity:minimal` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`: **exit 0**, 0 errors, 6 warnings (existing `System.Security.Cryptography.Pkcs` 9.0.11 advisories).
- The focused `dotnet test` invocation targeted only `Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count`; the process verified PostgreSQL loopback and changed the configured development database name in memory to `SCRIPE_SHARED_SF_ORGCORE_TEST`. It exited 1 without test counts or a test result.
- One direct `dotnet vstest` attempt against the rebuilt Release test assembly used the same guarded, process-only scratch connection and filter. VSTest matched one test assembly, then aborted after **90 seconds**: `vstest.console process failed to connect to testhost process`. Exit 1; **no test cases executed or counted**. The reported testhost process later was not present under `Get-Process`.

The failure is a test-runner/testhost communication failure. It does not establish PostgreSQL availability or unavailability, and it is not a product-test failure. Do not count it as E2/E3 acceptance. The earlier independent Core matcher suite remains 338/338 and is E2 evidence for the pure matching behavior only.

## Next proof

Resolve the local VSTest host startup/communication issue once through the repository's supported runner or owner environment, then run this exact PostgreSQL fact against the guarded scratch database. Do not increase timeouts or retry unchanged without evidence that the runner condition changed. PostgreSQL migration, transaction rollback, tenant count, and Arabic query behavior remain unverified for this addition.

`SRCH-01` remains PARTIAL. Strict DoD remains **2/37 (5%)**.
