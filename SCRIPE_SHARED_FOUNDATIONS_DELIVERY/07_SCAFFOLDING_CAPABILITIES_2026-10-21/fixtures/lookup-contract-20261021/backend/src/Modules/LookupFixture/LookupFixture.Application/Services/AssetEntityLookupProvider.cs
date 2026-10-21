using Core.Application.Abstractions;
using Core.Application.Common;
using LookupFixture.Domain.Entities;
using LookupFixture.Domain.Interfaces;

namespace LookupFixture.Application.Services;

/// <summary>
/// Opt-in, tenant-scoped lookup adapter for Asset. The selected fields are explicit
/// generator inputs; owner/department-only scope is rejected by the generator.
/// </summary>
public sealed class AssetEntityLookupProvider(
    IAssetRepository repository,
    IRestrictedFieldsResolver restrictedFields) : IEntityLookupProvider
{
    public IReadOnlyList<string> HandledKeys { get; } = ["lookupfixture.asset"];

    public bool EnforcesScopeInSearchQuery => true;
    public bool EnforcesFieldVisibilityForResolution => true;

    private static readonly HashSet<string> SearchFields = new(StringComparer.OrdinalIgnoreCase)
    {
        nameof(Asset.Name)
    };

    private static readonly HashSet<string> ProjectionFields = new(StringComparer.OrdinalIgnoreCase)
    {
        nameof(Asset.Name),
        
    };

    public async Task<PagedResult<EntityLookupRow>> SearchAsync(
        EntityLookupRequest request, EntityLookupScope scope, CancellationToken ct)
    {
        if (!string.Equals(request.EntityTypeKey, HandledKeys[0], StringComparison.OrdinalIgnoreCase))
            return PagedResult<EntityLookupRow>.Empty(request.Page, request.PageSize);

        var restricted = await restrictedFields.GetRestrictedFieldsAsync("assets", ct);
        if (restricted.Overlaps(SearchFields) || restricted.Overlaps(ProjectionFields))
            return PagedResult<EntityLookupRow>.Empty(request.Page, request.PageSize);

        var (items, totalCount, mayHaveMoreResults) = await repository.GetLookupPagedAsync(
            request.Page, request.PageSize, request.Search, scope.TenantIds, scope.AllowsPlatformRows, ct);

        return new PagedResult<EntityLookupRow>(items.Select(Project).ToList(), totalCount,
            request.Page, request.PageSize, mayHaveMoreResults);
    }

    public async Task<EntityLookupRow?> ResolveAsync(
        string entityTypeKey, Guid entityId, EntityLookupScope scope, CancellationToken ct)
    {
        if (!string.Equals(entityTypeKey, HandledKeys[0], StringComparison.OrdinalIgnoreCase)) return null;
        var restricted = await restrictedFields.GetRestrictedFieldsAsync("assets", ct);
        if (restricted.Overlaps(ProjectionFields)) return null;

        var entity = await repository.GetLookupByIdAsync(entityId, scope.TenantIds, scope.AllowsPlatformRows, ct);
        return entity is null ? null : Project(entity);
    }

    private static EntityLookupRow Project(Asset entity)
    {
        var displayName = entity.Name?.Trim();
        return new EntityLookupRow(
            new EntityLookupItem(entity.Id,
                string.IsNullOrWhiteSpace(displayName) ? entity.Id.ToString() : displayName,
                Secondary: null,
                IsActive: true),
            entity.TenantId);
    }
}
