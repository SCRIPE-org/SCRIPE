# Stage 06 — Architecture Adoption and Governance

**State:** PARTIAL — the adoption contract and ownership findings are documented; module-owned outbox migration reconciliation and current Communication migration provenance are unresolved.

**Stage scope:** Verify that existing shared lookup/search contracts have real consumers, describe an adopter path without cross-module persistence access, reconcile current architecture rules/ADRs, and identify only verified governance gaps.

## Adoption contract verified in source

| Contract | Owner and dependency direction | Registration and consumers | Security, compatibility, and operational contract |
|---|---|---|---|
| Entity lookup | `Core.Application.Abstractions` defines `IEntityLookupProvider`, `IEntityLookupRegistry`, `EntityLookupScope`, `EntityLookupRequest`, `EntityLookupRow`, and the narrow `EntityLookupItem`. Module Application implements the provider; the owning module's repository interface is implemented by its Infrastructure. Core does not reference OrganizationCore, HRMS, PartyKernel, or their DbContexts. | OrganizationCore registers `OrganizationTeamLookupProvider` and `OrganizationBranchLookupProvider` in its Application DI. HRMS separately registers `HrmsStaffLookupProvider`. The current contract therefore has two distinct non-Party module adopters. | Request text is bounded to 256 characters; page size is clamped to `PagedResult<T>.MaxPageSize` (100). Provider calls receive cancellation. The registry gates registered type, view permission, provider availability, and effective data scope before calling a provider. Search providers must assert query-level scope; resolution providers must assert field visibility. A row-level tenant check is repeated centrally. Deleted/out-of-scope IDs collapse to the same not-found result. The wire projection omits `TenantId` and contains only ID, display name, a narrowly justified secondary label, and active state. |
| Shared multilingual name search | Pure rules live in `Core.Application.Search`; normalized values carry a profile version. Current name profile is v3 (legacy v1 and prior v2 are retained for stored-key compatibility). `MultilingualSearchMatcher` supports deterministic exact/prefix/token/fuzzy match categories and rejects unsupported profile versions. | OrganizationCore's branch repository uses normalized branch names and versioned candidate terms; the application provider maps only its own branch rows into the shared lookup contract. | Search keys are derived indexes, not canonical identity or legal-name equality. Arabic equivalence is conservative. Candidate selection is bounded to a 500-row window; the HTTP response signals possible truncation. `TotalCount` describes the candidate window, not an exact global fuzzy count. Pagination uses stable order. |
| Contact normalizers and duplicate scorer | `ContactSearchNormalizer` and `ContactDuplicateCandidateScorer` are pure Core.Application helpers. They do not own contact persistence or retrieve records. | Email normalization is exercised by HRMS's email/IDN lookup. No production phone-search adopter or duplicate-candidate retrieval adopter was found in the reviewed evidence. The scorer accepts candidates supplied by its caller. | Email and phone profiles are v1; scoring is profile v1. Email local-part/provider-specific alias equivalence is intentionally not inferred. Phone normalization is not identity equality. The scorer cannot authorize, query, merge, or decide business identity. `SEARCH-CONTACT` and `SEARCH-DUP-CANDIDATE` remain partial until an owning module adopts retrieval and policy. |

## Required module adoption sequence

1. Register a provider in the owning module's Application DI against its own registered entity key. Keep its repository contract in that module; do not use another module's repository, DbContext, or physical foreign key.
2. Resolve the target entity's existing view permission and effective `OwnTenant`, `Hierarchy`, or `AllTenants` scope through `IEntityLookupRegistry`. Unsupported scope fails closed. Do not infer platform authority from a caller-supplied tenant ID.
3. Apply tenant, row-visibility, PBAC and FLS predicates in the owning query **before** candidate matching, count, ranking, ordering, and pagination. The registry's post-query row check is defense in depth; it cannot repair an over-broad count.
4. Allowlist projected fields in the provider. Test both search and by-ID resolution for hidden-field suppression and foreign/deleted/out-of-scope indistinguishability. Reuse the same owning repository and projection on both paths.
5. Bound query length/page size/candidate window before SQL, use stable secondary ordering, pass cancellation, and expose truncation explicitly. A contact field may be used for matching only when the owning module grants it; count/rank/snippet behavior must use the same authorized predicate.
6. Persist normalized search columns/terms and indexes only in the owning module's Infrastructure schema and migrations. Version stored normalization data and provide an owning-module backfill. Use the established migration CLI; never share another module's storage.
7. Verify provider-specific query translation and actual behavior with the owning module's tests. A Core unit test or SQL translation string alone is not provider acceptance.

The lookup registry is a read capability, not a replacement for the endpoint's normal authorization pipeline. Feature/entitlement and quota enforcement remain with the existing endpoint/behavior where applicable; this review did not establish that every adopter's feature/quota gate is exercised by the selected search tests. There is no lookup-specific metrics contract in the inspected public types. Current performance evidence is limited to the synthetic PostgreSQL plans and fixture results cited below; it is not a production latency or recall guarantee.

## Architecture and governance reconciliation

