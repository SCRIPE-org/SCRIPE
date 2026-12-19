# دورة حياة الصفقات وسرعة لوحة كانبان

محرك الصفقات التجارية الشامل، القواعد الثابتة الخمس للمسار (PD-1..PD-5)، التزامن عبر RowVersion، حجب FLS، ولوحة كانبان الداعمة للوصول.

تعد الصفقات محرك الإيرادات الرئيسي لـ SCRIPE CRM، حيث تمثل الفرص المؤهلة التي تتحرك عبر دورة بيع قابلة للتكوين. يضمن المحرك انتقالاً خادمياً صارماً، وبوابات تحقق، وتسعيراً ثلاثي القيم للعملات، واستعادة دقيقة عند إعادة الفتح، ولوحة كانبان متطورة.

## القواعد الثابتة الخمس لمسار الصفقات (PD-1 إلى PD-5)

تتحقق سلوكيات AstraFlow من كل تعديل على الصفقات مقابل القواعد الأساسية: PD-1 بوابة التحقق غير القابلة للتجاوز؛ PD-2 التقدم عبر الرسم الموجه؛ PD-3 الاحتفاظ بالمرحلة عند إعادة الفتح؛ PD-4 نتائج الإغلاق المنفصلة؛ PD-5 محرك الصرف ثلاثي القيم.

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Directed Transition Graph Progression | Stage transitions must follow configured directed transitions in the active pipeline workflow, obeying stage exit validator gates and forward/backward path rules. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Triple-Value Multi-Currency FX Engine | Deals track Original Amount + Currency, Converted Base Amount, and FxRateSnapshot. Aggregates and kanban headers compute standardized Base Currency rollups. |

## تزامن RowVersion بترميز Base64 وحجب الحقول FLS خادمياً

يمنع فقدان التحديثات بين ممثلي المبيعات المتزامنين باستخدام رموز RowVersion بحجم 16 بايت. ولممثلي المبيعات الذين يفتقرون لصلاحيات الاطلاع المالي، تُحجب الأرقام كقيم فارغة مع مؤشرات الحقول المحجوبة.

<!-- src/Modules/CRM/CRM.Application/Opportunities/Services/OpportunityFlsProjector.cs -->
```csharp
// Server-Side Field-Level Security (FLS) Financial Projection
public static OpportunityDto ProjectWithFls(CrmOpportunity opp, bool canViewFinancials)
{
    return new OpportunityDto
    {
        Id = opp.Id,
        Title = opp.Title,
        StageKey = opp.StageKey,
        EstimatedAmount = canViewFinancials ? opp.EstimatedAmount : null,
        BaseEstimatedAmount = canViewFinancials ? opp.BaseEstimatedAmount : null,
        CurrencyCode = opp.CurrencyCode,
        CanViewFinancials = canViewFinancials,
        MaskedFieldKeys = canViewFinancials ? [] : ["EstimatedAmount", "BaseEstimatedAmount"],
        RowVersion = Convert.ToBase64String(opp.RowVersion)
    };
}
```

## معمارية لوحة كانبان التفاعلية فائقة السرعة

صُممت باستخدام Vite + TanStack Router وعناصر نظام التصميم @core/ui/*. تدعم التنقل الكامل بلوحة المفاتيح وفق WCAG 2.1 AA، وحركة متفائلة للصفقات، وتجميع قيم العملات في ترويسة الأعمدة، وتراجعاً فورياً عند الفشل.

| Kanban Capability | Implementation Pattern | User Experience Impact |
| --- | --- | --- |
| Base Currency Header Rollup | Multi-currency sum formatted with converted base total (e.g. USD 2.7M / SAR 6.1M -> Base USD 4.3M) | Gives commercial directors instant aggregate pipeline visibility across international currencies. |
| Dynamic Board Columns | Columns dynamically map to workflow stages or grouped status categories | Adapts seamlessly whether the pipeline has 3 simple stages or 8 specialized enterprise stages. |
| Optimistic Movement & Rollback | Instant UI position update with automatic revert if server-side validator gate fails | Provides lightning-fast user experience while maintaining absolute server validation integrity. |
| WCAG 2.1 AA Keyboard Traversal | Space/Enter pick, arrow key traversal between columns, Esc cancellation | 100% accessible to assistive technologies without requiring a mouse. |

## نقاط نهاية الصفقات وأوامر دورة الحياة

واجهة برمجية متكاملة تشمل تقديم المراحل، ونتائج الإغلاق (فوز/خسارة/استبعاد)، وإعادة الفتح المحددة، والاستعلامات المجمعة للوحة كانبان.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List opportunities with pagination, search, status filter, and FLS masking |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create commercial opportunity with currency code and initial stage |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.advance] | Advance or regress stage according to active pipeline transitions and exit validators |
| POST | /api/v1/crm/opportunities/{id}/close | [crm.opportunities.close] | Terminate deal as ClosedWon, ClosedLost, or ClosedDisqualified |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.manage] | Restore closed deal to its exact pre-closure stage stored in LastActiveStageKey |

---

## See Also

- [إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات](../../technical-docs/4.5-module-crm)
- [استوديو إدارة مسار المبيعات الافتراضي للمستأجر](../../technical-docs/4.5-module-crm)
- [استوديو مسار العمل ثنائي الأبعاد ومحرك المسار الديناميكي](../../technical-docs/4.5-module-crm)
- [حوكمة إعدادات CRM المزدوجة ومحرك العملات المتعددة](../../technical-docs/4.5-module-crm)

