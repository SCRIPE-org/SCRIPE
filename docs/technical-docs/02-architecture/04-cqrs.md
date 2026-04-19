---
title: "CQRS Pattern"
description: "Command/Query Responsibility Segregation with MediatR pipeline, behaviors, validation, and caching."
category: "architecture"
order: 4
last_updated: "2026-02-19"
---

# CQRS Pattern

Command/Query Responsibility Segregation with MediatR pipeline, behaviors, validation, and caching.

NEXORA uses the CQRS (Command Query Responsibility Segregation) pattern to separate read and write operations. Commands mutate state and go through validation + audit behaviors. Queries read state and can leverage caching. MediatR acts as the mediator between controllers and handlers.

## What is CQRS?

CQRS separates your application into two sides: Commands (writes) and Queries (reads). Each side can be optimized independently  commands focus on data integrity and validation, while queries focus on performance and caching.

| Features | Command Side (Write) | Query Side (Read) |
|---|---|---|
| Item 1 | Commands CHANGE state (Create, Update, Delete) | Queries READ state (Get, List, Search) |
| Item 2 | Always return Result<T> or Result<Unit> | Return domain entities or DTOs |
| Item 3 | Go through validation + audit behaviors | Skip audit behavior (read-only) |
| Item 4 | Invalidate related caches on success | Can leverage caching |
| Item 5 | Named: CreateXxxCommand, UpdateXxxCommand | Named: GetXxxQuery, ListXxxQuery |

## MediatR Pipeline

**Flow Description:**

- mediator.Send(command) ➔ 1. ValidationBehavior — FluentValidation
- 1. ValidationBehavior — FluentValidation ➔ 2. AuditBehavior — Log to AuditLog table
- 2. AuditBehavior — Log to AuditLog table ➔ 3. PerformanceBehavior — Log slow queries
- 3. PerformanceBehavior — Log slow queries ➔ CommandHandler.Handle()
- CommandHandler.Handle() ➔ Result<T>

```mermaid
graph TD
    send["mediator.Send(command)"]
    validation["1. ValidationBehavior — FluentValidation"]
    audit["2. AuditBehavior — Log to AuditLog table"]
    perf["3. PerformanceBehavior — Log slow queries"]
    handler["CommandHandler.Handle()"]
    result["Result<T>"]
    send --> validation
    validation --> audit
    audit --> perf
    perf --> handler
    handler --> result
```

### Validation Behavior

<!-- ValidationBehavior.cs -->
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

## Command Example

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

## Query Example

<!-- GetAdminByIdQuery + Handler -->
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
> Queries can use server-side caching to avoid hitting the database on every request. The cache key should include all query parameters to ensure uniqueness. Cache is automatically invalidated when related commands succeed.

