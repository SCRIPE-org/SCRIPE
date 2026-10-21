using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using AstraFlow.Mapper;
using AstraFlow.Mediator;
using LookupFixture.Application.DTOs;
using LookupFixture.Domain.Interfaces;

namespace LookupFixture.Application.Queries;

/// <summary>
/// Handler for GetAssetByIdQuery
/// </summary>
public sealed class GetAssetByIdQueryHandler
    : IRequestHandler<GetAssetByIdQuery, Result<AssetResponse>>
{
    private readonly IAssetRepository _repository;
    private readonly IIdEncryptionService _idEncryption;
    private readonly IMapper _mapper;
    private readonly ILocalizer _l;

    public GetAssetByIdQueryHandler(
        IAssetRepository repository,
        IIdEncryptionService idEncryption,
        IMapper mapper,
        ILocalizer localizer)
    {
        _repository = repository;
        _idEncryption = idEncryption;
        _mapper = mapper;
        _l = localizer;
    }

    public async Task<Result<AssetResponse>> Handle(
        GetAssetByIdQuery request,
        CancellationToken ct)
    {
        var idDecrypted = _idEncryption.TryDecrypt(request.Id);
        if (idDecrypted is null || idDecrypted == Guid.Empty)
        {
            return Error.NotFound(
                ErrorCodes.InvalidId,
                _l["entity.invalidId", new { entity = _l.Entity("asset") }]);
        }
        var id = idDecrypted.Value;

        var entity = await _repository.GetByIdAsync(id, ct);
        if (entity == null || entity.IsDeleted)
        {
            return Error.NotFound(ErrorCodes.NotFound, _l.NotFound("asset"));
        }

        return _mapper.Map<AssetResponse>(entity);
    }
}
