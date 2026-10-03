# 租户方案

B2B2C 方案构建器，使租户能够通过功能捆绑、定价和生命周期管理为其终端用户创建订阅方案。

### 🏗️ 可视化方案构建器

租户管理员通过简洁的 UI 构建订阅方案——无需编写代码。

### 🔑 功能捆绑

为每个方案附加无限制的键/值功能标记，以精确控制用户权限。

### 💰 灵活定价

月付、年付、终身和免费计费周期，支持按方案配置币种。

### 👥 用户限制

设置每个方案的最大订阅者数，或配置 -1 允许无限制增长。

### ⏳ 免费试用

按方案配置试用期——用户在确认付费订阅前先体验功能。

### 🔒 租户隔离

方案按租户完全物理隔离——不同租户之间无可见性。

## 什么是租户方案？

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## 方案配置

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [权益总览 (Entitlements Overview)](../../commercial-docs/29-modules/entitlements)
- [账单与支付](../../commercial-docs/29-modules/entitlements)
- [用户订阅](../../commercial-docs/29-modules/entitlements)

