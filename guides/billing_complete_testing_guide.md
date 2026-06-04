# 🧪 SCRIPE Billing Ecosystem — Complete Testing & Verification Guide

> **Covers:** Phases 0–6 + All 63 Audit Remediations + Dunning Email System + Webhook Handlers
>
> **Purpose:** Step-by-step verification of every billing feature, edge case, and security fix implemented across the SCRIPE revenue engine. This is the definitive testing runbook.

---

## Architecture Overview

```mermaid
flowchart TB
    subgraph "Stripe Cloud"
        S1[Stripe Checkout]
        S2[Stripe Billing]
        S3[Stripe Customer Portal]
        S4[Webhooks Engine]
    end

    subgraph "SCRIPE Backend"
        WH[StripeWebhooksController]
        CMD[ProcessStripeWebhookCommandHandler]
        
        subgraph "7 Webhook Handlers"
            H1[checkout.session.completed]
            H2[invoice.paid]
            H3[invoice.payment_failed]
            H4[subscription.deleted]
            H5[subscription.updated]
            H6[charge.refunded]
            H7[payment_intent.succeeded]
        end

        subgraph "Background Jobs"
            BJ1[SubscriptionReconciliationJob<br/>Daily 2AM UTC]
            BJ2[DunningNotificationJob<br/>Daily 4AM UTC]
            BJ3[TrialNotificationJob<br/>Daily 3AM UTC]
        end

        subgraph "Dunning Emails"
            E1["Stage 1: PaymentFailed<br/>(immediate)"]
            E2["Stage 2: GraceWarning<br/>(mid-grace)"]
            E3["Stage 3: FinalWarning<br/>(≤2 days)"]
            E4["Stage 4: Expired/Downgraded<br/>(grace ended)"]
        end
    end

    subgraph "SCRIPE Frontend"
        BD[Billing Dashboard]
        GPB[GracePeriodBanner]
        TMB[StripeTestModeBanner]
    end

    S4 -->|HMAC-verified| WH
    WH --> CMD
    CMD --> H1 & H2 & H3 & H4 & H5 & H6 & H7
    H3 --> E1
    BJ2 --> E2 & E3
    BJ1 --> E4
    BD -->|API| CMD
```

---

## Complete Subscription Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PendingPayment : Assign Paid Edition
    [*] --> Active : Assign Free Edition / Skip Payment
    
    PendingPayment --> Active : checkout.session.completed
    PendingPayment --> PendingPayment : Awaiting payment
    
    Active --> PastDue : invoice.payment_failed
    Active --> Canceled : subscription.deleted
    
    PastDue --> Active : invoice.paid (recovery)
    PastDue --> Expired : Grace period expires (no fallback)
    PastDue --> Active : Auto-downgrade to fallback edition
    PastDue --> Suspended : subscription.updated (unpaid)
    
    Suspended --> Active : Payment resolved
    Suspended --> Canceled : Admin action
    
    Expired --> [*]
    Canceled --> [*]
```

---

## Table of Contents

1. [Environment Setup](#environment-setup)
2. [Phase 0: Clean Compile](#phase-0-clean-compile)
3. [Phase 1: Payment Gateway](#phase-1-payment-gateway)
4. [Phase 2: Webhooks (7 Events)](#phase-2-webhooks)
5. [Phase 3: Checkout + Portal](#phase-3-checkout)
6. [Phase 4: Billing Dashboard](#phase-4-dashboard)
7. [Phase 5: Dunning Notifications](#phase-5-dunning)
8. [Phase 6: Proration + Promotions](#phase-6-proration)
9. [Audit Remediation Verification](#audit-fixes)
10. [Post-Test Checklist](#checklist)

---

## Environment Setup

### Prerequisites

```bash
# 1. Start the full platform
scripe dev all

# 2. Start Stripe CLI listener (REQUIRED for webhook testing)
stripe listen --forward-to http://localhost:5035/api/stripe-webhooks

# 3. Copy the webhook signing secret printed by `stripe listen` and ensure it matches:
#    appsettings.Development.json → Stripe.WebhookSecret
```

### Test Card Numbers

| Card Number | Result | Use Case |
|---|---|---|
| `4242 4242 4242 4242` | ✅ Success | Normal checkout |
| `4000 0000 0000 0341` | ❌ Declined | Payment failure / dunning |
| `4000 0000 0000 9995` | ❌ Insufficient funds | Failed renewal |
| `4000 0025 0000 3155` | ⚠️ Requires 3D Secure | SCA testing |
| Exp: `12/34`, CVC: `123` | — | Always use these |

### Stripe CLI Event Triggers

| Trigger Command | What It Does |
|---|---|
| `stripe trigger checkout.session.completed` | Simulates successful checkout |
| `stripe trigger invoice.paid` | Simulates successful renewal payment |
| `stripe trigger invoice.payment_failed` | Simulates failed payment |
| `stripe trigger customer.subscription.deleted` | Simulates subscription cancellation |
| `stripe trigger customer.subscription.updated` | Simulates subscription status change |
| `stripe trigger charge.refunded` | Simulates a refund |
| `stripe trigger payment_intent.succeeded` | Simulates a payment intent success |

### Database Quick Checks

```sql
-- Check DunningNotifications table exists
SELECT TOP 5 * FROM DunningNotifications;

