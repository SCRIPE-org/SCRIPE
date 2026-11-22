# Пайплайн CQRS

Поведения конвейера медиатора SCRIPE: LoggingBehavior, ValidationBehavior, FeatureCheckBehavior, WebhookDispatchBehavior, CachingBehavior, паттерн Result и полный каталог команд/запросов.

Каждая команда и запрос в SCRIPE проходит через настраиваемый конвейер медиатора SCRIPE с 5 встроенными behaviors: LoggingBehavior, ValidationBehavior, FeatureCheckBehavior, WebhookDispatchBehavior и CachingBehavior. Порядок задается через appsettings или переменные окружения и проверяется при запуске.

## Обзор пайплайна

Порядок по умолчанию: Logging -> Validation -> FeatureCheck -> WebhookDispatch -> Caching -> Handler. Валидация и проверки функций намеренно выполняются до чтения кэша, а инвалидация кэша завершается до отправки webhook после успешных мутаций.

**AstraFlow Pipeline — Request Lifecycle**

```mermaid
graph LR
    controller["Controller"]
    %% controller: API endpoint entry
    mediator(["ISender.Send()"])
    logging(["LoggingBehavior"])
    %% logging: Structured request logging
    validation{{"ValidationBehavior"}}
    %% validation: FluentValidation rules
    feature{{"FeatureCheckBehavior"}}
    %% feature: Edition feature gates
    webhook(["WebhookDispatchBehavior"])
    %% webhook: Post-handler webhook dispatch
    caching(["CachingBehavior"])
    %% caching: Cache hit/miss and post-handler invalidation
    handler(["Command/Query Handler"])
    %% handler: Business logic
    result(["Result<T>"])
    %% result: Success or error
    controller --> mediator
    mediator -->|"1st behavior"| logging
    logging -->|"2nd behavior"| validation
    validation -->|"if valid"| feature
    feature -->|"if enabled"| webhook
    webhook -->|"pre-handler pass"| caching
    caching -->|"cache miss / mutation"| handler
    handler --> result
```

## Разделение команд и запросов

Команды (запись) изменяют состояние и проходят полную проверку; Запросы (чтение) оптимизированы для производительности.

| Команды (Запись) | Запросы (Чтение) |
| --- | --- |
| ✅ Modify state (Create, Update, Delete) |  Read-only — never modify state |
| ✅ Return Result<T> with success value or error |  Return Result<T> with data or error |
| ✅ Validated by FluentValidation |  May use caching (CachingBehavior) |
| ✅ Trigger domain events |  No side effects |
| ✅ Invalidate caches |  May use IDataScopeService for tenant filtering |
| ✅ Logged with full request body |  Optimized with AsNoTracking() |
| ✅ Example: CreateAdminCommand, DeleteUserCommand |  Example: GetAdminsQuery, GetTenantByIdQuery |

## Паттерн Result

Все обработчики возвращают Result<T> вместо выброса исключений для ожидаемых ошибок. Это устраняет блоки try-catch в контроллерах.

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
    var result = await _sender.Send(new GetAdminByIdQuery(id));

    return result.IsSuccess
        ? Ok(result.Value)         // 200 with data
        : NotFound(new {            // 404 with error
            error = result.Error.Message
        });
}
```

## ValidationBehavior

ValidationBehavior выполняется сразу после логирования. Он собирает все валидаторы IValidator<TRequest>, возвращает структурированные ошибки Result для невалидных запросов и не допускает их до обработчиков или кэша.

<!-- Core.Application/Behaviors/ValidationBehavior.cs -->
<!-- highlight lines: 20, 21, 25, 26, 27, 28, 29, 32, 33, 34, 35, 38 -->
```csharp
/// <summary>
/// AstraFlow pipeline behavior that runs FluentValidation validators
/// BEFORE the request handler executes.
/// If validation fails, returns Result.Failure without hitting the handler.
/// </summary>
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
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

### Примеры валидаторов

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

## LoggingBehavior

Логирует каждый запрос SCRIPE mediator с ID пользователя, ID тенанта и временем выполнения.

