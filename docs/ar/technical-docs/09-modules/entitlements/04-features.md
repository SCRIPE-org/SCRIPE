# الميزات

قدرات المنصة القابلة للتحكم بأنواع Boolean و Numeric و String.

الميزات هي اللبنات الأساسية لنظام الاستحقاقات. تمثل كل ميزة قدرة قابلة للتحكم — مفتاح تشغيل/إيقاف، حصة رقمية، أو إعداد نصي. لكل ميزة مفتاح نظام ثابت (Name) لا يتغير أبداً.

## كيان الميزة

تحدد الميزة قدرة منصة قابلة للتحكم. حقل Name هو مفتاح نظام ثابت يُستخدم في الكود.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Unique system key (e.g. 'Chat.Enabled', 'MaxAdmins') |
| DisplayName | string | Human-readable name for UI display |
| Description | string? | Detailed description of what this feature controls |
| Category | string? | Grouping category (e.g. 'Communication', 'Security', 'Limits') |
| ValueType | enum | Boolean, Numeric, String |
| DefaultValue | string | Fallback value when no edition or override specifies one |
| IsSystem | bool | System features are read-only (seeded, cannot be deleted) |
| IsVisible | bool | Whether to show this feature in the admin UI |
| MinValue | string? | Minimum allowed value (for Numeric type) |
| MaxValue | string? | Maximum allowed value (for Numeric type, -1 = unlimited) |
| AllowedValues | string? | Comma-separated valid values (for String type) |
| SortOrder | int | Display order in feature list |
| CreatedAt | DateTime | When the feature was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- Feature Entity -->
```csharp
public class Feature : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;        // Unique system key
    public string DisplayName { get; set; } = string.Empty;  // UI label
    public string? Description { get; set; }
    public string? Category { get; set; }                    // Grouping
    
    public FeatureValueType ValueType { get; set; } = FeatureValueType.Boolean;
    public string DefaultValue { get; set; } = "false";     // Global fallback
    
    public bool IsSystem { get; set; }                      // Read-only if true
    public bool IsVisible { get; set; } = true;
    
    // Validation constraints (Numeric features)
    public string? MinValue { get; set; }                   // e.g. "0"
    public string? MaxValue { get; set; }                   // e.g. "1000", "-1" = unlimited
    public string? AllowedValues { get; set; }              // e.g. "light,dark,custom"
    
    public int SortOrder { get; set; }
}
```

## أنواع القيم

تُخزن قيم الميزات كنصوص لكن تُفسر حسب ValueType الخاص بها.

| Type | Stored As | Example Values | Quota Tracking | Use Case |
| --- | --- | --- | --- | --- |
| Boolean | "true" / "false" | "true" | No | Toggle capabilities on/off (Chat.Enabled, SSO.Enabled) |
| Numeric | Integer string | "50", "1000", "-1" (unlimited) | Yes (QuotaCounter) | Resource limits (MaxAdmins, MaxStorage, MaxApiCalls) |
| String | Arbitrary string | "dark", "premium", "custom-logo.png" | No | Configuration values (Theme, LogoUrl, SupportTier) |

<!-- FeatureValueType Enum -->
```csharp
public enum FeatureValueType
{
    /// <summary>On/Off toggle, stored as "true" or "false"</summary>
    Boolean = 0,
    
    /// <summary>Numeric limit, stored as integer string. -1 = unlimited</summary>
    Numeric = 1,
    
    /// <summary>Arbitrary string configuration value</summary>
    String = 2,
}
```

> [!TIP]
> للميزات الرقمية، استخدم -1 لتمثيل 'غير محدود'. يتعرف FeatureCheckBehavior على -1 كقيمة خاصة ولا يحجب الطلبات أبداً.

## ميزات النظام مقابل المخصصة

تميز NEXORA بين ميزات النظام (المزروعة عند بدء التشغيل، للقراءة فقط) والميزات المخصصة (المنشأة من قبل المسؤولين):

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## Feature Seeding

System features are automatically seeded at application startup by EntitlementsStartupSeeder. The seeder checks if each system feature already exists (by Name) and only creates missing ones — existing features are never overwritten.

