# Patrón Outbox

Garantía de entrega de eventos de dominio exactamente una vez mediante EF Core OutboxInterceptor, tabla OutboxMessage y trabajo en segundo plano OutboxProcessor.

El patrón Outbox resuelve el problema de la doble escritura: persistir una entidad y emitir efectos secundarios (emails, webhooks, permisos) de forma atómica en una sola transacción.

## El Problema de la Doble Escritura

Sin el patrón Outbox, un fallo entre la persistencia y la llamada al servicio externo deja el sistema incoherente. El patrón garantiza consistencia transaccional absoluta.

## Implementación de Outbox en SCRIPE

El OutboxInterceptor intercepta eventos de dominio en SaveChangesAsync, los serializa a JSON e inserta en OutboxMessage en la misma transacción. OutboxProcessor los despacha de forma asíncrona.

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

## Flujo del Patrón Outbox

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

## Entidad OutboxMessage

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

## OutboxProcessor — El Despachador Confiable

OutboxProcessor se ejecuta cada 30 segundos, despachando mensajes no procesados a través de IMediator.Publish con reintentos exponenciales.

## Requisitos de Idempotencia

OutboxMessage.Id actúa como clave de idempotencia. Todos los manejadores que procesen eventos despachados deben ser idempotentes.

> [!TIP]
> OutboxProcessor garantiza entrega al menos una vez; la idempotencia de los manejadores proporciona la semántica de exactamente una vez.

---

## See Also

- [Eventos de Dominio (Domain Events)](../../technical-docs/02-architecture)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/23-infrastructure)
- [Webhooks](../../technical-docs/14-module-integrations)
- [Registros de Auditoría](../../technical-docs/17-module-analytics)

