# События домена (Domain Events)

Интерфейс IDomainEvent, паттерн Outbox, OutboxInterceptor, OutboxProcessor и надежная доставка событий.

События домена представляют важные происшествия в бизнес-домене. SCRIPE использует паттерн Outbox для гарантии надежной доставки: события сохраняются в той же транзакции БД, что и изменения сущности, и публикуются асинхронно.

## Интерфейс IDomainEvent

Все события домена реализуют этот интерфейс, наследующий INotification от SCRIPE mediator. Это обеспечивает Pub/Sub в рамках одного процесса.

<!-- Core.Domain/Events/IDomainEvent.cs -->
```csharp
/// <summary>
/// Marker interface for domain events. Enables event-driven architecture.
/// Domain events stay domain-pure; the Application layer wraps them for dispatch.
/// </summary>
public interface IDomainEvent
{
    DateTime OccurredOn { get; }
    Guid EventId { get; }
}

public abstract record DomainEvent : IDomainEvent
{
    public DateTime OccurredOn { get; } = DateTime.UtcNow;
    public Guid EventId { get; } = Guid.NewGuid();
}
```

## Поток публикации и обработки

События следуют жизненному циклу из 6 шагов: вызов события, перехват через OutboxInterceptor, сохранение в таблицу OutboxMessage, опрос через OutboxProcessor и публикация.

**Domain Event Flow**

```mermaid
graph LR
    entity(["Entity.RaiseDomainEvent()"])
    interceptor{{"OutboxInterceptor"}}
    %% interceptor: Captures events before SaveChanges
    outbox(["OutboxMessage Table"])
    %% outbox: Persisted in same transaction
    processor(["OutboxProcessor"])
    %% processor: Background job, polls every 5s
    mediator(["AstraFlow mediator Publish"])
    handler(["IDomainEventHandler<T>"])
    %% handler: One or more handlers
    entity -->|"SaveChanges"| interceptor
    interceptor -->|"same DB transaction"| outbox
    outbox -->|"polls unprocessed"| processor
    processor -->|"deserialize & publish"| mediator
    mediator -->|"fan-out"| handler
```

### IDomainEventPublisher

#### Interface

<!-- IDomainEventPublisher.cs -->
```csharp
/// <summary>
/// Abstraction for publishing domain events.
/// Default implementation uses AstraFlow mediator for in-process pub/sub.
/// </summary>
public interface IDomainEventPublisher
{
    Task PublishAsync<TEvent>(TEvent domainEvent, CancellationToken ct = default)
        where TEvent : IDomainEvent;
    Task PublishAllAsync(IEnumerable<IDomainEvent> events, CancellationToken ct = default);
}
```

#### AstraFlow mediator Implementation

<!-- ScripeDomainEventPublisher.cs -->
```csharp
public class ScripeDomainEventPublisher : IDomainEventPublisher
{
    private readonly IPublisher _publisher;

    public ScripeDomainEventPublisher(IPublisher publisher)
        => _publisher = publisher;

    public async Task PublishAsync<TEvent>(TEvent domainEvent, CancellationToken ct)
        where TEvent : IDomainEvent
    {
        var notification = new DomainEventNotification<TEvent>(domainEvent);
        await _publisher.Publish(notification, ct);
    }

    public async Task PublishAllAsync(IEnumerable<IDomainEvent> events, CancellationToken ct)
    {
        foreach (var domainEvent in events)
        {
            var notificationType = typeof(DomainEventNotification<>)
                .MakeGenericType(domainEvent.GetType());
            var notification = Activator.CreateInstance(notificationType, domainEvent);
            if (notification != null)
                await _publisher.Publish(notification, ct);
        }
    }
}
```

#### Handler Interface

<!-- IDomainEventHandler.cs -->
```csharp
/// <summary>
/// Handler for domain events. Implement this to react to domain events.
/// Multiple handlers can subscribe to the same event type.
/// </summary>
public interface IDomainEventHandler<TEvent> :
    INotificationHandler<DomainEventNotification<TEvent>>
    where TEvent : IDomainEvent
{ }
```

## Паттерн Outbox

Паттерн Outbox решает проблему двойной записи (dual-write): как атомарно обновить базу данных И опубликовать событие.

> [!WARNING]
> Паттерн Outbox обеспечивает доставку «как минимум один раз» (at-least-once). Обработчики событий должны быть идемпотентными.

## Аудит зафиксированных изменений сущностей

Снимки аудита изменений сущностей записываются в OutboxMessages владеющего модуля вместе с бизнес-изменением, поэтому откат удаляет и то и другое. Обработчик outbox передаёт снимок в центральное хранилище аудита Identity как минимум один раз. ID события совпадает с ID AuditLog; повторная доставка считается завершённой, только если уже существуют именно этот ID и tenant, даже если у фонового обработчика нет tenant-контекста запроса. Доставка происходит как минимум один раз, а не ровно один; сбои можно повторить.

