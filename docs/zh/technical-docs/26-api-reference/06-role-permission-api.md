# RBAC 角色权限分发 API

配置岗位的访问权限墙、限制接口读写、重设 JSON 数据透视脱敏以及权限同步功能。

权限(Permission)属于机器逻辑不能创造；角色(Role)属于公司的制度可以自由组合。这个 API 控制这套规则。

## 角色档案管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | 提取公司设置的岗位职能并附带各角色已挂靠的员工数量总计。 | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | 展开角色详情，包括了可打开的侧边栏菜单配置以及对应的权限集合。 | roles.view | -- |
| `POST` | `/api/v1/roles` | 编纂新岗位名称、分配权责和菜单能见度。 | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | 修改角色属性或菜单范围。 | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | 销毁废弃的岗位配置。若有人正担任此岗，系统将截断并拦截删除操作。 | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | 将一份已有权限库以新名字原样复制一遍，作为设置同类职位的快捷方式。 | roles.create | -- |

#### Role Detail

<!-- GET /roles/{id} — Response -->
```json
{
  "id": "role-uuid",
  "name": "Branch Manager",
  "description": "Manager for branch offices",
  "isDefault": false,
  "isSystem": false,
  "adminCount": 5,
  "permissions": [
    {
      "id": "perm-uuid",
      "name": "admins.view",
      "category": "Admin Management",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ],
  "menuItems": [
    { "id": "menu-uuid", "title": "Dashboard", "isVisible": true }
  ],
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Role

<!-- POST /roles — Request -->
```json
{
  "name": "Content Editor",
  "description": "Can manage content but not users",
  "permissionIds": ["perm-uuid-1", "perm-uuid-2"],
  "menuItemIds": ["menu-uuid-1", "menu-uuid-2"],
  "restrictedFields": {
    "admins.view": ["phoneNumber", "lastLoginAt"],
    "users.view": ["email", "phoneNumber"]
  }
}
```

## 职能特权组合装配

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | 清空并重写整个角色能力表（含字段过滤限制 JSON）。此操作会完全覆写原本的数据行。 | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | 抽出所有配置好功能的详细记录用于界面展示勾选状态。 | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | 使得分公司从母公司拉取、更新同步并覆写权限继承逻辑。 | roles.update | -- |

<!-- PUT /roles/{id}/permissions — Assign Permissions -->
```json
// Request: Replace all permissions for this role
{
  "permissionIds": [
    "perm-admins-view",
    "perm-admins-create",
    "perm-users-view",
    "perm-dashboard-view"
  ],
  "restrictedFields": {
    "perm-admins-view": ["email", "phoneNumber", "lastLoginIp"],
    "perm-users-view": ["email"]
  }
}

// Response (200)
{
  "message": "Permissions updated",
  "totalPermissions": 4,
  "restrictedFieldsCount": 2
}
```

## 租户跨级与范围管理

公司无法为自己设立一个系统并未赋予的最高层权限。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | 请求获取自己权限范围内的角色大库。 | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | 请求获取本租户真实合法可以勾选的核心动作集。 | Bearer Token | -- |

## 绝对能力字典 (仅读)

由于在后端 C# [RequirePermission] 直接编译固化，该体系天然防注入，仅能进行浏览并读取。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | 获取平台已部署具备的全域操作清单。 | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | 查询当下访问令牌所有效的自身能做之事。 | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | 获取权限的详情描述和标识。 | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | 以类别为键值（如：users、system），用于构建整齐的权限配置清单界面。 | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | 超级管理员分配公司时调用：浏览可分发的功能。 | tenants.create | -- |

<!-- GET /permissions/categories — Response -->
```json
[
  {
    "name": "Admin Management",
    "slug": "admins",
    "permissions": [
      { "id": "p1", "name": "admins.view", "description": "View admin list" },
      { "id": "p2", "name": "admins.create", "description": "Create new admins" },
      { "id": "p3", "name": "admins.update", "description": "Update admin details" },
      { "id": "p4", "name": "admins.delete", "description": "Delete admins" }
    ]
  },
  {
    "name": "User Management",
    "slug": "users",
    "permissions": [
      { "id": "p5", "name": "users.view", "description": "View user list" },
      { "id": "p6", "name": "users.create", "description": "Register users" }
    ]
  }
]
```

> [!NOTE]
> 如果需要抹去一个权限，只能从 C# 源码层移除并重发布，系统重启时会自动抹除对应的历史关联。

---

## See Also

- [操作员管理 API (Admin Management)](../../technical-docs/26-api-reference)
- [企业租户控制 API (Tenant Management)](../../technical-docs/26-api-reference)
- [数据保护](../../technical-docs/22-security)

