# Entity Hierarchy

> **Source**: `Core.Domain/Primitives/` — 6 files defining the inheritance chain
> **Depth**: Every base class, generic constraint, and audit property.

---

## Inheritance Chain

```mermaid
classDiagram
    class IEntity~TId~ {
        <<interface>>
        +TId Id
    }

    class Entity~TId~ {
        +TId Id
        +Equals(other)
        +GetHashCode()
    }

    class IAuditable {
        <<interface>>
        +DateTime CreatedAt
        +string CreatedBy
        +DateTime? LastModifiedAt
        +string? LastModifiedBy
    }

    class ISoftDeletable {
        <<interface>>
        +bool IsDeleted
        +DateTime? DeletedAt
        +string? DeletedBy
    }

    class AuditableEntity~TId~ {
        +DateTime CreatedAt
        +string CreatedBy
        +DateTime? LastModifiedAt
        +string? LastModifiedBy
        +bool IsDeleted
        +DateTime? DeletedAt
        +string? DeletedBy
    }

    class IHasDomainEvents {
        <<interface>>
        +IReadOnlyList~IDomainEvent~ DomainEvents
        +void ClearDomainEvents()
        +void RaiseDomainEvent(event)
    }

    class AggregateRoot~TId~ {
        -List~IDomainEvent~ _domainEvents
        +IReadOnlyList~IDomainEvent~ DomainEvents
        +void ClearDomainEvents()
        +void RaiseDomainEvent(event)
    }

    IEntity~TId~ <|.. Entity~TId~
    Entity~TId~ <|-- AuditableEntity~TId~
    IAuditable <|.. AuditableEntity~TId~
    ISoftDeletable <|.. AuditableEntity~TId~
    AuditableEntity~TId~ <|-- AggregateRoot~TId~
    IHasDomainEvents <|.. AggregateRoot~TId~
```

---

## Entity\<TId\> — The Root

**File**: `Core.Domain/Primitives/Entity.cs`

The base class for ALL domain entities. Provides:
- Identity via generic `TId` (usually `Guid`)
- Equality by ID (not reference)
- Hash code by ID

```csharp
public abstract class Entity<TId> : IEntity<TId> where TId : notnull
{
    public TId Id { get; protected init; }
    
    protected Entity(TId id) => Id = id;
    protected Entity() { } // EF Core parameterless constructor

    public override bool Equals(object? obj)
    {
        if (obj is not Entity<TId> other) return false;
        if (ReferenceEquals(this, other)) return true;
        return EqualityComparer<TId>.Default.Equals(Id, other.Id);
    }

    public override int GetHashCode() => Id.GetHashCode();
}
```

### Key Design Decisions:
1. **Generic `TId`**: Allows `Guid`, `int`, `string` IDs (all entities currently use `Guid`)
2. **`protected init`**: ID is set once during construction, never modified
3. **Parameterless constructor**: Required by EF Core for materialization
4. **Equality by ID**: Two entity instances with the same ID are considered equal

---

## AuditableEntity\<TId\> — Adds Audit Trail

**File**: `Core.Domain/Primitives/AuditableEntity.cs`

Extends `Entity<TId>` with:
- **Creation tracking**: `CreatedAt`, `CreatedBy`
- **Modification tracking**: `LastModifiedAt`, `LastModifiedBy`
- **Soft-delete**: `IsDeleted`, `DeletedAt`, `DeletedBy`

```csharp
public abstract class AuditableEntity<TId> : Entity<TId>, IAuditable, ISoftDeletable
    where TId : notnull
{
    // IAuditable
    public DateTime CreatedAt { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime? LastModifiedAt { get; set; }
    public string? LastModifiedBy { get; set; }

    // ISoftDeletable
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
}
```

### How Audit Fields Are Set

These fields are **never set manually** in application code. They are automatically populated by:
1. **`AuditableEntityInterceptor`**: EF Core interceptor that detects `Added`/`Modified`/`Deleted` states
2. **`IDateTimeProvider`**: Provides the current UTC time (testable)
3. **`ICurrentUser`**: Provides the authenticated user's ID

---

## AggregateRoot\<TId\> — Domain Events

**File**: `Core.Domain/Primitives/AggregateRoot.cs`

Extends `AuditableEntity<TId>` with domain event support:

```csharp
public abstract class AggregateRoot<TId> : AuditableEntity<TId>, IHasDomainEvents
    where TId : notnull
{
    private readonly List<IDomainEvent> _domainEvents = new();

    public IReadOnlyList<IDomainEvent> DomainEvents => _domainEvents.AsReadOnly();

    public void RaiseDomainEvent(IDomainEvent domainEvent) 
        => _domainEvents.Add(domainEvent);

    public void ClearDomainEvents() 
        => _domainEvents.Clear();
}
```

### Domain Event Lifecycle
```
Entity.RaiseDomainEvent(event)     → Event stored in _domainEvents list
    ↓
DbContext.SaveChangesAsync()       → OutboxInterceptor fires
    ↓
OutboxInterceptor                  → Reads _domainEvents, creates OutboxMessage rows
    ↓
Entity.ClearDomainEvents()         → List cleared after capture
    ↓
OutboxProcessor (background)       → Processes OutboxMessage → publishes to EventBus
```

---

## Usage by Entity Type

| Entity | Base Class | Has Events? | Example |
|--------|-----------|-------------|---------|
| `Admin` | `AuditableEntity<Guid>` | No | Simple CRUD entity |
| `Tenant` | `AggregateRoot<Guid>` | Yes | Raises `TenantCreatedEvent` |
| `Role` | `AuditableEntity<Guid>` | No | CRUD with audit trail |
| `User` | `AuditableEntity<Guid>` | No | CRUD with audit trail |
| `Permission` | `AuditableEntity<Guid>` | No | Managed by system |
| `MenuItem` | `AuditableEntity<Guid>` | No | Menu configuration |
| `OutboxMessage` | `Entity<Guid>` | No | Infrastructure, no audit needed |
