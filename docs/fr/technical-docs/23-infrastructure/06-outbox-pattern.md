# Modèle Outbox

Garantie d'expédition des événements de domaine avec EF Core OutboxInterceptor, table OutboxMessage et tâche OutboxProcessor.

Le modèle Outbox résout le dilemme de la double écriture en enregistrant les mutations d'entités et leurs événements dérivés dans une même transaction atomique.

## Le Problème de Double Écriture

Sans Outbox, une rupture de réseau après persistance corrompt l'intégrité du système. La table Outbox assure une résilience totale.

## Implémentation Outbox dans SCRIPE

L'OutboxInterceptor sérialise les événements de domaine en JSON dans la table OutboxMessage au cours de SaveChangesAsync. Le processeur d'arrière-plan assure l'envoi asynchrone.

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

## Flux du Modèle Outbox

**Outbox Pattern — Atomic Save + Reliable Dispatch**

```mermaid
graph TD
    n1["Handler: Entity.Create() + entity.AddDomainEvent()"]
    n2(["IUnitOfWork.SaveChangesAsync()"])
    n3(["OutboxInterceptor: Capture domain events into OutboxMessage records"])
    n4(["DB Transaction Commits"])
    n5["OutboxProcessor (every 30s): Fetch unprocessed messages"]
    n6["IMediator.Publish(domainEvent)"]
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

## Entité OutboxMessage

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

## OutboxProcessor — Le Distributeur Fiable

Exécuté toutes les 30 secondes, le processeur dépile les messages en attente et les publie via IMediator.Publish avec verrouillage optimiste.

## Exigences d'Idempotence

OutboxMessage.Id sert de clé d'idempotence. Tous les récepteurs d'événements doivent vérifier l'exécution antérieure avant traitement.

> [!TIP]
> La distribution au moins une fois combinée à des récepteurs idempotents garantit l'effet exactement une fois.

---

## See Also

- [Événements de Domaine (Domain Events)](../../technical-docs/02-architecture)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/23-infrastructure)
- [Webhooks](../../technical-docs/14-module-integrations)
- [Journaux d'Audit](../../technical-docs/17-module-analytics)

