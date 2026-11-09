# Паттерн Outbox

Сохранение доменных событий в бизнес-транзакции и асинхронная доставка как минимум один раз.

Паттерн Outbox решает проблему двойной записи: сохранение сущности и отправка уведомлений (email, webhooks, синхронизация прав) выполняются в единой транзакции БД.

## Проблема Двойной Записи

Без Outbox сбой между сохранением записи и вызовом внешнего сервиса приводит к рассинхронизации данных. Outbox устраняет этот риск.

## Реализация Outbox в SCRIPE

OutboxInterceptor сериализует доменные события в JSON и вставляет их в таблицу OutboxMessage во время SaveChangesAsync. OutboxProcessor отправляет их асинхронно.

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

## Поток Обработки Outbox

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

## Сущность OutboxMessage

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

## OutboxProcessor — Надежный Диспетчер

OutboxProcessor обрабатывает ожидающие доменные события и сохраняет состояние повтора при ошибке. Для каждой доставки создаётся новая область внедрения зависимостей, поэтому отслеживаемые изменения неудачной доставки не сохранятся во время следующей доставки. Доставка выполняется как минимум один раз: потребители, изменяющие постоянное состояние, должны атомарно сохранить Inbox-квитанцию вместе с бизнес-изменениями; новая область не гарантирует однократную обработку на нескольких узлах.

## Требования к Идемпотентности

OutboxMessage.Id идентифицирует одну доставку события и может служить ключом Inbox-квитанции; он не заменяет ключ идемпотентности бизнес-запроса. Потребитель, изменяющий постоянное состояние, должен сохранить Inbox-квитанцию и бизнес-эффект в одной локальной транзакции.

> [!TIP]
> Outbox доставляет событие как минимум один раз. Идемпотентная обработка и транзакционные Inbox-квитанции предотвращают повторные постоянные эффекты в базе потребителя, но не гарантируют единственную доставку между узлами или единственный эффект у внешнего провайдера.

---

## See Also

- [События домена (Domain Events)](../../technical-docs/02-architecture)
- [Фоновые задачи (Background Jobs)](../../technical-docs/23-infrastructure)
- [Вебхуки](../../technical-docs/14-module-integrations)
- [Журналы аудита](../../technical-docs/17-module-analytics)

