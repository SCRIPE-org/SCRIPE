using Core.Application.Abstractions;

namespace Fixture.Infrastructure.BackgroundJobs;

// KNOWN-BAD fixture: a background job decoding a *persisted* encrypted
// reference. Survives normal traffic but dies on key rotation or on a stale row,
// taking the whole job run with it.
public class FixtureReconcileJob
{
    private readonly IIdEncryptionService _idEncryption;

    public FixtureReconcileJob(IIdEncryptionService idEncryption) => _idEncryption = idEncryption;

    public async Task RunAsync(IEnumerable<StoredFixture> rows, CancellationToken ct)
    {
        foreach (var row in rows)
        {
            var ownerId = _idEncryption.Decrypt(row.EncryptedOwnerId);
            await Task.CompletedTask;
            System.Console.WriteLine(ownerId);
        }
    }
}

public record StoredFixture(string EncryptedOwnerId);
