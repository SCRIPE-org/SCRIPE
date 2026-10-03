# سياسات الاحتفاظ بالبيانات

تحديد فترات الاحتفاظ بالبيانات وإجراءات انتهاء الصلاحية الآلية (حذف أو إخفاء هوية) للامتثال للمادة 5(1)(ه) من GDPR.

تحدد سياسات الاحتفاظ بالبيانات المدة التي يجب فيها الاحتفاظ بفئات محددة من البيانات وما يحدث عند انتهاء فترة الاحتفاظ. تطبق SCRIPE هذه السياسات تلقائياً عبر مهام الخلفية.

> [!WARNING]
> **تحذير من الإجراءات غير القابلة للإلغاء**
> 
> يؤدي تنفيذ سياسة الاحتفاظ إلى حذف السجلات منتهية الصلاحية أو إخفاء هويتها نهائيًا. يجب مراجعة السياسات بدقة قبل تمكين التنفيذ الآلي.

## مسار تقييم سياسة الاحتفاظ

يمسح محرك الاحتفاظ الآلي جداول قاعدة البيانات بانتظام، ويقيم عمر السجلات مقابل حدود الاحتفاظ المحددة.

```mermaid
graph TD
    trigger(["مُشغّل المجدول"])
    %% trigger: مهمة خلفية دورية تُطلق تقييم سياسات استبقاء البيانات.
    fetch(["جلب السياسات"])
    %% fetch: استعلام سياسات الاستبقاء النشطة وملفات الولاية القضائية للمستأجر.
    loop{{"مكرر الدفعات"}}
    %% loop: التكرار على الكيانات المنتهية صلاحيتها في دفعات معاملية آمنة.
    execution(["تنفيذ الاحتفاظ"])
    %% execution: مسار تدقيق لإجراء الإتلاف
    anonymizers(["محرك إخفاء الهوية"])
    %% anonymizers: تطبيق التشفير أو التعمية العشوائية على البيانات الشخصية الحساسة.
    destruct(["عامل الإتلاف"])
    %% destruct: تنفيذ الحذف النهائي المتتالي للسجلات التي تجاوزت فترة الاستبقاء القصوى.
    complete(["إتمام الدورة"])
    %% complete: إنهاء حالة التنفيذ وتحديث المؤشرات وتحرير أقفال التزامن.
    audit(["سجل التدقيق المحمي"])
    %% audit: إلحاق إيصال تنفيذ غير قابل للتلاعب بسجل تدقيق الامتثال.
    trigger -->|"المشغل إلى جلب السياسات"| fetch
    fetch -->|"السياسات إلى مكرر الدفعات"| loop
    loop -->|"الدفعة إلى التنفيذ"| execution
    execution -->|"التنفيذ إلى إخفاء الهوية"| anonymizers
    anonymizers -->|"إخفاء الهوية إلى الإتلاف"| destruct
    destruct -->|"الإتلاف إلى إتمام الدورة"| complete
    complete -->|"الإتمام إلى سجل التدقيق"| audit
```

## إجراءات انتهاء الصلاحية

عند انتهاء فترة الاحتفاظ، تطبق SCRIPE أحد إجراءين:

| نوع الإجراء | الوصف | حالات الاستخدام الرئيسية |
| --- | --- | --- |
| Hard Delete | مسح السجلات المطابقة وتوابعها نهائياً من وحدات التخزين الفيزيائية. | الحذف الإلزامي نظاماً، الملفات المؤقتة، جلسات العمل المنتهية. |
| Soft Delete | وسم السجلات كغير نشطة واستبعادها من الاستعلامات مع حفظ تاريخها. | سجلات الأعمال المحمية بطلب احتجاز قانوني أو إلغاء تفعيل المستخدمين. |
| Anonymize | استبدال البيانات الشخصية برموز مجهولة مع الإبقاء على مؤشرات التقارير. | المعاملات المالية، أحداث التحليلات، سجلات الطلبات، دفاتر الفوترة. |

## تسجيل خدمة سياسة الاحتفاظ

تسجيل مقيمي الاحتفاظ المخصصين وجدولة مهام Hangfire الدورية للتنفيذ التلقائي.

<!-- RetentionEnforcementJob.cs -->
```csharp
public class RetentionEnforcementJob : IAutoRegisteredJob
{
    public string JobId => "compliance-retention-enforcement";
    public string CronExpression => "0 2 * * *"; // Run daily at 2 AM

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var policies = await _dbContext.RetentionPolicies
            .Where(p => p.IsActive)
            .ToListAsync(ct);
            
        foreach (var policy in policies)
        {
            var execution = new RetentionExecution { PolicyId = policy.Id };
            try
            {
                var affectedCount = await _retentionExecutor.ExecutePolicyAsync(policy, ct);
                execution.Status = ExecutionStatus.Completed;
                execution.RecordsAffected = affectedCount;
            }
            catch (Exception ex)
            {
                execution.Status = ExecutionStatus.Failed;
                execution.ErrorMessage = ex.Message;
            }
            await _dbContext.RetentionExecutions.AddAsync(execution, ct);
        }
        await _dbContext.SaveChangesAsync(ct);
    }
}
```

## نموذج بيانات الاحتفاظ

قواعد احتفاظ قابلة للتكوين تحدد الكيانات المستهدفة، وفترات الاحتفاظ بالأيام، وإجراءات التخلص (إخفاء الهوية أو التطهير النهائي).

| اسم الحقل | نوع البيانات | تحديد فترات الاحتفاظ بالبيانات وإجراءات انتهاء الصلاحية الآلية (حذف أو إخفاء هوية) للامتثال للمادة 5(1)(ه) من GDPR. |
| --- | --- | --- |
| TenantId | Guid | مساحة عمل المستأجر المالكة لقاعدة سياسة الاستبقاء. |
| RegulationProfileId | Guid | ملف الولاية القضائية المنظم لسياسة الاستبقاء هذه. |
| Name | String | الاسم الوصفي لسياسة الاستبقاء. |
| Description | String? | المبرر التشغيلي التفصيلي ونطاق سياسة الاستبقاء. |
| Category | Enum | فئة البيانات المستهدفة الخاضعة لجدول الاستبقاء هذا. |
| RetentionDays | Int32 | المدة الافتراضية للاستبقاء بالأيام قبل تطبيق الإجراء. |
| MinRetentionDays | Int32 | الحد الأدنى لفترة الاحتفاظ الإلزامية نظاماً قبل إجازة الحذف. |
| MaxRetentionDays | Int32 | الحد الأقصى المسموح به للتخزين وفق مبدأ تقييد التخزين في اللائحة. |
| ExpiryAction | String | الإجراء الآلي عند الانتهاء (حذف نهائي، حذف ناعم، أو إخفاء الهوية). |
| NextEvaluationAt | DateTime | الطابع الزمني المجدول للتشغيل الآلي التالي لتقييم السياسة. |
| IsActive | Boolean | ما إذا كانت سياسة الاستبقاء نشطة وتنفذها عمليات الخلفية. |

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | سرد كافة سياسات وجداول الاستبقاء المكونة للمستأجر. | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | تحديث أيام الاستبقاء أو إجراءات انتهاء الصلاحية أو حالة التفعيل. | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | استرجاع سجلات تنفيذ الاستبقاء التاريخية وأعداد السجلات المعالجة. | AdminOnly | `compliance_retention.view` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/18-module-compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/23-infrastructure)

