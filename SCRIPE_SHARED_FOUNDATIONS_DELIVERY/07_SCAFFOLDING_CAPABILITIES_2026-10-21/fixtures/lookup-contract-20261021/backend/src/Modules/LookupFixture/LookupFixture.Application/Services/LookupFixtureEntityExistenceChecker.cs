using Core.Application.Abstractions;
using LookupFixture.Domain.Interfaces;

namespace LookupFixture.Application.Services;

/// <summary>
/// Tenant scoping is handled by the repository's underlying DbContext (automatic
/// EF query filter on Asset.TenantId) -- the explicit tenantId parameter
/// is accepted for interface consistency but the ambient filter already does the
/// real enforcement, the same pattern every CLI-generated existence checker uses.
/// </summary>
public sealed class LookupFixtureEntityExistenceChecker(
    IAssetRepository assets
) : IEntityExistenceChecker
{
    public IReadOnlyList<string> HandledKeys { get; } = ["lookupfixture.asset"];

    public async Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct)
    {
        return entityTypeKey switch
        {
            "lookupfixture.asset" => await assets.GetByIdAsync(entityId, ct) is not null,
            _ => false,
        };
    }
}
