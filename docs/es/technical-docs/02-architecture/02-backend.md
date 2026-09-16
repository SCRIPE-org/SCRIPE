# Arquitectura del Backend

Anatomía de Program.cs, pipeline de middlewares, mapa de inyección de dependencias (DI), patrón de registro de módulos y catálogo de controladores.

El backend de SCRIPE es un Monolito Modular en .NET 10 con 288 líneas en Program.cs que conectan 16 registros de servicios, 10 componentes de middleware y 18 controladores REST. Esta página desglosa cada capa de la arquitectura del backend.

## Anatomía de Program.cs

Program.cs es el punto de entrada de la aplicación y el centro de cableado. Detecta el modo de despliegue, registra servicios en un orden específico y construye el pipeline de middleware. El archivo sigue una clara estructura de 5 secciones.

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

## Pipeline de Middleware

El pipeline de middleware procesa cada solicitud HTTP en un orden específico. Cada middleware puede interrumpir el flujo (ej. el limitador de tasa devuelve 429, la autenticación devuelve 401). El orden importa: alterarlo puede romper la seguridad.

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

## Mapa de Servicios DI

La siguiente tabla muestra todas las interfaces de servicios principales, sus implementaciones, ciclos de vida (lifetimes) y dónde se registran. Entender este mapa es fundamental para depurar y extender el sistema.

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

## Patrón de Registro de Módulos

Cada nuevo módulo sigue el mismo patrón de registro de Inyección de Dependencias. El método de extensión AddXxxModule() registra el DbContext del módulo, repositorios, servicios y el marcador de registro del módulo.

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

## Controladores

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
> Todos los controladores heredan de un ApiController base que proporciona un mapeo de respuesta estandarizado Result<T>. Los controladores deben ser ligeros: solo validan el modelo de solicitud y delegan el trabajo a SCRIPE mediator.

---

## See Also

- [Visión General de la Arquitectura](../../technical-docs/02-architecture)
- [Patrón CQRS](../../technical-docs/02-architecture)
- [Flujo de Datos](../../technical-docs/02-architecture)

