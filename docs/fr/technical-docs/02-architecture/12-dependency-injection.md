# Injection de Dépendances (DI)

Flux d'enregistrement Program.cs, modèle DI des modules, découverte de services, règles de durée de vie et passerelle YARP.

NEXORA utilise le conteneur DI natif de .NET avec un modèle d'enregistrement structuré ordonné.

## Architecture d'Enregistrement DI

Program.cs suit un ordre en 4 phases : (1) Infrastructure, (2) CORS, (3) Modules, (4) Couche Application (NEXORA mediator).

**Dependency Injection Registration Flow**

```mermaid
graph TD
    program(["Program.cs"])
    %% program: Entry point — orchestrates all registrations
    core-infra(["AddCoreInfrastructure()"])
    %% core-infra: Core services: cache, blob, audit, etc.
    core-app(["AddCoreApplication()"])
    %% core-app: AstraFlow mediator, behaviors, validators
    identity(["AddIdentityModule()"])
    %% identity: Repositories, services, DbContext
    cors["AddCorsConfiguration()"]
    rate["AddRateLimitingConfiguration()"]
    bg{{"AddBackgroundJobsConfiguration()"}}
    signalr["AddSignalRConfiguration()"]
    program -->|"1st"| core-infra
    program --> cors
    program --> rate
    program -->|"Module"| identity
    program -->|"after modules"| core-app
    program --> bg
    program --> signalr
```

## Modèle d'Enregistrement de Module

Chaque module expose une méthode d'extension AddXxxModule() qui enregistre ses propres services en fonction de la variable MODULE_NAME.

<!-- Program.cs — Module Registration Pattern -->
<!-- highlight lines: 4, 5, 6, 17, 18, 19, 20 -->
```csharp
var builder = WebApplication.CreateBuilder(args);

// ─── Environment Detection ─────────────────────────────
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// ─── Core Infrastructure (always registered) ───────────
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddCorsConfiguration(builder.Configuration);
builder.Services.AddRateLimitingConfiguration();
builder.Services.AddCoreInfrastructure(builder.Configuration);

// ─── Module Registration (conditional) ──────────────────
var mediatorAssemblies = new List<Type>();

if (isMonolith || moduleName == "Identity")
{
    mediatorAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// Future modules follow same pattern:
// if (isMonolith || moduleName == "Inventory")
// {
//     mediatorAssemblies.Add(typeof(Inventory.Application.DependencyInjection));
//     builder.Services.AddInventoryModule(builder.Configuration);
// }

// ─── Application Layer (needs all module assemblies) ────
builder.Services.AddCoreApplication(mediatorAssemblies.ToArray());
```

> [!NOTE]
> En mode monolithe, TOUS les modules sont chargés ensemble. En mode microservice, chaque processus charge uniquement le sien.

## Module Controller Feature Provider

Filtre quels contrôleurs API sont chargés au démarrage selon le contexte du microservice.

<!-- ModuleControllerFeatureProvider.cs -->
<!-- highlight lines: 16, 17, 19, 20 -->
```csharp
/// <summary>
/// Custom controller feature provider that filters controllers
/// based on the MODULE_NAME environment variable.
/// In monolith mode: all controllers are loaded.
/// In microservice mode: only controllers with matching [BelongsToModule] are loaded.
/// </summary>
public class ModuleControllerFeatureProvider : ControllerFeatureProvider
{
    private readonly string? _moduleName;

    protected override bool IsController(TypeInfo typeInfo)
    {
        if (!base.IsController(typeInfo))
            return false;

        if (string.IsNullOrEmpty(_moduleName))
            return true; // Monolith: load all

        var attr = typeInfo.GetCustomAttribute<BelongsToModuleAttribute>();
        return attr?.ModuleName == _moduleName;
    }
}

/// <summary>
/// Attribute to tag controllers with their owning module.
/// </summary>
[AttributeUsage(AttributeTargets.Class)]
public class BelongsToModuleAttribute : Attribute
{
    public string ModuleName { get; }
    public BelongsToModuleAttribute(string moduleName)
        => ModuleName = moduleName;
}

// Usage on controllers:
// [BelongsToModule("Identity")]
// public class AdminsController : ControllerBase { }
```

