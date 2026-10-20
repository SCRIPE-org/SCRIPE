# STAGE 303 — Contact Duplicate Scoring Profile Version

**State:** COMPLETE for this bounded contract-verification slice; duplicate-search adoption remains PARTIAL.

**Actual stage scope:** Make the pure contact duplicate candidate scorer's ranking policy caller-configurable, bounded, and explicitly versioned; preserve the existing default order. This does not add a database query, production module consumer, identity decision, or Party implementation.

**Decisions and ownership:** `ContactDuplicateCandidateScoringPolicy` accepts a positive caller-owned version, category weights from 0 through 10,000, and a fuzzy-score floor at or above `MultilingualSearchMatcher.MinimumAcceptedScore`. Invalid policies fail closed. Default profile version 1 preserves the previous exact-contact → exact-name → prefix → token → fuzzy order. The owning module must keep a version stable for identical policy values and increment it when weights or threshold change; policies must come from trusted module configuration. The returned `ContactDuplicateCandidateMatch.ProfileVersion` identifies the selected ranking policy and is distinct from name, email, and phone normalization profile versions. `Core.Application.Search` owns the bounded, persistence-free contract; callers retain candidate retrieval, tenant/PBAC/FLS enforcement, field allowlists, disclosure policy, and any duplicate decision.

**Files and real code changes:** Current source inspected at `SCRIPE-Backend/src/Core/Core.Application/Search/ContactDuplicateCandidateScorer.cs` and `SCRIPE-Backend/tests/Core.Application.Tests/Search/ContactDuplicateCandidateScorerTests.cs`. The scorer applies caller weights and a stricter fuzzy threshold; emitted matches return the selected policy version. Tests cover custom ranking/version, fuzzy threshold behavior, and invalid policy rejection. Git metadata access for the nested backend repository is denied, so this report does not assert a complete diff or baseline provenance.

**Before → after behavior:** Ranking was fixed in Core, so a module could not choose its approved relative category priority or require stricter fuzzy matches. A caller may now provide bounded category weights and a stricter fuzzy floor, and receives that policy version with each result. Default behavior keeps the existing ranking. Match output still contains no candidate values or duplicate verdict.

**Production adopter / module impact:** OrganizationCore is the verified non-Party adopter of shared multilingual search/matching; it does not consume this contact duplicate scorer. The scorer has no production Party consumer. This slice does not claim duplicate suggestions are production-adopted.

**Security, architecture and Party compatibility:** The helper remains pure Core Application code and does not own module persistence or authorization. Party-owned source, UI, schema, and business rules were not changed. Its callers must authorize and bound the candidate set before scoring; the returned category must not be exposed without caller disclosure policy.

**PostgreSQL evidence:** Not applicable to this pure unit contract; no database was contacted.

**Other provider status:** SQL Server / Oracle: not applicable to this helper; no provider runtime verification is claimed.

**Build and test evidence:** From `D:\01_PROJECTS\SCRIPE\SCRIPE-Backend`, stable SDK 10.0.400, target `net10.0`:

```powershell
$env:DOTNET_CLI_TELEMETRY_OPTOUT='1'
dotnet exec 'C:\Program Files\dotnet\sdk\10.0.400\dotnet.dll' test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter FullyQualifiedName~ContactDuplicateCandidateScorerTests --logger 'console;verbosity=minimal'
```

**Result:** exit 0; dependency graph and test project compiled; 10 passed, 0 failed, 0 skipped, 56 ms. Existing output included NU1900 vulnerability-feed timeout warnings and unrelated EF1002/CS8981 warnings. The first sandboxed run aborted after the VSTest host could not connect to testhost within 90 seconds; the passing retry used local process IPC access. No full solution build was run.

**Known problems and unverified claims:** No production module invokes the duplicate scorer; its API is a reusable handoff contract only. Score-quality calibration, real duplicate-candidate retrieval, caller authorization, database performance, Party adoption, and provider behavior remain unverified or module-owned. No original acceptance gate is closed by this slice.

**Acceptance IDs closed / still open:** No goal-wide gate closed. `SEARCH-DUP-CANDIDATE` and Party adoption remain open; this slice adds caller-pluggable, bounded ranking policy and focused unit evidence only.

**Next stage dependencies and concrete owner actions:** Keep duplicate-candidate scoring opt-in. A consuming module must supply a tenant/PBAC/FLS-authorized, deterministic candidate set and add integration evidence before the scorer is represented as a live capability. Do not create an adopter in a module without an actual duplicate-discovery use case.
