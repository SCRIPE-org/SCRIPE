# Главная Книга Двойной Записи и План Счетов

Неизменяемый журнал проводок, строгое равенство дебета и кредита, обособленный учет тенантов.

Главная книга фиксирует все хозяйственные операции со строгим математическим балансом дебета и кредита.

> [!NOTE]
> **Инвариант Нулевой Суммы**
> 
> Каждая проводка строго соблюдает базовое правило бухучета: сумма Дебетов строго равна сумме Кредитов.

## Структура Плана Счетов

Стандартная группировка: Активы (1000), Обязательства (2000), Капитал (3000), Выручка (4000) и Расходы (5000).

## Математика Баланса Двойной Записи

Непреложный закон: разность между суммой дебета и кредита всегда равна нулю.

<!-- src/Modules/Finance/Finance.Domain/Entities/JournalEntry.cs -->
```csharp
public sealed class JournalEntry : TenantAggregateRoot
{
    private readonly List<JournalLine> _lines = new();
    public IReadOnlyCollection<JournalLine> Lines => _lines.AsReadOnly();
    public DateTimeOffset PostedAtUtc { get; private set; }
    public string TransactionReference { get; private set; } = string.Empty;

    public Result ValidateBalancing()
    {
        var sumDebits = _lines.Where(l => l.EntryType == EntryType.Debit).Sum(l => l.Amount);
        var sumCredits = _lines.Where(l => l.EntryType == EntryType.Credit).Sum(l => l.Amount);

        if (sumDebits != sumCredits)
            return Result.Failure($"Ledger out of balance: Debits={sumDebits}, Credits={sumCredits}");

        return Result.Success();
    }
}
```

## Неизменяемый Журнал Проводок

Финансовые записи не подлежат редактированию или удалению.

---

## See Also

- [Финансы и многоканальные расчеты](../../technical-docs/07-module-finance)
- [Счета Клиентам и Учет Поступлений](../../technical-docs/07-module-finance)
- [Многосторонние Расчеты и Сплитование Выручки](../../technical-docs/07-module-finance)

