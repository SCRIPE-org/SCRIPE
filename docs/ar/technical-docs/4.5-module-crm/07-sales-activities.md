# مكتب تنفيذ المبيعات والجدول الزمني للأنشطة

تسجيل تفاعلات المبيعات غير القابل للتعديل، ومكتب التنفيذ، وتفويض مهام المتابعة إلى إدارة العمل دون قيود فعلية بين الوحدات.

يوفر نظام أنشطة المبيعات مساحة عمل متكاملة لمندوبي المبيعات لتوثيق نقاط الاتصال، وتسجيل المكالمات، وجدولة الاجتماعات، وتدوين الملاحظات، وتفويض مهام المتابعة لزملائهم في وحدة إدارة العمل.

## ملكية السجل الزمني والمعيار الأساسي D5/B

يمتلك CRM الملكية الحصرية للسجل الزمني غير القابل للتعديل (crm.crm_sales_activities). وعندما ينتج عن النشاط مهمة متابعة، يتم إنشاؤها في WorkManagement عبر مرجع GUID منطقي دون أي مفاتيح أجنبية فعلية.

| Activity Kind | Business Purpose | WorkManagement Task Delegation |
| --- | --- | --- |
| Call | Outbound or inbound phone touchpoint with decision makers | Creates follow-up call task with due date |
| Meeting | Product demonstration, pitch meeting, or contract negotiation | Creates preparation task or proposal transmittal milestone |
| Email | Direct correspondence, RFP submissions, or quote follow-ups | Generates reminder to track client confirmation |
| Task | Internal commercial operational action items | Directly synchronized to assignee's task backlog |
| Note | Unstructured qualitative context and account observations | Informational audit trail; does not require task creation |

## تصميم مكتب تنفيذ المبيعات وتجربة العرض المزدوج

تم بناؤه بالكامل باستخدام عناصر @core/ui/* ورموز Nexus. يقدم واجهة منقسمة متجاوبة مع سياق العميل على اليسار وشريط الأنشطة الزمني على اليمين مع دعم كامل للكتابة والاتجاه من اليمين لليسار (RTL).

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmSalesActivity.cs -->
```csharp
public class CrmSalesActivity : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    public SalesActivityKind Kind { get; set; }
    public string Subject { get; set; } = null!;
    public string? Description { get; set; }
    public DateTime ActivityDateUtc { get; set; }
    
    // Associations
    public Guid? OpportunityId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? ContactId { get; set; }
    
    // Invariant D5/B: Logical reference to WorkManagement Task
    public Guid? FollowUpTaskId { get; set; }
    
    public Guid LoggedByUserId { get; set; }
    public int? DurationMinutes { get; set; }
    public string? OutcomeNotes { get; set; }
}
```

## مسار تفويض مهام المتابعة إلى إدارة العمل

يحول مخرجات الاجتماعات بسلاسة إلى مهام عمل تشغيلية مع تعيين المسؤولين ومواعيد الاستحقاق وحالات التقدم.

## نقاط نهاية REST للأنشطة والمهام

توفر نقاط نهاية للاستعلام عن السجلات الزمنية، وتسجيل التفاعلات المكتملة، وجدولة مهام المتابعة المفوضة.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

---

## See Also

- [إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات](../../technical-docs/4.5-module-crm)
- [الحسابات التجارية 360](../../technical-docs/4.5-module-crm)
- [دورة حياة الصفقات وسرعة لوحة كانبان](../../technical-docs/4.5-module-crm)
- [بنود العمل ومخططات الحقول المخصصة](../../technical-docs/16-module-work-management)

