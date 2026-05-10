# 依赖注入 (DI)

Program.cs 注册流程、模块 DI 模式、服务发现、核心与身份服务映射、生命周期规则和 YARP 网关。

NEXORA 使用 .NET 内置的依赖注入容器，并采用结构化的注册模式。Program.cs 协调所有注册：核心基础设施 -> 根据 MODULE_NAME 的模块 -> NEXORA mediator 应用层。

## DI 注册架构

Program.cs 遵循严格的 4 阶段注册顺序：(1) 核心基础设施 (缓存, 存储等) (2) CORS 和 限流 (3) 模块 (4) 应用层。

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

## 模块注册模式

每个模块暴露一个 AddXxxModule() 扩展方法来注册其所有服务。MODULE_NAME 环境变量控制加载哪些模块：空=单体，'Gateway'=网关模式。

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
> 在单体模式下，所有模块都加载到单个进程中。在微服务模式下，每个模块作为一个独立的进程运行并监听自己的端口。

## 模块控制器功能提供程序

根据部署模式过滤启动时加载的控制器，仅加载符合 [BelongsToModule] 标记的控制器。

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

## 服务发现 (Service Discovery)

在微服务模式下，NEXORA 使用基于配置的服务发现 (来自 appsettings.json) 将服务名称解析为 URL。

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

## 核心基础设施服务

由 AddCoreInfrastructure() 注册的服务，可供所有模块使用，提供跨切面功能（缓存、审计、Webhook等）。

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

## 身份模块 (Identity) 服务

身份模块注册了 24 个仓储接口和 10 个服务接口。仓储全部注册为 Scoped (作用域)，匹配 DbContext 的生命周期。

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

## 服务生命周期规则 (Lifetimes)

| 单例 (Singleton) 生命周期 | 作用域 (Scoped) 生命周期 |
| --- | --- |
| ✅ One instance for entire application lifetime | ➖ One instance per HTTP request |
| ✅ Use for: cache, blob storage, encryption, queues | ➖ Use for: repositories, DbContext, current user |
| ✅ Must be thread-safe | ➖ Automatically disposed at end of request |
| ✅ Cannot inject Scoped services | ➖ Can inject other Scoped and Singleton services |
| ✅ Example: ICacheService, IBlobStorage, IIdEncryptionService | ➖ Example: IAdminRepository, ICurrentUser, IAuditService |

## YARP 网关配置

当 MODULE_NAME=Gateway 时，应用程序充当 YARP 反向代理。它根据 URL 路径前缀匹配将请求路由到后端微服务。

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

## DI 最佳实践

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
> 当 Singleton 服务注入了 Scoped 服务时，就会发生“依赖捕获”(Captive Dependency)，导致内存泄漏和数据陈旧。需要时请使用 IServiceScopeFactory。

---

## See Also

- [后端架构](../../technical-docs/02-architecture)
- [CQRS 管道](../../technical-docs/02-architecture)
- [领域模型 (Domain Model)](../../technical-docs/02-architecture)

