# Seeding

> **Source**: `Identity.Infrastructure/Persistence/Seeding/` | `DevSeeder.cs`
> **Depth**: DatabaseSeeder, DevSeeder internals, tenant super admin rules, IsProtected flags.

---

## Seeding Architecture

```mermaid
graph TB
    PROG[Program.cs] --> SEED[DatabaseSeeder]
    SEED -->|Production| PROD[ProductionSeeder<br/>System permissions, menus]
    SEED -->|Development| DEV[DevSeeder<br/>Test tenants, admins, users]
    
    PROD --> PERM[Seed Permissions]
    PROD --> MENU[Seed Menu Items]
    
    DEV --> TENANT[Create Test Tenants]
    DEV --> ADMIN[Create Test Admins]
    DEV --> ROLE[Create Test Roles]
    DEV --> USER[Create Test Users]
```

---

## DatabaseSeeder

The entry point for all seeding. Called from `Program.cs` after migration:

```csharp
using var scope = app.Services.CreateScope();
var seeder = scope.ServiceProvider.GetRequiredService<IDatabaseSeeder>();
await seeder.SeedAsync();
```

### Seeding Order
1. **Permissions** — System-level, not tenant-scoped
2. **Menu Items** — Global menu structure
3. **Tenants** — At least one default tenant
4. **Roles** — Per-tenant roles including super-admin
5. **Admins** — Per-tenant admins including super-admin
6. **Users** — Per-tenant end users

---

## DevSeeder — Test Data Rules

### Tenant Super Admin Rules

Each tenant gets **exactly one** protected super admin:

```
Tenant "Company A"
├── Role: "Super Admin" (IsProtected=true, has ALL permissions)
│   └── Admin: "admin@companya.com" (IsProtected=true, IsSuperAdmin=true)
├── Role: "Manager" (IsProtected=false, limited permissions)
│   └── Admin: "manager@companya.com" (IsProtected=false)
└── Role: "Viewer" (IsProtected=false, read-only)
    └── Admin: "viewer@companya.com" (IsProtected=false)
```

### IsProtected Rules

| Entity | IsProtected Meaning | Who Can Modify? |
|--------|-------------------|-----------------|
| **Tenant** | System-created | Nobody (only system) |
| **Role** | Super Admin role | Nobody (only system) |
| **Admin** | Super Admin user | Nobody (only system) |
| **Permission** | System permission | Nobody (only system) |

### Super Admin Detection

```csharp
// A super admin is identified by:
// 1. IsProtected = true on the Admin entity
// 2. IsSuperAdmin = true on the Admin entity
// 3. Assigned to a role where IsProtected = true
// 4. That role has ALL tenant permissions assigned
```

---

## Permission Bulk Seeding

Permissions are seeded from a static definition:

```csharp
private static readonly List<SeedPermission> _permissions = new()
{
    new("admins.view",    "View Admins",     "عرض المسؤولين",    "Admins",    "المسؤولين"),
    new("admins.create",  "Create Admin",    "إنشاء مسؤول",     "Admins",    "المسؤولين"),
    new("admins.edit",    "Edit Admin",      "تعديل مسؤول",     "Admins",    "المسؤولين"),
    new("admins.delete",  "Delete Admin",    "حذف مسؤول",       "Admins",    "المسؤولين"),
    // ... all permissions
};
```

### Seeding Logic
1. Read existing permissions from DB
2. Compare with static definitions
3. **Add** new permissions not in DB
4. **Skip** existing permissions (never overwrite)
5. Assign ALL permissions to the tenant's super admin role

---

## DevSeeder Output (Development)

Running the DevSeeder creates:

| Entity | Count | Details |
|--------|-------|---------|
| Tenants | 3 | "NEXORA Demo", "Company Alpha", "Company Beta" |
| Roles per tenant | 3 | Super Admin (protected), Manager, Viewer |
| Admins per tenant | 3 | Super admin (protected), manager, viewer |
| Users per tenant | 5 | Various test users |
| Permissions | ~50 | All system permissions |
| Menu Items | ~30 | Full navigation tree |
