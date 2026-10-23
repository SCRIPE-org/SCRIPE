# STAGE 151 — OrganizationCore search host guard and provider acceptance

**State:** COMPLETE for this bounded acceptance slice.

**Actual stage scope:** Keep the OrganizationCore PostgreSQL acceptance safe for loopback by default while permitting the owner-authorized development PostgreSQL host only through an explicit process-level allowlist. Re-run the real search/FLS acceptance and current OrganizationCore suite against the exact scratch database on PostgreSQL, plus the existing SQL Server LocalDB acceptance.

**Decisions and ownership:** The change is confined to the OrganizationCore acceptance test guard. It does not change production search behavior, the connection-selection code, or the approved database name. PostgreSQL target is the dedicated `SCRIPE_SHARED_SF_ORGCORE_TEST` scratch database on the development PostgreSQL server; SQL Server target is `SCRIPE_SHARED_SF_ORGCORE_SQLSERVER_TEST` LocalDB. Connection values were loaded privately from the root backend development environment, overridden only with these test database names, and never printed.

**Files and code changes:**

- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs`: add `SCRIPE_ORGCORE_POSTGRESQL_APPROVED_TEST_HOST`; `AssertApprovedConnection` keeps loopback accepted and requires exact host equality to the explicit process variable for non-loopback connections. The existing exact scratch database assertion remains mandatory.

**Before → after:** The PostgreSQL search facts already required `SCRIPE_SHARED_SF_ORGCORE_TEST` but rejected any configured non-loopback host before opening a connection. They now permit the explicitly allowlisted development host while continuing to reject unlisted hosts and any database other than the named scratch database.

**Production adopter / security:** The existing production adopter is `OrganizationBranchLookupProvider` backed by `BranchRepository.GetFuzzyLookupPagedAsync`. The provider checks `Branch.Name` FLS before search/resolve; the repository pushes authorized tenant scope into candidate selection before rank/count, and limits fuzzy candidates. No Party code, tests, migrations or data were touched.

**PostgreSQL evidence:** The dedicated scratch database was exercised through existing EF/Npgsql acceptance tests. A companion fact reports `context.Database.GetDbConnection().ServerVersion`; output confirms PostgreSQL **18.6**. The focused search/FLS fact `Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count` passes **1/1**. Its assertions cover deterministic exact/prefix/token/fuzzy ordering, tenant-scoped `TotalCount`, omission of another tenant's similarly named row, fail-closed restricted `Name` search with zero items/count, and restricted/foreign/platform/missing by-id non-disclosure with matching not-found code/message.

**Other providers:** SQL Server LocalDB acceptance ran as part of the full Release project. Oracle acceptance was skipped because no Oracle test connection variable was supplied; Oracle remains NOT_RUN.

**Build and test evidence:**

- Focused command, from `D:\01_PROJECTS\SCRIPE`: `dotnet test SCRIPE-Backend/tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count' --logger 'console;verbosity=minimal'` — exit 0; **1 passed, 0 failed, 0 skipped**. This compiled the updated test guard.
- Version-reporting command, from `D:\01_PROJECTS\SCRIPE`: the same project and Release configuration, filtered to `Branch_search_runs_against_postgresql_and_is_transactionally_isolated`, with `--logger 'console;verbosity=detailed'` — exit 0; **1 passed**, output `postgresql_server_version=18.6`.
- Full command, from `D:\01_PROJECTS\SCRIPE`: `dotnet test SCRIPE-Backend/tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-build --no-restore --logger 'console;verbosity=minimal'` — exit 0; **284 passed, 0 failed, 1 skipped, 285 total**. PostgreSQL and SQL Server LocalDB facts ran; the one Oracle fact was skipped. This full run preceded the final null-safe rewrite of the same test-host comparison; after that rewrite the updated test assembly compiled and both focused PostgreSQL facts passed **2/2**.
- Final focused command, from `D:\01_PROJECTS\SCRIPE`: `dotnet test SCRIPE-Backend/tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count|FullyQualifiedName~Branch_search_runs_against_postgresql_and_is_transactionally_isolated' --logger 'console;verbosity=detailed'` — exit 0; **2 passed, 0 failed, 0 skipped**, with version output `18.6`. The final test-guard source compiled without the prior nullable-host warning.
- The installed SDK reported preview .NET SDK 11.0.100-rc.2 while building `net10.0` tests. Existing Pkcs NU1902/NU1903 advisories and NU1900 vulnerability-feed connectivity warnings appeared. No package restore was requested.

**Known problems and unverified claims:** This does not establish broad production-scale recall/precision, search latency distributions, complete count/rank inference resistance across all fields and profiles, Party adoption, or Oracle behavior. No production defect was observed in the tested query path; the source is designed to scope before candidate matching/count, and this acceptance covers the branch profile only.

**Acceptance IDs closed / still open:** No broad gate closes. `SRCH-01`, `SRCH-03`, `SRCH-04`, `SRCH-05`, `SRCH-06`, `DB-PG`, and `DB-SS` remain PARTIAL; Party adoption remains separately owned and unverified; `DB-OR` remains NOT_RUN. Strict DoD remains **2/37 (5%)**.

**Party isolation:** No Party source, tests, migrations, contracts or workspace were modified.