## Découverte de Services (Service Discovery)

NEXORA utilise une découverte basée sur la configuration pour résoudre les noms de services en URL.

<!-- ConfigServiceDiscovery.cs -->
```csharp
/// <summary>
/// Discovers service URLs from appsettings.json configuration.
/// Used in microservice mode to route requests between services.
/// </summary>
public class ConfigServiceDiscovery : IServiceDiscovery
{
    private readonly ServiceDiscoveryOptions _options;

    public Task<string> GetServiceUrlAsync(string serviceName)
    {
        if (_options.Services.TryGetValue(serviceName, out var url))
            return Task.FromResult(url);

        throw new InvalidOperationException(
            $"Service '{serviceName}' not registered in ServiceDiscovery config");
    }
}

/// <summary>
/// Configuration for service discovery.
/// </summary>
public class ServiceDiscoveryOptions
{
    public const string SectionName = "ServiceDiscovery";
    public Dictionary<string, string> Services { get; set; } = new();
}
```

<!-- appsettings.json — Service Discovery -->
```json
{
  "ServiceDiscovery": {
    "Services": {
      "Identity": "https://identity-service:5001",
      "Inventory": "https://inventory-service:5002",
      "Gateway": "https://gateway:5000"
    }
  }
}
```

## Services d'Infrastructure de Base

Enregistrés par AddCoreInfrastructure() et mis à la disposition de tous les modules.

| Interface | Implementation | Lifetime | Purpose |
| --- | --- | --- | --- |
| ICacheService | MemoryCacheService | Singleton | In-memory caching (default) |
| ICacheService | RedisCacheService | Singleton | Distributed caching (production) |
| IBlobStorage | LocalBlobStorage | Singleton | Local file system storage |
| IBlobStorage | AzureBlobStorage | Singleton | Azure Blob Storage |
| IBlobStorage | AwsS3BlobStorage | Singleton | AWS S3 storage |
| IBlobStorage | MinIOBlobStorage | Singleton | MinIO self-hosted storage |
| IAuditService | AuditService | Scoped | Audit log creation and streaming |
| INotificationService | NotificationService | Scoped | Real-time notifications via SignalR |
| IEmailSender | SmtpEmailSender | Scoped | SMTP email sending |
| IEmailSender | DevEmailSender | Scoped | Development: logs emails to console |
| IEmailQueue | EmailQueue | Singleton | In-memory Channel<T> queue |
| IEmailQueue | HangfireEmailQueue | Singleton | Persistent Hangfire queue |
| IFileService | FileService | Scoped | General file management |
| IImageService | ImageService | Scoped | Image resize, validate, process |
| IDownloadService | DownloadService | Scoped | Resumable downloads with Range/ETag |
| IUploadService | UploadService | Scoped | File upload with validation |
| IExportService | CsvExportService | Scoped | CSV data export |
| IExportService | ExcelExportService | Scoped | Excel data export |
| IExportService | PdfExportService | Scoped | PDF data export |
| IWebhookService | WebhookService | Scoped | Webhook event delivery |
| IBackgroundJobService | HangfireBackgroundJobService | Scoped | Enqueue/schedule background jobs |
| IFeatureFlagService | FeatureFlagService | Scoped | Feature flag evaluation |
| IIdEncryptionService | IdEncryptionService | Singleton | External ID obfuscation |
| IDataScopeService | DataScopeService | Scoped | Tenant data scoping |
| ICurrentUser | CurrentUserService | Scoped | JWT claims extraction |

## Services du Module d'Identité

Le module Identité enregistre des dizaines de référentiels sous une durée de vie Scoped.

