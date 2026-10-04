# نمط Outbox

كيف تضمن SCRIPE إرسال أحداث المجال مرة واحدة بالضبط باستخدام EF Core OutboxInterceptor وجدول OutboxMessage وخلفية OutboxProcessor.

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

يعمل OutboxProcessor كل 30 ثانية. يجلب دفعة من سجلات OutboxMessage غير المعالجة (مرتبة حسب CreatedAt)، ويُرسل كل منها عبر IMediator.Publish، ويُعلم عمليات الإرسال الناجحة بـ ProcessedAt = DateTime.UtcNow. تزيد عمليات الإرسال الفاشلة عداد Retries. الرسائل التي تتجاوز 5 محاولات تُعلَّم كفاشلة وتُسجّل في قابلية الملاحظة. يستخدم المعالج التزامن التفاؤلي (CompareExchange في Redis) لمنع الإرسال المزدوج في عمليات النشر متعددة المثيلات.

## متطلبات الثبات (Idempotency)

OutboxMessage.Id (GUID مولّد عند وقت الحدث) هو مفتاح الثبات. يجب أن يكون كل INotificationHandler الذي يعالج الأحداث المُرسَلة عبر الـ outbox ثابتًا — تحقق مما إذا كانت العملية قد طُبّقت بالفعل قبل إعادة تطبيقها. في الممارسة العملية، معظم المعالجات ثابتة بطبيعتها (مثل كتابة قيمة كُتبت بالفعل لا يكون لها تأثير إضافي). للعمليات غير الثابتة (مثل إرسال بريد إلكتروني)، خزّن OutboxMessageId في جدول processed-events وتخطّاها إذا كانت موجودة.

> [!TIP]
> يضمن OutboxProcessor التسليم مرة واحدة على الأقل، وليس مرة واحدة بالضبط. تأتي الدلالة الدقيقة من معالجات الأحداث الثابتة. دائمًا صمّم المعالجات لتكون آمنة للتشغيل مرتين. هذا مهم بشكل خاص لمعالج SubscriptionChangedEvent الخاص بـ Entitlements الذي يزامن الأذونات — المزامنة المزدوجة آمنة (ثابتة)، بينما الشحن المزدوج لن يكون كذلك.

---

## See Also

- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/23-infrastructure)
- [خطافات الويب](../../technical-docs/14-module-integrations)
- [سجلات التدقيق](../../technical-docs/17-module-analytics)

