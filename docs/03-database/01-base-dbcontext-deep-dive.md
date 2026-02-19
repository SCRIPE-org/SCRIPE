# BaseDbContext Deep Dive

> **Source**: `Core.Infrastructure/Database/BaseDbContext.cs` — **THE most critical infrastructure file**
> **Depth**: Reflection-based tenant filters, soft-delete interception, provider detection.

---

## Overview

`BaseDbContext` is the foundation DbContext that ALL module DbContexts inherit from. It provides:
1. **Automatic tenant isolation** — via reflection-based query filters
2. **Soft-delete interception** — converts `Delete` to `IsDeleted = true`
3. **Audit trail population** — sets `CreatedAt`, `ModifiedAt`, etc.
4. **Multi-database provider detection** — SQL Server, Oracle, PostgreSQL
5. **Super-admin bypass** — super-admins see all tenants

---

## Tenant Isolation via Reflection

### The Problem
When a new entity type is added, it should automatically get tenant filtering without the developer writing any filter code.

### The Solution: MakeGenericMethod

```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    base.OnModelCreating(modelBuilder);

    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        // Check if entity implements ITenantAwareEntity
        if (typeof(ITenantAwareEntity).IsAssignableFrom(entityType.ClrType))
        {
            // Call ApplyTenantFilterForEntity<T> via reflection
            var method = typeof(BaseDbContext)
                .GetMethod(nameof(ApplyTenantFilterForEntity),
                    BindingFlags.NonPublic | BindingFlags.Instance)!
                .MakeGenericMethod(entityType.ClrType);

            method.Invoke(this, new object[] { modelBuilder });
        }

        // Apply soft-delete filter
        if (typeof(ISoftDeletable).IsAssignableFrom(entityType.ClrType))
        {
            var method = typeof(BaseDbContext)
                .GetMethod(nameof(ApplySoftDeleteFilterForEntity),
                    BindingFlags.NonPublic | BindingFlags.Instance)!
                .MakeGenericMethod(entityType.ClrType);

            method.Invoke(this, new object[] { modelBuilder });
        }
    }
}
```

### ApplyTenantFilterForEntity\<T\>

```csharp
private void ApplyTenantFilterForEntity<T>(ModelBuilder modelBuilder) 
    where T : class, ITenantAwareEntity
{
    modelBuilder.Entity<T>().HasQueryFilter(e => 
        _isSuperAdmin || e.TenantId == _currentTenantId);
}
```

**Critical Detail**: The `_isSuperAdmin` flag bypasses tenant filtering entirely. Super-admins see ALL tenants' data.

### ApplySoftDeleteFilterForEntity\<T\>

```csharp
private void ApplySoftDeleteFilterForEntity<T>(ModelBuilder modelBuilder) 
    where T : class, ISoftDeletable
{
    modelBuilder.Entity<T>().HasQueryFilter(e => !e.IsDeleted);
}
```

### Combined Filter
When an entity implements BOTH `ITenantAwareEntity` AND `ISoftDeletable`, EF Core combines the filters:
```sql
WHERE (TenantId = @tenantId OR @isSuperAdmin = 1) AND IsDeleted = 0
```

---

## Soft-Delete Interception

```csharp
public override async Task<int> SaveChangesAsync(CancellationToken ct = default)
{
    HandleAuditableEntities();
    return await base.SaveChangesAsync(ct);
}

private void HandleAuditableEntities()
{
    foreach (var entry in ChangeTracker.Entries<ISoftDeletable>())
    {
        if (entry.State == EntityState.Deleted)
        {
            // Convert hard delete to soft delete
            entry.State = EntityState.Modified;
            entry.Entity.IsDeleted = true;
            entry.Entity.DeletedAt = _dateTimeProvider.UtcNow;
            entry.Entity.DeletedBy = _currentUser.UserId?.ToString();
        }
    }

    foreach (var entry in ChangeTracker.Entries<IAuditable>())
    {
        switch (entry.State)
        {
            case EntityState.Added:
                entry.Entity.CreatedAt = _dateTimeProvider.UtcNow;
                entry.Entity.CreatedBy = _currentUser.UserId?.ToString() ?? "System";
                break;
            case EntityState.Modified:
                entry.Entity.LastModifiedAt = _dateTimeProvider.UtcNow;
                entry.Entity.LastModifiedBy = _currentUser.UserId?.ToString() ?? "System";
                break;
        }
    }
}
```

### The Soft-Delete Trick
When `entry.State == EntityState.Deleted`:
1. Change state to `Modified` (prevents actual SQL `DELETE`)
2. Set `IsDeleted = true`
3. EF Core generates `UPDATE` instead of `DELETE`
4. Global query filter hides the entity from future queries

---

## Provider Detection

```csharp
protected DatabaseProvider DetectProvider()
{
    var connectionString = Database.GetConnectionString();
    
    if (connectionString?.Contains("Oracle", StringComparison.OrdinalIgnoreCase) == true)
        return DatabaseProvider.Oracle;
    
    if (connectionString?.Contains("PostgreSql", StringComparison.OrdinalIgnoreCase) == true 
        || connectionString?.Contains("Npgsql", StringComparison.OrdinalIgnoreCase) == true)
        return DatabaseProvider.PostgreSql;
    
    return DatabaseProvider.SqlServer; // Default
}
```

### Provider-Specific Conventions

| Feature | SQL Server | Oracle | PostgreSQL |
|---------|-----------|--------|------------|
| String type | `nvarchar(max)` | `NCLOB` | `text` |
| JSON column | `nvarchar(max)` | `NCLOB` | `jsonb` |
| GUID type | `uniqueidentifier` | `RAW(16)` | `uuid` |
| Auto-increment | `IDENTITY` | `SEQUENCE + TRIGGER` | `SERIAL` |
| Case sensitivity | Insensitive | Sensitive | Sensitive |

---

## Super-Admin Bypass

The `_isSuperAdmin` field is set during DbContext construction:

```csharp
public BaseDbContext(DbContextOptions options, ICurrentUser currentUser, ...)
{
    _currentTenantId = currentUser.TenantId ?? Guid.Empty;
    _isSuperAdmin = currentUser.IsSuperAdmin;
}
```

When `_isSuperAdmin == true`:
- Tenant filter becomes: `true || e.TenantId == tenantId` → always `true`
- Soft-delete filter still applies (super-admins don't see deleted entities)
- RecycleBin uses `IgnoreQueryFilters()` to see deleted entities

---

## Performance Considerations

### MakeGenericMethod Caching
The reflection-based filter application runs once during `OnModelCreating()`, which is called once per DbContext type per application lifetime (cached by EF Core). **No per-request reflection overhead.**

### ChangeTracker Overhead
`HandleAuditableEntities()` iterates all tracked entities on every `SaveChangesAsync()`. For typical CRUD operations (1-10 entities), this is negligible. For bulk operations (100+ entities), consider using `ExecuteUpdateAsync()` which bypasses the change tracker entirely.
