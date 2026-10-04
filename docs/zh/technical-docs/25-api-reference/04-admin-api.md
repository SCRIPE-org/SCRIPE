# 操作员管理 API (Admin Management)

运维人员的维护与巡查通道：建立删除、批量行动和最高权限的临场借用 (Impersonation)。

该模块管控租户内部的操作员。所有操作需要具备 admins.* 的专门权限。

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## 核心增删改查端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | 针对全租户或跨租户的管理员多维度列表探查与分页。 | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | 获取某个管理员的精确历史、所属角色以及关联标识。 | admins.view | -- |
| `POST` | `/api/v1/admins` | 分配新的管理员席位并入职到指定的租户下。 | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | 管理该人员的状态和所从属的角色指派。 | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | 标记废弃该职员（采用软删除以备复职和记录保留）。 | admins.delete | -- |

#### List (GET)

<!-- GET /admins?page=1&pageSize=10&search=john -->
```json
{
  "items": [
    {
      "id": "admin-uuid",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": "role-uuid", "name": "SuperAdmin" },
      "isActive": true,
      "isBlocked": false,
      "lastLoginAt": "2026-02-20T14:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

#### Create (POST)

<!-- POST /admins — Request -->
```json
{
  "email": "newadmin@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "AdminP@ss123!",
  "roleId": "role-uuid",
  "tenantId": "tenant-uuid",
  "phoneNumber": "+1234567890"
}
```

#### Update (PUT)

<!-- PUT /admins/{id} — Request -->
```json
{
  "firstName": "Janet",
  "lastName": "Smith-Jones",
  "roleId": "new-role-uuid",
  "phoneNumber": "+9876543210",
  "isActive": true
}
```

## 紧急行动接口

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | 复苏或解禁账号活动权限。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | 软隔离（禁止其下次使用系统）。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | 高安防禁令：系统管理员手动直接拉黑。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | 取消黑名单属性恢复常态。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | 重置因多次尝试登录触发的锁定计步器。 | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | 不经当事人许可直接置换其密码并寄送初始密码邮箱。 | admins.update | -- |

## 群体批量处决与管理 (Bulk Operations)

接收海量的管理员 ID 或者搜索条件并在一次网络消耗与 SQL 事务下整体干预。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | 整体激活名单人员。 | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | 整体隔离名单人员。 | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | 批量扫入垃圾桶。 | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | 清场命令：使用已配置好的过滤项（Filter）清空目标，可用 excludeIds 设立白名单避开误伤。 | admins.delete | -- |

#### Bulk by IDs

<!-- POST /admins/bulk-delete — By ID Selection -->
```json
{
  "ids": [
    "admin-uuid-1",
    "admin-uuid-2",
    "admin-uuid-3"
  ]
}

// Response (200)
{ "affected": 3, "message": "3 admins deleted" }
```

#### Bulk All (Filtered)

<!-- POST /admins/bulk-delete-all — Filter-Based -->
```json
// Deletes ALL matching the current filter (scoped to tenant)
{
  "filter": {
    "search": "inactive",
    "isActive": false,
    "roleId": "role-uuid"
  },
  "excludeIds": ["protected-admin-uuid"]
}

// Response (200)
{ "affected": 47, "message": "47 admins deleted" }
```

## 跨维模拟登录 (Impersonation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | 使用 SuperAdmin 的名义获取另一级管理者的等效权限去查看和定位他们界面的 BUG。 | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | 强制结束这场高维干涉还原最初的令牌权限。 | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | 最高权力的割让：将所有者皇冠易主他人（此操作由执行方剥夺自己触发，高度受限）。 | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | 将普通账户套上保护光环，使得它不再会受到误删或清场命令的影响。 | SuperAdmin only | -- |

> [!WARNING]
> 开启此模式时，一切操作会在底层的审计记录上签下两层名字，伪装者绝对无法嫁祸或掩盖痕迹，1 小时自动被系统踢出。

## 查询参数格式化指引

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| page | int | 1 | Page number (1-based) |
| pageSize | int | 10 | Items per page (max 100) |
| search | string | — | Search in name, email |
| sortBy | string | createdAt | Sort field |
| sortDirection | string | desc | asc or desc |
| isActive | bool? | — | Filter by active status |
| isBlocked | bool? | — | Filter by block status |
| roleId | Guid? | — | Filter by role |

---

## See Also

- [管理端认证 API](../../technical-docs/25-api-reference)
- [RBAC 角色权限分发 API](../../technical-docs/25-api-reference)
- [企业租户控制 API (Tenant Management)](../../technical-docs/25-api-reference)