<!-- Core.Domain/Events/EntityChangeAuditCommittedEvent.cs -->
```csharp
/// <summary>
/// Carries a committed entity-change audit record through the owning module's transactional outbox.
/// The event ID is the deterministic central audit-log ID, making redelivery idempotent.
/// </summary>
public sealed record EntityChangeAuditCommittedEvent(
    Guid EventId,
    DateTime OccurredOn,
    AuditLog AuditLog) : IDomainEvent;
```

### Сущность OutboxMessage

<!-- Core.Infrastructure/Outbox/OutboxMessage.cs -->
```csharp
/// <summary>
/// Represents a domain event persisted in the outbox table.
/// Ensures reliable event delivery even if the app crashes after SaveChanges.
/// </summary>
public class OutboxMessage
{
    public Guid Id { get; set; }
    public string Type { get; set; } = string.Empty;     // Full type name
    public string Content { get; set; } = string.Empty;  // JSON-serialized event
    public DateTime OccurredOnUtc { get; set; }
    public DateTime? ProcessedOnUtc { get; set; }         // null = unprocessed
    public string? Error { get; set; }                    // Error message if failed
    public int RetryCount { get; set; }                   // Number of processing attempts
}
```

### OutboxInterceptor

Перехватчик EF Core SaveChanges, который собирает все события домена и сериализует их в записи OutboxMessage до фиксации транзакции.

<!-- Core.Infrastructure/Outbox/OutboxInterceptor.cs -->
<!-- highlight lines: 16, 17, 18, 19, 29, 30, 31, 32, 33, 34, 37 -->
```csharp
/// <summary>
/// EF Core SaveChanges interceptor that captures domain events
/// and persists them to the Outbox table in the SAME transaction.
/// This guarantees atomicity: entity changes + events are committed together.
/// </summary>
public class OutboxInterceptor : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken ct = default)
    {
        var context = eventData.Context!;

        // 1. Collect all domain events from tracked entities
        var entities = context.ChangeTracker
            .Entries<Entity<Guid>>()
            .Where(e => e.Entity.DomainEvents.Any())
            .ToList();

        var domainEvents = entities
            .SelectMany(e => e.Entity.DomainEvents)
            .ToList();

        // 2. Clear events from entities (prevent re-processing)
        entities.ForEach(e => e.Entity.ClearDomainEvents());

        // 3. Convert domain events → OutboxMessages
        var outboxMessages = domainEvents.Select(evt => new OutboxMessage
        {
            Id = Guid.NewGuid(),
            Type = evt.GetType().AssemblyQualifiedName!,
            Content = JsonSerializer.Serialize(evt, evt.GetType()),
            OccurredOnUtc = DateTime.UtcNow,
        });

        // 4. Add to outbox table (same transaction as entity changes)
        await context.Set<OutboxMessage>().AddRangeAsync(outboxMessages, ct);

        return await base.SavingChangesAsync(eventData, result, ct);
    }
}
```

### OutboxProcessor

Фоновый сервис (BackgroundService), который каждые 5 секунд опрашивает таблицу OutboxMessage на наличие необработанных сообщений.

<!-- Core.Infrastructure/Outbox/OutboxProcessor.cs — Simplified -->
<!-- highlight lines: 16, 17, 18, 19, 20, 31, 34 -->
```csharp
/// <summary>
/// Background service that polls the Outbox table for unprocessed messages
/// and publishes them via AstraFlow mediator. Runs every 5 seconds.
/// </summary>
public class OutboxProcessor : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            using var scope = _serviceScopeFactory.CreateScope();
            var dbContext = scope.ServiceProvider.GetRequiredService<OutboxDbContext>();
            var publisher = scope.ServiceProvider.GetRequiredService<IDomainEventPublisher>();

            // 1. Get unprocessed messages (batch of 20)
            var messages = await dbContext.OutboxMessages
                .Where(m => m.ProcessedOnUtc == null)
                .OrderBy(m => m.OccurredOnUtc)
                .Take(20)
                .ToListAsync(ct);

            foreach (var message in messages)
            {
                try
                {
                    // 2. Deserialize event
                    var type = Type.GetType(message.Type)!;
                    var domainEvent = (IDomainEvent)JsonSerializer
                        .Deserialize(message.Content, type)!;

                    // 3. Publish via AstraFlow mediator
                    await publisher.PublishAsync(domainEvent, ct);

                    // 4. Mark as processed
                    message.ProcessedOnUtc = DateTime.UtcNow;
                }
                catch (Exception ex)
                {
                    message.Error = ex.Message;
                    message.RetryCount++;
                }
            }

            await dbContext.SaveChangesAsync(ct);
            await Task.Delay(TimeSpan.FromSeconds(5), ct);
        }
    }
}
```

### Задание очистки Outbox

Периодическое задание Hangfire ежедневно удаляет обработанные сообщения Outbox старше 7 дней.

