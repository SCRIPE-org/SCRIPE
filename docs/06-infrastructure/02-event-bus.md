# Event Bus

> **Source**: `InProcessEventBus.cs`, `OutboxProcessor.cs`, `InboxMessage` entity
> **Depth**: Outbox pattern, idempotent processing via inbox, in-process vs RabbitMQ.

---

## Event Bus Architecture

```mermaid
graph TB
    subgraph "In-Process (Default)"
        OUTBOX[OutboxProcessor<br/>Background Job] --> MEDIATR[MediatR.Publish]
        MEDIATR --> HANDLER[Domain Event Handler]
    end
    
    subgraph "Distributed (Future)"
        OUTBOX --> RABBIT[RabbitMQ Publisher]
        RABBIT --> QUEUE[Message Queue]
        QUEUE --> CONSUMER[Consumer Service]
        CONSUMER --> HANDLER2[Remote Handler]
    end
```

## Outbox Pattern

### Why Not Publish Events Directly?

```
❌ Direct publishing:
  1. Save entity to DB          ← Might succeed
  2. Publish event to bus       ← Might fail → DATA INCONSISTENCY

✅ Outbox pattern:
  1. Save entity + OutboxMessage in SAME transaction
  2. Background processor reads OutboxMessages
  3. Publishes events from OutboxMessages
  → If publish fails, OutboxMessage stays unprocessed → retried later
  → GUARANTEED eventual consistency
```

## OutboxProcessor

Background service that runs on a timer:

```csharp
// Runs every 10 seconds
protected override async Task ExecuteAsync(CancellationToken ct)
{
    while (!ct.IsCancellationRequested)
    {
        await ProcessPendingMessages(ct);
        await Task.Delay(TimeSpan.FromSeconds(10), ct);
    }
}

private async Task ProcessPendingMessages(CancellationToken ct)
{
    var messages = await _context.OutboxMessages
        .Where(m => m.ProcessedOnUtc == null)
        .OrderBy(m => m.OccurredOnUtc)
        .Take(20)  // Batch size
        .ToListAsync(ct);
    
    foreach (var message in messages)
    {
        try
        {
            var eventType = Type.GetType(message.Type)!;
            var domainEvent = JsonSerializer.Deserialize(message.Content, eventType)!;
            
            // Publish via MediatR
            await _mediator.Publish(domainEvent, ct);
            
            message.ProcessedOnUtc = DateTime.UtcNow;
        }
        catch (Exception ex)
        {
            message.Error = ex.Message;
        }
    }
    
    await _context.SaveChangesAsync(ct);
}
```

## Inbox Pattern (Idempotency)

Prevents duplicate event processing:

```csharp
var alreadyProcessed = await _context.InboxMessages
    .AnyAsync(m => m.MessageId == outboxMessage.Id 
                && m.HandlerName == handlerName, ct);

if (alreadyProcessed)
    return;  // Skip — already handled
```

## InProcessEventBus

For monolith mode, events are published via MediatR within the same process:
```csharp
public class InProcessEventBus : IEventBus
{
    public async Task PublishAsync<T>(T domainEvent) where T : IDomainEvent
    {
        await _mediator.Publish(domainEvent);
    }
}
```
