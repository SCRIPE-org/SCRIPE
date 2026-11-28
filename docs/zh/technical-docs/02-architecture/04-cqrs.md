# CQRS 模式

通过 SCRIPE mediator 管道、行为 (Behaviors)、验证和缓存实现命令查询职责分离。

SCRIPE 使用 CQRS (命令查询职责分离) 模式将读写操作分开。命令 (Commands) 改变状态并经过验证和审计行为。查询 (Queries) 读取状态并可以利用缓存。SCRIPE mediator 充当控制器和处理程序之间的中介。

## 什么是 CQRS？

CQRS 将您的应用程序分为两端：命令（写入）和查询（读取）。每一端都可以独立优化 —— 命令侧重于数据完整性和验证，而查询侧重于性能和缓存。

| 命令端 (写入) | 查询端 (读取) |
| --- | --- |
|  Commands CHANGE state (Create, Update, Delete) |  Queries READ state (Get, List, Search) |
|  Always return Result<T> or Result<Unit> |  Return domain entities or DTOs |
|  Go through validation + audit behaviors |  Skip audit behavior (read-only) |
|  Invalidate related caches on success |  Can leverage caching |
|  Named: CreateXxxCommand, UpdateXxxCommand |  Named: GetXxxQuery, ListXxxQuery |

## SCRIPE mediator 管道

**AstraFlow Pipeline (6 Core Behaviors)**

```mermaid
graph TD
    send(["ISender.Send(command)"])
    logging(["1. LoggingBehavior"])
    validation{{"2. ValidationBehavior"}}
    feature{{"3. FeatureCheckBehavior"}}
    security{{"4. FieldRestrictionEnforcementBehavior"}}
    webhook(["5. WebhookDispatchBehavior"])
    cache(["6. CachingBehavior (Idempotency)"])
    handler(["CommandHandler.Handle()"])
    result(["Result<T>"])
    send --> logging
    logging --> validation
    validation -->|"Valid"| feature
    feature -->|"Active"| security
    security -->|"Authorized"| webhook
    webhook --> cache
    cache -->|"Cache miss / mutation"| handler
    handler --> result
```

### 验证行为 (Validation Behavior)

<!-- ValidationBehavior.cs -->
<!-- highlight lines: 11, 22, 23 -->
```csharp
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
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

## 命令示例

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
    private readonly AstraFlow.Mapper.IMapper _mapper;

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

## 查询示例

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
    private readonly AstraFlow.Mapper.IMapper _mapper;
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

## Roslyn 编译时映射引擎

AstraFlow 2.2.0 引入了基于 Roslyn 的增量源生成器 ([AstraGenerateMapping])，通过静态编译的标量赋值替代运行时反射。BenchmarkDotNet 测试确认执行速度提升 11 倍（11.98 ns 对比 133.82 ns），内存分配降低 88%（32 B 对比 264 B）。

| Mapping Strategy | Execution Time | Heap Allocation | Gen 0 Collections | Native AOT Safe |
| --- | --- | --- | --- | --- |
| Manual Hand-Written | 10.84 ns | 32 B | 0.0051 | Yes |
| AstraFlow Generated ([AstraGenerateMapping]) | 11.98 ns | 32 B | 0.0051 | Yes (Verified) |
| AstraFlow Convention (Runtime Reflection) | 133.82 ns | 264 B | 0.0417 | No (Reflection Warning) |
| AutoMapper 13.0 | 187.40 ns | 312 B | 0.0496 | No |

<!-- CourtMaps.cs — Roslyn Compile-Time Mapping -->
```csharp
using AstraFlow.Mapper;
using Venue.Application.DTOs;
using Venue.Domain.Entities;

namespace Venue.Application.Mapping;

public static partial class CourtMaps
{
    [AstraGenerateMapping]
    public static partial CourtDto ToDto(this Court court);

    [AstraGenerateMapping]
    public static partial CourtResponse ToResponse(this Court court);
}
```

<!-- GetCourtByIdQueryHandler.cs — Zero-Reflection Query Execution -->
```csharp
public class GetCourtByIdQueryHandler : IQueryHandler<GetCourtByIdQuery, CourtResponse>
{
    private readonly ICourtRepository _repo;

    public async Task<Result<CourtResponse>> Handle(GetCourtByIdQuery request, CancellationToken ct)
    {
        var court = await _repo.GetByIdAsync(request.Id, ct);
        if (court is null)
            return Result<CourtResponse>.Failure(CourtErrors.NotFound(request.Id));

        // Direct static scalar assignment generated at compile time — zero IMapper reflection
        return Result<CourtResponse>.Success(court.ToResponse());
    }
}
```

## 编译时映射与约定映射对比

| Roslyn 编译时映射引擎 | 约定映射配置文件 |
| --- | --- |
| ✅ 11x faster execution (11.98 ns vs 133.82 ns) |  Dynamic member resolution & ID encryption (SecureIdEncryptResolver) |
| ✅ 88% memory reduction (32 B vs 264 B destination-only alloc) |  Parameterless instantiation eliminates ASP0000 startup reflection |
| ✅ Zero runtime reflection — 100% Native AOT trim safe |  AstraFlow.Security automatic protection against 19 sensitive property patterns |
| ✅ Compile-time Roslyn diagnostic AFM001 prevents invalid mappings |  Ideal for complex entity graphs requiring tenant/user encryption codecs |
| ✅ No IMapper dependency injection required in query handlers |  |

> [!TIP]
> 编译时安全 (AFM001)：Roslyn 分析器强制要求目标 DTO 具有无参构造函数、匹配的属性类型及公共 setter。任何属性不匹配都会在编译时直接捕获。

> [!TIP]
> 查询可以使用服务端缓存，避免每次请求都访问数据库。缓存键应包含所有查询参数以确保唯一性。当相关的命令成功执行时，缓存会自动失效。

---

## See Also

- [后端架构](../../technical-docs/02-architecture)
- [数据流](../../technical-docs/02-architecture)

