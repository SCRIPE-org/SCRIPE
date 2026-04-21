# Паттерн CQRS

Разделение ответственности команд и запросов (CQRS) с пайплайном MediatR, поведениями, валидацией и кэшированием.

NEXORA использует паттерн CQRS для разделения операций чтения и записи. Команды (Commands) изменяют состояние и проходят через валидацию и аудит. Запросы (Queries) читают состояние и могут использовать кэширование. MediatR выступает в качестве посредника между контроллерами и обработчиками.

## Что такое CQRS?

CQRS разделяет ваше приложение на две части: Команды (запись) и Запросы (чтение). Каждая сторона может быть оптимизирована независимо: команды фокусируются на целостности данных и валидации, а запросы — на производительности и кэшировании.

| Сторона команд (Запись) | Сторона запросов (Чтение) |
| --- | --- |
| ➖ Commands CHANGE state (Create, Update, Delete) | ➖ Queries READ state (Get, List, Search) |
| ➖ Always return Result<T> or Result<Unit> | ➖ Return domain entities or DTOs |
| ➖ Go through validation + audit behaviors | ➖ Skip audit behavior (read-only) |
| ➖ Invalidate related caches on success | ➖ Can leverage caching |
| ➖ Named: CreateXxxCommand, UpdateXxxCommand | ➖ Named: GetXxxQuery, ListXxxQuery |

## Пайплайн MediatR

**MediatR Pipeline (3 Behaviors)**

```mermaid
graph TD
    send(["mediator.Send(command)"])
    validation{{"1. ValidationBehavior — FluentValidation"}}
    audit(["2. AuditBehavior — Log to AuditLog table"])
    perf["3. PerformanceBehavior — Log slow queries"]
    handler(["CommandHandler.Handle()"])
    result(["Result<T>"])
    send --> validation
    validation -->|"Valid ✓"| audit
    audit --> perf
    perf --> handler
    handler --> result
```

### Поведение валидации (Validation Behavior)

<!-- ValidationBehavior.cs -->
<!-- highlight lines: 11, 22, 23 -->
```csharp
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public async Task<TResponse> Handle(TRequest request,
        RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (!_validators.Any()) return await next();

        var context = new ValidationContext<TRequest>(request);
        var results = await Task.WhenAll(
            _validators.Select(v => v.ValidateAsync(context, ct)));

        var failures = results
            .SelectMany(r => r.Errors)
            .Where(f => f != null)
            .ToList();

        if (failures.Count != 0)
            throw new ValidationException(failures);

        return await next();
    }
}
```

## Пример команды

#### Command

```csharp
public record CreateAdminCommand(
    string Name,
    string Email,
    string Password,
    Guid? TenantId
) : IRequest<Result<AdminResponse>>;
```

#### Validator

```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required")
            .MaximumLength(100);

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .WithMessage("Valid email is required");

        RuleFor(x => x.Password)
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Must contain uppercase")
            .Matches("[0-9]").WithMessage("Must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Must contain special char");
    }
}
```

#### Handler

```csharp
public class CreateAdminCommandHandler
    : IRequestHandler<CreateAdminCommand, Result<AdminResponse>>
{
    private readonly IAdminRepository _repo;
    private readonly IPasswordHasher _hasher;
    private readonly IMapper _mapper;

    public async Task<Result<AdminResponse>> Handle(
        CreateAdminCommand request, CancellationToken ct)
    {
        // 1. Check for duplicates
        var existing = await _repo.GetByEmailAsync(request.Email);
        if (existing != null)
            return Result<AdminResponse>.Failure("Email already exists");

        // 2. Create domain entity
        var admin = Admin.Create(
            request.Name,
            request.Email,
            _hasher.Hash(request.Password),
            request.TenantId);

        // 3. Persist
        await _repo.AddAsync(admin, ct);

        // 4. Map & return
        return Result<AdminResponse>.Success(
            _mapper.Map<AdminResponse>(admin));
    }
}
```

## Пример запроса

<!-- GetAdminByIdQuery + Handler -->
<!-- highlight lines: 15, 16, 17, 24 -->
```csharp
// Query
public record GetAdminByIdQuery(Guid Id) : IRequest<Result<AdminDetailResponse>>;

// Handler
public class GetAdminByIdQueryHandler
    : IRequestHandler<GetAdminByIdQuery, Result<AdminDetailResponse>>
{
    private readonly IAdminRepository _repo;
    private readonly IMapper _mapper;
    private readonly ICacheService _cache;

    public async Task<Result<AdminDetailResponse>> Handle(
        GetAdminByIdQuery request, CancellationToken ct)
    {
        var cacheKey = $"admin:{request.Id}";
        var cached = await _cache.GetAsync<AdminDetailResponse>(cacheKey);
        if (cached != null) return Result.Success(cached);

        var admin = await _repo.GetByIdWithDetailsAsync(request.Id, ct);
        if (admin == null)
            return Result<AdminDetailResponse>.Failure("Admin not found");

        var response = _mapper.Map<AdminDetailResponse>(admin);
        await _cache.SetAsync(cacheKey, response, TimeSpan.FromMinutes(5));

        return Result<AdminDetailResponse>.Success(response);
    }
}
```

> [!TIP]
> Запросы могут использовать серверное кэширование, чтобы избежать обращений к базе данных при каждом запросе. Ключ кэша должен включать все параметры запроса для обеспечения уникальности. Кэш автоматически инвалидируется при успешном выполнении связанных команд.

---

## See Also

- [Архитектура бэкенда](../../technical-docs/02-architecture)
- [Поток данных (Data Flow)](../../technical-docs/02-architecture)

