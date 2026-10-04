# Миграции баз данных Enterprise-уровня

Адаптивная архитектура EF Core для SQL Server, Oracle и PostgreSQL.

SCRIPE генерирует отдельные файлы ModelSnapshot для каждого типа СУБД, избегая конфликтов синтаксиса.

## Топология производных DbContext

Абстрактный DbContext содержит бизнес-логику, а производные (Derived) контексты реализуют специфику SQL-провайдера.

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

## Внедрение провайдера во время выполнения

DI-контейнер динамически подключает нужный Derived DbContext, читая appsettings.json.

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

## Генерация мульти-провайдерных миграций

CLI scripe-cli генерирует параллельные миграции для 3-х СУБД одной командой.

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
> Внимание: Никогда не редактируйте ModelSnapshot вручную.

### Авто-обновление провайдера

Инструмент автоматически применяет миграцию к активной базе данных.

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

### Безопасный откат (Smart Force Removal)

Удаление ошибочных миграций параллельно для всех СУБД.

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

## Добавление нового движка БД

Процесс расширения чистой архитектуры (например, добавление SQLite).

1. 1. Создать закрытый (sealed) производный контекст.
2. 2. Реализовать Factory.
3. 3. Зарегистрировать в InfrastructureDI.cs.
4. 4. Выполнить команду scripe db add-migration.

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

- [Внедрение зависимостей (DI)](../../technical-docs/02-architecture)
- [Супермощный детерминированный инструментарий](../../commercial-docs/25-developer)
- [Система модулей](../../technical-docs/02-architecture)

