# 订阅 (Subscriptions)

具有完整生命周期管理、多币种定价、促销活动、试用、降级、过期行为和高级分析导出的租户-版本绑定。

订阅将租户与版本（计划）连接起来。每个租户都有一个决定其版本的基础订阅，也可以选择附加订阅以获得额外功能。订阅系统负责处理从分配到续订、降级、挂起和取消的完整生命周期——内置多币种定价和促销折扣追踪支持。

## 订阅实体

TenantSubscription（租户订阅）通过生命周期跟踪将租户绑定到版本。它支持多种订阅类型和状态，以实现全面的生命周期管理。

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key (auto-generated) |
| TenantId | Guid | The tenant this subscription belongs to |
| EditionId | Guid | The edition (plan) the tenant is subscribed to |
| Type | enum | Base (primary), Trial, or AddOn |
| Status | enum | Active, Suspended, Cancelled, Expired, PendingActivation |
| StartDate | DateTime | When the subscription started |
| EndDate | DateTime? | When the subscription ends (null for indefinite) |
| TrialEndsAt | DateTime? | When the trial period expires |
| GracePeriodEndsAt | DateTime? | Grace period end after trial/payment failure |
| ExpiryBehavior | enum | What happens on expiry: Fallback, Suspend, Downgrade |
| DowngradedFromEditionId | Guid? | If this is a fallback/downgrade subscription, the original edition ID |
| SuspensionReason | string? | Human-readable reason for suspension (e.g. 'Late payment') |
| Currency | enum | Billing currency for this subscription (USD, EUR, etc.) |
| BaseAmount | decimal | Edition base price locked at subscription time |
| TotalAmount | decimal | Final billed amount after adjustments |
| IsCustomPrice | bool | True if an admin set a custom negotiated price |
| PaymentGateway | enum | Which payment gateway manages this subscription (Stripe, PayPal, Paymob, Manual) |
| GatewaySubscriptionId | string? | Gateway subscription ID (e.g., Stripe sub_xxx) |
| GatewayCheckoutSessionId | string? | The hosted checkout session ID expected to pay for this subscription |
| ConcurrencyStamp | Guid | Optimistic concurrency stamp to prevent race conditions |
| CreatedAt | DateTime | When the subscription was created |
| UpdatedAt | DateTime? | Last modification timestamp |

## 状态生命周期

订阅在其生命周期中会经历一系列状态：

```mermaid
graph LR
    pending["Pending"]
    %% pending: Awaiting activation
    active["Active"]
    %% active: Full access
    suspended["Suspended"]
    %% suspended: Access paused
    cancelled["Cancelled"]
    %% cancelled: Terminated
    expired["Expired"]
    %% expired: Past end date
    pending -->|"Activate"| active
    active -->|"Suspend"| suspended
    suspended -->|"Resume"| active
    active -->|"Cancel"| cancelled
    active -->|"End date passes"| expired
```

## 订阅类型

每个订阅都有一个类型，它决定了计费周期和行为：

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## 过期行为

当订阅过期时，ExpiryBehavior 设置决定了接下来会发生什么：

| Behavior | When Triggered | What Happens | Ideal For |
| --- | --- | --- | --- |
| Downgrade | Subscription end date passes | Tenant auto-assigned to a free/basic edition | Freemium models — always have a free tier |
| Suspend | Subscription end date passes | Tenant access is fully blocked, data preserved | Strict enforcement — pay or lose access |
| Grace | Subscription end date passes | Full access for GracePeriodDays, then suspend | Give tenants time to renew (e.g. 7-day grace) |

<!-- ExpiryBehavior Enum -->
```csharp
public enum ExpiryBehavior
{
    /// <summary>Auto-assign tenant to the default/free edition</summary>
    Downgrade = 0,
    
    /// <summary>Suspend the tenant's access entirely</summary>
    Suspend = 1,
    
    /// <summary>Allow a grace period before suspending</summary>
    Grace = 2,
}
```

## 订阅操作

订阅模块支持一套全面的生命周期操作。每个操作都会使订阅转换到新状态，并带有完整的审计跟踪。

### 分配订阅

创建新的订阅以将租户链接到版本。如果租户已有活动订阅，先前的订阅将被自动取消。支持可选的货币、促销代码和过期行为参数。

