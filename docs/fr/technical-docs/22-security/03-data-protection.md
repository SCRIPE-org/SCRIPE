# Protection des Données

Isolation des locataires, cryptage des données au repos et en transit, champs restreints et conformité RGPD.

SCRIPE protège les données à chaque couche de la base de données au réseau.

## Isolation des Données des Locataires

Les données sont isolées via le filtre global d'EF Core appliqué dynamiquement à chaque requête LINQ.

**Multi-Layer Tenant Isolation**

```mermaid
graph TD
    req(["Incoming Request"])
    jwt(["JWT tenant_id Claim"])
    %% jwt: Extracted by TenantContextMiddleware
    scope{{"IDataScopeService"}}
    %% scope: Sets current tenant context
    filter(["EF Global Query Filter"])
    %% filter: WHERE TenantId = @currentTenantId
    data(["Tenant-Scoped Data Only"])
    req --> jwt
    jwt --> scope
    scope --> filter
    filter --> data
```

<!-- TenantContextMiddleware.cs -->
<!-- highlight lines: 11, 12, 13, 14 -->
```csharp
/// <summary>
/// Extracts tenant_id from JWT claims and sets it in IDataScopeService.
/// All subsequent DB queries are automatically scoped to this tenant.
/// </summary>
public class TenantContextMiddleware
{
    public async Task InvokeAsync(HttpContext context, IDataScopeService dataScopeService)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var tenantClaim = context.User.FindFirst("tenant_id");
            if (tenantClaim != null && Guid.TryParse(tenantClaim.Value, out var tenantId))
            {
                dataScopeService.SetCurrentTenant(tenantId);
            }
        }

        await _next(context);
    }
}
```

<!-- DataScopeService — Scoping Mechanism -->
<!-- highlight lines: 10, 11, 12, 13, 14, 15 -->
```csharp
public class DataScopeService : IDataScopeService
{
    private Guid? _currentTenantId;

    public Guid? CurrentTenantId => _currentTenantId;

    public void SetCurrentTenant(Guid tenantId)
        => _currentTenantId = tenantId;

    // Used by EF Core global query filter
    public Expression<Func<T, bool>> GetTenantFilter<T>()
        where T : ITenantAwareEntity
    {
        var tenantId = _currentTenantId
            ?? throw new UnauthorizedAccessException("No tenant context");
        return entity => entity.TenantId == tenantId;
    }
}
```

> [!CAUTION]
> L'appel de IgnoreQueryFilters() court-circuite TOUS les filtres. Ajoutez toujours un .Where() limitant au locataire dans vos requêtes pour empêcher les fuites de données.

## Chiffrement des ID

Possibilité de chiffrer les ID (Guid) des entités en AES-256 dans les réponses API pour prévenir les attaques d'énumération.

**ID Encryption & Decryption Pipeline**

```mermaid
graph LR
    guid["Guid ID (16B)"]
    enc(["IdEncryptionService"])
    %% enc: AES-GCM Authenticated Encryption
    nonce(["Random Nonce (12B)"])
    wire{{"Wire Format: [Nonce 12B][Tag 16B][Ciphertext]"}}
    b64(["Base64Url Encoding"])
    ext(["URL-Safe String ID"])
    guid --> enc
    nonce --> enc
    enc --> wire
    wire --> b64
    b64 --> ext
```

