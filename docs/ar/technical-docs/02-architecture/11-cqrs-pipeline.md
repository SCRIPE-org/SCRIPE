# مسار CQRS

سلوكيات مسار وسيط SCRIPE: LoggingBehavior و ValidationBehavior و FeatureCheckBehavior و WebhookDispatchBehavior و CachingBehavior ونمط Result وخريطة الأوامر والاستعلامات.

يمر كل أمر واستعلام في SCRIPE عبر مسار وسيط قابل للضبط يضم خمسة سلوكيات مدمجة: LoggingBehavior و ValidationBehavior و FeatureCheckBehavior و WebhookDispatchBehavior و CachingBehavior. تتم إدارة الترتيب من appsettings أو متغيرات البيئة ويتم التحقق منه عند بدء التشغيل.

## نظرة عامة على المسار

الترتيب الافتراضي هو Logging -> Validation -> FeatureCheck -> WebhookDispatch -> Caching -> Handler. يعمل التحقق وبوابة الميزات قبل قراءة التخزين المؤقت، بينما يحدث إبطال التخزين المؤقت قبل إرسال الويبهوك بعد نجاح أوامر التعديل.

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

## فصل الأوامر عن الاستعلامات

يقسم CQRS التطبيق إلى مسارين مميزين: الأوامر (تغيير الحالة وتمر بتحقق كامل) والاستعلامات (للقراءة وتُحسن بالأداء مع التخزين المؤقت).

| الأوامر (الكتابة) | الاستعلامات (القراءة) |
| --- | --- |
| ✅ Modify state (Create, Update, Delete) |  Read-only — never modify state |
| ✅ Return Result<T> with success value or error |  Return Result<T> with data or error |
| ✅ Validated by FluentValidation |  May use caching (CachingBehavior) |
| ✅ Trigger domain events |  No side effects |
| ✅ Invalidate caches |  May use IDataScopeService for tenant filtering |
| ✅ Logged with full request body |  Optimized with AsNoTracking() |
| ✅ Example: CreateAdminCommand, DeleteUserCommand |  Example: GetAdminsQuery, GetTenantByIdQuery |

## نمط النتيجة (Result Pattern)

تُرجع جميع المعالجات Result<T> بدلاً من رمي الاستثناءات للفشل المتوقع.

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

## سلوك التحقق (ValidationBehavior)

يعمل ValidationBehavior مباشرة بعد التسجيل. يجمع كل مدققي IValidator<TRequest> validators، ويرجع أخطاء Result منظمة للطلبات غير الصالحة، ويمنعها من الوصول إلى المعالجات أو التخزين المؤقت.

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

### أمثلة على أدوات التحقق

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

## سلوك التسجيل (LoggingBehavior)

يسجل كل طلب SCRIPE mediator معرّف المستخدم، معرّف الوحدة، نوع الطلب، ووقت التنفيذ.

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

## سلوك التخزين المؤقت (CachingBehavior)

يعترض CachingBehavior الاستعلامات التي تطبّق واجهة ICacheable، ويقوم بإجراء عمليات بحث عن ذاكرة التخزين المؤقت بنطاق المستأجر. لمنع انهيال الذاكرة المؤقتة المتزامن (Cache Stampede) تحت الحمل الثقيل، فإنه يعتمد على أقفال SemaphoreSlim المحددة لكل مفتاح لتسلسل قراءات قاعدة البيانات عند الفقد. كما أنه يعالج إبطال التعديل عبر IInvalidatesCache، مما يؤدي إلى مسح مفاتيح محددة أو مساحات أسماء تستند إلى البادئات. علاوة على ذلك، فإنه يتضمن إخلاء المفاتيح للحد من النمو ويربط تكوينات الميزات بمصدر رمز إخلاء عالمي للإبطال الفوري والآمن من مؤشرات الترابط.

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

### تزامن المخزن المؤقت ومنع الانهيال (Cache Stampede)

لمنع تدهور الأداء تحت الحمل العالي، يطبق نظام التخزين المؤقت ميزة منع الانهيال (Cache Stampede). تضمن السيمافورات المخصصة لكل مفتاح أنه في حالة طلبات متزامنة متعددة لمفتاح مفقود أو منتهي الصلاحية، فإن مؤشر الترابط الأول فقط هو من ينفذ استعلام قاعدة البيانات/واجهة برمجة التطبيقات، بينما تنتظر الطلبات اللاحقة السيمافور وتحصل على القيمة المخزنة مؤخرًا. بالإضافة إلى ذلك، يتم منع النمو غير المحدود عن طريق تتبع مفاتيح التخزين المؤقت وحذف 50٪ منها عشوائيًا عند تجاوز 10000 مفتاح متتبع. كما ترتبط إدخالات ذاكرة التخزين المؤقت للميزات برمز إخلاء عالمي للمسح الفوري.

