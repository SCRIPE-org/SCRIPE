# 企业租户控制 API (Tenant Management)

租户配置与限制、隔离沙盒创建、层级树状图查询、资源限制与 Logo 美化设定。

此 API 主导平台的 SASS 化基础，让租户可以自行开设下级分公司、调节限额和读取统计报表。

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## 公司/租户的 CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | 检索该层级有权限看到的分公司列表。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | 获取一家公司的全局统筹数据及层级网络标识。 | tenants.view | -- |
| `POST` | `/api/v1/tenants` | 在本租户下生成一家全新的隔离机构 (Child Tenant)。 | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | 维护公司的名称等属性和访问标识字符 (slug)。 | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | 深水炸弹：软删除该租户同时剥夺旗下所有层级员工的进入权限。 | tenants.delete | -- |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## 架构层级与数据统计

分公司通过递归的 ParentTenantId 相连，以路径和深度形成树状家族。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | 要求服务端组合家族树形 JSON 结构发送。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | 获取目标节点下第一序列的直系子公司。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | 快捷入口：获取自己旗下的直系公司。 | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | 拉取数据库汇总：该公司的总体占用量（人员额度数、存储占用量等）。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | 抽出属于此公司的直接行政人员列表。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | 列出为该公司的员工配置好的角色方案库。 | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | 列出父级公司允许这家公司享受或执行的系统基础能力名单。 | tenants.view | -- |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## 企业规则设定配置区

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | 完整的策略池：容量拦截、登入策略及外观设定。 | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | 改写配额 (-1 意为无限)、更改基础密码规则或切换基础语系。 | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | 提供修改本体公司参数的短路径（无需明文传入 Tenant Id）。 | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | 为公司的 White-Label 客制化传入视觉徽标资源。 | tenants.update | -- |

> [!NOTE]
> 分公司只能调整不冲突的配置。凡由上级公司锁死的部分，下级必须受制于最高要求。

---

## See Also

- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)
- [RBAC 角色权限分发 API](../../technical-docs/05-api-reference)
- [数据保护](../../technical-docs/04-security)