-- Check recent transactions
SELECT TOP 10 * FROM PaymentTransactions ORDER BY CreatedAt DESC;

-- Check subscriptions by status
SELECT Status, COUNT(*) FROM TenantSubscriptions GROUP BY Status;
```

---

## Phase 0: Clean Compile

> **Goal:** Prove everything compiles and starts without errors.

### Test 0.1: Backend Build

```bash
scripe build backend
```

**✅ Expected:** `0 Error(s)` — warnings are acceptable, errors are not.

### Test 0.2: Frontend Build

```bash
scripe build frontend
```

**✅ Expected:** `0 errors`, all routes compile. 51+ routes listed.

### Test 0.3: Platform Startup

```bash
scripe dev all
```

**✅ Expected:** Backend starts on port 5035, frontend on port 3000. No crashes.

### Test 0.4: Health Checks

```bash
curl http://localhost:5035/health
curl http://localhost:5035/health/ready
```

**✅ Expected:** Both return `200 OK`.

---

## Phase 1: Payment Gateway

> **Goal:** Verify Stripe gateway is properly configured and DI resolves.

### Test 1.1: Stripe Configuration

**Action:** Open `appsettings.Development.json` and verify:

```json
{
  "Stripe": {
    "Enabled": true,
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_..."
  }
}
```

**✅ Expected:** All three keys present. Secret/Publishable keys start with `sk_test_` and `pk_test_`.

### Test 1.2: DI Resolution

**Action:** Start the backend. It should not throw at startup.

**✅ Expected:** No `Unable to resolve service for type 'IPaymentGateway'` errors in console.

### Test 1.3: Currency Helper (Zero-Decimal Fix C-03)

This was a critical fix — Stripe uses cents for most currencies but full units for zero-decimal currencies like JPY.

**Verification:** The `CurrencyHelper.ToSmallestUnit()` method should:
- `USD $49.00` → `4900` (cents)
- `JPY ¥4900` → `4900` (already smallest unit)
- `BHD 49.000` → `49000` (3-decimal currency)

> [!IMPORTANT]
> This is tested implicitly during checkout (Test 3.1). Create a checkout with JPY to verify zero-decimal handling.

---

## Phase 2: Webhooks (7 Events)

> **Goal:** All 7 Stripe events handled correctly with idempotency.

### Webhook Handler Architecture

```mermaid
flowchart LR
    Stripe["Stripe Webhooks"] -->|HMAC-SHA256| Controller["StripeWebhooksController"]
    Controller -->|Verify + Parse| Handler["ProcessStripeWebhookCommandHandler"]

    Handler --> R1{Event Type?}
    
    R1 -->|checkout.session.completed| A1["Activate Sub<br/>Create Invoice<br/>Grant Permissions"]
    R1 -->|invoice.paid| A2["Record Renewal<br/>PastDue → Active<br/>Clear Grace"]
    R1 -->|invoice.payment_failed| A3["Record Failure<br/>Active → PastDue<br/>Set Grace Period<br/>Send Stage 1 Email"]
    R1 -->|subscription.deleted| A4["Cancel Sub<br/>Revoke Permissions<br/>Set EndDate"]
    R1 -->|subscription.updated| A5["Map Status<br/>Sync State"]
    R1 -->|charge.refunded| A6["Record Refund<br/>Negative Amount<br/>Audit Trail"]
    R1 -->|payment_intent.succeeded| A7["Record Payment<br/>Audit Trail"]
```

### Test 2.1: Webhook Endpoint Reachability

```bash
# Should return 405 (Method Not Allowed) because GET isn't supported
curl -X GET http://localhost:5035/api/stripe-webhooks
```

**✅ Expected:** 405 or 400 (proves the endpoint exists and routes correctly).

### Test 2.2: HMAC Signature Verification

```bash
# Send a request WITHOUT valid Stripe signature
curl -X POST http://localhost:5035/api/stripe-webhooks \
  -H "Content-Type: application/json" \
  -d '{"type": "test"}'
