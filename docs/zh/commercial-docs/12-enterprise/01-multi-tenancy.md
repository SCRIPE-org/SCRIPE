# 企业级多租户

军用级的企业多租户系统，具有严格的行级隔离、无限的层级继承以及海量的按租户配置覆盖。

SCRIPE 专为 B2B 规模而设计。它提供真正的分层多租户架构，允许您自信地在同一个全球部署中托管世界 500 强客户，同时保证绝对的加密隔离。

## 数学上可证明的隔离

我们摒弃了危险的“共享数据库、软删除”方法。SCRIPE 实现了严格的、基于鉴别器 (discriminator) 的行级租户系统，由 Entity Framework 的全局查询过滤器在物理上强制执行。开发人员实际上无法查询另一个租户的数据，从根本上消除了 SaaS 中最具破坏性的一类漏洞。

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## 隔离担保

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## 自治的租户覆盖配置

多租户远不止数据隔离那么简单。系统中的每个租户都充当一个自治的虚拟应用程序。他们可以独立定义默认语言、功能标志、UI 主题和 Webhook 订阅，而不会影响全局集群。

### globe 深度白标定制 (White-Label)

租户可以透明地注入自定义 CSS 变量、品牌资产和定制邮件域名。

### shield 租户特定的加密配置

允许租户自行决定其密码复杂性、JWT 生命周期和多因素认证要求。

### zap 动态功能开关 (Feature Toggles)

严格在单个租户基础上，细粒度地启用或禁用特定的平台模块。

### key 基于版本的计划管理

通过权益模块将租户分配到版本（计划），支持基于租户的功能覆盖、订阅生命周期管理以及自动配额执行。

## 无摩擦的白标能力

提供优质的高端定制体验。我们的架构允许每个路由、电子邮件模板和 React 组件无缝适应当前认证租户的具体品牌要求。

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## 分层控制平面

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## 自定义域名管理

每个租户在创建时自动获得一个品牌子域名（例如 acme.yourplatform.com），并可添加无限自定义域名（例如 app.acme.com），支持完整的 DNS 所有权验证。整个域名系统完全由配置驱动——更改平台域名、CNAME 目标和验证前缀无需任何代码更改。

### globe 自动生成的子域名

每个租户在创建时立即获得品牌子域名（{code}.{PlatformDomain}）——始终已验证、始终活跃，无需手动设置。

### link 自定义域名映射

租户可以使用自己的域名（例如 app.acme.com）获得完整的白标体验。自定义域名通过 API 或管理面板添加。

### shield DNS 所有权验证

通过 CNAME 和 TXT DNS 记录进行加密域名所有权验证。防篡改验证令牌确保没有域名可以被劫持。

### settings 零代码配置

整个域名系统由 appsettings.json 驱动——平台域名、CNAME 目标、验证前缀和令牌格式。无需重新编译。

### zap 主域名选择

管理员可以将任何已验证的域名指定为主域名。主域名用于规范 URL、电子邮件品牌和 OAuth 重定向解析。

### key 即时平台品牌重塑

更改 4 个配置值即可对整个平台进行品牌重塑。所有现有租户、DNS 说明和验证令牌自动适配。

### 企业白标域名架构

自定义域名系统实现真正的 B2B 白标，您的平台客户可以在自己的品牌域名下展示您的 SaaS 产品。管理面板提供引导式 DNS 设置说明和一键复制功能，验证流程为自助服务——无需提交支持工单。

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### 域名管理 API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> B2B SaaS 超能力：您的企业客户可以使用自己的自定义域名，将其设为主域名，并在自己的企业品牌下向最终用户展示您的平台——全部通过管理面板自助完成。

---

## See Also

- [细粒度访问控制](../../commercial-docs/12-enterprise)
- [审计与合规引擎](../../commercial-docs/12-enterprise)

