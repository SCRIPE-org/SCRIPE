# Party/Contacts shared lookup and search adoption guide

**State:** Integration guidance for the current shared contracts. This document does not mean Party has adopted fuzzy search. Party source and behavior remain owner-controlled.

## Current public contracts

The shared cross-module picker API is in `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs`:

- `IEntityLookupRegistry.SearchAsync(EntityLookupRequest, CancellationToken)` resolves the entity type, view permission, caller tenant scope, provider, bounded page request, and the provider's query-scope capability before returning results.
- `IEntityLookupRegistry.ResolveAsync(entityTypeKey, entityId, CancellationToken)` requires the provider's field-safe-resolution capability. Foreign, deleted, or unavailable rows must collapse to the same not-found result.
- `IEntityLookupProvider` is registered by each owning module and reads through that module's own repository/DbContext. It returns `EntityLookupRow` with `TenantId` for central defense-in-depth checks. It must enforce the same authorized scope inside its query before matching, counting, ranking, sorting, or paging.
- `EntityLookupScope` distinguishes an explicit tenant set from platform-wide authority. A missing tenant must never be interpreted as permission to search all tenants.
- `EntityLookupRequest` currently carries entity type, free-text search, page, and page size. It does not promise exact/prefix/fuzzy modes, scores, or reason codes.

The existing public pure name-search API is in `Core.Application.Search`:

- `MultilingualSearchNormalizer.TryNormalize` produces a bounded, versioned derived search value and tokens; canonical names stay unchanged. Current profile 3 preserves combining marks outside Arabic harakat and Latin accents. OrganizationCore reads profiles 3/2/1, dual-writes 3/2 during the bounded manual backfill window, and retains profile-2 rollback data. Profile-specific rules are documented in `PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md` and covered by Core and PostgreSQL acceptance tests.
- `MultilingualSearchMatcher.TryScore` provides bounded name-token typo scoring and enforces the normalized 256-character and 16-token budgets, including Unicode decomposition expansion. `TryMatch` adds the `Exact`, `Prefix`, `Token`, or `Fuzzy` category and score, applies the same input bounds, and fails closed unless both inputs use the current normalization profile only; legacy-normalized text remains retrieval-only. Fuzzy scoring rejects tokens that differ only by Arabic `ة/ه` or `ى/ي`. It is not identity proof, a duplicate decision, or a Party merge policy.
- `ContactDuplicateCandidateScorer.TryScore` accepts caller-prepared normalized values and a bounded list of already-authorized candidates (maximum 200). It ranks exact authorized email/region-scoped-phone signals before exact/prefix/token/fuzzy name signals and returns only the caller-list index, coarse category and score (maximum 50 results). It performs no retrieval, authorization, persistence, identifier handling, identity decision or merge. Every caller must enforce tenant/PBAC/FLS and field allowlists before candidate retrieval and before supplying contact values; returned categories are not automatically safe to expose. Stage 168's focused Core run passes 49/49 across the scorer and existing search normalization/matching tests. No production contact-search consumer uses this scorer yet.
- Current non-Party email adopters: `HrmsStaffLookupProvider` uses the shared email profile for full-email U-label/A-label domain aliases in `hrms.staff-member` lookup. Stage 175 verifies the registered HTTP path on PostgreSQL scratch: the alternate IDN spelling returns the tenant's one row despite a foreign-tenant duplicate, while an email-restricted caller receives zero rows and zero count. Identity user/admin lookup providers now pass the same bounded aliases through Identity-owned repository predicates (Stage 258); the current Release build passed, but the added assertions and PostgreSQL behavior remain unverified because the testhost did not connect. These are module-owned email lookup behaviors, not a general-purpose contact-search API; each module owns its search fields, FLS guard, tenant-scoped query, projection, and persistence. Neither enables phone equivalence or connects the duplicate scorer.
- OrganizationCore-only `BranchSearchCandidateTerms` is `internal` to OrganizationCore Infrastructure. It is not a shared persistence API. Each adopter owns its own indexed fields, candidate retrieval, migration, and backfill strategy.

## Security contract for a provider

Before opting into query-scope enforcement, a provider must resolve current authorization and put the tenant, visibility, active/deleted, permission, and any allowed-field predicates into the database query before it computes candidate matches or `COUNT`. Count and page must use the same predicate. Use `AsNoTracking`, narrow DTO projection, bounded search/page sizes, cancellation, and deterministic sorting with a unique tie-breaker. The registry's check of returned `TenantId` values is defense in depth; it cannot repair a leaked prefiltered count.

Before opting into field-safe by-ID resolution, the provider must check current permission/FLS before constructing any display label or secondary value. Return the same not-found result for missing, foreign, deleted, and unauthorized IDs. Do not search hidden fields and then hide only their rendered values: existence, count, ordering, score, and snippets can disclose the field.

