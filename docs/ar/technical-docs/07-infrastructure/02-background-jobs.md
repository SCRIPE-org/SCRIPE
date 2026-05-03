# وظائف الخلفية (Background Jobs)

وظائف متكررة مستقلة عن المزود (Native, Hangfire, Quartz.NET) — 24 وظيفة عبر 4 وحدات، بدون تسجيل يدوي.

نظام وظائف الخلفية في NEXORA مبني على مبدأ واحد: اكتب مرة واحدة، شغّل على أي مزود. كل وظيفة تطبّق IAutoRegisteredJob وتُكتشف تلقائياً عند التشغيل. التبديل بين Native أو Hangfire أو Quartz تغيير إعداد واحد في appsettings.json — بدون أي تعديل في الكود.

## نظرة عامة على البنية

عند بدء التشغيل، تقرأ BackgroundJobsConfiguration المزود النشط من appsettings.json وتستدعي GetServices<IAutoRegisteredJob>() لاكتشاف كل وظيفة مسجلة في حاوية الـ DI. لكل وظيفة، تتحقق من وجود تجاوز في appsettings وتحل Enabled وCronExpression ثم تجدول الوظيفة مع واجهة المزود. الوظيفة نفسها لا تحتوي على أي كود خاص بالمزود.

**خط أنابيب الاكتشاف التلقائي**

```mermaid
graph TD
    config(["appsettings.json
Provider + Per-Job Overrides"])
    %% config: Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: Reads provider, discovers all jobs, schedules them
    discovery{{"Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: Scans DI container for every registered IAutoRegisteredJob
    schedule(["Schedule Each Job
If Enabled → Register with provider API"])
    %% schedule: Uses CronExpression from appsettings override or job default
    execute["job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: Provider-agnostic — job has zero knowledge of which provider runs it
    config -->|"drives"| startup
    startup -->|"triggers"| discovery
    discovery -->|"for each job"| schedule
    schedule -->|"on cron tick"| execute
```

## عقد IAutoRegisteredJob

كل وظيفة خلفية متكررة في NEXORA تطبّق واجهة واحدة: IAutoRegisteredJob. هذا هو العقد الكامل — ثلاث خصائص وطريقة واحدة. تستبعد الواجهة عمداً أي مفاهيم خاصة بالمزود.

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

## تسجيل DI — نمط السطرين الحرج

كل وظيفة تتطلب بالضبط تسجيلين في DependencyInjection.cs الخاص بوحدتها. تخطي السطر الثاني يجعل الوظيفة غير مرئية تماماً لجميع المزودين.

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
> **لا تتخطَّ السطر الثاني أبداً**
> 
> مفوّض مصنع IAutoRegisteredJob (السطر 2) هو ما يجعل الاكتشاف التلقائي يعمل. GetServices<IAutoRegisteredJob>() تُعيد فقط الوظائف المسجلة AS IAutoRegisteredJob. الوظيفة المسجلة بنوعها الملموس فقط غير مرئية لجميع المزودين الثلاثة.

## تسلسل الفئات — اختر قاعدتك

ثلاثة خيارات حسب مقدار البنية المطلوبة. الوظائف الخفيفة تطبّق IAutoRegisteredJob مباشرة. الوظائف التي تحتاج سجلات توقيت منظمة تمتد RecurringJobBase. وظائف تنظيف سلة المحذوفات تمتد SoftDeleteCleanupJob<TContext>.

| الفئة | استخدم عند | تحصل على |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | الوظيفة بسيطة، يلزم الحد الأدنى | العقد فقط — تحكم كامل، بدون إضافات |
| RecurringJobBase (abstract) | تريد توقيت وسجلات خطأ منظمة | سجلات بدء/اكتمال/خطأ تلقائية مع الوقت المنقضي |
| SoftDeleteCleanupJob<TContext> (abstract) | الوحدة تحتاج وظيفة تنظيف دائم للمحذوفات الناعمة | اكتشاف كيانات تلقائي، حذف مرتب حسب FK، معالجة دفعية |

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

## مقارنة المزودين

كل المزودين الثلاثة يستخدمون نفس واجهة IAutoRegisteredJob. الفرق الوحيد هو كيفية جدولة الوظائف والاحتفاظ بها. كوّن المزود في appsettings.json — لا يلزم تعديل كود للتبديل.

