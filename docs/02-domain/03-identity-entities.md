# Identity Entities — All 15 Entities

> **Source**: `Core.Domain/Entities/` and `Modules/Identity/Identity.Domain/Entities/`
> **Depth**: Every property, relationship, and business rule for all 15 Identity entities.

---

## Entity Map

```mermaid
erDiagram
    Tenant ||--o{ Admin : "has many"
    Tenant ||--o{ User : "has many"
    Tenant ||--o{ Role : "has many"
    Tenant ||--o{ TenantPermission : "has many"
    Tenant ||--o{ TenantSettings : "has one"
    Tenant ||--o{ TenantMenuOverride : "has many"
    Tenant ||--o{ Tenant : "parent-child"
    
    Admin ||--o{ AdminRole : "M:N via"
    AdminRole }o--|| Role : "M:N via"
    
    Role ||--o{ RolePermission : "has many"
    RolePermission }o--|| Permission : "has many"
    Role ||--o{ RoleMenuItem : "has many"
    
    Admin ||--o{ RefreshToken : "has many"
    Admin ||--o{ OtpCode : "has many"
    User ||--o{ RefreshToken : "has many"
    
    MenuItem ||--o{ RoleMenuItem : "assigned to"
    MenuItem ||--o{ MenuItem : "parent-child"
    MenuItem ||--o{ TenantMenuOverride : "overridden by"
```

---

## 1. Tenant

**Base**: `AggregateRoot<Guid>` (can raise domain events)

| Property | Type | Rules |
|----------|------|-------|
| `Id` | `Guid` | Primary key, auto-generated |
| `Name` | `string` | Required, unique |
| `Subdomain` | `string?` | Optional, unique if set |
| `LogoPath` | `string?` | Path to tenant logo file |
| `ParentTenantId` | `Guid?` | Self-referencing FK for hierarchy |
| `IsProtected` | `bool` | System-created tenants cannot be deleted |
| `SubscriptionType` | `string?` | `"Starter"`, `"Pro"`, `"Enterprise"` |
| _Inherited_ | | `CreatedAt`, `CreatedBy`, `IsDeleted`, etc. |

**Special**: The ONLY entity that extends `AggregateRoot` — can raise `TenantCreatedEvent`, `TenantDeletedEvent`.

---

## 2. Admin

**Base**: `AuditableEntity<Guid>`

| Property | Type | Rules |
|----------|------|-------|
| `Id` | `Guid` | Primary key |
| `Email` | `string` | Required, unique per tenant |
| `PasswordHash` | `string` | BCrypt hashed |
| `FullName` | `string` | Display name |
| `ImagePath` | `string?` | Profile image path |
| `TenantId` | `Guid` | FK to `Tenant` |
| `IsBlocked` | `bool` | Blocked admins cannot login |
| `IsProtected` | `bool` | Super-admin, cannot be deleted |
| `IsSuperAdmin` | `bool` | Tenant-level super admin flag |

**Business Rules**:
- Protected admins cannot be deleted or modified by non-super-admins
- Blocked admins get `403 Forbidden` on login attempt
- Each tenant has exactly ONE protected super admin

---

## 3. User

**Base**: `AuditableEntity<Guid>`

| Property | Type | Rules |
|----------|------|-------|
| `Id` | `Guid` | Primary key |
| `Email` | `string` | Required, unique per tenant |
| `PasswordHash` | `string` | BCrypt hashed |
| `FullName` | `string` | Display name |
| `PhoneNumber` | `string?` | Optional |
| `TenantId` | `Guid` | FK to `Tenant` |
| `IsBlocked` | `bool` | Blocked users cannot login |

---

## 4. Role

**Base**: `AuditableEntity<Guid>`

| Property | Type | Rules |
|----------|------|-------|
| `Id` | `Guid` | Primary key |
| `Name` | `string` | Required, unique per tenant |
| `NameAr` | `string?` | Arabic localized name |
| `Description` | `string?` | Role description |
| `TenantId` | `Guid` | FK to `Tenant` |
| `IsProtected` | `bool` | System roles cannot be modified |
| `RestrictedFields` | `string?` | JSON array of fields hidden from this role |

