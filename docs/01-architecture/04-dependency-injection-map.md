# Dependency Injection Map

> **Source**: `Core.Infrastructure/DependencyInjection.cs` (11KB), `Core.Application/DependencyInjection.cs` (2KB), `Identity.Infrastructure/DependencyInjection.cs`
> **Depth**: Every `AddXxx()` call with its lifetime (Scoped/Singleton/Transient).

---

## DI Registration Lifecycle

All service registrations flow through three DI extension methods called from `Program.cs`:

```mermaid
graph LR
    P[Program.cs] --> CI[AddCoreInfrastructure<br/>11KB]
    P --> CA[AddCoreApplication<br/>2KB]
    P --> IM[AddIdentityModule<br/>~8KB]
    
    CI --> REPO[Repositories]
    CI --> SVC[Services]
    CI --> CACHE[Cache]
    CI --> LOCK[Locking]
    
    CA --> MEDIATR[MediatR]
    CA --> BEH[Behaviors]
    CA --> VALID[Validation]
    
    IM --> IDREPO[Identity Repos]
    IM --> IDCTX[IdentityDbContext]
    IM --> IDSVC[Identity Services]
```

---

## Core Infrastructure Services (`AddCoreInfrastructure`)

**File**: `Core.Infrastructure/DependencyInjection.cs` — 11KB

| Service | Interface | Lifetime | Purpose |
|---------|-----------|----------|---------|
| `CurrentUserService` | `ICurrentUser` | **Scoped** | Extracts user/tenant from JWT per-request |
| `AuditService` | `IAuditService` | **Scoped** | Creates audit log entries |
| `DataScopeService` | `IDataScopeService` | **Scoped** | Tenant data scoping |
| `MemoryCacheService` | `ICacheService` | **Singleton** | In-memory caching (ConcurrentDictionary) |
| `RedisCacheService` | `ICacheService` | **Singleton** | Redis caching (when configured) |
| `NotificationService` | `INotificationService` | **Scoped** | SignalR notification dispatch |
| `WebhookService` | `IWebhookService` | **Scoped** | Webhook event dispatch (19KB service) |
| `FileService` | `IFileService` | **Scoped** | File management (16KB service) |
| `ImageService` | `IImageService` | **Scoped** | Image processing |
| `UploadService` | `IUploadService` | **Scoped** | File upload handling |
| `DownloadService` | `IDownloadService` | **Scoped** | File download/export |
| `EmailSendingWorker` | `IEmailSender` | **Scoped** | Email dispatch |
| `EmailQueue` | `IEmailQueue` | **Singleton** | In-memory email queue |
| `HangfireEmailQueue` | `IEmailQueue` | **Singleton** | Hangfire-backed email queue |
| `TemplateRenderer` | `ITemplateRenderer` | **Scoped** | Scriban template engine |
| `IdEncryptionService` | `IIdEncryptionService` | **Singleton** | AES ID encryption |
| `FeatureFlagService` | `IFeatureFlagService` | **Singleton** | Feature toggle management |
| `HttpContextInfoService` | `IHttpContextInfoService` | **Scoped** | HTTP context metadata extraction |
| `DateTimeProvider` | `IDateTimeProvider` | **Singleton** | Testable time abstraction |
| `JsonStringLocalizer` | `IStringLocalizer` | **Singleton** | Localization with ConcurrentDictionary cache |

### Lifetime Decision Rationale

| Lifetime | When Used | Why |
|----------|-----------|-----|
| **Scoped** | User-dependent services (`ICurrentUser`, `IAuditService`) | Each request gets a fresh instance with its own user context |
| **Singleton** | Caches, encryption, time providers | Shared state, thread-safe, expensive to create |
| **Transient** | Rarely used | Most services need either request scope or shared state |

> **⚠️ CRITICAL**: `ICurrentUser` MUST be Scoped. Making it Singleton would cause user context to bleed between requests.

---

## Core Application Services (`AddCoreApplication`)

**File**: `Core.Application/DependencyInjection.cs` — 2KB

```csharp
public static IServiceCollection AddCoreApplication(
    this IServiceCollection services,
    params Type[] mediatRAssemblyMarkers)
{
    // MediatR registration with assembly scanning
    services.AddMediatR(cfg =>
    {
        cfg.RegisterServicesFromAssemblyContaining<CoreApplicationMarker>();
        foreach (var marker in mediatRAssemblyMarkers)
            cfg.RegisterServicesFromAssemblyContaining(marker);
    });

    // Pipeline behaviors (ORDER MATTERS)
    services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
    services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
    services.AddTransient(typeof(IPipelineBehavior<,>), typeof(CachingBehavior<,>));

    // FluentValidation (scans all registered assemblies)
    services.AddValidatorsFromAssemblyContaining<CoreApplicationMarker>();
}
```

### Behavior Pipeline Order

```
Request → ValidationBehavior → LoggingBehavior → CachingBehavior → Handler
```

1. **ValidationBehavior**: Validates the request using FluentValidation. Throws `ValidationException` if invalid.
2. **LoggingBehavior**: Logs request/response with timing information.
3. **CachingBehavior**: Checks cache before executing handler. Caches response if cacheable.

---

## Identity Module Services (`AddIdentityModule`)

| Service | Interface | Lifetime |
|---------|-----------|----------|
| `IdentityDbContext` | `DbContext` | **Scoped** |
| `AdminRepository` | `IAdminRepository` | **Scoped** |
| `RoleRepository` | `IRoleRepository` | **Scoped** |
| `TenantRepository` | `ITenantRepository` | **Scoped** |
| `UserRepository` | `IUserRepository` | **Scoped** |
| `PermissionRepository` | `IPermissionRepository` | **Scoped** |
| `RecycleBinRepository` | `IRecycleBinRepository` | **Scoped** |
| `RolePermissionRepository` | `IRolePermissionRepository` | **Scoped** |
| `TenantPermissionRepository` | `ITenantPermissionRepository` | **Scoped** |
| `AdminSecurityService` | `IAdminSecurityService` | **Scoped** |
| `AdminPermissionCache` | `IAdminPermissionCache` | **Scoped** |

---

## Interceptors & Special Registrations

| Registration | Type | Purpose |
|-------------|------|---------|
| `OutboxInterceptor` | EF Core Interceptor | Captures domain events into outbox |
| `AuditableEntityInterceptor` | EF Core Interceptor | Sets audit timestamps |
| `DynamicPermissionPolicyProvider` | `IAuthorizationPolicyProvider` | **Singleton** — dynamic permission policies |
| `NullAdminPermissionCache` | Fallback | Used when no identity module is loaded |
| `NullEmailSender` | Fallback | Used when email is not configured |

---

## Conditional Registrations

### Cache Provider Selection
```csharp
if (redisEnabled)
    services.AddSingleton<ICacheService, RedisCacheService>();
else
    services.AddSingleton<ICacheService, MemoryCacheService>();
```

### Email Queue Selection
```csharp
if (hangfireEnabled)
    services.AddSingleton<IEmailQueue, HangfireEmailQueue>();
else
    services.AddSingleton<IEmailQueue, EmailQueue>();
```

### Distributed Lock Selection
```csharp
if (lockOptions.Provider == "Redis")
    services.AddSingleton<IDistributedLock, RedisDistributedLock>();
else
    services.AddSingleton<IDistributedLock, InMemoryDistributedLock>();
```
