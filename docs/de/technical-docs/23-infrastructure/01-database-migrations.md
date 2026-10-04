# Enterprise Datenbank-Migrationen

Adaptive EF Core-Architektur für SQL Server, Oracle und PostgreSQL.

Statt eines monolithischen DbContext verwendet SCRIPE streng typisierte, abgeleitete DbContexts für eine saubere Trennung der ModelSnapshot-Dateien.

## Abgeleitete DbContext-Topologie

Basierend auf einem abstrakten DbContext werden anbieterspezifische abgeleitete Klassen generiert.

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

## Laufzeit-Provider-Injektion

Dynamische Registrierung des korrekten Datenbankanbieters über appsettings.json.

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

## Generierung von Multi-Provider-Migrationen

Die CLI generiert nahtlos parallele Migrationen für alle unterstützten Datenbanken.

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
> Warnung: Bearbeiten Sie niemals die ModelSnapshot-Dateien manuell.

### Automatische Provider-Updates

Erkennt automatisch den aktiven Provider aus den Settings beim Ausführen von Updates.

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

### Smart Force Removal (Rückgängig machen)

Sicheres Zurücksetzen von Migrationen für alle inaktiven Provider.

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

## Hinzufügen eines neuen Datenbankanbieters

Einfacher 4-Schritte-Prozess zur Erweiterung (z.B. SQLite für Tests).

1. Erstellen einer abgeleiteten DbContext-Klasse.
2. Implementierung einer Factory.
3. Registrierung im DI-Container.
4. Ausführen des add-migration Befehls.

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

- [Dependency Injection (DI)](../../technical-docs/02-architecture)
- [Hochleistungsfähiges deterministisches Tooling](../../commercial-docs/25-developer)
- [Modul-System](../../technical-docs/02-architecture)

