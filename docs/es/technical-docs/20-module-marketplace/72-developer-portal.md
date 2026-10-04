# Portal de Desarrolladores

DeveloperProfile, AppSubmission y DeveloperPayout para registro de desarrolladores y liquidaciones.

The developer portal covers everything from registering a developer account to publishing apps and receiving revenue-sharing payouts. Three entities work together: DeveloperProfile (identity and payment details), AppSubmission (version review pipeline), and DeveloperPayout (settlement records).

## Portal de Desarrolladores — DeveloperProfile Entity

Represents a developer (tenant) registered to publish apps on the marketplace. Each tenant can have at most one developer profile. Admin verification is required before the developer can publish paid apps.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant that owns this developer profile |
| DeveloperName | string | Public display name of the developer / organization |
| Website | string | Developer's website URL for branding and verification |
| SupportEmail | string | Email address for support inquiries from app users |
| Bio | string | Developer biography / description shown on the developer page |
| IsVerified | bool | Whether the developer has been verified by platform admins |
| StripeConnectAccountId | string | Stripe Connect account ID for receiving marketplace payouts |

> [!NOTE]
> StripeConnectAccountId links the developer's marketplace earnings to their Stripe Connect account. Payouts are transferred via Stripe's Connect Transfers API. IsVerified must be true before paid listings are accepted.

## Portal de Desarrolladores — AppSubmission Entity

Represents a version submission of an app listing for marketplace review. Each submission goes through a lifecycle: Submitted → InAutomatedScan → InManualReview → Approved/Rejected. Only approved submissions result in the listing being published.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| AppListingId | Guid | FK to the app listing this submission belongs to |
| PluginVersionId | Guid | FK to the specific plugin version being submitted for review |
| Status | SubmissionStatus | Current status in the review pipeline (Submitted, InAutomatedScan, InManualReview, Approved, Rejected) |
| SubmittedAt | DateTime | UTC timestamp when the developer submitted this version for review |
| ReviewedAt | DateTime? | UTC timestamp when an admin completed the review (null if still pending) |

## Portal de Desarrolladores — DeveloperPayout Entity

Records a revenue-sharing payout to a developer for a specific period. Payouts are calculated from purchase commissions and transferred to the developer's Stripe Connect account.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| DeveloperProfileId | Guid | FK to the developer receiving this payout |
| Amount | decimal | Total payout amount after platform commission deduction |
| Currency | string | ISO 4217 currency code (e.g. "USD") |
| PeriodStart | DateTime | Start date of the payout period (inclusive) |
| PeriodEnd | DateTime | End date of the payout period (inclusive) |
| Status | PayoutStatus | Current payout status (Pending, Processing, Paid, Failed) |
| StripeTransferId | string | Stripe Transfer ID for reconciliation (empty until transfer is initiated) |

## Portal de Desarrolladores — Developer Onboarding Flow

The end-to-end onboarding flow from profile creation to receiving first payout.

```mermaid
graph TD
    register["Register Developer Profile"]
    verify{{"Admin Verification"}}
    stripe(["Connect Stripe Account"])
    publish(["Publish App Listing"])
    submit{{"Submit for Review"}}
    approved(["Listing Approved"])
    payout(["Receive Payout"])
    register -->|"profile created"| verify
    verify -->|"verified"| stripe
    stripe -->|"account connected"| publish
    publish -->|"version ready"| submit
    submit -->|"review passes"| approved
    approved -->|"sales accumulated"| payout
```

---

## See Also

- [Visión General del Marketplace](../../technical-docs/20-module-marketplace)
- [Listados de Aplicaciones y Capturas](../../technical-docs/20-module-marketplace)
- [Compras y Análisis de Aplicaciones](../../technical-docs/20-module-marketplace)

