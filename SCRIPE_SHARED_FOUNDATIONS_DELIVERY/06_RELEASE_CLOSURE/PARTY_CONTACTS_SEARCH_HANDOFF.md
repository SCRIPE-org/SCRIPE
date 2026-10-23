# Party Contacts Search Handoff

## Final closure status — 2026-10-21

The handoff is available; Party adoption is not complete. Current evidence shows an OrganizationCore PostgreSQL HTTP adopter (4/4 in Stage 310) and a separate HRMS email/IDN lookup adopter. Shared pure normalization/scoring helpers do not themselves authorize or retrieve Party records. Party remains responsible for its own tenant/PBAC/FLS predicates before ranking/counting/paging, persistence/index/backfill and provider migrations. Stage reports state no Party source was changed in the latest closure slices, but full Git provenance is unavailable, so global Party isolation remains **UNVERIFIED**. Do not treat this package as Party owner acceptance or feature certification.

**Status:** Shared search foundations exist; Party contact search is **not adopted**. Party remains the owner of Party selectors, query scope, field-level security, persistence, indexes, migrations, backfill and compatibility.

**Stage 307 evidence update (2026-10-20):** OrganizationCore's pending-index candidate prefilter was corrected after a 5,001-row PostgreSQL fixture showed that a common bigram could consume the bounded recency window and exclude the exact target. Candidate retrieval now requires at least one indexed n-gram match for each normalized query token, within the existing 256-term limit. The exact target is returned in the synthetic all-pending case; the fallback still scans the 5,000 non-matching pending rows (12.4 ms in that fixture). The OrganizationCore PostgreSQL acceptance class passed 8/8 and the full test project passed 288 with 5 provider-gated skips. This is OrganizationCore-specific evidence; it does not establish Party query performance or authorize Party adoption. Party still owns its own candidate retrieval, tenant/FLS predicates, persistence, and backfill. See [Stage 307](../01_STAGE_REPORTS/STAGE_307_ORGCORE_PENDING_FUZZY_CANDIDATE_RECALL_2026-10-20/STAGE_307_ORGCORE_PENDING_FUZZY_CANDIDATE_RECALL_2026-10-20.md).

**Stage 232 evidence update:** One OrganizationCore HTTP search fact passed **1/1, exit 0** on the approved API scratch. It covered Arabic and typo-tolerant branch-name results, hierarchy scoping before count/results, and permission denial. API startup logged a Finance migration conflict (`customer_invoices` already exists) and invoked PartyKernel migrations/seeding on the shared scratch. The final scratch migration state and whether any Party migration was applied are unknown; this run does not certify Party isolation or clean startup. No Party source was edited. The separate FLS-by-field HTTP fact was not run. See [Stage 232](../01_STAGE_REPORTS/STAGE_232_FINANCE_MIGRATION_AND_HTTP_ACCEPTANCE_CHECK_2026-10-17/STAGE_232_FINANCE_MIGRATION_AND_HTTP_ACCEPTANCE_CHECK_2026-10-17.md).

## What is available

- Core pure multilingual name normalization and bounded matching supports exact, prefix, token and bounded fuzzy categories. Inputs and candidate scoring are capped; profile/version checks fail closed for unsupported current matching. Fuzzy similarity is not identity proof.
- OrganizationCore owns a branch-name candidate index and demonstrates PostgreSQL-backed scoped fuzzy branch search. It is a module reference implementation, not shared persistence for Party.
- HRMS owns a narrow PostgreSQL email/IDN alias lookup through its registered HTTP/repository path. It applies its own email FLS and tenant query. It is not a general contact engine.
- HRMS does **not** currently model a staff phone number or region, and has no persisted phone search key or database-backed phone search. Core's `ContactSearchNormalizer.NormalizePhone` is a pure bounded helper that requires an explicit ISO region; it does not infer a country code, authorize access, query records, or establish identity. Adding HRMS phone lookup would require an HRMS-owned product field, persistence/index, migration and PBAC/FLS acceptance; no such feature is assumed here.
- `ContactDuplicateCandidateScorer` is a pure helper over caller-supplied normalized and already-authorized candidates. The caller can provide bounded category weights and a stricter fuzzy threshold under its own positive scoring-profile version; default profile 1 preserves the original order. Results include the selected scoring-profile version, separate from normalization versions. It does not retrieve, authorize, persist or merge records and has no production Party consumer.
- Generic Party entity lookup providers do not currently opt into query-scope search or field-safe by-ID resolution. Core rejects those calls before invoking the provider; this fail-closed behavior must remain until Party proves its own predicates.

## Required Party owner work before adoption

