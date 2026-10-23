# Stage 56 — OrganizationCore hierarchy scope on PostgreSQL

**State:** IMPLEMENTED AND VERIFIED for branch and team hierarchy lookup boundaries against PostgreSQL.  
**Date:** 2026-10-15

## Finding and change

A new regression first failed on PostgreSQL: the registry supplied an authorized parent-plus-child tenant list, but branch search returned only the parent row. The ambient EF tenant filter only represents the current home tenant, so it silently narrowed the authorized hierarchy scope.

The OrganizationCore branch repository now treats an explicit registry-resolved tenant-ID list as the SQL authorization predicate for lookup reads. For these scoped reads it bypasses the narrower ambient filter, then reapplies the exact allowed tenant set and soft-delete predicate before candidate matching, count, ranking, paging, and by-ID resolution. `OrganizationBranchLookupProvider.ResolveAsync` now uses the module-owned scoped by-ID repository method. Calls without a tenant list retain the previous ambient-filter behavior, including the platform-only path. No Core or Party code was changed.

The PostgreSQL acceptance test supplies parent and child IDs through the registry's `DataScope.Hierarchy` result, seeds child-owned branch and team rows, and verifies hierarchy search and by-ID resolution include the authorized child rows while excluding sibling/platform rows. The same fixture verifies a home-tenant-only team search does not include the child team. Registry scope resolution is represented by a test double; repository queries, candidate terms, rows, and assertions use PostgreSQL. All synthetic data is inside a rolled-back transaction.

Team lookup uses the same explicit-scope rule: `TeamRepository` bypasses the narrower ambient home-tenant filter only when the registry passes an authorized tenant list, then reapplies that exact list and soft-delete predicate in SQL for search/count/page and by-ID resolution. `OrganizationTeamLookupProvider` uses the scoped repository method. Team lookup paging also clamps page bounds and uses stable `CreatedAt DESC, Id ASC` ordering.

## Database and schema evidence

- Target: approved loopback scratch database `SCRIPE_SHARED_SF_ORGCORE_TEST`.
- PostgreSQL server: **18.6**, x86_64 Windows.
- EF Core PostgreSQL provider assembly: **10.0.3.0**.
- Applied OrganizationCore migrations include `20261013114414_AddBranchSearchCandidateKeys`, `20261014113228_AddBranchNormalizedSearchName`, and `20261014122710_AddBranchSearchTerms`.
- PostgreSQL has the branch tenant/normalized-name index and `IX_BranchSearchTerms_tenant_id_profile_version_term_branch_id`.
- The search-term table contained zero persisted rows before this test; no query-plan or production-scale performance claim is made.

These facts were read with SELECT-only metadata queries. No development/shared database, Party database, credentials, or data values were read or written.

## Verification

Focused command:

```powershell
dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count' --logger 'console;verbosity=minimal'
```

Full module command:

```powershell
dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --logger 'console;verbosity=minimal'
```

Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. The focused branch/team hierarchy regression passed **1/1** after both scope changes. The current full OrganizationCore project then passed **281 passed, 0 failed, 0 skipped** with PostgreSQL acceptance enabled, exit code **0**, using the approved loopback scratch DB. Command: `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --logger 'console;verbosity=minimal'`.

Two earlier runs inside the restricted runner failed before producing test results (one VSTest 90-second testhost connection timeout; one process exit code **1073807364** after a longer testhost timeout). The successful full rerun used the approved elevated local runner and resolved that execution issue. NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 appeared; no dependency changes were made.

## Limits and acceptance status

The focused regression and full OrganizationCore suite verify branch/team repository SQL and provider behavior when the registry supplies an authorized hierarchy tenant list. They do not verify the real `IDataScopeService` hierarchy resolution, full authenticated HTTP middleware, every module's behavior, or SQL Server/Oracle execution. Performance plans remain unverified because the scratch search-term index was empty before the transactional test. Party remains untouched. `SRCH-03`, `SRCH-04`, `SRCH-06`, and `DB-PG` remain partial; strict overall DoD remains **2/37 (5%)**.
