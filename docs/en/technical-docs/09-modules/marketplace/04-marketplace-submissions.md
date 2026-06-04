# App Submissions

Developer profile setup, listing creation, and review workflow.

Third-party developers can onboard, register profiles, and submit application listings for sandbox verification.

## Submission Endpoints

Developer onboarding and submissions are managed by DeveloperProfileController and AppSubmissionController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | Create or update developer account details | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | Create a new app submission record and upload assets | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | Get active submissions history for the logged developer | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | Admin endpoint to approve submission and publish to catalog | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | Admin endpoint to reject submission with feedback comments | AdminOnly | `marketplace.listings.approve` |

## Submission Lifecycle

All listing submissions progress through a gated review pipeline.

### Step 1: Profile Onboarding

Developer registers a profile, sets up payout terms, and configures sandbox environments.

### Step 2: Listing Scaffolding

Developer defines application name, description, tags, pricing, screenshots, and security details.

### Step 3: Sandbox Verification

SCRIPE administrators test the integration inside a secure tenant sandbox to verify security compliance.

### Step 4: Public Catalog Publish

Upon approval, the system generates the listing, sets up pricing references, and publishes to the global catalog.

---

## See Also

- [Marketplace Overview](../../technical-docs/09-modules/marketplace)
- [App Catalog](../../technical-docs/09-modules/marketplace)
- [Marketplace Financials](../../technical-docs/09-modules/marketplace)

