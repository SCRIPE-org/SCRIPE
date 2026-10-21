using Core.Application.Abstractions;
using Core.Application.Common;
using Core.Application.Localization;
using AstraFlow.Mediator;
using Core.Domain.Abstractions;
using LookupFixture.Application.Abstractions;
using LookupFixture.Domain.Interfaces;

namespace LookupFixture.Application.Commands;

using Entity = LookupFixture.Domain.Entities.Asset;

/// <summary>
/// Handler for CreateAssetCommand
/// </summary>
public sealed class CreateAssetCommandHandler : IRequestHandler<CreateAssetCommand, Result<string>>
{
    private readonly IAssetRepository _repository;
    private readonly IIdEncryptionService _idEncryption;
    private readonly ILookupFixtureUnitOfWork _unitOfWork;
    private readonly ILocalizer _l;
    private readonly ICurrentUser _currentUser;

    public CreateAssetCommandHandler(
        IAssetRepository repository,
        IIdEncryptionService idEncryption,
        ILookupFixtureUnitOfWork unitOfWork,
        ILocalizer localizer,
        ICurrentUser currentUser)
    {
        _repository = repository;
        _idEncryption = idEncryption;
        _unitOfWork = unitOfWork;
        _l = localizer;
        _currentUser = currentUser;
    }

    public async Task<Result<string>> Handle(CreateAssetCommand request, CancellationToken ct)
    {
        // Trusted tenant context only — EffectiveTenantId honours a system admin's
        // X-Tenant-Context override; the raw TenantId claim does not. Fail closed
        // when no tenant context is present rather than defaulting or accepting one
        // from the request.
        var tenantId = _currentUser.EffectiveTenantId;
        if (!tenantId.HasValue)
        {
            return Error.Unauthorized(ErrorCodes.NotAuthenticated, "A tenant context is required.");
        }

        // Check name uniqueness
        if (await _repository.NameExistsAsync(request.Name, null, ct))
        {
            return Error.Conflict(ErrorCodes.AlreadyExists, _l.AlreadyExists("asset"));
        }

        var entity = new Entity
        {
            Id = Guid.NewGuid(),
            TenantId = tenantId.Value,
            Name = request.Name,
            Description = request.Description,
            IsActive = true,
        };

        await _repository.AddAsync(entity, ct);
        await _unitOfWork.SaveChangesAsync(ct);

        return _idEncryption.Encrypt(entity.Id);
    }
}