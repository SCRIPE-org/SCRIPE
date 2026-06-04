# [modules.marketplace.submissions.title]

[modules.marketplace.submissions.intro]

## [modules.marketplace.submissions.controllerTitle]

[modules.marketplace.submissions.controllerIntro]

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | [modules.marketplace.submissions.apiCreateProfile] | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | [modules.marketplace.submissions.apiCreateSubmission] | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | [modules.marketplace.submissions.apiListSubmissions] | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | [modules.marketplace.submissions.apiApprove] | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | [modules.marketplace.submissions.apiReject] | AdminOnly | `marketplace.listings.approve` |

## [modules.marketplace.submissions.workflowTitle]

[modules.marketplace.submissions.workflowIntro]

### Step 1: [modules.marketplace.submissions.step1Title]

[modules.marketplace.submissions.step1Content]

### Step 2: [modules.marketplace.submissions.step2Title]

[modules.marketplace.submissions.step2Content]

### Step 3: [modules.marketplace.submissions.step3Title]

[modules.marketplace.submissions.step3Content]

### Step 4: [modules.marketplace.submissions.step4Title]

[modules.marketplace.submissions.step4Content]

---

## See Also

- [[modules.marketplace.overview.title]](../../technical-docs/09-modules/marketplace)
- [[modules.marketplace.catalog.title]](../../technical-docs/09-modules/marketplace)
- [[modules.marketplace.financials.title]](../../technical-docs/09-modules/marketplace)

