# نمط CQRS

فصل مسؤولية الأوامر والاستعلامات عبر مسار SCRIPE mediator، السلوكيات، التحقق، والتخزين المؤقت (Caching).

تستخدم SCRIPE نمط CQRS (فصل مسؤولية الأوامر والاستعلامات) لفصل عمليات القراءة عن عمليات الكتابة. تقوم الأوامر بتغيير الحالة وتمر عبر سلوكيات التحقق والتدقيق. بينما تقرأ الاستعلامات الحالة ويمكنها الاستفادة من التخزين المؤقت. يعمل SCRIPE mediator كوسيط بين وحدات التحكم والمعالجات.

## ما هو CQRS؟

يقسم CQRS تطبيقك إلى جانبين: الأوامر (الكتابة) والاستعلامات (القراءة). يمكن تحسين كل جانب بشكل مستقل - تركز الأوامر على سلامة البيانات والتحقق منها، بينما تركز الاستعلامات على الأداء والتخزين المؤقت.

| جانب الأوامر (الكتابة) | جانب الاستعلامات (القراءة) |
| --- | --- |
|  Commands CHANGE state (Create, Update, Delete) |  Queries READ state (Get, List, Search) |
|  Always return Result<T> or Result<Unit> |  Return domain entities or DTOs |
|  Go through validation + audit behaviors |  Skip audit behavior (read-only) |
|  Invalidate related caches on success |  Can leverage caching |
|  Named: CreateXxxCommand, UpdateXxxCommand |  Named: GetXxxQuery, ListXxxQuery |

## مسار SCRIPE mediator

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

### سلوك التحقق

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

## مثال على أمر (Command)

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

## مثال على استعلام (Query)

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

## محرك التعيين البرمجي أثناء الترجمة عبر Roslyn

يقدم AstraFlow 2.2.0 مولد كود تزايدي مبني على Roslyn ([AstraGenerateMapping]) يستبدل الانعكاس الديناميكي بتعيينات خاصية قياسية مترجمة وثابتة. تؤكد اختبارات الأداء تسريع التنفيذ بمقدار 11 ضعفاً (11.98 نانوثانية مقابل 133.82 نانوثانية) وتقليل استهلاك الذاكرة بنسبة 88% (32 بايت مقابل 264 بايت).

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

## التعيين أثناء الترجمة مقابل التعيين القائم على الأعراف

| محرك التعيين البرمجي أثناء الترجمة عبر Roslyn | ملف التعيين القائم على الأعراف |
| --- | --- |
| ✅ 11x faster execution (11.98 ns vs 133.82 ns) |  Dynamic member resolution & ID encryption (SecureIdEncryptResolver) |
| ✅ 88% memory reduction (32 B vs 264 B destination-only alloc) |  Parameterless instantiation eliminates ASP0000 startup reflection |
| ✅ Zero runtime reflection — 100% Native AOT trim safe |  AstraFlow.Security automatic protection against 19 sensitive property patterns |
| ✅ Compile-time Roslyn diagnostic AFM001 prevents invalid mappings |  Ideal for complex entity graphs requiring tenant/user encryption codecs |
| ✅ No IMapper dependency injection required in query handlers |  |

> [!TIP]
> أمان وقت الترجمة (AFM001): يفرض محلل Roslyn أن تحتوي كائنات DTO الهدف على مشيدات بدون معلمات، وأنواع خصائص متطابقة، ومحددات وصول عامة. يتم اكتشاف أي عدم تطابق في الخصائص أثناء تجميع الكود بدلاً من الفشل أثناء التشغيل.

> [!TIP]
> يمكن للاستعلامات استخدام التخزين المؤقت من جانب الخادم لتجنب ضرب قاعدة البيانات في كل طلب. يجب أن يتضمن مفتاح التخزين المؤقت جميع معلمات الاستعلام لضمان التفرد. يتم إبطال ذاكرة التخزين المؤقت تلقائياً عندما تنجح الأوامر ذات الصلة.

---

## See Also

- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [تدفق البيانات](../../technical-docs/02-architecture)

