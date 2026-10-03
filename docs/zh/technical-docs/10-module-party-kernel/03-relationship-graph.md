# 实体关系图谱与B2B企业账户体系

层级隶属关系、B2B母子公司架构及家庭监护法定代理人关联。

关系图谱通过有向拓扑连接各方实体：雇佣关系、亲子监护关系、赞助商与代表队关系。

> [!TIP]
> **基于图谱拓扑的账户体系**
> 
> 双向关系图谱支撑高复杂度的大型企业B2B统一月结账单及家庭统筹账户。

## 有向关系拓扑体系结构

具备起止生效期、角色权限范围及账单代付授权标记的类型化关系建模。

## B2B集团账户与企业统括结算

将个人运动员和企业员工批量绑定至公司账户，实现月度合并对账与开票。

## 实体关系图谱API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/relationships` | 检索指定参与者当前有效的全部关系链路 | Bearer JWT | `parties.relationships.view` |
| `POST` | `/api/v1/party-kernel/relationships` | 在两个参与者之间建立新型拓扑关系 | Bearer JWT | `parties.relationships.manage` |

---

## See Also

- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)
- [多态参与者模型与全渠道联系人管理](../../technical-docs/10-module-party-kernel)