```

**✅ Expected:** 400 Bad Request — HMAC verification fails, event is rejected.

### Test 2.3: `checkout.session.completed` Event

```bash
stripe trigger checkout.session.completed
```

**✅ Verify in Stripe CLI terminal:** `[200]` response.

**✅ Verify in DB:**
- New PaymentTransaction with Status = `Succeeded`
- New Invoice with Status = `Paid`
- Subscription status → `Active`

### Test 2.4: `invoice.paid` Event (Renewal)

```bash
stripe trigger invoice.paid
```

**✅ Expected:**
- Invoice created or updated with Status = `Paid`
- If subscription was `PastDue` → transitions to `Active`
- Permission cache invalidated

### Test 2.5: `invoice.payment_failed` Event

```bash
stripe trigger invoice.payment_failed
```

**✅ Expected:**
- PaymentTransaction with Status = `Failed`
- Invoice with Status = `Pending`
- If subscription was `Active` → transitions to `PastDue`
- Grace period set based on edition's `GracePeriodDays`
- **Dunning Stage 1 email sent** (check logs for `Sent PaymentFailed dunning email`)

### Test 2.6: `customer.subscription.deleted` Event

```bash
stripe trigger customer.subscription.deleted
```

**✅ Expected:**
- Subscription → `Canceled`
- `IsActive` = false
- `EndDate` set to current UTC time
- SubscriptionChangedEvent published → permissions REVOKED
- Feature cache invalidated

### Test 2.7: `customer.subscription.updated` Event

```bash
stripe trigger customer.subscription.updated
```

**✅ Expected:** `[200]` response. Status mapping applied:
- Stripe `past_due` → `PastDue`
- Stripe `unpaid` → `Suspended`
- Stripe `active` → `Active` (recovery)
- Stripe `cancel_at_period_end` → logged but stays `Active`

### Test 2.8: `charge.refunded` Event (NEW)

```bash
stripe trigger charge.refunded
```

**✅ Expected:**
- PaymentTransaction created with Status = `Refunded`
- Amount is **negative** (indicates money returned)
- Currency parsed as enum (not string)
- `InvoiceId` = `Guid.Empty` (refunds don't map to specific invoices)
- Idempotency: triggering again → skipped (check logs)

### Test 2.9: `payment_intent.succeeded` Event (NEW)

```bash
stripe trigger payment_intent.succeeded
```

**✅ Expected:**
- PaymentTransaction created with Status = `Succeeded`
- Amount parsed from Stripe JSON `amount_received` field
- Currency parsed as enum
- Idempotency: triggering again → skipped

### Test 2.10: Idempotency Guard (All Events)

```bash
# Send the same event twice
stripe trigger invoice.paid
stripe trigger invoice.paid
```

**✅ Expected:** Second trigger logged as `Duplicate ... event skipped`. No duplicate records created.

---

## Phase 3: Checkout + Portal

> **Goal:** All 3 subscription modes work end-to-end.

### Test 3.1: Self-Service Checkout (Happy Path)

```mermaid
flowchart TD
    A["Admin Assigns Paid Edition"] -->|"Amount > 0"| B["Status: PendingPayment"]
    B --> C["Click Checkout"]
    C --> D["Redirect to Stripe"]
    D --> E{"Pay with 4242..."}
    E --> F["Webhook: checkout.session.completed"]
    F --> G(("Status: Active"))
    G --> H["Permissions GRANTED"]
    G --> I["Invoice Created - Paid"]
```

1. **Setup:** Create an Edition "Pro Monthly" with price $99/month. Self-Service = ON.
2. **Action:** Assign to a Tenant → status = `PendingPayment`.
3. **Verify:** Tenant does NOT have Pro permissions yet.
4. **Action:** Click **Checkout** → redirected to Stripe.
5. **Pay:** Use card `4242 4242 4242 4242`.
6. **Verify:**
   - Stripe CLI shows `checkout.session.completed` → `[200]`
   - Subscription → `Active`
   - Invoice created (Paid)
   - PaymentTransaction (Succeeded)
   - Permissions GRANTED

### Test 3.2: Contact Sales (Payment Link)

1. **Action:** API: `POST /api/v1/billing/tenants/{id}/payment-link`
2. **Verify:** Returns a `paymentLinkUrl` starting with `https://checkout.stripe.com/`
3. **Action:** Open the URL, pay with test card.
4. **Verify:** Same result as Test 3.1.

### Test 3.3: Admin Override (Skip Payment)

```mermaid
flowchart TD
    A["Assign Paid Edition"] --> B{"skipPayment?"}
    B -->|true| C["Bypass Stripe Entirely"]
    C --> D(("Status: Active"))
    D --> E["Permissions GRANTED"]
    D --> F["No StripeCustomerId"]
    D --> G["No Invoice Generated"]
    B -->|false| H["Status: PendingPayment"]
    H --> I["Requires Checkout"]
```

1. **Action:** Assign paid edition with `skipPayment: true`.
2. **Verify:**
   - Subscription = `Active` immediately
   - NO Stripe interaction
   - NO `StripeCustomerId` or `StripeSubscriptionId` set
   - Permissions GRANTED

### Test 3.4: Stripe Customer Portal

1. **Setup:** Have an Active subscription (from Test 3.1).
2. **Action:** API: `POST /api/v1/billing/tenants/{id}/portal-session`
3. **Verify:** Returns a Stripe portal URL.
4. **Action:** Open the URL.
5. **Verify:** Stripe-hosted page showing subscription details, card management, cancellation option.

### Test 3.5: Cancel via Stripe Portal

```mermaid
flowchart TD
    A["Open Billing Portal"] --> B["Stripe Portal"]
    B --> C["Click Cancel Subscription"]
    C --> D["Webhook: subscription.deleted"]
    D --> E(("Status: Canceled"))
    E --> F["SubscriptionChangedEvent - REVOKE"]
    F --> G["Permissions REVOKED"]
    E --> H["Dashboard: MRR Drops"]
    E --> I["Dashboard: Churn Rate rises"]
```

1. **Action:** In Stripe Portal → Cancel Plan → Immediately.
2. **Verify:**
   - Webhook: `customer.subscription.deleted` → `[200]`
   - Subscription → `Canceled`
   - Permissions REVOKED

### Test 3.6: Free Edition (No Payment)

1. **Action:** Assign a Free edition (price = $0 or no price).
2. **Verify:**
   - Subscription = `Active` immediately
   - No Stripe interaction
   - No invoice generated
   - Permissions GRANTED

