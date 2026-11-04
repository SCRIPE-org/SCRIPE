# الحسابات التجارية 360

رؤية موحدة 360 درجة للعملاء التجاريين وربط المنظمات العالمية في PartyKernel وتجميع قيم الصفقات والمؤشرات المالية.

تمثل الحسابات التجارية الكيانات القانونية والشركات الراعية والاتحادات والأندية الشريكة. بدلاً من تكرار البيانات التنظيمية، يحتفظ نظام CRM بمرجع منطقي (CrmAccountPartyRef) إلى كيانات المنظمات في PartyKernel، مضيفاً معايير العلاقة التجارية ومسؤولي الحسابات والصفقات النشطة والقيمة التاريخية.

## التكامل مع PartyKernel ومعمارية الطرف الموحد

التزاماً بالمعيار D5/B، لا يكرر CRM الأسماء القانونية أو المعرفات الضريبية أو أرقام السجلات التجارية. تعمل PartyKernel كمصدر وحيد للحقيقة للهوية، بينما يدير CRM العلاقة التجارية وتراكم قيم الصفقات والتفاعل.

| Attribute / Concept | System of Record | CRM Role & Responsibility |
| --- | --- | --- |
| Party Identity (PartyId) | PartyKernel (Party) | Logical GUID reference; immutable organization identity. |
| Legal Name & Registration | PartyKernel (PartyOrganization) | PartyKernel owns company registration, legal names, and tax identifiers. |
| Account Classification | CRM (CrmAccountPartyRef) | Enterprise, Mid-Market, SME, Federation, or Partner Club. |
| Commercial Ownership | CRM (OwnerUserId, OwnerTeamId) | D4/B record ownership and assignment for sales representatives. |
| Pipeline Value Rollup | CRM (Computed Aggregate) | Sum of estimated amount for open vs won opportunities. |
| Interaction History | CRM (CrmSalesActivity) | Chronological timeline of touchpoints with this legal entity. |

## كيان CrmAccountPartyRef وإسقاطات 360

يجمع جذر تجميع الحساب بين مرجع الطرف المنطقي والبيانات التجارية وحسابات القيمة الدائمة ومنح ملكية السجلات.

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmAccountPartyRef.cs -->
```csharp
public class CrmAccountPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Organization).
    /// </summary>
    public Guid PartyId { get; set; }
    
    public string AccountNameSnapshot { get; set; } = null!;
    public string? CommercialSector { get; set; }
    public string? AccountTier { get; set; } // Tier 1, Strategic, Enterprise, Standard
    
    public Guid? OwnerUserId { get; set; }
    public Guid? OwnerTeamId { get; set; }
    
    public decimal TotalWonRevenue { get; set; }
    public int ActiveOpportunitiesCount { get; set; }
}
```

## أمان السجلات D4/B وحجب الحقول المالية FLS

يرى مندوبو المبيعات فقط الحسابات المخصصة لهم أو لفرقهم، بينما يصل المديرون عبر منح CrmRecordManagerGrant الصريحة. يتم حجب القيم المالية عند عدم امتلاك صلاحية العرض المالي.

## نقاط نهاية وعقود REST للحسابات

توفر بحثاً مفهرساً في الدليل، وعرض التفاصيل الشاملة 360، وإنشاء حسابات تجارية، وإدارة الملكية.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/accounts | [crm.accounts.read] | List commercial accounts with search, sector, and ownership filtering under D4/B visibility |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Get full 360-degree commercial profile including active deals, contacts, and FLS figures |
| POST | /api/v1/crm/accounts | [crm.accounts.create] | Register a new commercial account referencing an existing PartyKernel organization |
| PUT | /api/v1/crm/accounts/{id} | [crm.accounts.update] | Update commercial classification, tier, or ownership assignment |

---

## See Also

- [إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات](../../technical-docs/4.5-module-crm)
- [سياق جهات الاتصال وأصحاب المصلحة](../../technical-docs/4.5-module-crm)
- [دورة حياة الصفقات وسرعة لوحة كانبان](../../technical-docs/4.5-module-crm)
- [وحدة نواة الأطراف (Party Kernel)](../../technical-docs/10-module-party-kernel)

