# Protección de Datos

Aislamiento de inquilinos, encriptación en reposo y tránsito, campos restringidos y cumplimiento GDPR.

Toda la infraestructura de protección detrás de la manipulación interna de la información en NEXORA.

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

[security.dataProtection.rightToDeleteDesc]

### 📋 Portabilidad de Datos

[security.dataProtection.dataPortabilityDesc]

### 🔒 Gestión del Consentimiento

[security.dataProtection.consentDesc]

### 📊 Trazabilidad para la Auditoría Normativa

[security.dataProtection.auditTrailDesc]

### 🏢 Alcance de Filtros de Consulta

[security.dataProtection.tenantScopingDesc]

### ⏰ Políticas de Retención de Datos

[security.dataProtection.retentionDesc]

---

## See Also

- [Visión General de la Seguridad](../../technical-docs/04-security)
- [Autenticación a Fondo](../../technical-docs/04-security)
- [Auditoría y Cumplimiento](../../technical-docs/04-security)

