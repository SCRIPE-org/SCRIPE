# ID Encryption Rule

> **ABSOLUTE RULE**: ALL entity IDs exposed via API responses MUST be encrypted. ALL incoming IDs from the frontend MUST be decrypted.

## The Golden Rule

```
┌─────────────────────────────────────────────────────────────┐
│                     API RESPONSES                           │
├─────────────────────────────────────────────────────────────┤
│  ✅ _idEncryption.Encrypt(entity.Id)                        │
│  ✅ Nullable: entity.ForeignId.HasValue                     │
│     ? _idEncryption.Encrypt(entity.ForeignId.Value) : null  │
│  ❌ entity.Id.ToString()  — NEVER return raw GUIDs!         │
├─────────────────────────────────────────────────────────────┤
│                     API REQUESTS                            │
├─────────────────────────────────────────────────────────────┤
│  ✅ _idEncryption.TryDecrypt(request.Id)                    │
│  ❌ Guid.TryParse(request.Id)  — NEVER accept raw GUIDs!   │
├─────────────────────────────────────────────────────────────┤
│                     ROUTES                                  │
├─────────────────────────────────────────────────────────────┤
│  ✅ [HttpGet("{id}")]        — string route param           │
│  ❌ [HttpGet("{id:guid}")]   — NEVER use :guid constraint   │
└─────────────────────────────────────────────────────────────┘
```

---

## Implementation Checklist

### Query Handlers (Responses)
- [ ] Inject `IIdEncryptionService` into constructor
- [ ] Encrypt `Id` → `_idEncryption.Encrypt(entity.Id)`
- [ ] Encrypt all foreign key IDs (TenantId, UserId, etc.)
- [ ] Use `string` type for ID fields in DTOs

### Command Handlers (Requests)
- [ ] Inject `IIdEncryptionService` into constructor
- [ ] Decrypt `Id` → `_idEncryption.TryDecrypt(request.Id)`
- [ ] Handle null result (invalid ID) → `Error.Validation("Invalid X ID.")`
- [ ] Encrypt returned IDs in Create/Clone commands

### Controllers
- [ ] Use `string id` parameter, not `Guid id`
- [ ] Use `{id}` route, not `{id:guid}`
- [ ] Pass string directly to commands (decryption happens in handler)

### DTOs
- [ ] Use `string Id` in response records, not `Guid Id`

---

## Code Pattern

```csharp
// ✅ CORRECT: Query handler encrypts response IDs
public sealed class GetItemsQueryHandler : IQueryHandler<GetItemsQuery, PagedResult<ItemResponse>>
{
    private readonly IItemRepository _repo;
    private readonly IIdEncryptionService _idEncryption;

    // ...

    public async Task<Result<PagedResult<ItemResponse>>> Handle(...)
    {
        var items = await _repo.GetAllAsync(...);
        var responses = items.Select(i => new ItemResponse(
            _idEncryption.Encrypt(i.Id),  // ✅ Encrypted
            i.Name
        ));
        return new PagedResult<ItemResponse>(responses, total, page, pageSize);
    }
}

// ✅ CORRECT: Command handler decrypts request IDs
public sealed class UpdateItemCommandHandler : ICommandHandler<UpdateItemCommand>
{
    private readonly IIdEncryptionService _idEncryption;

    public async Task<Result> Handle(UpdateItemCommand request, CancellationToken ct)
    {
        var decryptedId = _idEncryption.TryDecrypt(request.Id);  // ✅ Decrypted
        if (decryptedId is null)
            return Error.Validation("Invalid item ID.");
        var id = decryptedId.Value;
        // ...
    }
}
```
