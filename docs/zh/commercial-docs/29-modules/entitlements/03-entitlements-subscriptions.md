# 订阅管理

租户订阅的完整生命周期管理，提供多币种定价、促销折扣、升级/降级影响分析、试用机制、过期处理以及全面的分析导出。

订阅是租户和版本之间的桥梁。它们定义了租户当前所在的计划、开始和过期时间，以及订阅生命周期发生变化时系统应如何表现。凭借内置的多币种定价和促销折扣跟踪，SCRIPE 提供了货币化所需的一切。

## 订阅生命周期

每个订阅都遵循一个明确定义的状态机。系统会自动强制执行有效的状态转换，并在每个阶段发出领域事件，以用于审计和集成目的。

**Subscription Status Lifecycle**

```mermaid
graph LR
    pending["Pending"]
    active(["Active"])
    trial(["Trial"])
    suspended{{"Suspended"}}
    expired["Expired"]
    cancelled["Cancelled"]
    pending -->|"Activate"| active
    pending -->|"Start trial"| trial
    trial -->|"Convert"| active
    trial -->|"Trial ends"| expired
    active -->|"Suspend"| suspended
    suspended -->|"Reactivate"| active
    active -->|"Expiry date"| expired
    active -->|"Cancel"| cancelled
```

## 订阅类型

| 类型 | 持续时间 | 使用场景 |
| --- | --- | --- |
| 标准 (Standard) | 带有过期时间的固定期限 | 常规商业订阅 |
| 试用 (Trial) | 短期评估期 | 自动转换或过期的免费试用 |
| 附加 (Add-on) | 主订阅的补充 | 额外的功能包（例如：额外存储空间） |

## 关键操作

### plus-circle 分配订阅

将租户链接到具有开始日期、持续时间、货币、可选促销代码和自动续订配置的版本。

### arrow-up 计划升级 (Upgrade)

将租户移动到更高级别的版本。新功能立即可用，且可以调整订阅周期。

### arrow-down 计划降级 (Downgrade)

移动到较低级别的版本。系统提供完整的影响分析，在确认之前显示将丢失哪些功能。

### alert-triangle 影响分析

在任何降级操作之前，API 会返回受影响功能及当前使用量的详细分析 —— 防止意外的数据丢失。

## 过期行为

| 策略 | 行为 | 使用场景 |
| --- | --- | --- |
| 宽限期 (Grace Period) | 过期后 N 天内功能保持活动状态 | 给客户时间进行续订 |
| 立即拦截 (Immediate Block) | 订阅过期后立刻禁用功能 | 严格的配额执行 |
| 后备版本 (Fallback Edition) | 自动降级到默认（免费）版本 | 带有付费升级的免费增值 (Freemium) 模式 |

## 企业订阅管理

### file-text 不可变的收入审计跟踪

续订会创建新的订阅行，而不是覆盖现有记录。每个计费周期都保留锁定的价格，以确保精确的 MRR 趋势和财务审计。

### clock 智能促销过期管理

限时促销通过 PromotionExpiresAt 自动跟踪。续订时，过期的促销将被移除——新价格无缝生效。

### shield 竞态条件防护

每个订阅上的乐观并发戳可防止并行操作之间的冲突。企业级的数据完整性，无性能损失。

### check-circle 管道级别输入验证

所有 8 个订阅命令均受 FluentValidation 验证器保护，提供完全本地化的英语和阿拉伯语错误消息。

### link 跨模块管理员集成

订阅生命周期事件自动级联到身份管理。挂起时，所有租户管理员均被安全停用。恢复时，仅重新激活因挂起而停用的管理员。

## API 端点 (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/subscriptions` | [List all subscriptions] | Required | `Subscriptions.View` |
| `POST` | `/api/subscriptions/assign` | [Assign subscription to tenant] | Required | `Subscriptions.Create` |
| `PUT` | `/api/subscriptions/{id}/upgrade` | [Upgrade subscription edition] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/downgrade` | [Downgrade subscription edition] | Required | `Subscriptions.Update` |
| `GET` | `/api/subscriptions/{id}/downgrade-impact` | [Analyze downgrade impact] | Required | `Subscriptions.View` |
| `PUT` | `/api/subscriptions/{id}/suspend` | [Suspend subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/reactivate` | [Reactivate subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/cancel` | [Cancel subscription] | Required | `Subscriptions.Update` |

> [!TIP]
> 降级影响分析 API 是一款强大的销售留存工具。在客户进行降级前，准确向他们展示他们将失去什么 —— 从而创造自然的客户留存契机。

---

## See Also

- [版本与计划 (Editions & Plans)](../../commercial-docs/29-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../commercial-docs/29-modules/entitlements)
- [企业级多租户](../../commercial-docs/22-enterprise)

