# Stage 112 — Mark empty OrganizationCore search keys as indexed

**State:** PARTIAL — code and runnable suite verified; PostgreSQL runtime proof for this change remains unavailable in this test process.

## Actual stage scope

Close a small search-index maintenance gap without changing the existing compatibility window for non-empty legacy branch names. Empty or malformed normalized names contain no candidate tokens, so the candidate-term projection now persists its current index marker even when the token list is empty. The fuzzy lookup migration fallback excludes branches whose canonical name is empty; those rows cannot match a non-empty query and should not be treated as pending candidates. The fallback remains enabled for non-empty legacy rows until the approved bounded operator backfill completes.

## Decisions and ownership

This is an OrganizationCore-owned derived search projection. No Core contract, Party policy, cross-module persistence, schema, migration, or configuration surface was added. The marker means “candidate projection evaluated for this profile,” including the valid empty-key case; it is not itself a query candidate.

## Files and behavior

- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/BranchSearchCandidateTerms.cs`: `BuildIndexTerms` now always returns `CurrentIndexMarker`, even for an empty token collection. Before this change, an empty key had no marker and could not distinguish “indexed but has no searchable tokens” from “not backfilled.”
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/Repositories/BranchRepository.cs`: the pending-index compatibility query excludes `Name == string.Empty`. Non-empty unindexed legacy rows still use the prior fallback, preserving the dual-read behavior.
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Search/BranchSearchCandidateTermsTests.cs`: added a unit assertion that an empty token list emits the marker.
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs`: the real-provider acceptance fact now inserts an empty-name branch and asserts the persisted marker. This assertion was compiled but its PostgreSQL fact did not run in this turn.

No Party source, tests, migrations, active Party workspace, or database was changed.

## Verification evidence

- **Build + runnable module suite:** `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore -m:1 --filter 'FullyQualifiedName!~Sql_server_migrations_and_fuzzy_branch_search_work_on_localdb' --logger 'console;verbosity=minimal'` from `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`; outside the restricted sandbox; exit 0; **277 passed, 0 failed, 7 skipped**, 284 selected; 257 ms. Release compilation completed with 0 errors. Existing NU1902/NU1903 advisories for `System.Security.Cryptography.Pkcs` 9.0.11 were emitted.
- The seven skipped facts were six PostgreSQL acceptance facts and one Oracle acceptance fact because their test connection variables were absent. The one SQL Server LocalDB fact was explicitly filtered from the successful run.
- **Unfiltered module suite:** exit 1; 277 passed, 1 failed, 7 skipped. The sole failure was the SQL Server fact refusing to proceed because `SCRIPE_ORGCORE_SQLSERVER_TEST` was unset; it did not reach a database assertion.
- **Focused unit suite:** `BranchSearchCandidateTermsTests`, Release, exit 0; 4 passed, 0 failed, 0 skipped. This focused invocation preceded the last repository-predicate guard; the final full runnable suite above compiled and exercised the final source.
- An in-sandbox VSTest attempt failed to connect to its testhost after 90 seconds before reporting test assertions. The process was confirmed gone; the outside-sandbox run produced the successful suite result above.
- PostgreSQL was not connected to. The test-process variable `SCRIPE_ORGCORE_POSTGRESQL_TEST` was absent. A safe local-target classification of the wrapped `.env.development` connection setting did not succeed, so the code's PostgreSQL fact—which validates the exact scratch database name and rolls back its transaction—was not invoked. Existing Stage 96 PostgreSQL results predate this change and do not count as its provider proof.

## Other providers and residual risks

SQL Server and Oracle runtime behavior for this code change are **NOT_RUN**. The non-empty legacy fallback still uses a query predicate followed by `Take(remainingCandidateCapacity)`; the result set is capped, but this does not prove database work is capped. Measure that fallback path against PostgreSQL and complete the operator backfill/cutover plan before claiming bounded SQL work for legacy data. This stage does not close a DoD gate.

## Acceptance disposition

`SRCH-01`, `SRCH-02`, `SRCH-05`, `SEARCH-FUZZY`, `SEARCH-ADOPTER`, and provider gates remain as recorded in the living ledger. Strict owner DoD remains **2/37 (5%)**. No enterprise-readiness claim is made.

## Next concrete actions

1. Establish the exact isolated PostgreSQL test connection in a process-scoped way without exposing credentials, then run the updated `Branch_search_runs_against_postgresql_and_is_transactionally_isolated` fact.
2. Measure the pending-index legacy fallback separately from the indexed candidate-term query; retain compatibility until an authorized bounded backfill completes.
3. Continue remaining non-Party acceptance gaps while preserving the Party handoff and provider-specific status.