The current Party Person and Organization generic providers do not opt into these capabilities. Core therefore rejects their generic search and resolution before invoking Party providers. Party's dedicated contact selector remains Party-owned and follows its own tenant and field policy. Do not bypass this fail-closed behavior by registering a shadow Core provider.

## Search behavior Party may opt into

OrganizationCore provides a proven narrow reference implementation for branch names. Its repository persists versioned name keys and module-owned candidate terms, selects tenant-scoped candidates in PostgreSQL, scores only a capped candidate set, filters authorization before ranking/count, and returns deterministic pages. Stage 117's 284-test dual-provider suite is historical, with one guarded Oracle test skipped. Stages 166–167 freshly pass the focused PostgreSQL branch-search transaction/fuzzy FLS facts (2/2 on PostgreSQL 18.6) and SQL Server LocalDB migration/fuzzy lookup fact (1/1). Stage 262 passes seven PostgreSQL acceptance facts and runs actual `EXPLAIN (ANALYZE, BUFFERS)` plans over 5,001 synthetic branches, asserting tenant-leading indexes for both indexed candidates and the legacy fallback. The report omits server version and numeric timings, so this proves plan selection and bounded-corpus behavior only; it does not establish representative production latency, Person/Organization correctness, Party authorization, or Oracle behavior.

Current shared name matching supports exact, safe token-boundary prefix, token, and bounded typo-tolerant scoring. Short tokens require exact equality; longer tokens allow a bounded one-edit match. Query and candidate must use the current normalization profile only; legacy-normalized text remains retrieval-only. Fuzzy scoring rejects tokens that differ only by Arabic `ة/ه` or `ى/ي`. The index retrieves candidates before scoring. Stage 38 adds bigrams for four- and five-rune tokens and trigrams for the broader vocabulary; the persisted `~cand-v2` marker identifies candidate-index format. The 500-candidate cap, short-query policy, result ranking calibration, and broad false-positive/false-negative corpus still need product-specific evidence.

The following are not provided as contact database search by shared Core and must not be implied by the name API:

| Capability | Current status | Party ownership requirement |
|---|---|---|
| Phone normalization/search | Pure shared normalization exists; no database-backed contact adopter | `ContactSearchNormalizer.NormalizePhone` is profile 1 and requires an explicit valid ISO region for a key; unresolved inputs remain keyless. Party/owning modules choose permitted fields, query scope, candidate policy, and persistence. No guessed country code or uniqueness/ownership inference. |
| Email/IDN normalization/search | Shared profile plus HRMS PostgreSQL-verified lookup (Stage 175) and Identity implementation (Stage 258, build-verified only) | `ContactSearchNormalizer.TryNormalizeEmail` is profile 1, preserves the local part, and supplies bounded U-label/A-label domain forms. HRMS applies aliases after its email FLS guard and searches through its tenant-filtered repository. Identity applies aliases through its own lookup repositories and existing FLS guard; its new regression assertions and provider runtime remain unverified. Other owners must choose permitted fields, query scope, persistence, and provider evidence; no provider-specific mailbox alias folding. |
| Legal/national identifiers | No fuzzy shared search | Exact-only, explicit field permission, masked output and privacy-safe logs. |
| Duplicate candidates | Shared pure scorer exists; no production consumer or Party adoption | `ContactDuplicateCandidateScorer.TryScore` supplies bounded coarse rank signals only. Party defines candidate query, permitted fields, thresholds, public explanation/reason codes, human review and any adoption. No automatic merge. |
| Explainable rank categories | Pure matcher categories exist; not exposed by `EntityLookupRequest` | `MultilingualSearchMatcher.TryMatch` returns Exact/Prefix/Token/Fuzzy and a bounded score. Any Party-specific explanation must be field-permission-safe and cannot reveal protected match reasons. |

## Recommended Party integration sequence

