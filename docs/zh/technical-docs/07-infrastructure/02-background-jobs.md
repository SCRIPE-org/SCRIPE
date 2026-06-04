# 后台任务 (Background Jobs)

自动发现、与提供商无关的 (Native, Hangfire, Quartz.NET) 循环任务 — 在 6 个模块中包含 31 个任务，无需手动配置。

SCRIPE 的后台任务系统建立在一个原则之上：一次编写，在任何提供商上运行。每个任务实现 IAutoRegisteredJob 并在启动时被自动发现。在 Native、Hangfire 或 Quartz 之间切换只需在 appsettings.json 中更改配置 — 无需修改任何代码。

## 架构概览

启动时，BackgroundJobsConfiguration 从 appsettings.json 读取活动的提供商，并调用 GetServices<IAutoRegisteredJob>() 来发现 DI 容器中注册的每个任务。对于每个任务，它检查每个任务的 appsettings 覆盖，解析 Enabled 和 CronExpression，然后使用提供商的 API 调度任务。任务本身不包含特定于提供商的代码。

```mermaid
graph TD
    config(["[ZH] appsettings.json
Provider + Per-Job Overrides"])
    %% config: [ZH] Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["[ZH] BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: [ZH] Reads provider, discovers all jobs, schedules them
    discovery{{"[ZH] Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: [ZH] Scans DI container for every registered IAutoRegisteredJob
    schedule(["[ZH] Schedule Each Job
If Enabled -> Register with provider API"])
    %% schedule: [ZH] Uses CronExpression from appsettings override or job default
    execute["[ZH] job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: [ZH] Provider-agnostic - job has zero knowledge of which provider runs it
    config -->|"[ZH] drives"| startup
    startup -->|"[ZH] triggers"| discovery
    discovery -->|"[ZH] for each job"| schedule
    schedule -->|"[ZH] on cron tick"| execute
```

## IAutoRegisteredJob 契约

SCRIPE 中的每个循环后台任务都实现一个接口：IAutoRegisteredJob。这就是整个契约 — 三个属性和一个方法。该接口故意排除了任何特定于提供商的概念（没有 Hangfire 属性，没有 Quartz 注解）。任务不知道是哪个提供商在运行它。

<!-- IAutoRegisteredJob.cs — The Only Interface You Need -->
<!-- highlight lines: 5, 6, 14, 20, 25 -->
```csharp
public interface IAutoRegisteredJob
{
    // Unique job identifier — kebab-case: "{module}-{purpose}"
    // Examples: "identity-soft-delete-cleanup", "compliance-dsr-execution"
    string JobId { get; }

    // Standard 5-field CRON expression
    // Can be overridden per-job in appsettings.json at runtime
    string CronExpression { get; }

    // Default true — can be disabled in appsettings.json
    bool Enabled => true;

    // MUST be idempotent — safe to call multiple times
    // Provider calls this on every cron tick
    Task ExecuteAsync(CancellationToken ct = default);
}
```

## DI 注册 — 关键的两行模式

每个任务需要在其模块的 DependencyInjection.cs 中进行精确的两行 DI 注册。缺少第二行会使任务对所有提供商完全不可见 — 它永远不会被发现或调度，并且没有错误或警告。

<!-- DependencyInjection.cs — Critical Two-Line Pattern -->
<!-- highlight lines: 2, 5 -->
```csharp
// Line 1: Concrete type (enables constructor injection)
services.AddScoped<MyJob>();

// Line 2: Factory delegate (enables auto-discovery) — NEVER SKIP THIS
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<MyJob>());

// WHY TWO LINES?
// GetServices<IAutoRegisteredJob>() scans for everything registered AS IAutoRegisteredJob.
// Without line 2, the scan returns nothing for MyJob — it is invisible to all providers.
```

> [!CAUTION]
> **永远不要跳过第 2 行**
> 
> IAutoRegisteredJob 工厂委托（第 2 行）是使自动发现工作的关键。GetServices<IAutoRegisteredJob>() 仅返回作为 IAutoRegisteredJob 注册的任务。仅按其具体类型注册的任务对所有三个提供商都是不可见的。

## 类层次结构 — 选择您的基类

