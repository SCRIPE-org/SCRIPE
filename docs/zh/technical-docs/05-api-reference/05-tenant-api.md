# 企业租户控制 API (Tenant Management)

租户配置与限制、隔离沙盒创建、层级树状图查询、资源限制与 Logo 美化设定。

此 API 主导平台的 SASS 化基础，让租户可以自行开设下级分公司、调节限额和读取统计报表。

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/Tenants | All tenant management endpoints base path |
| Auth Required | Yes — Bearer Token | Requires authentication and relevant permissions |
| Permission Prefix | tenants.* | Standard actions map to tenants.view, tenants.create, tenants.update, tenants.delete |
| Tenant Gating | Enforced | Admins can only see/manage their own tenant and child/descendant tenants |

## 公司/租户的 CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants` | 检索该层级有权限看到的分公司列表。 | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}` | 获取一家公司的全局统筹数据及层级网络标识。 | tenants.view_details | -- |
| `POST` | `/api/v1/Tenants` | 在本租户下生成一家全新的隔离机构 (Child Tenant)。 | tenants.create | -- |
| `PUT` | `/api/v1/Tenants/{id}` | 维护公司的名称等属性和访问标识字符 (slug)。 | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}` | 深水炸弹：软删除该租户同时剥夺旗下所有层级员工的进入权限。 | tenants.delete | -- |

#### Get Tenant (GET)

<!-- GET /api/v1/Tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid-f8e7d6c5",
  "name": "Acme Corporation",
  "code": "ACME",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "description": "Acme Corporation global HQ",
  "address": "123 Main St, New York, NY",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Tenant (POST)

<!-- POST /api/v1/Tenants — Request & Response -->
```json
// Request Body
{
  "name": "Acme East Branch",
  "code": "ACME_EAST",
  "parentTenantId": "parent-tenant-uuid", // Optional
  "description": "Acme East region branch",
  "address": "456 East Ave, Boston, MA",
  "adminEmail": "east-admin@acme.com",
  "adminUsername": "eastadmin",
  "editionId": "edition-uuid-optional",
  "subscriptionType": "Monthly", // "Monthly" or "Annually" (Identity -> Entitlements bridge)
  "currency": "USD",
  "promotionId": null,
  "promoCode": null,
  "skipPayment": true
}

// Response (201 Created)
{
  "tenantId": "new-tenant-uuid",
  "adminId": "new-admin-uuid",
  "adminUsername": "eastadmin",
  "adminEmail": "east-admin@acme.com",
  "accountSetupUrl": "https://scripe.com/setup-account?token=setup-token-uuid",
  "subscriptionId": "subscription-uuid-from-entitlements",
  "editionAssignmentError": null
}
```

## 架构层级与数据统计

分公司通过递归的 ParentTenantId 相连，以路径和深度形成树状家族。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/tree` | 要求服务端组合家族树形 JSON 结构发送。 | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myChildren` | 快捷入口：获取自己旗下的直系公司。 | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myTenantAndChildren` | [apiReference.tenantApi.myTenantAndChildrenDesc] | admins.transfer | -- |
| `GET` | `/api/v1/Tenants/{id}/children` | 获取目标节点下第一序列的直系子公司。 | tenants.view_subTenants | -- |
| `GET` | `/api/v1/Tenants/{id}/stats` | 拉取数据库汇总：该公司的总体占用量（人员额度数、存储占用量等）。 | tenants.view_details | -- |
| `GET` | `/api/v1/Tenants/{id}/descendant-count` | [apiReference.tenantApi.descendantCountDesc] | tenants.view | -- |

#### Tenant Tree (GET /tree)

<!-- GET /api/v1/Tenants/tree — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "code": "HQ",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "code": "EAST",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "code": "EAST_SUB",
            "level": 2,
            "children": []
          }
        ]
      }
    ]
  }
]
```

#### Tenant Statistics (GET /stats)

<!-- GET /api/v1/Tenants/{id}/stats — Response -->
```json
{
  "adminCount": 12,
  "userCount": 342,
  "roleCount": 8,
  "subTenantCount": 3
}
```

## 管理员运维操作端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/admins` | 抽出属于此公司的直接行政人员列表。 | tenants.view_admins | -- |
| `GET` | `/api/v1/Tenants/{id}/roles` | 列出为该公司的员工配置好的角色方案库。 | tenants.view_roles | -- |

