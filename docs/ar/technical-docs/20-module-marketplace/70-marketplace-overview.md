# نظرة عامة على السوق

سوق SCRIPE — منظومة التطبيقات القابلة للتثبيت، الفئات، ملفات المطورين، وخريطة الكيانات الـ 13 في النطاق.

تُشغّل وحدة السوق منظومة التطبيقات في SCRIPE: يقوم المطورون بنشر المكونات الإضافية على شكل قوائم تجارية، ويتصفحها المستأجرون ويشترونها، وتُطبّق المنصة خط أنابيب مراجعة متعدد المراحل قبل أن يصبح أي تطبيق متاحاً للعموم. تغطي هذه الصفحة خريطة الكيانات الكاملة وكيانَي التنظيم — AppCategory وAppCategoryMapping.

> [!NOTE]
> **السوق + المكونات الإضافية**
> 
> تعتمد وحدة السوق على وحدة المكونات الإضافية. AppListing هو الواجهة التجارية لـ PluginDefinition. يقوم المستأجرون بتثبيت المكون الأساسي؛ بينما يتولى السوق الاكتشاف والتسعير والمدفوعات.

| Marketplace Area | Current Status | Truth Boundary |
| --- | --- | --- |
| Listings, categories, developer profiles, submissions, and reviews | Backend entities and APIs exist | Operationally useful but still needs production hardening |
| Purchases and pricing | Backend model exists | Do not claim complete production commerce without payment and payout verification |
| Developer payouts | Simulated payout handler still exists | Not production-ready settlement |
| Plugin ecosystem | Depends on Plugins module | No claim of arbitrary-code sandboxing |

## الإمكانات الرئيسية

### Store نشر التطبيقات

يقوم المطورون بإنشاء AppListings التي تربط PluginDefinitions بواجهة متجر تحتوي على الاسم والشعار والصور والتسعير.

### Download تثبيت بنقرة واحدة

يتصفح المستأجرون الكتالوج، ويشترون التطبيقات أو يجربونها، ويُطلقون تثبيت المكون في خطوة واحدة.

### Star التقييمات والمراجعات

يُرسل المستخدمون تقييمات من 1 إلى 5 نجوم مع نص المراجعة. يمكن للمطورين الرد مرة واحدة على كل مراجعة. AverageRating منسوخ على AppListing لاستعلامات الكتالوج السريعة.

### DollarSign تسعير مرن

ستة نماذج تسعير: مجاني، مدفوع مرة واحدة، اشتراك، مجاني مع مدفوع، لكل مقعد، قائم على الاستخدام — كلها مُهيأة عبر AppPricing مع دعم أيام التجربة.

### BarChart2 تحليلات التثبيت

توفر لقطات AppInstallCount اليومية لوحات بيانات المطورين التي تعرض اتجاهات التثبيت ومعدلات النمو وأعداد التثبيتات النشطة.

### Shield بوابة مراجعة الإرسال

يمر كل إصدار جديد عبر مسح آلي ثم مراجعة يدوية من المسؤول (AppSubmission + AppReviewTask) قبل نشره.

## خريطة كيانات النطاق

تحتوي وحدة السوق على 13 كيان نطاق عبر خمسة مجالات وظيفية: القوائم، بوابة المطورين، المشتريات، التحليلات، والمراجعات.

| Entity | Base | Purpose |
| --- | --- | --- |
| AppListing | AuditableEntity<Guid> | Central storefront record linking a PluginDefinition to its commercial presence |
| AppCategory | AuditableEntity<Guid> | Bilingual category tag organizing listings (e.g. "Productivity") |
| AppCategoryMapping | AuditableEntity<Guid> | Many-to-many join between AppListing and AppCategory |
| AppScreenshot | AuditableEntity<Guid> | Ordered gallery image for a listing's detail page |
| AppSubmission | AuditableEntity<Guid> | Version submission entering the admin review pipeline |
| AppPricing | AuditableEntity<Guid> | Pricing model, amount, currency, and trial period for a listing |
| AppPurchase | AuditableEntity<Guid> | Transaction record when a tenant buys a paid app |
| AppInstallCount | AuditableEntity<Guid> | Daily install-metric snapshot for analytics dashboards |
| AppReview | AuditableEntity<Guid> | User 1–5 star rating with headline and content body |
| AppReviewReply | AuditableEntity<Guid> | Developer's single reply to a user review |
| AppReviewTask | AuditableEntity<Guid> | Admin task tracking the review pipeline for a submission |
| DeveloperProfile | AuditableEntity<Guid> | Tenant registered as a marketplace publisher |
| DeveloperPayout | AuditableEntity<Guid> | Revenue-sharing payout record per billing period |

## كيان AppCategory

تصفح الإضافات المعتمدة والوحدات المتخصصة لتوسيع إمكانيات مساحة عملك بنقرة واحدة.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| NameEn | string | Category name in English |
| NameAr | string | Category name in Arabic |
| Slug | string | URL-safe slug for storefront routes (e.g. "productivity") |
| Icon | string | Icon identifier or CSS class for the category badge |
| Description | string | Short description of what this category covers |
| SortOrder | int | Display order in the category navigation (lower = first) |

## كيان AppCategoryMapping

كيان ربط يُنفّذ العلاقة من-متعدد-إلى-متعدد بين AppListing وAppCategory. يمكن أن ينتمي التطبيق إلى فئات متعددة، ويمكن أن تحتوي الفئة على تطبيقات متعددة.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppListingId | Guid | Foreign key to the app listing |
| AppCategoryId | Guid | Foreign key to the category |

## نظرة عامة على علاقات الكيانات

يوضح الرسم البياني أدناه كيفية ارتباط الكيانات الـ 13 في السوق. DeveloperProfile هو الجذر — يمتلك AppListings التي تُعد المحور الرابط بين التسعير والإرساليات والمشتريات والمراجعات والصور ومقاييس التحليل.

```mermaid
graph TD
    dev(["Developer Profile"])
    listing(["App Listing"])
    category["App Category"]
    mapping["Category Mapping"]
    submission{{"App Submission"}}
    pricing(["App Pricing"])
    purchase(["App Purchase"])
    review(["App Review"])
    dev -->|"publishes"| listing
    listing -->|"has categories"| mapping
    mapping -->|"belongs to"| category
    listing -->|"submits version"| submission
    listing -->|"priced by"| pricing
    listing -->|"purchased via"| purchase
    listing -->|"reviewed with"| review
```

---

## See Also

- [قوائم التطبيقات والصور](../../technical-docs/20-module-marketplace)
- [بوابة المطور](../../technical-docs/20-module-marketplace)
- [نظرة عامة على نظام المكونات الإضافية](../../technical-docs/19-module-plugins)

