# 🚀 SCRIPE Subscription Engine — Complete E2E Test Runbook

This runbook covers every scenario built into the SCRIPE Revenue Engine (Phases 0-4). Follow these steps to validate the entire lifecycle of tenants, subscriptions, webhooks, and the billing dashboard.

---

## 🛠️ Step 0: Environment Setup

1. **Start the Platform:** Run `scripe dev all`
2. **Start Stripe Listener:** Open a terminal and run:
   ```bash
   stripe listen --forward-to http://localhost:5035/api/stripe-webhooks
   ```
3. **Verify AppSettings:** Ensure `Stripe:Enabled` is `true` and the `WebhookSecret` matches the one printed by the listener terminal.
4. **Test Card Numbers:**
   | Card | Result |
   |---|---|
   | `4242 4242 4242 4242` | Success |
   | `4000 0000 0000 0341` | Declined |
   | Exp: `12/34`, CVC: `123` | Always use these |

---

## 🧪 Scenario A: The Free Edition Flow

*Tests the bypass logic where free editions activate instantly without checkout.*

```mermaid
flowchart TD
    A[Admin Assigns Free Edition] -->|Amount == 0| B[Backend Skips Stripe]
    B --> C((Subscription Active))
    C --> D[No Invoices Generated]
    C --> E[Permissions GRANTED immediately]
```

1. **Setup:** In SCRIPE Admin, create an Edition named "Starter Free". Leave pricing empty or set it to `0`.
2. **Action:** Go to a Tenant and assign the "Starter Free" edition.
3. **Expected Result:**
   - The subscription is immediately marked as **Active**.
   - No payment link is generated.
   - The Billing Dashboard MRR does not increase.
   - Tenant permissions are **granted immediately** (SubscriptionChangedEvent fired).

---

## 🧪 Scenario B: Strict Payment Gating (The Happy Path)

*Tests the core monetization flow with Stripe Checkout.*

```mermaid
flowchart TD
    A[Admin Assigns Paid Edition] -->|Amount > 0| B[Status: PendingPayment]
    B --> C[Admin clicks Checkout]
    C --> D[Redirect to Stripe]
    D --> E{Payment Success?}
    E -- Yes --> F[Webhook: checkout.session.completed]
    F --> G((Subscription Active))
    G --> H[Permissions GRANTED]
    G --> I[MRR Increases]
    G --> J[Invoice Created — Paid]
```

1. **Setup:** Create an Edition named "Pro Monthly" with a price of `$99/month`. Ensure "Self Service Enabled" is toggled ON.
2. **Action 1:** Assign the "Pro Monthly" edition to a Tenant.
3. **Expected Result 1:** The subscription appears in SCRIPE as **PendingPayment**. (The tenant cannot use Pro features yet — permissions are NOT granted).
4. **Action 2:** Click **Checkout** / **Generate Payment Link**.
5. **Expected Result 2:** You are redirected to a Stripe Checkout page showing "$99.00".
6. **Action 3:** Pay using test card `4242 4242 4242 4242` (Exp: 12/34, CVC: 123).
7. **Expected Result 3 (Webhooks):**
   - Look at your Stripe CLI terminal. You should see `checkout.session.completed` hit the API with a `[200]` response.
   - Refresh the Subscription page in SCRIPE. The status is now **Active**.
   - A **PaymentTransaction (Succeeded)** is recorded.
   - An **Invoice (Paid)** is created.
   - Tenant **permissions are GRANTED** (SubscriptionChangedEvent → PermissionSyncHandler).
8. **Action 4:** Go to **Billing Dashboard**.
9. **Expected Result 4:**
   - **MRR** is `$99.00`.
   - **Active Subscriptions** count increased by `1`.
   - The **Revenue Trend** chart has spiked for the current month.

---

## 🧪 Scenario C: Admin Override (Skip Payment)

*Tests the B2B direct-sales flow where an admin activates an account before the client has paid.*

> [!IMPORTANT]
> Skip Payment is available in **two places**: the Create Tenant Stepper (Step 3) and the standalone Assign Edition action.

### Path 1: Via Create Tenant Stepper (Recommended)

```mermaid
flowchart TD
    A[Create Tenant Stepper] --> B[Step 1: Tenant Info]
    B --> C[Step 2: Admin Setup]
    C --> D[Step 3: Edition & Billing]
    D --> E[Toggle 'Skip Payment' ON]
    E --> F[Submit]
    F --> G[CreateTenant + AssignEdition]
    G --> H((Subscription Active))
    H --> I[Auto-navigate to Tenant Detail]
```

1. **Action:** Go to **Tenants → Create Tenant**.
2. **Step 1:** Enter tenant name, code, and optional parent.
3. **Step 2:** Enter admin email and username.
4. **Step 3:** Select "Pro Monthly" edition, then **check the "Skip Payment" toggle**.
5. **Submit.**
6. **Expected Result:**
   - Tenant is created successfully.
   - The subscription bypasses Stripe entirely and is immediately marked as **Active**.
   - The response includes a `subscriptionId` (not null).
   - You are auto-navigated to the new tenant detail page.
   - The Tenant can use the platform instantly.

