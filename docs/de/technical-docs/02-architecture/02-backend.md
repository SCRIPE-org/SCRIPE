# Backend-Architektur

Anatomie der Program.cs, Middleware-Pipeline, DI-Service-Map, Modulregistrierungsmuster und Controller-Katalog.

Das NEXORA-Backend ist ein .NET 10 Modular Monolith mit 288 Zeilen in der Program.cs, die 16 Service-Registrierungen, 10 Middleware-Komponenten und 18 REST-Controller miteinander verbinden. Diese Seite zerlegt jede Schicht der Backend-Architektur.

## Anatomie der Program.cs

Die Program.cs ist der Einstiegspunkt und das Verdrahtungszentrum der Anwendung. Sie erkennt den Deployment-Modus, registriert Services in einer bestimmten Reihenfolge und baut die Middleware-Pipeline auf. Die Datei folgt einer klaren 5-Abschnitts-Struktur.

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

## Middleware-Pipeline

Die Middleware-Pipeline verarbeitet jede HTTP-Anfrage in einer bestimmten Reihenfolge. Jede Middleware kann die Pipeline kurzschließen (z. B. Rate Limiter gibt 429 zurück, Auth gibt 401 zurück). Die Reihenfolge ist entscheidend – Änderungen können die Sicherheit beeinträchtigen.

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

## DI Service Map

Die folgende Tabelle zeigt alle wichtigen Service-Schnittstellen, ihre Implementierungen, Lebensdauern und wo sie registriert sind. Das Verständnis dieser Map ist für das Debugging und die Erweiterung des Systems unerlässlich.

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

## Modul-Registrierungsmuster

Jedes neue Modul folgt dem gleichen DI-Registrierungsmuster. Die Erweiterungsmethode AddXxxModule() registriert den DbContext des Moduls, Repositories, Services und den Modul-Registrierungsmarker.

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

## Controller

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
> Alle Controller erben von einem Basis-ApiController, der eine standardisierte Result<T>-Antwortzuordnung bietet. Controller sollten schlank sein – sie validieren nur das Request-Modell und delegieren an NEXORA mediator.

---

## See Also

- [Architektur-Übersicht](../../technical-docs/02-architecture)
- [CQRS-Muster](../../technical-docs/02-architecture)
- [Datenfluss](../../technical-docs/02-architecture)

