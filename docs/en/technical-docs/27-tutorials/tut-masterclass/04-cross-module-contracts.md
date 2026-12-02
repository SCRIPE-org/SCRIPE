# Master Class: Cross-Module Contracts & AstraFlow Events

Autonomous microservice architecture: Decoupling modules with logical GUIDs, transactional outbox messages, and idempotent event consumers.

Physical foreign keys across modular monolith boundaries destroy autonomy and prevent future microservice extraction. In this masterclass, you will learn how to connect autonomous modules using logical GUID references, publish transactional domain events into AstraFlow's outbox table, and build idempotent consumers.

**Master Class: Cross-Module Contracts & AstraFlow Events**

#### Execute Primary Step

```bash
$ scripe new-event Invoicing InvoicePaid
Autonomous microservice architecture: Decoupling modules with logical GUIDs, transactional outbox messages, and idempotent event consumers.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Autonomous microservice architecture: Decoupling modules with logical GUIDs, transactional outbox messages, and idempotent event consumers.
```

## Master Class: Cross-Module Contracts & AstraFlow Events

### Step 1: Master Class: Cross-Module Contracts & AstraFlow Events

Autonomous microservice architecture: Decoupling modules with logical GUIDs, transactional outbox messages, and idempotent event consumers.

<!-- Step 1: Logical Reference -->
```csharp
public class Match : AuditableEntity
{
    // Logical cross-module reference to Venue module
    public Guid LogicalVenueId { get; set; }
}
```

### Step 2: Master Class: Cross-Module Contracts & AstraFlow Events

Autonomous microservice architecture: Decoupling modules with logical GUIDs, transactional outbox messages, and idempotent event consumers.

<!-- Step 2: Raise Domain Event -->
```bash
match.AddDomainEvent(new MatchScheduledEvent(match.Id, match.LogicalVenueId, match.ScheduledAt));
await _repository.UpdateAsync(match, ct);
```

### Step 3: Master Class: Cross-Module Contracts & AstraFlow Events

Autonomous microservice architecture: Decoupling modules with logical GUIDs, transactional outbox messages, and idempotent event consumers.

<!-- Step 3: Idempotent Consumer -->
```csharp
public class MatchScheduledConsumer : INotificationHandler<MatchScheduledEvent>
{
    public async Task Handle(MatchScheduledEvent notification, CancellationToken ct)
    {
        // Idempotent venue reservation logic
    }
}
```

> [!NOTE]
> **Master Class: Cross-Module Contracts & AstraFlow Events**
> 
> Autonomous microservice architecture: Decoupling modules with logical GUIDs, transactional outbox messages, and idempotent event consumers.

---

## See Also

- [Master Class: End-to-End Module Generation](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class: Multi-DB Migrations & Envelope Encryption](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class: Visual Relational Modeling on Studio Canvas](../../technical-docs/27-tutorials/tut-masterclass)

