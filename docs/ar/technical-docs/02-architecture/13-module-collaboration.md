# التعاون بين الوحدات — تحليل معمق

كيفية تعاون وحدتي Identity وEntitlements عبر تجريدات Core، ونمط NoOp للسلامة، ودورة حياة SubscriptionChangedEvent، وتأثير طوبولوجيا النشر.

يحتوي SCRIPE على 5 وحدات (Identity وEntitlements وCompliance وPlugins وMarketplace). وهي معزولة تمامًا — لا يُسمح بالاستيرادات المتقاطعة. غير أنها يجب أن تتعاون لإدارة الصلاحيات وميزات الاشتراكات والفوترة. الحل: تعمل طبقة Core.Application.Abstractions كجسر مبني على الواجهات البرمجية. كل تفاعل بين الوحدات يمر عبر هذا الجسر — ولا يمر أبدًا عبر استيرادات مباشرة بين الوحدات. تُوثق هذه الصفحة كل واجهة ونمط وتدفق وقت تشغيل يجعل هذا ممكنًا.

## جسر طبقة Core

Core.Application.Abstractions هو قلب التواصل بين الوحدات. يُعرّف أكثر من 32 عقد واجهة برمجية. تُنفذ Identity.Infrastructure وEntitlements.Infrastructure كلٌّ منهما الجانب المقابل لها من هذه العقود. تستهلك سلوكيات خط أنابيب AstraFlow ومعالجات الوحدات هذه الواجهات فقط — ولا تستهلك أبدًا التطبيقات الفعلية. هذا يعني أن النظام يُجمَّع ويعمل بالتطابق سواء تم نشر Entitlements أم لا.

**Core Layer Bridge — Cross-Module Dependency Inversion**

```mermaid
graph LR
    identity-infra(["Identity.Infrastructure"])
    %% identity-infra: Implements IPermissionReader, IAdminPermissionCache, ITenantPermissionManager
    core-abstractions(["[Core.Application.Abstractions]"])
    %% core-abstractions: 32 cross-module interface contracts — the Bridge
    entitlements-infra(["Entitlements.Infrastructure"])
    %% entitlements-infra: Implements IFeatureChecker, ISubscriptionStatusProvider
    pipeline{{"AstraFlow Pipeline Behaviors"}}
    %% pipeline: Consumes interfaces — never the concrete classes
    identity-infra -->|"implements"| core-abstractions
    entitlements-infra -->|"implements"| core-abstractions
    core-abstractions -->|"injected into"| pipeline
```

## فهرس الواجهات المتقاطعة الكاملة

يُوثق الجدول التالي كل واجهة تتجاوز حدود الوحدات. مُعرَّفة في Core.Application، هذه الواجهات هي الطريقة القانونية الوحيدة للتواصل بين الوحدات.

| Interface | Defined In | Implemented By | Purpose |
| --- | --- | --- | --- |
| IFeatureChecker | Core.Application | Entitlements.Infrastructure | Edition-based feature/quota gating for tenant commands |
| IPermissionReader | Core.Application | Identity.Infrastructure | Entitlements reads permission IDs by module name |
| ITenantPermissionManager | Core.Application | Identity.Infrastructure | Entitlements syncs permission pool after subscription change |
| ISubscriptionStatusProvider | Core.Application | Entitlements.Infrastructure | Identity enriches login response with subscription status |
| IAdminPermissionCache | Core.Application | Identity.Infrastructure | Server-side Redis cache for admin permissions/roles/fields |
| IOverflowResourceDeactivator | Core.Application | Identity.Infrastructure | Entitlements deactivates excess admins/users on quota reduce |
| ITenantProvisioner | Core.Application | Identity.Infrastructure | Entitlements triggers tenant provisioning on signup |
| IPublicEditionProvider | Core.Application | Entitlements.Infrastructure | Signup flow reads available editions without module dependency |
| IUserFeatureChecker | Core.Application | Entitlements.Infrastructure | User-level feature gating (separate from tenant-level) |
| IQuotaCounterService | Core.Application | Identity.Infrastructure | Real-time quota counting for admins/users per tenant |

## نمط سلامة NoOp

تُسجِّل Core.Infrastructure تطبيق NoOp (عملية فارغة) لكل واجهة متقاطعة. تُسجَّل هذه التطبيقات باستخدام TryAddScoped، مما يعني أن تطبيقات الوحدات الحقيقية تتجاوزها عند النشر. إذا فشلت وحدة في التحميل، يُبقي NoOp النظام على قيد الحياة بصمت. تكتشف تشخيصات بدء التشغيل متى تظل الواجهات الحيوية في حالة NoOp وتُصدر تحذيرات LogCritical.

> [!WARNING]
> تحذير أمني بالغ: إذا بقي IFeatureChecker في الإنتاج كـ NoOpFeatureChecker، ستبدو جميع ميزات الإصدار مُفعَّلة وجميع الحصص غير محدودة لكل مستأجر. تُصدر تشخيصات بدء التشغيل سجل LogCritical، لكن هذا لا يوقف الخادم. تحقق دائمًا من تحميل وحدة Entitlements عند استخدام بوابة الميزات المبنية على الاشتراكات.

<!-- Core.Infrastructure/Features/NoOpFeatureChecker.cs -->
```csharp
/// <summary>
/// No-op feature checker — all features enabled, all limits unlimited.
/// Used when the Entitlements module is not deployed.
/// Entitlements module will register its own implementation to override this.
/// </summary>
public class NoOpFeatureChecker : IFeatureChecker
{
    public Task<bool> IsEnabledAsync(Guid tenantId, string featureName, CancellationToken ct = default)
        => Task.FromResult(true);  // All features enabled when no Entitlements

    public Task<int> GetLimitAsync(Guid tenantId, string featureName, CancellationToken ct = default)
        => Task.FromResult(-1);  // -1 = unlimited

    public Task<int> GetTenantTierLevelAsync(Guid tenantId, CancellationToken ct = default)
        => Task.FromResult(0);  // 0 = free tier
}
```

