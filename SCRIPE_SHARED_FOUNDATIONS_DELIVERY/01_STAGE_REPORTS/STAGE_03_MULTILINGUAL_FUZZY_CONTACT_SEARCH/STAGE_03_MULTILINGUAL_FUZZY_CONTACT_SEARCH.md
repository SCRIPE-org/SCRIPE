# Stage 03 — Multilingual Fuzzy Search and Party/Contacts Handoff

**Status:** Shared functionality and non-Party adoption are real; Party contact adoption and broader precision/provider gates remain owner-scoped.  
**Strict original DoD:** 2/37 (5%), unchanged.

## Implemented and adopted

| Capability | Current implementation and evidence | Boundary |
|---|---|---|
| Multilingual name normalization | Core `MultilingualSearchNormalizer` returns a versioned derived value and bounded tokens; `MultilingualSearchMatcher` provides deterministic exact/prefix/token/fuzzy categories. Current Stage 166 unit report records **44/44** normalizer/matcher/contact-normalizer tests. | Search keys do not alter canonical names or establish legal/person identity. Arabic equivalences remain conservative. |
| PostgreSQL fuzzy adopter | OrganizationCore `BranchRepository.GetFuzzyLookupPagedAsync` retrieves indexed tenant-scoped candidates, caps candidates at 500, ranks with the Core matcher, uses stable tie-breaking, and supports versioned terms/backfill. Stage 02 reran real PostgreSQL branch/fuzzy/FLS facts **2/2** on PostgreSQL 18.6. | This is an OrganizationCore branch lookup implementation; it is not Party contact search. Large-volume recall/latency distributions remain unmeasured. |
| Email/IDN adopter | HRMS `HrmsStaffLookupProvider` and owning repository support a narrow email/IDN alias lookup over a registered HTTP path. Stage 175 passes **1/1** against the guarded PostgreSQL scratch and verifies alternate IDN spelling, tenant isolation, and email-FLS count suppression. | Endpoint uses a contains-style query and has no indexed normalized email column per Stage 175; performance at realistic volume is unverified. No provider-specific Gmail aliases are introduced. |
| Contact helper | Core `ContactSearchNormalizer` defines email and region-aware phone keys; `ContactDuplicateCandidateScorer` scores only caller-supplied candidates. | The scorer does not retrieve or authorize records and has no production adopter. It is not a Party duplicate detector. Phone search has no non-Party database adopter. |
| Query performance | Stage 65 previously measured an index-only PostgreSQL candidate-term plan over 5,001 synthetic branches (single recorded 0.280 ms plan execution); Stage 113 records six PostgreSQL candidate/fallback plan assertions. | A single synthetic plan timing is not a p95, production-volume guarantee, or broad false-positive/false-negative benchmark. |

## Party ownership handoff

The Party handoff and adoption guide remain the implementation contract. Party-owned query predicates must enforce tenant, PBAC, hierarchy, and FLS before candidate selection, count, rank, paging, and by-ID resolution. Party decides whether to adopt name fuzzy search, phone region rules, duplicate-review thresholds, persistence/index/migration/backfill, and intent-key compatibility. Core fails closed for Party providers that do not assert the required query-scope and by-ID field-visibility behavior. No Party source, tests, migrations, database, or policy were changed.

## Remaining limits

The Foundation has a real non-Party search adopter, but `SEARCH-CONTACT` and `SEARCH-DUP-CANDIDATE` remain partial because contact-field lookup and duplicate-candidate retrieval require an owning adopter and field policy. Full labeled relevance corpus, larger multi-tenant query-plan/latency distribution, phone database search, broad API-provider matrix, SQL Server/Oracle runtime parity, and Party adoption remain open. Keep strict DoD at **2/37 (5%)**.
