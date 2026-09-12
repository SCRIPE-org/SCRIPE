# 基于租户的覆盖 (Overrides)

无论租户订阅了何种计划，都可以为单个租户自定义功能值，提供完整的审计跟踪和可选的过期设置。

覆盖功能是一个“逃生舱”，它让您的权益系统足够灵活，以适应真实商业世界。企业交易、促销优惠、Beta 测试以及合规例外，都需要能够在不改变底层计划的情况下，按租户自定义功能。

## 解析优先级链

覆盖位于解析优先级链的顶端。当系统解析某个租户的功能值时，覆盖值始终胜出 —— 无论版本或默认值如何设置。

**Feature Resolution Priority**

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub{{"2. Active Subscription → Edition Features"}}
    addon(["3. Add-on Subscriptions"])
    default["4. Feature Default Value (Lowest)"]
    override -->|"Not set? →"| sub
    sub -->|"Not set? →"| addon
    addon -->|"Not set? →"| default
```

## 真实商业场景

### briefcase 定制企业交易

一位世界 500 强客户的 Pro 计划需要 10,000 个用户，而通常上限是 500 个。设置一个覆盖即可 —— 无需更改代码，也无需定制版本。

### gift 促销升级

作为促销活动，为租户提供 30 天的 Premium 功能。设置一个带有过期时间的覆盖，在促销期结束后会自动还原。

### code Beta 功能访问

在向所有计划推出一项实验性功能之前，先为选定的租户启用它。在 Beta 测试期间，为特定租户覆盖该功能。

### clock 限时例外

监管合规要求可能需要临时开放功能权限。设置一个带有过期日期的覆盖 —— 系统会在过期后自动还原。

## 设置覆盖

通过一个简单的 API 调用即可设置覆盖。每个覆盖都包含功能、自定义值、可选的过期日期，以及用于审计的原因。

<!-- Override Request Example -->
```json
POST /api/tenant-features/{tenantId}/override
{
  "featureId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "value": "500",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Enterprise deal: Extended storage"
}
```

## 审计跟踪

每一次的覆盖操作都会被全面审计。系统会跟踪谁设置了覆盖、设置的时间、之前的值以及提供的原因。

| 事件 | 追踪的数据 | 目的 |
| --- | --- | --- |
| 已创建覆盖 | 功能、租户、值、原因、操作者、时间戳 | 合规与问责 |
| 已更新覆盖 | 旧值、新值、原因、操作者 | 更改历史追踪 |
| 覆盖已过期/已移除 | 功能、租户、最终值、操作者 | 还原验证 |

## API 端点 (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | [Get resolved features for tenant] | Required | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | [Set feature override] | Required | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | [Remove override] | Required | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | [List all overrides for tenant] | Required | `Features.View` |

> [!TIP]
> 覆盖是您销售武器库中最强大的工具。它们让您的销售团队在几分钟内达成企业级交易 —— 而不需要等待工程团队的开发冲刺 (Sprint)。

---

## See Also

- [功能管理 (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [订阅管理](../../commercial-docs/19-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../commercial-docs/19-modules/entitlements)

