# Domain Model

Entitätsvererbungshierarchie, AuditableEntity, ITenantAwareEntity, Soft-Delete-Lebenszyklus, Repository-Abstraktionen und globale Abfragefilter.

Das Domain-Modell von SCRIPE folgt einer strengen Vererbungshierarchie, bei der alle Geschäftsentitäten von AuditableEntity erben, die Audit-Felder und Soft-Delete-Unterstützung bietet. Mandantenspezifische Entitäten implementieren zusätzlich ITenantAwareEntity für eine automatische Isolierung auf Zeilenebene.

## Entitätsvererbungshierarchie

Alle Domain-Entitäten folgen einer dreistufigen Vererbungskette: IEntity (Marker-Interface) → Entity<TId> (Identität + Gleichheit + Domain-Events) → AuditableEntity (Audit-Felder + Soft-Delete). Entitäten, die zu einem bestimmten Mandanten gehören, implementieren zudem die Schnittstelle ITenantAwareEntity.

**Entity Inheritance Hierarchy**

```mermaid
graph TD
    ientity(["IEntity"])
    %% ientity: Marker interface — Id property
    entity(["Entity<TId>"])
    %% entity: Base class — Id, Equals, GetHashCode
    auditable(["AuditableEntity"])
    %% auditable: Adds CreatedBy, CreatedAt, ModifiedBy, ModifiedAt, IsDeleted, DeletedAt, DeletedBy
    tenant{{"ITenantAwareEntity"}}
    %% tenant: Interface — TenantId for multi-tenancy
    ientity -->|"implements"| entity
    entity -->|"extends"| auditable
    auditable -.->|"may implement"| tenant
```

### IEntity-Schnittstelle

<!-- Core.Domain/Primitives/IEntity.cs -->
```csharp
/// <summary>
/// Marker interface for all domain entities.
/// Used for generic constraints in repositories and services.
/// </summary>
public interface IEntity
{
    /// <summary>
    /// Unique identifier for the entity.
    /// </summary>
    Guid Id { get; }
}
```

### Basisklasse Entity<TId>

Die Basisklasse Entity<TId> bietet Identitätsgleichheit, Hashcode-Generierung und Unterstützung für Domain-Events.

<!-- Core.Domain/Primitives/Entity.cs -->
```csharp
/// <summary>
/// Base class for all domain entities.
/// Provides identity, equality, and domain event support.
/// </summary>
public abstract class Entity<TId> : IEntity where TId : notnull
{
    public TId Id { get; protected init; }

    // ─── Domain Events ──────────────────────────────
    private readonly List<IDomainEvent> _domainEvents = new();
    public IReadOnlyList<IDomainEvent> DomainEvents => _domainEvents.AsReadOnly();

    public void RaiseDomainEvent(IDomainEvent domainEvent)
        => _domainEvents.Add(domainEvent);

    public void ClearDomainEvents()
        => _domainEvents.Clear();

    // ─── Equality ───────────────────────────────────
    public override bool Equals(object? obj)
    {
        if (obj is not Entity<TId> other) return false;
        if (ReferenceEquals(this, other)) return true;
        return Id.Equals(other.Id);
    }

    public override int GetHashCode() => Id.GetHashCode();

    public static bool operator ==(Entity<TId>? left, Entity<TId>? right)
        => Equals(left, right);

    public static bool operator !=(Entity<TId>? left, Entity<TId>? right)
        => !Equals(left, right);

    // Implicit IEntity.Id
    Guid IEntity.Id => Id is Guid guid ? guid : throw new InvalidOperationException();
}
```

> [!NOTE]
> Domain-Events, die über RaiseDomainEvent() ausgelöst werden, werden vom OutboxInterceptor während SaveChanges gesammelt und in derselben Transaktion persistiert.

## AuditableEntity

AuditableEntity fügt der Basis-Entity 7 Audit- und Soft-Delete-Felder hinzu. Diese Felder werden automatisch vom AuditableEntityInterceptor ausgefüllt – Sie setzen sie niemals manuell.

<!-- Core.Domain/Primitives/AuditableEntity.cs -->
```csharp
/// <summary>
/// Base class for entities that need audit tracking and soft-delete.
/// All CRUD entities should inherit from this class.
/// </summary>
public abstract class AuditableEntity : Entity<Guid>
{
    // ─── Audit Fields ───────────────────────────────
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? ModifiedBy { get; set; }
    public DateTime? ModifiedAt { get; set; }

    // ─── Soft Delete ────────────────────────────────
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
}
```

