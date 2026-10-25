# Party / Contacts owner handoff — 2026-10-24

## Current contract and safe behavior

Party-owned source must remain unchanged until its owner implements and tests the following. Current shared contract is in `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs`, namespace `Core.Application.Abstractions`, Core target `net10.0`:

```csharp
public interface IEntityLookupProvider
{
    IReadOnlyList<string> HandledKeys { get; }
    bool EnforcesScopeInSearchQuery => false;
    bool EnforcesFieldVisibilityForResolution => false;
    Task<PagedResult<EntityLookupRow>> SearchAsync(
        EntityLookupRequest request, EntityLookupScope scope, CancellationToken ct);
    Task<EntityLookupRow?> ResolveAsync(
        string entityTypeKey, Guid entityId, EntityLookupScope scope, CancellationToken ct);
}
```

`EntityLookupScope` supplies resolved `TenantIds` and platform-row policy. Core registry checks the target type's view permission, resolves scope, fails closed on false provider declarations before dispatch, then rechecks returned row tenancy. Do not flip declarations until the owning Party queries enforce the same behavior in SQL. The current source contract version is **not declared**; no public signature change was found in this continuation.

Generic Party person/organization lookup is not contact-search UX. It remains unavailable through Core until Party implements scope-before-candidate/count/rank/page and FLS-safe resolution. The dedicated Party contact selector is Party-owned and has separate bounded query behavior; its SQLite relational tests are not PostgreSQL acceptance.

## Required Party implementation

1. Resolve allowed tenant/hierarchy/platform scope from the registry and pass it into Party-owned repository methods. Apply scope and deleted/activity/subtype/root-profile coherence predicates before filtering, count, ranking and pagination. Do not return an over-broad total then filter rows afterward.
2. Resolve FLS for the specific lookup resource and field allowlist before any candidate/aggregate query. A hidden legal/name/email field must not affect match existence, count, rank, page membership, snippets, secondary labels, or by-ID output.
3. Build `EntityLookupItem` only from fields approved for this caller. Keep encrypted IDs on the API wire. Foreign-tenant, platform-owned-disallowed, deleted, inaccessible, and missing by-ID targets must be indistinguishable not-found results.
4. Opt into `EnforcesScopeInSearchQuery` only after the real repository query enforces exact scope-before-count semantics. Opt into `EnforcesFieldVisibilityForResolution` only after real by-ID projection tests prove authorization precedes projection.
5. Keep canonical names/emails/phones untouched. If Party chooses fuzzy name search, use a versioned derived profile and explicit permitted field policy. Exclude authoritative identifiers from fuzzy matching; document index version/backfill and provider query plan. A materialized candidate limit does not by itself bound database rows scanned.
6. Phone keys require a chosen region/context and ambiguity policy; current key is region-scoped digits and is **not E.164**. Email IDN normalization must preserve local-part semantics. No global PII index, uniqueness assumption, identity equivalence or automatic merge.
7. Duplicate suggestions may score only a pre-authorized bounded candidate set. They require thresholds, tie behavior, masked explanation and human review. No auto-merge.
8. Keep stable business-intent key semantics separate from fresh per-attempt replay nonce. Add no blanket client retry for Party mutations without durable server receipt behavior.

## Minimum PostgreSQL negative and positive acceptance

- Authorized tenant result is returned with an exact scoped count and deterministic page; an authorized hierarchy scope includes only selected descendants.
- Foreign tenant, prohibited platform-owned row, deleted row, inactive row, wrong subtype and inconsistent root/profile row do not alter count, ranking, page, or response.
- Hidden-field-only match is absent and does not alter counts/ranks/pages for callers without FLS. Hidden values do not appear in search or by-ID projection.
- By-ID foreign, deleted, out-of-scope, FLS-hidden, and missing IDs return indistinguishable not-found behavior.
- The real Core registry denies missing permission/scope/provider and refuses either default-false declaration before the Party provider is called.
- Concurrent/retry mutation tests cover changed-payload conflict, current-authority replay, receipt/outbox/quota atomicity, uniqueness winner, rollback and no duplicate committed audit for any Party operation whose owner determines to require idempotency.
- Search tests verify Unicode normalization profile/collision cases, stable unique tie-breaks, page bounds, index/backfill version transition, actual provider plan or bounded-work evidence, and no PII in logs/shared indexes.
- Run migrations only through the official SCRIPE CLI against an owner-approved disposable PostgreSQL target; preserve existing Party queue/contact rows and keep SQL Server/Oracle runtime status separate.

## Handoff boundary

This continuation did not change Party business logic, providers, repositories, migrations, tests, UI, canonical identity behavior, or receipts. The whole nested Git diff cannot be audited because `.git/modules/SCRIPE-Backend` is inaccessible; do not treat this report as whole-tree Party isolation proof. The generic lookup remains fail-closed, which is a user-visible unavailable picker path until Party owner adoption is completed.
