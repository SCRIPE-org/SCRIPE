# 事务性发件箱模式 (Outbox Pattern)

在业务事务中保存领域事件，并以至少一次语义异步投递。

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

OutboxProcessor 处理待发送的领域事件，并在失败时记录重试状态。每次领域事件投递都会使用新的依赖注入作用域，因此失败投递中跟踪的更改不会由后续投递保存。投递语义是至少一次：修改持久状态的消费者仍须在同一事务中原子保存 Inbox 收据和业务更改；新的作用域不保证多主机间只处理一次。

## 幂等性设计准则

OutboxMessage.Id 标识一次事件投递，可作为 Inbox 回执键；它不能替代业务请求幂等键。修改持久状态的消费者应在同一本地事务中保存 Inbox 回执和业务效果。

> [!TIP]
> Outbox 至少投递一次。幂等处理和事务性 Inbox 回执可避免消费者数据库中的重复持久化效果，但不保证跨主机只投递一次，也不保证外部服务只产生一次效果。

---

## See Also

- [领域事件 (Domain Events)](../../technical-docs/02-architecture)
- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)
- [Webhooks](../../technical-docs/14-module-integrations)
- [审计日志](../../technical-docs/17-module-analytics)