### Test 3.7: QR Code + Email Payment Link

```mermaid
flowchart TD
    A["Assign Paid Edition"] --> B["Status: PendingPayment"]
    B --> C["Create Checkout Session"]
    C --> D{"Options?"}
    D -->|"generateQrCode = true"| E["QRCoder generates PNG"]
    D -->|"sendToEmail = addr"| F["SmtpEmailSender dispatches"]
    E --> G["Response: qrCodeBase64"]
    F --> H["Response: emailSent = true"]
    G --> I["Admin shares QR code"]
    H --> J["Tenant pays via email link"]
    I --> K["Webhook: checkout.session.completed"]
    J --> K
    K --> L(("Subscription Active"))
```

1. **Action:** `POST /api/v1/billing/tenants/{id}/checkout` with:
   ```json
   { "generateQrCode": true, "sendToEmail": "admin@tenant.com" }
   ```
2. **Verify:**
   - Response includes `qrCodeBase64` (data:image/png;base64,...)
   - Response includes `emailSent: true`
   - QR code, when scanned, opens Stripe Checkout

### Test 3.8: ChangeEdition Privilege Escalation Guard (C-02)

> [!CAUTION]
> This was a CRITICAL security fix. A tenant with `PendingPayment` could bypass payment by calling ChangeEdition.

1. **Setup:** Assign a paid edition → status = `PendingPayment`.
2. **Action:** Try to call `ChangeEdition` to a different paid edition.
3. **Verify:** Returns error — cannot change edition while in `PendingPayment` status.

---

## Phase 4: Billing Dashboard

> **Goal:** Dashboard shows accurate KPIs and responds to billing events.

### KPI Architecture

```mermaid
flowchart LR
    subgraph "8 KPI Stat Cards"
        MRR["💰 MRR"]
        ARR["📈 ARR"]
        REV["💵 Total Revenue"]
        CHN["📉 Churn Rate"]
        ACT["✅ Active"]
        TRI["🧪 Trial"]
        CAN["❌ Cancelled"]
        HLT["❤️ Health"]
    end

    subgraph "Charts"
        RT["Revenue Trend<br/>(line chart)"]
        EB["Edition Breakdown<br/>(pie chart)"]
    end

    subgraph "Data Sources"
        DB["BillingDashboardQuery"]
        TX["PaymentTransactions"]
        SUB["TenantSubscriptions"]
    end

    DB --> MRR & ARR & REV & CHN & ACT & TRI & CAN & HLT
    DB --> RT & EB
    TX --> DB
    SUB --> DB
```

### Test 4.1: Dashboard Loads

1. **Action:** Navigate to `/entitlements/billing-dashboard`.
2. **Verify:**
   - Page loads without errors
   - 8 KPI stat cards visible: MRR, ARR, Total Revenue, Churn Rate, Active, Trial, Cancelled, Health
   - Revenue Trend chart renders
   - Edition Breakdown chart renders

### Test 4.2: MRR Accuracy

1. **Setup:** Have 2 Active subscriptions at $99/month each.
2. **Verify:** MRR = $198.00.
3. **Action:** Cancel one subscription.
4. **Verify:** MRR drops to $99.00.

### Test 4.3: Churn Rate

1. **Setup:** 5 Active + 1 recently Cancelled subscription.
2. **Verify:** Churn = (1 / 6) × 100 = ~16.7%.

### Test 4.4: Invoice List

1. **Action:** Navigate to Invoices page.
2. **Verify:** Invoices from Tests 3.1/3.2 appear with correct amounts, dates, statuses.

### Test 4.5: Invoice PDF Download

1. **Action:** Click **Download PDF** on a Paid invoice.
2. **Verify:**
   - PDF serves correctly
   - Tenant name, amount, currency, billing cycle visible
   - PaidAt date shown

### Test 4.6: XSS Safety in PDF

1. **Setup:** Create tenant named `<script>alert('xss')</script>`.
2. **Action:** Generate and download an invoice PDF for this tenant.
3. **Verify:** Name appears as escaped text, NOT executable script.

### Test 4.7: Stripe Test Mode Banner

