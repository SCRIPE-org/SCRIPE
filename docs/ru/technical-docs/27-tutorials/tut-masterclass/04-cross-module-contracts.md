# Мастер-класс: Межмодульные контракты и события AstraFlow

Автономная микросервисная архитектура: разделение модулей с помощью логических GUID, транзакционной Outbox и идемпотентных потребителей событий.

Физические внешние ключи между модулями разрушают автономность. В этом мастер-классе вы научитесь связывать модули через логические GUID и события AstraFlow.

**Мастер-класс: Межмодульные контракты и события AstraFlow**

#### Execute Primary Step

```bash
$ scripe new-event Invoicing InvoicePaid
Автономная микросервисная архитектура: разделение модулей с помощью логических GUID, транзакционной Outbox и идемпотентных потребителей событий.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Автономная микросервисная архитектура: разделение модулей с помощью логических GUID, транзакционной Outbox и идемпотентных потребителей событий.
```

## Мастер-класс: Межмодульные контракты и события AstraFlow

### Step 1: Мастер-класс: Межмодульные контракты и события AstraFlow

Автономная микросервисная архитектура: разделение модулей с помощью логических GUID, транзакционной Outbox и идемпотентных потребителей событий.

<!-- Step 1: Logical Reference -->
```csharp
public class Match : AuditableEntity
{
    // Logical cross-module reference to Venue module
    public Guid LogicalVenueId { get; set; }
}
```

### Step 2: Мастер-класс: Межмодульные контракты и события AstraFlow

Автономная микросервисная архитектура: разделение модулей с помощью логических GUID, транзакционной Outbox и идемпотентных потребителей событий.

<!-- Step 2: Raise Domain Event -->
```bash
match.AddDomainEvent(new MatchScheduledEvent(match.Id, match.LogicalVenueId, match.ScheduledAt));
await _repository.UpdateAsync(match, ct);
```

### Step 3: Мастер-класс: Межмодульные контракты и события AstraFlow

Автономная микросервисная архитектура: разделение модулей с помощью логических GUID, транзакционной Outbox и идемпотентных потребителей событий.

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
> **Мастер-класс: Межмодульные контракты и события AstraFlow**
> 
> Автономная микросервисная архитектура: разделение модулей с помощью логических GUID, транзакционной Outbox и идемпотентных потребителей событий.

---

## See Also

- [Мастер-класс: Сквозная генерация модулей](../../technical-docs/27-tutorials/tut-masterclass)
- [Мастер-класс: Мульти-БД миграции и конвертное шифрование](../../technical-docs/27-tutorials/tut-masterclass)
- [Мастер-класс: Визуальное реляционное моделирование на холсте Studio](../../technical-docs/27-tutorials/tut-masterclass)

