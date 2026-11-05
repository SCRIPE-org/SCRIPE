# استوديو إدارة مسار المبيعات الافتراضي للمستأجر

حوكمة المراحل الديناميكية (1..N)، وترتيب التباديل المتتالية، وبوابات شروط الخروج، وفحوصات إمكانية الوصول قبل العرض.

يمنح استوديو إدارة المسار للمديرين المصرح لهم (crm.pipelines.manage) التحكم في مسار مبيعات المستأجر مع إنفاذ قواعد السلامة لحماية الصفقات النشطة من تلف البيانات.

## حوكمة مراحل المسار الديناميكية (1..N) ومعماريتها

مسارات المبيعات في SCRIPE CRM ديناميكية بالكامل؛ حيث يمكن للمستأجرين البدء بمرحلتين بسيطتين (مثل الاستكشاف -> التحويل) أو التوسع إلى مسارات مؤسسية متعددة المراحل مع بوابات تأهيل متخصصة.

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| solution_fit | Solution Fit / ملاءمة الحل | 50% | Technical evaluation & requirements alignment |
| proposal | Proposal / تقديم العرض | 70% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 85% | Contract legal review & procurement negotiations |
| closing | Closing / الإغلاق | 95% | Final signatory execution & fulfillment handoff |

## ترتيب التباديل المتتالية وبوابة الوصول المسبق لمرحلة العرض

يمكن للمديرين إعادة ترتيب المراحل، لكن يجب أن يشكل الترتيب تبديلاً متتالياً من 1 إلى N. ويجب أن تسبق مرحلة تقديم العرض دائماً مراحل الاستكشاف أو التأهيل لضمان نضج الصفقة.

<!-- src/Modules/CRM/CRM.Application/Pipelines/Commands/UpdateDefaultPipelineCommandHandler.cs -->
```csharp
// Validation 1: Contiguous Permutation Sort Order (1..N)
var sortOrders = request.Stages.Select(s => s.SortOrder).OrderBy(x => x).ToList();
var expectedContiguous = Enumerable.Range(1, request.Stages.Count).ToList();
if (!sortOrders.SequenceEqual(expectedContiguous))
    return Result.Fail("pipeline_stages_order_must_be_contiguous_permutation");

// Validation 2: Transition Integrity & Reachability
var stageKeySet = request.Stages.Select(s => s.Key).ToHashSet();
foreach (var transition in request.Transitions)
{
    if (!stageKeySet.Contains(transition.FromStageKey) || !stageKeySet.Contains(transition.ToStageKey))
        return Result.Fail("pipeline_transition_references_unknown_stage");
}

// Validation 3: Pre-Proposal Reachability Gate
var proposalStage = request.Stages.FirstOrDefault(s => s.Key == "proposal");
if (proposalStage != null)
{
    var hasPrecedingDiscoveryOrQualification = request.Stages
        .Any(s => s.SortOrder < proposalStage.SortOrder && s.Key is "discovery" or "qualification" or "solution_fit");
    if (!hasPrecedingDiscoveryOrQualification)
        return Result.Fail("pipeline_proposal_must_be_preceded_by_qualification");
}
```

## نقاط نهاية ضبط مسار المبيعات REST

نقاط نهاية لاسترجاع تعريف المسار وتحديثات المسار ثنائية المراحل في قاعدة بيانات PostgreSQL.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's default commercial pipeline definition with all active stages, transitions, and column mappings |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, win probabilities, and exit validators |
| POST | /api/v1/crm/pipelines/validate | [crm.pipelines.manage] | Validate pipeline graph consistency, directed edge connectivity, and gate rules prior to commit |

---

## See Also

- [إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات](../../technical-docs/4.5-module-crm)
- [استوديو مسار العمل ثنائي الأبعاد ومحرك المسار الديناميكي](../../technical-docs/4.5-module-crm)
- [دورة حياة الصفقات وسرعة لوحة كانبان](../../technical-docs/4.5-module-crm)
- [حوكمة إعدادات CRM المزدوجة ومحرك العملات المتعددة](../../technical-docs/4.5-module-crm)