| Field | Type | Set By | Purpose |
| --- | --- | --- | --- |
| CreatedBy | string? | AuditableEntityInterceptor | User ID who created the entity |
| CreatedAt | DateTime | AuditableEntityInterceptor | Timestamp of creation (UTC) |
| ModifiedBy | string? | AuditableEntityInterceptor | User ID who last modified |
| ModifiedAt | DateTime? | AuditableEntityInterceptor | Timestamp of last modification (UTC) |
| IsDeleted | bool | SoftDeleteBehavior | Soft-delete flag (entity hidden from queries) |
| DeletedAt | DateTime? | SoftDeleteBehavior | Timestamp of soft deletion (UTC) |
| DeletedBy | string? | SoftDeleteBehavior | User ID who soft-deleted the entity |

## ITenantAwareEntity

Entitäten, die ITenantAwareEntity implementieren, werden über globale Abfragefilter von EF Core automatisch auf den aktuellen Mandanten beschränkt.

<!-- Core.Domain/Abstractions/ITenantAwareEntity.cs -->
```csharp
/// <summary>
/// Interface for entities that belong to a specific tenant.
/// EF Core global query filter automatically scopes queries:
///   modelBuilder.Entity<T>().HasQueryFilter(e => e.TenantId == currentTenantId);
/// </summary>
public interface ITenantAwareEntity
{
    /// <summary>
    /// Foreign key to the Tenant that owns this entity.
    /// Automatically set by TenantContextMiddleware on creation.
    /// </summary>
    Guid TenantId { get; set; }
}
```

> [!WARNING]
> Umgehen Sie die Mandantenisolierung niemals ohne ausdrückliche Autorisierung. Die Verwendung von IgnoreQueryFilters() entfernt ALLE Filter, einschließlich des Mandantenbereichs.

## Soft-Delete-Lebenszyklus

Alle Entitäten verwenden Soft-Delete über das IsDeleted-Flag. Ein DELETE-Endpunkt wandelt die Anforderung in ein Soft-Delete um. Die Entität bleibt in der Datenbank, ist aber verborgen.

**Soft-Delete Lifecycle**

```mermaid
graph LR
    active(["Active Entity"])
    softdel{{"Soft Deleted"}}
    %% softdel: IsDeleted=true, hidden from queries
    bin(["Recycle Bin"])
    %% bin: Visible via IgnoreQueryFilters()
    restore(["Restored"])
    %% restore: IsDeleted=false, cascade restore
    purge["Purged"]
    %% purge: Permanently deleted from DB
    active -->|"DELETE endpoint"| softdel
    softdel -->|"appears in"| bin
    bin -->|"Restore action"| restore
    bin -->|"Purge action"| purge
    restore -->|"back to normal"| active
```

<!-- AuditableEntityInterceptor — Soft Delete Handling -->
<!-- highlight lines: 22, 23, 24, 25, 26 -->
```csharp
// In SaveChangesInterceptor — automatically set audit fields
public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
    DbContextEventData eventData,
    InterceptionResult<int> result,
    CancellationToken ct = default)
{
    var context = eventData.Context!;
    foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
    {
        switch (entry.State)
        {
            case EntityState.Added:
                entry.Entity.CreatedBy = _currentUser.GetUserId();
                entry.Entity.CreatedAt = DateTime.UtcNow;
                break;

            case EntityState.Modified:
                entry.Entity.ModifiedBy = _currentUser.GetUserId();
                entry.Entity.ModifiedAt = DateTime.UtcNow;
                break;

            case EntityState.Deleted:
                // Convert hard delete → soft delete
                entry.State = EntityState.Modified;
                entry.Entity.IsDeleted = true;
                entry.Entity.DeletedAt = DateTime.UtcNow;
                entry.Entity.DeletedBy = _currentUser.GetUserId();
                break;
        }
    }
    return base.SavingChangesAsync(eventData, result, ct);
}
```

## Repository-Abstraktionen

SCRIPE definiert drei Repository-Schnittstellen: IReadRepository<T> für Abfragen, IWriteRepository<T> für Mutationen und IRepository<T>, das beide mit einer SaveChangesAsync-Methode kombiniert.

#### IReadRepository

<!-- Core.Domain/Abstractions/IReadRepository.cs -->
```csharp
public interface IReadRepository<TEntity> where TEntity : class, IEntity
{
    Task<TEntity?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<TEntity>> GetAllAsync(CancellationToken ct = default);
    Task<PagedResult<TEntity>> GetPagedAsync(
        int page, int pageSize,
        Expression<Func<TEntity, bool>>? filter = null,
        CancellationToken ct = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken ct = default);
    Task<int> CountAsync(
        Expression<Func<TEntity, bool>>? filter = null,
        CancellationToken ct = default);
}
```

#### IWriteRepository

<!-- Core.Domain/Abstractions/IWriteRepository.cs -->
```csharp
public interface IWriteRepository<TEntity> where TEntity : class, IEntity
{
    Task<TEntity> AddAsync(TEntity entity, CancellationToken ct = default);
    Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken ct = default);
    void Update(TEntity entity);
    void Remove(TEntity entity);
    void RemoveRange(IEnumerable<TEntity> entities);
}
```

