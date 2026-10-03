# 同意管理

描述

同意管理提供用户同意状态的不可变记录。为了支持高性能查询以及法律上可辩护的审计跟踪，SCRIPE 使用双表架构，分为只增事务日志和缓存的物化视图。

> [!NOTE]
> **个人知情同意全生命周期合规治理**
> 
> 用户的每一次同意授权与撤回均以只追加快照落盘存证，附带客户端设备指纹、授权用途标识及版本号。

## 同意记录与验证流程

同意引擎协调显式前端知情同意、政策变更动态通知以及跨关联外部系统的撤回联动流转。

```mermaid
graph TD
    submit(["提交同意"])
    %% submit: 用户更新其首选项或提交同意表单。
    validate{{"FluentValidation 验证"}}
    %% validate: 验证法规约束和目的键的语法。
    ledger(["添加至日志"])
    %% ledger: 写入不可变的 ConsentRecord 事务，包含 IP 地址、用户代理、版本和操作。
    upsert(["更新快照状态"])
    %% upsert: 在 ConsentSnapshot 缓存中物化当前状态，以进行高性能权限检查。
    events["领域事件"]
    %% events: 通过 MediatR 发布 ConsentGrantedEvent 或 ConsentWithdrawnEvent。
    expiry["同意过期任务"]
    %% expiry: 每周后台任务分析版本差异并将过期的记录标记为需要重新同意。
    submit -->|"将详细信息提交给"| validate
    validate -->|"如果有效则添加事务"| ledger
    ledger -->|"更新缓存快照状态，基于"| upsert
    upsert -->|"成功时分发事件"| events
    expiry -->|"将 RequiresReConsent = true 标记在"| upsert
```

## 同意目的与设置

同意跟踪受全局配置文件和应用程序启动时播种的结构化同意目的的约束：

| 目的键 | 法律依据 | 强制性 | 排序顺序 | 有效 |
| --- | --- | --- | --- | --- |
| essential | 合同 | True | 1 | True |
| marketing | 同意 | False | 2 | True |
| analytics | 同意 | False | 3 | True |

<!-- AddConsentPurposeCommandValidator.cs -->
```csharp
RuleFor(x => x.RegulationProfileId).NotEmpty().WithMessage("Regulation profile ID is required.");
RuleFor(x => x.Key)
    .NotEmpty().WithMessage("Purpose key is required.")
    .MaximumLength(100).WithMessage("Purpose key must not exceed 100 characters.")
    .Matches(@"^[a-z0-9_\.\-]+$").WithMessage("Purpose key must use lowercase letters, digits, underscores, dots or hyphens.");
RuleFor(x => x.Name)
    .NotEmpty().WithMessage("Purpose name is required.")
    .MaximumLength(200).WithMessage("Purpose name must not exceed 200 characters.");
RuleFor(x => x.LegalBasis)
    .NotEmpty().WithMessage("Legal basis is required.")
    .MaximumLength(100).WithMessage("Legal basis must not exceed 100 characters.");
RuleFor(x => x.SortOrder)
    .GreaterThanOrEqualTo(0).WithMessage("Sort order cannot be negative.");
```

## 双表数据库架构

为同时确保数据库性能和合规审计完整性，同意跟踪将高写入量的事务与高读取量的权限检查隔离开来：

<!-- ConsentSnapshotRepository.cs -->
```csharp
public async Task UpsertAsync(ConsentSnapshot snapshot, CancellationToken ct = default)
{
    var existing = await context.Set<ConsentSnapshot>()
        .FirstOrDefaultAsync(s => s.SubjectId == snapshot.SubjectId
                               && s.PurposeId == snapshot.PurposeId
                               && s.TenantId == snapshot.TenantId, ct);
    if (existing is null)
        await context.Set<ConsentSnapshot>().AddAsync(snapshot, ct);
    else
    {
        existing.CurrentAction = snapshot.CurrentAction;
        existing.ConsentVersion = snapshot.ConsentVersion;
        existing.RequiresReConsent = snapshot.RequiresReConsent;
        existing.LastUpdatedAt = snapshot.LastUpdatedAt;
    }
}
```

## 实体参考

以下表格定义了只增日志和缓存的物化快照的架构属性：

### ConsentRecord (只增日志)

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| Id | Guid | 记录的唯一标识符。 |
| TenantId | Guid | 引用租户上下文的外键。 |
| SubjectId | Guid | 引用数据主体（用户）的外键。 |
| PurposeId | Guid | 引用 ConsentPurpose 配置的外键。 |
| Action | Enum (Granted/Withdrawn) | 记录的同意操作（已授权或已撤销）。 |
| RecordedAt | DateTime | 表示日志事务发生时间的时间戳。 |
| ConsentVersion | String | 提交时有效的同意政策文件版本。 |
| IpAddress | String | 记录时捕获的客户端 IP 地址。 |
| UserAgent | String | 记录时捕获的浏览器用户代理。 |
| RegulationBasis | String | 提交时有效的法规背景 (GDPR, CCPA)。 |
| CollectionMethod | String | 收集同意的方法（网页表单、移动应用、API）。 |

### ConsentSnapshot (物化快照缓存)

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| Id | Guid | 记录的唯一标识符。 |
| TenantId | Guid | 引用租户上下文的外键。 |
| SubjectId | Guid | 引用数据主体（用户）的外键。 |
| PurposeId | Guid | 引用 ConsentPurpose 配置的外键。 |
| CurrentAction | Enum (Granted/Withdrawn) | 最新同意状态缓存，基于主体和目的。 |
| LastUpdatedAt | DateTime | 表示快照最后修改时间的时间戳。 |
| RequiresReConsent | Boolean | 指示用户因政策版本更新而必须重新同意的标志。 |
| ConsentVersion | String | 提交时有效的同意政策文件版本。 |

## 最佳实践

| 推荐实践 | 应避免的实践 |
| --- | --- |
| ✅ 验证目的键是否符合小写字母和数字的正则约束。 | ❌ 切勿直接修改 ConsentRecord 行，以免破坏不可变的审计记录。 |
| ✅ 始终运行每周一次的 ConsentExpiryJob 以在版本更新时强制重新同意。 | ❌ 切勿在 ConsentRecord 上直接执行 SQL 查询进行前端权限检查；请始终读取 ConsentSnapshot。 |
| ✅ 使用 MediatR ConsentWithdrawnEvents 限制下游数据处理。 | ❌ 切勿公开未授权的原始同意记录端点。 |

## API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | 不可篡改地记录用户明示授权同意或明确拒绝事件并绑定时间戳与网络证据。 | AdminOrUser | `compliance_consent.manage` |
| `POST` | `/api/v1/compliance/consent/withdraw` | 撤回先前授予的同意 | AdminOrUser | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/me` | 即时调阅已通过身份验证的当前用户在各项业务目的下的有效授权选项。 | UserOnly | `compliance_consent.view_self` |
| `GET` | `/api/v1/compliance/consent` | 多维度按授权处理目的、签署主体或发生时段检索租户同意交易凭据。 | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | 统计分析用户同意授权采纳率、主动退订比率及业务处理目的分布图谱。 | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [合规模块](../../technical-docs/18-module-compliance)
- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)

