# Party Contacts Search Handoff

**Status:** Shared search foundations exist; Party contact search is **not adopted**. Party remains the owner of Party selectors, query scope, field-level security, persistence, indexes, migrations, backfill and compatibility.

**Stage 232 evidence update:** One OrganizationCore HTTP search fact passed **1/1, exit 0** on the approved API scratch. It covered Arabic and typo-tolerant branch-name results, hierarchy scoping before count/results, and permission denial. API startup logged a Finance migration conflict (`customer_invoices` already exists) and invoked PartyKernel migrations/seeding on the shared scratch. The final scratch migration state and whether any Party migration was applied are unknown; this run does not certify Party isolation or clean startup. No Party source was edited. The separate FLS-by-field HTTP fact was not run. See [Stage 232](../01_STAGE_REPORTS/STAGE_232_FINANCE_MIGRATION_AND_HTTP_ACCEPTANCE_CHECK_2026-10-17/STAGE_232_FINANCE_MIGRATION_AND_HTTP_ACCEPTANCE_CHECK_2026-10-17.md).

## What is available

- Core pure multilingual name normalization and bounded matching supports exact, prefix, token and bounded fuzzy categories. Inputs and candidate scoring are capped; profile/version checks fail closed for unsupported current matching. Fuzzy similarity is not identity proof.
- OrganizationCore owns a branch-name candidate index and demonstrates PostgreSQL-backed scoped fuzzy branch search. It is a module reference implementation, not shared persistence for Party.
- HRMS owns a narrow PostgreSQL email/IDN alias lookup through its registered HTTP/repository path. It applies its own email FLS and tenant query. It is not a general contact engine.
- HRMS does **not** currently model a staff phone number or region, and has no persisted phone search key or database-backed phone search. Core's `ContactSearchNormalizer.NormalizePhone` is a pure bounded helper that requires an explicit ISO region; it does not infer a country code, authorize access, query records, or establish identity. Adding HRMS phone lookup would require an HRMS-owned product field, persistence/index, migration and PBAC/FLS acceptance; no such feature is assumed here.
- `ContactDuplicateCandidateScorer` is a pure helper over caller-supplied normalized and already-authorized candidates. It does not retrieve, authorize, persist or merge records and has no production Party consumer.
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

