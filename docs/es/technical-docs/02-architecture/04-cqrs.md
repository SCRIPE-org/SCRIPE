# Patrón CQRS

Separación de Responsabilidad de Comandos y Consultas con pipeline de NEXORA mediator, comportamientos (behaviors), validación y caché.

NEXORA usa el patrón CQRS (Command Query Responsibility Segregation) para separar las operaciones de lectura y escritura. Los comandos mutan el estado y pasan por comportamientos de validación y auditoría. Las consultas leen el estado y pueden aprovechar la caché. NEXORA mediator actúa como el mediador entre los controladores y los manejadores.

## ¿Qué es CQRS?

CQRS separa tu aplicación en dos lados: Comandos (escrituras) y Consultas (lecturas). Cada lado puede optimizarse de forma independiente: los comandos se centran en la integridad y validación de los datos, mientras que las consultas se centran en el rendimiento y la caché.

| Lado de Comandos (Escritura) | Lado de Consultas (Lectura) |
| --- | --- |
| ➖ Commands CHANGE state (Create, Update, Delete) | ➖ Queries READ state (Get, List, Search) |
| ➖ Always return Result<T> or Result<Unit> | ➖ Return domain entities or DTOs |
| ➖ Go through validation + audit behaviors | ➖ Skip audit behavior (read-only) |
| ➖ Invalidate related caches on success | ➖ Can leverage caching |
| ➖ Named: CreateXxxCommand, UpdateXxxCommand | ➖ Named: GetXxxQuery, ListXxxQuery |

## Pipeline de NEXORA mediator

**NEXORA Mediator Pipeline (5 Behaviors)**

```mermaid
graph TD
    send(["ISender.Send(command)"])
    logging(["1. LoggingBehavior"])
    validation{{"2. ValidationBehavior"}}
    feature{{"3. FeatureCheckBehavior"}}
    webhook(["4. WebhookDispatchBehavior"])
    cache(["5. CachingBehavior"])
    handler(["CommandHandler.Handle()"])
    result(["Result<T>"])
    send --> logging
    logging --> validation
    validation -->|"Valid"| feature
    feature -->|"Allowed"| webhook
    webhook --> cache
    cache -->|"Cache miss / mutation"| handler
    handler --> result
```

### Comportamiento de Validación

<!-- ValidationBehavior.cs -->
<!-- highlight lines: 11, 22, 23 -->
```csharp
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : Core.Application.Messaging.IRequest<TResponse>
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

## Ejemplo de Comando

#### Command

```csharp
public record CreateAdminCommand(
    string Name,
    string Email,
    string Password,
    Guid? TenantId
) : ICommand<AdminResponse>;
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
    : ICommandHandler<CreateAdminCommand, AdminResponse>
{
    private readonly IAdminRepository _repo;
    private readonly IPasswordHasher _hasher;
    private readonly Core.Application.Mapping.IMapper _mapper;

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

## Ejemplo de Consulta

<!-- GetAdminByIdQuery + Handler -->
<!-- highlight lines: 15, 16, 17, 24 -->
```csharp
// Query
public record GetAdminByIdQuery(Guid Id) : IQuery<AdminDetailResponse>;

// Handler
public class GetAdminByIdQueryHandler
    : IQueryHandler<GetAdminByIdQuery, AdminDetailResponse>
{
    private readonly IAdminRepository _repo;
    private readonly Core.Application.Mapping.IMapper _mapper;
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
> Las consultas pueden usar caché del lado del servidor para evitar consultar la base de datos en cada solicitud. La clave de la caché debe incluir todos los parámetros de la consulta para garantizar su unicidad. La caché se invalida automáticamente cuando los comandos relacionados tienen éxito.

---

## See Also

- [Arquitectura del Backend](../../technical-docs/02-architecture)
- [Flujo de Datos](../../technical-docs/02-architecture)