<!-- OutboxCleanupJob.cs -->
```csharp
/// <summary>
/// Recurring job that deletes processed outbox messages older than 7 days.
/// Runs daily at 2:00 AM UTC via Hangfire.
/// </summary>
public class OutboxCleanupJob : RecurringJobBase
{
    public override string JobId => "outbox-cleanup";
    public override string CronExpression => "0 2 * * *"; // Daily at 2 AM

    public override async Task ExecuteAsync(CancellationToken ct)
    {
        var cutoff = DateTime.UtcNow.AddDays(-7);
        var deleted = await _dbContext.OutboxMessages
            .Where(m => m.ProcessedOnUtc != null && m.ProcessedOnUtc < cutoff)
            .ExecuteDeleteAsync(ct);

        _logger.LogInformation("Cleaned up {Count} outbox messages", deleted);
    }
}
```

## Резюме архитектуры Outbox

| Component | File | Responsibility |
| --- | --- | --- |
| OutboxMessage | Outbox/OutboxMessage.cs | Entity representing a persisted domain event |
| OutboxInterceptor | Outbox/OutboxInterceptor.cs | EF interceptor — captures events in same transaction |
| OutboxDbContext | Outbox/OutboxDbContext.cs | Dedicated DbContext for the outbox table |
| OutboxProcessor | Outbox/OutboxProcessor.cs | Background service — polls and publishes events |
| OutboxCleanupJob | Outbox/OutboxCleanupJob.cs | Hangfire recurring job — cleans processed messages |
| IDomainEventPublisher | Events/IDomainEventPublisher.cs | Abstraction for publishing domain events |
| ScripeDomainEventPublisher | Events/ScripeDomainEventPublisher.cs | In-process pub/sub via AstraFlow mediator |
| DomainEventNotification | Events/DomainEventNotification.cs | Wrapper to bridge IDomainEvent → INotification |

## Создание пользовательских событий домена

Выполните 3 шага, чтобы добавить новое событие домена в SCRIPE.

### Step 1: 1. Определение события

Создайте запись (record), реализующую IDomainEvent, в директории Domain/Events/.

<!-- Identity.Domain/Events/AdminCreatedEvent.cs -->
```csharp
// 1. Define the event
public record AdminCreatedEvent(
    Guid AdminId,
    string Email,
    string TenantId
) : IDomainEvent;
```

### Step 2: 2. Вызов из обработчика команд

Вызовите entity.RaiseDomainEvent(), затем SaveChangesAsync.

<!-- CreateAdminCommandHandler.cs -->
```csharp
// 2. Raise the event from entity/command handler
public class CreateAdminCommandHandler : ICommandHandler<CreateAdminCommand, Guid>
{
    public async Task<Result<Guid>> Handle(CreateAdminCommand command, CancellationToken ct)
    {
        var admin = new Admin { /* ... */ };
        await _repository.AddAsync(admin, ct);

        // Raise domain event
        admin.RaiseDomainEvent(new AdminCreatedEvent(
            admin.Id, admin.Email, admin.TenantId.ToString()
        ));

        await _repository.SaveChangesAsync(ct);
        // OutboxInterceptor captures the event automatically!
        return Result.Success(admin.Id);
    }
}
```

### Step 3: 3. Создание обработчиков

Реализуйте INotificationHandler<DomainEventNotification>.

<!-- SendWelcomeEmailOnAdminCreated.cs -->
```csharp
// 3. Handle the event (one or more handlers)
public class SendWelcomeEmailOnAdminCreated
    : INotificationHandler<DomainEventNotification>
{
    public async Task Handle(DomainEventNotification notification, CancellationToken ct)
    {
        if (notification.DomainEvent is not AdminCreatedEvent evt) return;

        await _emailService.SendAsync(new EmailMessage
        {
            To = evt.Email,
            Template = "welcome-admin",
            Variables = new { Name = evt.Email }
        });
    }
}
```

## Гарантии надежности

| ✅ С паттерном Outbox | ❌ Без паттерна Outbox |
| --- | --- |
| ✅ Events persisted in same DB transaction as entity changes | ❌ Events published in-memory — lost if app crashes |
| ✅ Survives application crashes — events are in the database | ❌ No guarantee of delivery after SaveChanges |
| ✅ At-least-once delivery guaranteed | ❌ Race condition: DB saved but event publish fails |
| ✅ Automatic retry with configurable retry count | ❌ No retry mechanism for failed handlers |
| ✅ Cleanup job removes old processed messages | ❌ No auditing of which events were processed |
| ✅ Events processed in order (by OccurredOnUtc) | ❌ Order not guaranteed in async scenarios |

---

## See Also

- [Доменная модель (Domain Model)](../../technical-docs/02-architecture)
- [Пайплайн CQRS](../../technical-docs/02-architecture)
- [Архитектура бэкенда](../../technical-docs/02-architecture)