1. **Verify:** When `Stripe.SecretKey` starts with `sk_test_`, the **StripeTestModeBanner** is visible.
2. **Action:** Click dismiss.
3. **Verify:** Banner disappears. (Won't show in production with `sk_live_` keys.)

### Test 4.8: Grace Period Banner

```mermaid
flowchart LR
    subgraph "GracePeriodBanner Severity"
        Y["🟡 Yellow<br/>5+ days remaining"]
        O["🟠 Orange<br/>3-4 days remaining"]
        R["🔴 Red<br/>1-2 days remaining"]
    end
    
    Y --> O --> R
```

1. **Setup:** Trigger `invoice.payment_failed` for an Active subscription.
2. **Action:** View the dashboard as that tenant.
3. **Verify:** **GracePeriodBanner** appears with:
   - Color-coded severity (yellow warning → orange urgent → red critical)
   - Days remaining countdown
   - "Update Payment Method" CTA

---

## Phase 5: Dunning Notifications

> **Goal:** Complete 4-stage dunning email lifecycle with de-duplication and fault isolation.

### What is Dunning?

**Dunning** is the automated process of communicating with customers whose payments have failed. SCRIPE implements a 4-stage dunning system that mirrors industry leaders like Shopify, Atlassian, and HubSpot.

### Complete Dunning Lifecycle

```mermaid
flowchart TD
    A["🔴 invoice.payment_failed webhook"] --> B["📧 Stage 1: PaymentFailed Email"]
    B --> C["Subscription → PastDue"]
    C --> D["Grace Period Starts<br/>(edition-configurable days)"]
    
    D --> E{"⏰ Daily DunningNotificationJob<br/>4:00 AM UTC"}
    
    E -->|"Past 50% of grace"| F["📧 Stage 2: GraceWarning Email"]
    F --> G["⚠️ Orange gradient • Days remaining warning"]
    
    E -->|"≤ 2 days remaining"| H["📧 Stage 3: GraceFinalWarning Email"]
    H --> I["🚨 Red gradient • Urgent final notice"]
    
    I --> J{"⏰ SubscriptionReconciliationJob<br/>2:00 AM UTC"}
    
    J -->|"Grace expired +<br/>Fallback edition exists"| K["📧 Stage 4a: Downgraded Email"]
    K --> L["📦 Purple gradient • New plan info"]
    
    J -->|"Grace expired +<br/>No fallback"| M["📧 Stage 4b: Suspended Email"]
    M --> N["⛔ Red gradient • Account suspended"]

    style A fill:#ef4444,color:#fff
    style B fill:#f59e0b,color:#fff
    style F fill:#f97316,color:#fff
    style H fill:#ef4444,color:#fff
    style K fill:#8b5cf6,color:#fff
    style M fill:#dc2626,color:#fff
```

### Dunning Components

| Component | File | Schedule | Responsibility |
|---|---|---|---|
| **Webhook Handler** | [ProcessStripeWebhookCommandHandler.cs](file:///e:/Projects/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/ProcessStripeWebhookCommandHandler.cs) | On `invoice.payment_failed` | Stage 1 email (immediate) |
| **DunningNotificationJob** | [DunningNotificationJob.cs](file:///e:/Projects/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/BackgroundJobs/DunningNotificationJob.cs) | Daily 4:00 AM UTC | Stage 2 & 3 emails |
| **ReconciliationJob** | [SubscriptionReconciliationJob.cs](file:///e:/Projects/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/BackgroundJobs/SubscriptionReconciliationJob.cs) | Daily 2:00 AM UTC | Stage 4 email (grace expiry) |
| **DunningNotification** | [DunningNotification.cs](file:///e:/Projects/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Entities/DunningNotification.cs) | — | De-duplication entity |
| **IDunningNotificationRepository** | [IDunningNotificationRepository.cs](file:///e:/Projects/SCRIPE/SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Domain/Interfaces/IDunningNotificationRepository.cs) | — | Existence check + add |

### Test 5.1: Stage 1 — Payment Failed Email (Immediate)

**Trigger:** `invoice.payment_failed` webhook for an Active subscription.

```bash
stripe trigger invoice.payment_failed
```

**✅ Verify:**
1. Check application logs for: `Sent PaymentFailed dunning email to {email}`
2. Check database: `SELECT * FROM DunningNotifications WHERE Stage = 'PaymentFailed'`
3. **Email content** (check mail server/Mailtrap):
   - Subject: `⚠️ Payment Failed — Your {EditionName} subscription needs attention`
   - Body contains: admin name, tenant name, edition name, days remaining, billing URL
   - CTA button: "Update Payment Method →" linking to subdomain-aware billing dashboard

### Test 5.2: Stage 1 — De-Duplication

**Action:** Trigger `invoice.payment_failed` again for the SAME subscription.

**✅ Expected:** Log shows `PaymentFailed dunning email already sent for sub {subId}, skipping`. NO duplicate email sent.

### Test 5.3: Stage 2 — Grace Warning Email (Mid-Grace)

> [!NOTE]
> This email is sent by `DunningNotificationJob` which runs daily at 4:00 AM UTC. For testing, you need to either:
> - **Option A:** Wait until 4:00 AM UTC (not practical)
> - **Option B:** Temporarily modify the delay calculation in `DunningNotificationJob.ExecuteAsync` to run immediately
> - **Option C:** Manually invoke the `ProcessDunningNotificationsAsync` method via a debug endpoint

**Setup:** A subscription that has been PastDue for > 50% of its grace period (e.g., grace = 7 days, PastDue for 4+ days).

**To simulate:** Set the subscription's `GracePeriodEndsAt` to 3 days from now:

```sql
UPDATE TenantSubscriptions 
SET GracePeriodEndsAt = DATEADD(DAY, 3, GETUTCDATE()),
    Status = 2  -- PastDue
WHERE Id = 'your-subscription-id';
```

**✅ Verify after job runs:**
1. Log: `Sent GraceWarning dunning email to {email}`
2. DB: `SELECT * FROM DunningNotifications WHERE Stage = 'GraceWarning'`
3. **Email content:**
   - Subject: `⚠️ Action Required — Your {EditionName} subscription payment is overdue`
   - Orange gradient header
   - Warning box: "If the payment is not resolved within X day(s)..."
   - CTA: "Update Payment Method →"

### Test 5.4: Stage 3 — Final Warning Email (2 Days Left)

**Setup:** Set `GracePeriodEndsAt` to 1.5 days from now:

```sql
UPDATE TenantSubscriptions 
SET GracePeriodEndsAt = DATEADD(HOUR, 36, GETUTCDATE()),
    Status = 2  -- PastDue
WHERE Id = 'your-subscription-id';
```

**✅ Verify after job runs:**
1. Log: `Sent GraceFinalWarning dunning email to {email}`
2. DB: `SELECT * FROM DunningNotifications WHERE Stage = 'GraceFinalWarning'`
3. **Email content:**
   - Subject: `🚨 URGENT — Your {EditionName} subscription will be suspended in X day(s)`
   - Red gradient header
   - Urgent box: "Your account will be suspended..."
   - "What happens if payment fails" list
   - CTA: "Update Payment Now →"

### Test 5.5: Stage 4a — Account Downgraded (Fallback Exists)

**Setup:** Edition has a `FallbackEditionId` pointing to a Free edition. Set `GracePeriodEndsAt` to the past:

```sql
UPDATE TenantSubscriptions 
SET GracePeriodEndsAt = DATEADD(DAY, -1, GETUTCDATE()),
    Status = 2  -- PastDue
WHERE Id = 'your-subscription-id';
```

**✅ Verify after SubscriptionReconciliationJob runs (2:00 AM UTC):**
1. Subscription re-assigned to the fallback (Free) edition
2. Old subscription marked as `Expired` or `Canceled`
3. DB: `SELECT * FROM DunningNotifications WHERE Stage = 'Expired'`
4. **Email content:**
   - Subject: `📦 Account Downgraded — Your {TenantName} account has changed`
   - Purple gradient header
   - "Your account has been moved to the {FallbackEditionName} plan"
   - CTA: "Review Your Account →"

### Test 5.6: Stage 4b — Account Suspended (No Fallback)

**Setup:** Same as 5.5, but the edition has NO `FallbackEditionId` (null).

**✅ Verify:**
1. Subscription → `Expired`, `IsActive` = false
2. Feature overrides soft-deleted
3. **Email content:**
   - Subject: `⛔ Account Suspended — Your {TenantName} subscription has expired`
   - Red gradient header
   - "Your subscription has been suspended due to non-payment"
   - CTA: "Reactivate Your Account →"

### Test 5.7: PastDue → Active Recovery

```mermaid
flowchart LR
    A["🔴 PastDue"] -->|"invoice.paid webhook"| B["✅ Active"]
    B --> C["Grace period cleared"]
    B --> D["Permissions re-granted"]
    B --> E["FeatureCache invalidated"]
```

**Action:** While subscription is PastDue, trigger a successful payment:

```bash
stripe trigger invoice.paid
```

**✅ Verify:**
- Subscription → `Active`
- Grace period cleared
- Permissions re-granted
- Feature cache invalidated

### Test 5.8: Fault Isolation (Per-Subscription)

**Setup:** Multiple PastDue subscriptions. One has invalid/missing tenant data.

**✅ Verify:**
- The invalid subscription logs a warning but does NOT crash the entire job
- Other subscriptions still receive their dunning emails
- Log: `Failed to process dunning notifications for subscription {SubId}`

### Test 5.9: DunningNotification Table Audit

```sql
-- Verify all stages are tracked
SELECT SubscriptionId, Stage, SentAt, SentToEmail
FROM DunningNotifications 
ORDER BY SubscriptionId, SentAt;
```

**✅ Expected:** One record per stage per subscription. No duplicates.

---

## Phase 6: Proration + Promotions

> **Goal:** Edition upgrades/downgrades work with Stripe proration, promo codes apply at checkout.

### Test 6.1: Promo Code at Checkout

1. **Setup:** Create a promo code in Stripe Dashboard (e.g., `SCRIPE20` for 20% off).
2. **Action:** Call checkout with `promoCode: "SCRIPE20"`.
3. **Verify:** Stripe Checkout page shows the discount applied.

### Test 6.2: Edition Upgrade (Proration)

```mermaid
flowchart LR
    A["Standard $49/mo"] -->|"ChangeEdition"| B["Enterprise $199/mo"]
    B --> C["Stripe prorates charge"]
    C --> D["New permissions granted"]
    D --> E["subscription.updated webhook"]
```

1. **Setup:** Active subscription on "Standard" ($49/month).
2. **Action:** Upgrade to "Enterprise" ($199/month).
3. **Verify:**
   - `customer.subscription.updated` webhook received
   - Stripe prorates the charge automatically
   - Subscription reflects new edition
   - New permissions granted for Enterprise features

### Test 6.3: Edition Downgrade

```mermaid
flowchart LR
    A["Enterprise $199/mo"] -->|"ChangeEdition"| B["Standard $49/mo"]
    B --> C["Stripe prorates credit"]
    C --> D["Enterprise permissions revoked"]
    D --> E{"Resource overflow?"}
    E -->|Yes| F["OverflowDetectedEvent"]
    E -->|No| G["Clean transition"]
```

1. **Setup:** Active subscription on "Enterprise" ($199/month).
2. **Action:** Downgrade to "Standard" ($49/month).
3. **Verify:**
   - Stripe prorates credit for unused time
   - Enterprise-only permissions revoked
   - Standard permissions maintained
   - If resource overflow detected → `OverflowDetectedEvent` published

### Test 6.4: `customer.subscription.updated` Status Mapping

| Stripe Status | SCRIPE Status | `IsActive` |
|---|---|---|
| `active` | Active | true |
| `past_due` | PastDue | true (grace period) |
| `unpaid` | Suspended | false |
| `canceled` | Canceled | false |
| `cancel_at_period_end` | Active (logged) | true |

---

## Audit Remediation Verification

> **Goal:** Confirm all 63 audit findings from the comprehensive billing audit are resolved.

### Critical Fixes (C-01 through C-07)

| ID | Fix | How to Verify |
|---|---|---|
| **C-01** | Lifetime checkout crash | Create edition with Lifetime price → checkout → should use `mode: "payment"` not `"subscription"` |
| **C-02** | ChangeEdition privilege escalation | Assign paid edition (PendingPayment) → try ChangeEdition → should FAIL |
| **C-03** | Zero-decimal currency overcharge | Create checkout with JPY ¥4900 → Stripe should receive `4900` not `490000` |
| **C-04** | SSO/SAML payment bypass | Assign paid edition via SSO → should still require payment, not auto-activate |
| **C-05** | Premature permission grant | Assign paid edition → permissions NOT granted until `checkout.session.completed` webhook |
| **C-06** | Missing webhook events | Verify all 7 events handled (Tests 2.3–2.9) |
| **C-07** | Invoice sequence safety | Create invoice while soft-deleted invoices exist → sequence must use `IgnoreQueryFilters()` |

### High Fixes (H-01 through H-11)

| ID | Fix | How to Verify |
|---|---|---|
| **H-01** | AsNoTracking on write paths | `GetPastDueSubscriptionsAsync` is read-only → uses `AsNoTracking()` ✅ |
| **H-02** | Invoice race condition | Two concurrent checkouts → unique invoice numbers (DB unique index) |
| **H-05** | Webhook idempotency | Trigger same event twice → second is skipped (Test 2.10) |
| **H-07** | Permission cache invalidation | Cancel subscription → immediately check feature access → should be blocked |
| **H-10** | Cross-DB `HasFilter` | Migration files use provider-specific syntax (check SqlServer vs Oracle vs PostgreSql folders) |

### Dunning System Fixes

| Fix | How to Verify |
|---|---|
| Dunning emails actually sent | Tests 5.1–5.6 |
| De-duplication works | Test 5.2 |
| Per-subscription fault isolation | Test 5.8 |
| Subdomain-aware billing URLs | Check email CTA links — should use `ITenantUrlResolver` |
| Grace period uses edition config | DB: `Edition.GracePeriodDays` matches subscription's grace window |

---

## Database Verification Queries

### Subscription State Summary

```sql
SELECT 
    s.Status,
    COUNT(*) as Count,
    e.Name as EditionName
FROM TenantSubscriptions s
LEFT JOIN Editions e ON s.EditionId = e.Id
WHERE s.IsDeleted = 0
GROUP BY s.Status, e.Name
ORDER BY s.Status;
```

### Transaction Audit Trail

```sql
SELECT 
    t.GatewayTransactionId,
    t.Status,
    t.Amount,
    t.Currency,
    t.ProcessedAt,
    t.FailureReason
FROM PaymentTransactions t
ORDER BY t.CreatedAt DESC;
```

### Dunning Email Audit

```sql
SELECT 
    d.SubscriptionId,
    d.TenantId,
    d.Stage,
    d.SentAt,
    d.SentToEmail
FROM DunningNotifications d
ORDER BY d.SentAt DESC;
```

### Invoice Sequence Integrity

```sql
-- No duplicate invoice numbers should exist
SELECT InvoiceNumber, COUNT(*) 
FROM Invoices 
GROUP BY InvoiceNumber 
HAVING COUNT(*) > 1;
```

---

## Complete Webhook Event Summary

| Stripe Event | Handler | Status Transition | Side Effects |
|---|---|---|---|
| `checkout.session.completed` | ✅ Full handler | PendingPayment → **Active** | Grant permissions, create Invoice+Transaction, invalidate cache |
| `invoice.paid` | ✅ Full handler | PastDue → **Active** (recovery) | Create/update Invoice, restore permissions, clear grace |
| `invoice.payment_failed` | ✅ Full handler | Active → **PastDue** | Set grace period, create Failed transaction, **send Stage 1 dunning email** |
| `customer.subscription.deleted` | ✅ Full handler | Any → **Canceled** | Revoke permissions, set EndDate, invalidate cache |
| `customer.subscription.updated` | ✅ Full handler | Various status mapping | Feature cache invalidation on status change |
| `charge.refunded` | ✅ Full handler | No status change | Record **negative** refund transaction for audit |
| `payment_intent.succeeded` | ✅ Full handler | No status change | Record payment confirmation for audit |

---

## Complete Dunning Email Summary

| Stage | Trigger | When | Email Template | De-Duplication Key |
|---|---|---|---|---|
| **Stage 1: PaymentFailed** | `invoice.payment_failed` webhook | Immediate | Amber gradient, failure reason, grace countdown | `SubscriptionId + "PaymentFailed"` |
| **Stage 2: GraceWarning** | `DunningNotificationJob` | Mid-grace period (~Day 3-4 of 7) | Orange gradient, days remaining, "at risk" | `SubscriptionId + "GraceWarning"` |
| **Stage 3: GraceFinalWarning** | `DunningNotificationJob` | ≤2 days remaining | Red gradient, urgent final notice | `SubscriptionId + "GraceFinalWarning"` |
| **Stage 4a: Downgraded** | `SubscriptionReconciliationJob` | Grace expired + fallback exists | Purple gradient, new plan info | `SubscriptionId + "Expired"` |
| **Stage 4b: Suspended** | `SubscriptionReconciliationJob` | Grace expired + no fallback | Red gradient, account suspended | `SubscriptionId + "Expired"` |

### Email Technical Details

- **Sender:** Uses `IEmailSender` (configurable SMTP via `appsettings.json`)
- **Recipient:** Tenant's protected admin (`GetProtectedAdminAsync`)
- **CTA Links:** Generated via `ITenantUrlResolver.GetTenantUrlAsync()` → subdomain-aware
- **Templates:** Enterprise-grade inline HTML with gradient headers (no external stylesheets for email compatibility)
- **De-duplication:** Each sent email is recorded in `DunningNotifications` table. Before sending, `ExistsAsync()` prevents duplicates.
- **Fault tolerance:** Email send failures are caught and logged but never break webhook processing or background jobs.

---

## Background Jobs Schedule

```mermaid
gantt
    title Daily Background Job Schedule (UTC)
    dateFormat HH:mm
    axisFormat %H:%M

    section Billing Jobs
    SubscriptionReconciliationJob    :a1, 02:00, 30min
    TrialNotificationJob             :a2, 03:00, 30min
    DunningNotificationJob           :a3, 04:00, 30min
    SoftDeleteCleanupJob             :a4, 03:00, 30min
```

> [!TIP]
> Jobs are staggered by 1 hour to avoid database contention. The reconciliation job runs FIRST (2:00 AM) so that dunning emails (4:00 AM) correctly reflect any subscriptions that were expired or downgraded during reconciliation.

---

## Post-Test Checklist

### Phase 0: Clean Compile
- [ ] `scripe build backend` → 0 errors
- [ ] `scripe build frontend` → 0 errors
- [ ] Health checks return 200

### Phase 1: Payment Gateway
- [ ] Stripe config present in appsettings
- [ ] DI resolves IPaymentGateway at startup

### Phase 2: Webhooks
- [ ] `checkout.session.completed` → creates Invoice + Transaction, activates subscription
- [ ] `invoice.paid` → renewal recorded, PastDue recovery works
- [ ] `invoice.payment_failed` → Active→PastDue, grace period set, Stage 1 email sent
- [ ] `customer.subscription.deleted` → Canceled, permissions revoked
- [ ] `customer.subscription.updated` → status mapping correct
- [ ] `charge.refunded` → negative refund transaction recorded
- [ ] `payment_intent.succeeded` → payment confirmation recorded
- [ ] Idempotency guards prevent duplicates on all events

### Phase 3: Checkout
- [ ] Self-service checkout creates Stripe session and activates on payment
- [ ] Payment link generated for Contact Sales flow
- [ ] Skip Payment activates immediately without Stripe
- [ ] Stripe Portal accessible for active subscribers
- [ ] Cancel via Portal → subscription canceled + permissions revoked
- [ ] Free edition activates without payment
- [ ] QR code + email payment link work
- [ ] ChangeEdition blocked during PendingPayment (C-02)

### Phase 4: Dashboard
- [ ] 8 KPI cards display correct values
- [ ] MRR/ARR update on subscription changes
- [ ] Churn rate calculates correctly
- [ ] Invoice list shows all invoices
- [ ] PDF download works with proper formatting
- [ ] XSS-safe rendering in PDFs
- [ ] StripeTestModeBanner shows in test mode
- [ ] GracePeriodBanner shows for PastDue subscriptions

### Phase 5: Dunning
- [ ] Stage 1 (PaymentFailed) email sent immediately on payment failure
- [ ] Stage 2 (GraceWarning) email sent at mid-grace by daily job
- [ ] Stage 3 (GraceFinalWarning) email sent at ≤2 days remaining
- [ ] Stage 4a (Downgraded) email sent when fallback edition applied
- [ ] Stage 4b (Suspended) email sent when no fallback available
- [ ] De-duplication prevents duplicate emails per stage per subscription
- [ ] Per-subscription fault isolation (one failure doesn't crash the batch)
- [ ] PastDue→Active recovery via invoice.paid clears grace period
- [ ] All emails use subdomain-aware billing URLs
- [ ] DunningNotifications table tracks all sent emails

### Phase 6: Proration + Promotions
- [ ] Promo codes apply at Stripe Checkout
- [ ] Edition upgrade handles proration
- [ ] Edition downgrade with overflow detection
- [ ] subscription.updated status mapping correct

### Audit Remediations
- [ ] C-01: Lifetime checkout uses payment mode
- [ ] C-02: ChangeEdition blocked during PendingPayment
- [ ] C-03: Zero-decimal currencies handled correctly
- [ ] C-05: Permissions not granted until webhook confirms payment
- [ ] H-05: All webhooks are idempotent
- [ ] H-07: Permission cache invalidated on all subscription changes