```mermaid
graph TD
    request(["طلب العميل
GetOrCreateAsync(key)"])
    miss{{"فقد في الذاكرة؟
التحقق من InMemory/Redis"}}
    lock(["الحصول على القفل
SemaphoreSlim(1,1)"])
    check{{"التحقق المزدوج من الذاكرة
التحقق داخل القفل"}}
    found(["إصابة الذاكرة المؤقتة
تم تعبئة القيمة بواسطة مؤشر ترابط آخر"])
    factory(["تنفيذ المصنع
تشغيل استعلام قاعدة البيانات / واجهة البرمجة"])
    write(["الكتابة في الذاكرة المؤقتة
إضافة PostEvictionCallback"])
    release["تحرير القفل
إرجاع القيمة المخزنة لجميع مؤشرات الترابط"]
    request -->|"يطلب المفتاح"| miss
    miss -->|"فقد في الذاكرة المؤقتة"| lock
    lock -->|"يحصل على القفل"| check
    check -->|"إصابة الذاكرة المؤقتة"| found
    check -->|"فقد في الذاكرة المؤقتة"| factory
    factory -->|"ينفذ الاستعلام"| write
    write -->|"يحدث الذاكرة المؤقتة"| release
    found -->|"يعيد القيمة"| release
```

## كتالوج الأوامر والاستعلامات

يدرج الجدول التالي كل أمر واستعلام ومُدقق مسجل في النظام.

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

## تسجيل المسار

يتم تسجيل سلوكيات المسار في AddCoreApplication() بترتيب التنفيذ.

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
> يرفض التحقق الآمن الافتراضي أي ترتيب يجعل Caching يعمل قبل Validation أو FeatureCheck. لا تعطل Mediator__EnforceSecurityPipelineOrder إلا إذا كنت تتحمل المخاطر بالكامل.

## أحداث النطاق وخط أنابيب نظام صندوق الصادر (Outbox)

لضمان الاتساق المعاملاتي ومنع مشكلة الكتابة المزدوجة، يستخدم SCRIPE نمط صندوق الصادر (Outbox). يتم رفع أحداث النطاق داخل جذور التجميع (Aggregate Roots)، واعتراضها بواسطة SaveChangesInterceptor الخاص بـ EF Core، وتسلسها إلى تنسيق JSON، وحفظها ككيانات OutboxMessage في نفس معاملة قاعدة البيانات. يتم تشغيل وظيفة خلفية (OutboxProcessorJob) كل دقيقة للاستعلام عن الرسائل غير المعالجة ونشرها محليًا (عبر وسيط AstraFlow) أو خارجيًا (عبر ناقل الأحداث). أخيرًا، يتم تشغيل وظيفة تنظيف يومية (OutboxCleanupJob) في الساعة 5:00 صباحًا لحذف الرسائل المعالجة التي يزيد عمرها عن 7 أيام.

```mermaid
graph TD
    operation(["رفع حدث النطاق
AggregateRoot.AddDomainEvent()"])
    intercept{{"اعتراض SaveChanges
OutboxInterceptor يمسح ChangeTracker"}}
    serialize(["تسلسل الحدث
تحويل إلى JSON وتغليفه في OutboxMessage"])
    commit(["معاملة قاعدة بيانات ذرية
حفظ تحديثات الكيانات + OutboxMessage"])
    poll{{"OutboxProcessorJob
الاستعلام عن غير المعالج كل دقيقة"}}
    dispatch(["نشر الحدث
الوسيط المحلي + ناقل الأحداث الخارجي"])
    complete(["تحديد كمعالج
تعيين ProcessedOnUtc = UtcNow"])
    cleanup["OutboxCleanupJob
تطهير السجلات المعالجة > 7 أيام"]
    operation -->|"يطلق المعترض"| intercept
    intercept -->|"يمسح الأحداث"| serialize
    serialize -->|"يسلسل"| commit
    commit -->|"يلتزم ذرياً"| poll
    poll -->|"يستعلم عن دفعة من 50"| dispatch
    dispatch -->|"يرسل الحدث"| complete
    complete -->|"يحفظ الحالة"| cleanup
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

## استراتيجية نشر الإشعارات وأمان التزامن

تتفاعل أحداث المجال المتزامنة مع سياقات DbContext الخاصة بـ EF Core. ونظراً لأن DbContext غير آمن للتعامل المتزامن عبر سلاسل العمليات المتعددة، فإن نشر الإشعارات المتوازي يتسبب في استثناءات تشغيلية قاتلة. يفرض AstraFlow 2.2.0 استراتيجية NotificationPublishStrategy.Sequential لضمان تنفيذ عمليات قاعدة البيانات بسلاسة وأمان تام.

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

| الاستراتيجية المتسلسلة (الافتراضية) | الاستراتيجية المتوازية / المتوازية المقيدة |
| --- | --- |
| ✅ Guarantees thread-safe access to scoped EF Core DbContext instances |  Unsafe with scoped DbContext without manual scope factory isolation |
| ✅ Eliminates InvalidOperationException from concurrent DB operations |  High risk of multi-threading race conditions on entity change tracking |
| ✅ Deterministic execution order preserving transactional integrity |  Non-deterministic execution ordering and unpredictable rollback behavior |
| ✅ NotificationFailurePolicy.Continue executes remaining handlers on error |  Only suitable for purely stateless or fire-and-forget background notifications |

## اختبارات الوحدة والتكامل عبر AstraFlow.Testing

يوفر AstraFlow.Testing بدائل اختبار مدمجة (FakeMediator و FakeSender و FakePublisher) تقضي تماماً على تعقيدات المحاكاة الوهمية وتمكن من التحقق السلوكي الصريح من الأوامر المرسلة وإشعارات المجال المنشورة.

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

- [نمط CQRS](../../technical-docs/02-architecture)
- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)
- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)

