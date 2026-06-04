# 应用目录

应用目录浏览、分类、安装和用户评级。

目录子系统显示活动的应用列表。它支持分类分组、文本搜索、安装/卸载任务和用户评价。

## 目录端点

目录端点由 AppCatalogController、AppCategoryController 和 AppReviewController 管理。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | 获取包含分页、搜索和分类筛选的活动目录 | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | 获取应用的完整元数据、定价、截图和评价 | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | 列出用于目录筛选的活动分类 | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | 发起应用安装并更新租户权益 | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | 发起应用卸载并清理依赖项 | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | 为特定应用添加评级和评价 | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | 允许开发者回复用户评价 | AdminOnly | `marketplace.reviews.reply` |

## 安装工作流

应用安装遵循多步验证序列。

### Step 1: 权益守卫

系统检查租户订阅版本，以验证是否允许自定义集成且未超出配额。

### Step 2: 付款验证

如果应用是付费的，系统会在将应用标记为已购买之前验证活动许可或重定向到结账页面。

### Step 3: 租户激活

应用被标记为对租户活动，触发 Webhook 事件处理程序以配置环境变量。

---

## See Also

- [应用市场概述](../../technical-docs/09-modules/marketplace)
- [应用上架申请](../../technical-docs/09-modules/marketplace)
- [应用市场财务](../../technical-docs/09-modules/marketplace)

