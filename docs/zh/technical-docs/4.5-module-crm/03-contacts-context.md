# 联系人上下文与利益相关者

利益相关者管理，将 PartyKernel 个人身份关联至商业客户并建立沟通层级。

支持销售团队为商业客户建立决策人、体育总监与采购负责人的层级关系网。

## 规范个人主体引用与多维沟通上下文

个人身份在 PartyKernel 保持全局唯一与规范，其具体的商业角色与沟通偏好则在 CRM 租户层独立维护。

| Role Category | Description | Commercial Authority |
| --- | --- | --- |
| Primary Commercial Contact | Default liaison for quotes, scheduling, and notifications | Operational / Day-to-Day |
| Economic Decision Maker | Authorized to approve contracts, pricing, and capital outlays | Executive / Budget Authority |
| Technical / Athletic Evaluator | Reviews facility specifications, pitch surfaces, and academy schedules | Operational Evaluator |
| Procurement / Billing Liaison | Coordinates purchase orders, tax receipts, and payment settlements | Financial / Administrative |

## CrmContactPartyRef 实体与关联准则

严格规定每个客户有且仅有一个主要商务联系人，并在关联前验证其个人主体的有效性。

<!-- src/Modules/CRM/CRM.Domain/Entities/CrmContactPartyRef.cs -->
```csharp
public class CrmContactPartyRef : AuditableEntity<Guid>, ITenantAwareEntity, ICrmScopedRecord
{
    public Guid? TenantId { get; set; }
    
    /// <summary>
    /// Logical reference to PartyKernel Party aggregate (PartyType.Person).
    /// </summary>
    public Guid PartyId { get; set; }
    
    /// <summary>
    /// Optional parent Commercial Account.
    /// </summary>
    public Guid? AccountId { get; set; }
    
    public string ContactNameSnapshot { get; set; } = null!;
    public string? JobTitle { get; set; }
    public string? Department { get; set; }
    public bool IsPrimaryContact { get; set; }
    
    public string? DirectEmail { get; set; }
    public string? DirectPhone { get; set; }
}
```

## 联系人 REST 端点

涵盖联系人创建、客户归属挂接、主联系人标记切换与上下文渠道检索的完整 CRUD 接口。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/contacts | [crm.contacts.read] | List contacts with account, job title, and keyword filtering under D4/B visibility |
| GET | /api/v1/crm/contacts/{id} | [crm.contacts.read] | Retrieve contact details, account associations, and recent interaction timeline |
| POST | /api/v1/crm/contacts | [crm.contacts.create] | Create and link a contact profile referencing a verified PartyKernel Person party |
| PUT | /api/v1/crm/contacts/{id} | [crm.contacts.update] | Update job title, primary commercial contact flag, or communication channels |

---

## See Also

- [商业 CRM 与收入增长引擎](../../technical-docs/4.5-module-crm)
- [商业客户 360](../../technical-docs/4.5-module-crm)
- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)

