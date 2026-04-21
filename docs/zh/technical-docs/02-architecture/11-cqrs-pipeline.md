# CQRS 管道

MediatR 管道行为 — ValidationBehavior、LoggingBehavior、CachingBehavior、Result 模式以及完整的命令/查询映射。

NEXORA 中的每一个命令和查询都流经一个包含 3 个行为的 MediatR 管道：验证行为 (FluentValidation)、日志行为 (结构化日志记录与计时) 和缓存行为 (ICacheable 查询)。

## 管道概述

MediatR 管道按注册顺序执行行为：验证 → 日志 → 缓存 → 处理程序 (Handler)。每个行为都能短路管道（例如，验证失败直接返回错误）。

**MediatR Pipeline — Request Lifecycle**

```mermaid
graph LR
    controller["Controller"]
    %% controller: API endpoint entry
    mediator(["IMediator.Send()"])
    validation{{"ValidationBehavior"}}
    %% validation: FluentValidation rules
    logging(["LoggingBehavior"])
    %% logging: Structured request logging
    caching(["CachingBehavior"])
    %% caching: Cache hit/miss check
    handler(["Command/Query Handler"])
    %% handler: Business logic
    result(["Result<T>"])
    %% result: Success or error
    controller --> mediator
    mediator -->|"1st behavior"| validation
    validation -->|"if valid"| logging
    logging -->|"2nd behavior"| caching
    caching -->|"cache miss"| handler
    handler --> result
```

## 命令与查询分离

CQRS 将应用程序清晰地分为两条路径：命令 (写入) 改变状态并经过全面验证，查询 (读取) 针对性能进行优化 (无跟踪 AsNoTracking 及缓存)。

| 命令 (写入) | 查询 (读取) |
| --- | --- |
| ✅ Modify state (Create, Update, Delete) | ➖ Read-only — never modify state |
| ✅ Return Result<T> with success value or error | ➖ Return Result<T> with data or error |
| ✅ Validated by FluentValidation | ➖ May use caching (CachingBehavior) |
| ✅ Trigger domain events | ➖ No side effects |
| ✅ Invalidate caches | ➖ May use IDataScopeService for tenant filtering |
| ✅ Logged with full request body | ➖ Optimized with AsNoTracking() |
| ✅ Example: CreateAdminCommand, DeleteUserCommand | ➖ Example: GetAdminsQuery, GetTenantByIdQuery |

## Result 模式

所有处理程序都返回 Result<T>，而不是针对预期的故障抛出异常。这消除了控制器中的 try-catch 块，并支持模式匹配。

<!-- Core.Application/Common/Result.cs -->
```csharp
/// <summary>
/// Discriminated union for operation results.
/// Eliminates exceptions for expected failure cases.
/// </summary>
public class Result<T>
{
    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public T Value { get; }           // Only valid when IsSuccess
    public AppError Error { get; }     // Only valid when IsFailure

    // Factory methods
    public static Result<T> Success(T value) => new(value);
    public static Result<T> Failure(AppError error) => new(error);

    // Implicit conversions
    public static implicit operator Result<T>(T value) => Success(value);
    public static implicit operator Result<T>(AppError error) => Failure(error);
}

/// <summary>
/// Structured error with code, message, and optional details.
/// </summary>
public record AppError(
    string Code,           // e.g., "Admin.NotFound"
    string Message,        // e.g., "Admin with ID {id} was not found"
    object? Details = null  // Optional additional context
);
```

<!-- Controller — Pattern matching on Result -->
```csharp
[HttpGet("{id}")]
public async Task<IActionResult> GetAdmin(string id)
{
    var result = await _mediator.Send(new GetAdminByIdQuery(id));

    return result.IsSuccess
        ? Ok(result.Value)         // 200 with data
        : NotFound(new {            // 404 with error
            error = result.Error.Message
        });
}
```

## 验证行为 (ValidationBehavior)

作为管道的第一个行为，它收集为该请求注册的所有 IValidator，执行它们，如果失败则抛出带有结构化字段级错误的 ValidationException。

<!-- Core.Application/Behaviors/ValidationBehavior.cs -->
<!-- highlight lines: 20, 21, 25, 26, 27, 28, 29, 32, 33, 34, 35, 38 -->
```csharp
/// <summary>
/// MediatR pipeline behavior that runs FluentValidation validators
/// BEFORE the request handler executes.
/// If validation fails, returns Result.Failure without hitting the handler.
/// </summary>
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public ValidationBehavior(IEnumerable<IValidator<TRequest>> validators)
        => _validators = validators;

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        if (!_validators.Any())
            return await next(); // No validators registered

        var context = new ValidationContext<TRequest>(request);

        var failures = _validators
            .Select(v => v.Validate(context))
            .SelectMany(result => result.Errors)
            .Where(failure => failure != null)
            .ToList();

        if (failures.Any())
        {
            // Return validation error without executing handler
            var errors = failures.Select(f => new {
                Field = f.PropertyName,
                Message = f.ErrorMessage
            });
            throw new ValidationException(failures);
        }

        return await next(); // All valid — proceed to handler
    }
}
```