根据您需要的结构有三种选择。轻量级任务直接实现 IAutoRegisteredJob。需要结构化计时日志的任务继承 RecurringJobBase。清理软删除实体的任务继承 SoftDeleteCleanupJob<TContext>。

| 类 | 何时使用 | 你得到了什么 |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | 任务很简单，不需要太多样板代码 | 只有契约 — 完全控制，没有额外内容 |
| RecurringJobBase (abstract) | 你需要结构化的计时和错误日志 | 带有经过时间的自动启动/完成/错误日志 |
| SoftDeleteCleanupJob<TContext> (abstract) | 模块需要一个软删除永久清理任务 | 自动实体发现、FK 有序删除、批处理 |

<!-- RecurringJobBase.cs — Timing + Structured Logging -->
```csharp
public abstract class RecurringJobBase : IAutoRegisteredJob
{
    protected ILogger Logger { get; }

    public abstract string JobId { get; }
    public abstract string CronExpression { get; }

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var sw = Stopwatch.StartNew();
        Logger.LogInformation("[{JobId}] Starting", JobId);
        try
        {
            await ExecuteJobAsync(ct);
            Logger.LogInformation("[{JobId}] Completed in {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "[{JobId}] Failed after {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
            throw; // Let the provider handle retry
        }
    }

    protected abstract Task ExecuteJobAsync(CancellationToken ct);
}
```

## 提供商比较

这三个提供商使用完全相同的 IAutoRegisteredJob 接口。唯一的区别是它们如何调度和持久化任务。在 appsettings.json 中配置提供商 — 切换无需更改代码。

| 特性 | Native | Hangfire | Quartz |
| --- | --- | --- | --- |
| 任务持久化 | 仅限内存 — 重启后丢失 | 保存到 SQL — 重启后保留 | 内存（可选的数据库存储） |
| 仪表板 | 无 | /hangfire (仅限超级管理员) | 无 (单独提供 Quartz.UI) |
| 自动重试 | 否 | 是 (可配置重试次数) | 是 (通过 misfire 策略) |
| 最适合 | 本地开发，单元测试 | 带有 SQL Server 的生产环境 | 带有 Oracle 或 PostgreSQL 的生产环境 |

<!-- appsettings.json — Switching Providers (no code change needed) -->
```json
{
  "BackgroundJobs": {
    "Provider": "Hangfire",          // "Native" | "Hangfire" | "Quartz"
    "PollingIntervalSeconds": 60,    // Native only
    "Jobs": {
      "identity-soft-delete-cleanup": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"  // Override default cron
      },
      "analytics-report": {
        "Enabled": false               // Disable a job in this environment
      },
      "compliance-dsr-execution": {
        "CronExpression": "*/2 * * * *"  // Override cron only
      }
    }
  }
}
```

## 完整任务清单 — 33 个任务

跨六个模块的全部 33 个循环后台任务。每个任务都实现了 IAutoRegisteredJob。可以在 appsettings.json 中按环境覆盖默认 Cron。

### Core 模块 (5 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| OutboxProcessorJob | core-outbox-processor | * * * * * | 处理待处理的 outbox 消息并分发给 AstraFlow |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | 删除 7 天前已处理的 outbox 消息 |
| EmailProcessingJob | core-email-processing | * * * * * | 通过 EmailJobProcessor 轮询并发送延迟电子邮件 |
| WebhookRetryJob | webhook-retry | * * * * * | 以 50 批次处理持久化的 Webhook 重试队列 |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | 删除 90 天前的 webhook 交付日志 |

### Identity 模块 (2 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | 永久删除软删除的 Identity 实体 |
| AuthSessionCleanupJob | identity-auth-session-cleanup | 0 4 * * * | 清理过期的身份验证会话和刷新令牌 |

> [!NOTE]
> EmailProcessingJob 和 WebhookRetryJob/WebhookLogCleanupJob 是基础基础设施任务，注册在 Identity 模块 DI 中，因为它们依赖于 Identity 服务。

