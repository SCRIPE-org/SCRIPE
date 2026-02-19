# Multi-Database Provider

> **Source**: `Core.Infrastructure/Database/` | `IdentityDbContext` entity configurations
> **Depth**: DetectProvider() logic, provider-specific conventions, Oracle NCLOB workaround.

---

## Provider Support Matrix

| Feature | SQL Server ✅ | Oracle ✅ | PostgreSQL ✅ |
|---------|:---:|:---:|:---:|
| Connection String | Standard | TNS/EZ Connect | Standard |
| Migrations | EF Core | EF Core + manual | EF Core |
| NCLOB Workaround | N/A | ✅ Required | N/A |
| Case Sensitivity | Insensitive | Mixed | Sensitive |
| JSON Columns | `nvarchar(max)` | `NCLOB` | `jsonb` |

---

## DetectProvider() Logic

The provider is detected from the database configuration, not the connection string:

```csharp
var provider = configuration
    .GetSection("DatabaseOptions")
    .GetValue<string>("Provider") ?? "SqlServer";

return provider switch
{
    "Oracle" => DatabaseProvider.Oracle,
    "PostgreSql" => DatabaseProvider.PostgreSql,
    _ => DatabaseProvider.SqlServer
};
```

---

## Oracle NCLOB Workaround

Oracle does not support `nvarchar(max)`. For JSON columns and large text fields, we must map to `NCLOB`:

```csharp
// In IdentityDbContext OnModelCreating
if (DetectProvider() == DatabaseProvider.Oracle)
{
    modelBuilder.Entity<WebhookSubscription>(entity =>
    {
        entity.Property(e => e.Events)
              .HasColumnType("NCLOB");  // Instead of nvarchar(max)
    });
    
    modelBuilder.Entity<Role>(entity =>
    {
        entity.Property(e => e.RestrictedFields)
              .HasColumnType("NCLOB");  // JSON stored as NCLOB
    });
}
```

### Why This Matters
Without the NCLOB mapping, Oracle migrations fail with:
```
ORA-00907: missing right parenthesis
```
This is because Oracle's EF Core provider tries to use `nvarchar(max)` which doesn't exist in Oracle.

---

## Provider-Specific Connection Strings

### SQL Server
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=NEXORA;Trusted_Connection=true;TrustServerCertificate=true;"
  },
  "DatabaseOptions": { "Provider": "SqlServer" }
}
```

### Oracle
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "User Id=NEXORA;Password=xxx;Data Source=//localhost:1521/XEPDB1;"
  },
  "DatabaseOptions": { "Provider": "Oracle" }
}
```

### PostgreSQL
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=nexora;Username=postgres;Password=xxx;"
  },
  "DatabaseOptions": { "Provider": "PostgreSql" }
}
```

---

## EF Core Provider NuGet Packages

| Provider | Package | Used By |
|----------|---------|---------|
| SQL Server | `Microsoft.EntityFrameworkCore.SqlServer` | Default |
| Oracle | `Oracle.EntityFrameworkCore` | Opt-in |
| PostgreSQL | `Npgsql.EntityFrameworkCore.PostgreSQL` | Opt-in |

---

## Migration Strategy Per Provider

All providers share the same migration files. Provider-specific SQL is handled through:
1. **Column type annotations** that vary by provider
2. **DetectProvider()** in `OnModelCreating()` for conditional configuration
3. **Manual migration adjustments** for Oracle-specific syntax
