using Core.Application.Abstractions;

namespace Fixture.Application.Commands;

// KNOWN-BAD fixture: the exact application-handler shape fixed in CustomFields —
// a throwing decode followed by a dead `Guid.Empty` guard.
public class UpdateFixtureCommandHandler
{
    private readonly IIdEncryptionService _idEncryption;

    public UpdateFixtureCommandHandler(IIdEncryptionService idEncryption) => _idEncryption = idEncryption;

    public async Task<object> Handle(UpdateFixtureCommand request, CancellationToken ct)
    {
        var id = _idEncryption.Decrypt(request.Id);
        if (id == Guid.Empty)
        {
            return "not found"; // dead branch: Decrypt throws, it never returns Guid.Empty
        }

        // nested encrypted reference on the same command, reassigning a parent
        var parentId = _idEncryption.Decrypt(request.ParentId);
        await Task.CompletedTask;
        return parentId;
    }
}

public record UpdateFixtureCommand(string Id, string ParentId);
