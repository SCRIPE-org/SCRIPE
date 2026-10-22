# Agent A Contract Handoff

Agent B owns CLI/templates/tests/docs and shared generation rules only. No Core, Host, live module, Party or frontend runtime files were changed here.

## Inspected current lookup contract

Source inspected in the current checkout: `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs`; namespace `Core.Application.Abstractions`; Core.Application targets `net10.0`. No Agent A contract note had been published when this was recorded; the signatures below are source-verified by Agent B, not an independent Agent A version declaration. Recheck if source signatures change.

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

The current Core XML documentation and HRMS/OrganizationCore source indicate that ordinary repositories remain preferred, but bypassing a narrower ambient tenant filter is permitted only when the exact registry-resolved scope and all other row-visibility predicates are reapplied in the owning query. The generated lookup follows that narrow exception; ordinary generated CRUD retains ambient filters, and the add-feature generator refuses any `HasQueryFilter` found in module Infrastructure C# source, including entity configurations. Static source scanning cannot prove filters applied in external base classes or other runtime code; an owning-module provider is required when visibility cannot be established. Generated repository tests cover exact tenant/platform, soft-delete and by-ID predicates.

The inspected `BaseDbContext` applies strict `TenantId` query filters (plus any existing filter composition) only where the module explicitly calls `ApplyTenantFilters`; it intentionally does not globally filter `IsDeleted`, so the generated lookup must restore `!IsDeleted` itself. The generated option excludes Owner/Department interfaces, whose additional `ApplyRowSecurityFilters` predicates would otherwise also need restoration. This is not a generic authorization-filter bypass.

## Current idempotency boundary

`SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyKey.cs`, namespace `Core.Application.Idempotency`, exposes `Result<IdempotencyKey> Create(Guid tenantId, string operationName, string? key)` and `string ToStorageKey()`. It scopes a caller key by tenant and operation, but does not define a request fingerprint, durable receipt, replay projection, transaction or retention. Those decisions and persistence stay module-owned.

## Current search helper contracts (not persistence adopters)

Source files are under `SCRIPE-Backend/src/Core/Core.Application/Search`, namespace `Core.Application.Search`. The current `MultilingualSearchNormalizer` profiles are legacy 1, previous 2, current 3; `TryNormalize(string? input, out NormalizedSearchText normalized, int profileVersion = CurrentProfileVersion)` bounds input at 256 characters and 16 tokens. `MultilingualSearchMatcher.TryMatch(NormalizedSearchText query, NormalizedSearchText candidate, out MultilingualSearchMatch match)` requires the current profile; its minimum accepted score is 7000. `ContactSearchNormalizer` uses email/phone profile 1; `TryNormalizeEmail(string? input, out NormalizedSearchEmail normalized)` preserves email local-part semantics and IDN-normalizes the domain, while `NormalizePhone(string? input, string? regionCode)` requires an explicit region for a searchable region-scoped key. `ContactDuplicateCandidateScorer.TryScore(...)` only scores already-authorized bounded input (200 max candidates, 50 max results) and is not an identity/merge decision. These current Core names are verified, but the CLI has no derived-index or authorized repository adopter. Persistence, searchable fields, FLS, scope, version migration/backfill and relevance policy remain module-owned.

## Version and minimum verification

Core projects target `net10.0`; no semantic API version declaration was found in the inspected source, so version status is `NOT_DECLARED`. Agent A confirmed in the user-authorized thread that current work changes no public Core/runtime signature, namespace, package or API version. It adds HRMS-owned provider DbContext migration-ownership flags, CLI-generated HRMS provider migrations/snapshots and a PostgreSQL migration acceptance test; its latest report says the fresh-scratch PostgreSQL test passed 1/1, while the shared development database remains at 5/6 HRMS migrations after an existing `inbox_messages` table blocked the queue migration. The generated SQL Server and Oracle artifacts are not live-runtime verification. Agent A is not editing scaffolding. Before changing signatures, publish source path, namespace, signature, version and owner decisions. Generated lookup integration should verify missing/foreign/deleted rows are indistinguishable; unauthorized callers and missing providers fail through the real registry; default-false safety declarations are refused; protected fields cannot affect results; candidate query bounds and stable ties hold; and missing Core batch support fails generation without writing partial code. The disposable fixture compiles generated Domain/Application/Infrastructure with 0 errors; the generated C# test project remains blocked at NuGet restore.

