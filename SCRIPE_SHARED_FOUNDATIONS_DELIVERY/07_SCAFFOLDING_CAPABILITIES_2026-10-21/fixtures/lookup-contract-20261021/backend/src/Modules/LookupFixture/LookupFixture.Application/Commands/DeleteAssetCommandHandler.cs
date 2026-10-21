using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using AstraFlow.Mediator;
using Core.Domain.Abstractions;
using LookupFixture.Application.Abstractions;
using LookupFixture.Domain.Interfaces;

namespace LookupFixture.Application.Commands;

/// <summary>
/// Handler for DeleteAssetCommand
/// </summary>
public sealed class DeleteAssetCommandHandler : IRequestHandler<DeleteAssetCommand, Result>
{
    private readonly IAssetRepository _repository;
    private readonly IIdEncryptionService _idEncryption;
    private readonly ILookupFixtureUnitOfWork _unitOfWork;
    private readonly ILocalizer _l;

    public DeleteAssetCommandHandler(
        IAssetRepository repository,
        IIdEncryptionService idEncryption,
        ILookupFixtureUnitOfWork unitOfWork,
        ILocalizer localizer)
    {
        _repository = repository;
        _idEncryption = idEncryption;
        _unitOfWork = unitOfWork;
        _l = localizer;
    }

    public async Task<Result> Handle(DeleteAssetCommand request, CancellationToken ct)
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

        _repository.Delete(entity);
        await _unitOfWork.SaveChangesAsync(ct);

        return Result.Success();
    }
}