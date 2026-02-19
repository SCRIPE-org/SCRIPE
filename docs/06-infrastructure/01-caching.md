# Caching Infrastructure

> **Source**: `MemoryCacheService.cs`, `RedisCacheService.cs`, `CachingBehavior.cs`
> **Depth**: Dual-provider strategy, ConcurrentDictionary, Redis, MediatR auto-caching.

---

## Dual-Provider Architecture

```mermaid
graph TB
    APP[Application Code] --> ICS[ICacheService Interface]
    ICS -->|"Config: InMemory"| MEM[MemoryCacheService<br/>ConcurrentDictionary]
    ICS -->|"Config: Redis"| REDIS[RedisCacheService<br/>StackExchange.Redis]
    
    MED[MediatR Pipeline] --> CB[CachingBehavior<br/>Auto-cache queries]
    CB --> ICS
```

## ICacheService Interface

```csharp
public interface ICacheService
{
    Task<T?> GetAsync<T>(string key, CancellationToken ct = default);
    Task SetAsync<T>(string key, T value, TimeSpan? expiry = null, CancellationToken ct = default);
    Task RemoveAsync(string key, CancellationToken ct = default);
    Task RemoveByPrefixAsync(string prefix, CancellationToken ct = default);
}
```

## MemoryCacheService

Uses `ConcurrentDictionary` with TTL tracking:
- **Thread-safe**: All operations are atomic
- **No serialization**: Objects stored directly in memory
- **Process-bound**: Cache lost on restart
- **Best for**: Development, single-server deployments

## RedisCacheService

Uses StackExchange.Redis:
- **Distributed**: Shared across multiple instances
- **JSON serialization**: Objects serialized/deserialized
- **Persistent**: Survives app restarts (Redis persistence)
- **Best for**: Multi-instance production deployments

## CachingBehavior (MediatR Pipeline)

Automatically caches query results:

```csharp
public class CachingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : ICacheableQuery
{
    public async Task<TResponse> Handle(TRequest request, ...)
    {
        var cacheKey = request.CacheKey;
        var cached = await _cache.GetAsync<TResponse>(cacheKey);
        
        if (cached is not null)
            return cached;  // Cache HIT
        
        var response = await next();  // Cache MISS → execute handler
        await _cache.SetAsync(cacheKey, response, request.CacheExpiry);
        return response;
    }
}
```

Queries opt-in to caching by implementing `ICacheableQuery`:
```csharp
public interface ICacheableQuery
{
    string CacheKey { get; }
    TimeSpan? CacheExpiry { get; }
}
```

## Cache Invalidation

```csharp
// After mutation, invalidate related caches
public async Task<Result<Guid>> Handle(CreateAdminCommand request, ...)
{
    // ... create admin ...
    await _cache.RemoveByPrefixAsync("admins:");  // Invalidate all admin caches
    return Result.Success(admin.Id);
}
```
