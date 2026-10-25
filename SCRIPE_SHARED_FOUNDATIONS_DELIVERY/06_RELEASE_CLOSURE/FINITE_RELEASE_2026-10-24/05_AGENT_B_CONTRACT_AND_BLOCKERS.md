# Agent B contract and blockers — 2026-10-24

## Source-verified contract

Core sources are under `SCRIPE-Backend/src/Core`, target `net10.0`. No semantic API version declaration exists in inspected project/source, so version status remains **NOT_DECLARED**. This continuation found no public signature, namespace, package, or API version change; no generator work was performed. Exact backend source revision cannot be supplied because nested Git metadata access is denied; known outer checkout branch is `Feature/CRM`.

- Lookup: `Core.Application.Abstractions.IEntityLookupProvider` in `IEntityLookupRegistry.cs`; `HandledKeys`, default-false `EnforcesScopeInSearchQuery` and `EnforcesFieldVisibilityForResolution`, `SearchAsync(EntityLookupRequest, EntityLookupScope, CancellationToken)`, `ResolveAsync(string, Guid, EntityLookupScope, CancellationToken)`. `IEntityLookupRegistry` owns permission/scope dispatch and fails closed when provider safety declarations are missing.
- Scope: `Core.Application.Abstractions.EntityLookupScope`; `PlatformWide` or `ForTenants(IReadOnlyList<Guid>)`; `Permits(Guid? rowTenantId)` differentiates tenant and platform rows.
- FLS: `Core.Application.Abstractions.IRestrictedFieldsResolver.GetRestrictedFieldsAsync(string resource, CancellationToken)`.
- Idempotency helper: `Core.Application.Idempotency.IdempotencyKey.Create(Guid tenantId, string operationName, string? key)` and `ToStorageKey()`. It does not define durable receipt storage, payload fingerprint/version, retention, transaction, replay projection or authorization.
- Multilingual search: `Core.Application.Search.MultilingualSearchNormalizer`; profile versions legacy 1, previous 2, current 3; `TryNormalize(string?, out NormalizedSearchText, int profileVersion = CurrentProfileVersion)`; input limits 256 characters and 16 tokens. `MultilingualSearchMatcher.TryMatch(NormalizedSearchText, NormalizedSearchText, out MultilingualSearchMatch)` accepts current supported profiles and has minimum score 7000.
- Contact helpers: `ContactSearchNormalizer` uses profile 1; email normalization preserves local-part semantics and IDN-normalizes the domain; phone normalization requires an explicit region and returns a region-scoped digits key, not E.164. `ContactDuplicateCandidateScorer.TryScore` only scores already-authorized candidates and is not an identity or merge decision.
- Event migrations: accepted `.agents/memory/DECISION_LEDGER.md` ADR-011 requires owning-module Outbox/Inbox migration ownership and existing-row preservation. New migrations must use `scripe db add-migration`; do not hand-create history or move ownership to Core.

## Valid current adopters and negative cases

- OrganizationCore owns a genuine indexed multilingual branch-search query with tenant/FLS scope before candidate count/rank/page, bounded profile-aware matching, deterministic ties and module-owned backfill. This continuation freshly passed 8 module PostgreSQL acceptance tests and 4 real API-host lookup/hierarchy HTTP tests on the disposable PostgreSQL 18.6 target; see `03_POSTGRESQL_AND_TEST_RESULTS.md`.
- HRMS and Identity own email/staff/user/admin lookup providers; tests cover their specific tenant/FLS behavior. CustomFields consumes `IEntityLookupRegistry` for reference resolution.
- Party providers do not opt into scope/FLS and must remain rejected before dispatch. Any generated sample should preserve default-false refusal and test registry behavior through the actual Core implementation.
- There is no production phone-search adopter or duplicate scorer adopter in the inspected non-Party module paths.
- Current capability options remain conditional. Do not add receipts/search/event consumers to all modules. Missing fingerprint, retention, field/FLS/scope, phone-region, relevance, event semantics or provider compensation must remain an owner decision or fail-closed generation condition.

## Explicit blockers / owner decisions

1. **PostgreSQL runtime scope:** selected primary acceptance ran on a fresh loopback-only PostgreSQL 18.6 scratch target and passed. The target was stopped and removed afterward. The all-module `scripe db status --all` gate remains unverified; the configured Development target is `SCRIPE_SHARED`, which was not used. No claim is made for all 17 modules' migration histories.
2. **Git provenance blocker:** root branch is `Feature/CRM`, but recursive status fails on inaccessible `SCRIPE-Backend/.git` metadata. Exact backend branch, baseline and changed-file ownership cannot be certified. No Git mutation was used.
3. **Party owner action:** see `04_PARTY_CONTACTS_HANDOFF.md`; generic Party lookup stays fail-closed.
4. **Generator/ADR conflict:** Agent B's existing `shared-foundations-generation.md` and current handoff still document that the module template may not opt into migration ownership while ADR-011 requires module ownership. The current runtime module tree appears aligned, but generator templates are outside this continuation's allowed edit scope. Agent B should verify template outputs and resolve through owner-approved generator changes without rewriting the accepted ADR.
5. **External runtime certification:** SQL Server/Oracle and Docker/Redis are not certified here. Prior selected SQL Server evidence remains scoped; Oracle runtime is unavailable. Provider source/snapshot review is not live behavior.
6. **Droprompt:** required helper file absent; no brief returned. Continue based on local source and active rules.

No Agent B message was sent from this session. The user supplied the Agent B conversation as context, and this file is the source-verified handoff artifact. This integrator made no generator, template, or accepted-governance edits. A separate root-workspace review shows generator/governance-related edits and an `08_GENERATOR_COMPLETION_2026-10-24` folder not authored or verified by this integrator; those changes were preserved and are outside this handoff's attribution. No public Core API change was made here.