### Entitlements 模块 (12 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | 永久删除软删除的 Entitlements 实体 |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | 使用户试用期满，续订活跃订阅 |
| TrialNotificationJob | trial-notification | 0 9 * * * | 发送试用期在 7、3 或 1 天内到期的提醒 |
| DunningNotificationJob | dunning-notification | 0 10 * * * | 发送越来越紧急的付款失败通知 |
| EditionRolloutJob | edition-rollout | 0 1 * * * | 应用计划的版本升级和降级 |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | Tier 2 用户级订阅对账 |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | 每日收入/MRR/ARR 快照聚合 |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | 重新计算所有活跃租户的健康分数 |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | 每周生成分析报告 |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | 每月综合生成佣金发票 |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | 重试失败的佣金自动扣款 |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | 存储的 Paymob 信用卡的定期收费 |

### Compliance 模块 (7 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | 永久删除软删除的 Compliance 实体 |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | 每 5 分钟执行未决的数据主体请求 (DSR) |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | 警告即将达到 SLA 截止日期的 DSR |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | 删除过期的 DSR 导出文件 |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | 执行数据保留策略 |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | 使过期的用户同意失效 |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | 每 2 分钟轮询并生成未决的合规性报告 |

### Plugins 模块 (3 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| PluginsSoftDeleteCleanupJob | plugins-soft-delete-cleanup | 0 3 * * * | 在保留期过后永久删除软删除的插件、定义和执行日志 |
| PluginHealthCheckJob | plugins-health-check | */15 * * * * | 轮询活跃的插件沙箱环境并报告健康状态 |
| PluginDataCleanupJob | plugins-data-cleanup | 0 2 * * * | 清理插件创建的过期临时数据库存储键 |

### Marketplace 模块 (4 个任务)

| Job Class | JobId | Default Cron | 目的 |
| --- | --- | --- | --- |
| MarketplaceSoftDeleteCleanupJob | marketplace-soft-delete-cleanup | 0 3 * * * | 在保留期过后永久删除软删除的商品、提交、个人资料和评论 |
| PayoutBatchJob | marketplace-payout-batch | 0 4 * * 1 | 将未结收益组装成批次转账，并通过 Stripe Connect 执行付款 |
| StaleSubmissionReminderJob | marketplace-stale-submission-reminder | 0 8 * * * | 扫描待审核时间超过 7 天的应用提交并向管理员发出提醒 |
| InstallCountAggregationJob | marketplace-install-aggregation | */30 * * * * | 将临时安装计数聚合到静态应用商品计数器中 |

## 创建新的后台任务

完全按照这四个步骤操作。唯一必需的文件是任务类本身和两行 DI 注册。其他一切都是自动连接的。

### Step 1: 第 1 步 — 创建任务类

在 {Module}.Infrastructure/BackgroundJobs/ 中创建一个新文件。使用 kebab-case JobId 约定：'{module}-{purpose}'。将 ExecuteAsync 实现为幂等操作。

<!-- ProductExpiryJob.cs -->
```csharp
// {Module}.Infrastructure/BackgroundJobs/ProductExpiryJob.cs
public class ProductExpiryJob : IAutoRegisteredJob
{
    private readonly IProductRepository _repo;
    private readonly IUnitOfWork _uow;
    private readonly ILogger<ProductExpiryJob> _logger;

    public ProductExpiryJob(
        IProductRepository repo,
        IUnitOfWork uow,
        ILogger<ProductExpiryJob> logger)
    {
        _repo = repo;
        _uow = uow;
        _logger = logger;
    }

    // Convention: "{module}-{purpose}" in kebab-case
    public string JobId => "products-expiry-check";
    public string CronExpression => "0 6 * * *"; // Daily at 6 AM

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var expired = await _repo.GetExpiredProductsAsync(ct);
        foreach (var product in expired)
            product.MarkExpired();
        await _uow.SaveChangesAsync(ct);
        _logger.LogInformation("[{JobId}] Marked {Count} expired", JobId, expired.Count);
    }
}
```

### Step 2: 第 2 步 — 注册两行 DI

在模块的 DependencyInjection.cs 中，添加确切的两条注册。第 1 行启用构造函数注入。第 2 行启用自动发现。永远不要跳过第 2 行。

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: 第 3 步 — 添加 appsettings 覆盖 (可选)

要进行特定于环境的计划设置或禁用任务，请在 BackgroundJobs.Jobs 下使用 JobId 作为键添加覆盖。

