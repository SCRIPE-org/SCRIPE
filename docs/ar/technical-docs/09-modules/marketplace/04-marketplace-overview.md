# نظرة عامة على متجر التطبيقات

نظرة عامة على نظام الملحقات والتطبيقات في SCRIPE.

تتيح وحدة متجر التطبيقات للمستأجرين اكتشاف وتثبيت وشراء عمليات التكامل والملحقات الخارجية. كما توفر بوابة للمطورين لإعداد الملفات الشخصية، وتقديم التطبيقات، ودورات المراجعة، ومعالجة العوائد المادية.

> [!NOTE]
> **عزل المستأجرين المتعددين**
> 
> بينما يتم مشاركة دليل متجر التطبيقات عالمياً، فإن عمليات التثبيت وحالات التكوين والمشتريات تكون معزولة تماماً على مستوى سياق المستأجر.

## القدرات الرئيسية

يقوم محرك متجر التطبيقات بتنسيق تصفح الدليل، وتأهيل المطورين، والمراجعات، وتجميع العوائد المادية.

### ShoppingBag دليل التطبيقات

ابحث وتصفح وصنف عمليات التكامل المدرجة عالمياً.

### Send تقديم التطبيقات

تأهيل المطورين، وإنشاء الملفات الشخصية، ودورة حياة التطبيقات المدرجة.

### CreditCard الأرباح والعوائد المادية

تعريفات التسعير، وجلسات الدفع، وتجميع العوائد المادية.

### Star المراجعات والتقييمات

آراء المستأجرين، وتقييمات النجوم، وردود المطورين على المراجعات.

## بنية الوحدات الفرعية

تتكون وحدة متجر التطبيقات من عدة وحدات فرعية تتواصل مع بعضها البعض ومع نظام الاستحقاقات.

```mermaid
graph TD
    catalog["قوائم التطبيقات والدليل"]
    %% catalog: إدارة تفاصيل التطبيقات العالمية، والعلامات، وهياكل الفئات.
    submissions["دورة حياة تقديم التطبيقات"]
    %% submissions: تنسيق مراجعات البيئة التجريبية، والإصدارات، وانتقالات الحالة.
    financials["المقاصة المالية"]
    %% financials: حساب عمولات المنصة، وأرصدة المطورين، والعوائد المادية.
    reviews["المراجعات والتقييمات"]
    %% reviews: معالجة مراجعات المستخدمين، وتقارير الإساءة، وردود المطورين.
    entitlements["بوابة الاستحقاقات"]
    %% entitlements: التحقق من حدود إصدار المستأجر والتراخيص أثناء التثبيت.
    submissions -->|"ينشر التطبيقات المعتمدة"| catalog
    catalog -->|"يصفي المدفوعات"| financials
    catalog -->|"يقيم التطبيقات المدرجة"| reviews
    entitlements -->|"يتحقق من الحصص"| catalog
```

## البنية البرمجية الخلفية

يتم دعم وظائف متجر التطبيقات بواسطة سياق قاعدة بيانات مخصص وكيانات محددة.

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

### أوامر واستعلامات CQRS

تستخدم الوحدة الأوامر والاستعلامات القياسية لجميع الإجراءات.

| النوع | طلب AstraFlow | وصف العملية |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | يسجل ملفاً شخصياً للمطور مع تفاصيل الشركة |
| Command | SubmitAppListingCommand | يقدم طلباً لإدراج تطبيق لمراجعته في البيئة التجريبية |
| Command | PurchaseAppCommand | يبدأ جلسة الدفع لعمليات التكامل المدفوعة |
| Command | SubmitAppReviewCommand | يقدم تقييماً وتعليقاً على التطبيق |
| Query | GetAppCatalogQuery | يسترجع قوائم الدليل المفهرسة والمفلترة |
| Query | GetAppDetailsQuery | يحصل على التفاصيل والبيانات الوصفية والمراجعات الخاصة بالتطبيق |
| Query | GetDeveloperEarningsQuery | يحسب الأرصدة غير المدفوعة للمطور والسجل المالي |

---

## See Also

- [دليل التطبيقات](../../technical-docs/09-modules/marketplace)
- [تقديم التطبيقات](../../technical-docs/09-modules/marketplace)
- [المالية والعمولات](../../technical-docs/09-modules/marketplace)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)

