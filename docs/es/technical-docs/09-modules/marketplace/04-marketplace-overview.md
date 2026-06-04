# [modules.marketplace.overview.title]

[modules.marketplace.overview.intro]

> [!NOTE]
> **[modules.marketplace.overview.infoTitle]**
> 
> [modules.marketplace.overview.infoContent]

## [modules.marketplace.overview.whatIsTitle]

[modules.marketplace.overview.whatIsIntro]

### ShoppingBag [modules.marketplace.overview.featureCatalog]

[modules.marketplace.overview.featureCatalogDesc]

### Send [modules.marketplace.overview.featureSubmissions]

[modules.marketplace.overview.featureSubmissionsDesc]

### CreditCard [modules.marketplace.overview.featureFinancials]

[modules.marketplace.overview.featureFinancialsDesc]

### Star [modules.marketplace.overview.featureReviews]

[modules.marketplace.overview.featureReviewsDesc]

## [modules.marketplace.overview.subModulesTitle]

[modules.marketplace.overview.subModulesIntro]

```mermaid
graph TD
    catalog["[modules.marketplace.overview.sub1]"]
    %% catalog: [modules.marketplace.overview.descCatalog]
    submissions["[modules.marketplace.overview.sub2]"]
    %% submissions: [modules.marketplace.overview.descSubmissions]
    financials["[modules.marketplace.overview.sub3]"]
    %% financials: [modules.marketplace.overview.descFinancials]
    reviews["[modules.marketplace.overview.sub4]"]
    %% reviews: [modules.marketplace.overview.descReviews]
    entitlements["[modules.marketplace.overview.descEnt]"]
    %% entitlements: [modules.marketplace.overview.descEntDesc]
    submissions -->|"[modules.marketplace.overview.conn1]"| catalog
    catalog -->|"[modules.marketplace.overview.conn2]"| financials
    catalog -->|"[modules.marketplace.overview.conn3]"| reviews
    entitlements -->|"[modules.marketplace.overview.conn4]"| catalog
```

## [modules.marketplace.overview.backendTitle]

[modules.marketplace.overview.backendIntro]

<!-- MarketplaceDbContext.cs -->
<!-- highlight lines: 3, 9, 10, 14, 15 -->
```csharp
public class MarketplaceDbContext : DbContext
{
    public DbSet<AppListing> AppListings { get; set; }
    public DbSet<AppCategory> AppCategories { get; set; }
    public DbSet<AppCategoryMapping> AppCategoryMappings { get; set; }
    public DbSet<AppPricing> AppPricings { get; set; }
    public DbSet<AppPurchase> AppPurchases { get; set; }
    public DbSet<AppScreenshot> AppScreenshots { get; set; }
    public DbSet<AppSubmission> AppSubmissions { get; set; }
    public DbSet<AppReview> AppReviews { get; set; }
    public DbSet<AppReviewReply> AppReviewReplies { get; set; }
    public DbSet<AppReviewTask> AppReviewTasks { get; set; }
    public DbSet<AppInstallCount> AppInstallCounts { get; set; }
    public DbSet<DeveloperProfile> DeveloperProfiles { get; set; }
    public DbSet<DeveloperPayout> DeveloperPayouts { get; set; }
}
```

### [modules.marketplace.overview.cqrsTitle]

[modules.marketplace.overview.cqrsIntro]

| [modules.marketplace.overview.cqrsType] | [modules.marketplace.overview.cqrsExample] | [modules.marketplace.overview.cqrsDesc] |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | [modules.marketplace.overview.cqrsDevProfile] |
| Command | SubmitAppListingCommand | [modules.marketplace.overview.cqrsSubmitListing] |
| Command | PurchaseAppCommand | [modules.marketplace.overview.cqrsPurchase] |
| Command | SubmitAppReviewCommand | [modules.marketplace.overview.cqrsReview] |
| Query | GetAppCatalogQuery | [modules.marketplace.overview.cqrsCatalogQuery] |
| Query | GetAppDetailsQuery | [modules.marketplace.overview.cqrsDetailsQuery] |
| Query | GetDeveloperEarningsQuery | [modules.marketplace.overview.cqrsEarningsQuery] |

---

## See Also

- [[modules.marketplace.catalog.title]](../../technical-docs/09-modules/marketplace)
- [[modules.marketplace.submissions.title]](../../technical-docs/09-modules/marketplace)
- [[modules.marketplace.financials.title]](../../technical-docs/09-modules/marketplace)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)

