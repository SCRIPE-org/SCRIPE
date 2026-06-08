# Multitenencia (Multi-Tenancy)

Aislamiento de datos a nivel de fila, inquilinos jerárquicos, configuración por inquilino, personalización de marca y arquitectura de alcance.

SCRIPE soporta multitenencia completa con aislamiento de datos a nivel de fila utilizando filtros de consulta globales de EF Core.

## Arquitectura

**Multi-Tenant Data Isolation**

```mermaid
graph TD
    req["Incoming Request"]
    jwt(["Extract TenantId from JWT"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @tid"])
    req --> jwt
    jwt --> filter
    filter --> db
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## Jerarquía de Inquilinos

Los inquilinos forman una estructura de árbol a través de ParentTenantId, lo que permite ramas, sucursales y departamentos.

<!-- Tenant.cs  Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK †’ tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## Características del Inquilino (Tenant)

### shield Aislamiento de Datos

Aislamiento a nivel de fila que incluye automáticamente WHERE TenantId = @CurrentTenant.

### settings Configuraciones por Inquilino

Cuotas, políticas de seguridad y de auditoría configuradas individualmente para cada inquilino.

### image Marca Personalizada

Subida de logos y personalización de interfaz por inquilino.

### users Alcance de Usuarios

Los administradores de inquilinos solo pueden ver y gestionar a sus propios usuarios.

### key Alcance de Roles

Los roles se crean con permisos limitados al inquilino.

### database Alcance de Datos

Todos los datos de negocio se restringen automáticamente al inquilino, sin riesgo de fugas de datos cruzadas.

## Configuraciones del Inquilino

Cada inquilino tiene una entidad TenantSettings 1:1 con 4 grupos de configuración.

#### Quota Settings

```csharp
// TenantSettings.cs  Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs  Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs  Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs  Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## Creación Automática de Roles

Al crear un inquilino, se generan automáticamente roles base (Super Admin y Default).

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=true, Priority=100 | Basic read-only permissions |

## Protección contra Borrado en Cascada

Eliminar un inquilino es una operación peligrosa. Se proporciona un endpoint especial para contabilizar los descendientes afectados antes del borrado.

> [!WARNING]
> Eliminar un inquilino es una operación peligrosa. Se proporciona un endpoint especial para contabilizar los descendientes afectados antes del borrado.

## Herencia de Permisos

Un inquilino hijo nunca puede tener más permisos que su inquilino padre; la lista disponible se filtra en cascada.

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## Endpoints CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

## Endpoints de Jerarquía

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

## Endpoints de Configuración

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

## Endpoints de Permisos

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

## Endpoints de Desglose (Drill-Down)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> Los logos de los inquilinos se sirven a través del middleware de archivos estáticos en /storage/tenants/{tenantId}/logo.{ext}.

## Gestión de Dominios

Cada inquilino puede tener múltiples dominios — un subdominio generado automáticamente al crear el inquilino, además de dominios personalizados opcionales agregados por los administradores. El sistema soporta verificación de dominio basada en DNS para probar la propiedad de dominios personalizados antes de que se activen. Toda la configuración relacionada con dominios está completamente externalizada en appsettings.json, permitiendo rebranding sin fricciones y configuraciones de multi-despliegue.

### Tipos de Dominio

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) | [app.acme.com] | Yes | No — requires DNS verification |

### Arquitectura de Resolución de Dominios

Cuando llega una solicitud, el sistema resuelve el inquilino buscando el nombre de host en la tabla TenantDomain. Los dominios generados automáticamente (ej. sofa.scripe.org) siempre están verificados y se resuelven inmediatamente. Los dominios personalizados deben pasar la verificación DNS primero. Un mecanismo de respaldo usando el parámetro de consulta ?code= está disponible para entornos de desarrollo donde DNS no está configurado.

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Extract Host Header / ?domain="])
    lookup{{"Lookup TenantDomain by FQDN"}}
    found(["Domain Found & Verified?"])
    resolve(["Resolve Tenant → Set TenantId"])
    fallback["Fallback: ?code=CODE"]
    req --> host
    host --> lookup
    lookup --> found
    found -->|"Yes"| resolve
    found -->|"No"| fallback
```

### Flujo de Verificación DNS

Los dominios personalizados requieren verificación DNS para probar la propiedad. Cuando un administrador agrega un dominio personalizado, el sistema genera un token de verificación único. El administrador configura dos registros DNS: un registro CNAME apuntando el dominio al CnameTarget de la plataforma, y un registro TXT en {VerificationPrefix}.{domain} conteniendo el token de verificación. Una vez configurado, hacer clic en 'Verificar' activa una consulta DNS para confirmar que ambos registros están presentes.

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin adds custom domain"]
    token(["System generates verification token"])
    dns{{"Admin configures DNS records"}}
    cname(["CNAME: domain → {CnameTarget}"])
    txt(["TXT: {VerificationPrefix}.{domain}"])
    verify(["Click 'Verify' → DNS lookup"])
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
```

> [!NOTE]
> La verificación DNS es actualmente un proceso dirigido por la interfaz de usuario donde el administrador hace clic en 'Verificar' para activar la comprobación. El backend está listo para la integración completa de resolución DNS. Los dominios generados automáticamente omiten la verificación por completo — siempre son de confianza.

### Dominio de Plataforma Configurable

Cada valor relacionado con dominios es configurable a través de la sección Tenancy en appsettings.json. Esto significa que puede cambiar la marca de toda la plataforma — cambiando el dominio base, el destino CNAME, el prefijo de verificación y el prefijo de token — editando un solo bloque de configuración. Cero cambios de código requeridos. El backend inyecta TenancySettings a través de IOptions<T>, y el frontend recibe el destino CNAME y el prefijo de verificación de la respuesta API GET /domains.

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
// All domain-related values are configurable — zero hardcoded strings.
// Change these when rebranding or deploying to a different domain.
{
  "Tenancy": {
    "PlatformDomain": "scripe.org",       // Auto-subdomains: {code}.scripe.org
    "CnameTarget": "admin.scripe.org",      // DNS instruction: CNAME → this
    "VerificationPrefix": "_scr-verify",// TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.org";
    public string CnameTarget { get; init; } = "admin.scripe.org";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.org | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions | [admin.scripe.org] | [app.myapp.io] |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _myapp-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | ma_ |

> [!TIP]
> Para desplegar en un dominio completamente diferente (ej. myplatform.io en lugar de scripe.org), simplemente actualice los 4 valores en appsettings.json. Todos los subdominios generados automáticamente, instrucciones DNS y tokens de verificación usarán automáticamente los nuevos valores.

### Endpoints de API de Dominios

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [Autenticación](../../technical-docs/03-features)
- [Roles y Permisos (RBAC)](../../technical-docs/03-features)

