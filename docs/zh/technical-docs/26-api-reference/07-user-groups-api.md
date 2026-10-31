# 用户组 API

通过统一的用户组管理大量的管理员。支持批量操作、级联删除和叠加角色分配。

用户组 API 用于管理分配给管理员的批量角色和字段限制。在下次令牌刷新时，删除组、限制权限或级联删除都会立即更新所有关联的管理员。

## 用户组 CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/UserGroups` | 检索所有用户组的分页列表。超级管理员可以查看全局用户组；租户管理员只能查看其自身租户的用户组。 | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/myTenantGroups` | 快速获取当前登录用户活动租户的核心用户组数据（针对下拉列表进行了优化）。 | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/{id}` | 获取特定用户组的详细信息，包括所有活动成员、角色和 JSON 字段限制。 | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/byTenantId/{tenantId}` | 仅限超级管理员。直接通过特定的 TenantId 筛选用户组。 | user_groups.view | -- |
| `POST` | `/api/v1/UserGroups` | 创建新的用户组，严格验证所提供的 RoleIds 是否存在且属于目标租户。 | user_groups.create | -- |
| `POST` | `/api/v1/UserGroups/createForMyTenant` | 创建新的用户组，并自动映射到 JWT 的 TenantId 上下文。 | user_groups.create | -- |
| `PUT` | `/api/v1/UserGroups/{id}` | 更新核心组元数据（名称、描述、状态），并对 RoleIds 进行完整的覆盖式同步（nuke-and-pave）。 | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{id}` | 软删除用户组（AdminAdminGroup 关联关系将自动取消绑定）。 | user_groups.delete | -- |

#### Group Detail

<!-- GET /api/v1/UserGroups/{id} — Response (200 OK) -->
```json
{
  "id": "ENCRYPTED_USER_GROUP_ID",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "descriptionEn": "All finance department admins",
  "descriptionAr": "جميع مشرفي القسم المالي",
  "tenantId": "ENCRYPTED_TENANT_ID",
  "isActive": true,
  "members": [
    {
      "adminId": "ENCRYPTED_ADMIN_ID",
      "firstName": "John",
      "lastName": "Doe",
      "username": "johndoe",
      "email": "john@example.com",
      "isActive": true
    }
  ],
  "roles": [
    {
      "roleId": "ENCRYPTED_ROLE_ID",
      "nameEn": "Accountant",
      "nameAr": "محاسب",
      "code": "ACCOUNTANT",
      "permissionCount": 12
    }
  ],
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "ssn", "bankAccount"]
    }
  ]
}
```

#### Create Group

<!-- POST /api/v1/UserGroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "descriptionEn": "All finance department admins",
  "descriptionAr": "جميع مشرفي القسم المالي",
  "roleIds": ["ENCRYPTED_ROLE_ID_1", "ENCRYPTED_ROLE_ID_2"],
  "tenantId": "ENCRYPTED_TENANT_ID"
}
```

#### Update Group

<!-- PUT /api/v1/UserGroups/{id} — Request -->
```json
{
  "nameEn": "Updated Finance Team",
  "nameAr": "فريق المالية المحدث",
  "descriptionEn": "Updated description",
  "descriptionAr": "الوصف المحدث",
  "roleIds": ["ENCRYPTED_ROLE_ID_1", "ENCRYPTED_ROLE_ID_3"],
  "isActive": true
}
```

## 组成员

管理分配给特定用户组的管理员。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/{groupId}/members` | 向组内添加一个或多个 AdminId。此操作是幂等的。 | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{groupId}/members/{adminId}` | 断开管理员与用户组之间的关联。这不会影响该管理员直接分配的角色。 | user_groups.update | -- |

<!-- POST /api/v1/UserGroups/{groupId}/members — Request -->
```json
{
  "adminIds": [
    "ENCRYPTED_ADMIN_ID_1",
    "ENCRYPTED_ADMIN_ID_2"
  ]
}
```

## 组角色与限制

管理该组内成员所继承的精确角色负载和字段级序列化限制块。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/UserGroups/{groupId}/roles` | 对分配给用户组的所有 RoleId 进行覆盖式同步（破坏性操作）。 | user_groups.update | -- |
| `PUT` | `/api/v1/UserGroups/{groupId}/restrictions` | 对用户组的所有 JSON 字段限制进行覆盖式同步（破坏性操作）。 | user_groups.update | -- |

#### Set Roles

<!-- PUT /api/v1/UserGroups/{groupId}/roles — Request -->
```json
{
  "roleIds": [
    "ENCRYPTED_ROLE_ID_1",
    "ENCRYPTED_ROLE_ID_2"
  ]
}
```

#### Set Restrictions

<!-- PUT /api/v1/UserGroups/{groupId}/restrictions — Request -->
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

## 批量与级联操作

同时向成千上万条记录执行批量操作命令，并可选择将效果级联到关联的成员管理员。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/bulk/activate` | 批量为多个用户组设置 IsActive=true。支持选择是否将启用级联应用至成员。 | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate` | 批量为多个用户组设置 IsActive=false。支持选择是否将禁用级联应用至成员。 | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete` | 批量软删除多个用户组。支持选择是否将删除级联应用至成员。 | user_groups.delete | -- |
| `POST` | `/api/v1/UserGroups/bulk/activate-all` | 批量启用符合指定过滤条件的所有用户组（支持 cascadeAdmins）。 | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate-all` | 批量禁用符合指定过滤条件的所有用户组（支持 cascadeAdmins）。 | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete-all` | 批量软删除符合指定过滤条件的所有用户组（支持 cascadeAdmins）。 | user_groups.delete | -- |

#### Bulk Action (by IDs)

<!-- POST /api/v1/UserGroups/bulk/{activate|deactivate|delete} — Request -->
```json
{
  "ids": [
    "ENCRYPTED_GROUP_ID_1",
    "ENCRYPTED_GROUP_ID_2"
  ],
  "cascadeAdmins": true
}
```

#### Bulk Action (by Filter)

<!-- POST /api/v1/UserGroups/bulk/{activate|deactivate|delete}-all — Request -->
```json
{
  "tenantId": "ENCRYPTED_TENANT_ID",
  "search": "Finance",
  "isActive": true,
  "cascadeAdmins": true
}
```

> [!WARNING]
> 级联操作会自动避开受保护的管理员。如果您尝试对租户所有者执行级联删除，该用户组会被删除，但所有者账号会被完全保留。

---

## See Also

- [RBAC 角色权限分发 API](../../technical-docs/26-api-reference)
- [操作员管理 API (Admin Management)](../../technical-docs/26-api-reference)

