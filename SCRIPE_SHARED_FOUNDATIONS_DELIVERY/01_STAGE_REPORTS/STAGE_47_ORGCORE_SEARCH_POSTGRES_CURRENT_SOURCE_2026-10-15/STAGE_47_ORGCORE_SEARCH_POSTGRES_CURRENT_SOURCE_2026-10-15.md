# STAGE 47 — Current OrganizationCore search acceptance on PostgreSQL

**State:** COMPLETE for the bounded current-source regression run.  
**Date:** 2026-10-15

## Scope and owner

Re-execute the real non-Party OrganizationCore lookup/search acceptance against the current local PostgreSQL service and its dedicated test database. No production implementation changed during this verification slice.

## Current behavior exercised

The suite covers branch search pagination and deterministic tie ordering, scope filtering before count/page, and typo-tolerant fuzzy lookup with authorization scoping before candidate ranking/count. The fuzzy lookup acceptance exercises the real Core `EntityLookupRegistry`, which authorizes `branches.view`, resolves the tenant scope, dispatches to `OrganizationBranchLookupProvider`, and reaches its owning `BranchRepository`. It verifies an authorized tenant result and excludes foreign-tenant/platform candidates from match count and output; short-token, renamed, and deleted-branch cases exercise the provider/repository path. The PostgreSQL suite also executes a bounded one-row backfill inside a test transaction and rolls that transaction back. These are module-backed PostgreSQL tests, not SQLite or generated-SQL-only checks; they do not dispatch through the HTTP endpoint or verify host DI composition.

## Target and safety

- Provider: PostgreSQL **18.6**.
- Database: `SCRIPE_SHARED_SF_ORGCORE_TEST`, dedicated local test database.
- The connection was derived privately from the development configuration with a process-only database-name override.
- `SCRIPE_SHARED`, all Party databases, Party source, and Party schema were untouched.
- No scratch PostgreSQL data directory or raw console log was created.

## Verification

Command: `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-build --no-restore --logger "console;verbosity=minimal"`  
Working directory: `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`  
Exit code: **0**  
Result: **273 passed, 0 failed, 0 skipped**. The PostgreSQL acceptance facts were enabled for this run through the process-only `SCRIPE_ORGCORE_POSTGRESQL_TEST` setting. The full test project built and executed.

The test project was rebuilt after the registry-backed acceptance assertion was added: `dotnet build tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore --verbosity minimal -m:1` — exit code **0**, 0 errors. A subsequent no-build run under bounded elevated loopback access passed 273/273. An initial sandbox-only test invocation timed out at the testhost boundary; a loopback check established that the sandbox could not reach the local PostgreSQL listener, while the bounded elevated reachability check succeeded. The timed-out attempt is not counted as evidence.

## Architecture and Party compatibility

OrganizationCore remains the real non-Party adopter. It owns the query predicates and persistence; Core provides the shared lookup contract and bounded matching behavior. No Party files were changed. This run does not prove Party adoption, every module's FLS predicates, or all optional host compositions.

## Acceptance status and limits

The current-source PostgreSQL behavior is verified for the scenarios in this test project. Source inspection found that the provider's resolution projection contains only branch name, timezone, active state, and tenant id; the Core registry requires `branches.view` and rechecks returned tenant scope. OrganizationCore's existing branch-list response also exposes timezone under the branch read path. This supports the current field-safe-resolution declaration, but a dedicated negative read-field-restriction matrix was not executed. The bounded one-row backfill path is exercised by the PostgreSQL suite in a rolled-back test transaction; the operator endpoint and a persistent full-database backfill were not run. `SRCH-03`, `SRCH-04`, and `SRCH-06` remain PARTIAL platform-wide: full provider coverage, hidden-field negative matrices, candidate recall/false-positive measurement, stable relevance corpus, query plans/performance, host DI composition, and HTTP endpoint dispatch remain open. DoD remains **2/37 (5%)**. SQL Server and Oracle runtime evidence remains unavailable. Docker and Redis were not run per owner instruction.

## Next safe work

Measure the current OrgCore query/index plan with a bounded synthetic tenant dataset on this same test database, then address only a measured plan or recall defect. Avoid a platform-wide fuzzy-search rewrite.

## 2026-10-15 bounded operator-handler PostgreSQL follow-up

The existing PostgreSQL acceptance fact now calls `BackfillBranchSearchNamesCommandHandler` with a platform-operator principal and the real `BranchRepository`, using batch size 1. The focused command `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore -m:1 --filter 'FullyQualifiedName~Branch_search_runs_against_postgresql_and_is_transactionally_isolated' --logger 'console;verbosity=minimal'` passed 1/1, exit 0, against the guarded loopback `SCRIPE_SHARED_SF_ORGCORE_TEST` database. It asserts one row is updated and has the current normalization profile; its enclosing transaction rolls back test data. This verifies command authorization and repository behavior on PostgreSQL. It does not prove the authenticated HTTP endpoint or a persistent one-time operator batch against existing rows; those remain open. No secrets or logs were written.
