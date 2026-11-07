# 主权 2D 工作流工作室与动态流程引擎

交互式 2D 工作流画布、8 端口阶段几何结构、正交 SVG 连线与解耦看板列映射。

赋能商业运营团队自由绘制商机流转图谱，支持任意自定义阶段（1..N）、前进跃迁与回退修订路径，并绑定阶段校验门禁。

## 2D 图谱架构与 8 端口连线几何学

基于高性能矢量画布构建，每个阶段卡片具备 8 个锚点（每边 2 个），保障正交连线规整无交叉。

| Canvas Feature | Implementation Mechanism | Architectural Advantage |
| --- | --- | --- |
| 8-Port Connection Geometry | 2 connection ports per side (t1/t2, r1/r2, b1/b2, l1/l2) on every stage node | Enables clean multi-edge fan-out and fan-in without line collision or overlapping connectors. |
| Orthogonal SVG Routing | Computed 90-degree bend paths with directed arrowheads and interactive labels | Provides clear visual pathways for forward progressions and backward revision loops. |
| Dynamic 1..N Stages | Zero fixed stages; support for empty start, arbitrary stage addition, deletion, and re-ordering | Tenants configure specialized commercial workflows (e.g., Simple 2-stage or Enterprise 10-stage). |
| Bidirectional Transitions | Explicit Forward and Backward transition types with distinct visual styles and rules | Prevents unintended state skipping while allowing controlled regression to preceding stages. |

## 阶段出口校验门禁与租户自定义字段

商机跨阶段流转前需通过严苛校验：正向预估金额、截止日期、主体认证、决策人确认及自定义字段要求。

| Validator Rule | Inspection Logic | Enforcement & Gate Purpose |
| --- | --- | --- |
| Commercial Value Required | Estimated commercial value > 0 | Guarantees opportunity is priced before advancing to formal commercial stages. |
| Target Close Date | Target close date is populated and in the future | Ensures sales velocity and accurate quarterly revenue forecasting. |
| Party & Contact Verification | Valid PartyId and primary contact assigned | Enforces Invariant PD-1: formal proposals require verified legal counterparty identity. |
| Decision Maker Identified | At least one linked contact designated with Decision Maker authority | Prevents premature progression before identifying economic buyers. |
| Tenant Custom Field Binding | Dynamically bound to custom attributes (e.g. Tender Reference, Legal Clearance) | Enables sports federations and venues to enforce tenant-specific governance checklists. |

## 工作流图谱与看板列的解耦架构

底层有向状态图与前端看板列完全解耦，支持多个工作流状态合并至同一看板列进行呈现。

<!-- CRM Pipeline Workflow & Board Column Mapping Contract -->
```json
{
  "pipelineId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Enterprise Sports Sponsorship Pipeline",
  "stages": [
    { "key": "discovery", "nameEn": "Discovery", "nameAr": "الاستكشاف", "winProbability": 10, "order": 1, "category": "Open" },
    { "key": "qualification", "nameEn": "Qualification", "nameAr": "التأهيل", "winProbability": 30, "order": 2, "category": "InProgress" },
    { "key": "solution_fit", "nameEn": "Solution Fit", "nameAr": "ملاءمة الحل", "winProbability": 50, "order": 3, "category": "InProgress" },
    { "key": "proposal", "nameEn": "Proposal", "nameAr": "تقديم العرض", "winProbability": 70, "order": 4, "category": "InProgress", "requiredValidators": ["party_verified", "estimated_amount_gt_zero"] },
    { "key": "closing", "nameEn": "Closing", "nameAr": "الإغلاق", "winProbability": 90, "order": 5, "category": "InProgress" }
  ],
  "transitions": [
    { "from": "discovery", "to": "qualification", "name": "Qualify Deal", "direction": "Forward" },
    { "from": "qualification", "to": "discovery", "name": "Return to Discovery", "direction": "Backward" },
    { "from": "qualification", "to": "solution_fit", "name": "Confirm Fit", "direction": "Forward" },
    { "from": "solution_fit", "to": "proposal", "name": "Submit Proposal", "direction": "Forward" },
    { "from": "proposal", "to": "solution_fit", "name": "Revise Scope", "direction": "Backward" },
    { "from": "proposal", "to": "closing", "name": "Execute Contract", "direction": "Forward" }
  ],
  "boardColumns": [
    { "id": "col-1", "name": "Intake", "mappedStageKeys": ["discovery"] },
    { "id": "col-2", "name": "Assessment", "mappedStageKeys": ["qualification", "solution_fit"] },
    { "id": "col-3", "name": "Contracting", "mappedStageKeys": ["proposal", "closing"] }
  ]
}
```

## 工作流工作室 REST 端点

用于持久化画布坐标、校验路径连通性以及保存看板列映射关系的接口。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/pipelines/default | [crm.pipelines.read] | Retrieve the active pipeline graph including stages, transitions, validators, and board column mappings. |
| PUT | /api/v1/crm/pipelines/default | [crm.pipelines.manage] | Update pipeline definition: saves 2D node coordinates, transitions, stage exit validators, and board columns. |
| POST | /api/v1/crm/pipelines/validate | [crm.pipelines.manage] | Dry-run graph validation to check reachability, cycle detection, orphan nodes, and validator completeness. |

---

## See Also

- [商业 CRM 与收入引擎](../../technical-docs/4.5-module-crm)
- [租户默认销售流程管理工作室](../../technical-docs/4.5-module-crm)
- [商机生命周期与看板流转](../../technical-docs/4.5-module-crm)

