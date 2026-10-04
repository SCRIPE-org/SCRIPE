# Rollen & Berechtigungen (RBAC)

RBAC-System mit Scope-Override, Einschränkungen auf Feldebene, Anti-Eskalation und mandantenbezogenen Rollen.

SCRIPE implementiert ein umfassendes, hochoptimiertes RBAC-System (Role-Based Access Control) mit modularen, kategoriebasierten Berechtigungen, Scope-Overrides, Einschränkungen auf Feldebene (FLS) und Mandantenscoperung. Berechtigungen werden dynamisch aus Providern geladen, serverseitig mit IMemoryCache zwischengespeichert und programmgesteuert validiert.

## Berechtigungshierarchie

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

## Berechtigungssystem

Berechtigungen folgen einer strengen Namenskonvention {Resource}.{Action}. Anstatt statischer Deklarationen definiert jedes Backend-Modul seine Berechtigungen durch Implementierung von IModulePermissionProvider (z. B. IdentityPermissionProvider, CompliancePermissionProvider). Beim Startup werden diese Provider automatisch erkannt, und der DatabaseSeeder verwendet PermissionSeeder.SyncFromProvidersAsync, um Berechtigungen in der Datenbank zu synchronisieren und zu seeden.

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate, Transfer | admins.view, admins.create, admins.impersonate, admins.transfer |
| Role Management | Create, Read, Update, Delete, Assign Permissions, Clone Role | roles.view, roles.create, roles.manage_permissions, roles.clone |
| Tenant Management | Create, Read, Update, Delete, Settings, Drill-Down, Cascade Delete | tenants.view, tenants.create, tenants.drill_down, tenants.cascade_delete |
| Compliance & Privacy | Regulations, Consent Management, DSR Create/Review/Execute | compliance_regulations.view, compliance_dsr.execute, compliance_consent.manage |
| Audit Logs | Read, Export, View Children | audit.view, audit.export, audit.view_children |
| Dashboard | View Stats, View Charts, View Security Feed | dashboard.view, analytics.view, security.view |

## Scope Override (Datenzugriffskontrolle)

Jede RolePermission kann den Standard-Scope einer Berechtigung über das Feld ScopeOverride überschreiben. Der DataScopeService löst den effektiven Scope anhand einer strengen Prioritätenliste auf: 1) Drilldown-Kontext (ContextTenantId-Claim), 2) RolePermission Scope-Override, 3) God-Mode-Check (SystemProtectedAdmin), 4) Hierarchie-Flag (IncludeChildTenants), 5) zugewiesener Mandant, 6) globaler Fallback. Bei mehreren Rollen löst AdminSecurityService.GetWidestScope den breitesten Scope auf: all_tenants > hierarchy > own_tenant > own. Um Privilegien-Leckagen zu verhindern, sind Mandantenadministratoren bei der Scope-Auflösung streng auf ihre eigene Unterhierarchie beschränkt.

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

## Autorisierungs-Pipeline

Die Autorisierung ist von statischen Konfigurationen entkoppelt. Der DynamicPermissionPolicyProvider erstellt dynamisch ASP.NET Core-Autorisierungsrichtlinien für Routen mit dem Attribut [PermissionRequired]. Um die JWT-Token-Größe unter 400 Bytes zu halten, werden Benutzerberechtigungen nicht in Claims gespeichert, sondern serverseitig im AdminPermissionCache (mit einer 10-minütigen gleitenden Gültigkeit) zwischengespeichert. Das Caching verwendet eine zentrale CancellationTokenSource für eine threadsichere globale Bereinigung bei Rollenänderungen. Programmgesteuerte Prüfungen werden in Handlern und Services über die Schnittstelle IPermissionChecker durchgeführt.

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

## Einschränkungen auf Feldebene (Restricted Fields)

Die Feldebenen-Sicherheit (Field-Level Security, FLS) ermöglicht es Administratoren, bestimmte Felder einer Entität für bestimmte Rollen einzuschränken. Eingeschränkte Felder werden als JSON-Array von String-Pfaden konfiguriert (z. B. ["salary", "ssn"]) und in der Spalte RestrictedFieldsJson (varchar/nvarchar/VARCHAR2 bis zu 2000 Zeichen) der Tabelle RolePermission gespeichert. Während der Ausführung identifiziert der RestrictedFieldsAuthorizationFilter die Zielressource und setzt HttpContext.Items["RestrictedFields"]. Die FieldProjectionMiddleware fängt HTTP-2xx-JSON-Antworten ab, analysiert den Body in einen JsonNode-Baum und nullifiziert rekursiv eingeschränkte Eigenschaften, die mit dem genauen oder relativen Pfad (z. B. address.street) übereinstimmen, um Reflection-Overhead zu vermeiden.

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

## Rolle klonen (Anti-Eskalation)

Um eine Privilegien-Eskalation zu verhindern, filtert der CloneRoleCommandHandler die kopierte Berechtigungsliste gegen die eigenen aktiven Berechtigungen des Kloners und verwirft nicht besessene Berechtigungen stillschweigend. Im Berechtigungszuweisungsbefehl führt der Versuch, Berechtigungen explizit hinzuzufügen, die der Administrator nicht besitzt, zu einem Forbidden-Fehler role.permissionEscalation. Darüber hinaus validiert der TenantGuardianService alle Rollenaktualisierungen und blockiert Änderungen an gesperrten systemkritischen Rollen (IsPermissionLocked == true).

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

## Rollen-Entitäts-Eigenschaften

System-Flags steuern das Verhalten und den Schutz von Rollen.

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

## Rollen-API-Endpunkte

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

## Endpunkte des eigenen Mandanten

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## Berechtigungs-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [Authentifizierung](../../technical-docs/03-module-identity)
- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-module-identity)

