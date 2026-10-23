# Stage 166 — Search unit and PostgreSQL acceptance re-verification

**State:** Focused current-source verification passed. No code changes made.

The restricted test runner could not connect to VSTest testhost in Stage 164. The owner-authorized same focused checks were then run outside that process sandbox, using stable .NET SDK 10.0.400. Both test hosts started normally, so the prior timeout is resolved for these exact checks.

| Check | Command/scope | Result |
|---|---|---|
| Core search unit tests | `dotnet test <Core.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~MultilingualSearchNormalizerTests\|FullyQualifiedName~MultilingualSearchMatcherTests\|FullyQualifiedName~ContactSearchNormalizerTests' --logger 'console;verbosity=minimal'` | **PASS, exit 0:** 44 passed, 0 failed, 0 skipped; 53 ms test duration. |
| PostgreSQL branch-search transaction fact | `Branch_search_runs_against_postgresql_and_is_transactionally_isolated` | **PASS:** reports PostgreSQL **18.6**. |
| PostgreSQL fuzzy search/FLS fact | `Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count` | **PASS.** |
| Combined OrganizationCore filter | `dotnet test <OrganizationCore.Application.Tests.csproj> -c Release --no-build --no-restore --filter 'FullyQualifiedName~Branch_search_runs_against_postgresql_and_is_transactionally_isolated\|FullyQualifiedName~Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count' --logger 'console;verbosity=detailed'` | **PASS, exit 0:** 2 passed, 0 failed, 0 skipped; 6.355 seconds total. |

The PostgreSQL connection was derived privately from the backend development environment and changed in process memory to the exact guarded scratch database `SCRIPE_SHARED_SF_ORGCORE_TEST`; the original configured database name was explicitly excluded. Credentials and connection values were not emitted. The tests use the existing production OrganizationCore context/repository and their test-owned transactional fixture. No Party source or test was changed. These facts establish selected branch search, transaction isolation, ranking, tenant filtering, and FLS behavior only; they do not establish the entire search acceptance matrix, production-scale performance, contact search adoption, Party policy, or Oracle compatibility.

| DoD | Current |
|---|---:|
| Strict acceptance gates passed | **2/37 (5%)** |
| Core multilingual/contact normalization and matcher unit cases | **PASS, 44/44** |
| OrganizationCore PostgreSQL search/FLS acceptance | **PASS, 2/2 on PostgreSQL 18.6** |

Earlier Stage 164 restricted-run failures remain accurate historical attempts, but are superseded for these focused facts by this successful run. `SRCH-01`, `SRCH-04`, `SRCH-05`, and provider-wide search gates remain PARTIAL.