| الميزة | Native | Hangfire | Quartz |
| --- | --- | --- | --- |
| استمرارية الوظائف | في الذاكرة فقط — تضيع عند إعادة التشغيل | SQL مدعوم — يبقى بعد إعادة التشغيل | في الذاكرة (مخزن DB اختياري) |
| لوحة التحكم | لا يوجد | /hangfire (للمشرفين العامين فقط) | لا يوجد (Quartz.UI متاح بشكل منفصل) |
| إعادة المحاولة التلقائية | لا | نعم (محاولات قابلة للتكوين) | نعم (عبر سياسة misfire) |
| الأفضل لـ | التطوير المحلي، اختبار الوحدات | الإنتاج مع SQL Server | الإنتاج مع Oracle أو PostgreSQL |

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

## قائمة الوظائف الكاملة — 24 وظيفة

جميع الوظائف الـ 24 المتكررة عبر الوحدات الأربع. كل وظيفة تطبّق IAutoRegisteredJob. يمكن تجاوز CRON الافتراضي لكل بيئة في appsettings.json.

### وحدة Core (وظيفة واحدة)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | يحذف رسائل Outbox المعالجة الأقدم من 7 أيام |

### وحدة Identity (4 وظائف)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | يحذف نهائياً كيانات Identity المحذوفة ناعماً بعد فترة الاحتفاظ |
| EmailProcessingJob | core-email-processing | * * * * * | يستطلع ويرسل الرسائل الإلكترونية المؤجلة عبر EmailJobProcessor |
| WebhookRetryJob | webhook-retry | * * * * * | يعالج قائمة إعادة محاولة Webhook الدائمة في دفعات من 50 |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | يحذف سجلات تسليم Webhook الأقدم من 90 يوماً |

> [!NOTE]
> EmailProcessingJob وWebhookRetryJob/WebhookLogCleanupJob وظائف بنية تحتية أساسية مسجلة في DI وحدة Identity لأنها تعتمد على خدمات محددة بنطاق Identity.

### وحدة Entitlements (12 وظيفة)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | يحذف نهائياً كيانات Entitlements المحذوفة ناعماً بعد فترة الاحتفاظ |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | ينهي فترات التجربة، يجدد الاشتراكات النشطة، يعالج فترات السماح |
| TrialNotificationJob | trial-notification | 0 9 * * * | يرسل تذكيرات للتجارب المنتهية خلال 7 أو 3 أو 1 يوم |
| DunningNotificationJob | dunning-notification | 0 10 * * * | إشعارات فشل الدفع بإلحاح متصاعد |
| EditionRolloutJob | edition-rollout | 0 1 * * * | يطبق ترقيات وتخفيضات الإصدار المجدولة |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | تسوية اشتراكات المستخدمين في المستوى الثاني |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | تجميع يومي للإيرادات/MRR/ARR |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | يعيد حساب درجة صحة جميع المستأجرين النشطين |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | إنشاء تقرير تحليلات أسبوعي |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | تجميع فاتورة عمولة شهرية |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | إعادة محاولة رسوم العمولة الفاشلة تلقائياً |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | رسوم بطاقة Paymob المتكررة |

### وحدة Compliance (7 وظائف)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | يحذف نهائياً كيانات Compliance المحذوفة ناعماً بعد فترة الاحتفاظ |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | ينفذ طلبات موضوع البيانات المعلقة كل 5 دقائق |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | يصعّد طلبات DSR المقتربة من موعد SLA |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | يحذف ملفات تصدير DSR المنتهية الصلاحية |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | يطبق سياسات الاحتفاظ بالبيانات (يعمل كل أحد الساعة 1:00 صباحاً) |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | تنتهي صلاحية موافقات المستخدمين المنتهية (يعمل عند منتصف الليل يومياً) |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | يستطلع وينشئ تقارير الامتثال المعلقة كل دقيقتين |

## إنشاء وظيفة خلفية جديدة

اتبع هذه الخطوات الأربع بالضبط. الملفات الإلزامية الوحيدة هي فئة الوظيفة وسطرا تسجيل DI. كل شيء آخر يربطه محرك الاكتشاف تلقائياً.

### Step 1: الخطوة 1 — إنشاء فئة الوظيفة

أنشئ ملفاً جديداً في {Module}.Infrastructure/BackgroundJobs/. فئة واحدة لكل ملف. استخدم اصطلاح JobId: '{module}-{purpose}' بصيغة kebab-case.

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

### Step 2: الخطوة 2 — تسجيل كلا سطري DI

