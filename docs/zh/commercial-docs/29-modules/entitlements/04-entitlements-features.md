# 功能管理 (Feature Management)

定义、分类和执行布尔、数字和字符串功能，具有自动配额跟踪和高性能缓存。

功能是权益系统的原子构建块。每个可以按计划进行开关、限制或配置的能力都被定义为一个“功能”。系统支持三种值类型、自动数据植入 (seeding) 以及实时配额执行。

## 功能值类型

每个功能都有一个特定的值类型，它决定了如何在版本和覆盖中对其进行评估、存储和执行。

| 类型 | 值 | 示例 | 执行机制 (Enforcement) |
| --- | --- | --- | --- |
| 布尔型 (Boolean) | true / false | ApiAccess, CustomDomain, SSO | 功能门控：允许或拦截 |
| 数字型 (Numeric) | 整数值 | MaxUsers: 50, StorageGB: 100 | QuotaCounter：超出时自动拒绝 |
| 字符串型 (String) | 自由文本 | SupportTier: 'Priority', Theme: 'dark' | 配置值，无强制执行机制 |

## 系统功能 vs 自定义功能

### lock 系统功能

在应用启动时预先植入。不可变且始终存在。定义平台的核心能力（例如 MaxUsers, ApiAccess）。

### edit 自定义功能

由管理员在运行时通过 API 创建。非常适合随着产品迭代而发展的模块专属功能。

## 自动配额执行

数字功能可以关联 QuotaCounter 实体以跟踪实时使用情况。当命令为数字功能实现 IRequireFeature 时，FeatureCheckBehavior 管道会自动将当前计数与允许的限制进行对比。

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## 高性能功能缓存

解析后的功能值按租户被积极地缓存，以确保零延迟的授权检查。每当版本、订阅或覆盖发生变化时，缓存都会自动失效。

### zap 亚毫秒级查询

解析的功能按租户缓存在内存中。管道检查只需几微秒即可完成，而不是几毫秒。

### refresh-cw 自动失效机制

对版本、订阅或覆盖的任何更改都会立即使受影响租户的功能缓存失效。

## API 端点 (Endpoints)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> 系统功能在每次应用启动时会自动从代码中植入。这意味着您的功能目录与实际的代码库保持完美同步 —— 无需手动管理数据库。

---

## See Also

- [版本与计划 (Editions & Plans)](../../commercial-docs/29-modules/entitlements)
- [基于租户的覆盖 (Overrides)](../../commercial-docs/29-modules/entitlements)
- [权益总览 (Entitlements Overview)](../../commercial-docs/29-modules/entitlements)

