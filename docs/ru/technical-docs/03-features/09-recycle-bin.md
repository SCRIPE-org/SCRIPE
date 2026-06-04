# Корзина (Recycle Bin)

Управление мягким удалением (soft-delete) с каскадным восстановлением, массовыми операциями и полным уничтожением (purge).

## Как работает мягкое удаление

Устанавливается флаг IsDeleted=true, после чего запись скрывается глобальными фильтрами EF Core, но остается в БД.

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

## Паттерн IgnoreQueryFilters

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
> Обходит ВСЕ глобальные фильтры (включая фильтр тенанта). Обязательно добавляйте явный фильтр .Where() по тенанту для предотвращения утечек данных.

## Каскадное восстановление

При восстановлении родителя (например, тенанта) все дочерние сущности восстанавливаются массово через ExecuteUpdateAsync.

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

### ExecuteUpdateAsync против традиционного EF

| Feature | ExecuteUpdateAsync | Traditional EF |
| --- | --- | --- |
| SQL generated | Single UPDATE ... SET ... WHERE | One UPDATE per entity |
| Memory usage | Zero entity loading | All entities loaded to memory |
| Change tracker | Bypassed | Active (overhead) |
| Interceptors | Bypassed | Triggers audit interceptor |
| Speed | O(1) SQL roundtrip | O(n) SQL roundtrips |

> [!NOTE]
> Этот сверхбыстрый подход обходит Change Tracker, поэтому записи аудита должны создаваться вручную в контроллере.

## API-эндпоинты корзины

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/recycle-bin/tenants` | [List deleted tenants] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/tenants/{id}/restore` | [Restore tenant + cascade children] | JWT | `recycle-bin.restore` |
| `DELETE` | `/api/recycle-bin/tenants/{id}/purge` | [Permanent hard delete] | JWT | `recycle-bin.purge` |
| `GET` | `/api/recycle-bin/admins` | [List deleted admins] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/admins/{id}/restore` | [Restore admin] | JWT | `recycle-bin.restore` |

## Полное удаление (Purge) vs Восстановление

| Action | Reversible? | What Happens |
| --- | --- | --- |
| Restore | Yes (delete again) | Sets IsDeleted = false, entity reappears |
| Purge |  No | Hard DELETE FROM  data gone forever |

> [!CAUTION]
> Очистка (Purge) — это деструктивная, необратимая операция жесткого удаления (hard DELETE).

---

## See Also

- [Управление пользователями](../../technical-docs/03-features)