**Special**: `RestrictedFields` is a JSON string stored in the database. It's parsed by `FieldProjectionMiddleware` to filter API responses.

---

## 5. Permission

**Base**: `AuditableEntity<Guid>`

| Property | Type | Rules |
|----------|------|-------|
| `Id` | `Guid` | Primary key |
| `Name` | `string` | Machine-readable key (e.g., `"admins.create"`) |
| `DisplayName` | `string` | Human-readable name |
| `DisplayNameAr` | `string?` | Arabic name |
| `Category` | `string` | Groups permissions (e.g., `"Admins"`, `"Roles"`) |
| `CategoryAr` | `string?` | Arabic category |

**Note**: Permissions are system-seeded and not tenant-scoped. `TenantPermission` controls which permissions are available per tenant.

---

## 6. RolePermission (Join Table)

| Property | Type |
|----------|------|
| `RoleId` | `Guid` FK |
| `PermissionId` | `Guid` FK |
| `IsLocked` | `bool` — Cannot be removed from this role |

---

## 7. TenantPermission

| Property | Type |
|----------|------|
| `TenantId` | `Guid` FK |
| `PermissionId` | `Guid` FK |
| `IsGranted` | `bool` — Whether this permission is available in this tenant |

---

## 8. AdminRole (Join Table)

| Property | Type |
|----------|------|
| `AdminId` | `Guid` FK |
| `RoleId` | `Guid` FK |

---

## 9. RefreshToken

**Base**: `Entity<Guid>` (no audit trail needed)

| Property | Type | Rules |
|----------|------|-------|
| `Token` | `string` | The refresh token value |
| `ExpiresAt` | `DateTime` | Expiration timestamp |
| `IsRevoked` | `bool` | Manually revoked |
| `AdminId` | `Guid?` | FK to Admin (nullable — can belong to User) |
| `UserId` | `Guid?` | FK to User (nullable — can belong to Admin) |

**Rotation**: On each refresh, the old token is revoked and a new one is created.

---

## 10. OtpCode

| Property | Type | Rules |
|----------|------|-------|
| `Code` | `string` | 6-digit OTP |
| `AdminId` | `Guid` | FK to Admin |
| `ExpiresAt` | `DateTime` | Short expiry (5 minutes) |
| `IsUsed` | `bool` | One-time use |
| `Purpose` | `string` | `"Login"`, `"PasswordReset"` |

---

## 11. MenuItem

**Base**: `AuditableEntity<Guid>`

| Property | Type | Rules |
|----------|------|-------|
| `Name` | `string` | Menu item label |
| `NameAr` | `string?` | Arabic label |
| `Icon` | `string?` | Icon identifier |
| `Route` | `string?` | Navigation route |
| `ParentId` | `Guid?` | Self-referencing FK for tree structure |
| `Order` | `int` | Display order |
| `IsVisible` | `bool` | Hidden menu items |

---

## 12. RoleMenuItem (Join Table)

| Property | Type |
|----------|------|
| `RoleId` | `Guid` FK |
| `MenuItemId` | `Guid` FK |

---

## 13. TenantMenuOverride

| Property | Type | Rules |
|----------|------|-------|
| `TenantId` | `Guid` FK | Which tenant |
| `MenuItemId` | `Guid` FK | Which menu item |
| `Scope` | `MenuOverrideScope` | `Hidden`, `Renamed`, `Reordered` |
| `OverrideValue` | `string?` | New name, new order, etc. |

---

## 14. MenuOverrideScope (Enum)

```csharp
public enum MenuOverrideScope
{
    Hidden,     // Menu item hidden for this tenant
    Renamed,    // Menu item has a different name
    Reordered   // Menu item has a different order
}
```

---

## 15. TenantSettings

**Base**: `AuditableEntity<Guid>`

| Property | Type | Rules |
|----------|------|-------|
| `TenantId` | `Guid` FK | One-to-one with Tenant |
| `Theme` | `string?` | Custom theme settings (JSON) |
| `Features` | `string?` | Feature flags per tenant (JSON) |
| `MaxAdmins` | `int?` | Limit on admin count |
| `MaxUsers` | `int?` | Limit on user count |
