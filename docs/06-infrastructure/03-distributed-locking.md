# Distributed Locking

> **Source**: `InMemoryDistributedLock.cs`, `RedisDistributedLock.cs`, `IDistributedLock` interface
> **Depth**: Why locks matter, SemaphoreSlim vs Redis, deadlock prevention, try-acquire pattern.

---

## Why Distributed Locks?

Without locks, concurrent operations cause race conditions:

```
Thread A: Read counter = 10
Thread B: Read counter = 10
Thread A: Write counter = 11
Thread B: Write counter = 11  ← Should be 12!
```

Critical sections needing locks in NEXORA:
- **Email nonce validation** — Two requests with same nonce processed simultaneously
- **Tenant quota enforcement** — Two admin creation requests exceed quota check
- **File uploads** — Overwriting same file in storage concurrently
- **Webhook delivery** — Same event delivered to same endpoint twice

## Lock Implementations

### In-Memory (`SemaphoreSlim`)

```csharp
public class InMemoryDistributedLock : IDistributedLock
{
    // ConcurrentDictionary<string, SemaphoreSlim> — one semaphore per key
    private static readonly ConcurrentDictionary<string, SemaphoreSlim> _locks = new();

    public async Task<IDisposable?> TryAcquireAsync(string key, TimeSpan timeout)
    {
        var semaphore = _locks.GetOrAdd(key, _ => new SemaphoreSlim(1, 1));
        
        if (await semaphore.WaitAsync(timeout))
        {
            return new LockRelease(semaphore);
        }
        
        return null; // Failed to acquire within timeout
    }
}
```

| Pros | Cons |
|------|------|
| Zero infrastructure | Not distributed (per-process only) |
| No network latency | Lost on app restart |
| Great for development | Multi-instance deployments unsafe |

### Redis (Redlock Algorithm)

```csharp
public class RedisDistributedLock : IDistributedLock
{
    public async Task<IDisposable?> TryAcquireAsync(string key, TimeSpan timeout)
    {
        // SET lock:{key} {value} NX PX {timeout_ms}
        // NX = only if not exists
        // PX = auto-expire (prevents deadlock on crash)
        
        var acquired = await _db.StringSetAsync(
            $"lock:{key}", 
            Environment.MachineName, 
            timeout, 
            When.NotExists);
            
        return acquired ? new RedisLockRelease(_db, key) : null;
    }
}
```

| Pros | Cons |
|------|------|
| True distributed | Requires Redis infrastructure |
| Survives app restarts | Network latency |
| Multi-instance safe | Redis SPOF (use Sentinel) |

## Usage Pattern

```csharp
// In a command handler
await using var @lock = await _distributedLock.TryAcquireAsync(
    $"tenant:{tenantId}:admin-create",  // Granular key
    TimeSpan.FromSeconds(10));           // Timeout

if (@lock is null)
{
    return Result.Failure("Another admin creation is in progress for this tenant");
}

// Critical section — guaranteed single execution
var count = await _adminRepo.CountByTenantAsync(tenantId);
if (count >= tenant.Settings.MaxAdmins)
    return Result.Failure("Admin quota exceeded");

await _adminRepo.CreateAsync(newAdmin);
// Lock auto-released via IDisposable
```

## Deadlock Prevention

| Mechanism | How |
|-----------|-----|
| **Timeout** | `TimeSpan` parameter prevents infinite waiting |
| **Auto-expire (Redis)** | Redis keys have TTL — if app crashes, lock expires |
| **IDisposable** | `await using` ensures lock release even on exceptions |
| **Key granularity** | Lock `tenant:123:admin-create`, NOT global `admin-create` |
