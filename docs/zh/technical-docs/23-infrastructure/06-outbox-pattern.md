# 事务性发件箱模式 (Outbox Pattern)

通过 EF Core OutboxInterceptor、OutboxMessage 消息表与 OutboxProcessor 后台任务，保障领域事件的 Exactly-Once 可靠投递。

Outbox 模式彻底解决双写不一致难题：将领域实体变更与副作用派发（邮件、Webhook、权限同步）统一纳入同一个数据库原子事务中。

## 分布式双写不一致难题

如果先存数据库后调用外部服务，网络中断将导致数据状态不一致。Outbox 模式将事件先写入数据库发件箱表，确保事务一致性。

## SCRIPE Outbox 核心实现

OutboxInterceptor 在 SaveChangesAsync 拦截事件并序列化为 JSON 存入 OutboxMessage。后台任务 OutboxProcessor 异步执行扫描并调度发布。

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

## Outbox 模式事件流转图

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

## OutboxMessage 实体定义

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

## OutboxProcessor — 可靠消息派发器

OutboxProcessor 每 30 秒轮询一次，批量获取待派发消息并通过 IMediator.Publish 发布，自动进行指数重试与失败告警。

## 幂等性设计准则

OutboxMessage.Id 作为全局唯一幂等键。所有领域事件处理器均必须实现幂等，防止重试过程中的重复处理。

> [!TIP]
> OutboxProcessor 保证 At-Least-Once 投递语义，结合消费端的幂等控制，即可达成最终的 Exactly-Once 处理保证。

---

## See Also

- [领域事件 (Domain Events)](../../technical-docs/02-architecture)
- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)
- [Webhooks](../../technical-docs/14-module-integrations)
- [审计日志](../../technical-docs/17-module-analytics)