<!-- POST /api/v1/subscriptions -->
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "editionId": "660e8400-e29b-41d4-a716-446655440001",
  "subscriptionType": "Monthly",
  "autoRenew": true,
  "expiryBehavior": "Grace",
  "gracePeriodDays": 7
}
```

### 升级与降级 (Upgrade & Downgrade)

租户可以在不同版本之间移动。升级会立即应用，新版本的功能立即生效。降级会首先检查 OverflowPolicy，以处理超出新限制的资源。

> [!WARNING]
> 降级时，目标版本的溢出策略 (OverflowPolicy) 决定了对超出新限制的资源的处理方式。在进行更改之前，请始终使用'降级影响'端点预览效果。

### 降级影响分析

在更改租户的版本之前，请使用'降级影响'端点预览哪些资源会发生溢出。响应会列出将超出新版本限制的所有功能，以及当前使用量与新限制的对比。

<!-- GET /api/v1/subscriptions/{id}/downgrade-impact?targetEditionId={edId} -->
```json
{
  "canDowngrade": false,
  "impacts": [
    {
      "featureName": "MaxAdmins",
      "currentValue": "50",
      "newValue": "5",
      "currentUsage": 12,
      "isOverflow": true,
      "overflowAmount": 7,
      "resolution": "Must remove 7 admins before downgrading"
    },
    {
      "featureName": "Chat.Enabled",
      "currentValue": "true",
      "newValue": "false",
      "currentUsage": null,
      "isOverflow": false,
      "resolution": "Feature will be disabled"
    }
  ],
  "overflowPolicy": "Block",
  "recommendation": "Remove 7 admin users or choose a plan with ≥12 admin slots"
}
```

### 试用转换 (Trial Conversion)

试用订阅具有 TrialEndDate（试用结束日期）。当试用版升级为付费计划时，IsTrialConverted 将设置为 true，并且订阅将转换为新类型。如果试用在未转换的情况下过期，ExpiryBehavior 将决定接下来的操作。

```mermaid
graph LR
    trial["Trial"]
    %% trial: Free trial period
    convert["Convert"]
    %% convert: Choose paid plan
    paid["Paid"]
    %% paid: Full subscription
    exp["Expired"]
    %% exp: Trial not converted
    trial -->|"Upgrade"| convert
    convert -->|"Auto-assign"| paid
    trial -->|"TrialEndDate passes"| exp
```

## 续订 — 新行模式 (B2)

续订会创建新的 TenantSubscription 行，而不是覆盖现有记录（Stripe 模式）。旧订阅标记为已过期（IsActive=false），同时创建新行，包含新的 Id、StartDate=UtcNow、重新计算的定价和转移的促销详情。这为每个计费周期保留了完整的收入审计跟踪。

### 收入审计跟踪

每个计费周期在数据库中生成自己的不可变行，包含续订时锁定的定价。这实现了精确的财务报告：MRR 趋势、按周期的流失分析和每个周期的退款跟踪。

## 促销到期跟踪 (A1)

当应用 DurationDays > 0 的促销时，系统计算 PromotionExpiresAt 时间戳。每次续订时，处理程序检查 UtcNow > PromotionExpiresAt — 如果促销已过期，折扣将被移除且不会转移到新的订阅行。

## 乐观并发 (E1)

每个 TenantSubscription 都有标记为 [ConcurrencyCheck] 的 ConcurrencyStamp (Guid)。该戳在每次写操作时刷新。这防止了竞态条件 — 例如并发取消 + 对账任务 — 通过在冲突时抛出 DbUpdateConcurrencyException。

## 输入验证 (G1)

所有 8 个订阅命令都有专用的 FluentValidation 验证器。验证器使用 ILocalizer 提供本地化错误消息（EN + AR）。业务规则包括：不能以试用方式续订、正数退款金额、字符串长度限制。

## 跨模块集成 (H1)

订阅生命周期事件发布由身份模块消费的领域事件。当订阅被暂停时，所有租户管理员以 DeactivationReason='SubscriptionSuspended' 被停用。恢复时，只有因暂停而停用的管理员被重新激活。

> [!TIP]
> 三个停用原因：'Manual'（永不自动重新激活）、'SubscriptionSuspended'（恢复时重新激活）、'SubscriptionExpired'（到期时停用）。

## API 端点 (Endpoints)

订阅控制器提供了涵盖完整订阅生命周期的 13 个端点：

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | 列出所有订阅（支持分页，可按状态/类型/租户过滤） | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | 通过 ID 获取订阅详情 | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | 创建新订阅（将租户分配给版本，含货币/促销） | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | 升级到更高的版本 | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | 降级到较低的版本（会检查 OverflowPolicy） | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | 在执行前预览降级影响 | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | 挂起订阅（阻止租户访问） | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | 恢复已挂起的订阅 | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | 永久取消订阅 | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | 续订即将过期的订阅 | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | 获取特定租户的活动订阅 | JWT | `subscriptions.view` |

---

## See Also

- [权益总览 (Entitlements Overview)](../../technical-docs/09-modules/entitlements)
- [版本 (Editions)](../../technical-docs/09-modules/entitlements)
- [功能覆盖 (Feature Overrides)](../../technical-docs/09-modules/entitlements)

