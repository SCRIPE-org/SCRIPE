# Stage 55 — OrganizationCore by-ID scope non-disclosure

**State:** IMPLEMENTED AND VERIFIED on PostgreSQL for the bounded OrganizationCore lookup path.  
**Date:** 2026-10-15

## Change and behavior

Extended `OrganizationCorePostgreSqlAcceptanceTests.Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count` to resolve four branch IDs through the real `EntityLookupRegistry` and `OrganizationBranchLookupProvider`: an authorized tenant branch, a branch owned by another tenant, a platform-owned branch, and a nonexistent ID.

The authorized branch resolves successfully. Foreign-tenant, platform-owned, and nonexistent IDs all fail with the same `NotFound` code and message. The same test already verifies that restricting `Branch.Name` returns an empty search page with count zero, and that restricted by-ID resolution does not reveal whether the branch exists. All synthetic records are created in the dedicated PostgreSQL test database inside a transaction that is rolled back.

## Verification

Target: approved loopback scratch database `SCRIPE_SHARED_SF_ORGCORE_TEST`; no connection values are recorded.

Command:

```powershell
dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
Exit code: **0**  
Result: **281 passed, 0 failed, 0 skipped** with the PostgreSQL acceptance facts enabled.

Build output reported existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11. No dependency changes were made. PostgreSQL version was not independently queried during this run.

## Scope limits and DoD

This demonstrates equal not-found behavior at the registry boundary for these OrganizationCore branch cases on PostgreSQL. It does not prove the full HTTP authorization pipeline, all hierarchy/Own scopes, other provider behavior, production-scale search plans, or Party adoption. No Party source or database was accessed. Strict overall DoD remains **2/37 (5%)**; `SRCH-03/04` remain partial.
