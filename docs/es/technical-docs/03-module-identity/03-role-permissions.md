# Roles y Permisos (RBAC)

Sistema RBAC con sobreescritura de alcance (scope override), restricciones a nivel de campo, anti-escalada y roles a nivel de inquilino.

SCRIPE implementa un sistema RBAC (Control de Acceso Basado en Roles) completo y altamente optimizado con permisos modulares basados en categorías, sobreescrituras de alcance, restricciones a nivel de campo (FLS) y delimitación por inquilino. Los permisos se cargan dinámicamente desde proveedores, se almacenan en caché del lado del servidor usando IMemoryCache y se validan mediante verificadores programáticos.

## Jerarquía de Permisos

**Permission Hierarchy**

```mermaid
graph TD
    super["System Protected Admin (Full Access)"]
    admin{{"Tenant Super Admin"}}
    manager(["Custom Tenant Roles"])
    user["Default / Regular User Roles"]
    super -->|"Spawns"| admin
    admin -->|"Creates & Configures"| manager
    manager -->|"Assigns"| user
```

## Sistema de Permisos

Los permisos siguen una convención de nomenclatura estricta {Resource}.{Action}. En lugar de declaraciones estáticas, cada módulo de backend define sus permisos implementando IModulePermissionProvider (por ejemplo, IdentityPermissionProvider, CompliancePermissionProvider). Al iniciar la aplicación, estos proveedores se descubren automáticamente y el DatabaseSeeder utiliza PermissionSeeder.SyncFromProvidersAsync para sincronizar e inicializar los permisos en la base de datos.

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate, Transfer | admins.view, admins.create, admins.impersonate, admins.transfer |
| Role Management | Create, Read, Update, Delete, Assign Permissions, Clone Role | roles.view, roles.create, roles.manage_permissions, roles.clone |
| Tenant Management | Create, Read, Update, Delete, Settings, Drill-Down, Cascade Delete | tenants.view, tenants.create, tenants.drill_down, tenants.cascade_delete |
| Compliance & Privacy | Regulations, Consent Management, DSR Create/Review/Execute | compliance_regulations.view, compliance_dsr.execute, compliance_consent.manage |
| Audit Logs | Read, Export, View Children | audit.view, audit.export, audit.view_children |
| Dashboard | View Stats, View Charts, View Security Feed | dashboard.view, analytics.view, security.view |

## Sobreescritura de Alcance (Control de Acceso a Datos)

Cada RolePermission puede sobreescribir el alcance predeterminado de un permiso a través del campo ScopeOverride. El DataScopeService resuelve el alcance efectivo utilizando una lista de prioridad estricta: 1) Contexto de exploración (claim ContextTenantId), 2) Sobreescritura de alcance de RolePermission, 3) Verificación de modo Dios (SystemProtectedAdmin), 4) Bandera de jerarquía (IncludeChildTenants), 5) Inquilino asignado, 6) Reserva global. Cuando se asignan múltiples roles, AdminSecurityService.GetWidestScope resuelve el alcance más amplio: all_tenants > hierarchy > own_tenant > own. Para evitar fugas de privilegios, los administradores de inquilinos están estrictamente limitados a su propia subjerarquía durante la resolución del alcance.

<!-- RolePermission.cs -->
<!-- highlight lines: 6, 7, 9, 10 -->
```csharp
public class RolePermission : AuditableEntity
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }

    // Override the permission's default scope for THIS role
    public string? ScopeOverride { get; set; }

    // JSON array of field names hidden for this role
    public string? RestrictedFieldsJson { get; set; }
    // Example: ["salary", "ssn", "bankAccount"]

    // Navigation
    public virtual Role Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}
```

| Scope Value | Data Access Description | Use Case / Scoping Boundary |
| --- | --- | --- |
| all_tenants | System-wide access across all tenants in the system | Super admin global operations |
| context_tenant | Data restricted to a specific tenant context (drill-down mode) | Super admin tenant drill-down |
| hierarchy | Data from own tenant + all descendant child tenants | Branch manager overseeing sub-tenants |
| own_tenant | Data from own tenant only (default isolation boundary) | Default for tenant-level administrators |
| own | Only data created by the current user (CreatedBy == UserId) | Individual team members seeing only their entries |

## Pipeline de Autorización