### Path 2: Via Standalone Assign Edition

1. **Action:** Open an existing Tenant (without a subscription) → Subscription tab → Assign Edition.
2. **Select** "Pro Monthly", then check "Skip Payment".
3. **Expected Result:** Same as above — immediate **Active** subscription without Stripe.

> [!NOTE]
> Because they bypassed Stripe, they will not auto-renew. No `StripeCustomerId` or `StripeSubscriptionId` is set on the subscription. Manual invoicing or a future checkout is needed for recurring billing.

---

## 🧪 Scenario D: Payment Failure & Grace Period

*Tests the Active → PastDue transition with edition-aware grace periods.*

```mermaid
flowchart TD
    A[Stripe Attempts Renewal] --> B{Card Declined?}
    B -- Yes --> C[Webhook: invoice.payment_failed]
    C --> D[Backend: Active → PastDue]
    D --> E[Grace Period Starts]
    E --> F[Transaction: Failed]
    E --> G[FeatureCache Invalidated]
    E --> H{Grace Expires?}
    H -- Yes --> I((Subscription Suspended/Canceled))
    H -- No --> J[Retry payment / Update card]
    J --> K[Webhook: invoice.paid]
    K --> L[PastDue → Active restored]
```

1. **Setup:** You need an Active subscription (from Scenario B).
2. **Action:** We simulate a failed renewal. Because we don't want to wait a month, use the Stripe CLI to trigger a failure event manually:
   ```bash
   stripe trigger invoice.payment_failed
   ```
3. **Expected Result:**
   - Look at your webhook listener terminal. You will see `invoice.payment_failed` hit the API.
   - Go to **Billing** → **Transactions** in SCRIPE.
   - You should see a new transaction record marked as **Failed**.
   - The subscription transitions from **Active → PastDue**.
   - A **grace period** is set based on the edition's `GracePeriodDays` (default: 7 days).
   - The tenant's **FeatureCache is invalidated** (gracefully degraded access during PastDue).

4. **Recovery Test (Optional):** Trigger a successful payment:
   ```bash
   stripe trigger invoice.paid
   ```
5. **Expected Recovery:**
   - Subscription transitions from **PastDue → Active**.
   - Grace period is cleared.
   - SubscriptionChangedEvent fired → Permissions re-granted.

---

## 🧪 Scenario E: Customer Cancellation & Permission Revocation

*Tests the self-service offboarding, permission revocation, and Dashboard KPI aggregations.*

```mermaid
flowchart TD
    A[Click 'Open Billing Portal'] --> B[Stripe Portal]
    B --> C[Click 'Cancel Subscription']
    C --> D[Webhook: customer.subscription.deleted]
    D --> E((Status: Canceled))
    E --> F[SubscriptionChangedEvent — REVOKE]
    F --> G[Permissions REVOKED]
    E --> H[Dashboard: MRR Drops]
    E --> I[Dashboard: Churn Rate rises]
```

1. **Setup:** Find the Tenant from Scenario B with the Active "Pro Monthly" subscription.
2. **Action 1:** Click **Open Billing Portal** (or copy the portal link).
3. **Expected Result 1:** You are routed to the Stripe Customer Portal.
4. **Action 2:** In the Stripe Portal, click **Cancel Plan**. Choose to cancel immediately.
5. **Expected Result 2 (Webhooks):**
   - The Stripe CLI terminal receives `customer.subscription.deleted`.
   - Refresh SCRIPE. The subscription is now marked **Canceled**.
   - `EndDate` is set to the current timestamp.
   - The tenant's **permissions are REVOKED** (SubscriptionChangedEvent → PermissionSyncHandler with empty features).
   - The tenant's **FeatureCache is invalidated**.
6. **Action 3:** Go to the **Billing Dashboard**.
7. **Expected Result 3 (KPIs):**
   - **MRR** has decreased by `$99.00`.
   - **Active Subscriptions** decreased.
   - **Churn Rate %** has increased (calculated as `cancelled_last_30_days / total_active`).

> [!TIP]
> To verify permission revocation, try accessing a Pro-only feature as the canceled tenant — it should be blocked by the `FeatureCheckBehavior` pipeline.

---

## 🧪 Scenario F: Invoice PDF Generation

*Tests HTML injection safety, PDF generation, and layout integrity.*

```mermaid
flowchart TD
    A[View Invoices Table] --> B[Click 'Download PDF']
    B --> C[Backend: GetInvoicePdfQuery]
    C --> D[HTML Encoding Safety Pass]
    D --> E[PdfSharp/HTML Generator]
    E --> F((Serve PDF File))
```