1. Keep the dedicated Party contact selector and canonical contact policies in Party. Decide whether Party wants name fuzzy behavior in that path; do not replace it with the generic picker simply to gain the Core matcher.
2. Add Party-owned repository contracts that accept a resolved `EntityLookupScope` or equivalent immutable authorization scope. Apply the scope and field allowlist in the SQL predicate before count, score, or page.
3. Add PostgreSQL negative tests for foreign tenant, platform-owned row, hidden-field match/count/rank, deleted/inactive rows, and by-ID non-disclosure. Add concurrency/tenant tests for any Party-owned derived index and backfill.
4. Opt into `EnforcesScopeInSearchQuery` only after query-level tests prove the scope. Opt into field-safe resolution separately, only after FLS-safe projection and indistinguishable not-found behavior are proven.
5. If Party adopts fuzzy names, call the pure normalizer/matcher explicitly and maintain a Party-owned versioned index. Preserve canonical names and Party's existing search contract until an additive behavior change is approved.
6. Treat phone, email, and legal IDs as separate Party-approved profiles. Similarity is a candidate signal, not identity equality; duplicate decisions remain human-reviewed.
7. Preserve frontend mutation `Idempotency-Key` semantics separately from per-attempt `X-Request-Nonce`. The current Venue booking intent lifecycle is covered by Stages 237–239: Stage 239's focused suites pass 69/69 across 9 files; the full Vitest regression passes 2,619/2,619 across 268 files; and the Next.js production build/typecheck passes with 144/144 static pages. See `01_STAGE_REPORTS/STAGE_237_FRONTEND_BOOKING_INTENT_SLICE_2026-10-18/STAGE_237_FRONTEND_BOOKING_INTENT_SLICE_2026-10-18.md`, `01_STAGE_REPORTS/STAGE_238_VENUE_CLICK_TO_BOOK_HOLD_EXPIRY_2026-10-18/STAGE_238_VENUE_CLICK_TO_BOOK_HOLD_EXPIRY_2026-10-18.md`, and `01_STAGE_REPORTS/STAGE_239_VENUE_PERSIST_HOLD_EXPIRY_2026-10-18/STAGE_239_VENUE_PERSIST_HOLD_EXPIRY_2026-10-18.md`. This evidence is Venue-specific; it does not prove every Party mutation caller, Party server-side durable replay, or Party contact-search adoption.

## Compatibility, migrations and operational controls

Do not access a Party repository or `DbContext` from Core, OrganizationCore, or another module. Party owns its read model, tenant-leading indexes, provider migrations, profile version, dual-read window, manual bounded backfill, rollback path, and deployment sequencing. Never rewrite canonical names as part of search migration. Backfill must be bounded and resumable, with observable processed/remaining counts and an operator-authorized route or command. Do not run it against an unknown/shared database.

For the frontend, keep the existing view → view-model → repository → service → `IApiService` data flow and module submodule ownership. Do not make direct HTTP calls in a view, add a global POST retry, or retry a mutation unless the server operation has verified idempotent semantics. A stable business intent key belongs to the mutation owner and is reused only for the same unchanged user intent; the transport nonce changes per attempt.

## Evidence and limits

- Current OrganizationCore Stage 38 provider proof: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_38_SHORT_TOKEN_FUZZY_CANDIDATE_RECALL_2026-10-14/STAGE_38_SHORT_TOKEN_FUZZY_CANDIDATE_RECALL_2026-10-14.md` and `05_EVIDENCE/stage38-orgcore-postgresql-tests.log`.
- Core fail-closed provider contract and Party ownership findings: `PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md`.
- Frontend idempotency and Axios evidence/limits: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/00_PROGRESS_DASHBOARD.md` and Stages 18–24.
- Current Venue frontend stable-key retry wiring and verification limits: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_214_VENUE_FRONTEND_RETRY_WIRING_2026-10-17/STAGE_214_VENUE_FRONTEND_RETRY_WIRING_2026-10-17.md`.
- No Party PostgreSQL test or Party frontend change was performed by this goal. Party's current generic provider remains unadopted and blocked by its owner-owned scope/FLS contracts.


## Current evidence references

- Current OrganizationCore PostgreSQL/SQL Server suite and Oracle skip: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_96_ORGCORE_POSTGRESQL_SQLSERVER_CURRENT_SUITE_2026-10-15/STAGE_96_ORGCORE_POSTGRESQL_SQLSERVER_CURRENT_SUITE_2026-10-15.md`.
- Current OrganizationCore dual-provider and search-profile guard evidence: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_117_ORGCORE_SQLSERVER_BACKFILL_VERSION_ACCEPTANCE_2026-10-15/STAGE_117_ORGCORE_SQLSERVER_BACKFILL_VERSION_ACCEPTANCE_2026-10-15.md` and `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_120_SEARCH_PROFILE_VERSION_GUARD_2026-10-15/STAGE_120_SEARCH_PROFILE_VERSION_GUARD_2026-10-15.md`.
- Shared matcher input budget enforcement: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_121_SEARCH_SCORING_INPUT_BOUNDS_2026-10-15/STAGE_121_SEARCH_SCORING_INPUT_BOUNDS_2026-10-15.md`.
- Current frontend complete Vitest suite: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_106_FRONTEND_FULL_VITEST_CURRENT_SUITE_2026-10-15/STAGE_106_FRONTEND_FULL_VITEST_CURRENT_SUITE_2026-10-15.md`.
- Current contact helper scope and limits: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_48_CONTACT_SEARCH_NORMALIZATION_2026-10-15/STAGE_48_CONTACT_SEARCH_NORMALIZATION_2026-10-15.md`.
- HRMS email/IDN contact-search adopter and PostgreSQL HTTP evidence: `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/01_STAGE_REPORTS/STAGE_175_HRMS_IDN_CONTACT_SEARCH_ADOPTER_2026-10-16/STAGE_175_HRMS_IDN_CONTACT_SEARCH_ADOPTER_2026-10-16.md`.



