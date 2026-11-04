# 领域事件 (Domain Events)

IDomainEvent 接口、发件箱模式 (Outbox Pattern)、OutboxInterceptor、OutboxProcessor 以及可靠的事件投递。

领域事件代表业务领域中发生的重大事件。SCRIPE 使用发件箱模式 (Outbox Pattern) 来保证事件的可靠投递 —— 事件与实体变更在同一个数据库事务中持久化，并由后台处理器异步发布。

## IDomainEvent 接口

所有领域事件都实现 IDomainEvent 接口，该接口继承自 SCRIPE mediator 的 INotification。这使得进程内能够实现发布/订阅 (Pub/Sub) 模型。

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

## 发布与处理流程

领域事件遵循 6 步生命周期：触发事件 -> 拦截器捕获 -> 作为 OutboxMessage 持久化 -> 后台轮询 -> 反序列化 -> 通过 SCRIPE mediator 发布。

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

## 发件箱模式 (Outbox Pattern)

发件箱模式解决了双写 (dual-write) 问题：如何原子性地更新数据库并同时发布事件。通过将事件与业务变更放在同一事务中，确保事件永不丢失。

> [!WARNING]
> 发件箱模式提供“至少一次” (at-least-once) 投递，而不是“恰好一次” (exactly-once)。因此，事件处理程序必须是幂等的。

## 已提交实体变更的审计

实体变更审计快照与业务修改一起写入所属模块的 OutboxMessages 表，因此回滚会同时撤销两者。Outbox 处理器至少一次将快照投递到 Identity 中央审计存储。事件 ID 与 AuditLog ID 相同；只有在该 ID 和对应租户都已存在时，重复投递才会被视为完成，即使后台处理器没有租户查询上下文也是如此。投递语义是至少一次而非恰好一次，失败仍可重试。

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

### OutboxMessage 实体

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

### OutboxInterceptor (发件箱拦截器)

它是一个 EF Core SaveChanges 拦截器，在事务提交前运行。它收集被追踪实体的所有领域事件，并将其序列化为 OutboxMessage 记录加入上下文中。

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

### OutboxProcessor (发件箱处理器)

这是一个后台服务 (BackgroundService)，每 5 秒轮询一次 OutboxMessage 表。它批量处理事件并通过 SCRIPE mediator 发布。失败的事件将进行重试。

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

### 发件箱清理任务

一个 Hangfire 周期性任务，每天凌晨 2:00 UTC 运行，删除 7 天前已处理的发件箱消息，防止表无限增长。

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

## 发件箱架构总结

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

## 创建自定义领域事件

遵循以下 3 个步骤将新的领域事件添加到 SCRIPE。

### Step 1: 1. 定义事件

在模块的 Domain/Events/ 目录中创建实现 IDomainEvent 的 Record。

<!-- Identity.Domain/Events/AdminCreatedEvent.cs -->
```csharp
// 1. Define the event
public record AdminCreatedEvent(
    Guid AdminId,
    string Email,
    string TenantId
) : IDomainEvent;
```

### Step 2: 2. 从命令处理程序触发

在命令处理程序中调用 entity.RaiseDomainEvent()，然后调用 SaveChangesAsync。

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

### Step 3: 3. 创建事件处理程序

实现 INotificationHandler<DomainEventNotification> 来响应事件。多个处理程序可订阅同一事件进行各种副作用处理。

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

## 可靠性保证

| ✅ 使用发件箱模式 | ❌ 不使用发件箱模式 |
| --- | --- |
| ✅ Events persisted in same DB transaction as entity changes | ❌ Events published in-memory — lost if app crashes |
| ✅ Survives application crashes — events are in the database | ❌ No guarantee of delivery after SaveChanges |
| ✅ At-least-once delivery guaranteed | ❌ Race condition: DB saved but event publish fails |
| ✅ Automatic retry with configurable retry count | ❌ No retry mechanism for failed handlers |
| ✅ Cleanup job removes old processed messages | ❌ No auditing of which events were processed |
| ✅ Events processed in order (by OccurredOnUtc) | ❌ Order not guaranteed in async scenarios |

---

## See Also

- [领域模型 (Domain Model)](../../technical-docs/02-architecture)
- [CQRS 管道](../../technical-docs/02-architecture)
- [后端架构](../../technical-docs/02-architecture)

