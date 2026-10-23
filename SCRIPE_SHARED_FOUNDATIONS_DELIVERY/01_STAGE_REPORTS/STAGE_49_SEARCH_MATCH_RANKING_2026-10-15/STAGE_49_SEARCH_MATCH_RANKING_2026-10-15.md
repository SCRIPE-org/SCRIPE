# STAGE 49 — Search Match Ranking

**State:** PARTIAL

**Actual stage scope:** Add explicit relevance classes to the existing multilingual matcher and apply them in OrganizationCore branch search. Verify the ranking through the existing PostgreSQL-backed adopter test. No HTTP endpoint or Party code changed.

**Decisions and ownership:** Search match classification is a pure Core.Application concern. OrganizationCore retains candidate retrieval, persistence and deterministic tie-breaking. The classification does not authorize a candidate or bypass lookup scopes.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchMatcher.cs`: classifies a previously accepted candidate as exact, bounded prefix (minimum four Unicode runes and a word boundary), token or fuzzy, returning a bounded score.
- `SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Infrastructure/Persistence/Repositories/BranchRepository.cs`: orders by classification and score, then existing stable creation-time and ID keys.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchMatcherTests.cs`: ten category, boundary and short-prefix cases.
- `SCRIPE-Backend/tests/OrganizationCore.Application.Tests/Persistence/OrganizationCorePostgreSqlAcceptanceTests.cs`: asserts exact, prefix, token and fuzzy ordering through the real lookup registry, OrganizationCore provider and repository.

**Before → after behavior:** Accepted fuzzy candidates previously had no explicit relevance category. Search now places exact matches first, followed by qualifying prefixes, token matches and fuzzy matches; ties remain deterministic. Existing candidate admission/scoping happens before this ordering.

**Production adopter / module impact:** OrganizationCore branch search is the real non-Party adopter. Party remains untouched and its existing generic lookup remains fail-closed pending Party-owned scope/FLS work.

**Verification evidence:**

| Command | Result |
|---|---|
| `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore --filter FullyQualifiedName~MultilingualSearchMatcherTests --logger "console;verbosity=minimal" -m:1` | 10 passed, 0 failed, 0 skipped. |
| `dotnet test tests\OrganizationCore.Application.Tests\OrganizationCore.Application.Tests.csproj --no-restore --logger "console;verbosity=minimal" -m:1` | 273 passed, 0 failed, 0 skipped. PostgreSQL facts enabled on PostgreSQL 18.6, dedicated `SCRIPE_SHARED_SF_ORGCORE_TEST`; connection was process-scoped and redirected only after verifying the configured source database was loopback `SCRIPE_SHARED`. |

The PostgreSQL suite initially had one failing fixture assertion because a fuzzy query matched an additional newly-created fixture. The test query was narrowed to isolate its intended fixture; the complete suite then passed. The source change was not altered to mask the failure.

**Residual risks / not proven:** No representative multilingual recall/false-positive corpus, load benchmark, PostgreSQL query-plan evidence, persistent operator backfill, SQL Server/Oracle runtime proof, HTTP host composition or Party adoption. Prefix and fuzzy ranking does not establish production relevance quality.

**DoD disposition:** No gate promoted. Overall remains **2/37 (5%)**.
