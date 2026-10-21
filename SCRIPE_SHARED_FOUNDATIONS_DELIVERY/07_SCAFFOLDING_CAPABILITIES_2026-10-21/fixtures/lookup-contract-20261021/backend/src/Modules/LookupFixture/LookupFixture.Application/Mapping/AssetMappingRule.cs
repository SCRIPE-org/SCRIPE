using AstraFlow.Mapper;
using LookupFixture.Application.DTOs;

namespace LookupFixture.Application.Mapping;

using Entity = LookupFixture.Domain.Entities.Asset;

/// <summary>
/// Explicit mapping rule for Asset entity DTOs.
/// </summary>
public sealed class AssetMappingRule : IDeclaredObjectMappingRule
{
    private static readonly ObjectMappingPair[] MappingPairs =
    [
        ObjectMappingPair.Create<Entity, AssetResponse>(),
        ObjectMappingPair.Create<Entity, AssetListResponse>()
    ];

    private readonly SecureIdMapper _ids;

    public AssetMappingRule(SecureIdMapper ids)
    {
        _ids = ids;
    }

    public IReadOnlyCollection<ObjectMappingPair> DeclaredMappings => MappingPairs;

    public bool CanMap(Type sourceType, Type destinationType) =>
        MappingPairs.Any(pair => pair.SourceType == sourceType && pair.DestinationType == destinationType);

    public object? Map(object? source, Type destinationType, IMapper mapper)
    {
        if (source is not Entity entity)
        {
            return null;
        }

        if (destinationType == typeof(AssetResponse))
        {
            return new AssetResponse(
                _ids.Encrypt(entity.Id),
                entity.Name,
                entity.Description,
                entity.IsActive,
                entity.CreatedAt,
                entity.ModifiedAt);
        }

        if (destinationType == typeof(AssetListResponse))
        {
            return new AssetListResponse(
                _ids.Encrypt(entity.Id),
                entity.Name,
                entity.Description,
                entity.IsActive,
                entity.CreatedAt);
        }

        throw new InvalidOperationException(
            $"No Asset mapping from '{source.GetType().FullName}' to '{destinationType.FullName}'.");
    }
}
