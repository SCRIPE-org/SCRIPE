# مكتب تنفيذ المبيعات والجدول الزمني

تسجيل زمني لتفاعلات المبيعات غير القابل للتعديل، ومكتب تنفيذ المبيعات، وتفويض مهام إدارة العمل دون قيود فيزيائية عبر الوحدات.

يمنح نظام الأنشطة لممثلي المبيعات بيئة عمل متكاملة لتوثيق نقاط الاتصال، وتسجيل المكالمات، وجدولة الاجتماعات، وتدوين الملاحظات، وتفويض مهام المتابعة القابلة للتنفيذ إلى أعضاء الفريق في وحدة إدارة العمل.

## ملكية الجدول الزمني غير القابل للتعديل والمعيار D5/B

تمتلك إدارة علاقات العملاء جدول تدقيق التفاعلات الزمني (crm.crm_sales_activities). وعندما ينتج عن النشاط عنصر متابعة، تُنشأ المهمة في وحدة إدارة العمل عبر مراجع GUID منطقية دون أي قيود مفاتيح أجنبية فعلية.

| Activity Kind | Business Purpose | WorkManagement Task Delegation |
| --- | --- | --- |
| Call | Outbound or inbound phone touchpoint with decision makers | Creates follow-up call task with due date |
| Meeting | Product demonstration, pitch meeting, or contract negotiation | Creates preparation task or proposal transmittal milestone |
| Email | Direct correspondence, RFP submissions, or quote follow-ups | Generates reminder to track client confirmation |
| Task | Internal commercial operational action items | Directly synchronized to assignee's task backlog |
| Note | Unstructured qualitative context and account observations | Informational audit trail; does not require task creation |

## تخطيط مكتب التنفيذ وتجربة العرض المقسم

صُمم بنسبة 100% باستخدام عناصر @core/ui/* ورموز تصميم Nexus. يوفر واجهة مقسمة تفاعلية تعرض سياق العميل على اليمين والجدول الزمني للتفاعلات على اليسار، مع دعم كامل للاتجاه من اليمين لليسار (RTL).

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

## مسار تفويض مهام المتابعة في إدارة العمل

يحول بنود عمل الاجتماعات بسلاسة إلى مهام عمل تشغيلية قابلة للتتبع مع تعيين المسؤولين وتواريخ الاستحقاق ومراجع الحالة ثنائية الاتجاه.

## نقاط نهاية الأنشطة وتسجيل التفاعلات REST

توفر نقاط نهاية للاستعلام عن السجل الزمني للكيانات، وتسجيل التفاعلات المكتملة، وجدولة مهام المتابعة المفوضة.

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

