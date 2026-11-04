# Студия администрирования базовой воронки

Управление воронкой продаж тенанта, неизменность стадий и проверка достижимости.

Предоставляет администраторам контроль над процессом продаж при сохранении структурной целостности.

## Правило единственной базовой воронки и защита стадий

Ровно одна базовая воронка на тенанта; 5 канонических стадий защищены от удаления и смены ключей.

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| proposal | Proposal / تقديم العرض | 60% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 80% | Contract legal review & procurement |
| closing | Closing / الإغلاق | 90% | Final signatory execution |

## Порядок перестановок и контроль этапа предложения

Требует непрерывной последовательности 1..5 и обязательной стадии квалификации перед коммерческим предложением.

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

## REST эндпоинты настройки воронки

Методы получения конфигурации и атомарного двухфазного обновления воронки в PostgreSQL.

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's single default commercial pipeline definition with all 5 active stages |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, and win probabilities in PostgreSQL |

---

## See Also

- [Коммерческая CRM и двигатель выручки](../../technical-docs/4.5-module-crm)
- [Жизненный цикл сделок и скорость Канбан](../../technical-docs/4.5-module-crm)

