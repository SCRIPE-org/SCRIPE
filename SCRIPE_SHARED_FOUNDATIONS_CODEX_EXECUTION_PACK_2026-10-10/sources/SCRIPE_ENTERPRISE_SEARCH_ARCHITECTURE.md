# Enterprise search architecture

> Read-only architecture audit · 10 October 2026 · Proposed design, not implementation approval.
> Repository: D:/01_PROJECTS/SCRIPE. Evidence is static source inspection (E1); no builds, tests, databases, migrations, Git mutations, cloud execution, or external prompt enhancement. Refreshed reports live outside the repository. Prior audit findings were revalidated against current source on 10 October. Existing tests are identified, not claimed passing.

## Evidence and target

Safe lookup already exists in Core.Application/Abstractions/IEntityLookupRegistry.cs:33,66,78 and Services/EntityLookupRegistry.cs:40,93,214,328. Extend this seam. PartyPersonSearchSpec.cs:15-20 and ContactPointSearchSpec.cs:15-18 are lower/contains predicates; bilingual fields in Entitlements use collation-dependent Contains/LIKE. No reusable Unicode/fuzzy normalization or relevance contract identified. Exact provider behavior remains unverified.

Party contact/search recommendation in SCRIPE_Party_CRM_EXECUTION_READY_RC2_2026-10-08/04_PARTY/PARTY_CONTACT_SEARCH_DECISION_MINIMUM_RC2.md is proposed policy, not approval of schema/algorithm. Preserve original identity values and Party ownership.

## Contracts and security

Existing simple EntityLookupRequest remains backward compatible. Add bounded query text, normalization profile/version, allowlisted filter/sort descriptors and optional search-mode options through additive contracts. Existing PagedResult has a max100 metadata clamp; validate before query execution and clamp in every adapter. Bound query length, token count, wildcard expansion, candidate count and runtime/cancellation. Reject unsupported sorts/filters with existing Result errors.

Permission/data scope must enter every query branch BEFORE candidate selection, count, rank and pagination. Registered target permission and module provider remain authoritative. Post-filter row defense stays, but prefilter TotalCount must not expose excluded population. Unsupported Own scope must fail closed until a module supplies an ownership predicate. By-id lookup returns indistinguishable deleted/foreign/out-of-scope not-found. Public IDs follow existing secure-ID serialization; never expose raw internal GUIDs merely because the shared item uses them.

Search only fields the caller is allowed to use. Removing a protected value from the final JSON does not prevent inference through matching, ranking, snippets or counts. Exact protected identifiers require explicit policy/permission; restrict match explanations to authorized fields. Return purpose-specific narrow DTOs, mask contact disambiguators only where permitted, and avoid DOB/minor flags in general pickers. Every module owns searchable field allowlists.

## Versioned normalization

Use pure deterministic normalization profiles in Core Application; original canonical strings remain untouched. Ingestion and query use the same version. Canonical Unicode composition and compatibility folding are distinct choices: default conservative canonical normalization; enable compatibility folds only in approved search profiles. Trim/collapse whitespace, deterministic token boundaries, invariant English case policy. Remove Arabic combining marks and tatweel for derived name search keys, fold Arabic-Indic and Eastern Arabic-Indic digits, and explicitly approve Alef variants. Test ى/ي policy; never silently equate ة/ه or use name search equivalence as legal identity equality. Preserve original Arabic/English spelling for display.

Do not stem human names by default. Typo tolerance suggests candidates, never merges identities. Normalize names separately from opaque typed identifiers. Phone requires explicit country context and validated region-aware parsing; absent context yields an unresolved/raw alternative, not an invented country code. E.164 formatting does not establish ownership/uniqueness. Email preserves original, canonicalizes domain with documented international-domain handling, and makes local-part case policy explicit; no provider-specific dot/plus rewriting by default. Shared contact does not imply same Person.

A maintained phone parser may be justified later by correctness needs, but do not add a dependency speculatively; evaluate repository capabilities and golden corpus first. Define collision examples, Unicode confusables policy, length limits and normalization version in specifications.

