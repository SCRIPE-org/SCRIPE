# 租户默认销售漏斗管理工作台

租户级单一默认漏斗治理、核心 5 阶段不可变性约束、置换排序与提案前置准入校验。

赋予管理员根据本俱乐部销售习惯定制各阶段名称的权限，同时以核心不变法则杜绝漏斗结构性损坏。

## 单一默认漏斗法则与规范阶段不可变性

每个租户严格拥有且仅拥有一个默认漏斗（key = 'default'）；5 个规范阶段键值受底线保护不可删除或篡改。

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| proposal | Proposal / تقديم العرض | 60% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 80% | Contract legal review & procurement |
| closing | Closing / الإغلاق | 90% | Final signatory execution |

## 置换排序规则与提案前置准入校验

阶段顺序支持灵活调整，但必须维持 1..5 连续置换序列；提案阶段前必须经历需求发掘或方案匹配流程。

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

## 销售漏斗配置 REST 端点

用于读取漏斗规范定义以及在 PostgreSQL 中执行两阶段原子化更新的安全端点。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's single default commercial pipeline definition with all 5 active stages |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, and win probabilities in PostgreSQL |

---

## See Also

- [商业 CRM 与收入增长引擎](../../technical-docs/4.5-module-crm)
- [商机生命周期流转与看板效能](../../technical-docs/4.5-module-crm)

