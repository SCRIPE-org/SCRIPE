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

<!-- IdEncryptionService.cs -->
```csharp
/// <summary>
/// Obfuscates internal Guid IDs for external API responses.
/// Prevents enumeration attacks (incrementing IDs to discover resources).
/// Uses AES encryption with a per-tenant key.
/// </summary>
public class IdEncryptionService : IIdEncryptionService
{
    public string Encrypt(Guid id)
    {
        var bytes = id.ToByteArray();
        var encrypted = _aes.Encrypt(bytes);
        return Base64UrlEncoder.Encode(encrypted);
        // Output: "dGhpcyBpcyBhIHRlc3Q" (URL-safe, no padding)
    }

    public Guid Decrypt(string encryptedId)
    {
        var bytes = Base64UrlEncoder.Decode(encryptedId);
        var decrypted = _aes.Decrypt(bytes);
        return new Guid(decrypted);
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

| Data Type | Protection | Where |
| --- | --- | --- |
| Passwords | BCrypt (work factor 12) | Database |
| OTP Codes | BCrypt hashed (never stored plaintext) | Database |
| Refresh Tokens | SHA-256 hashed | Database |
| 2FA Secrets | AES-256 encrypted | Database |
| Backup Codes | BCrypt hashed individually | Database |
| JWT Signing Key | HMAC-SHA256 or RSA key | appsettings (env var in prod) |
| Connection Strings | DPAPI or Azure Key Vault | appsettings / env vars |
| File Uploads | Tenant-scoped paths + ACL | Blob Storage |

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

[security.dataProtection.rightToDeleteDesc]

### 📋 Portabilité des Données

[security.dataProtection.dataPortabilityDesc]

### 🔒 Gestion du Consentement

[security.dataProtection.consentDesc]

### 📊 Piste d'Audit pour la Conformité

[security.dataProtection.auditTrailDesc]

### 🏢 Ciblage du Filtre de Requête

[security.dataProtection.tenantScopingDesc]

### ⏰ Politiques de Conservation des Données

[security.dataProtection.retentionDesc]

---

## See Also

- [Vue d'ensemble de la Sécurité](../../technical-docs/04-security)
- [Authentification en Profondeur](../../technical-docs/04-security)
- [Audit et Conformité](../../technical-docs/04-security)

