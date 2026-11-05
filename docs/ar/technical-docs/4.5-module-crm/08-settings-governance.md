# حوكمة إعدادات CRM المزدوجة ومحرك العملات المتعددة

معمارية تكوين مزدوجة توحد حوكمة المستأجر مع التفضيلات الشخصية للمستخدم، ومحرك تتبع أسعار الصرف ثلاثي القيم.

يوفر محرك إعدادات CRM نموذج ضبط ثنائي الطبقات: تحدد إعدادات حوكمة المستأجر السياسات التجارية والعملة الأساسية ومعايير التحقق للمؤسسة ككل؛ بينما تتيح تفضيلات المستخدم لممثلي المبيعات تخصيص عملة العرض وطريقة عرض اللوحة وكثافة البطاقات وإشعارات التنبيه.

## معمارية الإعدادات المزدوجة: نطاق المستأجر مقابل المستخدم

فصل نظيف بين التحكم المؤسسي والإنتاجية الفردية؛ تخضع إعدادات المستأجر لإشراف المديرين فقط (crm.pipelines.manage)، في حين تقتصر تفضيلات المستخدم على حساب مندوب المبيعات المصادق عليه.

| Settings Tier | Storage Entity | Target Audience | Authorization & Scope |
| --- | --- | --- | --- |
| Tenant Governance | crm.crm_tenant_settings | Entire Organization | crm.pipelines.manage (Commercial Directors & Admins). Controls base currency, FX rates, and exit policies. |
| User Presentation | crm.crm_user_preferences | Individual Sales Rep | crm.leads.read / crm.opportunities.read (Personalized display currency, board density, and notifications). |

## معمارية اللقطة اللحظية لمحرك أسعار الصرف ثلاثي القيم

لضمان السلامة المالية عبر الصفقات الدولية، تسجل الوحدة ثلاث قيم لكل معاملة: المبلغ وعملة المعاملة الأصلية، والمبلغ المحول بالعملة الأساسية، ولقطة سعر الصرف اللحظية الدقيقة مع توقيت UTC.

| Component | Field / Type | Financial Invariant & Purpose |
| --- | --- | --- |
| Original Transaction | EstimatedAmount (decimal) + CurrencyCode (string) | The contractually agreed currency and amount entered by the sales representative (e.g. SAR 6,120,000). |
| Base Converted Value | BaseAmount (decimal) | Standardized pipeline valuation computed against tenant's base currency (e.g. USD 1,632,000) for cross-deal rollups. |
| Audit Snapshot | FxRate (decimal) + FxTimestampUtc (DateTime) | Immutable exchange rate snapshot recorded at transaction time, immune to historical currency market fluctuations. |

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmOpportunity.cs -->
```csharp
// Triple-Value Multi-Currency FX Snapshot Architecture
public decimal EstimatedAmount { get; set; }
public string CurrencyCode { get; set; } = "SAR";

public decimal BaseEstimatedAmount { get; set; }
public decimal FxConversionRate { get; set; } = 1.0m;
public DateTime FxRateSnapshotUtc { get; set; } = DateTime.UtcNow;
```

## نقاط نهاية الإعدادات والعقود البرمجية REST

نقاط نهاية موحدة للاسترجاع المتكامل، وتعديلات الحوكمة للمؤسسة، وتحديثات تفضيلات العرض الشخصية.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/settings | [crm.leads.read] | Retrieve unified CRM settings payload containing tenant governance settings, custom FX rates, and user preferences. |
| PUT | /api/v1/crm/settings/tenant | [crm.pipelines.manage] | Update organization-wide governance rules, tenant base currency, exchange rates, and validation policies. |
| PUT | /api/v1/crm/settings/user | [crm.leads.read] | Persist individual sales rep preferences (display currency, default board layout, compact view, notifications). |

---

## See Also

- [إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات](../../technical-docs/4.5-module-crm)
- [استوديو إدارة مسار المبيعات الافتراضي للمستأجر](../../technical-docs/4.5-module-crm)
- [دورة حياة الصفقات وسرعة لوحة كانبان](../../technical-docs/4.5-module-crm)

