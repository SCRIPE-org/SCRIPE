# 企业客户 360

统一的企业客户全景视图，无缝链接 PartyKernel 组织实体与财务分析指标。

企业客户代表与租户发生业务往来的法人实体、赞助商及合作俱乐部，杜绝组织数据冗余。

## PartyKernel 集成与通用主体架构

PartyKernel 作为统一主体身份的事实来源，CRM 则专注管理商业关系与销售管道。

| Attribute / Concept | System of Record | CRM Role & Responsibility |
| --- | --- | --- |
| Party Identity (PartyId) | PartyKernel (Party) | Logical GUID reference; immutable organization identity. |
| Legal Name & Registration | PartyKernel (PartyOrganization) | PartyKernel owns company registration, legal names, and tax identifiers. |
| Account Classification | CRM (CrmAccountPartyRef) | Enterprise, Mid-Market, SME, Federation, or Partner Club. |
| Commercial Ownership | CRM (OwnerUserId, OwnerTeamId) | D4/B record ownership and assignment for sales representatives. |
| Pipeline Value Rollup | CRM (Computed Aggregate) | Sum of estimated amount for open vs won opportunities. |
| Interaction History | CRM (CrmSalesActivity) | Chronological timeline of touchpoints with this legal entity. |

## CrmAccountPartyRef 实体与 360 投影

将逻辑主体引用与商业元数据、客户生命周期价值计算和行级所有权授权深度结合。

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmAccountPartyRef.cs -->
```csharp
public class CrmAccountPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Organization).
    /// </summary>
    public Guid PartyId { get; set; }
    
    public string AccountNameSnapshot { get; set; } = null!;
    public string? CommercialSector { get; set; }
    public string? AccountTier { get; set; } // Tier 1, Strategic, Enterprise, Standard
    
    public Guid? OwnerUserId { get; set; }
    public Guid? OwnerTeamId { get; set; }
    
    public decimal TotalWonRevenue { get; set; }
    public int ActiveOpportunitiesCount { get; set; }
}
```

## D4/B 行级安全与 FLS 财务脱敏

销售人员仅能查看分配给本人的客户；未授权人员访问时关键财务数据自动脱敏。

## 客户 REST 端点与数据契约

提供分页检索、360 详情获取、商业客户创建及所有权变更接口。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/accounts | [crm.accounts.read] | List commercial accounts with search, sector, and ownership filtering under D4/B visibility |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Get full 360-degree commercial profile including active deals, contacts, and FLS figures |
| POST | /api/v1/crm/accounts | [crm.accounts.create] | Register a new commercial account referencing an existing PartyKernel organization |
| PUT | /api/v1/crm/accounts/{id} | [crm.accounts.update] | Update commercial classification, tier, or ownership assignment |

---

## See Also

- [商业 CRM 与收入引擎](../../technical-docs/4.5-module-crm)
- [联系人上下文与利益相关方](../../technical-docs/4.5-module-crm)
- [商机生命周期与看板流转](../../technical-docs/4.5-module-crm)
- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)

