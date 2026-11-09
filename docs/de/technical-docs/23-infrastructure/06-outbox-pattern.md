# Outbox-Muster

Persistenz von Domänenereignissen in der Geschäftstransaktion und asynchrone Zustellung mindestens einmal.

Das Outbox-Muster löst das Problem des doppelten Schreibens: Speichern einer Entität und Auslösen von Nebeneffekten (E-Mail, Webhook, Berechtigungssynchronisierung) in einer atomaren Datenbanktransaktion.

## Das Problem des doppelten Schreibens

Ohne Outbox-Muster führt ein Fehler nach dem Speichern der Entität zu inkonsistenten Systemzuständen. Durch die Persistierung von Ereignissen als Teil der Entitätstransaktion wird Konsistenz garantiert.

## SCRIPE Outbox-Implementierung

SCRIPEs OutboxInterceptor erfasst Domänenereignisse vor Abschluss von SaveChangesAsync, serialisiert sie nach JSON und speichert sie in der Tabelle OutboxMessage. Der OutboxProcessor-Hintergrundjob versendet sie asynchron.

<!-- Core.Infrastructure/Interceptors/OutboxInterceptor.cs -->
```csharp
// Runs inside EF Core's SaveChangesAsync — part of the same DB transaction
public class OutboxInterceptor : SaveChangesInterceptor
{
    public override async ValueTask<int> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken cancellationToken = default)
    {
        var context = eventData.Context;
        if (context == null) return await base.SavingChangesAsync(eventData, result, cancellationToken);

        // Find all domain events from tracked entities
        var entities = context.ChangeTracker
            .Entries<AuditableEntity>()
            .Where(e => e.Entity.DomainEvents.Count != 0)
            .Select(e => e.Entity)
            .ToList();

        // Serialize each event into an OutboxMessage record
        var outboxMessages = entities
            .SelectMany(e => e.DomainEvents)
            .Select(domainEvent => new OutboxMessage
            {
                EventType = domainEvent.GetType().AssemblyQualifiedName!,
                Payload = JsonSerializer.Serialize(domainEvent, domainEvent.GetType()),
                CreatedAt = DateTime.UtcNow,
            })
            .ToList();

        // Clear events BEFORE SaveChanges (prevents double-capture on retry)
        entities.ForEach(e => e.ClearDomainEvents());

        // Add outbox records — they commit in the same transaction
        await context.Set<OutboxMessage>().AddRangeAsync(outboxMessages, cancellationToken);

        return await base.SavingChangesAsync(eventData, result, cancellationToken);
    }
}
```

## Outbox-Muster-Ablauf

**Outbox Pattern — Atomic Save + Reliable Dispatch**

```mermaid
graph TD
    n1["Handler: Entity.Create() + entity.AddDomainEvent()"]
    n2(["IUnitOfWork.SaveChangesAsync()"])
    n3(["OutboxInterceptor: Capture domain events into OutboxMessage records"])
    n4(["DB Transaction Commits"])
    n5["OutboxProcessor (every 30s): Fetch unprocessed messages"]
    n6["IPublisher.Publish(domainEvent)"]
    n7(["INotificationHandlers execute"])
    n8(["Mark OutboxMessage.ProcessedAt = UtcNow"])
    n1 --> n2
    n2 --> n3
    n3 --> n4
    n4 -->|"async, later"| n5
    n5 --> n6
    n6 --> n7
    n7 --> n8
```

## OutboxMessage-Entität

<!-- Core.Domain/OutboxMessage.cs -->
```csharp
public class OutboxMessage : BaseEntity
{
    public string EventType { get; set; } = string.Empty;   // Assembly-qualified type name for deserialization
    public string Payload { get; set; } = string.Empty;     // Serialized domain event JSON
    public DateTime CreatedAt { get; set; }                 // When the entity mutation happened
    public DateTime? ProcessedAt { get; set; }              // Null = not yet dispatched
    public int Retries { get; set; }                        // Incremented on dispatch failure
    public string? Error { get; set; }                      // Last error message if Retries > 0
}
```

## OutboxProcessor — Zuverlässiger Dispatcher

Der OutboxProcessor verarbeitet ausstehende Domänenereignisse und speichert bei Fehlern den Wiederholungsstatus. Jede Zustellung eines Domänenereignisses erhält einen neuen Dependency-Injection-Scope, sodass nach einer fehlgeschlagenen Zustellung nachverfolgte Änderungen nicht durch eine spätere Zustellung gespeichert werden. Die Zustellung erfolgt mindestens einmal: Verbraucher, die dauerhaften Zustand ändern, müssen einen Inbox-Beleg atomar mit den Geschäftsdaten speichern; der Scope garantiert keine einmalige Verarbeitung über mehrere Hosts hinweg.

## Idempotenz-Anforderungen

OutboxMessage.Id identifiziert eine Ereigniszustellung und kann als Schlüssel für einen Inbox-Beleg dienen; sie ersetzt keinen Idempotenzschlüssel für eine Geschäftsanfrage. Verbraucher, die dauerhaften Zustand ändern, müssen den Inbox-Beleg und den Geschäftseffekt in derselben lokalen Transaktion speichern.

> [!TIP]
> Die Outbox stellt mindestens einmal zu. Idempotente Verarbeitung und transaktionale Inbox-Belege können doppelte dauerhafte Effekte in der Verbraucherdatenbank verhindern, garantieren aber weder eine einmalige Zustellung über mehrere Hosts noch einen einmaligen Effekt bei externen Anbietern.

---

## See Also

- [Domain Events](../../technical-docs/02-architecture)
- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)
- [Webhooks](../../technical-docs/14-module-integrations)
- [Audit-Protokolle](../../technical-docs/17-module-analytics)

