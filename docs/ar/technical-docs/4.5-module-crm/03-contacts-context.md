# سياق جهات الاتصال وأصحاب المصلحة

إدارة أصحاب المصلحة بربط هويات الأشخاص في PartyKernel بالحسابات التجارية مع أدوار الاتصال وهيكل التأثير.

يمكن سياق جهات الاتصال فرق العمل التجارية من ربط الأفراد وصناع القرار ومديري المشتريات بالحسابات التجارية. يشير كل سجل (CrmContactPartyRef) إلى شخص قانوني في PartyKernel مع الاحتفاظ بالمسميات الوظيفية وصلاحيات القرار وقنوات الاتصال.

## مراجع الأشخاص القانونية وسياق التواصل

من خلال فصل هوية الشخص في PartyKernel عن دوره التجاري في CRM، تحتفظ جهات الاتصال بهويات موحدة عبر عدة حسابات أو عقود دون تباين في المزامنة.

| Role Category | Description | Commercial Authority |
| --- | --- | --- |
| Primary Commercial Contact | Default liaison for quotes, scheduling, and notifications | Operational / Day-to-Day |
| Economic Decision Maker | Authorized to approve contracts, pricing, and capital outlays | Executive / Budget Authority |
| Technical / Athletic Evaluator | Reviews facility specifications, pitch surfaces, and academy schedules | Operational Evaluator |
| Procurement / Billing Liaison | Coordinates purchase orders, tax receipts, and payment settlements | Financial / Administrative |

## كيان CrmContactPartyRef وقواعد الارتباط

يفرض جهة اتصال تجارية رئيسية واحدة لكل حساب، والتحقق من صحة البريد والهاتف، والتأكد من وجود الطرف في PartyKernel قبل الربط.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmContactPartyRef.cs -->
```csharp
public class CrmContactPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Person).
    /// </summary>
    public Guid PartyId { get; set; }
    
    /// <summary>
    /// Optional parent Commercial Account.
    /// </summary>
    public Guid? AccountId { get; set; }
    
    public string ContactNameSnapshot { get; set; } = null!;
    public string? JobTitle { get; set; }
    public string? Department { get; set; }
    public bool IsPrimaryContact { get; set; }
    
    public string? DirectEmail { get; set; }
    public string? DirectPhone { get; set; }
}
```

## نقاط نهاية REST لجهات الاتصال

واجهة كاملة لإنشاء جهات الاتصال وربطها بالحسابات وتبديل التعيين الرئيسي وجلب نقاط الاتصال السياقية.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/contacts | [crm.contacts.read] | List contacts with account, job title, and keyword filtering under D4/B visibility |
| GET | /api/v1/crm/contacts/{id} | [crm.contacts.read] | Retrieve contact details, account associations, and recent interaction timeline |
| POST | /api/v1/crm/contacts | [crm.contacts.create] | Create and link a contact profile referencing a verified PartyKernel Person party |
| PUT | /api/v1/crm/contacts/{id} | [crm.contacts.update] | Update job title, primary commercial contact flag, or communication channels |

---

## See Also

- [إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات](../../technical-docs/4.5-module-crm)
- [الحسابات التجارية 360](../../technical-docs/4.5-module-crm)
- [وحدة نواة الأطراف (Party Kernel)](../../technical-docs/10-module-party-kernel)

