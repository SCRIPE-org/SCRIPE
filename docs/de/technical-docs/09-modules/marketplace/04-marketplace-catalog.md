# [modules.marketplace.catalog.title]

[modules.marketplace.catalog.intro]

## [modules.marketplace.catalog.controllerTitle]

[modules.marketplace.catalog.controllerIntro]

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | [modules.marketplace.catalog.apiList] | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | [modules.marketplace.catalog.apiDetails] | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | [modules.marketplace.catalog.apiCategories] | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | [modules.marketplace.catalog.apiInstall] | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | [modules.marketplace.catalog.apiUninstall] | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | [modules.marketplace.catalog.apiReviewCreate] | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | [modules.marketplace.catalog.apiReviewReply] | AdminOnly | `marketplace.reviews.reply` |

## [modules.marketplace.catalog.installationTitle]

[modules.marketplace.catalog.installationIntro]

### Step 1: [modules.marketplace.catalog.step1Title]

[modules.marketplace.catalog.step1Content]

### Step 2: [modules.marketplace.catalog.step2Title]

[modules.marketplace.catalog.step2Content]

### Step 3: [modules.marketplace.catalog.step3Title]

[modules.marketplace.catalog.step3Content]

---

## See Also

- [[modules.marketplace.overview.title]](../../technical-docs/09-modules/marketplace)
- [[modules.marketplace.submissions.title]](../../technical-docs/09-modules/marketplace)
- [[modules.marketplace.financials.title]](../../technical-docs/09-modules/marketplace)

