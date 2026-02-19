# Enums & Constants

> **Source**: `Core.Domain/Enums/` | Various constant definitions
> **Depth**: All enums and system-wide constants.

---

## DatabaseProvider Enum

```csharp
public enum DatabaseProvider
{
    SqlServer,
    Oracle,
    PostgreSql
}
```

**Used by**: `BaseDbContext.DetectProvider()` to apply provider-specific conventions.

---

## Permission Constants

Permissions follow a `category.action` naming convention:

| Category | Permissions |
|----------|------------|
| `admins` | `admins.view`, `admins.create`, `admins.edit`, `admins.delete`, `admins.block` |
| `users` | `users.view`, `users.create`, `users.edit`, `users.delete`, `users.block` |
| `roles` | `roles.view`, `roles.create`, `roles.edit`, `roles.delete`, `roles.assign` |
| `permissions` | `permissions.view`, `permissions.assign` |
| `tenants` | `tenants.view`, `tenants.create`, `tenants.edit`, `tenants.delete` |
| `menus` | `menus.view`, `menus.edit`, `menus.assign` |
| `audit` | `audit.view`, `audit.export` |
| `webhooks` | `webhooks.view`, `webhooks.create`, `webhooks.edit`, `webhooks.delete` |
| `notifications` | `notifications.view`, `notifications.manage` |
| `settings` | `settings.view`, `settings.edit` |
| `recycle-bin` | `recycle-bin.view`, `recycle-bin.restore`, `recycle-bin.purge` |
| `downloads` | `downloads.export` |
| `dashboard` | `dashboard.view` |

---

## Authorization Policy Names

| Policy | Claim Required | Usage |
|--------|---------------|-------|
| `"AdminOnly"` | `admin:true` | Admin-only endpoints |
| `"UserOnly"` | `user:true` | User-only endpoints |
| `"Authenticated"` | Any valid JWT | Any authenticated user |
| `"Permission:{name}"` | Dynamic via `DynamicPermissionPolicyProvider` | Per-permission checks |

---

## Claim Types

| Claim | Key | Example Value |
|-------|-----|---------------|
| User ID | `ClaimTypes.NameIdentifier` | `"a1b2c3d4-..."` |
| Email | `ClaimTypes.Email` | `"admin@company.com"` |
| Role | `ClaimTypes.Role` | `"SuperAdmin"` |
| Tenant ID | `"tenant_id"` | `"t1t2t3t4-..."` |
| Is Admin | `"admin"` | `"true"` |
| Is Super Admin | `"super_admin"` | `"true"` |
| Permission | `"permission"` | `"admins.create"` |

---

## Configuration Constants

| Constant | Value | Location |
|----------|-------|----------|
| Max Request Body | 30 MB | Kestrel config |
| Max Connections | 1000 | Kestrel config |
| Headers Timeout | 30 seconds | Kestrel config |
| Refresh Token Expiry | 7 days | JWT config |
| Access Token Expiry | 15 minutes | JWT config |
| OTP Code Length | 6 digits | Auth config |
| OTP Expiry | 5 minutes | Auth config |
| Lock Retry Min Delay | 50 ms | Redis lock |
| Lock Retry Max Delay | 500 ms | Redis lock |
