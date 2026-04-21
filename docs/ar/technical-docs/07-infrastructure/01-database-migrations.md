# ترحيلات قواعد بيانات المؤسسات (Migrations)

بنية معمارية تتكيف مع قواعد SQL Server, Oracle, و PostgreSQL.

تعتمد NEXORA بنية تعتمد على فئات DbContext المشتقة لعزل تام بين المزودين.

## هيكلية DbContext المشتقة

تبنى الفئات المشتقة لحماية كل بنية قاعدة بيانات من تأثير البنى الأخرى.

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

## حقن المزود في وقت التشغيل

يُحقن المزود الصحيح تلقائيًا بناءً على التكوين المحدد.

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

## توليد الترحيلات المتعددة المزودين

تعمل أداة nexora-cli على توليد الترحيلات لكل المزودين بوقت واحد بضغطة زر.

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
> مهم: لا تقم أبدًا بتعديل ملفات ModelSnapshot يدويًا.

### التحديث التلقائي للمزود

الأداة تكتشف قاعدة البيانات النشطة وتحدثها دون تدخل معقد.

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

### الإزالة الذكية والآمنة

استخدام الأداة لعكس أي عملية ترحيل خاطئة.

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

## إضافة مزود قاعدة بيانات جديد

تتبع الخطوات المعمارية التالية لإضافة SQLite مثلاً.

1. 1. إنشاء فئة DbContext مشتقة ومغلقة.
2. 2. تنفيذ IDesignTimeDbContextFactory.
3. 3. التسجيل ضمن InfrastructureDI.cs.
4. 4. تشغيل أمر nexora db add-migration.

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

- [حقن التبعيات (Dependency Injection)](../../technical-docs/02-architecture)
- [أدوات حتمية فائقة القوة](../../commercial-docs/15-developer)
- [نظام الوحدات](../../technical-docs/02-architecture)

