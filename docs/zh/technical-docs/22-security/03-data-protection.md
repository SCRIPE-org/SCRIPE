# 数据保护

租户隔离、静态与传输加密、字段级控制、ID 加密及 GDPR 合规。

SCRIPE 在每一层保护数据——从传输层加密到 ORM 级别的行数据隔离。

## 租户数据隔离

通过 EF Core 全局查询过滤器，所有的数据库读取均自动挂载租户限定条件。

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
> IgnoreQueryFilters() 会绕过隔离系统，请必须配合 .Where(e => e.TenantId) 一起使用防范越权。

## ID 加密

可选将数据库的 Guid ID 进行 AES-256 加密后再返回给客户端，防止枚举攻击。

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

## 受限字段 (字段级安全)

FieldProjectionMiddleware 在 JSON 序列化阶段，拦截并擦除越权访问的敏感属性。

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

## 感知租户的服务 (Tenant-Aware Services)

服务层通过注入 IDataScopeService 直接获取租户上下文，而不是依赖请求头。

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

## 静态数据加密 (Data at Rest)

采用数据库级的 TDE 加密，并结合 ASP.NET Core Data Protection API 加密特定机密字段。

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

## 传输中数据加密

强制 TLS 1.2+ 加密并在生产环境启用了 HSTS 策略。

- HTTPS enforced via HSTS (Strict-Transport-Security: max-age=31536000)
- TLS 1.2+ required — older protocols rejected
- Certificate pinning supported for mobile clients
- SignalR WebSocket connections use WSS (encrypted WebSocket)
- Inter-service communication uses mTLS in Kubernetes
- Cookie attributes: Secure, HttpOnly, SameSite=Strict

## GDPR 合规性

SCRIPE 提供 GDPR 合规机制，包含数据可移植性、被遗忘权、同意跟踪等。

### 🗑️ 被遗忘权 (Right to Delete)

在收到合规请求后，一键跨租户底层全量数据库永久物理擦除用户个人数据与身份凭证。

### 📋 数据可移植性

支持将用户关联的全量个人业务历史、系统日志及附件以标准 JSON 机器可读格式完整打包导出。

### 🔒 同意管理

仅追加模式持久化留存每一次用户授权知情同意的精确时间戳、协议版本及客户端设备指纹证据链。

### 📊 合规审计追踪

对涉及核心个人敏感信息的任何读取、变更、批量导出及删除行为进行不可篡改的证据审计存证。

### 🏢 查询过滤器作用域

内核级多租户严密物理隔离，确保任何个人身份数据绝无可能越界渗漏至任何外部组织。

### ⏰ 数据保留策略

依据行业法律法规与企业数据留存年限要求，全自动执行后台数据脱敏、匿名化及物理销毁作业。

---

## See Also

- [安全概述](../../technical-docs/22-security)
- [深入身份验证](../../technical-docs/03-module-identity)
- [审计与合规 (Audit & Compliance)](../../technical-docs/22-security)