1. **Action:** Go to the **Billing** → **Invoices** page.
2. **Expected Result:** You see the invoice generated from Scenario B (Paid $99.00).
3. **Action:** Click **Download PDF** on that invoice row.
4. **Expected Result:** A PDF is served. Open the PDF and ensure:
   - Tenant name is visible.
   - The amount is $99.00.
   - Currency and billing cycle are displayed.
   - `PaidAt` date is shown.
   - Layout is preserved. (This proves the `InvoicePdfQueryHandler` successfully generated the document on the backend).

### XSS Safety Check

5. **Setup:** Create a tenant with the name `<script>alert('xss')</script>`.
6. **Action:** Generate an invoice for this tenant and download the PDF.
7. **Expected Result:** The tenant name appears as escaped HTML text in the PDF, NOT as executable script. The `HtmlEncode` safety pass prevents injection.

---

## 🧪 Scenario G: QR Code & Email Payment Link

*Tests the new admin-assisted checkout features — QR code generation and automated payment link dispatch.*

```mermaid
flowchart TD
    A[Assign Paid Edition] --> B[Status: PendingPayment]
    B --> C[Create Checkout Session]
    C --> D{Options?}
    D -->|GenerateQrCode = true| E[QRCoder generates PNG]
    D -->|SendToEmail = addr| F[SmtpEmailSender dispatches]
    E --> G[Response: qrCodeBase64]
    F --> H[Response: emailSent = true]
    G --> I[Admin shares QR code]
    H --> J[Tenant pays via email link]
    I --> K[Webhook: checkout.session.completed]
    J --> K
    K --> L((Subscription Active))
```

### G1: QR Code Generation

1. **Setup:** Create a Tenant with a "Pro Monthly" subscription in **PendingPayment** status (from Scenario B, stop before paying).
2. **Action:** Call the Checkout endpoint with `generateQrCode: true`:
   - In the UI: click **Checkout** with the QR option enabled.
   - Via API: `POST /api/v1/billing/{tenantId}/checkout` with `{ ..., "generateQrCode": true }`
3. **Expected Result:**
   - The response includes `qrCodeBase64` — a valid `data:image/png;base64,...` string.
   - The `url` field contains the Stripe Checkout URL.
   - Scanning the QR code leads to the same Stripe Checkout page.

### G2: Email Payment Link Dispatch

1. **Setup:** Same PendingPayment subscription.
2. **Action:** Call the Checkout endpoint with `sendToEmail` and `tenantName`:
   - Via API: `POST /api/v1/billing/{tenantId}/checkout` with:
     ```json
     {
       "editionId": "...",
       "subscriptionType": "Monthly",
       "successUrl": "https://localhost:3000/success",
       "cancelUrl": "https://localhost:3000/cancel",
       "sendToEmail": "admin@tenant.com",
       "tenantName": "Acme Corp"
     }
     ```
3. **Expected Result:**
   - The response includes `emailSent: true`.
   - The email is sent using the `PaymentLink` template.
   - The email body contains: tenant name, edition name, payment URL, amount, currency, billing cycle.

### G3: Combined (QR + Email)

1. **Action:** Set both `generateQrCode: true` and `sendToEmail: "admin@tenant.com"`.
2. **Expected Result:**
   - Response: `qrCodeBase64` is populated AND `emailSent: true`.
   - If the QR code was generated, it is embedded in the email body as `QrCodeDataUri`.

> [!NOTE]
> Both QR code generation and email dispatch are **non-blocking**. If either fails, the checkout session URL is still returned successfully. Failures are logged as warnings but do not block the primary billing flow.

---

## 📊 Webhook Event Summary

| Stripe Event | Handler Behavior | Status Transition | Side Effects |
|---|---|---|---|
| `checkout.session.completed` | Activate subscription, create Invoice (Paid) | PendingPayment → **Active** | Grant permissions, invalidate cache |
| `invoice.paid` | Create Invoice for renewals (idempotent) | PastDue → **Active** (if was PastDue) | Restore permissions, clear grace |
| `invoice.payment_failed` | Record failed payment | Active → **PastDue** | Set grace period, invalidate cache |
| `customer.subscription.deleted` | Cancel subscription | Any → **Canceled** | Revoke permissions, invalidate cache |
| `customer.subscription.updated` | Log only (Phase 5 sync) | No change | — |

---

## ✅ Post-Test Checklist

- [ ] Scenario A: Free edition → Instant Active ✅
- [ ] Scenario B: Paid checkout → PendingPayment → Checkout → Active ✅
- [ ] Scenario C: Skip Payment (stepper + standalone) → Instant Active ✅
- [ ] Scenario D: Payment failure → PastDue + grace period ✅
- [ ] Scenario E: Cancellation → Canceled + permissions revoked ✅
- [ ] Scenario F: Invoice PDF download + XSS safety ✅
- [ ] Scenario G: QR code + email payment link ✅
- [ ] Dashboard: MRR, active count, churn rate all correct ✅