في DependencyInjection.cs الخاص بالوحدة، أضف بالضبط تسجيلين. السطر 1 يمكّن حقن المنشئ. السطر 2 يمكّن الاكتشاف التلقائي. لا تتخطَّ السطر 2 أبداً.

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: الخطوة 3 — إضافة تجاوز appsettings (اختياري)

إذا أردت جدولاً خاصاً بالبيئة أو تعطيل الوظيفة في بيئات معينة، أضف تجاوزاً تحت BackgroundJobs.Jobs باستخدام JobId كمفتاح.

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

### Step 4: الخطوة 4 — البناء والتحقق

شغّل بناء الـ Backend. الأخطاء الصفرية تعني أن الوظيفة جاهزة. الاكتشاف التلقائي يتولى الباقي — لا تغييرات في BackgroundJobsConfiguration.cs، لا تسجيل يدوي في أي مكان.

<!-- Terminal -->
```bash
nexora build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — حذف مرتب تلقائياً حسب FK

فئة الأساس SoftDeleteCleanupJob<TContext> هي الخيار الأكثر تطوراً. تكتشف تلقائياً جميع أنواع كيانات ISoftDeletable في DbContext، وترتبها طوبولوجياً بناءً على علاقات FK (الأبناء قبل الآباء)، وتحذف دفعياً السجلات التي تجاوزت فترة الاحتفاظ.

**[infrastructure.backgroundJobs.softDeleteFlowTitle]**

```mermaid
graph TD
    cron(["Cron Tick (3:00 AM)"])
    %% cron: Default cron for Soft Delete jobs
    init(["SoftDeleteCleanupJob<TContext>"])
    %% init: Instantiated by DI container
    scan{{"Discover ISoftDeletable"}}
    %% scan: Reflection scan on DbContext for entities implementing ISoftDeletable
    filter{{"Filter Expired Entities"}}
    %% filter: Find records where IsDeleted = true AND DeletedAt < DateTime.UtcNow.AddDays(-30)
    cascade["FK-Aware Cascading"]
    %% cascade: Handles foreign key constraints in correct deletion order
    execute(["Hard Delete"])
    %% execute: Execute native SQL for bulk deletion, bypassing EF change tracking
    cron -->|"triggers"| init
    init -->|"starts"| scan
    scan -->|"builds query"| filter
    filter -->|"orders"| cascade
    cascade -->|"removes"| execute
```

<!-- CLI — One Command to Add SoftDeleteCleanupJob -->
```bash
# Add soft-delete cleanup job to a module
nexora add-bg-service Products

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
> أمر CLI 'nexora add-bg-service {Module}' ينشئ ملف الوظيفة ويضيف كلا تسجيلي DI في خطوة واحدة. هذه هي الطريقة الموصى بها لإضافة SoftDeleteCleanupJob.

## القواعد

| ✅ يجب فعله | ❌ لا تفعل أبداً |
| --- | --- |
| ✅ فئة واحدة لكل ملف في مجلد BackgroundJobs/ | ❌ لا تستورد أبداً مساحات أسماء Hangfire أو Quartz في فئات الوظائف |
| ✅ سجّل كلا سطري DI (الملموس + مفوّض المصنع) | ❌ لا تستخدم [AutomaticRetry] — إعادة المحاولة العالمية في BackgroundJobsConfiguration |
| ✅ استخدم CRON من 5 حقول (ليس تنسيق Quartz من 6 حقول) | ❌ لا تستدعِ RecurringJob.AddOrUpdate<T>() في كود الوحدة |
| ✅ اجعل ExecuteAsync متوازنة (idempotent) | ❌ لا تضع الوظائف في Services/ أو أي مجلد آخر |
| ✅ ابنِ بعد كل تغيير — nexora build backend | ❌ لا تسجّل كـ Singleton — دائماً AddScoped |

> [!WARNING]
> تعمل وظائف الخلفية خارج سياق طلب HTTP — لا يتوفر سياق مستأجر. الوظائف التي تعالج بيانات خاصة بالمستأجر يجب أن تنشئ نطاق مستأجر صريحاً لكل عملية باستخدام IServiceScopeFactory. لا تفترض أبداً توفر HttpContext داخل وظيفة خلفية.

---

## See Also

- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)
- [التدقيق والامتثال](../../technical-docs/04-security)
- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)
- [ترحيلات قواعد بيانات المؤسسات (Migrations)](../../technical-docs/07-infrastructure)

