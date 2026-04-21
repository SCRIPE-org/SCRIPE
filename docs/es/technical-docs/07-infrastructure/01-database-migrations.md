# Migraciones de Bases de Datos

Generación múltiple para proveer esquemas en PostgreSQL, Oracle, o SQL Server de manera independiente.

Resolución del clásico problema de choques de esquemas y tipos de datos en la sintaxis SQL. La arquitectura NEXORA resuelve esto compilando un ModelSnapshot por motor de manera exclusiva.

## Topología Derived DbContext

La clase Base no posee el generador principal, heredamos a implementaciones puras aisladas por motor.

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

## Inyección de Proveedor a Nivel Binario

Las capas de datos consumen DbContext base, al arrancar el contenedor DI inyecta la versión de PostgreSQL, Oracle, o SQL Server mágicamente en el constructor de la interfaz.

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

## Generación de Migraciones con NEXORA-CLI

Un comando corre scripts hijos en paralelo y compila las 3 versiones de migraciones exactas del ORM con sintaxis del dialecto original.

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
> Nota: Intentar alterar la carpeta de Migraciones de EF de forma manual destruirá la cohesión.

### Autodetección al Actualizar la Base (Update)

La CLI lee de manera inteligente si tu appsettings te dice que operes en Oracle, o en SQLServer, y lanza la migración update adecuada sin que debas decírselo.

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

Retroceso (Rollback) de esquemas dañado para recuperar la base estable de código en las 3 bases en paralelo.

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

## Adición de un Proveedor de Motor Nuevo

Explicado con el uso de un cuarto motor ligero, como SQLite.

1. Heredar del núcleo a una clase exclusiva Sealed Sqlite.
2. Implementación de Factory Design Time.
3. Inyección al InfrastructureDI de la arquitectura principal.
4. Correr la CLI y generar el ModelSnapshot cero.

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

- [Inyección de Dependencias (DI)](../../technical-docs/02-architecture)
- [Herramientas Deterministas Supercargadas](../../commercial-docs/15-developer)
- [Sistema de Módulos](../../technical-docs/02-architecture)