<!-- EntitlementsStartupSeeder.cs -->
```csharp
public class EntitlementsStartupSeeder : IStartupSeeder
{
    private readonly IFeatureRepository _features;

    public async Task SeedAsync(CancellationToken ct)
    {
        var systemFeatures = new[]
        {
            new Feature 
            { 
                Name = "Chat.Enabled", 
                DisplayName = "Chat", 
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Communication"
            },
            new Feature 
            { 
                Name = "MaxAdmins", 
                DisplayName = "Maximum Administrators",
                ValueType = FeatureValueType.Numeric,
                DefaultValue = "5",
                MinValue = "1",
                MaxValue = "-1",
                IsSystem = true,
                Category = "Limits"
            },
            new Feature 
            { 
                Name = "SSO.Enabled", 
                DisplayName = "Single Sign-On",
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Security"
            },
        };

        foreach (var feature in systemFeatures)
        {
            if (!await _features.ExistsByNameAsync(feature.Name, ct))
                await _features.AddAsync(feature, ct);
        }
    }
}
```

## Quota Tracking (QuotaCounter)

Numeric features support automatic quota enforcement via the QuotaCounter entity. The FeatureCheckBehavior checks the current usage against the resolved limit for every IRequireFeature command targeting a numeric feature.

| Property | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant owning this counter |
| FeatureName | string | The numeric feature being tracked |
| CurrentUsage | int | Current resource count |
| LastUpdated | DateTime | When usage was last updated |

<!-- Quota Enforcement Flow -->
```csharp
// Inside FeatureCheckBehavior for Numeric features:
if (resolved.ValueType == FeatureValueType.Numeric)
{
    var limit = int.Parse(resolved.Value);
    
    if (limit == -1) 
        return await next(); // -1 = unlimited, skip check
    
    var counter = await _quotaCounterProvider.GetCounter(tenantId, featureName);
    
    if (counter.CurrentUsage >= limit)
    {
        return Result.Forbidden(
            $"Quota exceeded: {featureName} " +
            $"(usage: {counter.CurrentUsage}, limit: {limit})");
    }
    
    // Increment counter after successful operation
    await _quotaCounterProvider.Increment(tenantId, featureName);
    
    return await next();
}
```

## ذاكرة التخزين المؤقت للميزات

تُخزن قيم الميزات المحلولة مؤقتاً في IFeatureCache لتجنب استعلامات قاعدة البيانات عند كل طلب.

```mermaid
graph TD
    req["Feature Request"]
    %% req: IRequireFeature command
    cache["FeatureCache"]
    %% cache: In-memory cache
    miss["Cache Miss"]
    %% miss: First access
    resolve["Resolution Chain"]
    %% resolve: Override → Edition → Default
    hit["Cache Hit"]
    %% hit: Instant return
    req -->|"GetResolvedValue()"| cache
    cache -->|"exists?"| hit
    cache -->|"not found"| miss
    miss -->|"query DB"| resolve
    resolve -->|"store result"| cache
```

> [!NOTE]
> The cache is automatically invalidated when: (1) an edition's features are modified, (2) a subscription is assigned/changed, (3) an override is set/removed. No manual cache busting is needed.

## IRequireFeature Pattern

To gate any CQRS command behind a feature check, simply implement the IRequireFeature marker interface. The FeatureCheckBehavior automatically intercepts the request, resolves the tenant's feature value, and rejects if disabled or over quota.

<!-- Using IRequireFeature -->
```csharp
// Step 1: Mark your command
public class SendBulkEmailCommand : IRequest<Result>, IRequireFeature
{
    public string RequiredFeatureName => "BulkEmail.Enabled";
    
    public List<string> Recipients { get; set; } = [];
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
}

// Step 2: That's it! FeatureCheckBehavior handles the rest.
// If "BulkEmail.Enabled" is false for the tenant → 403 Forbidden
// If "BulkEmail.Enabled" is true → command proceeds normally

// For numeric features with quotas:
public class CreateProjectCommand : IRequest<Result<Guid>>, IRequireFeature
{
    public string RequiredFeatureName => "MaxProjects";
    
    // FeatureCheckBehavior checks: current_projects < MaxProjects limit
    // If over limit → 403 "Quota exceeded"
    // If under limit → auto-increment QuotaCounter + proceed
}
```

## نقاط نهاية API

The Features controller exposes 5 CRUD endpoints. System features cannot be deleted:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | List all features (paginated, filterable by category/type) | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | Get feature details by ID | JWT | `features.view` |
| `POST` | `/api/v1/features` | Create a new custom feature | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | Update feature metadata (system features: DefaultValue/Description only) | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | Soft-delete a custom feature (system features cannot be deleted) | JWT | `features.delete` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [الإصدارات](../../technical-docs/09-modules/entitlements)
- [تجاوزات الميزات](../../technical-docs/09-modules/entitlements)

