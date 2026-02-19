# Database Support

> Three database providers with complete feature parity — switch with a single configuration line.

---

## Supported Databases

| Database | Version | License | Best For |
|----------|---------|---------|----------|
| **SQL Server** | 2019+ | Commercial | Enterprise Windows environments, existing Microsoft stacks |
| **Oracle** | 19c+ | Commercial | Government, banking, legacy enterprise environments |
| **PostgreSQL** | 14+ | MIT (Free) | Cloud-native, cost-sensitive, open-source preference |

## Feature Parity Matrix

| Feature | SQL Server | Oracle | PostgreSQL |
|---------|-----------|--------|-----------|
| Multi-tenant query filters | ✅ | ✅ | ✅ |
| Soft-delete global filters | ✅ | ✅ | ✅ |
| EF Core migrations | ✅ | ✅ | ✅ |
| Connection pooling | ✅ | ✅ | ✅ |
| JSON column storage | ✅ | ✅ | ✅ |
| Full-text search | ✅ | ✅ | ✅ |
| Compiled queries | ✅ | ✅ | ✅ |
| Bulk operations | ✅ | ✅ | ✅ |
| Health check probes | ✅ | ✅ | ✅ |
| Transaction isolation | ✅ | ✅ | ✅ |
| Stored procedures | ✅ | ✅ | ✅ |
| Row-level security | ✅ | ✅ | ✅ (RLS) |

## Switching Databases

```json
// appsettings.json — switch with these two fields
{
  "DatabaseSettings": {
    "Provider": "SqlServer",
    "ConnectionString": "Server=.;Database=NEXORA;Trusted_Connection=true;"
  }
}
```

Change to PostgreSQL:
```json
{
  "DatabaseSettings": {
    "Provider": "PostgreSQL",
    "ConnectionString": "Host=localhost;Database=nexora;Username=admin;Password=secret"
  }
}
```

Change to Oracle:
```json
{
  "DatabaseSettings": {
    "Provider": "Oracle",
    "ConnectionString": "User Id=admin;Password=secret;Data Source=localhost:1521/NEXORA"
  }
}
```

Then run `dotnet ef database update` to apply migrations. The application automatically selects the correct EF Core provider.

## Oracle-Specific Considerations

| Consideration | Detail |
|--------------|--------|
| **Identifier length** | Oracle 12c limits to 30 characters — entity/column names kept short |
| **NVARCHAR(MAX)** | Mapped to `NCLOB` automatically |
| **Auto-increment** | Uses sequence + trigger (no `IDENTITY` keyword) |
| **Case sensitivity** | Oracle defaults to uppercase — handled by EF Core mapping |

## Migration Strategy

```mermaid
graph LR
    DEV[Development<br/>PostgreSQL] --> STAGE[Staging<br/>Target DB]
    STAGE --> DBA[DBA Review<br/>SQL Script]
    DBA --> PROD[Production<br/>Target DB]
```

1. Develop and test with any database
2. Generate migration SQL script for target database
3. DBA reviews and approves
4. Apply during maintenance window
5. Run health checks to verify

## Connection String Security

| Approach | Example |
|----------|---------|
| **Environment variable** | `DATABASE_CONNECTION=Server=...` |
| **Azure Key Vault** | Fetched at startup |
| **User secrets** (dev) | `dotnet user-secrets set` |
| **Docker secrets** | Mounted as file |

Never store connection strings in source control.
