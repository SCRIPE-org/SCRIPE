# 联系人上下文与利益相关方

利益相关方管理，将 PartyKernel 人员实体映射至商业客户并标注职权职责。

使销售团队能够建立关键决策者、采购代表与商业客户之间的清晰层级关系。

## 规范人员引用与沟通上下文

人员身份在 PartyKernel 中保持唯一，商业角色与职权归属则归租户 CRM 本地管理。

| Role Category | Description | Commercial Authority |
| --- | --- | --- |
| Primary Commercial Contact | Default liaison for quotes, scheduling, and notifications | Operational / Day-to-Day |
| Economic Decision Maker | Authorized to approve contracts, pricing, and capital outlays | Executive / Budget Authority |
| Technical / Athletic Evaluator | Reviews facility specifications, pitch surfaces, and academy schedules | Operational Evaluator |
| Procurement / Billing Liaison | Coordinates purchase orders, tax receipts, and payment settlements | Financial / Administrative |

## CrmContactPartyRef 实体与关联规则

强制每个客户仅有一个主要商业联系人，并在关联前严格验证人员实体的真实性。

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

## 联系人 REST 端点与查询接口

提供完整的 CRUD 接口，支持联系人创建、客户归属绑定与多渠道通讯录查询。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/contacts | [crm.contacts.read] | List contacts with account, job title, and keyword filtering under D4/B visibility |
| GET | /api/v1/crm/contacts/{id} | [crm.contacts.read] | Retrieve contact details, account associations, and recent interaction timeline |
| POST | /api/v1/crm/contacts | [crm.contacts.create] | Create and link a contact profile referencing a verified PartyKernel Person party |
| PUT | /api/v1/crm/contacts/{id} | [crm.contacts.update] | Update job title, primary commercial contact flag, or communication channels |

---

## See Also

- [商业 CRM 与收入引擎](../../technical-docs/4.5-module-crm)
- [企业客户 360](../../technical-docs/4.5-module-crm)
- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)

