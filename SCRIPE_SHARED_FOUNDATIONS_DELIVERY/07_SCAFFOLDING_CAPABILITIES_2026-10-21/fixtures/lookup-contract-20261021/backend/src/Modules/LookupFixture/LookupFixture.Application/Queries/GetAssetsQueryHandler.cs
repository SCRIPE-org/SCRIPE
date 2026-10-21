using Core.Application.Common;
using AstraFlow.Mapper;
using AstraFlow.Mediator;
using Core.Application.Abstractions;
using LookupFixture.Application.DTOs;
using LookupFixture.Domain.Interfaces;

namespace LookupFixture.Application.Queries;

/// <summary>
/// Handler for GetAssetsQuery
/// </summary>
public sealed class GetAssetsQueryHandler
    : IRequestHandler<GetAssetsQuery, Result<PagedResult<AssetListResponse>>>
{
    private readonly IAssetRepository _repository;
    private readonly IMapper _mapper;

    public GetAssetsQueryHandler(
        IAssetRepository repository,
        IMapper mapper)
    {
        _repository = repository;
        _mapper = mapper;
    }

    public async Task<Result<PagedResult<AssetListResponse>>> Handle(
        GetAssetsQuery request,
        CancellationToken ct)
    {
        var (items, totalCount) = await _repository.GetPagedAsync(
            request.Page,
            request.PageSize,
            request.Search,
            ct);

        var dtos = _mapper.Map<List<AssetListResponse>>(items);
        return new PagedResult<AssetListResponse>(
            dtos,
            totalCount,
            request.Page,
            request.PageSize);
    }
}
