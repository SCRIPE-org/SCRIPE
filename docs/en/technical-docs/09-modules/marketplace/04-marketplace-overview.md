# Marketplace Overview

Overview of the SCRIPE extensions and applications marketplace system.

The Marketplace module allows tenants to discover, install, and purchase third-party integrations and extensions. It also provides a developer portal for profile setup, listing submissions, review cycles, and payout processing.

> [!NOTE]
> **Multi-Tenant Isolation**
> 
> While the marketplace catalog is shared globally, installs, configuration states, and purchases are strictly isolated at the tenant context level.

## Key Capabilities

The marketplace engine orchestrates catalog browsing, developer onboarding, reviews, and payout batching.

### ShoppingBag App Catalog

Search, browse, and filter globally listed integrations.

### Send Listing Submissions

Developer onboarding, profile creation, and listings lifecycle.

### CreditCard Earnings & Payouts

Pricing definitions, checkout sessions, and payout batching.

### Star Reviews & Ratings

Tenant feedback, star ratings, and developer review replies.

## Sub-Modules Architecture

The Marketplace module consists of several sub-modules communicating with each other and Entitlements.

```mermaid
graph TD
    catalog["App Listings & Catalog"]
    %% catalog: Manages global app details, tags, and category structures.
    submissions["Submission Lifecycle"]
    %% submissions: Orchestrates sandbox reviews, versioning, and status transitions.
    financials["Financial Clearing"]
    %% financials: Calculates platform commission, developer balances, and payouts.
    reviews["Reviews & Ratings"]
    %% reviews: Handles user reviews, abuse reports, and developer responses.
    entitlements["Entitlements Gate"]
    %% entitlements: Validates tenant edition limits and licensing during installations.
    submissions -->|"Publishes approved apps"| catalog
    catalog -->|"Clears payments"| financials
    catalog -->|"Rates listed apps"| reviews
    entitlements -->|"Checks quotas"| catalog
```

## Backend Architecture

Marketplace functionality is supported by a dedicated DbContext and entities.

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

### CQRS Commands & Queries

The module uses standard commands and queries for all actions.

| Type | AstraFlow Request | Operation Description |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | Registers a developer profile with company details |
| Command | SubmitAppListingCommand | Submits an app listing for sandbox review |
| Command | PurchaseAppCommand | Initiates checkout for paid integrations |
| Command | SubmitAppReviewCommand | Submits rating and comment for an app |
| Query | GetAppCatalogQuery | Retrieves paginated and filtered catalog listings |
| Query | GetAppDetailsQuery | Gets detailed listing metadata and reviews |
| Query | GetDeveloperEarningsQuery | Computes developer unpaid balances and history |

---

## See Also

- [App Catalog](../../technical-docs/09-modules/marketplace)
- [App Submissions](../../technical-docs/09-modules/marketplace)
- [Marketplace Financials](../../technical-docs/09-modules/marketplace)
- [Background Jobs](../../technical-docs/07-infrastructure)

