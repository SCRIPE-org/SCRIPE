# Архитектура бэкенда

Анатомия Program.cs, конвейер middleware, карта DI-сервисов, паттерн регистрации модулей и каталог контроллеров.

Бэкенд NEXORA — это модульный монолит на .NET 10, содержащий 288 строк в Program.cs, которые связывают 16 регистраций сервисов, 10 компонентов middleware и 18 REST-контроллеров. Эта страница разбирает каждый уровень архитектуры бэкенда.

## Анатомия Program.cs

Program.cs — это точка входа в приложение и центр его сборки. Он определяет режим развертывания, регистрирует сервисы в определенном порядке и строит конвейер middleware. Файл имеет четкую структуру из 5 разделов.

<!-- Program.cs — Simplified Architecture (288 lines) -->
<!-- highlight lines: 4, 5, 6, 17, 18, 19, 20 -->
```csharp
var builder = WebApplication.CreateBuilder(args);

// ─── 1. Environment Detection ───────────────────────────
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// ─── 2. Core Infrastructure (must come first) ───────────
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddCorsConfiguration(builder.Configuration);
builder.Services.AddRateLimitingConfiguration();
builder.Services.AddCoreInfrastructure(builder.Configuration);

// ─── 3. Module Registration (guarded by mode) ───────────
var handlerAssemblies = new List<Assembly>();
if (isMonolith || moduleName == "Identity")
{
    handlerAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// ─── 4. Application Layer (needs module assemblies) ─────
builder.Services.AddCoreApplication(handlerAssemblies);

// ─── 5. Build & Configure Pipeline ─────────────────────
var app = builder.Build();
app.UseMiddleware<RequestLoggingMiddleware>();
app.UseMiddleware<AuditableMiddleware>();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
```

## Конвейер Middleware

Пайплайн промежуточного ПО обрабатывает каждый HTTP-запрос в строгом порядке. Каждое middleware может прервать конвейер (например, rate limiter возвращает 429, auth возвращает 401). Порядок важен — его изменение может нарушить безопасность.

**Middleware Pipeline (Order Matters)**

```mermaid
graph TD
    cors["1. CORS"]
    hsts["2. HSTS (Production)"]
    exception["3. Exception Handler"]
    ratelimit{{"4. Rate Limiter"}}
    reqlog(["5. Request Logging"])
    static["6. Static Files"]
    auth(["7. Authentication"])
    authz(["8. Authorization"])
    caching(["9. Response Caching"])
    compress(["10. Compression (Brotli+Gzip)"])
    cors --> hsts
    hsts --> exception
    exception --> ratelimit
    ratelimit --> reqlog
    reqlog --> static
    static --> auth
    auth --> authz
    authz --> caching
    caching --> compress
```

## Карта внедрения зависимостей (DI)

В следующей таблице показаны все основные интерфейсы сервисов, их реализации, время жизни (lifetimes) и места регистрации. Понимание этой карты необходимо для отладки и расширения системы.

| Service Interface | Implementation | Lifetime | Registered In |
| --- | --- | --- | --- |
| ICurrentUser | CurrentUser | Scoped | CoreInfrastructure |
| IApiService | ApiService | Scoped | CoreInfrastructure |
| IAuditService | AuditService | Scoped | CoreInfrastructure |
| ICacheService | MemoryCacheService / RedisCacheService | Singleton | CoreInfrastructure |
| IEmailService | SmtpEmailService | Scoped | CoreInfrastructure |
| IBlobStorageService | LocalBlobStorage / AzureBlobStorage | Singleton | BlobStorage |
| IAdminRepository | AdminRepository | Scoped | IdentityModule |
| IUserRepository | UserRepository | Scoped | IdentityModule |
| IRoleRepository | RoleRepository | Scoped | IdentityModule |
| ITenantRepository | TenantRepository | Scoped | IdentityModule |
| IMenuRepository | MenuRepository | Scoped | IdentityModule |

## Паттерн регистрации модулей

Каждый новый модуль следует одному и тому же паттерну регистрации DI. Метод расширения AddXxxModule() регистрирует DbContext модуля, репозитории, сервисы и маркер регистрации модуля.

<!-- Identity Module — DependencyInjection.cs Pattern -->
<!-- highlight lines: 8, 27, 28, 29, 37 -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddIdentityModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // 1. DbContext registration (multi-provider)
        services.AddDbContext<IdentityDbContext>(options =>
        {
            var provider = configuration["DatabaseProvider"];
            switch (provider)
            {
                case "SqlServer":
                    options.UseSqlServer(connectionString);
                    break;
                case "PostgreSQL":
                    options.UseNpgsql(connectionString);
                    break;
                case "Oracle":
                    options.UseOracle(connectionString);
                    break;
            }
        });

        // 2. Repository registrations
        services.AddScoped<IAdminRepository, AdminRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();

        // 3. Module-specific services
        services.AddScoped<IPermissionService, PermissionService>();
        services.AddScoped<IJwtService, JwtService>();

        // 4. Module registration (for runtime introspection)
        services.AddSingleton<IModuleRegistration, IdentityModuleRegistration>();

        return services;
    }
}
```

## Контроллеры

| Controller | Base Route | Endpoints | Auth Required |
| --- | --- | --- | --- |
| AuthController | /api/v1/auth | Login, Refresh, Logout, Verify2FA | Partial |
| AdminController | /api/v1/admin | CRUD + Block + Impersonate | Yes |
| UserController | /api/v1/users | CRUD + Profile + Avatar | Yes |
| RoleController | /api/v1/roles | CRUD + Assign Permissions | Yes |
| TenantController | /api/v1/tenants | CRUD + Settings + Logo | Yes |
| PermissionController | /api/v1/permissions | List + Categories + Assign | Yes |
| MenuController | /api/v1/menus | CRUD + Reorder + Tree | Yes |
| AuditController | /api/v1/audit | Search + Export + Stream | Yes |
| DashboardController | /api/v1/dashboard | Stats + Charts + Feed | Yes |
| FileController | /api/v1/files | Upload + Download + Delete | Yes |
| RecycleBinController | /api/v1/recycle-bin | List + Restore + Purge | Yes |
| NotificationController | /api/v1/notifications | List + Read + Settings | Yes |
| SettingsController | /api/v1/settings | Get + Update + Reset | Yes |
| HealthController | /health | Liveness + Readiness | No |

> [!TIP]
> Все контроллеры наследуются от базового ApiController, который обеспечивает стандартизированное форматирование ответа Result<T>. Контроллеры должны быть тонкими — они только проверяют модель запроса и делегируют работу в NEXORA mediator.

---

## See Also

- [Обзор архитектуры](../../technical-docs/02-architecture)
- [Паттерн CQRS](../../technical-docs/02-architecture)
- [Поток данных (Data Flow)](../../technical-docs/02-architecture)

