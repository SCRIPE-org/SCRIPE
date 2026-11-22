# 大师进阶：跨模块契约与 AstraFlow 领域事件

自治微服务架构：利用逻辑 GUID 引用、事务性发件箱（Outbox）及幂等事件消费者实现模块间彻底解耦。

跨模块边界的物理外键会破坏架构自治并阻碍微服务拆分。在本进阶课中，您将学会使用逻辑 GUID 引用解耦模块，并通过 AstraFlow 发件箱表发布事务性领域事件。

**大师进阶：跨模块契约与 AstraFlow 领域事件**

#### Execute Primary Step

```bash
$ scripe new-event Invoicing InvoicePaid
自治微服务架构：利用逻辑 GUID 引用、事务性发件箱（Outbox）及幂等事件消费者实现模块间彻底解耦。
```

#### Run Quality Gate

```bash
$ scripe check --quick
自治微服务架构：利用逻辑 GUID 引用、事务性发件箱（Outbox）及幂等事件消费者实现模块间彻底解耦。
```

## 大师进阶：跨模块契约与 AstraFlow 领域事件

### Step 1: 大师进阶：跨模块契约与 AstraFlow 领域事件

自治微服务架构：利用逻辑 GUID 引用、事务性发件箱（Outbox）及幂等事件消费者实现模块间彻底解耦。

<!-- Step 1: Logical Reference -->
```csharp
public class Match : AuditableEntity
{
    // Logical cross-module reference to Venue module
    public Guid LogicalVenueId { get; set; }
}
```

### Step 2: 大师进阶：跨模块契约与 AstraFlow 领域事件

自治微服务架构：利用逻辑 GUID 引用、事务性发件箱（Outbox）及幂等事件消费者实现模块间彻底解耦。

<!-- Step 2: Raise Domain Event -->
```bash
match.AddDomainEvent(new MatchScheduledEvent(match.Id, match.LogicalVenueId, match.ScheduledAt));
await _repository.UpdateAsync(match, ct);
```

### Step 3: 大师进阶：跨模块契约与 AstraFlow 领域事件

自治微服务架构：利用逻辑 GUID 引用、事务性发件箱（Outbox）及幂等事件消费者实现模块间彻底解耦。

<!-- Step 3: Idempotent Consumer -->
```csharp
public class MatchScheduledConsumer : INotificationHandler<MatchScheduledEvent>
{
    public async Task Handle(MatchScheduledEvent notification, CancellationToken ct)
    {
        // Idempotent venue reservation logic
    }
}
```

> [!NOTE]
> **大师进阶：跨模块契约与 AstraFlow 领域事件**
> 
> 自治微服务架构：利用逻辑 GUID 引用、事务性发件箱（Outbox）及幂等事件消费者实现模块间彻底解耦。

---

## See Also

- [大师进阶：端到端模块生成全流程](../../technical-docs/27-tutorials/tut-masterclass)
- [大师进阶：多数据库迁移与信封加密实战](../../technical-docs/27-tutorials/tut-masterclass)
- [大师进阶：Studio 画布上的可视化关系建模](../../technical-docs/27-tutorials/tut-masterclass)

