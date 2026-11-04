# 商机生命周期流转与看板效能

完整的商业交易推进引擎、5 项不可妥协的漏斗不变量 (PD-1 至 PD-5)、并发控制与无障碍看板。

商机是 SCRIPE CRM 驱动营收的核心载体，在规范的 5 个阶段中向前推进流转。

## 5 项不可妥协的漏斗推进不变量 (PD-1 至 PD-5)

PD-1 主体核验门禁；PD-2 连续阶段流转；PD-3 重开原阶段恢复；PD-4 结案原因隔离；PD-5 严苛的分币种聚合隔离。

| Invariant Code | Rule Definition | Validation & Architectural Guarantee |
| --- | --- | --- |
| PD-1 | Non-Bypassable Party Verification Gate | PartyId (PartyKernel Organization or Person) is strictly required before entering Proposal stage, Won closure, or HQ contract fulfillment. |
| PD-2 | Contiguous 5-Stage Progression | Standard transitions advance to adjacent forward stage (Discovery -> Qualification -> Proposal -> Negotiation -> Closing). Skipping requires explicit override. |
| PD-3 | Deterministic Reopen State Preservation | Reopening a closed opportunity restores its exact pre-closure stage stored in LastActiveStageKey rather than resetting to stage 1. |
| PD-4 | Segregated Closed Outcomes | Closed opportunities terminate in distinct terminal states: ClosedWon, ClosedLost (requires reason code & competitor), ClosedDisqualified, or HqWithdrawn. |
| PD-5 | Strict Per-Currency Estimation | Deals and kanban columns are strictly partitioned by currency code (SAR, USD, EUR); cross-currency arithmetic is strictly prohibited in aggregates. |

## Base64 RowVersion 并发令牌与服务端 FLS 脱敏

杜绝多名销售人员协同操作时的脏写冲突，并对缺乏财务查阅权限的岗位自动将金额脱敏遮盖。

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
        Status = opp.Status,
        CurrencyCode = opp.CurrencyCode,
        RowVersion = Convert.ToBase64String(opp.RowVersion),
        
        // FLS Projection: Hide amounts from unauthorized roles
        EstimatedAmount = canViewFinancials ? opp.EstimatedAmount : null,
        MaskedFieldKeys = canViewFinancials ? [] : new[] { "estimatedAmount" }
    };
}
```

## 交互式高流转看板前端架构

采用 Next.js 16 和 @core/ui/* 设计系统打造，完全符合 WCAG 2.1 AA 键盘操作规范，支持即时乐观回滚。

```mermaid
graph LR
    s1["1. Discovery"]
    %% s1: Initial stakeholder discovery & scope qualification
    s2["2. Qualification"]
    %% s2: BANT confirmation & technical evaluation
    s3["3. Proposal"]
    %% s3: Commercial terms transmittal (PD-1 Party Verified)
    s4["4. Negotiation"]
    %% s4: Contract pricing review & legal drafting
    s5["5. Closing"]
    %% s5: Final signature authorization (Won or Lost outcome)
    s1 -->|"Advance"| s2
    s2 -->|"Advance (PD-1 Gate)"| s3
    s3 -->|"Advance"| s4
    s4 -->|"Advance"| s5
```

## 商机 REST 端点与状态机指令

涵盖阶段推进、赢单/输单结案、重新激活、看板分组聚合查询与字段安全投影的 API 集成面。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/opportunities | [crm.opportunities.read] | List opportunities with pagination, search, status, and stage filtering under D4/B |
| GET | /api/v1/crm/opportunities/kanban | [crm.opportunities.read] | Get currency-partitioned Kanban board view with per-stage deal groupings and aggregate totals |
| GET | /api/v1/crm/opportunities/{id} | [crm.opportunities.read] | Get detailed opportunity record including stage history, PartyKernel party profile, and FLS figures |
| POST | /api/v1/crm/opportunities | [crm.opportunities.create] | Create an opportunity validating party verification, pipeline currency, and initial stage |
| PUT | /api/v1/crm/opportunities/{id}/stage | [crm.opportunities.stage] | Advance or transition opportunity stage verifying contiguous order (PD-2) and RowVersion |
| POST | /api/v1/crm/opportunities/{id}/close-won | [crm.opportunities.close] | Mark deal ClosedWon enforcing PD-1 Party Verification and recording win timestamp |
| POST | /api/v1/crm/opportunities/{id}/close-lost | [crm.opportunities.close] | Mark deal ClosedLost capturing mandatory loss reason code and optional competitor name |
| POST | /api/v1/crm/opportunities/{id}/reopen | [crm.opportunities.reopen] | Reopen terminal deal restoring its exact pre-closure LastActiveStageKey (PD-3) |

---

## See Also

- [商业 CRM 与收入增长引擎](../../technical-docs/4.5-module-crm)
- [租户默认销售漏斗管理工作台](../../technical-docs/4.5-module-crm)
- [商业客户 360](../../technical-docs/4.5-module-crm)
- [销售执行台与活动时间线](../../technical-docs/4.5-module-crm)

