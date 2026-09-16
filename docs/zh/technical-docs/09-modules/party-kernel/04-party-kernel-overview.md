# Party Kernel 模块

核心业务目录，管理个人、组织、联系方式、关系和数据合并候选者。

Party Kernel 模块是业务实体的核心注册表。它跟踪个人和组织、他们的联系方式以及相互关系。

> [!NOTE]
> **设计原则**
> 
> Party Kernel 使用中立的模型，将所有业务参与者（客户、监护人、员工）表示为通用的 Parties。

## 什么是 Party Kernel？

它构成了 CRM 和账单的基础。

### Users2 通用 Parties

个人和法人实体的统一表示。

### GitMerge 数据去重

根据姓名/邮箱/电话匹配识别重复记录，并干净地合并它们。

## 数据模型

管理 Party, PartyPerson, PartyOrganization, PartyRole, PartyRelationship, ContactPoint 等实体。

## 权限

受 party.view, party.create, party.update 和 party.delete 权限保护。

---

## See Also

- [HRMS 模块](../../technical-docs/09-modules/hrms)
- [Organization Core 模块](../../technical-docs/09-modules/organization-core)

