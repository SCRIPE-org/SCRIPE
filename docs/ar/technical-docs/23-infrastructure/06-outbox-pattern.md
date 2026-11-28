# نمط Outbox

كيف تحفظ SCRIPE أحداث المجال ضمن معاملة العمل ثم ترسلها بشكل غير متزامن بدلالة التسليم مرة واحدة على الأقل.

يحل نمط Outbox مشكلة الكتابة المزدوجة: كيف تحفظ كيانًا وتُرسل أثرًا جانبيًا (بريد إلكتروني، webhook، مزامنة أذونات) بشكل ذري دون المخاطرة بإرسال الأثر الجانبي حتى لو تراجعت معاملة قاعدة البيانات؟ يستخدم تطبيق SCRIPE اعتراض EF Core لالتقاط أحداث المجال في جدول OutboxMessage في نفس معاملة قاعدة البيانات مثل طفرة الكيان. ثم تُرسلها خلفية OutboxProcessor بشكل غير متزامن.

## مشكلة الكتابة المزدوجة

بدون نمط Outbox، قد يحفظ معالج نموذجي الكيان ثم يستدعي خدمة بريد إلكتروني. إذا نجح استدعاء البريد الإلكتروني لكن فشلت معاملة قاعدة البيانات (أو العكس)، يكون النظام في حالة غير متسقة. يحل نمط Outbox هذا بجعل ثبات الحدث جزءًا من معاملة الكيان — إذا فشلت المعاملة، يتراجع الحدث أيضًا. إذا نجحت المعاملة، الحدث مضمون الإرسال في نهاية المطاف.

## تطبيق SCRIPE للـ Outbox

OutboxInterceptor في SCRIPE هو EF Core ISaveChangesInterceptor. قبل اكتمال SaveChangesAsync، يقرأ جميع أحداث المجال المعلقة من الكيانات المتتبعة، ويسلسلها إلى JSON، ويدرجها كسجلات OutboxMessage في نفس استدعاء SaveChanges، ويمسح الأحداث من الكيانات. ينفذ OutboxProcessor (IAutoRegisteredJob يعمل كل 30 ثانية) الرسائل غير المعالجة ويرسلها عبر IMediator.Publish.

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

## تدفق نمط Outbox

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

## كيان OutboxMessage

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

## OutboxProcessor — المُرسّل الموثوق

يرسل OutboxProcessor أحداث المجال المعلّقة ويسجل حالة إعادة المحاولة عند الفشل. يحصل كل تسليم لحدث مجال على نطاق جديد من حقن الاعتماديات، لذلك لا يمكن حفظ التغييرات المتتبعة من تسليم فاشل بواسطة التسليم التالي. دلالة التسليم هي مرة واحدة على الأقل: يجب على المستهلك الذي يغيّر حالة دائمة أن يحفظ إيصال Inbox مع تغييرات العمل داخل المعاملة نفسها؛ ولا يوفر هذا النطاق ضمان التنفيذ مرة واحدة عبر عدة مضيفين.

## متطلبات الثبات (Idempotency)

يحدد OutboxMessage.Id عملية تسليم حدث واحدة ويمكن استخدامه كمفتاح لإيصال Inbox؛ لكنه لا يحل محل مفتاح ثبات طلب العمل. يجب على المستهلك الذي يغيّر حالة دائمة حفظ إيصال Inbox وأثر العمل في المعاملة المحلية نفسها. تظل الآثار الخارجية مثل البريد الإلكتروني مرة واحدة على الأقل ما لم يوفر المزود الخارجي عقد ثبات خاصاً به.

> [!TIP]
> يضمن OutboxProcessor التسليم مرة واحدة على الأقل. يمكن للمعالجات الثابتة وإيصالات Inbox المعاملة أن تمنع تكرار الآثار الدائمة داخل قاعدة بيانات المستهلك، لكنها لا تضمن تسليماً مرة واحدة عبر المضيفين أو أثراً خارجياً مرة واحدة بالضبط. صمّم كل معالج لتحمل إعادة التسليم.

---

## See Also

- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/23-infrastructure)
- [خطافات الويب](../../technical-docs/14-module-integrations)
- [سجلات التدقيق](../../technical-docs/17-module-analytics)

