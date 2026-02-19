# Recycle Bin

> **Source**: `RecycleBinRepository.cs` (184 lines), `RecycleBinController.cs` (3KB), `AuditableEntity` soft-delete fields
> **Depth**: IgnoreQueryFilters(), CascadeRestoreTenantChildren, ExecuteUpdateAsync bulk ops, purge permanence.

---

## How Soft-Delete Works

Every entity extends `AuditableEntity` which includes soft-delete fields:

```csharp
public abstract class AuditableEntity<TId>
{
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }  // Admin who deleted
}
```

When entities are "deleted", they're soft-deleted (`IsDeleted = true`). The Recycle Bin provides a UI/API to view and restore these entities.

```mermaid
graph LR
    DELETE[Soft Delete] -->|IsDeleted = true| HIDDEN[Hidden from normal queries]
    HIDDEN --> RB[Recycle Bin<br/>IgnoreQueryFilters]
    RB -->|Restore| VISIBLE[IsDeleted = false<br/>Visible again]
    RB -->|Purge| PERMANENT[Hard delete from DB]
```

## The IgnoreQueryFilters() Pattern

```csharp
public async Task<List<Tenant>> GetDeletedTenantsAsync(CancellationToken ct)
{
    return await _context.Tenants
        .IgnoreQueryFilters()           // ← Bypass soft-delete AND tenant filters
        .Where(t => t.IsDeleted)        // ← Only deleted ones
        .OrderByDescending(t => t.DeletedAt)
        .ToListAsync(ct);
}
```

> **⚠️ Security**: When using `IgnoreQueryFilters()`, ALL global filters are bypassed, including tenant isolation. The repository MUST manually re-apply tenant filters when needed.

## Cascade Restore

When restoring a tenant, all related entities must also be restored:

```csharp
public async Task CascadeRestoreTenantChildrenAsync(Guid tenantId, CancellationToken ct)
{
    // Bulk restore admins — single SQL UPDATE, no entity loading
    await _context.Admins
        .IgnoreQueryFilters()
        .Where(a => a.TenantId == tenantId && a.IsDeleted)
        .ExecuteUpdateAsync(s => s
            .SetProperty(a => a.IsDeleted, false)
            .SetProperty(a => a.DeletedAt, (DateTime?)null)
            .SetProperty(a => a.DeletedBy, (string?)null), ct);

    // Bulk restore users
    await _context.Users
        .IgnoreQueryFilters()
        .Where(u => u.TenantId == tenantId && u.IsDeleted)
        .ExecuteUpdateAsync(s => s
            .SetProperty(u => u.IsDeleted, false)
            .SetProperty(u => u.DeletedAt, (DateTime?)null)
            .SetProperty(u => u.DeletedBy, (string?)null), ct);

    // Same for Roles, RolePermissions, AdminRoles...
}
```

### Why ExecuteUpdateAsync?

| Feature | `ExecuteUpdateAsync` | Traditional EF |
|---------|---------------------|---------------|
| **SQL generated** | Single `UPDATE ... SET ... WHERE` | One UPDATE per entity |
| **Memory usage** | Zero entity loading | All entities loaded to memory |
| **Change tracker** | Bypassed | Active (overhead) |
| **Interceptors** | Bypassed | Triggers audit interceptor |
| **Speed** | O(1) SQL roundtrip | O(n) SQL roundtrips |

> Interceptors are bypassed **by design** — we don't want audit logs for restore operations.

## Controller Endpoints

| Endpoint | Method | Permission | Description |
|----------|--------|-----------|-------------|
| `/api/recycle-bin/tenants` | GET | `recycle-bin.view` | List deleted tenants |
| `/api/recycle-bin/tenants/{id}/restore` | POST | `recycle-bin.restore` | Restore tenant + cascade children |
| `/api/recycle-bin/tenants/{id}/purge` | DELETE | `recycle-bin.purge` | **Permanent** hard delete |
| `/api/recycle-bin/admins` | GET | `recycle-bin.view` | List deleted admins |
| `/api/recycle-bin/admins/{id}/restore` | POST | `recycle-bin.restore` | Restore admin |

## Purge vs Restore

| Action | Reversible? | What Happens |
|--------|------------|-------------|
| **Restore** | Yes (delete again) | Sets `IsDeleted = false`, entity reappears |
| **Purge** | ❌ **No** | Hard `DELETE FROM` — data gone forever |

Purge requires separate `recycle-bin.purge` permission — typically only granted to system admins.