| Interface | NoOp Class | NoOp Behavior |
| --- | --- | --- |
| IFeatureChecker | NoOpFeatureChecker | All features enabled, all limits -1 (unlimited) |
| ISubscriptionStatusProvider | NoOpSubscriptionStatusProvider | Returns null (no subscription) for all tenants |
| IPublicEditionProvider | NoOpPublicEditionProvider | Returns empty edition list (signup won't work) |
| ITenantPermissionManager | NoOpTenantPermissionManager | Silently does nothing on permission sync |
| IPermissionReader | NoOpPermissionReader | Returns empty permission lists |

### تسجيل NoOp — TryAddScoped مقابل AddScoped

تعتمد آلية التجاوز بالكامل على قاعدة واحدة حاسمة: تُسجّل Core.Infrastructure الـ NoOps باستخدام TryAddScoped، بينما تُسجّل تطبيقات الوحدات الحقيقية باستخدام AddScoped. نظرًا لأن TryAddScoped لا يُسجّل إلا إذا لم تكن هناك خدمة مُسجَّلة بعد، فإن استدعاء AddScoped بعده يُلغيه دون شروط. الترتيب مهم: تُحمَّل Core.Infrastructure دائمًا أولًا (إذ إنها تبعية متعدية لجميع مشاريع Infrastructure الخاصة بالوحدات)، لذا يُسجَّل الـ NoOp أولًا دائمًا، وتفوز التطبيقات الحقيقية للوحدة دائمًا.

<!-- Core.Infrastructure/DependencyInjection.cs — NoOp Registrations -->
```csharp
// Core.Infrastructure registers ALL NoOp fallbacks using TryAddScoped.
// Real modules override these with AddScoped (not Try) in their own DI.
services.TryAddScoped<IFeatureChecker, NoOpFeatureChecker>();
services.TryAddScoped<ISubscriptionStatusProvider, NoOpSubscriptionStatusProvider>();
services.TryAddScoped<IPublicEditionProvider, NoOpPublicEditionProvider>();
services.TryAddScoped<ITenantPermissionManager, NoOpTenantPermissionManager>();
services.TryAddScoped<IPermissionReader, NoOpPermissionReader>();
services.TryAddScoped<IOverflowResourceDeactivator, NoOpOverflowResourceDeactivator>();
services.TryAddScoped<IQuotaCounterService, NoOpQuotaCounterService>();
services.TryAddScoped<IUserFeatureChecker, NoOpUserFeatureChecker>();

// ⚠️ Real module DI overrides with AddScoped (no Try prefix):
// Entitlements.Infrastructure/DependencyInjection.cs:
services.AddScoped<IFeatureChecker, FeatureChecker>();
services.AddScoped<ISubscriptionStatusProvider, SubscriptionStatusProvider>();
```

### تشخيصات بدء التشغيل — اكتشاف تسرب NoOp

يعمل PostBuildInitialization.cs بعد بناء حاوية الحقن وتسجيل جميع الوحدات. يتحقق من النوع المُحلَّل للواجهات الحرجة. إذا كان النوع المُحلَّل لا يزال تطبيق NoOp، فإنه يُسجّل رسالة LogCritical. هذا هو شبكة الأمان في الإنتاج — لا تُوقف الخادم، لكنها تُنتج تنبيهًا مرئيًا في السجلات ولوحات المراقبة يمكن للمشغلين التصرف بناءً عليه فورًا.

<!-- Host/API/PostBuildInitialization.cs — NoOp Detection -->
```csharp
// PostBuildInitialization.cs checks for NoOp implementations at startup:
var featureChecker = app.Services.GetService<IFeatureChecker>();
if (featureChecker is NoOpFeatureChecker)
{
    startupLogger.LogCritical(
        "ENTITLEMENTS SAFETY: IFeatureChecker is NoOp. " +
        "All features will be enabled and all quotas unlimited. " +
        "Load the Entitlements module to enforce edition-based gating."
    );
}

var permManager = app.Services.GetService<ITenantPermissionManager>();
if (permManager is NoOpTenantPermissionManager)
{
    startupLogger.LogCritical(
        "IDENTITY SAFETY: ITenantPermissionManager is NoOp. " +
        "Subscription changes will NOT sync permissions. " +
        "Load the Identity module in the same process as Entitlements."
    );
}
```

## FeatureCheckBehavior — نقطة البوابة

FeatureCheckBehavior هو سلوك خط أنابيب AstraFlow يعترض الأوامر التي تُنفذ IRequireFeature. يُحل معرف المستأجر من سياق المستخدم الحالي، ويستدعي IFeatureChecker.IsEnabledAsync، ثم يمرر الطلب أو يُعيد نتيجة 403 ممنوع. بما أنه يستخدم IFeatureChecker (لا فئة فعلية)، فإنه يعمل بشفافية سواء تم نشر Entitlements أم لا. عند غياب Entitlements، يُعيد NoOpFeatureChecker القيمة true لكل فحص، مما يجعل السلوك ممرًا شفافًا بلا أعباء.

**FeatureCheckBehavior — Request Gate Flow**

```mermaid
graph TD
    request["AstraFlow Request"]
    %% request: Any command in the pipeline
    implements-check{{"Implements IRequireFeature?"}}
    %% implements-check: Opt-in marker interface
    superadmin-bypass(["System Admin Bypass"])
    %% superadmin-bypass: IsSystemProtectedAdmin skips all checks
    platform-bypass(["Platform SuperAdmin Bypass"])
    %% platform-bypass: TenantId=null + IsSuperAdmin bypasses feature gating
    tenant-check["Tenant Context Required"]
    %% tenant-check: No TenantId → 403 Forbidden
    feature-lookup(["IFeatureChecker.IsEnabledAsync()"])
    %% feature-lookup: Delegates to Entitlements or NoOp
    enabled(["Feature Enabled → Continue"])
    disabled["Feature Disabled → Result.Failure(403)"]
    %% disabled: Short-circuits before handler
    request --> implements-check
    implements-check -->|"yes + system admin"| superadmin-bypass
    implements-check -->|"yes + superadmin"| platform-bypass
    implements-check -->|"yes + regular user"| tenant-check
    tenant-check -->|"tenant present"| feature-lookup
    feature-lookup -->|"true"| enabled
    feature-lookup -->|"false"| disabled
```

<!-- Commands/Example — Opt-in to Feature Gating -->
```csharp
// ✅ This command requires the 'Communication.BulkEmail' feature to be enabled
public record SendBulkEmailCommand(Guid TenantId, List<string> Recipients, string Body)
    : ICommand, IRequireFeature
{
    public string RequiredFeatureName => "Communication.BulkEmail";
}

// Handler runs ONLY if the tenant's edition has BulkEmail enabled
public class SendBulkEmailCommandHandler : IRequestHandler<SendBulkEmailCommand, Result>
{
    public async Task<Result> Handle(SendBulkEmailCommand request, CancellationToken ct)
    {
        // Feature gating already checked by FeatureCheckBehavior
        // If we're here, the tenant IS licensed for BulkEmail
        // ...
    }
}
```

### IRequireFeature — واجهة الوصول الاختياري

IRequireFeature هي واجهة علامة لا تُكلّف أي عبء. الأوامر التي تُطبّقها تختار بوابة الميزات المعتمدة على الإصدار عبر FeatureCheckBehavior. الأوامر التي لا تُطبّقها تمر عبر السلوك دون أي عبء. يعني هذا التصميم أن بوابة الميزات صريحة واختيارية — لا يُقيَّد أي أمر موجود بشكل عرضي، والأوامر الجديدة تُصرّح بمتطلبات ميزاتها بوعي.

<!-- Core.Application.Abstractions/IRequireFeature.cs -->
```csharp
/// <summary>
/// Opt-in marker interface for commands that require an edition feature to be active.
/// When a command implements this, FeatureCheckBehavior intercepts the pipeline
/// and checks IFeatureChecker before allowing the handler to execute.
/// </summary>
public interface IRequireFeature
{
    /// <summary>
    /// The feature name to check. Must match an edition feature key.
    /// Convention: "{Module}.{FeatureName}" e.g. "Communication.BulkEmail"
    /// </summary>
    string RequiredFeatureName { get; }
}
```

## SubscriptionChangedEvent — العمود الفقري لمزامنة الصلاحيات

SubscriptionChangedEvent هو أهم حدث مجال متقاطع في SCRIPE. يُنشره Entitlements ويُعالجه Identity. يحمل مجموعة الميزات الفعالة الكاملة وحالة الاشتراك وبيانات الحزمة الموسعة مسبقًا. يستخدم Identity هذا الحدث لإعادة بناء مجموعة صلاحيات المستأجر بالكامل — بإضافة صلاحيات الوحدات المُفعَّلة حديثًا وإزالة صلاحيات الوحدات المُعطَّلة. هكذا يتحول تغيير الفوترة في Entitlements إلى تغيير في الصلاحيات في Identity دون أي اقتران مباشر بين الوحدات.

<!-- Core.Domain/Events/SubscriptionChangedEvent.cs -->
```csharp
/// <summary>
/// Domain event published when a tenant's subscription plan is created, changed, or revoked.
/// Carries subscription status so handlers can decide whether to grant or revoke permissions.
/// </summary>
public sealed record SubscriptionChangedEvent(
    Guid TenantId,
    Guid? EditionId,
    string? EditionName,
    DateTime? EndDate,
    Dictionary<string, string> EffectiveFeatures,
    string SubscriptionStatus = "Active",
    Guid AssignedByAdminId = default,
    List<BundleExpansionDto>? BundleExpansions = null
) : DomainEvent
{
    // True when event represents revocation — handler removes permissions
    public bool IsRevocation => SubscriptionStatus is "Canceled" or "Expired" or "PendingPayment" or "Suspended";
};
```

### جميع الأوامر التي تنشر SubscriptionChangedEvent

يُنشَر SubscriptionChangedEvent من قِبَل أي أمر أو خدمة في Entitlements تُغيّر حالة اشتراك المستأجر. يوثّق الجدول التالي كل نقطة تشغيل في النظام. فهم هذه القائمة ضروري لتصحيح أخطاء مزامنة الأذونات — إذا كانت أذونات مستأجر خاطئة، فأحد هذه المُشغِّلات هو مصدر آخر مزامنة.

| Trigger | Entitlements Command / Service | Notes |
| --- | --- | --- |
| Edition Assigned | AssignEditionCommandHandler | Grants permissions for enabled modules |
| Edition Changed | ChangeEditionCommandHandler | Diffs old vs new — adds/removes permissions |
| Subscription Canceled | CancelSubscriptionCommandHandler | IsRevocation = true — permissions removed |
| Subscription Revoked | RevokeSubscriptionCommandHandler | Hard removal of all subscription permissions |
| Subscription Suspended | SuspendSubscriptionCommandHandler | IsRevocation = true |
| Subscription Resumed | ResumeSubscriptionCommandHandler | Re-grants permissions from current edition |
| Stripe Webhook (invoice.paid) | StripeWebhookHelper | Payment confirmed → activate subscription |
| Grace Period Expired | FallbackDowngradeService | Downgrades to Fallback edition |
| Edition Rollout Job | EditionRolloutJob | Scheduled batch rollout to all subscribed tenants |
| Manual Resync | ResyncTenantPermissionsCommandHandler | Admin triggers permission rebuild |
| Signup Checkout Recovery | DirectSignupCheckoutRecoveryService | Stripe webhook recovery |
| Reconciliation Sweep | SignupReconciliationSweepJob | Daily sweep for abandoned signups |

## دورة حياة مزامنة الصلاحيات — خطوة بخطوة

عند تغيير اشتراك المستأجر، تُنفَّذ دورة حياة دقيقة من 5 خطوات لإعادة بناء مجموعة صلاحياته. يُعدّ فهم هذه الدورة ضروريًا لتشخيص مشاكل الصلاحيات وتصميم ميزات جديدة مدفوعة بالاشتراكات.

### Step 1: الخطوة 1 — يحل Entitlements ميزات الإصدار

يُحل معالج أمر Entitlements (مثل AssignEditionCommandHandler) خريطة الميزات الفعالة الكاملة للمستأجر. تدمج هذه الخريطة الميزات الأساسية للإصدار مع أي تجاوزات TenantFeatureOverrides وإضافات ميزات BundleExpansion. النتيجة قاموس مسطح من اسم الميزة إلى القيمة. منه يُشتق أسماء الوحدات المُفعَّلة.

```csharp
// AssignEditionCommandHandler resolves the full effective feature map:
// Edition features → merged with TenantFeatureOverrides → BundleExpansions
var effectiveFeatures = await _editionFeatureResolver
    .ResolveEffectiveFeaturesAsync(edition, tenantOverrides, bundles, ct);

// Identifies which modules are enabled by checking boolean features:
// e.g., "Communication.Enabled" == "true" → include Communication module
var enabledModules = effectiveFeatures
    .Where(kvp => kvp.Key.EndsWith(".Enabled") && kvp.Value == "true")
    .Select(kvp => kvp.Key.Replace(".Enabled", ""))
    .ToList();
```

### Step 2: الخطوة 2 — نشر الحدث عبر Outbox

يُرفع SubscriptionChangedEvent على الكيان كحدث مجال. يلتقطه OutboxInterceptor الخاص بـ EF Core قبل SaveChangesAsync. يُحفظ الحدث في جدول OutboxMessages في نفس معاملة قاعدة البيانات كتغيير الاشتراك. بعد الإيداع، يُرسل OutboxProcessor الحدث إلى جميع المعالجين المسجلين. هذا يضمن التسليم مرة واحدة بالضبط حتى لو تعطل العملية في منتصف التنفيذ.

```csharp
// SubscriptionChangedEvent is raised as a domain event, captured by OutboxInterceptor,
// persisted in OutboxMessages table, then dispatched after SaveChangesAsync:
entity.AddDomainEvent(new SubscriptionChangedEvent(
    TenantId: command.TenantId,
    EditionId: edition.Id,
    EditionName: edition.Name,
    EffectiveFeatures: effectiveFeatures,
    SubscriptionStatus: "Active",
    AssignedByAdminId: _currentUser.AdminId!.Value,
    BundleExpansions: bundleExpansions
));
await _unitOfWork.SaveChangesAsync(ct);
// OutboxProcessor dispatches the event after commit
```

### Step 3: الخطوة 3 — معالج Identity يعالج الحدث

يستقبل SubscriptionChangedEventHandler في Identity.Application الحدث. إذا كانت IsRevocation صحيحة، يستدعي SyncPermissionsForModulesAsync بقائمة وحدات فارغة، مما يُزيل جميع صلاحيات الإصدار. في الحالة غير الإلغائية، يزامن الصلاحيات لجميع الوحدات المُفعَّلة ويعالج كل BundleExpansion.

```csharp
// Identity.Application handles the SubscriptionChangedEvent:
public class SubscriptionChangedEventHandler
    : INotificationHandler<DomainEventNotification<SubscriptionChangedEvent>>
{
    public async Task Handle(...)
    {
        if (notification.DomainEvent.IsRevocation)
        {
            // Remove all edition-based permissions from tenant pool
            await _tenantPermissionManager.SyncPermissionsForModulesAsync(
                tenantId: e.TenantId,
                enabledModules: [],  // Empty = revoke all module permissions
                effectiveFeatures: [],
                assignedByAdminId: e.AssignedByAdminId
            );
        }
        else
        {
            // Grant permissions for enabled modules + bundle expansions
            await _tenantPermissionManager.SyncPermissionsForModulesAsync(
                tenantId: e.TenantId,
                enabledModules: enabledModules,
                effectiveFeatures: e.EffectiveFeatures,
                assignedByAdminId: e.AssignedByAdminId
            );

            // Process bundle expansions (grant/deny permission codes)
            foreach (var bundle in e.BundleExpansions ?? [])
            {
                await _tenantPermissionManager.SyncBundlePermissionsAsync(
                    tenantId: e.TenantId,
                    grantCodes: bundle.GrantPermissionCodes.ToHashSet(),
                    denyCodes: bundle.DenyPermissionCodes.ToHashSet(),
                    assignedByAdminId: e.AssignedByAdminId
                );
            }
        }
    }
}
```

### Step 4: الخطوة 4 — ITenantPermissionManager يزامن المجموعة

يُنفذ Identity.Infrastructure.TenantPermissionManager واجهة ITenantPermissionManager. يستخدم IPermissionReader للحصول على جميع معرفات الصلاحيات للوحدات المُفعَّلة من قاعدة بيانات Identity. يُصفيها بـ RequiredFeature، ثم يُحدد الفرق ويُضيف المفقودة ويُزيل الزائدة بشكل ذري.

```csharp
// Identity.Infrastructure.TenantPermissionManager:
// 1. IPermissionReader.GetPermissionIdsByModulesAsync() — reads from Identity DB
// 2. Filters by RequiredFeature (only grant if feature is enabled in effectiveFeatures)
// 3. Gets current TenantPermission records from DB
// 4. Diffs: adds missing, removes excess
// 5. Result: (Added, Removed) count returned
public async Task<(int Added, int Removed)> SyncPermissionsForModulesAsync(
    Guid tenantId,
    IEnumerable<string> enabledModules,
    IReadOnlyDictionary<string, string> effectiveFeatures,
    Guid assignedByAdminId,
    CancellationToken ct = default)
{
    var permissionIds = await _permissionReader
        .GetPermissionIdsByModulesAsync(enabledModules, ct);

    // Filter out permissions whose RequiredFeature is not in effectiveFeatures
    var grantableIds = permissionIds
        .Where(id => IsFeatureEnabled(id, effectiveFeatures))
        .ToHashSet();

    var currentIds = await _tenantPermRepo.GetPermissionIdsAsync(tenantId, ct);
    var toAdd = grantableIds.Except(currentIds).ToList();
    var toRemove = currentIds.Except(grantableIds).ToList();

    await _tenantPermRepo.AddRangeAsync(toAdd.Select(id => new TenantPermission(tenantId, id)));
    await _tenantPermRepo.RemoveRangeAsync(tenantId, toRemove);
    await _unitOfWork.SaveChangesAsync(ct);

    return (toAdd.Count, toRemove.Count);
}
```

### Step 5: الخطوة 5 — إبطال ذاكرة التخزين المؤقت للصلاحيات

بعد مزامنة مجموعة الصلاحيات، يُستدعى IAdminPermissionCache.InvalidateAll() للمستأجر. تُمسح مجموعة الصلاحيات المخزنة مؤقتًا لكل مسؤول من الذاكرة المحلية وذاكرة Redis. في طلب API التالي، يعيد AuthorizationBehavior تحميل الصلاحيات من قاعدة البيانات ويُعيد ملء الذاكرة المؤقتة.

```csharp
// After sync, all admin caches for this tenant are invalidated:
_adminPermissionCache.InvalidateAll();  // Nuclear option after bulk sync
// Next request for any admin will reload permissions from DB into cache
// Frontend receives updated permissions on next token refresh
```

## إثراء استجابة تسجيل الدخول — ISubscriptionStatusProvider

يحتاج معالج تسجيل الدخول في Identity إلى إعادة حالة اشتراك المستأجر حتى يتمكن الواجهة الأمامية من عرض تحذيرات فترة السماح وعروض الترقية وشارات الإصدار. لكن Identity لا يمكنه استيراد Entitlements. الحل: يُحقن ISubscriptionStatusProvider في معالج تسجيل الدخول. تُنفذ Entitlements.Infrastructure هذه الواجهة، وتُعيد TenantSubscriptionInfo بالحالة واسم الإصدار ومرحلة السماح وتاريخ الانتهاء.

<!-- Identity.Application — Login handler subscription enrichment -->
```csharp
// Identity's LoginCommandHandler enriches the JWT response without importing Entitlements:
// ISubscriptionStatusProvider is injected — implemented by Entitlements.Infrastructure
public class LoginCommandHandler : IRequestHandler<LoginCommand, Result<LoginResponse>>
{
    private readonly ISubscriptionStatusProvider _subscriptionStatus;

    public async Task<Result<LoginResponse>> Handle(LoginCommand request, CancellationToken ct)
    {
        // ... auth logic ...

        // Enrich response with subscription status (cross-module via Core interface)
        var subscriptionInfo = await _subscriptionStatus
            .GetTenantSubscriptionInfoAsync(tenant.Id, ct);

        return Result<LoginResponse>.Success(new LoginResponse(
            AccessToken: jwtToken,
            RefreshToken: refreshToken,
            SubscriptionStatus: subscriptionInfo?.Status,
            EditionName: subscriptionInfo?.EditionName,
            GracePhase: subscriptionInfo?.GracePhase,
            GracePeriodEndsAt: subscriptionInfo?.GracePeriodEndsAt
        ));
    }
}
```

> [!NOTE]
> إذا لم يتم نشر Entitlements، يُعيد تطبيق NoOp القيمة null لمعلومات الاشتراك. ستحتوي استجابة تسجيل الدخول على حقول اشتراك null، ولن تعرض الواجهة الأمامية أي حالة اشتراك — وهو سلوك آمن وصحيح للنشر بدون فوترة.

## تأثير طوبولوجيا النشر

يتحكم متغير البيئة MODULE_NAME في الوحدات التي يتم تحميلها. هذا يغير جذريًا كيفية عمل التواصل بين الوحدات. يدعم وضع المونوليث جميع أنماط التعاون. أما وضع الخدمات المصغرة فله قيود حيوية يجب فهمها قبل استخراج الوحدات.

| وضع المونوليث (MODULE_NAME="") | وضع الخدمة المصغرة (MODULE_NAME="Identity") |
| --- | --- |
| ✅ All 5 modules load in a single process |  Only the specified module loads — others are absent |
| ✅ Domain events dispatched in-process (synchronous, zero latency) |  NoOp implementations active for absent modules |
| ✅ SubscriptionChangedEvent → Identity handler runs in same request scope |  Domain events CANNOT cross process boundaries (silent loss) |
| ✅ Permission sync completes before HTTP response returns |  Self-service signup BLOCKED at startup (G15 guard in PostBuildInitialization.cs) |
| ✅ Self-service signup fully supported (SignupCheckoutCompletedEvent in-process) |  Future: outbox + message bus will bridge the gap |
| ✅ NoOp implementations completely absent — overridden by real modules |  Gateway mode (MODULE_NAME="Gateway"): YARP proxy only, zero modules |

> [!NOTE]
> حرج: يُحظر التسجيل الذاتي عند بدء التشغيل في وضع الخدمات المصغرة. يحتوي PostBuildInitialization.cs على حارس G15 يُطلق InvalidOperationException إذا كان Signup:Enabled=true ومُحدَّد MODULE_NAME (غير بوابة). تعتمد ملحمة التسجيل على SignupCheckoutCompletedEvent وSubscriptionChangedEvent الموزَّعَين داخليًا. في وضع الخدمات المصغرة، تُفقد هذه الأحداث بصمت. خارطة طريق الإصدار الثاني: صندوق البريد الصادر + ناقل الرسائل سيسد هذه الثغرة.

### مرجع متغير بيئة MODULE_NAME

يُضبَط متغير البيئة MODULE_NAME عند بدء تشغيل الحاوية ويحدد الوحدات المُحمَّلة في العملية. يقرأ ملف ModuleRegistration.cs في Host/API هذا المتغير ويُسجّل بشكل مشروط تسجيلات DI الخاصة بالوحدة المحددة وDbContext الخاص بها فقط. عندما يكون فارغًا (الافتراضي)، تُسجَّل جميع الوحدات — وهو وضع الـ monolith الذي يدعم جميع أنماط التعاون عبر الوحدات.

| MODULE_NAME Value | Modules Loaded | Use Case |
| --- | --- | --- |
| ""  (empty) | All 5 modules | Monolith — recommended for most deployments |
| "Gateway" | YARP proxy only | API gateway — routes to individual module services |
| "Identity" | Identity only | Microservice — NoOp for Entitlements features |
| "Entitlements" | Entitlements only | Microservice — NoOp for Identity permission sync |
| "Compliance" | Compliance only | Standalone compliance auditing service |

## خريطة الاعتماد المتبادل بين الوحدات

يُوثق هذا الجدول كل اعتماد رسمي بين الوحدات، ويُظهر بالضبط ما تحتاجه كل وحدة من الأخرى وكيف يُلبَّى هذا الاحتياج عبر واجهات Core. استخدمه كمرجع عند التخطيط لاستخراج الخدمات المصغرة أو عند تشخيص مشاكل تدفق البيانات المتقاطعة.

| Module | Needs From | What It Gets | Via Interface |
| --- | --- | --- | --- |
| Identity | Entitlements | Subscription status for login response | ISubscriptionStatusProvider |
| Entitlements | Identity | Permission IDs by module name | IPermissionReader |
| Entitlements | Identity | Permission pool sync after edition change | ITenantPermissionManager |
| Entitlements | Identity | Deactivate excess admins/users on quota reduce | IOverflowResourceDeactivator |
| Entitlements | Identity | Quota counting for enforcement | IQuotaCounterService |
| All Modules | Core | Feature gating (edition-based) | IFeatureChecker |
| Signup Flow | Entitlements | Available public editions | IPublicEditionProvider |
| Compliance | Identity | Current user data for audit trails | ICurrentUser |
| All Modules | Core | Admin permission enforcement | IAdminPermissionCache (via AuthBehavior) |

## ملحمة التسجيل الذاتي متعددة الوحدات

التسجيل الذاتي للمستأجر B2B2C هو الملحمة المتقاطعة الأكثر تعقيدًا في SCRIPE. تمتد عبر Identity (توفير المستأجر) وEntitlements (ربط الاشتراك والفوترة) وStripe (معالجة الدفع). فهم هذا التدفق أساسي لدعم العملاء وصيانة البنية التحتية للتسجيل.

> [!WARNING]
> مونوليث فقط: تستخدم ملحمة التسجيل أحداث مجال داخلية (SignupPhase1CompletedEvent وSignupCheckoutCompletedEvent وSubscriptionChangedEvent) تتجاوز حدود Identity وEntitlements. هذا يعمل فقط عندما تعمل كلتا الوحدتين في نفس العملية. يحظر وضع الخدمات المصغرة التسجيل عند بدء التشغيل عبر الحارس G15 في PostBuildInitialization.cs.

### Step 1: المرحلة 1 — Identity يُوفِّر المستأجر

يُنفَّذ RegisterTenantSelfServiceCommand (في وحدة Identity) في معاملة قاعدة بيانات ذرية واحدة. ينشئ كيان المستأجر ويُعدّ النطاق الفرعي والعلامة التجارية الافتراضية ويُوفر أدوار الأمان الافتراضية وينشئ حساب المسؤول المالك. عند النجاح، ينشر SignupPhase1CompletedEvent.

```csharp
// RegisterTenantSelfServiceCommand (Identity module):
// - Creates Tenant + Admin in Identity DB
// - Configures default roles + permissions
// - Publishes SignupPhase1CompletedEvent
// All in a single DB transaction (atomic)
```

### Step 2: المرحلة 2 — Entitlements يربط الاشتراك

يعالج SignupPhase1CompletedEventHandler (في وحدة Entitlements) الحدث. ينشئ سجل TenantSubscription للإصدار المختار. إذا كان الإصدار مجانيًا، يُفعَّل فورًا وينشر SubscriptionChangedEvent لمنح الصلاحيات. إذا كان الإصدار مدفوعًا، ينشئ جلسة Stripe Checkout ويُعيد رابط الدفع.

```csharp
// SignupPhase1CompletedEventHandler (Entitlements module):
// - Creates TenantSubscription for chosen edition
// - If free edition → activates immediately + publishes SubscriptionChangedEvent
// - If paid edition → creates Stripe checkout session
// - Returns checkout URL to frontend for payment redirect
```

### Step 3: المرحلة 3 — Stripe يؤكد، Entitlements يُفعِّل

عند إتمام المستخدم الدفع عبر Stripe، يُرسل Stripe خطاف checkout.session.completed. يعالج StripeWebhookHelper الحدث، يجد SignupSession المقابلة، يُفعِّل الاشتراك وينشر SubscriptionChangedEvent. يمنح معالج Identity جميع صلاحيات الإصدار لمجموعة صلاحيات المستأجر الجديد.

```csharp
// StripeWebhookHelper processes checkout.session.completed:
// - Finds matching SignupSession
// - Activates subscription → publishes SubscriptionChangedEvent
// - Identity handler grants all edition permissions to new tenant
```

### Step 4: التعويض — في حال التخلي عن الدفع

إذا تخلى المستخدم عن دفع Stripe، يُستدعى CompensatePhase1Async لحذف المستأجر المُوفَّر وحساب المسؤول، مما يمنع الحسابات المعلقة. يعمل SignupReconciliationSweepJob يوميًا لتنظيف التسجيلات غير المكتملة.

```csharp
// CompensatePhase1Async (Identity module) called if Stripe checkout fails:
// - Deletes the provisioned tenant
// - Deletes the tenant admin account
// - Prevents orphaned accounts with no active subscription
// SignupReconciliationSweepJob runs daily to clean up stale incomplete signups
```

### سلسلة أحداث التسجيل — تدفق الأحداث عبر الوحدات

تعبر رحلة التسجيل حدود الوحدات عبر ثلاثة أحداث نطاق داخلية. ينتقل SignupPhase1CompletedEvent من Identity إلى Entitlements. ينتقل SignupCheckoutCompletedEvent داخل Entitlements (من Stripe webhook إلى التفعيل). ينتقل SubscriptionChangedEvent من Entitlements مرة أخرى إلى Identity. هذه السلسلة الثنائية الاتجاه هي سبب عمل التسجيل فقط في وضع الـ monolith — تتطلب الأحداث الثلاثة وجود كلتا الوحدتين في نفس العملية.

**Self-Service Signup — Cross-Module Event Chain**

```mermaid
graph TD
    register-cmd(["RegisterTenantSelfServiceCommand"])
    %% register-cmd: Identity module — creates tenant + admin
    phase1-event(["SignupPhase1CompletedEvent"])
    %% phase1-event: Domain event via Outbox
    entitlements-handler(["SignupPhase1CompletedEventHandler"])
    %% entitlements-handler: Entitlements module — links subscription
    free-path(["Free Edition Path"])
    %% free-path: Activates immediately → SubscriptionChangedEvent
    paid-path{{"Paid Edition Path"}}
    %% paid-path: Creates Stripe checkout → waits for webhook
    stripe-webhook(["Stripe checkout.session.completed"])
    %% stripe-webhook: External webhook from Stripe
    subscription-event(["SubscriptionChangedEvent"])
    %% subscription-event: Published by Entitlements
    identity-sync(["SubscriptionChangedEventHandler"])
    %% identity-sync: Identity module — grants edition permissions
    register-cmd -->|"publishes"| phase1-event
    phase1-event -->|"handled by"| entitlements-handler
    entitlements-handler -->|"free edition"| free-path
    entitlements-handler -->|"paid edition"| paid-path
    paid-path -->|"user pays"| stripe-webhook
    stripe-webhook -->|"activates"| subscription-event
    free-path -->|"immediate"| subscription-event
    subscription-event -->|"grants permissions"| identity-sync
```

## توسعة الحزم — منح أذونات دقيقة

تتيح توسعة الحزم لإصدار ما منح أو رفض أكواد أذونات محددة تتجاوز تفعيل مستوى الوحدة الذي يحمله SubscriptionChangedEvent. عند احتواء اشتراك ما على حزم، يحمل SubscriptionChangedEvent إدخالات BundleExpansionDto مُوسَّعة مسبقًا. يعالج معالج الأحداث في Identity كل حزمة بشكل منفصل عبر ITenantPermissionManager.SyncBundlePermissionsAsync، الذي يُقارن أكواد المنح والرفض مقابل مجموعة أذونات المستأجر الحالية.

<!-- Core.Domain/DTOs/BundleExpansionDto.cs -->
```csharp
/// <summary>
/// Represents a permission bundle expansion attached to a subscription event.
/// Bundles allow fine-grained permission grants/denials beyond module-level enablement.
/// For example: a "PowerUser" bundle might grant extra permissions within an enabled module.
/// </summary>
public record BundleExpansionDto(
    Guid BundleId,
    string BundleName,
    IReadOnlyList<string> GrantPermissionCodes,
    IReadOnlyList<string> DenyPermissionCodes
);
```

> [!NOTE]
> تُعالَج توسعات الحزم بعد مزامنة أذونات الوحدة الرئيسية. إذا تعارض كود منح الحزمة مع إزالة إذن وحدة (أي أن الوحدة معطّلة لكن الحزمة تحاول منح إذن منها)، فإن إلغاء الوحدة يسود. لا يمكن لتوسعات الحزم إعادة منح أذونات من وحدات معطّلة.

## IAdminPermissionCache — ذاكرة التخزين المؤقت للتفويض

IAdminPermissionCache هي ذاكرة التخزين المؤقت Redis من جانب الخادم التي يستخدمها AuthorizationBehavior للتحقق من الأذونات دون الوصول إلى قاعدة البيانات في كل طلب. تخزّن لقطة مُبسَّطة من أذونات كل مدير وأدواره وإسقاطات حقوله. تُملأ إدخالات الذاكرة المؤقتة بشكل كسول عند أول طلب بعد عدم الإصابة. يُستدعى InvalidateAll() بعد عمليات مزامنة الأذونات الجماعية (معالجة SubscriptionChangedEvent) لإجبار جميع المديرين على إعادة التحميل عند طلبهم التالي.

<!-- Core.Application.Abstractions/IAdminPermissionCache.cs -->
```csharp
/// <summary>
/// Server-side Redis cache for admin permissions, roles, and field projections.
/// Populated lazily on first request per admin. Invalidated on role/permission changes.
/// Used by AuthorizationBehavior to enforce RBAC without hitting the DB on every request.
/// </summary>
public interface IAdminPermissionCache
{
    Task<AdminPermissionCacheEntry?> GetAsync(Guid adminId, CancellationToken ct = default);
    Task SetAsync(Guid adminId, AdminPermissionCacheEntry entry, CancellationToken ct = default);
    Task InvalidateAsync(Guid adminId, CancellationToken ct = default);
    Task InvalidateAll(CancellationToken ct = default);  // Nuclear — used after bulk sync
}

public record AdminPermissionCacheEntry(
    IReadOnlySet<string> PermissionCodes,
    IReadOnlySet<string> RoleCodes,
    IReadOnlyDictionary<string, IReadOnlySet<string>> FieldProjections,
    DateTime CachedAt
);
```

| Cache Operation | Trigger | Scope |
| --- | --- | --- |
| SetAsync(adminId, entry) | First request after cache miss | Single admin |
| InvalidateAsync(adminId) | Admin role/permission changed | Single admin |
| InvalidateAll() | SubscriptionChangedEvent processed | All admins in tenant |
| InvalidateAll() | Edition changed for tenant | All admins in tenant |
| TTL expiry (Redis) | Automatic after 15 minutes | Single admin (lazy rebuild) |

## ICurrentUser — الواجهة الشاملة عبر القطاعات

ICurrentUser هي الواجهة الوحيدة التي تستخدمها كل وحدة مباشرة — إنها ليست جسر عبر الوحدات كالواجهات الأخرى، بل هي اهتمام مشترك جوهري متاح في كل مكان. تُملأ بواسطة برمجية JWT في Identity عند كل طلب مُصادَق عليه وتوفر سياق المدير/المستخدم الحالي لأي معالج في أي وحدة. تعتمد كل وحدة على Core.Application التي تُعرّف ICurrentUser، لذا فهي متاحة دائمًا دون أي تعقيدات عبر الوحدات.

<!-- Core.Application.Abstractions/ICurrentUser.cs -->
```csharp
/// <summary>
/// Provides information about the currently authenticated user.
/// Available in ALL modules via DI — populated from JWT claims by Identity middleware.
/// This is the single cross-cutting interface that every module uses directly.
/// </summary>
public interface ICurrentUser
{
    Guid? AdminId { get; }
    Guid? UserId { get; }
    Guid? TenantId { get; }
    string? Email { get; }
    bool IsAuthenticated { get; }
    bool IsSuperAdmin { get; }
    bool IsSystemProtectedAdmin { get; }
    IReadOnlySet<string> Permissions { get; }
    IReadOnlySet<string> Roles { get; }
    string? Language { get; }
}
```

> [!NOTE]
> تختلف ICurrentUser عن واجهات التعاون الأخرى عبر الوحدات. تُملأ بواسطة برمجية Identity وتُستهلك عالميًا. لا تحتاج إلى بديل NoOp — فهي مُطبَّقة دائمًا بواسطة برمجية JWT في Core.Infrastructure بغض النظر عن الوحدات المُحمَّلة. إنها الاستثناء الوحيد لنمط NoOp.

## سلسلة دقة قيمة الميزة

عند استدعاء IFeatureChecker.IsEnabledAsync() لمستأجر وميزة ما، يُحلّ Entitlements القيمة عبر سلسلة أولويات. TenantFeatureOverride (تجاوز يدوي لكل مستأجر) يفوز دائمًا. إذا لم يكن هناك تجاوز، تُستخدم قيمة EditionFeature. إذا لم يُعرّف الإصدار الميزة، تُستخدم Feature.DefaultValue. بالنسبة للميزات الرقمية ذات الاشتراكات النشطة المتعددة (تجريبي + خطة أساسية)، تفوز القيمة الأعلى. بالنسبة للميزات البوليانية، تفوز القيمة true. بالنسبة للميزات النصية، يفوز اشتراك Base.

**Feature Value Resolution — Priority Chain**

```mermaid
graph TD
    override(["TenantFeatureOverride"])
    %% override: Highest priority — per-tenant manual override
    edition(["EditionFeature"])
    %% edition: Edition-level default for this feature
    global-default{{"Feature.DefaultValue"}}
    %% global-default: System-wide fallback default
    noop(["NoOp (all enabled / unlimited)"])
    %% noop: When Entitlements module not loaded
    override -->|"fallback if no override"| edition
    edition -->|"fallback if no edition feature"| global-default
    global-default -->|"fallback if module absent"| noop
```

| ValueType | Merge Rule (multi-subscription) | Example |
| --- | --- | --- |
| Boolean | OR — true wins across all active subscriptions | BulkEmail: false + true = true |
| Numeric | MAX — highest value wins, -1 = unlimited | MaxAdmins: 5 + 20 = 20 |
| String | First subscription wins (Base > Trial > AddOn) | SupportTier: "Gold" + "Silver" = "Gold" |

## قائمة تحقق المطور — إضافة اعتماد متقاطع جديد

عند الحاجة إلى مشاركة البيانات بين وحدتين، اتبع هذا النمط بالضبط. لا تستورد وحدة من أخرى أبدًا. اذهب دائمًا عبر Core.Application.Abstractions.

### Step 1: 1. عرِّف العقد في Core.Application.Abstractions

أنشئ ملف واجهة جديدًا في Core.Application/Abstractions/. يجب أن تكون الواجهة في أدنى حد — فقط ما تحتاجه الوحدة المستهلكة فعليًا. أضف توثيق XML يوضح أي وحدة تُنفذها وأيها تستهلكها.

```csharp
// Core.Application.Abstractions/IMyNewCrossModuleService.cs
public interface IMyNewCrossModuleService
{
    Task<SomeResult> DoSomethingAsync(Guid tenantId, CancellationToken ct = default);
}
```

### Step 2: 2. سجِّل NoOp في Core.Infrastructure

أنشئ تطبيق NoOp في Core.Infrastructure/Services/. سجِّله باستخدام TryAddScoped في Core.Infrastructure/DependencyInjection.cs. يجب أن يُعيد NoOp قيمة آمنة محايدة (null أو فارغة أو false أو -1 للقيم غير المحدودة). لا تستخدم NotImplementedException في NoOp أبدًا.

```csharp
// Core.Infrastructure/Services/NoOpMyNewCrossModuleService.cs
public class NoOpMyNewCrossModuleService : IMyNewCrossModuleService
{
    public Task<SomeResult> DoSomethingAsync(Guid tenantId, CancellationToken ct = default)
        => Task.FromResult(SomeResult.Empty);  // Safe fallback
}
// Register in Core.Infrastructure/DependencyInjection.cs:
services.TryAddScoped<IMyNewCrossModuleService, NoOpMyNewCrossModuleService>();
```

### Step 3: 3. نفِّذه في Infrastructure الوحدة الهدف

أنشئ التطبيق الحقيقي في {Module}.Infrastructure/CrossModule/ أو {Module}.Infrastructure/Services/. سجِّله باستخدام AddScoped (ليس TryAddScoped) في DependencyInjection.cs للوحدة. استخدام AddScoped يضمن تجاوز التطبيق الحقيقي للـ NoOp المسجل أولًا بواسطة Core.

```csharp
// {Module}.Infrastructure/CrossModule/MyNewCrossModuleService.cs
public class MyNewCrossModuleService : IMyNewCrossModuleService
{
    private readonly IMyRepository _repo;
    public MyNewCrossModuleService(IMyRepository repo) => _repo = repo;

    public async Task<SomeResult> DoSomethingAsync(Guid tenantId, CancellationToken ct = default)
    {
        // Real implementation using module's own DB access
        return await _repo.GetSomethingAsync(tenantId, ct);
    }
}
// Override NoOp in the module's DependencyInjection.cs:
services.AddScoped<IMyNewCrossModuleService, MyNewCrossModuleService>();
// Note: AddScoped (not TryAddScoped) to OVERRIDE the NoOp
```

### Step 4: 4. أضف تشخيص بدء التشغيل في PostBuildInitialization.cs

أضف فحصًا في PostBuildInitialization.cs لاكتشاف ما إذا كانت الواجهة لا تزال تحل كـ NoOp. سجِّل تحذيرًا LogCritical إذا كان كذلك. هذا هو شبكة الأمان التي تُنبه المطورين إلى عمليات النشر الخاطئة في الإنتاج دون إيقاف الخادم.

```csharp
// Add a check in PostBuildInitialization.cs:
var myService = app.Services.GetService<IMyNewCrossModuleService>();
if (myService is NoOpMyNewCrossModuleService)
{
    startupLogger.LogCritical(
        "MY SERVICE SAFETY: IMyNewCrossModuleService is NoOp. " +
        "Load the {Module} module or register a custom implementation."
    );
}
```

> [!TIP]
> استخدم دائمًا AddScoped (ليس TryAddScoped) عند تسجيل تطبيقات الوحدات الحقيقية. TryAddScoped يسجل فقط إذا لم يكن هناك تسجيل موجود — وCore.Infrastructure سجّل بالفعل NoOp باستخدام TryAddScoped أولًا. للتجاوز، تحتاج إلى AddScoped غير المشروط.

## تعاون الوحدات — ملخص قواعد البنية

هذه هي القواعد الملزمة لجميع الاتصالات عبر الوحدات في SCRIPE. تُطبَّق بواسطة scripe arch-check (فحص عميق بـ30 قاعدة)، وقيود مراجع المشاريع في ملف .sln، ومراجعة الكود. انتهاكات هذه القواعد تُنشئ تبعيات دائرية وتزاوج النشر واستحالة الاختبار.

| ✅ افعل هذا | ❌ لا تفعل هذا أبدًا |
| --- | --- |
| ✅ Define all cross-module contracts in Core.Application.Abstractions | ❌ Never import one module's Infrastructure from another module |
| ✅ Register NoOp implementations in Core.Infrastructure using TryAddScoped | ❌ Never reference Entitlements.Infrastructure from Identity (or vice versa) |
| ✅ Override NoOps in real modules using AddScoped (not Try) | ❌ Never use static calls or service locator pattern across modules |
| ✅ Add startup diagnostics for every new cross-module interface | ❌ Never dispatch domain events synchronously across module boundaries |
| ✅ Use domain events (via Outbox) for cross-module reactions | ❌ Never put cross-module logic in Core.Domain (domain must stay pure) |
| ✅ Keep Core.Application free of any module-specific references | ❌ Never assume a module is loaded — always handle NoOp gracefully |
| ✅ Test with NoOp implementations in unit tests for isolation | ❌ Never skip startup diagnostics for critical cross-module services |
| ✅ Document every new interface in this catalog | ❌ Never hardcode module-specific types in Core layer |

## تطبيق حدود الأمان

قواعد عزل الوحدات ليست مجرد تفضيل معماري — إنها حدود أمان. يضمن عزل الوحدات أن الخطأ أو الاختراق في وحدة واحدة لا يمكنه الوصول المباشر إلى مخزن بيانات وحدة أخرى. تُطبَّق هذه القواعد على مستويات متعددة: قيود مراجع المشاريع، وقواعد lint المعمارية، وقوائم مراجعة الكود.

| Boundary Rule | Why | Enforced By |
| --- | --- | --- |
| Identity NEVER references Entitlements directly | Prevents circular dependency | Architecture lint rule (scripe arch-check) |
| Entitlements NEVER writes to Identity tables directly | Single source of truth per module's DB | No shared DbContext between modules |
| Tenant entity has NO EditionId field | TenantSubscription owns the mapping | Domain model — entity has no edition reference |
| Feature checks run as pipeline behavior, not in handlers | Consistent enforcement, handlers stay pure | AstraFlow pipeline registration |
| Core.Domain has zero module dependencies | Core must be deployable standalone | Project reference graph enforced by .sln |

> [!NOTE]
> شغّل scripe arch-check قبل كل PR يلمس كود الوحدات المتقاطعة. علامة --json تخرج بكود 1 إذا وُجدت أي انتهاكات حرجة، مما يجعلها مناسبة كبوابة CI. انتهاكات البنية أرخص بكثير في الإصلاح عند مراجعة PR مقارنة بعد النشر.

---

## See Also

- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)
- [مسار CQRS](../../technical-docs/02-architecture)
- [حقن التبعيات (Dependency Injection)](../../technical-docs/02-architecture)
- [نظام الوحدات](../../technical-docs/02-architecture)

