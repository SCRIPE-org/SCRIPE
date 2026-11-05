# 租户默认销售流程管理工作室

动态 1..N 阶段治理、连续置换排序规则与前置方案可达性检查。

赋予管理员完全控制商业销售流程的能力，同时构筑严密防线以杜绝数据损坏。

## 动态 1..N 流程阶段治理与架构

流程完全动态化：租户既可从极简的 2 个阶段起步，亦可搭建多达十余个阶段的集团化销售路径。

| Canonical Stage Key | Default Label (EN / AR) | Default Win % | Stage Category |
| --- | --- | --- | --- |
| discovery | Discovery / الاستكشاف | 10% | Initial lead qualification & needs analysis |
| qualification | Qualification / التأهيل | 30% | BANT confirmation & stakeholder engagement |
| solution_fit | Solution Fit / ملاءمة الحل | 50% | Technical evaluation & requirements alignment |
| proposal | Proposal / تقديم العرض | 70% | Commercial terms transmittal (Requires verified PartyId) |
| negotiation | Negotiation / التفاوض | 85% | Contract legal review & procurement negotiations |
| closing | Closing / الإغلاق | 95% | Final signatory execution & fulfillment handoff |

## 连续置换排序与方案前置审查门禁

阶段重排必须形成严格连续的 1..N 序号序列，且正式方案前必须包含需求调研或方案匹配阶段。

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

## 流程配置 REST 端点

用于在 PostgreSQL 中两阶段原子化读取与更新流程定义的接口。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve tenant's default commercial pipeline definition with all active stages, transitions, and column mappings |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update default commercial pipeline labels, stage ordering, win probabilities, and exit validators |
| POST | /api/v1/crm/pipelines/validate | [crm.pipelines.manage] | Validate pipeline graph consistency, directed edge connectivity, and gate rules prior to commit |

---

## See Also

- [商业 CRM 与收入引擎](../../technical-docs/4.5-module-crm)
- [主权 2D 工作流工作室与动态流程引擎](../../technical-docs/4.5-module-crm)
- [商机生命周期与看板流转](../../technical-docs/4.5-module-crm)
- [CRM 治理、双层设置体系与外汇引擎](../../technical-docs/4.5-module-crm)