## Generated provider behavior and owner decisions

The opt-in `new-feature` path sets both safety declarations true only with generated tenant-scoped repository methods and FLS checks. It requires explicit, non-PII string display/search fields and a tenant ID. `new-module --lookup-provider` limits the first entity to `Name`. To honor `EntityLookupScope` hierarchy grants, the lookup-only repository bypasses ambient EF filters, then reapplies soft-delete plus the exact resolved tenant set or explicit platform-only scope before matching and candidate retrieval; by-ID uses the same predicates. Ordinary CRUD retains ambient filters. `new-feature` refuses a direct `HasQueryFilter` in the module DbContext pending owner review. It orders by label plus ID and retrieves at most 501 candidates. It returns up to 500 with `MayHaveMoreResults` when the cap is reached. The provider checks the selected fields plus `IsActive` before repository access/resolution and avoids returning restricted field values. This is only a basic substring picker; the generator refuses owner/department-only scopes, and those declarations do not certify every module-specific visibility dimension. Selected lookups also generate EF InMemory repository tests for parent/child, foreign tenant, platform, deleted-row, by-ID and platform-only cases. A disposable generated fixture compiles its Domain/Application/Infrastructure projects against current Core; the generated test assembly could not restore missing offline NuGet packages.

Current module-existence contract used by both generator paths: `SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityExistenceRegistry.cs`, namespace `Core.Application.Abstractions`, `IEntityExistenceChecker` exposes `IReadOnlyList<string> HandledKeys`, `Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct)`, and `Task<IReadOnlySet<Guid>> ExistsBatchAsync(string entityTypeKey, IReadOnlyCollection<Guid> entityIds, Guid? tenantId, CancellationToken ct)`. The new-module template implements both. Add-feature wiring adds a batched repository query when the current method exists and refuses to splice an older checker that lacks it, without writing a partial change.

The owning module still has to validate authorized tenant/platform visibility and deleted/not-found equivalence through the real registry and database provider, including ambient module filters and permission combinations. It owns searchable fields, profile/index versions, migration/backfill, relevance and any further row scope. For contact flows, region, email policy and review-only duplicate semantics also remain module-owned.

## Minimum behavior tests before changing fail-closed declarations

- Positive search is bounded and deterministically paged with a unique tie-breaker.
- Unauthorized caller is denied before scope resolution/provider access; a registered entity with no provider returns a dependency error rather than an empty page.
- Unauthorized, foreign-tenant/platform and deleted rows do not affect results or counts.
- Protected fields cannot influence matching, counts, ranks, snippets or resolution for a caller lacking FLS.
- By-ID resolution gives indistinguishable not-found for unavailable foreign/deleted rows.
- Missing scope/FLS registration or unsafe provider declarations fail closed through the real registry.

## Agent coordination

The generated adapter signatures match the current provider/registry APIs inspected in source, but the ambient-filter policy conflict above remains open. Re-run the generated fixture and review the source if Agent A publishes or changes a signature. No runtime file was modified by Agent B. On 2026-10-22, the source-verified current contract summary was sent to Agent A's user-authorized Codex thread; Agent A confirmed no public API change and described HRMS-only migration work. The Antigravity installation exposes `agentapi`, but its documented local language-server endpoint was unavailable/refused connection in this environment. The supplied Antigravity conversation exists as a local database, but this session has no supported message/write surface for it; do not write directly to its database.

