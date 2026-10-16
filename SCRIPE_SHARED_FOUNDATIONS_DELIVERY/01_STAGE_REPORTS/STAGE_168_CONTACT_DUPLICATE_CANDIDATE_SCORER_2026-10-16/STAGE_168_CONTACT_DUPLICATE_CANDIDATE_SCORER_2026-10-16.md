# Stage 168 — Bounded contact duplicate-candidate scoring primitive

**State:** PARTIAL — pure shared scoring capability implemented and unit-tested; no production contact-search consumer or Party adoption exists.

## Actual stage scope

Implement the missing candidate-scoring helper required by the shared-search objective without adding a database layer, Party model, module policy engine, or merge workflow. The helper accepts versioned normalized values and a candidate list already selected and authorized by the owning module.

## Decisions and ownership

The scorer is deliberately stateless and persistence-free. Owning modules remain responsible for tenant/PBAC/FLS predicates before candidate selection, approved field allowlists, candidate uniqueness/order, public explanation policy, thresholds, and human review. Exact email and phone matches are signals only; national/international phone equivalence is not inferred. Party source, tests, schema, database, and UI were not touched.

## Files and behavior

- `SCRIPE-Backend/src/Core/Core.Application/Search/ContactDuplicateCandidateScorer.cs`: adds `ContactDuplicateCandidateInput`, `ContactDuplicateCandidateMatch`, `ContactDuplicateMatchKind`, and `ContactDuplicateCandidateScorer.TryScore`. The caller supplies only authorized normalized values; the scorer accepts at most 200 candidates, returns at most 50 results (default 20), and ranks exact authorized contact signals before exact/prefix/token/fuzzy name signals. Each supplied candidate position is emitted once at most. The result contains only the caller-list index, coarse category, and 0–10,000 similarity score—no contact value, record identifier, match-field label, or duplicate verdict. Invalid/stale query profiles and unbounded requests fail closed; invalid candidate fields are ignored.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/ContactDuplicateCandidateScorerTests.cs`: adds coverage for deterministic rank categories/order, exact email semantics, exact region-scoped phone formatting, stale profiles, candidate/result bounds, and short-name typo rejection.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md` and `PARTY_CONTACTS_SHARED_SEARCH_API_AND_ADOPTION_GUIDE.md`: record the public API, caller-owned security boundary, limits, and lack of a live contact adopter.

## Before → after

Before this stage, Core exposed a versioned multilingual name normalizer/matcher and pure email/phone key helpers but no composition API for scoring a module-prepared set of contact candidates. After this stage, an owning module can pass its already-authorized candidates to a bounded scorer and receive coarse deterministic rank signals. The function does not retrieve candidates, authorize them, persist contact keys, assert identity, or merge records.

## Production adopter, architecture and Party compatibility

The current non-Party production adopter remains OrganizationCore branch-name search through `OrganizationBranchLookupProvider` and its own repository; it uses the shared multilingual matcher, not contact fields or this duplicate scorer. The new API is a Core.Application pure helper with no module references, EF, external package, DI registration, or persistence ownership. A future module must explicitly supply fields only after its own scope/FLS filtering. The API is not yet exercised by a production contact consumer, so `SEARCH-DUP-CANDIDATE` is PARTIAL and Party adoption remains owner-owned.

## Verification

| Check | Environment / command | Result |
|---|---|---|
| Focused Core search tests | Stable .NET SDK **10.0.400**, Release; `dotnet test D:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend\\tests\\Core.Application.Tests\\Core.Application.Tests.csproj -c Release --no-restore --filter 'FullyQualifiedName~ContactDuplicateCandidateScorerTests|FullyQualifiedName~ContactSearchNormalizerTests|FullyQualifiedName~MultilingualSearchMatcherTests|FullyQualifiedName~MultilingualSearchNormalizerTests' --logger 'console;verbosity=minimal'`; executed from a temporary directory containing a `global.json` pinned to SDK 10.0.400. | **PASS, exit 0:** 49 passed, 0 failed, 0 skipped; 55 ms test duration. The build compiled the Core/API/module reference graph. Existing Pkcs/Xml NU1902/NU1903 advisories were emitted. |
| First focused run | Same filter and SDK | **FAIL, exit 1:** 48 passed, 1 failed because the test expected a national-format number without the country code to match an international `+1` number. Corrected the test input to use the same digits with different formatting; the existing normalization contract intentionally does not infer national/international equivalence. |
| Database/provider tests | Not applicable to this pure helper | **NOT_RUN:** no database code or provider-specific behavior was added. Separate current OrganizationCore provider evidence is in Stages 166–167. |

No full Core suite was run in this stage. No dependencies or lockfiles changed. Build warnings were existing transitive cryptography package advisories; there were no compile errors.

## Known limits and next work

- No production module currently uses `ContactSearchNormalizer` for contact-table lookup or uses `ContactDuplicateCandidateScorer` in a live request. Do not present the helper as active Party search or duplicate detection.
- Candidate retrieval, query scope, field policy, index/backfill, public reason-code masking, confidence/threshold calibration, bilingual labeled candidate corpus, and Party runtime tests remain module-owned/open.
- The scorer's score is similarity, not a calibrated probability; no precision/recall claim is made.

| Acceptance | Result |
|---|---|
| `SEARCH-DUP-CANDIDATE` | **PARTIAL:** bounded shared scorer implemented and unit-tested; no production consumer or Party adoption. |
| `SEARCH-ADOPTER` | **PARTIAL:** OrganizationCore is a real non-Party name-search adopter; no contact-field adopter. |
| Strict original ledger DoD | **2/37 (5%)**, unchanged. |
