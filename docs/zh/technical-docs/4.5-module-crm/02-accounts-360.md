# 商业客户 360

统一的 360 度商业客户全景、PartyKernel 组织主体映射、销售额度汇总与财务度量。

商业客户代表法团实体、企业赞助商、行业协会及合作俱乐部，杜绝元数据冗余备份。

## PartyKernel 主体内核集成与全局主体架构

PartyKernel 作为法人主体身份的唯一真实数据源，而 CRM 专注于管理商业客户关系、阶段额度汇总与销售跟进。

| Attribute / Concept | System of Record | CRM Role & Responsibility |
| --- | --- | --- |
| Party Identity (PartyId) | PartyKernel (Party) | Logical GUID reference; immutable organization identity. |
| Legal Name & Registration | PartyKernel (PartyOrganization) | PartyKernel owns company registration, legal names, and tax identifiers. |
| Account Classification | CRM (CrmAccountPartyRef) | Enterprise, Mid-Market, SME, Federation, or Partner Club. |
| Commercial Ownership | CRM (OwnerUserId, OwnerTeamId) | D4/B record ownership and assignment for sales representatives. |
| Pipeline Value Rollup | CRM (Computed Aggregate) | Sum of estimated amount for open vs won opportunities. |
| Interaction History | CRM (CrmSalesActivity) | Chronological timeline of touchpoints with this legal entity. |

## CrmAccountPartyRef 实体与 360 投影

融合逻辑主体引用与商业元数据、客户生命周期价值计算以及行级归属权控制。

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

## D4/B 行级安全与财务数据字段级脱敏 (FLS)

销售代表仅能查看归属自己或团队的客户；未被授予财务权限的用户在接口与界面上均呈现脱敏遮蔽。

## 客户 REST 端点与契约

提供分页检索、360 详情查询、商业客户关联创建及负责人归属调配。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/accounts | [crm.accounts.read] | List commercial accounts with search, sector, and ownership filtering under D4/B visibility |
| GET | /api/v1/crm/accounts/{id} | [crm.accounts.read] | Get full 360-degree commercial profile including active deals, contacts, and FLS figures |
| POST | /api/v1/crm/accounts | [crm.accounts.create] | Register a new commercial account referencing an existing PartyKernel organization |
| PUT | /api/v1/crm/accounts/{id} | [crm.accounts.update] | Update commercial classification, tier, or ownership assignment |

---

## See Also

- [商业 CRM 与收入增长引擎](../../technical-docs/4.5-module-crm)
- [联系人上下文与利益相关者](../../technical-docs/4.5-module-crm)
- [商机生命周期流转与看板效能](../../technical-docs/4.5-module-crm)
- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)

