# Migrations Strategy

> **Source**: `Identity.Infrastructure/Migrations/`
> **Depth**: Migration naming, rollback strategy, and migration file inventory.

---

## Migration Commands

```bash
# Create a new migration
dotnet ef migrations add MigrationName \
  --project src/Modules/Identity/Identity.Infrastructure \
  --startup-project src/Host/API

# Apply migrations
dotnet ef database update \
  --project src/Modules/Identity/Identity.Infrastructure \
  --startup-project src/Host/API

# Rollback to specific migration
dotnet ef database update PreviousMigrationName \
  --project src/Modules/Identity/Identity.Infrastructure \
  --startup-project src/Host/API

# Generate SQL script (for production)
dotnet ef migrations script \
  --project src/Modules/Identity/Identity.Infrastructure \
  --startup-project src/Host/API \
  --output migration.sql
```

---

## Naming Convention

Migrations follow the pattern: `YYYYMMDDHHMMSS_DescriptiveAction`

| Examples |
|----------|
| `20260115143021_InitialCreate` |
| `20260118092145_AddTenantSettings` |
| `20260120171533_AddWebhookSubscriptions` |
| `20260125083412_AddMenuOverrides` |

---

## Migration Best Practices

1. **One migration per feature**: Don't combine unrelated changes
2. **Always test down migration**: Ensure rollback works
3. **Never edit applied migrations**: Create a new migration instead
4. **Generate SQL for production**: Use `migrations script` for manual review
5. **Test on all providers**: A migration valid for SQL Server may fail on Oracle

---

## Oracle Migration Gotchas

| Issue | Cause | Solution |
|-------|-------|----------|
| `ORA-00907: missing right parenthesis` | `nvarchar(max)` in column definition | Use `NCLOB` column type |
| Identifier too long | Oracle 12c limits to 30 chars | Use short column/table names |
| Sequence + Trigger | Oracle doesn't support `IDENTITY` | Configure sequence in migration |

---

## Rollback Strategy

```mermaid
graph TB
    LATEST[Current Migration] -->|rollback| PREV[Previous Migration]
    PREV -->|rollback| OLDER[Older Migration]
    
    LATEST -->|script| SQL[SQL Script]
    SQL -->|review| DBA[DBA Review]
    DBA -->|apply| PROD[Production DB]
```

For production deployments:
1. Generate migration SQL script
2. DBA reviews the script
3. Apply during maintenance window
4. Verify with health checks