## RBAC 授权控制端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/creation-permissions` | [apiReference.tenantApi.creationPermissionsDesc] | tenants.create | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions` | 列出父级公司允许这家公司享受或执行的系统基础能力名单。 | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions/grouped` | [apiReference.tenantApi.permissionsGroupedDesc] | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/permissions` | [apiReference.tenantApi.updatePermissionsDesc] | tenants.update | -- |

## 企业规则设定配置区

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/settings` | 完整的策略池：容量拦截、登入策略及外观设定。 | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/settings` | 改写配额 (-1 意为无限)、更改基础密码规则或切换基础语系。 | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/logo` | 为公司的 White-Label 客制化传入视觉徽标资源。 | tenants.update | -- |

#### GET /settings Response

<!-- GET /api/v1/Tenants/{id}/settings — Response -->
```json
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 8,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 90,
  "loginLockoutThreshold": 5,
  "loginLockoutMinutes": 15,
  "require2FA": false,
  "auditRetentionDays": 90,
  "auditEnabled": true,
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "faviconUrl": "/uploads/tenants/favicon.ico",
  "primaryColor": "#1E40AF",
  "secondaryColor": "#1D4ED8",
  "companyName": "Acme Corporation",
  "loginHeadline": "Welcome to Acme Corp",
  "loginSubtitle": "Access the secure admin panel",
  "identityProviderMode": "Single",
  "loginBrandingJson": "{}",
  "dashboardThemeJson": "{}",
  "termsOfServiceUrl": "https://scripe.com/tos",
  "privacyPolicyUrl": "https://scripe.com/privacy"
}
```

#### PUT /settings Request

<!-- PUT /api/v1/Tenants/{id}/settings — Request -->
```json
// Body contains updated fields to override parent defaults or edit values
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 10,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 30,
  "loginLockoutThreshold": 3,
  "loginLockoutMinutes": 30,
  "require2FA": true,
  "companyName": "Acme Corp Extended",
  "primaryColor": "#1E3A8A"
}
```

## 请求基础信息

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/domains` | [apiReference.tenantApi.getDomainsDesc] | tenants.view | -- |
| `POST` | `/api/v1/Tenants/{id}/domains` | [apiReference.tenantApi.addDomainDesc] | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}/domains/{domainId}` | [apiReference.tenantApi.removeDomainDesc] | tenants.update | -- |
| `PUT` | `/api/v1/Tenants/{id}/domains/{domainId}/primary` | [apiReference.tenantApi.setPrimaryDomainDesc] | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/domains/{domainId}/verify` | [apiReference.tenantApi.verifyDomainDesc] | tenants.update | -- |

#### GET /domains Response

<!-- GET /api/v1/Tenants/{id}/domains — Response -->
```json
{
  "tenantId": "tenant-uuid-f8e7d6c5",
  "domains": [
    {
      "id": "domain-uuid-1",
      "domainName": "acme.myplatform.com",
      "isPrimary": true,
      "isCustom": false,
      "isVerified": true
    },
    {
      "id": "domain-uuid-2",
      "domainName": "custom.acme.com",
      "isPrimary": false,
      "isCustom": true,
      "isVerified": false,
      "verificationToken": "scripe-verification-token-xyz123...",
      "dnsRecordType": "TXT",
      "dnsRecordValue": "scripe-verification-token-xyz123..."
    }
  ]
}
```

#### POST /domains Request

<!-- POST /api/v1/Tenants/{id}/domains — Request -->
```json
{
  "domain": "custom.acme.com"
}
```

> [!NOTE]
> 分公司只能调整不冲突的配置。凡由上级公司锁死的部分，下级必须受制于最高要求。

---

## See Also

- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)
- [RBAC 角色权限分发 API](../../technical-docs/05-api-reference)
- [数据保护](../../technical-docs/04-security)

