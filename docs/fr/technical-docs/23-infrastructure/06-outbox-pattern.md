# Modèle Outbox

Persistance des événements de domaine dans la transaction métier, puis distribution asynchrone avec une livraison au moins une fois.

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

OutboxProcessor traite les événements de domaine en attente et enregistre l’état de nouvelle tentative en cas d’échec. Chaque livraison reçoit un nouveau scope d’injection de dépendances : les changements suivis par une livraison échouée ne peuvent donc pas être enregistrés par une livraison ultérieure. La livraison est au moins une fois ; les consommateurs qui modifient un état persistant doivent enregistrer un reçu Inbox dans la même transaction que leurs changements métier. Ce scope ne garantit pas un traitement unique entre plusieurs hôtes.

## Exigences d'Idempotence

OutboxMessage.Id identifie une livraison d'événement et peut servir de clé à un reçu Inbox ; il ne remplace pas une clé d'idempotence de requête métier. Un consommateur qui modifie un état durable doit enregistrer son reçu Inbox et son effet métier dans la même transaction locale.

> [!TIP]
> La livraison reste au moins une fois. Des traitements idempotents et des reçus Inbox transactionnels peuvent éviter des effets durables en double dans la base du consommateur, mais ne garantissent pas une livraison unique entre hôtes ni un effet unique chez un fournisseur externe.

---

## See Also

- [Événements de Domaine (Domain Events)](../../technical-docs/02-architecture)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/23-infrastructure)
- [Webhooks](../../technical-docs/14-module-integrations)
- [Journaux d'Audit](../../technical-docs/17-module-analytics)

