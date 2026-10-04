# Protección de Datos

Aislamiento de inquilinos, encriptación en reposo y tránsito, campos restringidos y cumplimiento GDPR.

Toda la infraestructura de protección detrás de la manipulación interna de la información en SCRIPE.

## Aislamiento de Datos de Inquilinos

El middleware contextual del JWT impone el aislamiento desde el nivel más bajo (EF Core Global Filters).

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
> Al llamar a IgnoreQueryFilters(), anulas la defensa básica del ORM contra el aislamiento del inquilino, asegurate de acotarlo a mano en el LINQ.

## Cifrado de IDs

Las IDs base pueden empaquetarse con AES-256 en salida hacia las APIs públicas para frustrar el rasgueo o adivinación de recursos.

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

## Restricción de Campos Sensibles

Saneamiento dinámico en el middleware antes de lanzar el JSON de respuesta si el rol carece de los privilegios exactos de visibilidad del campo.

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

## Servicios Conscientes del Inquilino (Tenant-Aware)

Uso de la inyección de la interfaz IDataScopeService para extraer el inquilino sin acoplarse al Request HTTP general.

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

## Encriptación de Datos en Reposo (Data at Rest)

Las bases utilizan TDE (Transparent Data Encryption), mientras que secretos específicos se encriptan bajo la API Data Protection de ASP.NET Core.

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

## Encriptación de Datos en Tránsito (Data in Transit)

Comunicación obligatoria sobre túneles TLS 1.2+ y encabezados HSTS en despliegue productivo.

- HTTPS enforced via HSTS (Strict-Transport-Security: max-age=31536000)
- TLS 1.2+ required — older protocols rejected
- Certificate pinning supported for mobile clients
- SignalR WebSocket connections use WSS (encrypted WebSocket)
- Inter-service communication uses mTLS in Kubernetes
- Cookie attributes: Secure, HttpOnly, SameSite=Strict

## Cumplimiento de la Normativa GDPR

Soporta nativamente las leyes de Portabilidad y Derecho al Olvido (Right to delete).

### 🗑️ Derecho a ser Borrado

Borrado permanente y garantizado de registros y datos personales en todas las bases de datos ante solicitudes formales.

### 📋 Portabilidad de Datos

Exportación completa en formato legible por máquina (JSON) de todos los datos vinculados al usuario.

### 🔒 Gestión del Consentimiento

Registro inmutable de marcas de tiempo de consentimiento, versiones de términos y agentes de usuario.

### 📊 Trazabilidad para la Auditoría Normativa

Auditoría protegida contra manipulación de cada lectura, edición, exportación o supresión de datos sensibles.

### 🏢 Alcance de Filtros de Consulta

Aislamiento estricto entre organizaciones que garantiza que los datos personales nunca trasciendan el entorno del inquilino.

### ⏰ Políticas de Retención de Datos

Depuración y anonimización automática en segundo plano conforme a normativas y políticas de custodia.

---

## See Also

- [Visión General de la Seguridad](../../technical-docs/22-security)
- [Autenticación a Fondo](../../technical-docs/03-module-identity)
- [Auditoría y Cumplimiento](../../technical-docs/22-security)

