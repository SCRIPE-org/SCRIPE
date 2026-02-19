# Identity DbContext

> **Source**: `Identity.Infrastructure/Database/IdentityDbContext.cs`
> **Depth**: All DbSets, entity configurations, indexes.

---

## DbSets

```csharp
public class IdentityDbContext : BaseDbContext
{
    // Core entities
    public DbSet<Admin> Admins { get; set; }
    public DbSet<User> Users { get; set; }
    public DbSet<Tenant> Tenants { get; set; }
    public DbSet<Role> Roles { get; set; }
    public DbSet<Permission> Permissions { get; set; }
    
    // Join tables
    public DbSet<AdminRole> AdminRoles { get; set; }
    public DbSet<RolePermission> RolePermissions { get; set; }
    public DbSet<TenantPermission> TenantPermissions { get; set; }
    public DbSet<RoleMenuItem> RoleMenuItems { get; set; }
    
    // Supporting entities
    public DbSet<RefreshToken> RefreshTokens { get; set; }
    public DbSet<OtpCode> OtpCodes { get; set; }
    public DbSet<MenuItem> MenuItems { get; set; }
    public DbSet<TenantMenuOverride> TenantMenuOverrides { get; set; }
    public DbSet<TenantSettings> TenantSettings { get; set; }
    public DbSet<WebhookSubscription> WebhookSubscriptions { get; set; }
    
    // Infrastructure
    public DbSet<AuditLog> AuditLogs { get; set; }
    public DbSet<Notification> Notifications { get; set; }
}
```

---

## Index Definitions

### Unique Indexes

| Entity | Index | Columns | Purpose |
|--------|-------|---------|---------|
| `Admin` | `IX_Admin_Email_Tenant` | `Email`, `TenantId` | Prevent duplicate emails per tenant |
| `User` | `IX_User_Email_Tenant` | `Email`, `TenantId` | Prevent duplicate emails per tenant |
| `Role` | `IX_Role_Name_Tenant` | `Name`, `TenantId` | Prevent duplicate role names per tenant |
| `Tenant` | `IX_Tenant_Subdomain` | `Subdomain` | Unique subdomains globally |
| `Permission` | `IX_Permission_Name` | `Name` | Unique permission names globally |

### Composite Indexes

| Entity | Index | Columns | Purpose |
|--------|-------|---------|---------|
| `AdminRole` | `PK_AdminRole` | `AdminId`, `RoleId` | Composite PK |
| `RolePermission` | `PK_RolePermission` | `RoleId`, `PermissionId` | Composite PK |
| `TenantPermission` | `PK_TenantPermission` | `TenantId`, `PermissionId` | Composite PK |
| `RoleMenuItem` | `PK_RoleMenuItem` | `RoleId`, `MenuItemId` | Composite PK |

### Performance Indexes

| Entity | Index | Columns | Purpose |
|--------|-------|---------|---------|
| `AuditLog` | `IX_AuditLog_Tenant_Created` | `TenantId`, `CreatedAt` | Efficient audit queries |
| `Notification` | `IX_Notification_User_Read` | `UserId`, `IsRead` | Unread count query |
| `RefreshToken` | `IX_RefreshToken_Token` | `Token` | Token lookup |

---

## Entity Configurations

### JSON Serialization (Webhook Events)

```csharp
modelBuilder.Entity<WebhookSubscription>(entity =>
{
    entity.Property(e => e.Events)
          .HasConversion(
              v => JsonSerializer.Serialize(v, (JsonSerializerOptions?)null),
              v => JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null)
                   ?? new List<string>()
          );
    
    // Oracle NCLOB workaround
    if (DetectProvider() == DatabaseProvider.Oracle)
    {
        entity.Property(e => e.Events).HasColumnType("NCLOB");
    }
});
```

### Cascade Delete Configuration

```csharp
// Tenant deletion cascades to all tenant-scoped entities
modelBuilder.Entity<Tenant>()
    .HasMany<Admin>()
    .WithOne()
    .HasForeignKey(a => a.TenantId)
    .OnDelete(DeleteBehavior.Cascade);

// Admin deletion cascades to refresh tokens and OTP codes
modelBuilder.Entity<Admin>()
    .HasMany<RefreshToken>()
    .WithOne()
    .HasForeignKey(r => r.AdminId)
    .OnDelete(DeleteBehavior.Cascade);
```

**Note**: Cascade delete is configured at the DB level, but in practice soft-delete intercepts the delete operation first.

---

## Interceptor Registration

```csharp
protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
{
    optionsBuilder.AddInterceptors(
        _auditableEntityInterceptor,
        _outboxInterceptor
    );
}
```

Interceptor execution order:
1. `AuditableEntityInterceptor` — sets audit timestamps
2. `OutboxInterceptor` — captures domain events