<!-- Core.Application/Behaviors/LoggingBehavior.cs -->
<!-- highlight lines: 28, 29, 30, 31, 32 -->
```csharp
/// <summary>
/// Pipeline behavior that logs every AstraFlow request with timing.
/// Logs: request type, user ID, tenant ID, execution time, and outcome.
/// Warns if execution exceeds 500ms threshold.
/// </summary>
public class LoggingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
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

## CachingBehavior

Поведение CachingBehavior перехватывает запросы, реализующие интерфейс ICacheable, выполняя поиск в кэше с ограничением по тенанту. Для предотвращения одновременной лавины кэша (Cache Stampede) при высокой нагрузке оно использует блокировки SemaphoreSlim для конкретных ключей для сериализации чтения из базы данных при промахе. Оно также обрабатывает инвалидацию кэша мутаций через IInvalidatesCache, удаляя точные ключи или префиксные пространства имен. Кроме того, оно включает вытеснение ключей для ограничения роста и связывает конфигурации функций с глобальным источником токенов вытеснения для мгновенной очистки кэша в потокобезопасном режиме.

<!-- Core.Application/Behaviors/CachingBehavior.cs -->
```csharp
/// <summary>
/// Pipeline behavior that handles query caching (ICacheable) and mutation invalidation (IInvalidatesCache).
/// Integrates with the cache stampede prevention, eviction controls, and tenant feature token caching.
/// </summary>
public class CachingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly ICacheService _cache;
    private readonly ICurrentUser _currentUser;
    private readonly ILogger<CachingBehavior<TRequest, TResponse>> _logger;

    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        // 1. Invalidation Check (IInvalidatesCache) for Mutations
        if (request is IInvalidatesCache invalidator)
        {
            var response = await next();
            
            // Evict exact keys and prefix-based namespaces (e.g., Module regions)
            foreach (var key in invalidator.CacheKeysToInvalidate)
                await _cache.RemoveAsync(key, ct);
                
            foreach (var prefix in invalidator.CachePrefixesToInvalidate)
                await _cache.RemoveByPrefixAsync(prefix, ct);
                
            return response;
        }

        // 2. Cache Read Check (ICacheable) for Queries
        if (request is not ICacheable cacheable)
            return await next();

        // Build scoped cache key to prevent cross-tenant/cross-user data leaks
        var scopedKey = BuildScopedCacheKey(cacheable.CacheKey);
        
        // Retrieve or generate with stampede prevention locks and double-checked locking
        return await _cache.GetOrCreateAsync(
            scopedKey,
            async () => await next(),
            cacheable.Expiration ?? TimeSpan.FromMinutes(30),
            ct);
    }

    private string BuildScopedCacheKey(string baseKey)
    {
        var tenantId = _currentUser.EffectiveTenantId ?? "platform";
        var userId = _currentUser.Id ?? "anonymous";
        var role = _currentUser.ActorRole ?? "user";
        var hierarchy = _currentUser.IsHierarchyScope ? "hierarchy" : "own";
        
        return $"{baseKey}::scope:t={tenantId};u={userId};a={role};h={hierarchy}";
    }
}

/// <summary>
/// Implement this interface on queries to enable caching.
/// </summary>
public interface ICacheable
{
    string CacheKey { get; }
    TimeSpan? Expiration { get; }
}

/// <summary>
/// Implement this interface on commands to invalidate caching regions.
/// </summary>
public interface IInvalidatesCache
{
    string[] CacheKeysToInvalidate { get; }
    string[] CachePrefixesToInvalidate { get; }
}

// MemoryCacheService implementation details for Stampede Prevention and Key Eviction
public class MemoryCacheService : ICacheService
{
    private readonly IMemoryCache _memoryCache;
    private readonly ConcurrentDictionary<string, SemaphoreSlim> _locks = new();
    private readonly ConcurrentDictionary<string, byte> _keys = new();
    private const int MaxTrackedKeys = 10000;

    public async Task<T> GetOrCreateAsync<T>(string key, Func<Task<T>> factory, TimeSpan expiration, CancellationToken ct)
    {
        // Check cache first (fast path)
        if (_memoryCache.TryGetValue(key, out T? value))
            return value!;

        // Acquire key-specific lock to prevent Cache Stampede
        var semaphore = _locks.GetOrAdd(key, _ => new SemaphoreSlim(1, 1));
        await semaphore.WaitAsync(ct);
        try
        {
            // Double-checked lock: re-query cache
            if (_memoryCache.TryGetValue(key, out value))
                return value!;

            // Execute factory (DB/API call)
            value = await factory();
            
            // Unbounded Growth Prevention: evict oldest keys if over limit
            if (_keys.Count >= MaxTrackedKeys)
                EvictOldestKeys();

            // Set in cache with PostEvictionCallback to clean up semaphores
            var cacheEntryOptions = new MemoryCacheEntryOptions()
                .SetAbsoluteExpiration(expiration)
                .RegisterPostEvictionCallback((k, v, reason, state) =>
                {
                    _keys.TryRemove((string)k, out _);
                    if (_locks.TryRemove((string)k, out var sem))
                        sem.Dispose();
                });

            _memoryCache.Set(key, value, cacheEntryOptions);
            _keys.TryAdd(key, 0);

            return value;
        }
        finally
        {
            semaphore.Release();
        }
    }
}

