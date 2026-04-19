---
title: "Enterprise Database Migrations"
description: "Auto-adaptive EF Core multi-database architecture supporting SQL Server, Oracle, and PostgreSQL."
category: "infrastructure"
order: 1
last_updated: "2026-03-03"
lang: "en"
slug: "infrastructure/database-migrations"
health_score: 80
health_grade: "Excellent"
---

# Enterprise Database Migrations

Auto-adaptive EF Core multi-database architecture supporting SQL Server, Oracle, and PostgreSQL.

NEXORA employs a highly sophisticated, multi-provider database architecture. Rather than relying on a single monolith `DbContext` that behaves erratically across different SQL dialects, the platform utilizes strictly typed **Derived DbContexts**. This completely isolates `ModelSnapshot` files per database provider, allowing infinite scalability without EF Core migration collisions.

## Derived DbContext Topology

At the core of a NEXORA module lies an abstract base DbContext (e.g., `IdentityDbContext`). This base class contains all `DbSet` properties and business-level schema configurations. We then generate sealed derived classes for each supported provider: `SqlServerIdentityDbContext`, `OracleIdentityDbContext`, and `PostgreSqlIdentityDbContext`.

**Derived DbContext Architecture**

```mermaid
graph TD
    base(["Abstract BaseDbContext"])
    %% base: Contains DbSets & Business Logic
    sqlserver(["SqlServerDbContext"])
    %% sqlserver: ModelSnapshot for SQL Server
    oracle(["OracleDbContext"])
    %% oracle: ModelSnapshot for Oracle
    postgres{{"PostgreSqlDbContext"}}
    %% postgres: ModelSnapshot for PostgreSQL
    sqlserver -->|"inherits"| base
    oracle -->|"inherits"| base
    postgres -->|"inherits"| base
```

## Runtime Provider Injection

Repositories exclusively reference the abstract base context, remaining completely agnostic to the underlying database engine. At initialization, the core infrastructure reads your `DatabaseProvider` flag from `appsettings.json` and dynamically registers the appropriate derived context via our proprietary `AddMultiProviderDatabase` extension.

<!-- DependencyInjection.cs — MultiProvider Registration -->
```csharp
// The AddMultiProviderDatabase extension method handles runtime resolution 
// based automatically on the appsettings.json "DatabaseProvider" flag.

services.AddMultiProviderDatabase<
    IdentityDbContext,                     // Base Abstract Context used by Repositories
    SqlServerIdentityDbContext,            // SQL Server Derived Context
    OracleIdentityDbContext,               // Oracle Derived Context
    PostgreSqlIdentityDbContext            // PostgreSQL Derived Context
>(configuration);
```

## Generating Multi-Provider Migrations

The `nexora-cli` eliminates the tedious process of maintaining parallel migrations. With a single command, the CLI spawns child processes that generate distinct, dialect-perfect migrations for all supported providers simultaneously.

<!-- nexora db add-migration -->
```bash
# All 3 providers at once (default)
$ nexora db add-migration Initial -m Identity

# Target a specific provider with -p
$ nexora db add-migration Initial -m Identity -p SqlServer

# Behind the scenes (all providers), the CLI executes:
# dotnet ef migrations add Initial -c SqlServerIdentityDbContext -o Migrations/SqlServer
# dotnet ef migrations add Initial -c OracleIdentityDbContext -o Migrations/Oracle
# dotnet ef migrations add Initial -c PostgreSqlIdentityDbContext -o Migrations/PostgreSql
```

> [!WARNING]
> Important: Never manually edit the generated `ModelSnapshot` files. Always use the CLI to ensure consistency across the three supported dialects.

### Auto-Detecting Provider Updates

When applying migrations with `nexora db update`, the CLI automatically parses your backend `appsettings.json` to detect the currently active `DatabaseProvider`. It seamlessly executes the update against the correct database engine without requiring you to manually specify the provider flag. For edge cases, you can override this behavior using the `-p` parameter.

<!-- nexora db update -->
```bash
# Auto-detect provider from appsettings.json
$ nexora db update -m Identity

# Override with a specific provider
$ nexora db update -m Identity -p Oracle

# Output:
# [INFO] Auto-detected database provider: SqlServer from appsettings.json
# [INFO] > dotnet ef database update --project "..." --context SqlServerIdentityDbContext
```

### Smart Force Removal

To rollback migrations safely and automatically across providers, use `nexora db remove-migration`. By parsing your active provider, the CLI safely reverts the migration logic and applies a standard removal check. Validated, it then aggressively cleans up inactive providers sequentially using aggressive force techniques, avoiding irrelevant connection timeouts and ensuring all branches are neatly reset simultaneously.

<!-- nexora db remove-migration -->
```bash
# Remove from all 3 providers (active first, then force for others)
$ nexora db remove-migration -m Identity

# Remove from a specific provider only (auto-applies --force if non-active)
$ nexora db remove-migration -m Identity -p SqlServer

# Output (all providers):
# [INFO] Auto-detected active provider: Oracle
# [INFO] Removing latest migration for active provider (Oracle)...
# [INFO] Force removing latest migration for SqlServer...
# [INFO] Force removing latest migration for PostgreSql...
```

## Adding a New Database Engine

To introduce a new provider (e.g., SQLite for testing), follow the Clean Architecture extension pattern:

1. infrastructure.databaseMigrations.newProviderStep1
2. infrastructure.databaseMigrations.newProviderStep2
3. infrastructure.databaseMigrations.newProviderStep3
4. infrastructure.databaseMigrations.newProviderStep4

<!-- SqliteIdentityDbContextFactory.cs -->
```csharp
public class SqliteIdentityDbContextFactory : BaseIdentityDbContextFactory<SqliteIdentityDbContext>
{
    protected override void ConfigureOptions(DbContextOptionsBuilder optionsBuilder, string connectionString)
    {
        optionsBuilder.UseSqlite(connectionString, o => o.MigrationsAssembly(typeof(SqliteIdentityDbContext).Assembly.GetName().Name));
    }
}
```

---

## See Also

- [Dependency Injection](../../technical-docs/02-architecture)
- [Supercharged Deterministic Tooling](../../commercial-docs/15-developer)
- [Module System](../../technical-docs/02-architecture)

