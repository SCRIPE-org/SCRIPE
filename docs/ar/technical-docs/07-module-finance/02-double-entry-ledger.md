# دفتر الأستاذ بالقيد المزدوج ودليل الحسابات

دفتر يومية محاسبي غير قابل للتعديل، توازن المدين والدائن، وقيود دفاتر المستأجرين.

يسجل دفتر الأستاذ العام جميع المعاملات المالية مع توازن حسابي صارم بين المدين والدائن.

> [!NOTE]
> **صفرية الفارق التوازني الحتمي**
> 
> يفرض كل قيد يومية المعادلة المحاسبية الأساسية: إجمالي المدين يجب أن يساوي تمامًا إجمالي الدائن.

## هيكل شجرة الحسابات المحاسبية

هيكل قياسي: الأصول (1000)، الخصوم (2000)، حقوق الملكية (3000)، الإيرادات (4000)، والمصروفات (5000).

## رياضيات تطابق القيد المزدوج

فرض المعادلة الرياضية الصارمة: مجموع المدين مطروحًا منه مجموع الدائن يساوي صفرًا.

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

## سجل اليومية غير القابل للمسح

سجلات اليومية المالية غير قابلة للتعديل أو الحذف، وأي تسوية تتطلب قيدًا عاكسًا.

---

## See Also

- [المالية وتسويات المدفوعات](../../technical-docs/07-module-finance)
- [فواتير العملاء وتتبع المدفوعات](../../technical-docs/07-module-finance)
- [تسويات الأطراف المتعددة وتوزيع الإيرادات](../../technical-docs/07-module-finance)

