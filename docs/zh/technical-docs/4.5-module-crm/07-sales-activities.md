# 销售执行台与活动时间线

只增不可篡改的商业互动日志、销售人员执行台以及与 WorkManagement 的跨模块任务委派。

为销售一线代表提供一站式工作台，记录客户拜访、电话沟通、方案备忘并协同指派后续待办。

## 时间线权威所有权与 D5/B 架构不变量

CRM 模块全权拥有只增不改的交互审计时间线；跟进任务则通过逻辑 GUID 委托至 WorkManagement 维护，杜绝跨库物理外键。

| Activity Kind | Business Purpose | WorkManagement Task Delegation |
| --- | --- | --- |
| Call | Outbound or inbound phone touchpoint with decision makers | Creates follow-up call task with due date |
| Meeting | Product demonstration, pitch meeting, or contract negotiation | Creates preparation task or proposal transmittal milestone |
| Email | Direct correspondence, RFP submissions, or quote follow-ups | Generates reminder to track client confirmation |
| Task | Internal commercial operational action items | Directly synchronized to assignee's task backlog |
| Note | Unstructured qualitative context and account observations | Informational audit trail; does not require task creation |

## 销售执行台双栏布局与用户体验

左侧聚合客户全景与商机概览，右侧按时间轴直观展现互动流，完美支持英语及阿拉伯语从右到左 (RTL) 显示。

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmSalesActivity.cs -->
```csharp
public class CrmSalesActivity : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    public SalesActivityKind Kind { get; set; }
    public string Subject { get; set; } = null!;
    public string? Description { get; set; }
    public DateTime ActivityDateUtc { get; set; }
    
    // Associations
    public Guid? OpportunityId { get; set; }
    public Guid? AccountId { get; set; }
    public Guid? ContactId { get; set; }
    
    // Invariant D5/B: Logical reference to WorkManagement Task
    public Guid? FollowUpTaskId { get; set; }
    
    public Guid LoggedByUserId { get; set; }
    public int? DurationMinutes { get; set; }
    public string? OutcomeNotes { get; set; }
}
```

## WorkManagement 跟进任务指派工作流

将会议结论无缝提炼为具有经办人、截止时限与状态回传机制的运营级工单。

## 销售活动 REST 端点

用于调取客户时间线、登记已完成交互以及协同创建指派待办工单的 API 接口。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/activities | [crm.activities.read] | Query chronological sales interaction timeline filtered by account or opportunity |
| POST | /api/v1/crm/activities | [crm.activities.create] | Log append-only sales touchpoint and optionally delegate follow-up task to WorkManagement |

---

## See Also

- [商业 CRM 与收入增长引擎](../../technical-docs/4.5-module-crm)
- [商业客户 360](../../technical-docs/4.5-module-crm)
- [商机生命周期流转与看板效能](../../technical-docs/4.5-module-crm)
- [工作项体系与动态自定义字段模式](../../technical-docs/16-module-work-management)

