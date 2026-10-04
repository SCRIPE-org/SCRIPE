# قوائم التطبيقات والصور

AppListing — كيان واجهة المتجر المركزية الذي يربط PluginDefinition بحضوره التجاري، إضافة إلى AppScreenshot لمعرض الوسائط.

AppListing هو الواجهة التجارية للمكون الإضافي. يحتوي على كل ما يراه المستأجر في الكتالوج: الاسم والشعار والأيقونة والإصدار والتقييمات وأعداد التثبيتات. توفر الصور المعرض المرئي على صفحة تفاصيل القائمة.

## كيان AppListing

الكيان المركزي لوحدة السوق. يربط المكون الإضافي بحضوره التجاري بما في ذلك التسعير والمراجعات والصور ومقاييس التثبيت. AverageRating وReviewCount منسوخان لأداء الاستعلام ويُعاد حسابهما في كل مرة تُضاف أو تُحدّث أو تُحذف مراجعة.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| PluginId | Guid | FK to the Plugin module's PluginDefinition this listing represents |
| DeveloperProfileId | Guid | FK to the developer who published this listing |
| Name | string | Display name of the application in the storefront |
| Tagline | string | Short tagline displayed below the app name (max 300 chars) |
| Description | string | Full rich-text description of the app's features and capabilities |
| IconUrl | string | URL to the app's icon image displayed in the catalog grid |
| Version | string | Semantic version string of the currently listed version (e.g. "1.2.0") |
| IsPublished | bool | Whether this listing is visible in the public storefront |
| IsFeatured | bool | Whether this listing is promoted in the featured/hero section |
| WithdrawalReason | string? | Reason provided when the listing was withdrawn (null if still active) |
| AverageRating | decimal | Denormalized average rating (1.0–5.0), recalculated on each review change |
| ReviewCount | int | Denormalized total number of user reviews |
| TotalInstalls | int | Cumulative number of installations across all tenants |
| ActiveInstalls | int | Number of tenants currently using (not uninstalled) this app |

> [!NOTE]
> AverageRating وReviewCount منسوخان على AppListing لأداء استعلامات الكتالوج. يُعاد حسابهما ذرياً بواسطة منطق النطاق في كل مرة تُنشأ أو تُحدَّث أو تُحذف AppReview.

### شفرة الكيان المصدرية

<!-- Marketplace.Domain/Entities/AppListing.cs -->
```csharp
public class AppListing : AuditableEntity<Guid>
{
    public Guid PluginId { get; set; }
    public Guid DeveloperProfileId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string IconUrl { get; set; } = string.Empty;
    public string Version { get; set; } = string.Empty;
    public bool IsPublished { get; set; }
    public bool IsFeatured { get; set; }
    public string? WithdrawalReason { get; set; }
    public decimal AverageRating { get; set; }
    public int ReviewCount { get; set; }
    public int TotalInstalls { get; set; }
    public int ActiveInstalls { get; set; }

    public virtual DeveloperProfile DeveloperProfile { get; set; } = default!;
    public virtual AppPricing? Pricing { get; set; }
    public virtual ICollection<AppCategoryMapping> CategoryMappings { get; set; } = new List<AppCategoryMapping>();
    public virtual ICollection<AppScreenshot> Screenshots { get; set; } = new List<AppScreenshot>();
    public virtual ICollection<AppReview> Reviews { get; set; } = new List<AppReview>();
    public virtual ICollection<AppSubmission> Submissions { get; set; } = new List<AppSubmission>();
    public virtual ICollection<AppPurchase> Purchases { get; set; } = new List<AppPurchase>();
    public virtual ICollection<AppInstallCount> InstallCounts { get; set; } = new List<AppInstallCount>();
}
```

## كيان AppScreenshot

يمثل صورة لقطة شاشة لصفحة تفاصيل قائمة التطبيق. يتم ترتيب الصور حسب SortOrder وعرضها في عرض دوّار على المتجر.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppListingId | Guid | FK to the app listing this screenshot belongs to |
| ImageUrl | string | URL to the screenshot image file |
| Caption | string | Alt-text / caption displayed below the screenshot |
| SortOrder | int | Display order in the screenshot carousel (lower = first) |

## دورة حياة حالة القائمة

تمر AppListing بعدة حالات من المسودة الأولى إلى الرؤية العامة. تتحكم علامة IsPublished في ظهور المتجر؛ وتُروّج IsFeatured للقائمة في القسم المميز.

```mermaid
graph LR
    draft["Draft"]
    submitted{{"Submitted"}}
    review{{"In Review"}}
    published(["Published"])
    featured(["Featured"])
    withdrawn["Withdrawn"]
    draft -->|"developer submits"| submitted
    submitted -->|"admin assigns"| review
    review -->|"approved"| published
    published -->|"admin promotes"| featured
    published -->|"developer withdraws"| withdrawn
    review -->|"rejected"| draft
```

---

## See Also

- [نظرة عامة على السوق](../../technical-docs/20-module-marketplace)
- [بوابة المطور](../../technical-docs/20-module-marketplace)
- [التقييمات والمراجعات](../../technical-docs/20-module-marketplace)

