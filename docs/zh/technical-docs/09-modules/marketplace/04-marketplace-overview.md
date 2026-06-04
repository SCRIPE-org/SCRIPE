# 应用市场概述

SCRIPE 插件与应用市场系统概述。

应用市场模块允许租户发现、安装和购买第三方集成与扩展。它还为开发者提供了一个包含个人资料设置、应用上架申请、审核周期和付款处理的开发者门户。

> [!NOTE]
> **多租户隔离**
> 
> 尽管应用市场目录是全球共享的，但安装、配置状态和购买行为在租户级别是严格隔离的。

## 核心能力

应用市场引擎协调目录浏览、开发者入驻、评价和付款结算。

### ShoppingBag 应用目录

搜索、浏览和筛选全球上架的集成应用。

### Send 应用上架申请

开发者入驻、资料创建以及上架申请的生命周期管理。

### CreditCard 收益与付款

定价定义、结账会话和批量付款结算。

### Star 评价与评级

租户反馈、星级评级以及开发者对评价的回复。

## 子模块架构

应用市场模块由多个相互通信以及与权益系统通信的子模块组成。

```mermaid
graph TD
    catalog["应用列表与目录"]
    %% catalog: 管理全局应用详情、标签和分类结构。
    submissions["上架申请生命周期"]
    %% submissions: 协调沙箱测试审核、版本控制和状态转换。
    financials["财务结算"]
    %% financials: 计算平台佣金、开发者余额和付款。
    reviews["评价与评级"]
    %% reviews: 处理用户评价、滥用举报和开发者回复。
    entitlements["权益网关"]
    %% entitlements: 在安装过程中验证租户版本限制和许可。
    submissions -->|"发布已批准的应用"| catalog
    catalog -->|"结算付款"| financials
    catalog -->|"为上架应用评级"| reviews
    entitlements -->|"检查配额"| catalog
```

## 后端架构

应用市场功能由专用的 DbContext 和实体支持。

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

### CQRS 命令与查询

该模块对所有操作使用标准的命令与查询。

| 类型 | AstraFlow 请求 | 操作描述 |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | 注册包含公司详情的开发者个人资料 |
| Command | SubmitAppListingCommand | 提交应用列表以供沙箱审核 |
| Command | PurchaseAppCommand | 为付费集成发起结账 |
| Command | SubmitAppReviewCommand | 提交应用的评级和评论 |
| Query | GetAppCatalogQuery | 获取分页和筛选后的目录列表 |
| Query | GetAppDetailsQuery | 获取详细的列表元数据和评价 |
| Query | GetDeveloperEarningsQuery | 计算开发者未结余额和历史记录 |

---

## See Also

- [应用目录](../../technical-docs/09-modules/marketplace)
- [应用上架申请](../../technical-docs/09-modules/marketplace)
- [应用市场财务](../../technical-docs/09-modules/marketplace)
- [后台任务 (Background Jobs)](../../technical-docs/07-infrastructure)

