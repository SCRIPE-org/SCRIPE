# Stage 302 — OrganizationCore PostgreSQL search plan and HTTP truncation acceptance

**Date:** 2026-10-20  
**Scope:** Execute the existing PostgreSQL query-plan acceptance test and close the missing HTTP serialization assertion for the bounded fuzzy-result signal. Added one API integration regression; no production behavior changed.

## Result

The focused test passed **1/1**, exit code **0**, in approximately 30 seconds. The test used the pre-existing dedicated database SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST; this exact name is enforced by the test's approved-connection guard. The invocation applied the OrganizationCore migrations, inserted a target branch plus 5,000 same-tenant distractors, ran ANALYZE, then executed the fuzzy repository query and its legacy fallback query with PostgreSQL EXPLAIN (ANALYZE, BUFFERS).

Assertions verified that the fuzzy result contains the exact target and uses IX_BranchSearchTerms_tenant_id_profile_version_term_branch_id. The legacy fallback plan includes IX_branches_tenant_id_candidate_index_version and an Index Cond on candidate_index_version. The fixture runs in a transaction and rolls back the synthetic rows.

This establishes index selection for this 5,001-row synthetic fixture only. It does not establish a hard rows-read/latency bound at production-scale backfill backlog, broad search performance, or full PostgreSQL acceptance. The test logger was minimal; although the test writes elapsed time and plan details to its output helper, those details were not captured in the available command output. This invocation did not independently print the PostgreSQL engine version.

## Verification

Working directory: D:\01_PROJECTS\SCRIPE\SCRIPE-Backend  
Environment: PostgreSQL test connection was supplied only to the test process and guarded by the test for the exact approved database and allowlisted local host. No connection string or credentials are recorded.

Command:
dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~Fuzzy_candidate_query_uses_tenant_leading_postgresql_index --logger "console;verbosity=minimal"

Observed: 1 passed, 0 failed, 0 skipped; exit code 0. This is E3 evidence for the asserted PostgreSQL index-plan behavior in this bounded fixture. It is not a general performance certification.


## HTTP propagation follow-up

Added Search_endpoint_serializes_candidate_window_truncation_signal to tests/API.IntegrationTests/CustomFields/OrganizationCoreLookupHierarchyHttpTests.cs. It seeds 501 same-tenant branches through the owning DbContexts, calls the registered HTTP lookup endpoint, and asserts the JSON contains mayHaveMoreResults=true, a bounded totalCount of 500, and one page of 20 items.

The test passed **1/1**, exit 0, in **1 minute 14 seconds** against a newly created loopback disposable PostgreSQL database named SCRIPE_SHARED_SF_API_STAGE302_34346644_TEST. The API integration host applied migrations through its normal application/test infrastructure; the fixture removed synthetic rows on disposal and the database was left in place. This run did not print the server version; earlier evidence identifies the same local service as PostgreSQL 18.6, but the exact engine version was not re-read for this database.

An initial attempt against the existing dedicated SCRIPE_SHARED_SF_API_TEST failed during API host startup, before the test body, because migration execution reported 42P07: relation audit_logs already exists. That scratch target was not reset or retried. Since startup migration may have applied earlier module migrations before the failure, its exact post-failure schema state is unverified. The successful run used a fresh scratch database instead.

Successful command, working directory D:\01_PROJECTS\SCRIPE\SCRIPE-Backend:
dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~Search_endpoint_serializes_candidate_window_truncation_signal --logger "console;verbosity=minimal" -p:NuGetAudit=false

The preceding compile/test command built the changed API test and dependency graph; it emitted existing NU1900 and EF1002 warnings. No Party source, database schema source, production code, or Git metadata was changed by this regression. PostgreSQL server version is not captured in the successful invocation.

## Full API-class regression

After the focused HTTP regression passed, the entire OrganizationCoreLookupHierarchyHttpTests class passed **4/4**, 0 failed, 0 skipped, exit code **0**, duration **3 minutes 12 seconds**, against the same fresh disposable loopback database SCRIPE_SHARED_SF_API_STAGE302_34346644_TEST. This covers the new overflow serialization case alongside the existing real HTTP hierarchy, FLS/tenant, resolve, and backfill cases in the class. The test fixture resets its synthetic rows; the scratch database remains. Exact PostgreSQL engine version was not emitted during this run.

Command, working directory D:\01_PROJECTS\SCRIPE\SCRIPE-Backend:
dotnet exec "C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll" test tests/API.IntegrationTests/API.IntegrationTests.csproj -c Release --no-build --no-restore --filter FullyQualifiedName~OrganizationCoreLookupHierarchyHttpTests --logger "console;verbosity=minimal" -p:NuGetAudit=false
## Obsolete-code cleanup status

Stage 301 already removed the unregistered duplicate Venue catalogs and deprecated Venue unit-of-work aliases after migrating 53 in-repository consumers to IVenueUnitOfWork. A current focused source scan found no remaining Venue Obsolete markers and no references to the deleted aliases/catalogs. Remaining Obsolete attributes found in Core export/image services are unrelated to this Venue/shared-search slice; no safe replacement migration was established, so they were left unchanged. No additional obsolete code removal was justified by this check.

## Acceptance effect

Adds a bounded PostgreSQL query-plan fact; it closes no historical 37-gate item. Historical strict DoD remains 2/37. Party-owned source remains untouched. No Git mutation or commit was performed.