### 验证器示例

#### CreateAdminValidator

<!-- CreateAdminCommandValidator.cs -->
```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator(IAdminRepository repo)
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MustAsync(async (email, ct) =>
                !await repo.EmailExistsAsync(email, ct))
            .WithMessage("Email already in use");

        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("First name is required")
            .MaximumLength(100);

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Must contain uppercase")
            .Matches("[a-z]").WithMessage("Must contain lowercase")
            .Matches("[0-9]").WithMessage("Must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Must contain special char");
    }
}
```

#### AdminLoginValidator

<!-- AdminLoginCommandValidator.cs -->
```csharp
public class AdminLoginCommandValidator
    : AbstractValidator<AdminLoginCommand>
{
    public AdminLoginCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress();

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required");
    }
}
```

#### CreateTenantValidator

<!-- CreateTenantCommandValidator.cs -->
```csharp
public class CreateTenantCommandValidator
    : AbstractValidator<CreateTenantCommand>
{
    public CreateTenantCommandValidator(ITenantRepository repo)
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(200)
            .MustAsync(async (name, ct) =>
                !await repo.NameExistsAsync(name, ct))
            .WithMessage("Tenant name already exists");

        RuleFor(x => x.Slug)
            .NotEmpty()
            .Matches("^[a-z0-9-]+$")
            .WithMessage("Slug must be lowercase alphanumeric with dashes");
    }
}
```

## 日志行为 (LoggingBehavior)

记录每个 MediatR 请求的用户 ID、租户 ID、请求类型和执行时间。超过 500ms 的请求将作为警告记录，以进行性能监控。

<!-- Core.Application/Behaviors/LoggingBehavior.cs -->
<!-- highlight lines: 28, 29, 30, 31, 32 -->
```csharp
/// <summary>
/// Pipeline behavior that logs every MediatR request with timing.
/// Logs: request type, user ID, tenant ID, execution time, and outcome.
/// Warns if execution exceeds 500ms threshold.
/// </summary>
public class LoggingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        var userId = _currentUser.GetUserId();
        var tenantId = _currentUser.GetTenantId();

        _logger.LogInformation(
            "Handling {RequestName} | User: {UserId} | Tenant: {TenantId}",
            requestName, userId, tenantId);

        var stopwatch = Stopwatch.StartNew();
        var response = await next();
        stopwatch.Stop();

        var elapsed = stopwatch.ElapsedMilliseconds;

        if (elapsed > 500) // Slow request warning
        {
            _logger.LogWarning(
                "SLOW: {RequestName} took {ElapsedMs}ms | User: {UserId}",
                requestName, elapsed, userId);
        }
        else
        {
            _logger.LogInformation(
                "Completed {RequestName} in {ElapsedMs}ms",
                requestName, elapsed);
        }

        return response;
    }
}
```

## 缓存行为 (CachingBehavior)

拦截实现 ICacheable 接口的查询。在执行处理程序之前检查缓存是否存在现有结果，如果未命中则执行处理并存储结果。

<!-- Core.Application/Behaviors/CachingBehavior.cs -->
<!-- highlight lines: 18, 19, 22, 23, 33, 34, 35, 36 -->
```csharp
/// <summary>
/// Pipeline behavior that caches query results.
/// Queries opt-in by implementing ICacheable interface.
/// Supports both MemoryCache and Redis via ICacheService.
/// </summary>
public class CachingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    private readonly ICacheService _cache;

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        // Only cache requests that implement ICacheable
        if (request is not ICacheable cacheable)
            return await next();

        var cacheKey = cacheable.CacheKey;
        var cached = await _cache.GetAsync<TResponse>(cacheKey, ct);

        if (cached is not null)
        {
            _logger.LogDebug("Cache HIT: {CacheKey}", cacheKey);
            return cached;
        }

        _logger.LogDebug("Cache MISS: {CacheKey}", cacheKey);
        var response = await next();

        await _cache.SetAsync(
            cacheKey,
            response,
            cacheable.CacheDuration ?? TimeSpan.FromMinutes(5),
            ct);

        return response;
    }
}

/// <summary>
/// Implement this interface on queries to enable caching.
/// </summary>
public interface ICacheable
{
    string CacheKey { get; }
    TimeSpan? CacheDuration => null; // Default: 5 minutes
}
```

