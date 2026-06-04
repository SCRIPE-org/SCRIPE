# 大规模用户群组策略 API (User Groups)

用于调配大型团队阵列的矩阵控制器。批量继承权限、批量设置并合并复杂多级的过滤权限（Nuke-and-Pave 技术实现）。

在管理大规模用户时，逐个挂靠角色是低效的。建立组群之后，你只需增减用户或修改群组参数，成员将在下次会话中自动产生或失去叠加权限。

## 核心群体维护端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | 在超级与区域隔离的情况下获取本分公司群组表。 | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | 超轻量级的简表（Id 和名字），优化供 Select/下拉组件使用以极速响应。 | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | 全相映射：提取组内所有已附带人员数组、下放角色列表，以及被限定的过滤规则字段。 | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | 允许高阶督导人员强制穿越查询某个子机构的群组配比情况。 | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | 为特定租户分配新组，期间会自动验证被附加的角色与该组所处的租户是否处于同一维度以防越权。 | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | 隐式路由，为你的公司本身快速新建群体。 | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | 组的文字设定更替外带完整覆盖、核验并替换对应的角色数组清单（保证状态始终与输入一致）。 | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | 软删除标记。系统会自动断开和里面人员的强制依附关系并遣散他们。 | user_groups.delete | -- |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## 团队成员编制操作

人员关系调度器（Junction Entities 控制）。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | 幂等式的挂靠方法。安全处理将大批量用户强行关联进入编队。 | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | 将操作者从编制里抹去。 | user_groups.update | -- |

## 集体效能与遮蔽范围配置

管理这个组别在获得权利之余到底有多少字段因为安全原因需要被遮蔽。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | 毁灭重建模式更新该群组下放的所有角色 ID 矩阵。 | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | 将组的隐秘遮罩（如限定组内用户看不到别人的电话等 JSON 数据配置）毁灭重建重写入。 | user_groups.update | -- |

<!-- PUT /usergroups/{id}/restrictions — Request -->
```json
{
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "bankAccount", "ssn"]
    },
    {
      "permissionCode": "users.view",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ]
}
```

## 重型集群管控手段 (Bulk & Cascade)

大规模战争级武器。一键使成千上万的人失去系统进入能力或恢复工作。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | 大规模翻转复原操作。 | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | 一键使得数个组瘫痪。可一并让附属于这个组的所有人被强制限制。  | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | 抹除大批组织构架，带选项直接同时将依附的管理员全数解职送进回收站。 | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> 如果在指令级联中遭遇具有 Protected Flag 的租户拥有者管理员，系统将自动进行规避防删除以庇护整个系统的正常控制权流通。

---

## See Also

- [RBAC 角色权限分发 API](../../technical-docs/05-api-reference)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)

