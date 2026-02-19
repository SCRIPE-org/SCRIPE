# Domain Events

> **Source**: `Core.Domain/Events/` | `Core.Infrastructure/Outbox/`
> **Depth**: The complete domain event lifecycle from raising to processing.

---

## Domain Event Lifecycle

```mermaid
sequenceDiagram
    participant Entity as AggregateRoot
    participant DbCtx as DbContext.SaveChanges
    participant Interceptor as OutboxInterceptor
    participant DB as Database
    participant Processor as OutboxProcessor
    participant Bus as EventBus
    participant Handler as Event Handler

    Entity->>Entity: RaiseDomainEvent(event)
    Note over Entity: Event stored in _domainEvents list
    
    DbCtx->>Interceptor: SavingChangesAsync()
    Interceptor->>Interceptor: Scan all tracked entities for IHasDomainEvents
    Interceptor->>Interceptor: Serialize events to OutboxMessage
    Interceptor->>DB: AddRangeAsync(outboxMessages)
    Interceptor->>Entity: ClearDomainEvents()
    Note over DB: Business data + events saved in SAME transaction
    
    Processor->>DB: Query unprocessed OutboxMessages
    Processor->>Bus: Publish(domainEvent)
    Bus->>Handler: Handle(domainEvent)
    Processor->>DB: Mark OutboxMessage as processed
```

---

## IDomainEvent Interface

```csharp
public interface IDomainEvent
{
    Guid Id { get; }
    DateTime OccurredOn { get; }
}
```

Every domain event is a marker interface carrying an ID and timestamp.

---

## Raising Events

Events are raised from within aggregate roots:

```csharp
public class Tenant : AggregateRoot<Guid>
{
    public void Activate()
    {
        IsActive = true;
        RaiseDomainEvent(new TenantActivatedEvent(Id));
    }
}
```

### Rules
1. **Only AggregateRoots** can raise events (they implement `IHasDomainEvents`)
2. Events are **stored in memory** until `SaveChangesAsync()` is called
3. The `OutboxInterceptor` captures events **within the same DB transaction**

---

## Transactional Guarantee

The **critical design decision** is that domain events are persisted in the **same database transaction** as the business data:

```
BEGIN TRANSACTION
  INSERT INTO Tenants (...)           -- Business data
  INSERT INTO OutboxMessages (...)    -- Domain events
COMMIT
```

This eliminates the "dual-write problem":
- If the business data fails to save → events are not persisted → nothing happens
- If the business data succeeds → events are guaranteed to be persisted
- No scenario where data is saved but events are lost

---

## OutboxMessage Format

```csharp
public class OutboxMessage : Entity<Guid>
{
    public string Type { get; set; }           // Full type name of the event
    public string Content { get; set; }        // JSON-serialized event data
    public DateTime OccurredOnUtc { get; set; }
    public DateTime? ProcessedOnUtc { get; set; }
    public string? Error { get; set; }
}
```

---

## InboxMessage (Idempotency)

```csharp
public class InboxMessage : Entity<Guid>
{
    public Guid MessageId { get; set; }        // Matches OutboxMessage.Id
    public string HandlerName { get; set; }    // Which handler processed it
    public DateTime ProcessedOnUtc { get; set; }
}
```

The InboxMessage prevents duplicate processing: before handling an event, the processor checks if an InboxMessage with the same MessageId + HandlerName already exists.

---

## Processing Pipeline

The `OutboxProcessor` runs as a background job:
1. Queries `OutboxMessages` where `ProcessedOnUtc IS NULL`
2. Deserializes each message using `Type` to reconstruct the event
3. Uses `MakeGenericMethod` to call `IMediator.Publish<TEvent>(event)`
4. Marks the message as processed
5. Handles failures by storing the error in the `Error` column
