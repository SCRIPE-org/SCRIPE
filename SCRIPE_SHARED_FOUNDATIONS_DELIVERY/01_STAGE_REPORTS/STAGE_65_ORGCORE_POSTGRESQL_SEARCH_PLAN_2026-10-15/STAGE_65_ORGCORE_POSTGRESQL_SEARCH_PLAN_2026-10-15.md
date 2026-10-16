# Stage 65 — OrganizationCore PostgreSQL fuzzy-search plan

**State:** COMPLETE for the bounded candidate-index plan check; overall performance acceptance remains PARTIAL.  
**Date:** 2026-10-15  
**Overall strict DoD:** 2/37 (5%), unchanged.

## Actual stage scope and ownership

OrganizationCore owns its branch search read model and tenant-leading `BranchSearchTerms` index. This stage captures the SQL actually issued by `BranchRepository.GetFuzzyLookupPagedAsync`, verifies an authorized result, and runs PostgreSQL `EXPLAIN (ANALYZE, BUFFERS)` against that exact command.

## Files and behavior

- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs`: adds a rollback-isolated test with 5,001 synthetic tenant branches, a one-row exact query result, captured repository candidate SQL, and an index-plan assertion. Test output includes only synthetic row count, elapsed time, selected index node, and database-reported execution time.
- No production query, migration, or index definition changed in this stage.

## Verification evidence

Commands ran from `D:\01_PROJECTS\SCRIPE`. The API development connection was validated as loopback and overridden in-process to `SCRIPE_SHARED_SF_ORGCORE_TEST`. All generated entities were inside a transaction rolled back by the test. PostgreSQL server version was not independently queried during this stage.

| Check | Command/result | Evidence |
|---|---|---|
| Real query plan with representative synthetic tenant data | `dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Fuzzy_candidate_query_uses_tenant_leading_postgresql_index' --logger 'console;verbosity=detailed'` | Exit 0; 1 passed, 0 failed, 0 skipped. Repository result: one expected branch. Plan: `Index Only Scan using IX_BranchSearchTerms_tenant_id_profile_version_term_branch_id`. Plan execution: 0.280 ms; end-to-end repository call: 397.421 ms; 5,001 synthetic branches. |
| Full OrganizationCore suite | `dotnet test SCRIPE-Backend\tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-build --no-restore -m:1 --logger 'console;verbosity=minimal'` | Exit 0; 282 passed, 0 failed, 0 skipped; PostgreSQL acceptance facts enabled. |

The initial 500-row fixture gave every distractor the same unique suffix and caused a sequential scan because many rows shared query n-grams. That was a test-data selectivity artifact. The corrected fixture uses distinct names and a 5,001-row scale; no production source change was made to force an index. The 0.280 ms figure is one local execution, not a latency guarantee or percentile.

## Architecture and residual limits

The query remains bounded to the registry-authorized tenant predicate before candidate aggregation and caps candidates at 500. The plan uses OrganizationCore's existing tenant/profile/term/branch index; no PostgreSQL-only SQL was added to the production query.

This proves one plan at one synthetic data size. It does not establish before/after performance, a latency distribution, larger production-like tenant sizes, planner stability under varying tenant selectivity, SQL Server/Oracle plans, or broad fuzzy recall/precision. `PERF-01` and `SRCH-06` remain PARTIAL; no strict DoD gate is promoted.

## Next dependency

Keep the benchmark bounded. If performance work continues, compare the same repository path under at least one larger tenant-size distribution and record actual before/after plans only when a production query/index change is justified by that evidence.