La autorización está desacoplada de las configuraciones estáticas. El DynamicPermissionPolicyProvider construye dinámicamente políticas de autorización de ASP.NET Core para rutas que contienen el atributo [PermissionRequired]. Para mantener el tamaño del token JWT por debajo de los 400 bytes, los permisos de los usuarios no se almacenan en los claims, sino que se guardan en el caché del servidor mediante AdminPermissionCache (con una expiración deslizante de 10 minutos). El almacenamiento en caché utiliza un CancellationTokenSource central para una invalidación global segura entre hilos ante cualquier modificación de roles. Las verificaciones programáticas se realizan en los controladores y servicios a través de la interfaz IPermissionChecker.

<!-- Authorization & Security Attributes -->
<!-- highlight lines: 3, 4, 7, 10, 13, 14 -->
```csharp
// Route-level and pipeline authorization attributes

// 1. Dynamic RBAC verification with dynamic policy generation
[PermissionRequired("admins.view")]

// 2. Requires active administrator token
[AdminOnly]

// 3. Requires standard client/user token
[UserOnly]

// 4. Rate limiting policies applied per-user or at auth endpoints
[EnableRateLimiting("per-user")]
[EnableRateLimiting("login")]
```

**Permission Policy & Caching Flow**

```mermaid
graph LR
    req["Request with [PermissionRequired]"]
    policy(["DynamicPermissionPolicyProvider
(Resolves dynamic policy)"])
    handler{{"PermissionAuthorizationHandler
(Evaluates requirements)"}}
    cache(["AdminPermissionCache
(Checks IMemoryCache - 10m sliding)"])
    db_load["LoadAndCacheAsync
(DB Fallback)"]
    checker(["PermissionChecker
(Validates tenant & scopes)"])
    decision["Allow / Deny access"]
    req --> policy
    policy --> handler
    handler --> cache
    cache -->|"Cache Miss"| db_load
    cache -->|"Cache Hit"| checker
    db_load --> checker
    checker --> decision
```

## Restricciones a Nivel de Campo

La seguridad a nivel de campo (FLS) permite a los administradores restringir campos específicos de una entidad para roles determinados. Los campos restringidos se configuran como un arreglo JSON de rutas de cadenas (por ejemplo, ["salary", "ssn"]) y se almacenan en la columna RestrictedFieldsJson (varchar/nvarchar/VARCHAR2 de hasta 2000 caracteres) de la tabla RolePermission. Durante la ejecución, el RestrictedFieldsAuthorizationFilter identifica el recurso de destino y establece HttpContext.Items["RestrictedFields"]. El FieldProjectionMiddleware intercepta las respuestas JSON HTTP 2xx, analiza el cuerpo en un árbol de JsonNode y anula recursivamente las propiedades restringidas que coincidan con la ruta exacta o relativa (por ejemplo, address.street) para evitar la sobrecarga de reflexión.

<!-- RestrictedFieldsJson Example -->
<!-- highlight lines: 3, 4, 11, 12, 13 -->
```json
// RolePermission for role "HR_VIEWER" on permission "admins.view"
{
  "scopeOverride": "own_tenant",
  "restrictedFieldsJson": "["salary", "ssn", "bankAccount", "nationalId"]"
}

// API Response: restricted fields are recursively nullified by middleware
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@example.com",
  "salary": null,       // Nullified
  "ssn": null,          // Nullified
  "bankAccount": null   // Nullified
}
```

<!-- FieldProjectionMiddleware.cs (Recursive Nullification) -->
<!-- highlight lines: 10, 11, 12, 22 -->
```csharp
private void FilterNode(JsonNode? node, HashSet<string> restrictedFields, string path)
{
    if (node == null) return;

    if (node is JsonObject obj)
    {
        var keysToNullify = new List<string>();
        foreach (var prop in obj)
        {
            var fieldPath = string.IsNullOrEmpty(path) ? prop.Key : path + "." + prop.Key;
            if (restrictedFields.Contains(prop.Key, StringComparer.OrdinalIgnoreCase) ||
                restrictedFields.Contains(fieldPath, StringComparer.OrdinalIgnoreCase))
            {
                keysToNullify.Add(prop.Key);
            }
            else
            {
                FilterNode(prop.Value, restrictedFields, fieldPath);
            }
        }

        foreach (var key in keysToNullify)
        {
            obj[key] = null; // Zero-reflection nullification
        }
    }
    else if (node is JsonArray arr)
    {
        foreach (var item in arr)
        {
            FilterNode(item, restrictedFields, path);
        }
    }
}
```

