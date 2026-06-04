# App Catalog

App catalog browsing, categories, installation, and user ratings.

The catalog subsystem displays active app listings. It supports category grouping, text search, install/uninstall tasks, and user reviews.

## Catalog Endpoints

Catalog endpoints are managed by AppCatalogController, AppCategoryController, and AppReviewController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | Retrieve active catalog with pagination, search, and category filters | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | Retrieve full metadata, pricing, screenshots, and reviews for a listing | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | List active categories for catalog filtering | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | Trigger application installation and entitlement update | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | Trigger application uninstallation and dependency cleanup | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | Add rating and review for a specific app listing | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | Allow developers to reply to user reviews | AdminOnly | `marketplace.reviews.reply` |

## Installation Workflow

Application installation follows a multi-step verification sequence.

### Step 1: Entitlement Guard

The system checks tenant subscription editions to verify if custom integrations are allowed and quotas are not exceeded.

### Step 2: Billing Validation

If the application is paid, the system verifies an active license or redirects to checkout before marking the app as purchased.

### Step 3: Tenant Activation

The app is flagged as active for the tenant, triggering webhook event handlers to configure environment variables.

---

## See Also

- [Marketplace Overview](../../technical-docs/09-modules/marketplace)
- [App Submissions](../../technical-docs/09-modules/marketplace)
- [Marketplace Financials](../../technical-docs/09-modules/marketplace)