| Interface | Implementation | Purpose |
| --- | --- | --- |
| IAdminRepository | AdminRepository | Admin CRUD operations |
| IUserRepository | UserRepository | User CRUD operations |
| IRoleRepository | RoleRepository | Role management |
| IPermissionRepository | PermissionRepository | Permission queries |
| ITenantRepository | TenantRepository | Tenant CRUD + hierarchy |
| IMenuItemRepository | MenuItemRepository | Menu tree operations |
| IRefreshTokenRepository | RefreshTokenRepository | JWT refresh token storage |
| IOtpCodeRepository | OtpCodeRepository | One-time password codes |
| IRolePermissionRepository | RolePermissionRepository | Role-permission mappings |
| IRoleMenuItemRepository | RoleMenuItemRepository | Role-menu visibility |
| ITenantPermissionRepository | TenantPermissionRepository | Tenant permission overrides |
| ITenantMenuOverrideRepository | TenantMenuOverrideRepository | Tenant menu overrides |
| IRecycleBinRepository | RecycleBinRepository | Soft-deleted entity operations |
| IMessageTemplateRepository | MessageTemplateRepository | Email/notification templates |
| ISentEmailLogRepository | SentEmailLogRepository | Email delivery logs |
| IWebhookRepository | WebhookRepository | Webhook subscriptions |
| IJwtService | JwtService | JWT token generation & validation |
| IOtpService | OtpService | OTP code generation & verification |
| ITfaService | TfaService | Two-factor authentication |
| IExternalAuthService | ExternalAuthService | Google/Facebook/Apple/MS auth |
| IAdminSecurityService | AdminSecurityService | Admin protection & transfer |
| ITenantGuardianService | TenantGuardianService | Tenant hierarchy validation |
| ITenantQuotaService | TenantQuotaService | Tenant resource quotas |
| ITenantPasswordValidator | TenantPasswordValidator | Tenant-level password policies |

## Règles de Durée de Vie (Lifetimes)

| Durée de Vie Singleton | Durée de Vie Scoped (Par Requête HTTP) |
| --- | --- |
| ✅ One instance for entire application lifetime | ➖ One instance per HTTP request |
| ✅ Use for: cache, blob storage, encryption, queues | ➖ Use for: repositories, DbContext, current user |
| ✅ Must be thread-safe | ➖ Automatically disposed at end of request |
| ✅ Cannot inject Scoped services | ➖ Can inject other Scoped and Singleton services |
| ✅ Example: ICacheService, IBlobStorage, IIdEncryptionService | ➖ Example: IAdminRepository, ICurrentUser, IAuditService |

## Configuration de la Passerelle YARP

En mode Gateway, l'application agit comme un proxy inverse YARP routant vers les microservices.

<!-- GatewayConfiguration.cs — YARP Reverse Proxy -->
```csharp
/// <summary>
/// Configures YARP (Yet Another Reverse Proxy) for the API Gateway.
/// Routes requests to appropriate microservices based on path prefix.
/// Only active when MODULE_NAME=Gateway.
/// </summary>
public static class GatewayConfiguration
{
    public static IServiceCollection AddGatewayConfiguration(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddReverseProxy()
            .LoadFromConfig(configuration.GetSection("ReverseProxy"));

        return services;
    }

    public static WebApplication UseGatewayConfiguration(
        this WebApplication app)
    {
        app.MapReverseProxy();
        return app;
    }
}
```

<!-- appsettings.json — YARP Route Configuration -->
```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/v1/auth/{**catch-all}" }
      },
      "admin-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/v1/admins/{**catch-all}" }
      }
    },
    "Clusters": {
      "identity-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "https://identity-service:5001"
          }
        }
      }
    }
  }
}
```

## Meilleures Pratiques DI

1. Register interfaces in Domain/Application layers, implementations in Infrastructure
2. Use Scoped lifetime for anything that accesses DbContext or HttpContext
3. Use Singleton lifetime for stateless or thread-safe services only
4. Never inject Scoped services into Singleton services (captive dependency)
5. Use IServiceScopeFactory in Singleton services that need Scoped dependencies
6. Keep DependencyInjection.cs in each module as the single registration point
7. Use MODULE_NAME environment variable to control which modules are loaded
8. Register AstraFlow mediator assemblies from each active module for handler discovery
9. Use [BelongsToModule] on every controller for microservice compatibility
10. Test DI registration at startup to catch missing dependencies early

> [!TIP]
> Évitez les dépendances captives (quand un service Singleton injecte un service Scoped). Utilisez IServiceScopeFactory à la place.

---

## See Also

- [Architecture du Backend](../../technical-docs/02-architecture)
- [Pipeline CQRS](../../technical-docs/02-architecture)
- [Modèle de Domaine (Domain Model)](../../technical-docs/02-architecture)