<!-- IdEncryptionService.cs -->
```csharp
/// <summary>
/// AES-GCM authenticated encryption service for IDs.
/// Encrypts Guid and int IDs to URL-safe base64 strings.
///
/// Uses AES-GCM (Galois/Counter Mode) which provides both confidentiality
/// and integrity — immune to padding oracle attacks unlike AES-CBC.
///
/// Wire format: [Nonce 12B][Tag 16B][Ciphertext]
/// </summary>
public sealed class IdEncryptionService : IIdEncryptionService
{
    private const int NonceSize = 12; // AES-GCM standard nonce size
    private const int TagSize = 16;   // AES-GCM standard tag size
    private readonly byte[] _key;     // 32-byte key derived from config

    public IdEncryptionService(IOptions<IdEncryptionOptions> options, IHostEnvironment? environment = null)
    {
        var keyString = options.Value.Key;
        var minLength = options.Value.MinimumKeyLength; // Min 32 chars
        
        // Startup safety checks - fail-closed model
        if (string.IsNullOrWhiteSpace(keyString) || keyString.Length < minLength)
            throw new InvalidOperationException("Key is missing or too weak.");

        // Rejects placeholder keys ("change-this") in Production environments
        if (options.Value.RejectPlaceholderKeysInProduction && environment?.IsProduction() == true && IsPlaceholder(keyString))
            throw new InvalidOperationException("Do not use placeholders in production!");

        _key = Encoding.UTF8.GetBytes(keyString[..32]);
    }

    public string Encrypt(Guid id)
    {
        var plainBytes = id.ToByteArray();
        var nonce = new byte[NonceSize];
        RandomNumberGenerator.Fill(nonce);

        var ciphertext = new byte[plainBytes.Length];
        var tag = new byte[TagSize];

        using var aesGcm = new AesGcm(_key, TagSize);
        aesGcm.Encrypt(nonce, plainBytes, ciphertext, tag);

        // Combined wire format: [nonce][tag][ciphertext]
        var combined = new byte[NonceSize + TagSize + ciphertext.Length];
        Buffer.BlockCopy(nonce, 0, combined, 0, NonceSize);
        Buffer.BlockCopy(tag, 0, combined, NonceSize, TagSize);
        Buffer.BlockCopy(ciphertext, 0, combined, NonceSize + TagSize, ciphertext.Length);

        return Convert.ToBase64String(combined).Replace('+', '-').Replace('/', '_').TrimEnd('=');
    }

    public Guid Decrypt(string encryptedId)
    {
        var combined = Convert.FromBase64String(encryptedId.Replace('-', '+').Replace('_', '/') + GetPadding(encryptedId));
        if (combined.Length < NonceSize + TagSize)
            throw new CryptographicException("Ciphertext is too short.");

        var nonce = new byte[NonceSize];
        var tag = new byte[TagSize];
        var ciphertext = new byte[combined.Length - NonceSize - TagSize];

        Buffer.BlockCopy(combined, 0, nonce, 0, NonceSize);
        Buffer.BlockCopy(combined, NonceSize, tag, 0, TagSize);
        Buffer.BlockCopy(combined, NonceSize + TagSize, ciphertext, 0, ciphertext.Length);

        var plaintext = new byte[ciphertext.Length];
        using var aesGcm = new AesGcm(_key, TagSize);
        aesGcm.Decrypt(nonce, ciphertext, tag, plaintext);

        return new Guid(plaintext);
    }
}
```

## Champs Restreints (Sécurité au Niveau des Champs)

La FieldProjectionMiddleware filtre le JSON sortant pour supprimer les champs sensibles non autorisés pour ce rôle.

<!-- RestrictedFieldsAuthorizationFilter.cs -->
```csharp
/// <summary>
/// ASP.NET Core authorization filter that checks if the current user's role
/// has permission to view specific fields in the response.
/// Fields are configured per-role in the RolePermission entity.
/// </summary>
public class RestrictedFieldsAuthorizationFilter : IAsyncAuthorizationFilter
{
    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var roleId = context.HttpContext.User.FindFirst("role_id")?.Value;
        if (roleId is null) return;

        var restrictedFields = await _rolePermRepo
            .GetRestrictedFieldsAsync(Guid.Parse(roleId));

        if (restrictedFields.Any())
        {
            // Store in HttpContext.Items for response serializer
            context.HttpContext.Items["RestrictedFields"] = restrictedFields;
        }
    }
}

// In response serialization:
// Fields listed in RestrictedFields are replaced with "***" or omitted
```

## Services Sensibles aux Locataires (Tenant-Aware)

Les services injectent IDataScopeService pour récupérer l'ID du locataire à la volée depuis le JWT.

| Service | Purpose | Key Methods |
| --- | --- | --- |
| ITenantGuardianService | Validates tenant hierarchy operations | ValidateHierarchy(), CanAccessChild(), CanCreateSubTenant() |
| ITenantQuotaService | Enforces resource limits per tenant | CheckAdminQuota(), CheckUserQuota(), CheckStorageQuota() |
| ITenantPasswordValidator | Tenant-level password policy enforcement | ValidateAsync() — checks min length, complexity, history |
| IAdminSecurityService | Protected admin operations | IsProtected(), CanTransfer(), ValidateTransfer() |

<!-- TenantGuardianService — Hierarchy Validation -->
<!-- highlight lines: 15, 16, 17, 18, 19 -->
```csharp
public class TenantGuardianService : ITenantGuardianService
{
    /// <summary>
    /// Validates that a tenant operation doesn't violate hierarchy rules:
    /// - Cannot create circular parent references
    /// - Cannot delete a tenant with active children
    /// - Cannot move a tenant under its own descendant
    /// </summary>
    public async Task<Result> ValidateHierarchy(
        Guid tenantId, Guid? newParentId, CancellationToken ct)
    {
        if (newParentId is null) return Result.Success();

        // Check for circular reference
        var ancestors = await GetAllAncestorsAsync(newParentId.Value, ct);
        if (ancestors.Contains(tenantId))
            return Result.Failure(new AppError(
                "Tenant.CircularReference",
                "Cannot set a descendant as parent — circular reference"
            ));

        return Result.Success();
    }
}
```

