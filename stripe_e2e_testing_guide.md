# 🚀 NEXORA Subscription Engine — Complete E2E Test Runbook

This runbook covers every scenario built into the NEXORA Revenue Engine (Phases 0-4). Follow these steps to validate the entire lifecycle of tenants, subscriptions, webhooks, and the billing dashboard.

---

## 🛠️ Step 0: Environment Setup

1. **Start the Platform:** Run `nexora dev all`
2. **Start Stripe Listener:** Open a terminal and run:
   ```bash
   stripe listen --forward-to https://localhost:5035/api/v1/stripe-webhooks
   ```
3. **Verify AppSettings:** Ensure `Stripe:Enabled` is `true` and the `WebhookSecret` matches the one printed by the listener terminal.

---

## 🧪 Scenario A: The Free Edition Flow

*Tests the bypass logic where free editions activate instantly without checkout.*

```mermaid
flowchart TD
    A[Admin Assigns Free Edition] -->|Amount == 0| B[Backend Skips Stripe]
    B --> C((Subscription Active))
    C --> D[No Invoices Generated]
```

1. **Setup:** In NEXORA Admin, create an Edition named "Starter Free". Leave pricing empty or set it to `0`.
2. **Action:** Go to a Tenant and assign the "Starter Free" edition.
3. **Expected Result:** 
   - The subscription is immediately marked as **Active**.
   - No payment link is generated.
   - The Billing Dashboard MRR does not increase.

---

## 🧪 Scenario B: Strict Payment Gating (The Happy Path)

*Tests the core monetization flow.*

```mermaid
flowchart TD
    A[Admin Assigns Paid Edition] -->|Amount > 0| B[Status: PendingPayment]
    B --> C[Admin clicks Checkout]
    C --> D[Redirect to Stripe]
    D --> E{Payment Success?}
    E -- Yes --> F[Webhook Received]
    F --> G((Subscription Active))
    G --> H[MRR Increases]
```

1. **Setup:** Create an Edition named "Pro Monthly" with a price of `$99/month`. Ensure "Self Service Enabled" is toggled ON.
2. **Action 1:** Assign the "Pro Monthly" edition to a Tenant.
3. **Expected Result 1:** The subscription appears in NEXORA as **PendingPayment**. (The tenant cannot use Pro features yet).
4. **Action 2:** Click **Checkout** / **Generate Payment Link**.
5. **Expected Result 2:** You are redirected to a Stripe Checkout page showing "$99.00".
6. **Action 3:** Pay using test card `4242 4242 4242 4242` (Exp: 12/34, CVC: 123).
7. **Expected Result 3 (Webhooks):** 
   - Look at your Stripe CLI terminal. You should see `checkout.session.completed` hit the API with a `[200]` response.
   - Refresh the Subscription page in NEXORA. The status is now **Active**.
8. **Action 4:** Go to **Billing Dashboard**.
9. **Expected Result 4:** 
   - **MRR** is `$99.00`.
   - **Active Subscriptions** count increased by `1`.
   - The **Revenue Trend** chart has spiked for the current month.

---

## 🧪 Scenario C: Admin Override (Skip Payment)

*Tests the B2B direct-sales flow where an admin activates an account before the client has paid.*

```mermaid
flowchart TD
    A[Assign Paid Edition] --> B[Toggle 'Skip Payment']
    B --> C[Backend Skips Stripe]
    C --> D((Subscription Active))
    D --> E[Awaiting Manual Payment]
```

1. **Setup:** You have your "Pro Monthly" `$99/month` Edition.
2. **Action:** Assign the "Pro Monthly" edition to a new Tenant, but this time **check the "Skip Payment" toggle** in the UI.
3. **Expected Result:**
   - The subscription bypasses Stripe entirely and is immediately marked as **Active**.
   - The Client can use the platform instantly.
   - *Note: Because they bypassed Stripe, they will not auto-renew until a manual invoice is settled, but their system access is granted.*

---

## 🧪 Scenario D: Payment Failure Monitoring

*Tests if the system correctly logs failed invoice attempts.*

```mermaid
flowchart TD
    A[Stripe Attempts Renewal] --> B{Card Declined?}
    B -- Yes --> C[Stripe Webhook: invoice.payment_failed]
    C --> D[Backend Logs Transaction]
    D --> E((Transaction Failed))
```

1. **Setup:** You need an Active subscription (from Scenario B).
2. **Action:** We simulate a failed renewal. Because we don't want to wait a month, we use the Stripe CLI to trigger a failure event manually. Open a new terminal and run:
   ```bash
   stripe trigger invoice.payment_failed
   ```
3. **Expected Result:**
   - Look at your webhook listener terminal. You will see `invoice.payment_failed` hit the API.
   - Go to **Billing** → **Transactions** in NEXORA.
   - You should see a new transaction record marked as **Failed** or **Declined**.

---

## 🧪 Scenario E: Customer Cancellation (Churn Analytics)

*Tests the self-service offboarding and Dashboard KPI aggregations.*

```mermaid
flowchart TD
    A[Click 'Open Billing Portal'] --> B[Stripe Portal]
    B --> C[Click 'Cancel Subscription']
    C --> D[Webhook: customer.subscription.deleted]
    D --> E((Status: Canceled))
    E --> F[Dashboard: MRR Drops]
    E --> G[Dashboard: Churn Rate rises]
```

1. **Setup:** Find the Tenant from Scenario B with the Active "Pro Monthly" subscription.
2. **Action 1:** Click **Open Billing Portal** (or copy the portal link).
3. **Expected Result 1:** You are routed to the Stripe Customer Portal.
4. **Action 2:** In the Stripe Portal, click **Cancel Plan**. Choose to cancel immediately.
5. **Expected Result 2 (Webhooks):**
   - The Stripe CLI terminal receives `customer.subscription.deleted`.
   - Refresh NEXORA. The subscription is now marked **Canceled**.
6. **Action 3:** Go to the **Billing Dashboard**.
7. **Expected Result 3 (KPIs):**
   - **MRR** has decreased by `$99.00`.
   - **Active Subscriptions** decreased.
   - **Churn Rate %** has increased (calculated as `cancelled_last_30_days / total_active`).

---

## 🧪 Scenario F: Invoice PDF Generation

*Tests HTML injection safety and PDF generation.*

```mermaid
flowchart TD
    A[View Invoices Table] --> B[Click 'Download PDF']
    B --> C[Backend PDF Generator]
    C --> D[HTML Encoding Safety Pass]
    D --> E((Serve PDF File))
```

1. **Action:** Go to the **Billing** → **Invoices** page.
2. **Expected Result:** You see the invoice generated from Scenario B (Paid $99.00).
3. **Action:** Click **Download PDF** on that invoice row.
4. **Expected Result:** A PDF is served. Open the PDF and ensure:
   - Tenant name is visible.
   - The amount is $99.00.
   - Layout is preserved. (This proves the `InvoicePdfQueryHandler` successfully generated the document on the backend).
