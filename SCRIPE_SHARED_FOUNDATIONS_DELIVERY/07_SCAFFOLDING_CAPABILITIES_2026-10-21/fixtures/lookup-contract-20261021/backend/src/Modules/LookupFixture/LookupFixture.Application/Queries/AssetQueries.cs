using Core.Application.Common;
using Core.Application.Abstractions;
using Core.Application.Caching;
using AstraFlow.Mediator;
using LookupFixture.Application.DTOs;

namespace LookupFixture.Application.Queries;

/// <summary>
/// Get assets with pagination
/// </summary>
public sealed record GetAssetsQuery(
int Page = 1,
int PageSize = 20,
string? Search = null
) : IQuery<Result<PagedResult<AssetListResponse>>>;

/// <summary>
/// Get asset by ID — cached for 10 minutes
/// </summary>
public sealed record GetAssetByIdQuery(string Id) : IQuery<Result<AssetResponse>>, ICacheable
{
    public string CacheKey => $"Assets:{Id}";
    public TimeSpan? Expiration => TimeSpan.FromMinutes(10);
}
