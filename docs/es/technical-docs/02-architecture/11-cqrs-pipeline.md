# Pipeline CQRS

Comportamientos del pipeline del mediador NEXORA: LoggingBehavior, ValidationBehavior, FeatureCheckBehavior, WebhookDispatchBehavior, CachingBehavior, patrón Result y mapa completo de comandos/consultas.

Cada comando y consulta en NEXORA pasa por un pipeline configurable del mediador NEXORA con 5 comportamientos integrados: LoggingBehavior, ValidationBehavior, FeatureCheckBehavior, WebhookDispatchBehavior y CachingBehavior. El orden se administra desde appsettings o variables de entorno y se valida al iniciar.

## Visión General del Pipeline

El orden predeterminado es Logging -> Validation -> FeatureCheck -> WebhookDispatch -> Caching -> Handler. La validación y las verificaciones de funciones se ejecutan antes de leer caché, y la invalidación de caché se completa antes del envío de webhooks tras mutaciones exitosas.

**NEXORA Mediator Pipeline — Request Lifecycle**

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

## Separación de Comandos y Consultas

CQRS separa la aplicación en dos rutas distintas: Comandos (escrituras) que mutan el estado y Consultas (lecturas) optimizadas para el rendimiento.

| Comandos (Escritura) | Consultas (Lectura) |
| --- | --- |
| ✅ Modify state (Create, Update, Delete) | ➖ Read-only — never modify state |
| ✅ Return Result<T> with success value or error | ➖ Return Result<T> with data or error |
| ✅ Validated by FluentValidation | ➖ May use caching (CachingBehavior) |
| ✅ Trigger domain events | ➖ No side effects |
| ✅ Invalidate caches | ➖ May use IDataScopeService for tenant filtering |
| ✅ Logged with full request body | ➖ Optimized with AsNoTracking() |
| ✅ Example: CreateAdminCommand, DeleteUserCommand | ➖ Example: GetAdminsQuery, GetTenantByIdQuery |

## Patrón Result

Todos los manejadores devuelven Result<T> en lugar de lanzar excepciones para los fallos esperados. Esto elimina los bloques try-catch en los controladores.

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

## Comportamiento de Validación (ValidationBehavior)

ValidationBehavior se ejecuta justo después del logging. Reúne todos los validadores IValidator<TRequest>, devuelve errores Result estructurados para solicitudes inválidas e impide que lleguen al handler o a la caché.

<!-- Core.Application/Behaviors/ValidationBehavior.cs -->
<!-- highlight lines: 20, 21, 25, 26, 27, 28, 29, 32, 33, 34, 35, 38 -->
```csharp
/// <summary>
/// NEXORA mediator pipeline behavior that runs FluentValidation validators
/// BEFORE the request handler executes.
/// If validation fails, returns Result.Failure without hitting the handler.
/// </summary>
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : Core.Application.Messaging.IRequest<TResponse>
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

### Ejemplos de Validadores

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

## Comportamiento de Registro (LoggingBehavior)

Registra cada solicitud de NEXORA mediator con el ID del usuario, ID del inquilino, tipo de solicitud y tiempo de ejecución.

<!-- Core.Application/Behaviors/LoggingBehavior.cs -->
<!-- highlight lines: 28, 29, 30, 31, 32 -->
```csharp
/// <summary>
/// Pipeline behavior that logs every NEXORA mediator request with timing.
/// Logs: request type, user ID, tenant ID, execution time, and outcome.
/// Warns if execution exceeds 500ms threshold.
/// </summary>
public class LoggingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : Core.Application.Messaging.IRequest<TResponse>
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

## Comportamiento de Caché (CachingBehavior)

Intercepta las consultas que implementan la interfaz ICacheable. Verifica la caché antes de ejecutar el manejador.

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
    where TRequest : Core.Application.Messaging.IRequest<TResponse>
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

## Catálogo de Comandos y Consultas

La siguiente tabla enumera cada comando, consulta y validador registrado en el sistema.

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

## Registro del Pipeline

AddCoreApplication() registra los comportamientos del pipeline desde las opciones de Mediator. El escaneo de handlers, la validación de cobertura, la política de fallo de notificaciones y el orden del pipeline se controlan desde configuración.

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

    services.AddNexoraMediator(
        validateRequestCoverage: mediatorOptions.ValidateRequestHandlerCoverage,
        assemblyMarkerTypes: handlerAssemblyMarkerTypes);

    RegisterConfiguredPipelineBehaviors(services, mediatorOptions);

    foreach (var markerType in handlerAssemblyMarkerTypes)
        services.AddValidatorsFromAssemblyContaining(markerType);

    return services;
}
```

> [!TIP]
> La validación de seguridad predeterminada rechaza órdenes donde Caching se ejecuta antes que Validation o FeatureCheck. Desactiva Mediator__EnforceSecurityPipelineOrder solo si controlas completamente el riesgo.

---

## See Also

- [Patrón CQRS](../../technical-docs/02-architecture)
- [Eventos de Dominio (Domain Events)](../../technical-docs/02-architecture)
- [Arquitectura del Backend](../../technical-docs/02-architecture)

