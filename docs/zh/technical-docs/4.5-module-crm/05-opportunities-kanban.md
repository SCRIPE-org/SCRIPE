# 商机生命周期与看板流转

完整的商业交易流转引擎，包含 5 项不可妥协的流程不变式（PD-1 至 PD-5）与高无障碍看板。

商机是 SCRIPE CRM 的核心创收动力，在可配置的销售阶段中有序流转。

## 5 项不可违背的销售流程不变式（PD-1 至 PD-5）

PD-1 严格主体身份验证；PD-2 有向图跃迁路径；PD-3 重新开启保留历史阶段；PD-4 严格隔离的关闭状态；PD-5 三值多币种外汇快照引擎。

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Directed Transition Graph Progression | Stage transitions must follow configured directed transitions in the active pipeline workflow, obeying stage exit validator gates and forward/backward path rules. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Triple-Value Multi-Currency FX Engine | Deals track Original Amount + Currency, Converted Base Amount, and FxRateSnapshot. Aggregates and kanban headers compute standardized Base Currency rollups. |

## Base64 RowVersion 并发令牌与服务端 FLS 脱敏

防止多销售代表并发协作时的数据覆盖，对未授权角色自动执行数值脱敏保护。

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

## 高性能交互式看板架构

采用 Vite + TanStack Router 与 @core/ui/* 原语构建，符合 WCAG 2.1 AA 键盘无障碍规范，支持多币种列头汇总。

| Kanban Capability | Implementation Pattern | User Experience Impact |
| --- | --- | --- |
| Base Currency Header Rollup | Multi-currency sum formatted with converted base total (e.g. USD 2.7M / SAR 6.1M -> Base USD 4.3M) | Gives commercial directors instant aggregate pipeline visibility across international currencies. |
| Dynamic Board Columns | Columns dynamically map to workflow stages or grouped status categories | Adapts seamlessly whether the pipeline has 3 simple stages or 8 specialized enterprise stages. |
| Optimistic Movement & Rollback | Instant UI position update with automatic revert if server-side validator gate fails | Provides lightning-fast user experience while maintaining absolute server validation integrity. |
| WCAG 2.1 AA Keyboard Traversal | Space/Enter pick, arrow key traversal between columns, Esc cancellation | 100% accessible to assistive technologies without requiring a mouse. |

## 商机 REST 端点与生命周期指令

提供阶段跃迁、成交/丢单关闭、历史重新开启以及看板分组查询接口。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List opportunities with pagination, search, status filter, and FLS masking |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create commercial opportunity with currency code and initial stage |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.advance] | Advance or regress stage according to active pipeline transitions and exit validators |
| POST | /api/v1/crm/opportunities/{id}/close | [crm.opportunities.close] | Terminate deal as ClosedWon, ClosedLost, or ClosedDisqualified |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.manage] | Restore closed deal to its exact pre-closure stage stored in LastActiveStageKey |

---

## See Also

- [商业 CRM 与收入引擎](../../technical-docs/4.5-module-crm)
- [租户默认销售流程管理工作室](../../technical-docs/4.5-module-crm)
- [主权 2D 工作流工作室与动态流程引擎](../../technical-docs/4.5-module-crm)
- [CRM 治理、双层设置体系与外汇引擎](../../technical-docs/4.5-module-crm)

