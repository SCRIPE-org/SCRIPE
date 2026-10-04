# 版本与计划 (Editions & Plans)

使用 SCRIPE 强大的版本引擎来定义、管理和版本化您的 SaaS 产品计划。

版本是您的 SaaS 定价策略的构建块。每个版本将特定的一组功能值（布尔开关、数字限制、字符串配置）捆绑到一个命名的计划中，该计划可以通过订阅分配给租户。

## 什么是版本 (Editions)？

版本是一个命名的计划（例如“基础版”、“专业版”、“企业版”），它定义了功能值的特定组合。当租户订阅某个版本时，他们会自动获得该版本定义的精准功能访问权限 —— 不多也不少。

<!-- Edition Example: Pro Plan -->
```json
{
  "name": "Pro",
  "scope": "System",
  "isDefault": false,
  "overflowEditionId": "enterprise-id",
  "features": [
    { "feature": "MaxUsers",     "value": "50" },
    { "feature": "ApiAccess",    "value": "true" },
    { "feature": "StorageGB",    "value": "100" },
    { "feature": "CustomDomain", "value": "true" },
    { "feature": "Priority",     "value": "Standard" }
  ]
}
```

## 系统版本 vs 零售版本 (Retail)

| 作用域 | 创建者 | 使用场景 |
| --- | --- | --- |
| 系统 (System) | 平台所有者（根租户） | 对所有租户可用的全局计划（基础、专业、企业版） |
| 零售 (Retail) | 经销商租户 | 为其子租户提供的定制计划（白标转售） |

## 溢出策略 (Overflow Policies)

当租户超出其版本限制时，溢出策略决定了后续行为。这可以在不破坏用户体验的情况下，创造自然的向上销售 (upsell) 路径。

### arrow-up 建议升级 (Suggest Upgrade)

当达到限制时，系统会返回指向溢出版本的升级建议 —— 从而创建无缝的向上销售路径。

### alert-triangle 硬性拦截 (Hard Block)

严格执行限制。命令将被拒绝，并带有明确的错误消息，指示当前计划的功能已达到容量上限。

## 版本控制与发布

版本控制允许您修改计划功能，而不会中断现有订阅者。创建具有更新功能值的新版本，然后选择您的发布策略。

| 策略 | 行为 | 最佳适用场景 |
| --- | --- | --- |
| 立即 (Immediate) | 所有已订阅租户立即更新 | Bug 修复，安全补丁 |
| 灰度 (Canary) | 基于百分比的逐步发布 | 功能实验，降低风险 |
| 计划 (Scheduled) | 在特定日期/时间部署 | 对齐产品发布节奏，计费周期 |

## API 端点 (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/editions` | [List all editions] | Required | `Editions.View` |
| `POST` | `/api/editions` | [Create new edition] | Required | `Editions.Create` |
| `PUT` | `/api/editions/{id}` | [Update edition] | Required | `Editions.Update` |
| `DELETE` | `/api/editions/{id}` | [Delete edition] | Required | `Editions.Delete` |
| `POST` | `/api/editions/{id}/features` | [Set edition features] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions` | [Create edition version] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions/{vId}/apply` | [Apply version (rollout)] | Required | `Editions.Update` |

> [!TIP]
> 版本永远不会从数据库中被真实删除 —— 它们被软删除 (soft-delete) 以保留订阅历史记录和审计跟踪。活动状态的订阅会完全阻止版本的删除。

---

## See Also

- [权益总览 (Entitlements Overview)](../../commercial-docs/29-modules/entitlements)
- [订阅管理](../../commercial-docs/29-modules/entitlements)
- [商业许可与投资回报](../../commercial-docs/27-pricing)

