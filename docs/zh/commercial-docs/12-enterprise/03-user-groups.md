# 企业用户组 (User Groups)

利用层级化的用户组、附加安全合并以及大规模级联操作，轻松管理数以千计的管理员。

为拥有 5000 名用户的企业团队分配个人权限是一场噩梦般的运维灾难。SCRIPE 利用“企业用户组”解决了这一问题。只需定义一次组织结构组——分配其有效角色，锁定其特定的字段限制，然后将用户加入即可。用户在下次登录时，便会立即继承一套牢不可破、经过数学计算的安全矩阵。

## 即时的团队权限配置

扩大员工规模，同时不增加 IT 开销。创建一个对账本拥有读写权限的“财务专员”组，在一次批量操作中添加 50 名新员工，便可绝对保证他们拥有相同的安全状态。

**User Group Assignment Flow**

```mermaid
graph TD
    group(["User Group (e.g. Finance Team)"])
    roles(["Assigned Roles (Auditor, Accountant)"])
    restrictions{{"Restrictions (Hide Salary, SSN)"}}
    admin1["Admin A"]
    admin2["Admin B"]
    roles --> group
    restrictions --> group
    group -->|"Gains all roles & restrictions instantly"| admin1
    group -->|"Gains all roles & restrictions instantly"| admin2
```

## 复合的字段级数据脱敏

安全性是严格叠加的，且“拒绝 (Deny)”拥有最高优先级。如果高管拥有直接查看员工个人资料的访问权限，但暂时被放置在限制查看社会安全号码 (SSN) 的“外部审计员”组中，那么返回的 API payload 将无缝地把 SSN 字段清空 (nullify)。前端将完美渲染而不会崩溃，并且敏感数据永远不会离开服务器。

| Scenario | Restriction A | Restriction B | Result |
| --- | --- | --- | --- |
| Single Group | Hide [Salary] | None | Salary hidden |
| Multiple Groups | Group 1: Hide [Salary] | Group 2: Hide [SSN] | Salary AND SSN hidden |
| Direct Role + Group | Role: Hide [Email] | Group: Hide [Phone] | Email AND Phone hidden |

## 大规模级联操作

当整个部门被撤销或数据遭到泄露时，管理员没有时间费力地逐个停用用户。SCRIPE 用户组支持即时的、级联的批量操作，强力地将状态变更传播给所有关联的管理员。

### trash 级联软删除

清除某个用户组时，您可以选择同时即时地软删除每个完全依赖于该组的管理员。

### power 级联安全锁定

将用户组的状态切换为非活动 (Inactive)，并可选择在几毫秒内瘫痪所有相关成员的登录能力。

### shield 受保护的帐户免疫权

大规模批量操作是危险的。我们的架构为“受保护的”根管理员 (root administrators) 提供了原生免疫力。即使级联删除波及整个租户，系统最初的拥有者也将完全不受影响。

### users 架构安全网

SCRIPE 可防止您让管理员变成完全的“孤儿”。当删除一个群组时，系统会安全地接管用户，并将其重新分配给一个不可变的“System_default”角色，确保他们仍然可以进行身份验证，但没有任何破坏性的操作能力。

## 释放企业投资回报率 (ROI) 与规模化潜力

停止在构建定制的权限配置管道上浪费昂贵的工程周期。实施 SCRIPE 的原生用户组可以省下数月的架构债务。您将亲眼见证，从扁平的 1:1 角色分配模式过渡后，系统安全态势的显著提升，以及 IT 运营负担削减了超过 90%。

| [Legacy 1:1 Provisioning] | [SCRIPE Group Provisioning] |
| --- | --- |
| ❌ 1:1 Role assignments (O(N) complexity) | ✅ O(1) Role assignments via Group inheritance |
| ❌ Manual audits of 500+ individual staff profiles | ✅ Audit a single group to secure 500+ staff members instantly |
| ❌ No atomic way to instantly suspend a compromised department | ✅ One-click cascading suspension of entire organizational units |
| ❌ Custom scripts needed to determine effective overlapping permissions | ✅ Native zero-latency Additive Union calculation at login |

## 专为组织治理而建

### activity 细粒度审计跟踪

每次修改——添加成员、变更角色模式、调整限制——都会生成不可变的、极其详细的事件日志，并通过 SignalR 即时广播。

### zap 零延迟安全评估

群组、角色和限制都被预编译并直接扁平化存储到了 JWT payload 中，使得在运行时的 API 授权检查中实现零数据库查询。

### lock 绝对的租户隔离

用户组被严格地绑定在当前解析租户的 ID 上。在 EF Core 全局查询过滤器的保护下，跨租户的组污染在架构上是绝对不可能的。

### refresh-cw 破坏性同步 (Nuke-and-Pave)

前端 UI 传来的大规模数据更新（例如同时更改 50 个角色），将使用强化的“销毁重建 (nuke-and-pave)”算法处理，该算法会在数据提交 (commit) 之前进行严格的状态验证。

---

## See Also

- [细粒度访问控制](../../commercial-docs/12-enterprise)
- [企业级多租户](../../commercial-docs/12-enterprise)

