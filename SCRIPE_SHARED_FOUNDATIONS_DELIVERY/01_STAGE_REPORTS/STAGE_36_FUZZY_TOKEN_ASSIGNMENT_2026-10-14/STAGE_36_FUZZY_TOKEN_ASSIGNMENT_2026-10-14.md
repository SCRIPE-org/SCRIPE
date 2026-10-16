# Stage 36 — Fuzzy Token Assignment

**State:** COMPLETE for the bounded matcher defect; PostgreSQL candidate-query behavior remains unverified.

**Actual stage scope:** Correct multi-token fuzzy matching when greedy token-to-candidate assignment rejects a valid one-to-one match.

**Decisions and ownership:** Matching remains a pure Core.Application text-scoring primitive. Tenant and authorization filtering remain the owning repository's responsibility before candidate retrieval, ranking, and count. The fix does not add a new search abstraction or alter Party contracts.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchMatcher.cs`: replaces greedy per-token selection with a maximum-weight one-to-one assignment. The existing profile token budget caps each side at 16 tokens, keeping the rectangular Hungarian assignment bounded. Existing per-token edit rules and 7,000 minimum threshold are preserved.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchMatcherTests.cs`: adds a two-token counterexample where an exact greedy choice consumes the only candidate for the second query token; the globally valid assignment scores 7,500.

**Before → after behavior:** For query tokens `abcd`, `abce` and candidate tokens `abcd`, `abxd`, greedy assignment selected exact `abcd` for the first token and then rejected the second. The matcher now chooses `abxd` for the first and `abcd` for the second, accepting the valid match at the existing threshold. Single-token Arabic/English typo behavior, short-token exactness, and distinct-token requirements remain covered.

**Production adopter / module impact:** OrganizationCore's branch search is the current non-Party adopter. No persistence, API, database, or module-owned search contract changed.

**Security, architecture and Party compatibility:** Scoring operates only on candidates already retrieved by module-owned authorized queries. It does not broaden candidate retrieval, tenant scope, count, or projections. Party source and tests were untouched.

**PostgreSQL evidence:** No PostgreSQL assertions ran. OrganizationCore PostgreSQL facts remain skipped in the full project run; the separate live attempt is blocked before assertions by the VSTest testhost startup failure recorded in Stage 35 evidence.

**Other provider status:** This pure algorithm is provider-independent; no SQL Server/Oracle query translation claim is made.

**Build and test evidence:**

- `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj --no-restore -c Debug --filter "FullyQualifiedName~MultilingualSearchMatcherTests" --logger "console;verbosity=normal"` — exit 0; build succeeded; 5 passed, 0 failed, 0 skipped. Build emitted six existing `CS8981` migration-class naming warnings from Integrations provider migrations; no errors.
- `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj --no-build --no-restore -c Debug --logger "console;verbosity=minimal"` — exit 0; 304 passed, 0 failed, 0 skipped.
- `dotnet test tests/OrganizationCore.Application.Tests/OrganizationCore.Application.Tests.csproj --no-build --no-restore -c Debug --logger "console;verbosity=minimal"` — exit 0; 266 passed, 0 failed, 4 PostgreSQL facts skipped.
- Sanitized command results are in `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/05_EVIDENCE/stage36-fuzzy-token-assignment.log`.

**Known problems and unverified claims:** Candidate-generation recall, PostgreSQL query execution, broad relevance/false-positive corpus, and representative performance remain open. This stage does not claim fuzzy-search platform acceptance.

**Acceptance IDs closed / still open:** No gate closed. `SRCH-06` remains PARTIAL; `SRCH-01` remains PARTIAL; strict overall DoD remains 2/37 (5%).

**Next stage dependencies and concrete owner actions:** After testhost startup conditions change, run the existing OrganizationCore PostgreSQL fuzzy/security facts, including same-name cross-tenant isolation. Continue with locally executable stages while avoiding unchanged VSTest retries and all Docker/Redis runtime attempts.