#### IRepository (Combined)

<!-- Core.Domain/Abstractions/IRepository.cs -->
```csharp
/// <summary>
/// Combined read/write repository with Unit of Work.
/// Most modules use this interface directly.
/// </summary>
public interface IRepository<TEntity> :
    IReadRepository<TEntity>,
    IWriteRepository<TEntity>
    where TEntity : class, IEntity
{
    /// <summary>
    /// Save all tracked changes to the database.
    /// </summary>
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
```

## Register der konkreten Entitäten

| Entity | Inherits | Tenant-Scoped | Module | Repository |
| --- | --- | --- | --- | --- |
| Admin | AuditableEntity | ✅ Yes | Identity | IAdminRepository |
| User | AuditableEntity | ✅ Yes | Identity | IUserRepository |
| Role | AuditableEntity | ✅ Yes | Identity | IRoleRepository |
| Permission | AuditableEntity | ❌ No | Identity | IPermissionRepository |
| Tenant | AuditableEntity | ❌ No (self-ref) | Identity | ITenantRepository |
| TenantSettings | Entity<Guid> | ✅ Yes | Identity | — |
| MenuItem | AuditableEntity | ❌ No | Identity | IMenuItemRepository |
| AuditLog | Entity<Guid> | ✅ Yes | Core | IAuditLogRepository |
| Notification | AuditableEntity | ✅ Yes | Core | INotificationRepository |
| SentEmailLog | Entity<Guid> | ✅ Yes | Core | ISentEmailLogRepository |
| MessageTemplate | AuditableEntity | ❌ No | Core | IMessageTemplateRepository |
| WebhookSubscription | AuditableEntity | ✅ Yes | Core | IWebhookRepository |
| RefreshToken | Entity<Guid> | ❌ No | Identity | IRefreshTokenRepository |
| OtpCode | Entity<Guid> | ❌ No | Identity | IOtpCodeRepository |
| RolePermission | AuditableEntity | ❌ No | Identity | IRolePermissionRepository |
| RoleMenuItem | Entity<Guid> | ❌ No | Identity | IRoleMenuItemRepository |
| TenantPermission | AuditableEntity | ✅ Yes | Identity | ITenantPermissionRepository |
| TenantMenuOverride | Entity<Guid> | ✅ Yes | Identity | ITenantMenuOverrideRepository |

## Globale Abfragefilter (Query Filters)

Globale EF Core-Abfragefilter werden auf jede Entität angewendet, die von AuditableEntity erbt (Soft-Delete-Filter) und ITenantAwareEntity implementiert (Mandanten-Isolationsfilter).

<!-- DbContext — Global Query Filters -->
<!-- highlight lines: 7, 8, 9, 10, 11, 12, 17, 18 -->
```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // Apply to ALL entities inheriting AuditableEntity
    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        // 1. Soft-delete filter — hides IsDeleted=true entities
        if (typeof(AuditableEntity).IsAssignableFrom(entityType.ClrType))
        {
            var parameter = Expression.Parameter(entityType.ClrType, "e");
            var prop = Expression.Property(parameter, nameof(AuditableEntity.IsDeleted));
            var filter = Expression.Lambda(Expression.Not(prop), parameter);
            modelBuilder.Entity(entityType.ClrType).HasQueryFilter(filter);
        }

        // 2. Tenant isolation filter — scopes to current tenant
        if (typeof(ITenantAwareEntity).IsAssignableFrom(entityType.ClrType))
        {
            // Adds: WHERE TenantId = @currentTenantId
            // Applied automatically via IDataScopeService
        }
    }
}
```

> [!TIP]
> Verwenden Sie IgnoreQueryFilters() nur bei Papierkorb-Operationen und mandantenübergreifenden Abfragen durch SuperAdmins. Kombinieren Sie es immer mit einem expliziten Mandantenfilter.

## Best Practices

| ✅ DO | ❌ DON'T |
| --- | --- |
| ✅ Inherit from AuditableEntity for all business entities | ❌ Never hard-delete entities — always soft-delete via AuditableEntity |
| ✅ Use Guid IDs for all entities | ❌ Never inject DbContext into domain entities |
| ✅ Implement ITenantAwareEntity for tenant-scoped data | ❌ Never skip ITenantAwareEntity for tenant-specific data |
| ✅ Keep entities pure — no infrastructure dependencies | ❌ Never put business logic in repositories |
| ✅ Use domain events instead of calling services directly | ❌ Never call external services from entity methods |
| ✅ Define repositories as interfaces in Domain layer | ❌ Never use auto-increment IDs (Guid only) |

---

## See Also

- [Backend-Architektur](../../technical-docs/02-architecture)
- [CQRS-Muster](../../technical-docs/02-architecture)
- [Datenfluss](../../technical-docs/02-architecture)