## 命令与查询目录

下表列出了系统中注册的每个命令、查询和验证器，按业务领域组织。

| Category | Commands | Queries | Validators |
| --- | --- | --- | --- |
| Admin Management | Create, Update, Delete, SetActive, BulkActivate, BulkDeactivate, BulkDelete, ChangePassword, ResetPassword | GetAdmins, GetAdminById, GetCurrentAdmin, GetAdminRoles, MySecurityLog, MySessions | CreateAdminValidator, AssignRoleValidator |
| Admin Auth | Login, RefreshToken, Logout, UpdateProfile, ChangePassword, UploadAvatar, RemoveAvatar | GetCurrentAdmin | AdminLoginValidator |
| User Management | Update, Delete, SetActive, Unlock, BulkActivate, BulkDeactivate, BulkDelete, BulkAll variants | GetUsers, GetUserById, GetCurrentUser | RegisterUserValidator, UserLoginValidator |
| User Auth | Login, Register, ExternalLogin, RefreshToken, Logout, VerifyEmail, VerifyPhone, SendVerification, RequestPasswordReset, ResetPassword | GetCurrentUser | — |
| 2FA (Admin & User) | Enable2FA, Confirm2FA, Disable2FA, RegenerateBackupCodes | — (part of auth flow) | — |
| Roles | Create, Update, Delete, AssignPermissions, Clone, SyncScopes | GetRoles, GetRoleById, GetRolePermissions, MyTenantRoles, MyTenantAvailablePermissions | CreateRoleValidator |
| Tenants | Create, Update, Delete, UpdateSettings, UpdateMySettings | GetTenants, GetById, Hierarchy, Children, MyChildren, Settings, Stats, Admins, Roles, Permissions | CreateTenantValidator |
| Permissions | — (seeded at startup) | GetAll, GetMyPermissions, GetById, GetCategories, AvailableForTenantCreation | — |
| Menus | Create, Update, Delete, Reorder, SetRoleVisibility, SetTenantOverride | GetAllMenuItems, GetMyMenu, GetMyOverrides | — |
| Impersonation | Impersonate, StopImpersonation, TransferAdmin, TransferProtection | — | — |
| Emails | SendManual, SendBulk, Cancel, Resend | EmailQueries (list, stats), SearchRecipients | SendManualEmailValidator |
| Webhooks | Subscribe, Update, Delete, Test | GetSubscriptions | — |
| Notifications | Send (via service), MarkAsRead, MarkAllAsRead, Delete | GetNotifications, GetUnreadCount, SearchTargets | — |
| Message Templates | Create, Update, Delete | GetAll, GetById, Preview, Render | CreateValidator, UpdateValidator |
| Dashboard | — (read-only) | Summary, LoginActivity, RecentChanges, EventDistribution, SecurityEvents, TopBlockedIPs | — |
| Dashboard Export | ExportOverview, ExportAnalytics, ExportSecurity | — | — |
| RecycleBin | Restore, Purge | GetDeletedItems | — |
| Audit | — (auto-captured) | Search, Export | — |

## 管道注册

管道行为在 AddCoreApplication() 中按其应执行的顺序进行注册。

<!-- Core.Application/DependencyInjection.cs -->
<!-- highlight lines: 11, 12, 13, 14, 15, 16, 20 -->
```csharp
public static IServiceCollection AddCoreApplication(
    this IServiceCollection services,
    IEnumerable<Assembly> moduleAssemblies)
{
    // 1. Register all MediatR handlers from module assemblies
    services.AddMediatR(cfg =>
    {
        cfg.RegisterServicesFromAssemblies(moduleAssemblies.ToArray());

        // 2. Register pipeline behaviors (order matters!)
        cfg.AddBehavior(typeof(IPipelineBehavior<,>),
            typeof(ValidationBehavior<,>));   // 1st: Validate input
        cfg.AddBehavior(typeof(IPipelineBehavior<,>),
            typeof(LoggingBehavior<,>));       // 2nd: Log request
        cfg.AddBehavior(typeof(IPipelineBehavior<,>),
            typeof(CachingBehavior<,>));       // 3rd: Check cache
    });

    // 3. Register all FluentValidation validators
    services.AddValidatorsFromAssemblies(moduleAssemblies);

    return services;
}
```

> [!TIP]
> 管道行为的注册顺序决定了执行顺序。验证必须是第一个，以便在日志或缓存之前拒绝无效请求。

---

## See Also

- [CQRS 模式](../../technical-docs/02-architecture)
- [领域事件 (Domain Events)](../../technical-docs/02-architecture)
- [后端架构](../../technical-docs/02-architecture)