1. Decide whether the existing dedicated contact selector should adopt name fuzzy matching; preserve its contract unless a reviewed additive change is approved.
2. Apply Party tenant, permission and field allowlist predicates in Party-owned queries before matching, ranking, counting or paging. Prove foreign tenant, hidden-field, deleted/inactive and unauthorized-ID non-disclosure.
3. If fuzzy names are selected, persist a versioned derived index inside Party, keep canonical values unchanged, and define bounded/resumable backfill, rollback and provider migration under Party ownership.
4. Define Party-specific phone region/ambiguity behavior. Do not infer country codes or identity from normalized phone/email values. Keep legal/national identifiers exact-only with explicit field permission and masked output.
5. Define Party-approved candidate limits, rank thresholds, deterministic ordering, safe explanations and human review. Never auto-merge from a fuzzy score.
6. Run Party-owned PostgreSQL and SQL Server tests and Oracle when required for certification. Keep frontend intent-key reuse and per-attempt nonce rotation separately contract-tested.

## Evidence and limits

The handoff is based on:

- `../03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md`
- `../03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_API_AND_ADOPTION_GUIDE.md`
- `../01_STAGE_REPORTS/STAGE_166_SEARCH_POSTGRESQL_REVERIFICATION_2026-10-16/STAGE_166_SEARCH_POSTGRESQL_REVERIFICATION_2026-10-16.md`
- `../01_STAGE_REPORTS/STAGE_167_ORGCORE_SQLSERVER_PARITY_2026-10-16/STAGE_167_ORGCORE_SQLSERVER_PARITY_2026-10-16.md`
- `../01_STAGE_REPORTS/STAGE_175_HRMS_IDN_CONTACT_SEARCH_ADOPTER_2026-10-16/STAGE_175_HRMS_IDN_CONTACT_SEARCH_ADOPTER_2026-10-16.md`
- Stage 220 Party consumer compatibility tests: included in 87/87 targeted test result; no Party source change is reported.

Current branch and whole-worktree Git diff were not available because of the previously recorded nested Git metadata permission failure. Therefore the no-Party-change conclusion is supported by stage inventories and test scope, but whole-worktree Party isolation is not independently certified in this closure.


**Stage 310 evidence update (2026-10-20):** Following the OrganizationCore fuzzy candidate-recall fix, the real API lookup class passed 4/4 against the approved PostgreSQL scratch (exit 0, 2m17s). It includes bounded-result metadata, hierarchy/tenant/FLS lookup, resolve and operator backfill. This confirms only the OrganizationCore adopter path; Party has not adopted the shared contracts, and the Party owner still must implement its own query-before-count/page and field-safe projection gates. See [Stage 310](../01_STAGE_REPORTS/STAGE_310_ORGCORE_POSTGRESQL_HTTP_AFTER_RECALL_FIX_2026-10-20/STAGE_310_ORGCORE_POSTGRESQL_HTTP_AFTER_RECALL_FIX_2026-10-20.md).
## Final owner review status — 2026-10-21

The shared search handoff remains a contract/adoption guide, not evidence of Party production adoption. Stage records report no Party-owned source changes and include selected Party consumer compatibility checks. The full current branch diff was not captured in this bounded pass, so complete Party isolation is unverified pending owner-side Git export. Party retains ownership of its contact-domain semantics, provider query scope, tenant/FLS enforcement, indexes and migrations. No Party implementation work is included in this closure.

## Current source scope audit — 2026-10-22

The current source registers `PartyPersonLookupProvider` in PartyKernel Application DI (`SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Application/DependencyInjection.cs:27-28`). Its `SearchAsync` receives `EntityLookupScope` but calls `IPartyPersonRepository.GetPagedAsync(page, pageSize, search, ct)` without forwarding the scope (`PartyPersonLookupProvider.cs:44-59`). The repository builds its predicates, performs `CountAsync`, then applies `Skip`/`Take` (`PartyPersonRepository.cs:102-122`) without a scope argument. Core checks each returned row only after that query and rejects the whole page if any row is outside the resolved scope (`Core.Application/Services/EntityLookupRegistry.cs:179-213`).

This prevents the registry from returning an out-of-scope row or the repository's untrusted total count when a mismatch is detected. It does not meet the required query-before-candidate/count/page invariant: an out-of-scope match can affect candidate selection and cause a generic temporary-unavailable result. The exact runtime side-channel and current API reachability were not exercised in this checkpoint. Treat Party Person lookup scope as **OWNER-HANDOFF / NOT ACCEPTED FOR TENANT-SCOPED SEARCH** until Party adds its own scope predicate before count and paging and proves tenant/PBAC/FLS negative cases. Do not patch Party source from this Shared Foundations workstream.

The existing provider unit tests assert repository delegation and safe projection but do not prove query-level scope (`tests/PartyKernel.Application.Tests/Services/PartyPersonLookupProviderTests.cs`). This source finding is static inspection (E1); no Party tests or database were run for it in this checkpoint.

