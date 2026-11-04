# دورة متقدمة: عقود الوحدات المتعددة وأحداث AstraFlow

بنية الخدمات المصغرة المستقلة: فك ارتباط الوحدات بالمعرفات المنطقية GUID، ورسائل صندوق الصادر المعاملاتية، ومستهلكي الأحداث ذوي الاستجابة الموحدة.

تدمر المفاتيح الأجنبية الفعلية عبر حدود المونوليث النمطي استقلالية الأنظمة وتمنع استخراج الخدمات المصغرة مستقبلاً. في هذه الدورة، ستتعلم كيفية ربط الوحدات المستقلة باستخدام معرفات GUID المنطقية، ونشر أحداث النطاق في صندوق صادر AstraFlow، وبناء مستهلكين معصومين من التكرار.

**دورة متقدمة: عقود الوحدات المتعددة وأحداث AstraFlow**

#### Execute Primary Step

```bash
$ scripe new-event Invoicing InvoicePaid
بنية الخدمات المصغرة المستقلة: فك ارتباط الوحدات بالمعرفات المنطقية GUID، ورسائل صندوق الصادر المعاملاتية، ومستهلكي الأحداث ذوي الاستجابة الموحدة.
```

#### Run Quality Gate

```bash
$ scripe check --quick
بنية الخدمات المصغرة المستقلة: فك ارتباط الوحدات بالمعرفات المنطقية GUID، ورسائل صندوق الصادر المعاملاتية، ومستهلكي الأحداث ذوي الاستجابة الموحدة.
```

## دورة متقدمة: عقود الوحدات المتعددة وأحداث AstraFlow

### Step 1: دورة متقدمة: عقود الوحدات المتعددة وأحداث AstraFlow

بنية الخدمات المصغرة المستقلة: فك ارتباط الوحدات بالمعرفات المنطقية GUID، ورسائل صندوق الصادر المعاملاتية، ومستهلكي الأحداث ذوي الاستجابة الموحدة.

<!-- Step 1: Logical Reference -->
```csharp
public class Match : AuditableEntity
{
    // Logical cross-module reference to Venue module
    public Guid LogicalVenueId { get; set; }
}
```

### Step 2: دورة متقدمة: عقود الوحدات المتعددة وأحداث AstraFlow

بنية الخدمات المصغرة المستقلة: فك ارتباط الوحدات بالمعرفات المنطقية GUID، ورسائل صندوق الصادر المعاملاتية، ومستهلكي الأحداث ذوي الاستجابة الموحدة.

<!-- Step 2: Raise Domain Event -->
```bash
match.AddDomainEvent(new MatchScheduledEvent(match.Id, match.LogicalVenueId, match.ScheduledAt));
await _repository.UpdateAsync(match, ct);
```

### Step 3: دورة متقدمة: عقود الوحدات المتعددة وأحداث AstraFlow

بنية الخدمات المصغرة المستقلة: فك ارتباط الوحدات بالمعرفات المنطقية GUID، ورسائل صندوق الصادر المعاملاتية، ومستهلكي الأحداث ذوي الاستجابة الموحدة.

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
> **دورة متقدمة: عقود الوحدات المتعددة وأحداث AstraFlow**
> 
> بنية الخدمات المصغرة المستقلة: فك ارتباط الوحدات بالمعرفات المنطقية GUID، ورسائل صندوق الصادر المعاملاتية، ومستهلكي الأحداث ذوي الاستجابة الموحدة.

---

## See Also

- [دورة متقدمة: إنشاء وحدة متكاملة من البداية للنهاية](../../technical-docs/27-tutorials/tut-masterclass)
- [دورة متقدمة: ترحيلات قواعد البيانات المتعددة وتشفير المظروف](../../technical-docs/27-tutorials/tut-masterclass)
- [دورة متقدمة: النمذجة العلائقية المرئية على لوحة الاستوديو](../../technical-docs/27-tutorials/tut-masterclass)

