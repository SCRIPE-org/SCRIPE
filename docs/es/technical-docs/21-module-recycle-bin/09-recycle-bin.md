# Papelera de Reciclaje

Gestión de borrado lógico (soft-delete) con restauración en cascada, operaciones masivas y limpieza permanente (purge).

## Cómo funciona el Borrado Lógico

La bandera IsDeleted se activa y los filtros globales de EF Core ocultan la entidad, dejándola segura en la base de datos.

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

## Patrón IgnoreQueryFilters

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
> Usar IgnoreQueryFilters() salta todos los filtros. Si se usa, SIEMPRE acompáñalo de .Where(t => t.TenantId) para no filtrar datos de otros inquilinos.

## Restauración en Cascada

Al restaurar un elemento principal (como un inquilino), todas sus entidades dependientes se restauran ágilmente mediante ExecuteUpdateAsync.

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

### ExecuteUpdateAsync vs EF Tradicional

| Feature | ExecuteUpdateAsync | Traditional EF |
| --- | --- | --- |
| SQL generated | Single UPDATE ... SET ... WHERE | One UPDATE per entity |
| Memory usage | Zero entity loading | All entities loaded to memory |
| Change tracker | Bypassed | Active (overhead) |
| Interceptors | Bypassed | Triggers audit interceptor |
| Speed | O(1) SQL roundtrip | O(n) SQL roundtrips |

> [!NOTE]
> ExecuteUpdateAsync evita cargar entidades en la RAM, lo que hace que sea muy rápido, pero los logs de auditoría deben registrarse manualmente.

## Recuperación Íntegra de Registros Eliminados

Restauración de entidades manteniendo sus relaciones intactas y registrando la acción en el registro de auditoría.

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

## Endpoints de Papelera de Reciclaje

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/recycle-bin/tenants` | [List deleted tenants] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/tenants/{id}/restore` | [Restore tenant + cascade children] | JWT | `recycle-bin.restore` |
| `DELETE` | `/api/recycle-bin/tenants/{id}/purge` | [Permanent hard delete] | JWT | `recycle-bin.purge` |
| `GET` | `/api/recycle-bin/admins` | [List deleted admins] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/admins/{id}/restore` | [Restore admin] | JWT | `recycle-bin.restore` |

## Purgar vs Restaurar

| Action | Reversible? | What Happens |
| --- | --- | --- |
| Restore | Yes (delete again) | Sets IsDeleted = false, entity reappears |
| Purge |  No | Hard DELETE FROM  data gone forever |

> [!CAUTION]
> Purgar es irreversible (DELETE real) usado principalmente para cumplimiento GDPR o cuando se tiene certeza de la destrucción del dato.

---

## See Also

- [Gestión de Usuarios](../../technical-docs/03-module-identity)