- The current root `AGENTS.md`, backend architecture rules, and ADR-011 agree on modular ownership, inward dependencies, module-owned persistence, and module-owned outbox/inbox migrations. ADR-009 is explicitly superseded. No governance text change is proposed: the verified gap is implementation drift, not a missing rule.
- The lookup seam follows the 3-project direction: Core Application owns transport-neutral contracts; each owning module's Application implements them using its own repository interface; Infrastructure owns query/index/migration details. No Core dependency on a module repository or DbContext was found in the reviewed call path.
- `Core.Infrastructure.Database.BaseDbContext` still defaults `IncludeOutboxInMigrations` to `false`; `OutboxTableInitializer` creates tables for contexts that do not opt in, and API post-build initialization calls `EnsureAllTablesAsync`. This conflicts with accepted ADR-011, which says Core must not provision module schema. Provider migration ownership must be reconciled module by module before relying on startup initialization or applying migrations.
- During this stage, the SCRIPE CLI generated Communication provider migrations. Their actual `Up` operations were not the requested outbox/inbox table creation: SQL Server and Oracle emitted schema renames, while PostgreSQL emitted an empty migration. A normal CLI remove attempted to inspect the configured local database and was blocked by sandbox loopback access. Forced provider-specific removal returned success but left the six generated files and rewrote provider snapshots. **These files/snapshots are unresolved local migration state, not accepted implementation; no database update occurred.** Backend Git metadata access is still denied, so this report cannot prove exact pre-attempt provenance or safely restore previous uncommitted snapshots. Do not apply the Communication migration set.
- The `Feature/Party` source, tests, migrations, policy, UI, and database were not modified by the search implementation reviewed here. Party adoption remains a Party owner action; the handoff documents the public contract and the boundaries Party must enforce.
- Relevant frontend architecture rules were reviewed for the shared API/consumer handoff. No Party frontend source change is proposed. Current focused frontend consumer evidence remains in Stage 220/300/308 reports; it does not imply Party feature adoption.

## Verification evidence and limits

| Evidence | Result | What it proves / does not prove |
|---|---|---|
| Stage 310, `OrganizationCoreLookupHierarchyHttpTests` | **4/4 passed**, exit 0, stable .NET SDK 10.0.400, guarded disposable PostgreSQL scratch. | Current integrated API/repository behavior for fuzzy lookup, hierarchy/tenant scope, FLS-safe lookup/resolve, bounded result signaling, and operator backfill. It does not establish production-scale pending-backfill cost, broad relevance quality, or SQL Server/Oracle search runtime parity. The exact invocation did not reprint the server version; the same scratch is documented as PostgreSQL 18.6 in prior acceptance evidence. |
| Stage 302, PostgreSQL candidate-plan test | **1/1 passed**, exit 0, 5,001 synthetic branches. | Selected term-index and candidate-version index usage in that fixture. It does not prove production workload bounds. |
| Stage 03, shared search unit evidence | Historical normalizer/matcher/contact-normalizer unit tests passed; latest recorded inventory includes 44/44 for the Stage 166 set. | Pure algorithm behavior only; not database retrieval, Party identity semantics, duplicate detection, or runtime search authorization. |
| Stage 285, OrgCore search/FLS HTTP evidence | Three selected PostgreSQL HTTP cases passed; PostgreSQL 18.6 captured on the named scratch. | Bounded real API/provider behavior for the listed fixtures, not enterprise-wide acceptance. |

SQL Server and Oracle runtime certification for the full fuzzy/search-security contract remains **NOT_VERIFIED**. Phone persistent-search and duplicate candidate retrieval remain unadopted. Redis/multi-host reliability and Party-owned adoption remain separate gates. Historical strict DoD remains **2/37**; this stage does not change it.

## Party/Contacts handoff

The existing adoption guide and coverage handoff remain authoritative:

- `03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_API_AND_ADOPTION_GUIDE.md`
- `03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md`

They describe the API shapes, permission/scope/FLS requirements, provider registration, and Party-owned decisions. Party must decide its own normalized fields, exact/prefix/fuzzy policy, phone region semantics, duplicate thresholds, indexes/backfill, and consumer UX. No Party business logic should be copied into Core.

## Acceptance disposition

- **Established:** a reusable Core lookup contract has two real non-Party adopters; the OrganizationCore fuzzy branch path has bounded PostgreSQL HTTP and index-plan evidence; the Party handoff is concrete.
- **Partial:** complete search recall/performance under large pending-backfill populations, feature/quota enforcement across all adopters, phone DB search, duplicate-candidate retrieval, SQL Server/Oracle runtime parity, and full provider migration ownership.
- **Required before release closure:** recover/resolve the Communication migration state with trustworthy source provenance; reconcile ADR-011 against actual per-module/provider migrations and remove Core schema provisioning as a production dependency only after every affected owning migration is verified. No Party-owned changes are included in this stage.

**Next safe action:** resolve the current Communication migration source/snapshot state from authoritative Git/source evidence, then resume module-owned outbox migration closure. Do not apply the current Communication migration files or infer that `scripe db remove-migration` restored them.