## Minimal query strategy

Use module-owned derived normalized columns/read models, tenant-leading indexes and provider-compatible EF expressions. Begin with exact normalized identifier/contact and normalized name prefix, then bounded token/phrase candidates. Original ToLower().Contains and leading-wildcard LIKE often lose conventional index seek benefits; measure actual plans instead of assuming speed. Escape literal LIKE wildcard input; SQL parameterization alone does not make %/_ literal. Respect each provider's escape syntax/translation through tested adapter primitives.

Module-owned relevance buckets: exact authorized identifier/contact > exact name > prefix > token/phrase > bounded typo candidate. Choose actual weights through labeled data. Deduplicate candidates before scoring. Stable order is score descending plus documented module secondary key plus unique Id. Never paginate candidates before final scoring and claim globally correct relevance. Bounded in-memory edit distance may rank a small authorized candidate set; disclose bounded recall rather than scan whole tenant tables. Short queries get stricter modes. Retain offset paging initially with unique ties; offer optional keyset cursor for deep paging, bound to tenant/scope/query/profile/sort. Deterministic order does not promise a stable snapshot under concurrent writes; define consistency expectations.

Count and page share authorized predicate; optional count-free hasMore avoids costly counts for large searches. Project in SQL using AsNoTracking. Read-model updates occur in owning module transaction, or via module outbox with explicit eventual-consistency lag. Delete/merge/permission changes must remove stale searchable visibility; authorization must still run at query time.

| Approach | Benefit | Cost / decision |
|---|---|---|
| Existing substring baseline | No schema, backward compatible | Collation variation and scans; preserve while migrating, no typo/Unicode claim. |
| Derived columns + exact/prefix/token EF | Simple, three-provider direction, explainable | Backfill/index costs and measured token candidate limits; preferred first measured pilot. |
| Bounded application fuzzy | No engine dependency | Limited recall/CPU; only after scope/candidate cap. |
| Provider native full text adapter | Better text scale where measured | Three distinct semantics/indexing/DDL; optional adapter, parity contract tests required. |
| External search engine | Specialized scale/quality | Operations, tenant ACL, async lag, cost and data replication; deferred until measured needs justify. |
| PostgreSQL-only trigram | Useful specialized fuzzy index | Violates universal baseline parity; never mandatory default. |

Oracle empty-string-as-null, Unicode length/index limits, SQL Server collations and PostgreSQL case/order must be tested. Provider support in DatabaseExtensions.cs:404,431,461 is configuration evidence, not result equivalence or performance proof.

## Schema, rollout and acceptance

Future module-owned normalized fields/profile version/indexes require owner-approved three-provider migrations and resumable backfill; none now. Dual-read or compatibility fallback during backfill; do not mix normalization versions silently. Pure normalization adds no schema; indexed persistent search does. Build indexes only after representative tenant sizes and write costs measured. Set p95 latency/recall targets from baseline workload before accepting thresholds; do not invent enterprise throughput.

Tests: EN/AR golden corpus, canonical equivalence, diacritics/tatweel/digits, harmful collisions, phone region/malformed input, email case/Unicode, exact/prefix/token/typo ranking, literal wildcard, scope/count/PII negative tests, stable ties and internal page bound, query cancellation, all three engine translations/plans, normalization-version backfill, stale read models and permission revocation. Start with pure normalization specifications and scope/pagination contract tests; Party pilot waits for active owner reconciliation.


## Current-source reconciliation — 10 October 2026

This section supersedes narrower or ambiguous descriptions in the 9 October audit. No implementation was performed.

