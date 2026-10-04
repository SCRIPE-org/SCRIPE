# 用户订阅

第二层级用户方案订阅管理，具有完整的生命周期、自动对账、功能门禁和自助服务能力。

### 🔄 完整生命周期

免费 → 试用 → 激活 → 逾期 → 已取消 → 已过期，具备全自动状态流转。

### 🤖 自动对账

每日后台作业自动处理试用到期、自动续费与方案过期。

### 🎛️ 功能门禁

UserFeatureCheckerService 根据用户的方案解析其可访问的具体功能模块。

### 👤 自助服务

用户可通过 /me 终端接口查看自身的订阅状态和配额。

### 📋 审计追踪

不可变的 Cancel+Replace 模式保留每个计费周期的完整历史轨迹。

### 🔔 领域事件

Created、Cancelled 和 Renewed 事件无缝流转至 Webhook 与通知系统。

## 订阅生命周期

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## 自动对账机制

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [租户方案](../../commercial-docs/29-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../commercial-docs/29-modules/entitlements)
- [账单与支付](../../commercial-docs/29-modules/entitlements)

