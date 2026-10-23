# STAGE 121 — Enforce search scoring input budgets

**State:** COMPLETE for shared matcher input bounds; Stage 3 search acceptance remains PARTIAL.  
**Actual stage scope:** Enforce normalized text length and token-count budgets at the public shared matcher boundary, including direct `TryScore` callers.  
**Decisions and ownership:** Core owns only deterministic name normalization and scoring. Module adopters retain authorization, candidate selection, persistence, field policy, and result paging. No Party source or policy was changed.

**Files and real code changes:**

- `SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchMatcher.cs:25,64,215` — `TryMatch` rejects values longer than the normalizer's 256 UTF-16-unit limit. `TryScore` rejects more than 16 tokens, empty tokens, and token lists whose joined input exceeds 256 units before allocating rune arrays or the assignment matrix. XML docs now describe these fail-closed bounds.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/MultilingualSearchMatcherTests.cs:46` — added coverage for 17-token input, an overlong token, and an overlong `NormalizedSearchText.Value`. The existing profile mismatch test from Stage 120 remains in the same suite.

**Before → after behavior:** Direct calls to the shared scorer could previously score unbounded token arrays and a 257-character exact token. The new regression failed before the change. Now direct scoring and `TryMatch` enforce the same budgets as `MultilingualSearchNormalizer`, while valid normalized OrganizationCore inputs remain within those limits.

**Production adopter / module impact:** OrganizationCore remains the current production search adopter and bounds candidate retrieval to 500 rows before scoring. The change adds defense in depth for future consumers; it does not introduce another provider or database layer.

**Security, architecture and Party compatibility:** Prevents oversized token arrays and text from expanding scoring work through the shared API. No DI, query, DTO, endpoint, schema, provider-specific SQL, or Party behavior changed. Existing Party source was not edited; the shared method is public but Party's providers remain unadopted.

**PostgreSQL evidence:** No new database run was needed for this pure bound check. The current Stage 120 PostgreSQL rerun remains aborted at VSTest test-host startup without counts. Prior OrganizationCore PostgreSQL E3 acceptance is recorded in Stages 113–117; this stage makes no new PostgreSQL claim.

**Other provider status:** No SQL Server or Oracle runtime tests were run for this pure algorithm change. Existing SQL Server LocalDB search/backfill evidence remains Stage 117; Oracle remains unverified.

**Build and test evidence:**

- Before fix: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~Rejects_token_lists_outside_normalizer_budgets --logger 'console;verbosity=minimal'`; exit 1, **1 failed**. The first assertion showed the 17-token input was accepted.
- Core library build: `dotnet build src\Core\Core.Application\Core.Application.csproj -c Release --no-restore --verbosity:minimal`; exit 0, **0 warnings, 0 errors**.
- After fix: same focused test command; exit 0, **1 passed, 0 failed, 0 skipped**.
- Current Core application suite: `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj -c Release --no-build --logger 'console;verbosity=minimal'`; exit 0, **335 passed, 0 failed, 0 skipped**.

**Known problems and unverified claims:** The reference-suppressed MSBuild optimization (`BuildProjectReferences=false`) exited 1 without diagnostics and was discarded; the normal test invocation built and ran the test. This stage does not prove PostgreSQL query performance or Party adoption. Existing package advisories remain outside this slice.

**Acceptance IDs closed / still open:** No top-level DoD gate closed. `SRCH-01`, `SRCH-05`, and `SRCH-06` remain PARTIAL; profile agreement and pure input bounds now have current E2 unit evidence. Real contact search, broad relevance corpus, Party adoption, and current PostgreSQL rerun remain open.

**Next stage dependencies and concrete owner actions:** Continue with a justified search relevance/security acceptance gap. Keep candidate selection inside each module's authorized, bounded query; do not move Party identity or duplicate policy into Core.