// Entitlements Module Feature Cache Global Eviction
public class FeatureCache : IFeatureCache
{
    private readonly IMemoryCache _memoryCache;
    private CancellationTokenSource _globalEvictionSource = new();

    public void InvalidateAll()
    {
        // Cancel the global token source to immediately invalidate all cached feature sets
        var oldSource = Interlocked.Exchange(ref _globalEvictionSource, new CancellationTokenSource());
        oldSource.Cancel();
        oldSource.Dispose();
    }

    public void CacheTenantFeatures(Guid tenantId, Dictionary<string, string> features)
    {
        var cacheKey = $"tenant:{tenantId}:features";
        var options = new MemoryCacheEntryOptions()
            .SetSlidingExpiration(TimeSpan.FromMinutes(10))
            .SetAbsoluteExpiration(TimeSpan.FromMinutes(30))
            // Bind to the global eviction token
            .AddExpirationToken(new CancellationChangeToken(_globalEvictionSource.Token));

        _memoryCache.Set(cacheKey, features, options);
    }
}
```

### Параллелизм кэша и предотвращение Cache Stampede

Для предотвращения снижения производительности при высокой нагрузке система кэширования реализует предотвращение лавины кэша (Cache Stampede). Семафоры для конкретных ключей гарантируют, что если несколько параллельных запросов запрашивают отсутствующий или истекший ключ, только первый поток выполняет запрос к базе данных/API, в то время как последующие запросы ожидают семафора и получают кэшированное значение. Кроме того, неограниченный рост предотвращается путем отслеживания ключей кэша и случайного удаления 50% из них при превышении 10 000 отслеживаемых ключей. Записи кэша функций также привязаны к глобальному токену удаления для мгновенной очистки.

```mermaid
graph TD
    request(["Запрос клиента
GetOrCreateAsync(key)"])
    miss{{"Промах кэша?
Проверка InMemory/Redis"}}
    lock(["Получение блокировки
SemaphoreSlim(1,1)"])
    check{{"Двойная проверка
Валидация внутри блокировки"}}
    found(["Попадание в кэш
Значение заполнено другим потоком"])
    factory(["Выполнение фабрики
Запрос к БД / API"])
    write(["Запись в кэш
Добавление PostEvictionCallback"])
    release["Освобождение блокировки
Возврат значения всем потокам"]
    request -->|"запрашивает ключ"| miss
    miss -->|"промах кэша"| lock
    lock -->|"получает блокировку"| check
    check -->|"попадание в кэш"| found
    check -->|"промах кэша"| factory
    factory -->|"выполняет запрос"| write
    write -->|"обновляет кэш"| release
    found -->|"возвращает значение"| release
```

## Каталог команд и запросов

Полный список всех команд, запросов и валидаторов, зарегистрированных в системе.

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

## Регистрация пайплайна

AddCoreApplication() регистрирует поведения конвейера из настроек Mediator. Сканирование handlers, проверка покрытия запросов, политика ошибок notifications и порядок конвейера управляются конфигурацией.

<!-- Core.Application/DependencyInjection.cs -->
<!-- highlight lines: 4, 5, 8, 9, 12, 15, 16 -->
```csharp
public static IServiceCollection AddCoreApplication(
    this IServiceCollection services,
    IConfiguration? configuration = null,
    params Type[] handlerAssemblyMarkerTypes)
{
    var mediatorOptions = configuration?
        .GetSection(MediatorOptions.SectionName)
        .Get<MediatorOptions>() ?? new MediatorOptions();

    services.AddScripeMediator(
        validateRequestCoverage: mediatorOptions.ValidateRequestHandlerCoverage,
        assemblyMarkerTypes: handlerAssemblyMarkerTypes);

    RegisterConfiguredPipelineBehaviors(services, mediatorOptions);

    foreach (var markerType in handlerAssemblyMarkerTypes)
        services.AddValidatorsFromAssemblyContaining(markerType);

    return services;
}
```

> [!TIP]
> Проверка безопасности по умолчанию запрещает порядок, при котором Caching выполняется раньше Validation или FeatureCheck. Отключайте Mediator__EnforceSecurityPipelineOrder только если полностью контролируете риск.

## События домена и конвейер системы Outbox

Для гарантии транзакционной согласованности и предотвращения проблемы двойной записи SCRIPE использует паттерн Outbox. События домена создаются внутри Aggregate Roots, перехватываются EF Core SaveChangesInterceptor, сериализуются в JSON и сохраняются как сущности OutboxMessage в той же транзакции базы данных. Фоновая задача (OutboxProcessorJob) запускается каждую минуту для опроса необработанных сообщений и их публикации локально (через посредник AstraFlow) или внешне (через EventBus). Наконец, ежедневная задача OutboxCleanupJob запускается в 5:00 утра для удаления обработанных сообщений старше 7 дней.

```mermaid
graph TD
    operation(["Создание события
AggregateRoot.AddDomainEvent()"])
    intercept{{"Перехват SaveChanges
OutboxInterceptor сканирует ChangeTracker"}}
    serialize(["Сериализация события
Преобразование в JSON и упаковка в OutboxMessage"])
    commit(["Атомарная транзакция
Сохранение сущностей + OutboxMessage"])
    poll{{"OutboxProcessorJob
Опрос необработанных каждую минуту"}}
    dispatch(["Публикация события
Локальный Mediator + Внешний EventBus"])
    complete(["Отметка об обработке
Установка ProcessedOnUtc = UtcNow"])
    cleanup["OutboxCleanupJob
Удаление обработанных записей > 7 дней"]
    operation -->|"запускает перехватчик"| intercept
    intercept -->|"сканирует события"| serialize
    serialize -->|"сериализует"| commit
    commit -->|"фиксирует атомарно"| poll
    poll -->|"опрашивает пачку из 50"| dispatch
    dispatch -->|"отправляет событие"| complete
    complete -->|"сохраняет статус"| cleanup
```

<!-- Outbox Pipeline Implementation Details -->
```csharp
// OutboxInterceptor intercepts SavingChangesAsync
public class OutboxInterceptor : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken ct = default)
    {
        var context = eventData.Context!;
        
        // 1. Capture events from aggregate roots implementing IHasDomainEvents
        var entities = context.ChangeTracker.Entries<IHasDomainEvents>()
            .Where(e => e.Entity.DomainEvents.Any())
            .ToList();
            
        var domainEvents = entities.SelectMany(e => e.Entity.DomainEvents).ToList();
        
        // 2. Clear events from entities to avoid double processing
        entities.ForEach(e => e.Entity.ClearDomainEvents());
        
        // 3. Serialize events to OutboxMessage entities
        var outboxMessages = domainEvents.Select(evt => new OutboxMessage
        {
            Id = Guid.NewGuid(),
            Type = evt.GetType().AssemblyQualifiedName!,
            Content = JsonSerializer.Serialize(evt, evt.GetType()),
            OccurredOnUtc = DateTime.UtcNow
        }).ToList();
        
        // 4. Save messages in the same database transaction
        await context.Set<OutboxMessage>().AddRangeAsync(outboxMessages, ct);
        
        return await base.SavingChangesAsync(eventData, result, ct);
    }
}

// OutboxProcessorJob polls and processes messages every minute
public class OutboxProcessorJob : IAutoRegisteredJob
{
    public string JobId => "core-outbox-processor";
    public string CronExpression => "* * * * *"; // Every minute

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        foreach (var dbContext in _registry.GetContexts())
        {
            var messages = await dbContext.OutboxMessages
                .Where(m => m.ProcessedOnUtc == null && m.RetryCount < 5)
                .OrderBy(m => m.OccurredOnUtc)
                .Take(50)
                .ToListAsync(ct);
                
            foreach (var message in messages)
            {
                try
                {
                    var type = Type.GetType(message.Type)!;
                    var domainEvent = JsonSerializer.Deserialize(message.Content, type);
                    
                    // Dispatch locally via Mediator and externally via EventBus
                    await _publisher.PublishAsync(domainEvent, ct);
                    
                    message.ProcessedOnUtc = DateTime.UtcNow;
                }
                catch (Exception ex)
                {
                    message.Error = ex.Message;
                    message.RetryCount++;
                }
            }
            await dbContext.SaveChangesAsync(ct);
        }
    }
}

// OutboxCleanupJob runs daily to purge old processed messages
public class OutboxCleanupJob : RecurringJobBase
{
    public override string JobId => "core-outbox-cleanup";
    public override string CronExpression => "0 5 * * *"; // Daily at 5 AM UTC

    protected override async Task ExecuteJobAsync(CancellationToken ct)
    {
        var cutoff = DateTime.UtcNow.AddDays(-7);
        foreach (var dbContext in _registry.GetContexts())
        {
            // Retrieve IDs to delete and use EF Core Attach/RemoveRange to avoid full load
            var oldMessageIds = await dbContext.OutboxMessages
                .Where(m => m.ProcessedOnUtc != null && m.ProcessedOnUtc < cutoff)
                .Select(m => m.Id)
                .Take(1000)
                .ToListAsync(ct);
                
            var stubs = oldMessageIds.Select(id => new OutboxMessage { Id = id });
            dbContext.OutboxMessages.RemoveRange(stubs);
            await dbContext.SaveChangesAsync(ct);
        }
    }
}
```

## Стратегия Публикации Уведомлений и Безопасность Параллелизма

Внутрипроцессные события домена взаимодействуют с контекстами EF Core DbContext со временем жизни scoped. Поскольку DbContext не является потокобезопасным, параллельная публикация приводит к фатальным ошибкам. AstraFlow 2.2.0 принудительно использует NotificationPublishStrategy.Sequential для гарантии потокобезопасной работы с БД.

<!-- Core.Application/DependencyInjection.cs — Sequential Notification Dispatch -->
```csharp
// Core.Application/DependencyInjection.cs
services.Configure<NotificationPublishOptions>(opts =>
{
    // Sequential execution ensures scoped EF Core DbContext is accessed single-threaded
    opts.PublishStrategy = NotificationPublishStrategy.Sequential;
    // Continue policy guarantees all handlers execute even if one fails
    opts.FailurePolicy = NotificationFailurePolicy.Continue;
});
```

| Последовательная Стратегия (По Умолчанию) | Параллельная / BoundedParallel Стратегия |
| --- | --- |
| ✅ Guarantees thread-safe access to scoped EF Core DbContext instances |  Unsafe with scoped DbContext without manual scope factory isolation |
| ✅ Eliminates InvalidOperationException from concurrent DB operations |  High risk of multi-threading race conditions on entity change tracking |
| ✅ Deterministic execution order preserving transactional integrity |  Non-deterministic execution ordering and unpredictable rollback behavior |
| ✅ NotificationFailurePolicy.Continue executes remaining handlers on error |  Only suitable for purely stateless or fire-and-forget background notifications |

## Модульное и Интеграционное Тестирование с AstraFlow.Testing

AstraFlow.Testing предоставляет нативные тестовые дублеры (FakeMediator, FakeSender, FakePublisher), устраняющие необходимость в громоздких моках и обеспечивающие удобные утверждения для команд и уведомлений.

| Test Double | Purpose | Verification API |
| --- | --- | --- |
| FakeSender | In-memory replacement for ISender | .RespondWith<TReq, TRes>(), .AssertSingleRequest<TReq>(), .Requests |
| FakePublisher | In-memory replacement for IPublisher | .ShouldHavePublished<T>(), .SinglePublished<T>(), .Notifications |
| FakeMediator | Combined test double implementing ISender + IPublisher | Full mediator simulation with zero mock setup overhead |
| HandlerTestHarness | Isolated handler execution harness | Executes handler through real pipeline behaviors in tests |

<!-- CourtHandlerTests.cs — AstraFlow.Testing Doubles -->
```csharp
[Fact]
public async Task CreateCourt_DispatchesDomainEvent_AndReturnsSuccess()
{
    var fakeSender = new FakeSender();
    var fakePublisher = new FakePublisher();
    fakeSender.RespondWith<CheckQuotaCommand, Result<bool>>(Result.Success(true));

    var handler = new CreateCourtCommandHandler(fakeSender, fakePublisher, _courtRepository);
    var result = await handler.Handle(new CreateCourtCommand("Center Court", 75m), CancellationToken.None);

    result.IsSuccess.Should().BeTrue();
    fakeSender.AssertSingleRequest<CheckQuotaCommand>();
    fakePublisher.Notifications.ShouldHavePublished<CourtCreatedEvent>();
}
```

---

## See Also

- [Паттерн CQRS](../../technical-docs/02-architecture)
- [События домена (Domain Events)](../../technical-docs/02-architecture)
- [Архитектура бэкенда](../../technical-docs/02-architecture)

