# سياق جهات الاتصال وأصحاب المصلحة

إدارة أصحاب المصلحة مع ربط الأشخاص في PartyKernel بالحسابات التجارية مع أدوار التواصل وسلطة القرار.

يمكن سياق جهات الاتصال فرق المبيعات من ربط الأفراد وأصحاب القرار والمديرين الرياضيين ومسؤولي المشتريات بالحسابات التجارية. يشير كل سجل (CrmContactPartyRef) إلى شخص قانوني في PartyKernel مع الاحتفاظ بالمسميات الوظيفية وسلطات اتخاذ القرار وخيارات التواصل الخاصة بالمستأجر.

## مراجع الأشخاص الموحدة وسياق التواصل

من خلال فصل هوية الشخص في PartyKernel عن سياق الدور التجاري في CRM، يحتفظ الأفراد بهوية شخصية واحدة عبر مختلف الحسابات أو العقود دون تعارض في تزامن البيانات.

| Role Category | Description | Commercial Authority |
| --- | --- | --- |
| Primary Commercial Contact | Default liaison for quotes, scheduling, and notifications | Operational / Day-to-Day |
| Economic Decision Maker | Authorized to approve contracts, pricing, and capital outlays | Executive / Budget Authority |
| Technical / Athletic Evaluator | Reviews facility specifications, pitch surfaces, and academy schedules | Operational Evaluator |
| Procurement / Billing Liaison | Coordinates purchase orders, tax receipts, and payment settlements | Financial / Administrative |

## كيان CrmContactPartyRef وقواعد الاقتران

يفرض جهة اتصال تجارية رئيسية واحدة لكل حساب، والتحقق من صحة البريد والهاتف، والتحقق المنطقي من هوية الطرف قبل الربط.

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

## نقاط نهاية جهات الاتصال وسطح الاستعلام

واجهة برمجية كاملة لإنشاء جهات الاتصال، وربطها بالحسابات، وتبديل الصفة الرئيسية، واسترجاع بيانات التواصل السياقية.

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

