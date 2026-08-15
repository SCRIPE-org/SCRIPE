using Core.Application.Abstractions;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers.Fixture;

// KNOWN-GOOD fixture for the encrypted-id drift guard.
// Every decode here is either non-throwing, or not a decode at all.
[ApiController]
[Route("api/v1/fixtures")]
public class GoodController : ControllerBase
{
    private readonly IIdEncryptionService _idEncryption;

    public GoodController(IIdEncryptionService idEncryption) => _idEncryption = idEncryption;

    // Non-throwing decode with an explicit enumeration-safe outcome.
    [HttpGet("{id}")]
    public IActionResult Get(string id)
    {
        var decoded = _idEncryption.TryDecrypt(id);
        if (decoded is null) return NotFound();
        return Ok(decoded);
    }

    // False-positive bait #1: the literal text ".Decrypt(" inside a string.
    [HttpGet("doc")]
    public IActionResult Doc() => Ok("do not call _idEncryption.Decrypt( here");

    // False-positive bait #2: a commented-out throwing decode.
    [HttpGet("legacy")]
    public IActionResult Legacy()
    {
        // var bad = _idEncryption.Decrypt(Request.Query["id"]);
        /* var alsoBad = _idEncryption.Decrypt("x"); */
        return Ok();
    }

    // False-positive bait #3: a .Decrypt( call on something that is not the
    // id-encryption abstraction.
    [HttpGet("other")]
    public IActionResult Other()
    {
        var payloadCipher = new FakeCipher();
        return Ok(payloadCipher.Decrypt("blob"));
    }
}

public sealed class FakeCipher
{
    public string Decrypt(string s) => s;
}
