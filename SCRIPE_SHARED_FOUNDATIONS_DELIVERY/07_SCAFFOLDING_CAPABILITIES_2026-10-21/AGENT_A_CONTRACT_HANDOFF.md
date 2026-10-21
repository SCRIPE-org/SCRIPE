# Agent A Contract Handoff

Agent B owns CLI/templates/tests/docs and shared generation rules only. No Core, Host, live module, Party or frontend runtime files were changed here.

## Inspected current lookup contract

Source: `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs`; namespace `Core.Application.Abstractions`; Core.Application targets `net10.0`. Agent A confirmed this is the current source contract and no semantic API version bump was announced. This note is pinned to the inspected checkout; recheck if source signatures change.

```csharp
public sealed record EntityLookupItem(Guid Id, string DisplayName, string? Secondary, bool IsActive);
public sealed record EntityLookupRow(EntityLookupItem Item, Guid? TenantId);
public sealed record EntityLookupRequest(string EntityTypeKey, string? Search, int Page, int PageSize)
{
    public const int MaxSearchLength = 256;
}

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

`IEntityLookupRegistry` signatures in that same source are `Task<Result<PagedResult<EntityLookupItem>>> SearchAsync(EntityLookupRequest request, CancellationToken ct)`, `Task<Result<EntityLookupItem>> ResolveAsync(string entityTypeKey, Guid entityId, CancellationToken ct)`, and `IReadOnlyList<EntityTypeItem> GetAvailableTypes()`. Core registers the scoped registry in `AddCoreApplication`; provider implementations register scoped in the owning module. Provider safety declarations default to `false`, and the registry refuses providers without the required declarations. Search providers must enforce scope in the query before matching/count/order/page; the registry also rechecks each returned row using `EntityLookupScope.Permits` and rejects a page that violates scope.

The related current FLS contract is `Core.Application.Abstractions.IRestrictedFieldsResolver` in `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IRestrictedFieldsResolver.cs`: `Task<HashSet<string>> GetRestrictedFieldsAsync(string resource, CancellationToken ct = default)`. `EntityLookupScope` is in `SCRIPE-Backend/src/Core/Core.Application/Abstractions/EntityLookupScope.cs`; use `PlatformWide` or `ForTenants(IReadOnlyList<Guid>)`. `TenantIds == null` denotes platform-wide scope and `AllowsPlatformRows` is derived from it. `Permits(Guid? rowTenantId)` admits platform-owned rows only for platform-wide scope and tenant rows only when their tenant is in the resolved list. Inspect current catalog/key definitions before changing templates.

## Scope contract clarification

Agent A reconciled the Core XML documentation in the current source: ordinary repositories remain preferred, but bypassing a narrower ambient tenant filter is permitted only when the exact registry-resolved scope and all other row-visibility predicates are reapplied in the owning query. Current HRMS/OrganizationCore implementations demonstrate that hierarchy path. The generated lookup follows that narrow exception; ordinary generated CRUD retains ambient filters, the add-feature generator refuses direct custom `HasQueryFilter` in the module DbContext, and generated repository tests cover exact tenant/platform, soft-delete and by-ID predicates. No API signature changed.

The inspected `BaseDbContext` applies strict `TenantId` query filters (plus any existing filter composition) only where the module explicitly calls `ApplyTenantFilters`; it intentionally does not globally filter `IsDeleted`, so the generated lookup must restore `!IsDeleted` itself. The generated option excludes Owner/Department interfaces, whose additional `ApplyRowSecurityFilters` predicates would otherwise also need restoration. This is not a generic authorization-filter bypass.

## Current idempotency boundary

`SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyKey.cs`, namespace `Core.Application.Idempotency`, exposes `Result<IdempotencyKey> Create(Guid tenantId, string operationName, string? key)` and `string ToStorageKey()`. It scopes a caller key by tenant and operation, but does not define a request fingerprint, durable receipt, replay projection, transaction or retention. Those decisions and persistence stay module-owned.

## Generated provider behavior and owner decisions

The opt-in `new-feature` path sets both safety declarations true only with generated tenant-scoped repository methods and FLS checks. It requires explicit, non-PII string display/search fields and a tenant ID. `new-module --lookup-provider` limits the first entity to `Name`. To honor `EntityLookupScope` hierarchy grants, the lookup-only repository bypasses ambient EF filters, then reapplies soft-delete plus the exact resolved tenant set or explicit platform-only scope before matching and candidate retrieval; by-ID uses the same predicates. Ordinary CRUD retains ambient filters. `new-feature` refuses a direct `HasQueryFilter` in the module DbContext pending owner review. It orders by label plus ID and retrieves at most 501 candidates. It returns up to 500 with `MayHaveMoreResults` when the cap is reached. The provider checks the selected fields plus `IsActive` before repository access/resolution and avoids returning restricted field values. This is only a basic substring picker; the generator refuses owner/department-only scopes, and those declarations do not certify every module-specific visibility dimension. Selected lookups also generate EF InMemory repository tests for parent/child, foreign tenant, platform, deleted-row, by-ID and platform-only cases. Generated C# compile/runtime remains unverified.

The owning module still has to validate authorized tenant/platform visibility and deleted/not-found equivalence through the real registry and database provider, including ambient module filters and permission combinations. It owns searchable fields, profile/index versions, migration/backfill, relevance and any further row scope. For contact flows, region, email policy and review-only duplicate semantics also remain module-owned.

## Minimum behavior tests before changing fail-closed declarations

- Positive search is bounded and deterministically paged with a unique tie-breaker.
- Unauthorized, foreign-tenant/platform and deleted rows do not affect results or counts.
- Protected fields cannot influence matching, counts, ranks, snippets or resolution for a caller lacking FLS.
- By-ID resolution gives indistinguishable not-found for unavailable foreign/deleted rows.
- Missing scope/FLS registration or unsafe provider declarations fail closed through the real registry.

## Agent coordination

Agent A supplied the exact current source/signature and safety-constraint handoff through the authorized thread; it is incorporated above. The generated adapter signatures match current provider/registry APIs, but the ambient-filter policy conflict above remains open. Re-run the generated fixture and review the source if Agent A changes a signature. No runtime file was modified here. The Antigravity installation exposes `agentapi`, but its documented local language-server endpoint was unavailable/refused connection in this environment, so no message was sent to the provided conversation.