## Chiffrement des Données au Repos

Utilisation du TDE au niveau de la base de données et de l'API de Protection des Données ASP.NET Core.

**Database Column Level Encryption & Hashing Architecture**

```mermaid
graph TD
    inp["Sensitive Inputs"]
    pwd(["Passwords / Backup Codes"])
    ref(["Refresh Tokens"])
    secret(["OIDC Client Secrets"])
    tfa(["2FA TOTP Secrets"])
    pii(["GDPR Erasure PII"])
    bcrypt{{"BCrypt Hash"}}
    %% bcrypt: Work Factor = 12 slow hash
    sha{{"SHA-256 Hash"}}
    %% sha: One-way secure hashing
    aes(["AES-GCM Encrypted"])
    %% aes: Symmetric key encryption
    aes256(["AES-256 Encrypted"])
    sha256_trunc{{"SHA-256 Truncated (16 char)"}}
    %% sha256_trunc: Stable anonymized token
    db(["Secure Database Store"])
    inp --> pwd
    inp --> ref
    inp --> secret
    inp --> tfa
    inp --> pii
    pwd --> bcrypt
    ref --> sha
    secret --> aes
    tfa --> aes256
    pii --> sha256_trunc
    bcrypt --> db
    sha --> db
    aes --> db
    aes256 --> db
    sha256_trunc --> db
```

| Data Type | Protection Method | Symmetric/Hash Algorithm | Storage / Location |
| --- | --- | --- | --- |
| Passwords | One-Way Salting & Hashing | BCrypt (Work Factor 12) | Database (IdentityDb) |
| OTP Codes | Eager One-Way Hashing | BCrypt (never stored in plaintext) | Database (IdentityDb) |
| Refresh Tokens | One-Way Hashing | SHA-256 | Database (IdentityDb) |
| 2FA Secrets | Symmetric Encryption at Rest | AES-256 | Database (IdentityDb) |
| Backup Codes | One-Way Salting & Hashing | BCrypt (hashed individually) | Database (IdentityDb) |
| OIDC Client Secrets | Symmetric Encryption at Rest | AES-GCM (IdEncryptionService) | Database (IdentityDb) |
| JWT Signing Key | HMAC Signature Verification | HMAC-SHA256 or RSA key | appsettings.json / Environment Variable |
| Connection Strings | Symmetric Data Protection / Secret Vault | DPAPI / Environment Variables | appsettings.Production.json / Env vars |
| File Uploads | Tenant Isolation + Strict ACLs | Encrypted Blob Paths | Blob Storage (S3 / Azure Blob) |
| GDPR Erasure PII | Stable Irreversible Anonymization | ANONYMIZED- + SHA-256 (first 16 chars) | Database (Identifiable Fields) |

## Chiffrement des Données en Transit

Toutes les communications en production passent par TLS 1.2+ ou supérieur avec en-têtes HSTS.

- HTTPS enforced via HSTS (Strict-Transport-Security: max-age=31536000)
- TLS 1.2+ required — older protocols rejected
- Certificate pinning supported for mobile clients
- SignalR WebSocket connections use WSS (encrypted WebSocket)
- Inter-service communication uses mTLS in Kubernetes
- Cookie attributes: Secure, HttpOnly, SameSite=Strict

## Conformité RGPD

SCRIPE gère la portabilité, le consentement et le droit à l'oubli des utilisateurs (right to delete).

### 🗑️ Droit à l'Effacement

Suppression définitive et certifiée des données à caractère personnel dans l'ensemble des bases du locataire.

### 📋 Portabilité des Données

Exportation exhaustive et normalisée au format JSON de l'ensemble des données associées au profil.

### 🔒 Gestion du Consentement

Traçabilité inaltérable des horodatages de consentement, versions des politiques et métadonnées client.

### 📊 Piste d'Audit pour la Conformité

Journalisation d'audit probante pour chaque lecture, mise à jour, export ou suppression de données confidentielles.

### 🏢 Ciblage du Filtre de Requête

Cloisonnement hermétique inter-locataires empêchant toute fuite de données personnelles hors du périmètre attribué.

### ⏰ Politiques de Conservation des Données

Purge et anonymisation automatiques en tâche de fond conformément aux calendriers légaux de conservation.

---

## See Also

- [Vue d'ensemble de la Sécurité](../../technical-docs/22-security)
- [Authentification en Profondeur](../../technical-docs/03-module-identity)
- [Audit et Conformité](../../technical-docs/22-security)

