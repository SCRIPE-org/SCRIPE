# Migrations de Bases de Données d'Entreprise

Architecture EF Core auto-adaptative pour SQL Server, Oracle et PostgreSQL.

Les différents moteurs SQL gérant les types de données de manière divergente, SCRIPE s'assure d'une séparation absolue en compilant un ModelSnapshot unique pour chaque technologie SQL supportée.

## Topologie des DbContext Dérivés

La classe centrale reste agnostique, tandis que des classes dérivées distinctes appliquent la syntaxe spécifique du fournisseur.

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

## Injection Dynamique du Fournisseur

Le moteur est sélectionné par simple variable de configuration. La collection de l'Injection de Dépendances (DI) s'occupe de lier le bon connecteur de base de données à la volée.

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

## Génération de Migrations Multi-Fournisseurs

L'outil scripe-cli exécute des processus parallèles pour compiler 3 dossiers de migrations simultanés sans effort manuel.

<!-- scripe db add-migration -->
```bash
# All 3 providers at once (default)
$ scripe db add-migration Initial -m Identity

# Target a specific provider with -p
$ scripe db add-migration Initial -m Identity -p SqlServer

# Behind the scenes (all providers), the CLI executes:
# dotnet ef migrations add Initial -c SqlServerIdentityDbContext -o Migrations/SqlServer
# dotnet ef migrations add Initial -c OracleIdentityDbContext -o Migrations/Oracle
# dotnet ef migrations add Initial -c PostgreSqlIdentityDbContext -o Migrations/PostgreSql
```

> [!WARNING]
> Important : Ne manipulez jamais les fichiers ModelSnapshot manuellement. Cela créera une désynchronisation irrémédiable de l'infrastructure.

### Mise à jour Automatique des Moteurs

Le CLI de mise à jour lit dynamiquement l'environnement (SQL Server ou Oracle) et sélectionne la bonne migration à pousser au serveur.

<!-- scripe db update -->
```bash
# Auto-detect provider from appsettings.json
$ scripe db update -m Identity

# Override with a specific provider
$ scripe db update -m Identity -p Oracle

# Output:
# [INFO] Auto-detected database provider: SqlServer from appsettings.json
# [INFO] > dotnet ef database update --project "..." --context SqlServerIdentityDbContext
```

### Retrait Forcé Intelligent (Smart Force Removal)

Répare proprement des fusions (merges) ou des déploiements défectueux sur les 3 moteurs de bases de données en une seule commande.

<!-- scripe db remove-migration -->
```bash
# Remove from all 3 providers (active first, then force for others)
$ scripe db remove-migration -m Identity

# Remove from a specific provider only (auto-applies --force if non-active)
$ scripe db remove-migration -m Identity -p SqlServer

# Output (all providers):
# [INFO] Auto-detected active provider: Oracle
# [INFO] Removing latest migration for active provider (Oracle)...
# [INFO] Force removing latest migration for SqlServer...
# [INFO] Force removing latest migration for PostgreSql...
```

## Ajout d'un Nouveau Moteur de Base de Données

Processus d'extension Clean Architecture pour brancher une technologie non native (ex: SQLite).

1. Héritez et scellez la classe DbContext (sealed class).
2. Implémentez l'usine (Factory) de conception à froid.
3. Déclarez le nouveau fournisseur dans le tableau InfrastructureDI.cs.
4. Initialisez le premier instantané avec scripe db add-migration.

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

- [Injection de Dépendances (DI)](../../technical-docs/02-architecture)
- [Outils Déterministes Survitaminés](../../commercial-docs/15-developer)
- [Système de Modules](../../technical-docs/02-architecture)

