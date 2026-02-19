# Database Support

## Supported Databases

NEXORA supports three production-grade databases with zero feature parity loss:

| Database | Version | License | Best For |
|----------|---------|---------|----------|
| **SQL Server** | 2019+ | Commercial | Windows shops, Azure deployments |
| **Oracle** | 19c+ | Commercial | Enterprise, government |
| **PostgreSQL** | 14+ | Open Source | Cost-conscious, Linux deployments |

## Feature Parity

All features work identically across all databases:

| Feature | SQL Server | Oracle | PostgreSQL |
|---------|-----------|--------|-----------|
| Multi-tenancy | ✅ | ✅ | ✅ |
| Soft-delete filters | ✅ | ✅ | ✅ |
| Audit trail | ✅ | ✅ | ✅ |
| Full-text search | ✅ | ✅ | ✅ |
| Migrations | ✅ | ✅ | ✅ |

## Switching Databases

Change the database provider with a single configuration change:

```json
{
  "DatabaseOptions": {
    "Provider": "PostgreSQL",
    "ConnectionString": "Host=localhost;Database=nexora;..."
  }
}
```

No code changes. No data model changes. The same application binary supports all three databases.

## Migration Management

- Migrations generated per database provider
- Automatic migration application on startup
- Rollback support for safe deployments
