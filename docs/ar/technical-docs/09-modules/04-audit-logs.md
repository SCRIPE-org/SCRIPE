# سجلات التدقيق

تتبع شامل للعمليات مع عنوان IP الخاص بالمستخدم وأنواع الإجراءات وسجلات التغيير والتخزين المقاوم للتلاعب.

استمرار سجلات المعاملات المقاومة للتلاعب التي تلتقط حالة العميل وحمولات التعديل وسياق الطلب والاستجابة الكامل.

## بنية AuditBehavior

يعمل AuditBehavior لكل أمر (وليس الاستعلامات) في الموضع 6 من خط الأنابيب، مباشرة قبل المعالج. يلتقط الطلب عبر تسلسل JSON ويُستمر إدخال AuditLog بشكل متزامن في نفس معاملة قاعدة البيانات مثل طفرة الكيان. هذا يضمن الذرية — يلتزم سجل التدقيق وتغيير الكيان معًا أو يتراجعان معًا.

<!-- Core.Application/Behaviors/AuditBehavior.cs -->
```csharp
// Pipeline position 6 — runs for commands only (not queries)
public class AuditBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : ICommand
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        // Serialize BEFORE calling handler (payload is the request state)
        var payload = JsonSerializer.Serialize(request);

        var auditLog = new AuditLog
        {
            CommandName = typeof(TRequest).Name,
            Payload = payload,
            UserId = _currentUser.Id,
            TenantId = _currentUser.TenantId,
            IpAddress = _httpContextAccessor.HttpContext?.Connection.RemoteIpAddress?.ToString(),
            UserAgent = _httpContextAccessor.HttpContext?.Request.Headers.UserAgent,
        };

        await _auditLogRepository.AddAsync(auditLog, ct);
        // Saved in same transaction as the entity mutation
        var response = await next();
        return response;
    }
}
```

## كيان AuditLog

كيان AuditLog للإضافة فقط. يرث من BaseEntity (وليس AuditableEntity) لتجنب دورات التدقيق التكرارية. تُخزَّن الحمولة كـ JSON متسلسل لإمكانية البحث في النص الكامل. يُحدّد CommandName اسم فئة أمر CQRS.

<!-- Identity.Domain/Entities/AuditLog.cs -->
```csharp
// Inherits BaseEntity only — NOT AuditableEntity (prevents recursive audit loops)
public class AuditLog : BaseEntity
{
    public string CommandName { get; set; } = string.Empty;  // e.g. "CreateAdminCommand"
    public string Payload { get; set; } = string.Empty;      // Serialized command JSON
    public Guid? UserId { get; set; }                        // Null for system operations
    public Guid? TenantId { get; set; }                      // Null for super-admin ops
    public Guid? EntityId { get; set; }                      // Entity affected (if applicable)
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

<!-- Identity.Infrastructure/Persistence/EntityConfigurations/AuditLogConfiguration.cs -->
```csharp
public class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.ToTable("AuditLogs");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.CommandName).HasMaxLength(256).IsRequired();
        builder.Property(x => x.Payload).HasColumnType("nvarchar(max)");  // SQL Server
        builder.Property(x => x.IpAddress).HasMaxLength(64);
        builder.Property(x => x.UserAgent).HasMaxLength(512);

        // Composite index for the most common query pattern
        builder.HasIndex(x => new { x.TenantId, x.CreatedAt });
        // Partial index for EntityId lookups
        builder.HasIndex(x => x.EntityId);
    }
}
```

## البحث في سجلات التدقيق

يكشف AuditLogsController عن نقطة GET مع صفحات مع مرشحات لـ EntityId وCommandName وUserId وTenantId ونطاق التاريخ. تُفرز النتائج تنازليًا بـ CreatedAt. يستخدم الجدول فهرسًا مركبًا على (TenantId, CreatedAt) وفهرسًا جزئيًا على EntityId لأداء استعلام مثالي.

| Filter Parameter | Type | Description |
| --- | --- | --- |
| entityId | string (encrypted) | Filter by entity affected |
| commandName | string | Filter by CQRS command class name |
| userId | string (encrypted) | Filter by acting user |
| tenantId | string (encrypted) | Filter by tenant (super-admin only) |
| from | ISO 8601 date | CreatedAt >= from |
| to | ISO 8601 date | CreatedAt <= to |
| page | int (default: 1) | Pagination page number |
| pageSize | int (max: 100) | Results per page |

## سياسة الاحتفاظ

تعمل AuditLogCleanupJob قابلة للتهيئة يوميًا وتحذف إدخالات AuditLog الأقدم من فترة الاحتفاظ المهيأة بشكل دائم. فترة الاحتفاظ الافتراضية هي 90 يومًا لإصدارات الشركات القياسية. يمكن لإصدارات Enterprise تهيئة ما يصل إلى 7 سنوات. ستزيل طلبات مسح البيانات الخاصة بـ GDPR البيانات على مستوى الكيان لكن ستحتفظ بإدخالات سجل التدقيق مع إخفاء هوية بيانات الحمولة.

> [!NOTE]
> تنظيف سجل التدقيق هو حذف كامل — لا يوجد سلة مهملات لسجلات التدقيق. تأكد من أن فترة الاحتفاظ تتوافق مع متطلبات تنظيمية في نطاق ولايتك القضائية (مثل GDPR المادة 17، SOC 2) قبل تهيئة نافذة احتفاظ قصيرة.

---

## See Also

- [المراقبة الأمنية](../../technical-docs/09-modules)
- [سلة المهملات](../../technical-docs/09-modules)
- [مسار CQRS](../../technical-docs/02-architecture)

