# Papierkorb (Recycle Bin)

Soft-Delete-Management mit Cascade-Restore, Massenoperationen und dauerhafter Löschung.

## Wie Soft-Delete funktioniert

IsDeleted wird auf true gesetzt und der Datensatz via Query-Filter verborgen.

<!-- AuditableEntity.cs -->
```csharp
public abstract class AuditableEntity<TId>
{
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }  // Admin who deleted
}
```

**Soft-Delete Lifecycle**

```mermaid
graph LR
    delete["Soft Delete"]
    hidden{{"Hidden from normal queries"}}
    rb(["Recycle Bin (IgnoreQueryFilters)"])
    restore(["IsDeleted = false (Visible again)"])
    purge["Hard delete from DB"]
    delete -->|"IsDeleted = true"| hidden
    hidden --> rb
    rb -->|"Restore"| restore
    rb -->|"Purge"| purge
```

## IgnoreQueryFilters Muster

<!-- RecycleBinRepository.cs -->
```csharp
public async Task<List<Tenant>> GetDeletedTenantsAsync(CancellationToken ct)
{
    return await _context.Tenants
        .IgnoreQueryFilters()           // Bypass soft-delete AND tenant filters
        .Where(t => t.IsDeleted)        // Only deleted ones
        .OrderByDescending(t => t.DeletedAt)
        .ToListAsync(ct);
}
```

> [!WARNING]
> Umgeht ALLE globalen Filter. Ein expliziter Mandantenfilter muss hinzugefügt werden.

## Cascade Restore

Verwendet ExecuteUpdateAsync für schnelle Massenwiederherstellungen von Hierarchien.

<!-- RecycleBinRepository.cs -->
```csharp
public async Task CascadeRestoreTenantChildrenAsync(Guid tenantId, CancellationToken ct)
{
    // Bulk restore admins  single SQL UPDATE, no entity loading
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

### ExecuteUpdateAsync vs Traditionelles EF

| Feature | ExecuteUpdateAsync | Traditional EF |
| --- | --- | --- |
| SQL generated | Single UPDATE ... SET ... WHERE | One UPDATE per entity |
| Memory usage | Zero entity loading | All entities loaded to memory |
| Change tracker | Bypassed | Active (overhead) |
| Interceptors | Bypassed | Triggers audit interceptor |
| Speed | O(1) SQL roundtrip | O(n) SQL roundtrips |

> [!NOTE]
> Umgeht den Change Tracker, weshalb Audits manuell geschrieben werden.

## Sichere Wiederherstellung gelöschter Entitäten

Stellt Datensätze unter Erhalt aller relationalen Verknüpfungen wieder her und schreibt Audit-Einträge.

**Recycle Bin Item Restoration Flow**

```mermaid
graph TD
    req["Admin Sends Restore Request (RestoreDeletedItemCommand)"]
    decrypt(["Decrypt Encrypted ID & Resolve EntityType"])
    query(["Query DB with IgnoreQueryFilters() to Find Soft-Deleted Item"])
    restore_base(["Reset Soft-Delete Flags (IsDeleted=false, DeletedAt/By=null)"])
    check_tenant(["Is Entity a Tenant?"])
    cascade_tenant{{"Cascade Restore: Bulk Update Tenant's Admins, Users, Roles, Groups (ExecuteUpdateAsync)"}}
    check_group(["Is Entity a UserGroup?"])
    cascade_group{{"Restore AdminUserGroup mappings & group admins (optional)"}}
    cache["Invalidate Admin Permission Cache & Role Cache"]
    complete(["Save Changes and Return Success Status"])
    req --> decrypt
    decrypt --> query
    query --> restore_base
    restore_base --> check_tenant
    check_tenant -->|"Yes"| cascade_tenant
    check_tenant -->|"No"| check_group
    cascade_tenant --> cache
    check_group -->|"Yes"| cascade_group
    check_group -->|"No"| cache
    cascade_group --> cache
    cache --> complete
```

## Papierkorb-Endpunkte

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/recycle-bin/tenants` | [List deleted tenants] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/tenants/{id}/restore` | [Restore tenant + cascade children] | JWT | `recycle-bin.restore` |
| `DELETE` | `/api/recycle-bin/tenants/{id}/purge` | [Permanent hard delete] | JWT | `recycle-bin.purge` |
| `GET` | `/api/recycle-bin/admins` | [List deleted admins] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/admins/{id}/restore` | [Restore admin] | JWT | `recycle-bin.restore` |

## Purge vs Restore (Löschen vs Wiederherstellen)

| Action | Reversible? | What Happens |
| --- | --- | --- |
| Restore | Yes (delete again) | Sets IsDeleted = false, entity reappears |
| Purge |  No | Hard DELETE FROM  data gone forever |

> [!CAUTION]
> Purge ist irreversibel (harter DELETE), primär für DSGVO-Compliance.

---

## See Also

- [Benutzerverwaltung](../../technical-docs/03-module-identity)

