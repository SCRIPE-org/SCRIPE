---
description: How to manage EF Core database migrations
---
// turbo-all

## Add a New Migration

```bash
nexora db add-migration <MigrationName> -m <Module>
```
This generates migrations for **all 3 providers** (SqlServer, Oracle, PostgreSql).

To target a specific provider:
```bash
nexora db add-migration <MigrationName> -m <Module> -p SqlServer
nexora db add-migration <MigrationName> -m <Module> -p Oracle
nexora db add-migration <MigrationName> -m <Module> -p PostgreSql
```

## Apply Migration

```bash
nexora db update -m <Module>         # Auto-detects provider from appsettings.json
nexora db update --all               # All modules at once
nexora db update -m <Module> -p Oracle  # Force specific provider
```

## Remove Last Migration

```bash
nexora db remove-migration -m <Module>           # All 3 providers
nexora db remove-migration -m <Module> -p SqlServer  # Specific provider
```

## Common Scenarios

**After adding a new entity field:**
```bash
nexora db add-migration AddFieldName -m Identity
nexora db update -m Identity
```

**After creating a new module:**
```bash
nexora db add-migration Initial -m Products
nexora db update -m Products
```

**Oops — need to undo last migration:**
```bash
nexora db remove-migration -m Products
```

## Important Notes
- Always run from the **NEXORA root directory**
- The provider is auto-detected from `appsettings.json` → `Database.DatabaseProvider`
- Each module has its own DbContext and migration history
- Never hand-edit generated migration files
