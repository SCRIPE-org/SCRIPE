using Core.Application.Abstractions;

namespace Fixture.Application.Tests;

// KNOWN-GOOD fixture: a throwing decode inside a TEST project is TEST_TOOLING,
// never a guarded request boundary. The guard must not fire here.
public class DecodeTests
{
    private readonly IIdEncryptionService _idEncryption = null!;

    public void RoundTrips()
    {
        var id = _idEncryption.Decrypt("some-encrypted-value");
        System.Console.WriteLine(id);
    }
}