**Field-Level Security (FLS) Pipeline Flow**

```mermaid
graph TD
    request["Incoming API Request"]
    filter{{"RestrictedFieldsAuthorizationFilter
(Checks cache, sets HttpContext.Items["RestrictedFields"])"}}
    controller(["Controller & Handler Execution
(Fetches data & maps to DTO)"])
    middleware(["FieldProjectionMiddleware
(Intercepts 2xx JSON, parses JsonNode tree)"])
    nullify["Recursive Nullifier
(Nullifies restricted properties in response)"]
    response(["Cleaned JSON Response Sent"])
    request --> filter
    filter --> controller
    controller --> middleware
    middleware --> nullify
    nullify --> response
```

## Clonar Rol (Anti-Escalada)

Para evitar la escalada de privilegios, el CloneRoleCommandHandler filtra la lista de permisos copiados frente a los propios permisos activos del clonador, descartando silenciosamente los permisos no poseídos. En el comando de asignación de permisos, intentar agregar explícitamente permisos que el administrador no posee arroja un error Forbidden role.permissionEscalation. Además, el TenantGuardianService valida todas las actualizaciones de roles y bloquea cualquier cambio en los roles críticos del sistema bloqueados (IsPermissionLocked == true).

**Clone Role & Permission Assignment Anti-Escalation Flow**

```mermaid
graph TD
    cloner(["Cloner / Assignor Admin
(Current User Permissions Pool)"])
    action["Security Operation
(Clone Role OR Assign Permissions)"]
    clone_check(["Cloning Flow
(Silent Intersection Filtering)"])
    assign_check{{"Assignment Flow
(Strict Validation: Has permission?)"}}
    guardian["TenantGuardianService
(Is role permission-locked?)"]
    allow(["Permit Operation & Update Cache"])
    deny["Forbidden (PermissionEscalation / LockedRole)"]
    cloner --> action
    action -->|"Clone Command"| clone_check
    action -->|"Assign Command"| assign_check
    clone_check -->|"Extracts shared subset"| guardian
    assign_check -->|"No (throws 403 Forbidden)"| deny
    assign_check -->|"Yes"| guardian
    guardian -->|"Locked (throws 403)"| deny
    guardian -->|"Not Locked"| allow
```

## Propiedades de la Entidad Rol

Cada rol tiene banderas del sistema que controlan su comportamiento (IsSuperAdmin, IsDefaultRole).

| Property | Type | Purpose |
| --- | --- | --- |
| NameEn / NameAr | string | Bilingual display name |
| Code | string | Unique identifier (e.g. ACME_SUPER_ADMIN) |
| TenantId | Guid | Scoped to a specific tenant |
| IsSystem | bool | Seeded role, cannot be modified |
| IsDeletable | bool | System roles are protected from deletion |
| IsPermissionLocked | bool | Super admin roles  permissions cannot be changed |
| IsTenantSuperAdmin | bool | Exactly one per tenant, gets all tenant permissions |
| IsDefaultRole | bool | Automatically assigned to new users/admins |
| Priority | int | Lower = higher priority. Controls role hierarchy. |

## Endpoints de Roles

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | [List all roles (data-scope aware)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | [Get role with permissions] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/admin-count` | [Count admins with this role (delete warning)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | [Get role's assigned permissions with scopes] | roles.view | -- |
| `POST` | `/api/v1/roles` | [Create new role (with TenantId)] | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | [Update role details] | roles.edit | -- |
| `DELETE` | `/api/v1/roles/{id}` | [Delete role (if IsDeletable)] | roles.delete | -- |
| `PUT` | `/api/v1/roles/{id}/permissions` | [Assign permissions with scope overrides] | roles.assign | -- |
| `DELETE` | `/api/v1/roles/{id}/permissions/{permId}` | [Remove single permission from role] | roles.assign | -- |
| `POST` | `/api/v1/roles/{id}/clone` | [Clone role (anti-escalation)] | roles.create | -- |

## Endpoints de Mi Inquilino

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## Endpoints de Permisos

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [Autenticación](../../technical-docs/03-module-identity)
- [Multitenencia (Multi-Tenancy)](../../technical-docs/03-module-identity)

