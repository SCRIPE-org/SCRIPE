# Pipeline Behaviors

> **Source**: `Core.Application/Behaviors/`
> **Depth**: ValidationBehavior, LoggingBehavior, CachingBehavior, FeatureCheckBehavior — execution order and implementation.

---

## Pipeline Order

```
Request → LoggingBehavior → CachingBehavior → ValidationBehavior → FeatureCheckBehavior → Handler → Response
```

---

## 1. ValidationBehavior

Validates the request using FluentValidation before it reaches the handler:

```csharp
public class ValidationBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (!_validators.Any())
            return await next();

        var context = new ValidationContext<TRequest>(request);
        var results = await Task.WhenAll(
            _validators.Select(v => v.ValidateAsync(context, ct)));

        var failures = results
            .SelectMany(r => r.Errors)
            .Where(f => f is not null)
            .ToList();

        if (failures.Count > 0)
            throw new ValidationException(failures);

        return await next();
    }
}
```

### FluentValidation Example

```csharp
public class CreateAdminCommandValidator : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format");
        
        RuleFor(x => x.FullName)
            .NotEmpty()
            .MinimumLength(2).WithMessage("Name must be at least 2 characters");
        
        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8).WithMessage("Password must be at least 8 characters");
    }
}
```

---

## 2. LoggingBehavior

Logs request/response with timing:

```csharp
public class LoggingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
{
    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        _logger.LogInformation("Handling {RequestName}: {@Request}", requestName, request);

        var stopwatch = Stopwatch.StartNew();
        var response = await next();
        stopwatch.Stop();

        _logger.LogInformation("Handled {RequestName} in {ElapsedMs}ms", 
            requestName, stopwatch.ElapsedMilliseconds);

        return response;
    }
}
```

### Sensitive Field Redaction
The `@Request` destructuring automatically hides properties marked with `[LogMasked]` attribute.

---

## 3. CachingBehavior

Only applies to queries implementing `ICacheableQuery`:

```csharp
public class CachingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : ICacheableQuery
{
    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        var cached = await _cache.GetAsync<TResponse>(request.CacheKey, ct);
        if (cached is not null)
        {
            _logger.LogDebug("Cache HIT for {CacheKey}", request.CacheKey);
            return cached;
        }

        _logger.LogDebug("Cache MISS for {CacheKey}", request.CacheKey);
        var response = await next();
        
        await _cache.SetAsync(request.CacheKey, response, request.CacheExpiry, ct);
        return response;
    }
}
```

---

## 4. FeatureCheckBehavior

Only applies to commands/queries implementing `IRequireFeature`. Checks edition-based feature availability before handler execution:

```csharp
public class FeatureCheckBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
    where TResponse : Result
{
    private readonly IFeatureChecker _featureChecker;
    private readonly ICurrentUser _currentUser;

    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (request is not IRequireFeature featureRequest)
            return await next();

        // System-level operations bypass feature checks
        if (!_currentUser.TenantId.HasValue)
            return await next();

        var isEnabled = await _featureChecker.IsEnabledAsync(
            _currentUser.TenantId.Value, featureRequest.RequiredFeatureName, ct);

        if (!isEnabled)
            return Result.Failure(Error.Forbidden("Feature not available for your plan"));

        return await next();
    }
}
```

### IRequireFeature Marker

```csharp
public interface IRequireFeature
{
    string RequiredFeatureName { get; }
}

// Usage: commands opt-in to feature gating
public record CreateInvoiceCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "ERP.Enabled";
}
```

### No-Op Default

When the Entitlements module is not deployed, `NoOpFeatureChecker` returns `true` for all checks — making this behavior a silent pass-through with zero overhead.

