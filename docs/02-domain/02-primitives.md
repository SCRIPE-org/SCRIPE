# Primitives & Interfaces

> **Source**: `Core.Domain/Primitives/` and `Core.Domain/Abstractions/`
> **Depth**: Every interface contract and its implementors.

---

## Core Interfaces

### IEntity\<TId\>
```csharp
public interface IEntity<TId> where TId : notnull
{
    TId Id { get; }
}
```
**Implemented by**: `Entity<TId>` and all descendants.

### IAuditable
```csharp
public interface IAuditable
{
    DateTime CreatedAt { get; set; }
    string CreatedBy { get; set; }
    DateTime? LastModifiedAt { get; set; }
    string? LastModifiedBy { get; set; }
}
```
**Implemented by**: `AuditableEntity<TId>` — gives all entities automatic creation/modification tracking.

**How it works**: The `AuditableEntityInterceptor` detects entities implementing `IAuditable` and sets:
- `CreatedAt` + `CreatedBy` on `EntityState.Added`
- `LastModifiedAt` + `LastModifiedBy` on `EntityState.Modified`

### ISoftDeletable
```csharp
public interface ISoftDeletable
{
    bool IsDeleted { get; set; }
    DateTime? DeletedAt { get; set; }
    string? DeletedBy { get; set; }
}
```
**Implemented by**: `AuditableEntity<TId>` — enables soft-delete for all entities.

**How it works**:
1. `BaseDbContext.SaveChangesAsync()` intercepts `EntityState.Deleted` for `ISoftDeletable` entities
2. Changes the state to `Modified` and sets `IsDeleted = true`, `DeletedAt`, `DeletedBy`
3. Global query filters (`HasQueryFilter(e => !e.IsDeleted)`) hide soft-deleted entities from normal queries
4. `RecycleBinRepository` uses `IgnoreQueryFilters()` to access deleted entities

### ITenantAwareEntity
```csharp
public interface ITenantAwareEntity
{
    Guid TenantId { get; set; }
}
```
**Implemented by**: Entities that belong to a specific tenant.

**How it works**: `BaseDbContext` applies a global query filter: `HasQueryFilter(e => e.TenantId == currentTenantId)` using reflection to ensure tenant isolation.

### IHasDomainEvents
```csharp
public interface IHasDomainEvents
{
    IReadOnlyList<IDomainEvent> DomainEvents { get; }
    void ClearDomainEvents();
    void RaiseDomainEvent(IDomainEvent domainEvent);
}
```
**Implemented by**: `AggregateRoot<TId>` — only aggregate roots can raise domain events.

---

## Application Layer Abstractions

### ICurrentUser
```csharp
public interface ICurrentUser
{
    Guid? UserId { get; }
    Guid? TenantId { get; }
    string? Email { get; }
    bool IsAuthenticated { get; }
    bool IsSuperAdmin { get; }
    IEnumerable<string> Permissions { get; }
}
```
**Lifetime**: Scoped — populated from JWT claims per request.

### IDateTimeProvider
```csharp
public interface IDateTimeProvider
{
    DateTime UtcNow { get; }
    DateTime Now { get; }
}
```
**Lifetime**: Singleton. **Rule**: No code may use `DateTime.UtcNow` or `DateTime.Now` directly. All time operations go through this interface for testability.

### IUnitOfWork
```csharp
public interface IUnitOfWork
{
    ValueTask<int> SaveChangesAsync(CancellationToken ct = default);
}
```
**Note**: Uses `ValueTask<int>`, not `Task<int>` — zero-allocation on the synchronous completion path.

### IDistributedLock
```csharp
public interface IDistributedLock
{
    Task<IAsyncDisposable?> AcquireAsync(string resource, TimeSpan expiry, 
        CancellationToken ct = default);
}
```

### ICacheService
```csharp
public interface ICacheService
{
    Task<T?> GetAsync<T>(string key, CancellationToken ct = default);
    Task SetAsync<T>(string key, T value, TimeSpan? expiry = null, 
        CancellationToken ct = default);
    Task RemoveAsync(string key, CancellationToken ct = default);
}
```

---

## Interface-to-Implementation Map

| Interface | Implementation(s) | Lifetime |
|-----------|-------------------|----------|
| `IEntity<TId>` | `Entity<TId>` | N/A (domain) |
| `IAuditable` | `AuditableEntity<TId>` | N/A (domain) |
| `ISoftDeletable` | `AuditableEntity<TId>` | N/A (domain) |
| `IHasDomainEvents` | `AggregateRoot<TId>` | N/A (domain) |
| `ICurrentUser` | `CurrentUserService` | Scoped |
| `IDateTimeProvider` | `DateTimeProvider` | Singleton |
| `IUnitOfWork` | `UnitOfWork` | Scoped |
| `IDistributedLock` | `InMemoryDistributedLock`, `RedisDistributedLock` | Singleton |
| `ICacheService` | `MemoryCacheService`, `RedisCacheService` | Singleton |
| `IEmailSender` | `EmailSendingWorker`, `NullEmailSender` | Scoped |
| `IBlobStorage` | `LocalBlobStorage`, `AzureBlobStorage`, `AwsS3BlobStorage`, `MinIOBlobStorage` | Scoped |
