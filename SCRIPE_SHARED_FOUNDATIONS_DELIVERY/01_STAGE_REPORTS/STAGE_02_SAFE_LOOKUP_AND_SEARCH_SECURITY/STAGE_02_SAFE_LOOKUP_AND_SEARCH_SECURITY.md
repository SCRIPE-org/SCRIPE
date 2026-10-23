# Stage 02 — Safe Lookup and Search Security

**Status:** Verified selected OrganizationCore behavior against current PostgreSQL source; cross-module security matrix remains partial.  
**Provider:** PostgreSQL 18.6.  
**Strict original DoD:** 2/37 (5%), unchanged.

## Current-state verification

From `D:\01_PROJECTS\SCRIPE`:

```powershell
dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj -c Release --no-restore --disable-build-servers -m:1 --filter 'FullyQualifiedName~Branch_search_runs_against_postgresql_and_is_transactionally_isolated|FullyQualifiedName~Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count' --logger 'console;verbosity=detailed'
```

**Exit 0; 2 passed, 0 failed, 0 skipped; 4.2089 seconds total.** The integration tests used the guard-checked loopback scratch `SCRIPE_SHARED_SF_ORGCORE_TEST`, with its catalog selected in process from the local development config. Test output reports `postgresql_server_version=18.6`. No credentials or configured development database were exposed or used as the acceptance target.

## Behavior established

- `Branch_search_runs_against_postgresql_and_is_transactionally_isolated` runs the production OrganizationCore context/repository against PostgreSQL and rolls its synthetic fixture back.
- `Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count` verifies typo-tolerant branch matching, tenant/hierarchy scoping before candidate ranking/count, and stable non-disclosure for foreign-tenant, platform-owned, and missing by-ID records.
- The same database fact verifies that a Name-restricted caller receives an empty result and zero count; restricted branch/team Name cannot be used to resolve a label. It also verifies authorized hierarchy counts and a restricted time-zone disambiguator is omitted.
- Current repository code bounds fuzzy candidates at 500 and page size at 100; PostgreSQL candidate-index plan tests are separately recorded in Stage 113/Stage 65.

## Limits and handoff

This proves the OrganizationCore branch provider's tested query boundary, not every lookup provider or host composition. HRMS's registered HTTP/email/IDN path and FLS behavior remain a separately bounded PostgreSQL fact in Stage 175. Party contact queries and Party-owned FLS/policy remain unadopted and untouched. Complete aggregate/count/rank leakage analysis, all optional-module compositions, all supported scopes across every provider, Oracle translation, and production-scale performance remain open. Do not promote the strict DoD score on this bounded rerun.
