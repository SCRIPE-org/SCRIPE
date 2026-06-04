# 权益总览 (Entitlements Overview)

一个完整的企业级权益引擎，通过版本、订阅和基于租户的功能控制，将您的平台转化为具有差异化竞争力的 SaaS 产品。

停止在代码库中硬编码计划检查。SCRIPE 的权益模块提供了一个全栈式的、API 级别的功能门控 (feature gating) 引擎。它基于租户订阅的版本、活动中的自定义覆盖以及实时的配额计数器，自动强制执行每个租户能做和不能做的事情。

## 为什么选择内置的权益系统？

大多数 SaaS 平台只是将功能开关 (feature flags) 作为事后的补救措施。SCRIPE 通过 IRequireFeature 接口将权益直接集成到 CQRS 管道中，这意味着您可以自动对每个命令进行门控保护，而无需编写任何一行自定义中间件代码。

### layers 版本 (计划)

命名的功能包，如基础版、专业版、企业版，用于定义每个计划包含的内容。

### refresh-cw 订阅生命周期

分配、升级、降级、挂起和续订租户订阅，并提供完整的审计跟踪。

### key 功能目录

布尔型、数字型和字符串型功能类型，具有系统预设的默认值和自定义扩展能力。

### sliders 基于租户的覆盖

为单个租户自定义任何功能值 —— 非常适合企业级交易或 Beta 测试访问。

### bar-chart 配额执行

带有 QuotaCounter 实体的数字功能将在管道级别被自动强制执行。

### git-branch 版本化与发布控制

通过立即、灰度 (canary) 或计划发布策略部署版本变更。

## 工作原理

每个实现了 IRequireFeature 的 API 命令都会被 FeatureCheckBehavior 管道拦截。系统会解析该租户的有效功能值（覆盖 → 版本 → 默认值），然后决定是允许执行，还是返回清晰的“功能已禁用”响应。

**Entitlements Resolution Flow**

```mermaid
graph LR
    req["API Request"]
    pipe(["AstraFlow Mediator Pipeline"])
    check(["IRequireFeature Check"])
    resolve{{"Resolve Tenant Features"}}
    allow(["Execute ✓"])
    deny["Feature Disabled ✗"]
    req --> pipe
    pipe --> check
    check --> resolve
    resolve -->|"Allowed"| allow
    resolve -->|"Blocked"| deny
```

## 解析优先级

当系统解析某个租户的功能值时，它会按照严格的优先级顺序检查数据源。最先提供值的数据源胜出。

| 优先级 | 数据源 | 使用场景 |
| --- | --- | --- |
| 1 (最高) | 租户覆盖 (Tenant Override) | 定制企业交易、促销、Beta 测试 |
| 2 | 活动订阅 → 版本 | 标准的基于计划的功能访问 |
| 3 | 附加订阅 (Add-ons) | 单独购买的可选功能包 |
| 4 (最低) | 功能默认值 | 没有其他数据源适用时的后备选项 (Fallback) |

## 商业价值

| 面临挑战 | 没有 SCRIPE | 使用 SCRIPE 权益模块 |
| --- | --- | --- |
| 计划差异化 | 硬编码的 if/else 检查散布在代码各处 | 每个版本的自动化管道级别门控 |
| 企业级定制交易 | 需要为每个特殊情况部署代码 | 几秒钟内通过 API 实现基于租户的覆盖 |
| 使用限制 | 手动计数和验证 | QuotaCounter 自动执行 |
| 计划变更 | 风险极高的数据库迁移 | 实时升级/降级以及影响分析 |
| 功能发布 | 大规模部署会危及所有租户 | 灰度发布 (Canary) 和计划发布策略 |

> [!TIP]
> 权益模块已完全集成到 AstraFlow mediator 管道中。实现了 IRequireFeature 的命令将被自动进行门控检查 —— 您的业务逻辑将保持纯粹和聚焦。

---

## See Also

- [版本与计划 (Editions & Plans)](../../commercial-docs/19-modules/entitlements)
- [功能管理 (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [商业许可与投资回报](../../commercial-docs/17-pricing)

