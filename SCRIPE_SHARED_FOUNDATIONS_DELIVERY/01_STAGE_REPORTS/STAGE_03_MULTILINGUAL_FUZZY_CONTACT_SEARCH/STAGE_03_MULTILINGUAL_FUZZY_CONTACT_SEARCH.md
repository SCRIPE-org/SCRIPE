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

## Additional verification — 2026-10-17

| Check | Evidence | Scope and limitations |
|---|---|---|
| Core search/contact unit tests (active checkout) | `dotnet test SCRIPE-Backend/tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-restore --filter "FullyQualifiedName~Core.Application.Tests.Search"` — exit code **0**, **52 passed, 0 failed, 0 skipped** (97 ms test execution). | Run from `D:\01_PROJECTS\SCRIPE` on the nested `Feature/Party` checkout using SDK `11.0.100-rc.2.26504.105`, producing `net10.0` assemblies. This is not evidence for the isolated goal branch. It did not change project target frameworks and did not exercise a database, HTTP endpoint, or Party consumer. Build emitted preview-SDK, package-advisory, and EF1002 raw-SQL warnings. |
| Core search/contact unit tests (isolated goal branch) | `dotnet test tests/Core.Application.Tests/Core.Application.Tests.csproj -c Release --no-build --no-restore --filter "FullyQualifiedName~Core.Application.Tests.Search"` — exit code **0**, **148 passed, 0 failed, 0 skipped** (343 ms test execution). | Worktree `C:\Users\seifmoustafa\.codex\worktrees\shared-foundations-s1-2026-10-10\backend`, branch `codex/shared-foundations-s1-2026-10-10`, HEAD `d5fc2468b3393ff35d67cb2724342eb49dd89943`. Windows SDK `11.0.100-rc.2.26504.105` executed existing `net10.0` Release test assembly (timestamp 2026-10-14); no build or source changes. Database, HTTP endpoint, and Party consumer behavior were not exercised. |
| Phone normalization adoption | Current production-source call-site search finds the helper declaration but no `NormalizePhone` consumer. HRMS exercises email alias normalization; phone lookup remains unadopted. | Unit tests establish helper behavior only, not a module's persistent phone search or Party adoption. |

## Pagination contract review — status after Stage 284 (2026-10-20)

The original finding was that the 500-candidate bound could truncate fuzzy results without telling the picker. Stage 284 added the opt-in `MayHaveMoreResults` signal through `BranchRepository.GetFuzzyLookupPagedAsync`, `OrganizationBranchLookupProvider`, Core `PagedResult<T>`, and the frontend picker; its PostgreSQL saturation fact exercises 501 synthetic branches and the page-25/page-26 boundary. Therefore the **missing truncation signal is resolved and tested** for that bounded scenario. This does not remove or deprecate the original acceptance requirement.

The remaining API limitation is explicit: `TotalCount` is the count within the retrieved candidate window, not an exact count of all possible fuzzy matches. `MayHaveMoreResults` is conservative: it signals that the window may be incomplete, not that omitted fuzzy matches definitely exist. The Stage 284 test verifies the signal and capped result behavior, not an exact global fuzzy count.

Separate residual performance question from source review: Stage 113 already measured the pending-index fallback on PostgreSQL and verified that `(TenantId, CandidateIndexVersion)` participates in the index condition on a 5,001-row synthetic workload. That fixture had current-index rows, so it did not establish a hard database-work bound for a large pending-backfill population. Current source applies `BuildFuzzyCandidatePredicate` before `Take` (`BranchRepository.cs:162-176`); a large backlog can therefore require examining many pending rows before the result limit is met. Backlog-scale plan/rows-read behavior remains **UNVERIFIED**, and the one-time operator backfill is the intended retirement path. This is not a measured production regression or a tenant-isolation defect. Keep the compatibility fallback until backfill readiness has a tested operational contract.
