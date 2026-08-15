using Core.Application.Abstractions;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers.Fixture;

// KNOWN-BAD fixture for the encrypted-id drift guard: every decode below must
// be reported. Each one models a real defect shape found in SCRIPE-Backend.
[ApiController]
[Route("api/v1/fixtures")]
public class BadController : ControllerBase
{
    private readonly IIdEncryptionService _idEncryption;
    private readonly IIdEncryptionService _enc; // aliased field name

    public BadController(IIdEncryptionService idEncryption, IIdEncryptionService enc)
    {
        _idEncryption = idEncryption;
        _enc = enc;
    }

    // 1. Route parameter, throwing decode.
    [HttpGet("{id}")]
    public IActionResult Get(string id)
    {
        var decoded = _idEncryption.Decrypt(id);
        return Ok(decoded);
    }

    // 2. Query parameter, aliased receiver (`_enc`) — name heuristics would miss this.
    [HttpGet("search")]
    public IActionResult Search([FromQuery] string tenantId)
    {
        var decoded = _enc.Decrypt(tenantId);
        return Ok(decoded);
    }

    // 3. Body DTO field, mutating operation.
    [HttpPost]
    public IActionResult Create([FromBody] CreateFixtureRequest request)
    {
        var decoded = _idEncryption.Decrypt(request.ParentId);
        return Ok(decoded);
    }

    // 4. Multi-line invocation — a line-anchored scanner would miss this.
    [HttpPut("{id}")]
    public IActionResult Update(string id, [FromBody] CreateFixtureRequest request)
    {
        var decoded = _idEncryption.Decrypt(
            request.ParentId
        );
        return Ok(decoded);
    }

    // 5. Bulk collection: one invalid id in the list crashes the whole request.
    [HttpPost("bulk")]
    public IActionResult BulkDelete([FromBody] BulkFixtureRequest request)
    {
        var ids = request.Ids.Select(x => _idEncryption.Decrypt(x)).ToList();
        return Ok(ids);
    }

    // 6. `this.`-qualified receiver.
    [HttpDelete("{id}")]
    public IActionResult Delete(string id)
    {
        var decoded = this._idEncryption.Decrypt(id);
        return Ok(decoded);
    }
}

public record CreateFixtureRequest(string ParentId);

public record BulkFixtureRequest(List<string> Ids);
