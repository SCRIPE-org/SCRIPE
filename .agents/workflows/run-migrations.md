---
description: How to manage EF Core database migrations
---
// turbo-all

## Add a New Migration

```bash
scripe db add-migration <MigrationName> -m <Module>
```
This generates migrations for **all 3 providers** (SqlServer, Oracle, PostgreSql).

To target a specific provider:
```bash
scripe db add-migration <MigrationName> -m <Module> -p SqlServer
scripe db add-migration <MigrationName> -m <Module> -p Oracle
scripe db add-migration <MigrationName> -m <Module> -p PostgreSql
```

## Apply Migration

```bash
scripe db update -m <Module>         # Auto-detects provider from appsettings.json
scripe db update --all               # All modules at once
scripe db update -m <Module> -p Oracle  # Force specific provider
```

## Remove Last Migration

```bash
scripe db remove-migration -m <Module>           # All 3 providers
scripe db remove-migration -m <Module> -p SqlServer  # Specific provider
```

## Common Scenarios

**After adding a new entity field:**
```bash
scripe db add-migration AddFieldName -m Identity
scripe db update -m Identity
```

**After creating a new module:**
```bash
scripe db add-migration Initial -m Products
scripe db update -m Products
```

**Oops — need to undo last migration:**
```bash
scripe db remove-migration -m Products
```

## Important Notes
- Always run from the **SCRIPE root directory**
- The provider is auto-detected from `appsettings.json` → `Database.DatabaseProvider`
- Each module has its own DbContext and migration history
- Never hand-edit generated migration files