- **Tenancy:** BaseDbContext.cs:343-345 uses an explicit global-availability flag; :371-372 otherwise strictly matches tenant. PartyKernelDbContext.cs:43-45 applies this base filter, and PartyPerson has no global flag. Comments in PartyPersonLookupProvider.cs describing null-tenant rows as available to all tenants are stale. Preserved prefilter TotalCount is a conditional shared-seam risk, not a demonstrated Party Person leak. Keep scope-before-count as the contract.
- **Normalization already exists:** Identity.Application/Queries/Auth/DiscoverWorkspacesQueryHandler.cs:66 trims/lowercases email; Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:907,916-917 normalizes login email/username; Identity.Infrastructure/Services/TenantProvisioner.cs:235 normalizes admin email. These are module-specific, not an identified versioned multilingual/contact search foundation. Missing claims concern that foundation, not all English/email normalization.
- **Worker coordination exists:** Core.Infrastructure/BackgroundJobs/NativeRecurringJobService.cs:141-146 acquires a ten-minute job lock. Default lock provider remains InMemory (Core.Infrastructure/DependencyInjection.cs:414-422); Redis release is token-owned but lacks renewal/fencing. Outbox publish-before-mark remains at least once even when the scheduler is serialized.
- **Receipt scope:** PartyPersonCreateReceiptRepository.cs:10-13 has an explicit tenant predicate plus ambient query filters; a supplied tenant cannot override absent/mismatched ambient scope. Venue BookingIdempotencyRecordRepository.cs:20 relies on ambient scope for operation/key search. New contracts must require trusted key tenant equals adapter ambient tenant.
- **Auth refresh differs from fresh retry:** frontend api.service.ts:204-208 preserves an already-present intent key; :263,282,301 reuses originalRequest for 401 replay, refreshing nonce/timestamp. A fresh unkeyed invocation gets a fresh business key. POST/PUT retry wrappers :723-731 create fresh calls and lack explicit key-header input; no outside callers found.
- **Test fidelity:** PartyRepository.test.ts:355-370 invokes createPerson once. It proves key forwarding, not stable keys across actual retry attempts. Contact test :123-155 is also single execution. Required new tests must perform two attempts and response-loss/replay.
- **Dialog lifecycle:** CreatePersonDialog.tsx:63-65,87-94,123,144 retains draft/key on backdrop/Escape; PartyDirectoryView.tsx:580-586 renders it unconditionally and core/ui/dialog.tsx:11 uses Radix Root. This is a confirmed lifecycle distinction; preserving drafts may be intentional. Changed payload following ambiguous failure still requires an explicit intent policy.
- **Tooling:** SCRIPE-Dev-Tools/scripe.js is absent. SCRIPE-Dev-Tools/scripe-cli/package.json:6-7 names dist/bin/scripe.js, :10 build tsc, :13 vitest run. No CLI build/runtime availability established. Future commands must use verified actual entry points.
- **Adjacent audit risk:** Core.Infrastructure/Persistence/AuditableEntityInterceptor.cs:33-43,88-94,149-157 logs before owning mutation commits. AuditService.cs:187-205 writes through a fresh audit context; :197-200 skips when absent; :214-224 swallows logging failures. SerializeValues at interceptor :191-199 is generic JSON, no field redaction in that helper. Thus shared audit capture exists, but transactional completeness, immutability, PII redaction and duplicate-free audit under losing idempotency attempts are not proven. Record as separate hardening work, not an authorized rewrite.

All abbreviated filenames in these reports are resolved by the inventory's source index; dependency injection anchors specify their module/Core path. Claims remain static evidence only.

## Search observability proposal

Use existing ScripeDiagnostics ActivitySource/Meter with bounded module/mode/outcome/profile-version tags, normalized-query processing duration, SQL/candidate/ranking latency, examined-candidate count, page size, cancellations and timeout counts. Never log raw queries, identifier/contact values, snippets, query fingerprints, tenant/user labels or full result rows as telemetry. Compare p95 latency, bounded candidate recall and relevance precision against an approved bilingual labeled corpus and representative tenant-size distribution. Keep authorization and field-selection decisions visible as coarse outcomes without exposing hidden fields. Search-cache keys must bind tenant, actor/effective permissions/scope, filters/sort/query/profile/index version; reauthorize on replay and invalidate on relevant permission/data changes. Do not treat a cache hit as permission proof.