<!-- appsettings.json (optional override) -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "products-expiry-check": {
        "Enabled": true,
        "CronExpression": "0 6 * * *"
      }
    }
  }
}
```

### Step 4: 第 4 步 — 构建并验证

运行后端构建。零错误意味着任务已准备就绪。自动发现会处理其余的一切 — 任何地方都无需手动注册。

<!-- Terminal -->
```bash
scripe build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — FK 有序自动删除

SoftDeleteCleanupJob<TContext> 基类是最高级的选项。它自动发现 DbContext 中所有的 ISoftDeletable 实体类型，对其进行拓扑排序，并进行批处理删除。

```mermaid
graph TD
    cron["Cron 滴答 (凌晨 3:00)"]
    %% cron: 软删除作业的默认 Cron
    init["SoftDeleteCleanupJob<TContext>"]
    %% init: 由 DI 容器实例化
    scan["发现 ISoftDeletable"]
    %% scan: 对实现 ISoftDeletable 的实体进行 DbContext 反射扫描
    filter["过滤过期实体"]
    %% filter: 查找 IsDeleted = true 且 DeletedAt < DateTime.UtcNow.AddDays(-30) 的记录
    cascade["FK 感知级联"]
    %% cascade: 以正确的删除顺序处理外键约束
    execute["硬删除"]
    %% execute: 执行原生 SQL 进行批量删除，绕过 EF 更改跟踪
    cron -->|"触发"| init
    init -->|"开始"| scan
    scan -->|"构建查询"| filter
    filter -->|"排序"| cascade
    cascade -->|"移除"| execute
```

<!-- CLI — One Command to Add SoftDeleteCleanupJob -->
```bash
# Add soft-delete cleanup job to a module
scripe add-bg-service Products

# This generates:
# 1. Products.Infrastructure/BackgroundJobs/ProductsSoftDeleteCleanupJob.cs
# 2. Registers BOTH DI lines in Products.Infrastructure/DependencyInjection.cs
```

<!-- ProductsSoftDeleteCleanupJob.cs — Auto-Generated -->
<!-- highlight lines: 3, 4 -->
```csharp
// Minimum implementation — inherits FK-aware deletion logic
// Auto-discovers all ISoftDeletable entities in ProductsDbContext
public class ProductsSoftDeleteCleanupJob
    : SoftDeleteCleanupJob<ProductsDbContext>
{
    public ProductsSoftDeleteCleanupJob(
        ProductsDbContext context,
        IOptions<SoftDeleteCleanupOptions> options,
        ILogger<ProductsSoftDeleteCleanupJob> logger)
        : base(context, options, logger) { }

    public override string JobId => "products-soft-delete-cleanup";
    // CronExpression defaults to "0 3 * * *" from base class
}
```

> [!TIP]
> CLI 命令 'scripe add-bg-service {Module}' 可一步生成作业文件并添加两个 DI 注册。这是添加 SoftDeleteCleanupJob 的推荐方法。

## 规则

| ✅ 必须执行 | ❌ 永远不要 |
| --- | --- |
| ✅ 在 BackgroundJobs/ 文件夹中每个文件一个类 | ❌ 永远不要在任务中导入 Hangfire 或 Quartz 命名空间 |
| ✅ 注册两行 DI（具体类型 + 工厂委托） | ❌ 永远不要使用 [AutomaticRetry] — 全局重试在 BackgroundJobsConfiguration 中配置 |
| ✅ 使用 5 字段 CRON（不要使用 Quartz 6 字段格式） | ❌ 永远不要在模块代码中调用 RecurringJob.AddOrUpdate<T>() |
| ✅ 使 ExecuteAsync 幂等 | ❌ 永远不要将任务放在 Services/ 或其他任何文件夹中 |
| ✅ 每次更改后构建 — scripe build backend | ❌ 永远不要注册为 Singleton — 总是使用 AddScoped |

> [!WARNING]
> 后台任务在 HTTP 上下文之外运行 — 没有可用的租户上下文。处理租户特定数据的任务必须使用 IServiceScopeFactory 创建显式的作用域。

---

## See Also

- [领域事件 (Domain Events)](../../technical-docs/02-architecture)
- [审计与合规 (Audit & Compliance)](../../technical-docs/04-security)
- [弹性与熔断 (Resilience)](../../technical-docs/07-infrastructure)
- [企业级数据库迁移 (Migrations)](../../technical-docs/07-infrastructure)

