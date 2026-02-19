# ID Encryption

> **Source**: `Core.Infrastructure/Services/IdEncryptionService.cs`, `IIdEncryptionService` interface
> **Depth**: AES-256 implementation, URL-safe encoding, when/where IDs are encrypted, configuration.

---

## Purpose

Some API responses expose entity GUIDs (e.g., tenant IDs, admin IDs) that could enable enumeration attacks. The `IdEncryptionService` encrypts these IDs before sending them to clients and decrypts them on incoming requests.

```mermaid
graph LR
    DB[Database<br/>GUID: 550e8400-...] --> ENC[IdEncryptionService.Encrypt()]
    ENC --> API[API Response<br/>Encrypted: Rk9PQkFS...]
    API --> CLIENT[Frontend]
    CLIENT --> DEC[API Request<br/>Encrypted: Rk9PQkFS...]
    DEC --> DECRYPT[IdEncryptionService.Decrypt()]
    DECRYPT --> DB
```

## Implementation

```csharp
public class IdEncryptionService : IIdEncryptionService
{
    private readonly byte[] _key;   // 256-bit AES key from configuration
    private readonly byte[] _iv;    // 128-bit initialization vector

    public string Encrypt(Guid id)
    {
        using var aes = Aes.Create();
        aes.Key = _key;
        aes.IV = _iv;
        
        var encryptor = aes.CreateEncryptor();
        var idBytes = id.ToByteArray();         // 16 bytes (128 bits)
        var encrypted = encryptor.TransformFinalBlock(idBytes, 0, idBytes.Length);
        
        return Convert.ToBase64String(encrypted)
            .Replace("+", "-")    // URL-safe Base64
            .Replace("/", "_")
            .TrimEnd('=');        // Remove padding
    }

    public Guid Decrypt(string encryptedId)
    {
        var base64 = encryptedId
            .Replace("-", "+")
            .Replace("_", "/");
        
        // Restore Base64 padding
        switch (base64.Length % 4)
        {
            case 2: base64 += "=="; break;
            case 3: base64 += "="; break;
        }
        
        using var aes = Aes.Create();
        aes.Key = _key;
        aes.IV = _iv;
        
        var decryptor = aes.CreateDecryptor();
        var encryptedBytes = Convert.FromBase64String(base64);
        var decrypted = decryptor.TransformFinalBlock(encryptedBytes, 0, encryptedBytes.Length);
        
        return new Guid(decrypted);
    }
}
```

## Security Properties

| Property | Value | Detail |
|----------|-------|--------|
| **Algorithm** | AES-256-CBC | Symmetric block cipher |
| **Key size** | 256 bits | Same strength as military-grade encryption |
| **IV size** | 128 bits | One block size |
| **Input** | 16 bytes (GUID) | Fits in single AES block |
| **Output** | 32 bytes → ~44 chars Base64url | Exactly 2× input size due to padding |
| **Deterministic** | Yes (same key+IV) | Same GUID always produces same ciphertext |

> **Note**: The encryption is deterministic (same GUID → same ciphertext) because the key and IV are fixed. This is intentional — it allows clients to cache and compare encrypted IDs. However, it means the encryption prevents enumeration but not correlation.

## When IDs Are Encrypted

| Use Case | Encrypted? | Reason |
|----------|-----------|--------|
| **Menu item IDs** (external) | ✅ Yes | Prevent menu structure enumeration |
| **Tenant IDs** (in some responses) | ✅ Yes | Prevent tenant enumeration |
| **Internal API responses** | ❌ No | Performance, trusted context |
| **Webhook payloads** | Optional | Configurable per subscription |
| **Audit logs** | ❌ No | Internal use, needs real IDs |
| **JWT claims** | ❌ No | Token is already signed/encrypted |

## Configuration

```json
// appsettings.json
{
  "IdEncryption": {
    "Key": "base64-encoded-32-byte-key",
    "IV": "base64-encoded-16-byte-iv"
  }
}
```

> **⚠️ Key Rotation**: Changing the key invalidates all previously encrypted IDs. Plan key rotation carefully and provide a migration path.
