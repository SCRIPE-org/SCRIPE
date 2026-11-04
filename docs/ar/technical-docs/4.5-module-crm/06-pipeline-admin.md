# استوديو إدارة مسار المبيعات الافتراضي للمستأجر

حوكمة المسار الافتراضي الواحد للمستأجر، وحصانة المراحل الخمس الأساسية، والترتيب التبادلي 1..5، وبوابة الوصول لمرحلة العرض.

يمنح استوديو إدارة المسار للمسؤولين المصرح لهم (crm.pipelines.manage) التحكم في تدفق مبيعاتهم مع تطبيق قواعد تكامل صارمة تحمي الصفقات النشطة من أخطاء التكوين.

## قانون المسار الافتراضي الواحد وحصانة المراحل الأساسية

يمتلك كل مستأجر مساراً افتراضياً واحداً نشطاً بالضبط (key = 'default'). المراحل الخمس الأساسية (discovery, qualification, proposal, negotiation, closing) ثابتة لا يمكن حذفها أو تغيير مفاتيحها لضمان اتساق التقارير.

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| proposal | Proposal / تقديم العرض | 60% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 80% | Contract legal review & procurement |
| closing | Closing / الإغلاق | 90% | Final signatory execution |

## ترتيب المراحل التبادلي وبوابة الوصول المسبق لمرحلة العرض

يمكن للمسؤولين إعادة ترتيب المراحل، ولكن يجب أن يشكل الترتيب تسلسلاً تبادلياً متصلاً من 1 إلى 5. كما تشترط القواعد أن تسبق مرحلة العرض دائماً إحدى مراحل الاستكشاف أو التأهيل أو ملاءمة الحل.

<!-- src/Modules/CRM/CRM.Application/Pipelines/Commands/UpdateDefaultPipelineCommandHandler.cs -->
```csharp
// Validation 1: Canonical 5-Stage Set Immutability
var expectedKeys = new HashSet<string> { "discovery", "qualification", "proposal", "negotiation", "closing" };
var incomingKeys = request.Stages.Select(s => s.Key).ToHashSet();
if (!expectedKeys.SetEquals(incomingKeys))
    return Result.Fail("pipeline_stages_canonical_set_immutable");

// Validation 2: Contiguous 1..5 Permutation Sort Order
var sortOrders = request.Stages.Select(s => s.SortOrder).OrderBy(x => x).ToList();
if (!sortOrders.SequenceEqual(new[] { 1, 2, 3, 4, 5 }))
    return Result.Fail("pipeline_stages_order_must_be_contiguous_permutation");

// Validation 3: Pre-Proposal Reachability Gate
var proposalOrder = request.Stages.First(s => s.Key == "proposal").SortOrder;
var precedingStages = request.Stages.Where(s => s.SortOrder < proposalOrder).Select(s => s.Key);
if (!precedingStages.Any(k => k is "discovery" or "qualification"))
    return Result.Fail("pipeline_proposal_must_be_preceded_by_qualification");
```

## نقاط نهاية REST لضبط مسار المبيعات

نقاط نهاية لجلب تعريف المسار الافتراضي وتنفيذ التحديثات الذرية ثنائية الطور في PostgreSQL.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's single default commercial pipeline definition with all 5 active stages |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, and win probabilities in PostgreSQL |

---

## See Also

- [إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات](../../technical-docs/4.5-module-crm)
- [دورة حياة الصفقات وسرعة لوحة كانبان](../../technical-docs/4.5-module-crm)

