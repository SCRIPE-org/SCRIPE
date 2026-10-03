# إبطال صلاحية الذاكرة المؤقتة

ذاكرة مؤقتة طبقية ICacheService، نمط IInvalidatesCache، اتفاقيات مفاتيح الذاكرة المؤقتة، بنية Redis مع الاحتياط في الذاكرة، وذاكرة HTTP المؤقتة المبنية على ETag.

نظام التخزين المؤقت في SCRIPE هو بنية ثنائية الطبقة: Redis كذاكرة مؤقتة موزعة لعمليات النشر متعددة المثيلات، مع احتياط في الذاكرة لبيئات التطوير والتوقف عن الاتصال. يتم تنسيق جميع عمليات التخزين المؤقت من خلال ICacheService — المعالجات والخدمات لا تتفاعل مع Redis مباشرة أبدًا. إبطال الصلاحية إعلاني: تطبّق الأوامر IInvalidatesCache وتُدرج بادئات مفاتيح الذاكرة المؤقتة التي تبطل صلاحيتها، مع صفر من الكود في CachingBehavior.

## بنية الذاكرة المؤقتة ذات الطبقتين

ICacheService هو نقطة الدخول الوحيدة لجميع عمليات التخزين المؤقت. في الإنتاج، يفوّض إلى RedisCache (ConnectionMultiplexer) مع IMemoryCache كاحتياط إذا كان Redis غير متاح. في التطوير، يُستخدم تطبيق InMemoryOnlyCache دون أي تبعية Redis. يُنسّق سلوك خط أنابيب CachingBehavior قراءات الذاكرة المؤقتة (الموضع 5 في خط الأنابيب — قبل المعالج للاستعلامات) وإبطال صلاحية الذاكرة المؤقتة (مُشغَّل بواسطة IInvalidatesCache على الأوامر).

<!-- ICacheService.cs — The Single Entry Point for All Caching -->
```csharp
public interface ICacheService
{
    Task<T?> GetAsync<T>(string key, CancellationToken ct = default);
    Task SetAsync<T>(string key, T value, TimeSpan? expiry = null, CancellationToken ct = default);
    Task RemoveAsync(string key, CancellationToken ct = default);
    Task RemoveByPrefixAsync(string prefix, CancellationToken ct = default);  // O(N) SCAN+DEL
    Task<T> GetOrSetAsync<T>(string key, Func<Task<T>> factory, TimeSpan? expiry = null, CancellationToken ct = default);
}
```

## اتفاقيات مفاتيح الذاكرة المؤقتة

تتبع مفاتيح الذاكرة المؤقتة تنسيقًا هرميًا صارمًا: {EntityType}:{TenantId}:{Qualifier}. عزل TenantId حيوي — يمنع تسرب الذاكرة المؤقتة بين المستأجرين في الإعداد متعدد المستأجرين. يمكن أن يكون {Qualifier} معرف كيان محدد، أو تجزئة صفحة+مرشح، أو اسم مجموعة منطقية.

| Pattern | Example Key | Use Case |
| --- | --- | --- |
| {EntityType}:{TenantId}:{Id} | Admin:ten_abc123:adm_xyz789 | Single entity GET by ID |
| {EntityType}:{TenantId}:list:{PageHash} | Admin:ten_abc123:list:p1s20 | Paginated list query |
| {EntityType}: | Admin: | Broad invalidation prefix — all Admin cache for all tenants |
| {EntityType}:{TenantId}: | Admin:ten_abc123: | Tenant-scoped invalidation — one tenant's Admin cache |

## IInvalidatesCache — الإبطال الإعلاني

تُعلن الأوامر التي تُعدّل البيانات عن آثار جانبية لإبطال صلاحية الذاكرة المؤقتة من خلال تطبيق IInvalidatesCache. يقرأ CachingBehavior مصفوفة CachePrefixesToInvalidate بعد نجاح المعالج ويستدعي ICacheService.RemoveByPrefixAsync لكل بادئة. هذا يعني أن منطق إبطال الصلاحية يعيش على الأمر — وليس مبعثرًا عبر المعالجات.

<!-- UpdateAdminCommand.cs — Declarative Invalidation -->
```csharp
public record UpdateAdminCommand(
    Guid Id,
    string Name,
    byte[] RowVersion
) : ICommand, IInvalidatesCache
{
    // The CachingBehavior reads this after the handler succeeds.
    // It calls ICacheService.RemoveByPrefixAsync("Admin:") to flush all Admin cache.
    // Pattern: use the entity type prefix to flush all related cache entries atomically.
    public string[] CachePrefixesToInvalidate => ["Admin:"];
}
```

## ذاكرة HTTP المؤقتة المبنية على ETag

تشمل استجابات API لـ GET رأسًا ETag (تجزئة لجسم الاستجابة). يمكن للعملاء إرسال If-None-Match: {etag} في الطلبات اللاحقة؛ إذا لم يتغير جسم الاستجابة، يُرجع الخادم 304 Not Modified بدون جسم. هذا يقلل بشكل كبير من عرض النطاق الترددي للبيانات المُستطلَعة بشكل متكرر. يتم التعامل مع توليد ETag بواسطة مرشح الإجراءات ETagFilter المسجل عالميًا.

> [!TIP]
> تعمل ETags بشكل مستقل عن تخزين Redis المؤقت. قد تُرجع ضربة ذاكرة Redis المؤقتة لا تزال 200 إذا لم يُرسل العميل If-None-Match. أفضل أداء يأتي من الجمع بين الاثنين: يقلل Redis من حسابات الخلفية، وتقلل ETags من نقل الشبكة. العملاء الذين ينفذون كليهما يحصلون على التجربة المثلى.

> [!WARNING]
> يستخدم إبطال صلاحية بادئة الذاكرة المؤقتة SCAN + DEL في Redis، وهو O(N) حيث N هو عدد المفاتيح المطابقة. تجنب البادئات واسعة النطاق للغاية (مثل بادئة واحدة تغطي ملايين المفاتيح) في سيناريوهات الإنتاجية العالية. استخدم بادئات خاصة بنوع الكيان لإبقاء الإبطال محدودًا وسريعًا.

---

## See Also

- [وظائف الخلفية (Background Jobs)](../../technical-docs/23-infrastructure)
- [مسار CQRS](../../technical-docs/02-architecture)
- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)

