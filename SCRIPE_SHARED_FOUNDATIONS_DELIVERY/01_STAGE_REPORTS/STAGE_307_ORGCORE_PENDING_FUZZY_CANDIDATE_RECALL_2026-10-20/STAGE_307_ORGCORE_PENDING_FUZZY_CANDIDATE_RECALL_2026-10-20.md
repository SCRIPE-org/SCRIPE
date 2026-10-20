# Stage 307 — OrganizationCore pending-index fuzzy candidate recall

**State:** COMPLETE for the scoped PostgreSQL regression; backlog-scale pending-row performance remains PARTIAL.

**Actual stage scope:** Repair a reproducible miss in OrganizationCore fuzzy search while candidate-index backfill is pending, then verify the owning repository against the approved PostgreSQL scratch database.

**Decisions and ownership:** The fix remains in `OrganizationCore.Infrastructure`; Core normalization and scoring contracts are unchanged. Tenant and soft-delete predicates remain applied before candidate scoring. The query-term budget remains the existing `BranchSearchCandidateTerms.MaximumQueryTerms` (256). No Party code, contracts, migrations, or database were touched.

**Files and real code changes:**

- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/Repositories/BranchRepository.cs` — changed the pending-index prefilter from one flat OR across every query n-gram to an AND of per-token OR groups. Each normalized query token must now contribute at least one candidate n-gram before the existing bounded candidate window and in-memory `MultilingualSearchMatcher` run. Terms are capped at 256 across groups.
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs` — retained the 5,001-branch pending-index regression and captured the fallback query plan before its result assertion so a failure exposes result and plan evidence.
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCoreSqlServerAcceptanceTests.cs` — made the four existing LocalDB acceptance facts conditional on the explicit approved connection environment variable. Their assertions are unchanged; absent SQL Server infrastructure is now reported as skipped instead of four setup failures.

**Before → after behavior:** The prior flat OR let the common `ai` bigram from `cairo` admit unrelated `Training Facility` rows. PostgreSQL returned 5,001 pending candidates to the fallback query; the recency-ordered 501-candidate window then omitted the exact target before application scoring, and the acceptance assertion returned 0 instead of 1. The revised predicate requires candidate n-gram overlap for every normalized query token, excluding rows that match only one common fragment. The same 5,001-row fixture now returns the exact target.

**Production adopter / module impact:** OrganizationCore branch lookup is the exercised non-Party adopter. No API DTO or Party/Contacts contract changed.

**Security, architecture and Party compatibility:** The expression is composed in the owning Infrastructure repository with EF/LINQ and existing provider-translatable `string.Contains` expressions. The existing authorized tenant-ID set, `NotDeletedSpec`, bounded candidate window, deterministic ordering, and final shared matcher remain in place. Party remains untouched.

**PostgreSQL evidence:** Verified the API `.env.development` source was loopback PostgreSQL with configured database `SCRIPE_SHARED`; only the in-memory test connection changed the database name to the already approved `SCRIPE_SHARED_SF_ORGCORE_OUTBOX_TEST`. No connection string was printed. The test uses the OrganizationCore context, applies its migrations, and rolls back synthetic fixture writes. The current invocation did not print an engine version; prior delivery evidence records PostgreSQL 18.6 on this local service, but this report does not claim a fresh version read.

- Pre-fix regression: **0 passed / 1 failed**, exit 1; `Expected: 1, Actual: 0` on the pending-search result. The failing fallback plan scanned 5,001 rows and returned the broad n-gram candidate set.
- Post-fix focused acceptance: **1/1 passed**, exit 0, .NET SDK 10.0.400, `net10.0`.
- Post-fix OrganizationCore PostgreSQL acceptance class: **8/8 passed**, 0 failed/skipped, exit 0, using the same approved scratch.
- Post-fix full OrganizationCore test project: **288 passed, 0 failed, 5 skipped**, exit 0. Four SQL Server LocalDB facts skipped because `SCRIPE_ORGCORE_SQLSERVER_TEST` was unset; one Oracle fact skipped because `SCRIPE_ORGCORE_ORACLE_TEST` was unset. No SQL Server or Oracle runtime certification is claimed.
- Post-fix detailed plan run: **1/1 passed**, exit 0. On 5,001 synthetic branches, the indexed candidate-term query used `IX_BranchSearchTerms_tenant_id_profile_version_term_branch_id` (308 rows, 0.541 ms plan execution); repository search elapsed 155.872 ms. The all-pending compatibility query returned 1 row and filtered 5,000 rows with a PostgreSQL sequential scan (12.400 ms plan execution).

**Commands and environment:** Working directory `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`. Tests were invoked with the stable SDK explicitly, because plain `dotnet` selected installed .NET SDK 11.0.100-rc.2.26504.105. The test project targets .NET 10. The successful class command was:

```powershell
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore -m:1 --filter 'FullyQualifiedName~OrganizationCorePostgreSqlAcceptanceTests' --logger 'console;verbosity=minimal'
```

The focused run used the same command with `--filter 'FullyQualifiedName~Fuzzy_candidate_query_uses_tenant_leading_postgresql_index'`. One detailed no-build rerun captured the plan metrics above. The full-project command was the same invocation without `--no-build` or a filter. NU1900 vulnerability-feed timeouts appeared on build-enabled runs; they did not prevent compilation or the passing assertions. An unpinned .NET 11 preview attempt exited without usable test evidence and is not counted.

**Other provider status:** SQL Server and Oracle runtime acceptance was not run because their approved targets were not configured. The four SQL Server facts and one Oracle fact now skip explicitly in that condition. The LINQ predicate uses provider-translated string and boolean expressions, but cross-provider behavior is not certified by PostgreSQL evidence. Existing provider evidence remains historical and scoped to its recorded source.

**Known problems and unverified claims:** The pending-backfill path still scans the pending subset; in the synthetic all-pending case PostgreSQL chose a sequential scan of 5,001 rows. The measured 12.400 ms is only this fixture and is not a production-scale bound. The one-time operator backfill remains necessary to move legacy rows into the candidate index before release; this stage does not claim backlog-scale performance certification. Search recall beyond the tested three-token English fixture and other provider runtimes remains unverified.

**Acceptance IDs closed / still open:** No historical 37-gate item is promoted. This stage closes the specific OrganizationCore pending-index exact-result regression in the tested PostgreSQL fixture. Backlog-scale work bounds, full multilingual/fuzzy security matrix, SQL Server/Oracle runtime parity, Party adoption, and other goal requirements remain open.

**Next stage dependencies and concrete owner actions:** No owner action is required for this source correction. Keep the approved manual OrganizationCore search-index backfill in the release runbook and verify it has completed for existing rows before relying on steady-state indexed search.
