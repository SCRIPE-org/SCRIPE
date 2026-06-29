# 回收站 (Recycle Bin)

软删除管理、级联恢复、批量操作及永久清理功能。

## 软删除工作原理

IsDeleted 设置为 true，记录在数据库中被 EF Core 全局查询过滤器隐藏。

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

## IgnoreQueryFilters 模式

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
> 调用该方法会绕过包括租户隔离在内的所有过滤器，请务必手动添加租户约束防止越权数据泄漏。

## 级联恢复

恢复租户时，需恢复其附属的所有实体。SCRIPE 使用 ExecuteUpdateAsync 进行批量恢复操作。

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

### ExecuteUpdateAsync vs 传统 EF

| Feature | ExecuteUpdateAsync | Traditional EF |
| --- | --- | --- |
| SQL generated | Single UPDATE ... SET ... WHERE | One UPDATE per entity |
| Memory usage | Zero entity loading | All entities loaded to memory |
| Change tracker | Bypassed | Active (overhead) |
| Interceptors | Bypassed | Triggers audit interceptor |
| Speed | O(1) SQL roundtrip | O(n) SQL roundtrips |

> [!NOTE]
> 该方法绕过了 EF Core 的更改跟踪器，因此系统会通过 Controller 记录手动的审计条目。

## [features.recycleBin.restorationTitle]

[features.recycleBin.restorationIntro]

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

## 回收站端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/recycle-bin/tenants` | [List deleted tenants] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/tenants/{id}/restore` | [Restore tenant + cascade children] | JWT | `recycle-bin.restore` |
| `DELETE` | `/api/recycle-bin/tenants/{id}/purge` | [Permanent hard delete] | JWT | `recycle-bin.purge` |
| `GET` | `/api/recycle-bin/admins` | [List deleted admins] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/admins/{id}/restore` | [Restore admin] | JWT | `recycle-bin.restore` |

## 清理 (Purge) vs 恢复 (Restore)

| Action | Reversible? | What Happens |
| --- | --- | --- |
| Restore | Yes (delete again) | Sets IsDeleted = false, entity reappears |
| Purge |  No | Hard DELETE FROM  data gone forever |

> [!CAUTION]
> 清理 (Purge) 对应硬删除 (DELETE)，是不可逆的破坏性操作，主要用于 GDPR 隐私合规。

---

## See Also

- [用户管理](../../technical-docs/03-features)

