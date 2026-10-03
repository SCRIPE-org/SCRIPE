# 多态参与者模型与全渠道联系人管理

个人、企业法人与供应商的统一主体身份及多渠道触点协同管理。

参与者核心为全业务生命周期中的个人与组织机构提供集中统一的主体身份标识。

> [!NOTE]
> **主体身份与业务角色彻底解耦**
> 
> 同一实体可在系统中同时兼具个人会员、兼职教练及企业合作商等多重角色。

## 自然人与法人组织架构设计

多态基类设计，彻底分离个人自然属性与工商登记注册组织架构数据。

<!-- src/Modules/PartyKernel/PartyKernel.Domain/Entities/Party.cs -->
```csharp
public abstract class Party : TenantAggregateRoot
{
    public PartyType Type { get; protected set; }
    public string DisplayName { get; protected set; } = string.Empty;
    public List<ContactPoint> ContactPoints { get; } = new();
    public List<PartyRole> Roles { get; } = new();

    public void AddContactPoint(ContactPointType type, string value, bool isPrimary = false)
    {
        if (isPrimary) ContactPoints.ForEach(cp => cp.ClearPrimary());
        ContactPoints.Add(new ContactPoint(Id, type, value, isPrimary));
    }
}

public sealed class PartyPerson : Party
{
    public string FirstName { get; private set; } = string.Empty;
    public string LastName { get; private set; } = string.Empty;
    public DateOnly? BirthDate { get; private set; }
}

public sealed class PartyOrganization : Party
{
    public string LegalName { get; private set; } = string.Empty;
    public string TaxRegistrationNumber { get; private set; } = string.Empty;
}
```

## 全渠道客户联络点管理

集成邮件、电话、短信与WhatsApp等多渠道联系方式，维护首选标记与核验状态。

## 主体模型基础API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/parties` | 跨自然人与企业组织分类检索参与者 | Bearer JWT | `parties.view` |
| `POST` | `/api/v1/party-kernel/parties/person` | 注册自然人个人档案画像 | Bearer JWT | `parties.create` |

---

## See Also

- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)
- [实体关系图谱与B2B企业账户体系](../../technical-docs/10-module-party-kernel)
- [主体智能去重与安全合并引擎](../../technical-docs/10-module-party-kernel)

