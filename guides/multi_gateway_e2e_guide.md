# 🌍 NEXORA Multi-Gateway Payment Engine — Complete E2E Setup & Testing Guide

> **Phase 12: PayPal + Paymob + Stripe — The Ultimate Provider-Agnostic Billing System**
>
> This guide covers setup, configuration, testing, and switching between all 3 payment gateways.

---

## System Architecture

```mermaid
flowchart TB
    subgraph "Payment Gateways"
        S[Stripe<br/>Global Default]
        P[PayPal<br/>International]
        M[Paymob<br/>MENA Region]
    end

    subgraph "NEXORA Backend"
        R[IPaymentGatewayResolver<br/>Keyed DI + Tenant Override]
        WS[POST /api/stripe-webhooks]
        WP[POST /api/paypal-webhooks]
        WM[POST /api/paymob-webhooks]
        H[Billing Command Handlers<br/>Gateway-Agnostic]
    end

    subgraph "Database"
        TS[TenantSubscriptions<br/>PaymentGateway enum<br/>GatewayCustomerId<br/>GatewaySubscriptionId]
        PT[PaymentTransactions<br/>Gateway field<br/>GatewayTransactionId]
    end

    S --> WS --> H
    P --> WP --> H
    M --> WM --> H
    H --> R
    R --> S & P & M
    H --> TS & PT
```

---

## 📋 Prerequisites Checklist

| # | What | How to Check |
|---|---|---|
| ✅ 1 | NEXORA backend running | `http://localhost:5035/health` → 200 |
| ✅ 2 | NEXORA frontend running | `http://localhost:3000` loads |
| ✅ 3 | Stripe CLI installed | `stripe --version` |
| ✅ 4 | PayPal Developer Account | https://developer.paypal.com → Dashboard loads |
| ✅ 5 | Paymob Accept Account | https://accept.paymob.com → Dashboard loads |
| ✅ 6 | Database migrated | Migration `RenameStripeFieldsToGatewayAgnostic` applied |

---

## 🛠️ PART 1: Gateway Configuration in `appsettings.json`

### 1.1 Global Gateway Settings

```json
"PaymentGateways": {
    "DefaultGateway": "Stripe",
    "PayPalEnabled": false,
    "PaymobEnabled": false,
    "AllowTenantOverride": true
}
```

| Setting | Values | Description |
|---|---|---|
| `DefaultGateway` | `Stripe`, `PayPal`, `Paymob` | Which gateway is used when no tenant override exists |
| `PayPalEnabled` | `true`/`false` | Whether PayPal is available as an option |
| `PaymobEnabled` | `true`/`false` | Whether Paymob is available as an option |
| `AllowTenantOverride` | `true`/`false` | Whether tenants can have a different gateway than the default |

### 1.2 Stripe Configuration (Already Set Up)

```json
"Stripe": {
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_...",
    "Enabled": true,
    "SuccessUrl": "http://localhost:3000/billing/success?session_id={CHECKOUT_SESSION_ID}",
    "CancelUrl": "http://localhost:3000/billing/cancel"
}
```

> [!TIP]
> If you already have Stripe working from the previous guide (`stripe_e2e_testing_guide.md`), you don't need to change anything here. Stripe continues to work as before.

### 1.3 PayPal Sandbox Configuration

```json
"PayPal": {
    "Enabled": false,
    "ClientId": "",
    "ClientSecret": "",
    "WebhookId": "",
    "UseSandbox": true,
    "SuccessUrl": "http://localhost:3000/billing/success",
    "CancelUrl": "http://localhost:3000/billing/cancel",
    "MetadataPrefix": "nexora",
    "MaxWebhookPayloadBytes": 1048576
}
```

### 1.4 Paymob Accept Configuration

```json
"Paymob": {
    "Enabled": false,
    "ApiKey": "",
    "HmacSecret": "",
    "IntegrationId": "",
    "WalletIntegrationId": "",
    "IframeId": "",
    "SupportedCurrencies": ["EGP", "SAR", "AED", "PKR"],
    "SuccessUrl": "http://localhost:3000/billing/success",
    "CancelUrl": "http://localhost:3000/billing/cancel",
    "MetadataPrefix": "nexora",
    "MaxWebhookPayloadBytes": 1048576
}
```

---

## 🔧 PART 2: PayPal Sandbox Setup (Step-by-Step)

### Step 1 — Create a PayPal Developer Account

1. Go to https://developer.paypal.com
2. Log in with your PayPal account (or create one)
3. Navigate to **Dashboard → Apps & Credentials**

### Step 2 — Create a Sandbox App

1. Click **Create App**
2. Name: `NEXORA Billing`
3. Type: **Merchant**
4. Click **Create App**
5. Copy the **Client ID** and **Secret** (toggle to show)

### Step 3 — Configure Webhooks

1. In your app, scroll to **Webhooks**
2. Click **Add Webhook**
3. Webhook URL: Use **ngrok** or a tunnel for local dev:
   ```bash
   # Install ngrok if needed, then:
   ngrok http 5035
   # Use the https URL: https://abc123.ngrok.io/api/paypal-webhooks
   ```
4. Select these events:
   - `BILLING.SUBSCRIPTION.ACTIVATED`
   - `BILLING.SUBSCRIPTION.CANCELLED`
   - `BILLING.SUBSCRIPTION.SUSPENDED`
   - `PAYMENT.SALE.COMPLETED`
   - `PAYMENT.SALE.REFUNDED`
   - `CHECKOUT.ORDER.APPROVED`
5. Click **Save**
6. Copy the **Webhook ID** from the webhook details page

### Step 4 — Update `appsettings.json`

```json
"PayPal": {
    "Enabled": true,
    "ClientId": "YOUR_SANDBOX_CLIENT_ID",
    "ClientSecret": "YOUR_SANDBOX_SECRET",
    "WebhookId": "YOUR_WEBHOOK_ID",
    "UseSandbox": true,
    "SuccessUrl": "http://localhost:3000/billing/success",
    "CancelUrl": "http://localhost:3000/billing/cancel"
}
```

Also enable PayPal globally:
```json
"PaymentGateways": {
    "DefaultGateway": "Stripe",
    "PayPalEnabled": true,
    "PaymobEnabled": false
}
```

### Step 5 — PayPal Sandbox Test Credentials

| Item | Value |
|---|---|
| Sandbox Buyer Email | `sb-buyer@personal.example.com` (from Developer Dashboard → Sandbox Accounts) |
| Sandbox Buyer Password | Found in Sandbox Accounts → View/Edit |
| Sandbox Card | `4032039317984658` (Visa, auto-generated in sandbox) |
| Expiry | Any future date |
| CVC | Any 3 digits |

> [!IMPORTANT]
> PayPal sandbox accounts are created automatically in your Developer Dashboard under **Sandbox → Accounts**. You'll see a "Business" account (merchant) and a "Personal" account (buyer). Use the Personal account credentials when testing checkout.

---

## 🔧 PART 3: Paymob Accept Setup (Step-by-Step)

### Step 1 — Create a Paymob Account

1. Go to https://accept.paymob.com/portal2/en/register
2. Sign up for a **test account** (select your country)
3. Verify your email

### Step 2 — Get Your API Key

1. Login to https://accept.paymob.com
2. Go to **Settings → Account Info**
3. Copy your **API Key**

### Step 3 — Create an Integration

1. Go to **Developers → Payment Integrations**
2. Click **+ Add Integration**
3. Select **Online Card** (for card payments)
4. Note the **Integration ID**
5. (Optional) Create a **Mobile Wallet** integration for wallet payments — note that Integration ID separately

### Step 4 — Get Your HMAC Secret

1. Go to **Developers → Webhooks** (or **Settings → Security**)
2. Copy the **HMAC Secret**
3. Add webhook callback URL:
   ```
   https://abc123.ngrok.io/api/paymob-webhooks
   ```
   (Use ngrok or a tunnel for local development)

### Step 5 — Get Your iFrame ID

1. Go to **Developers → iFrames**
2. Note the **iFrame ID** (used for the hosted checkout page)

### Step 6 — Update `appsettings.json`

```json
"Paymob": {
    "Enabled": true,
    "ApiKey": "YOUR_PAYMOB_API_KEY",
    "HmacSecret": "YOUR_HMAC_SECRET",
    "IntegrationId": "YOUR_CARD_INTEGRATION_ID",
    "WalletIntegrationId": "YOUR_WALLET_INTEGRATION_ID",
    "IframeId": "YOUR_IFRAME_ID",
    "SupportedCurrencies": ["EGP", "SAR", "AED", "PKR"]
}
```

Also enable Paymob globally:
```json
"PaymentGateways": {
    "DefaultGateway": "Stripe",
    "PayPalEnabled": true,
    "PaymobEnabled": true
}
```

### Paymob Test Card Numbers

| Card | Result |
|---|---|
| `5123456789012346` | ✅ Success (Mastercard) |
| `4987654321098769` | ✅ Success (Visa) |
| `5100000000000412` | ❌ Declined |
| Expiry: `12/25` | Always use this |
| CVC: `123` | Always use this |
| Name: `Test Account` | Always use this |

> [!NOTE]
> Paymob test mode is determined by your account type. When you sign up, you're automatically in test mode. Production requires Paymob's compliance approval.

---

## 🔀 PART 4: Switching Between Gateways

### 4.1 Switch the Global Default

To change the default gateway for ALL tenants:

1. Open `appsettings.json`
2. Change `PaymentGateways.DefaultGateway`:
   ```json
   "PaymentGateways": {
       "DefaultGateway": "PayPal"
   }
   ```
3. Restart the backend

**Effect:** All NEW checkouts will use PayPal. Existing subscriptions with Stripe continue on Stripe.

### 4.2 Per-Tenant Override (via Database)

To set a specific tenant to use a different gateway:

```sql
-- Check current gateway resolver behavior
SELECT Id, TenantId, PaymentGateway, GatewayCustomerId, GatewaySubscriptionId
FROM TenantSubscriptions
WHERE IsDeleted = 0
ORDER BY CreatedAt DESC;
```

The `PaymentGateway` column values:
| Value | Gateway |
|---|---|
| `0` | Stripe (default) |
| `1` | PayPal |
| `2` | Paymob |
| `3` | Manual (no gateway) |

### 4.3 How the Resolver Works

```mermaid
flowchart TD
    A[Checkout Request] --> B{Tenant has override?}
    B -- Yes --> C[Use tenant's gateway]
    B -- No --> D[Use global default]
    C --> E{Gateway enabled?}
    D --> E
    E -- Yes --> F[Create checkout session]
    E -- No --> G[Error: Gateway disabled]
```

The `IPaymentGatewayResolver` resolves in this order:
1. **Tenant override** (if `AllowTenantOverride` is `true`)
2. **Global default** (`PaymentGateways.DefaultGateway`)

> [!WARNING]
> **Gateway switching applies to NEW subscriptions only.** If a tenant already has a Stripe subscription (`GatewaySubscriptionId = sub_xxx`), that subscription continues on Stripe. Only new checkouts use the new gateway.

---

## 🧪 PART 5: Testing PayPal Checkout Flow

### Scenario A: PayPal Subscription Checkout

```mermaid
flowchart TD
    A[Admin assigns paid edition] --> B[Status: PendingPayment]
    B --> C[Create Checkout with PayPal]
    C --> D[Redirect to PayPal approval URL]
    D --> E[Buyer logs in with sandbox account]
    E --> F[Buyer approves payment]
    F --> G[PayPal webhook: BILLING.SUBSCRIPTION.ACTIVATED]
    G --> H[Subscription → Active]
    H --> I[PaymentGateway = PayPal]
```

1. **Setup:** Set `DefaultGateway` to `PayPal` and ensure `PayPalEnabled: true`
2. **Action:** Assign a paid edition to a tenant → status becomes **PendingPayment**
3. **Action:** Click **Checkout** — you'll be redirected to PayPal's sandbox checkout
4. **Action:** Log in with your sandbox **buyer** credentials
5. **Action:** Approve the payment
6. **Expected Result:**
   - Webhook `BILLING.SUBSCRIPTION.ACTIVATED` hits `/api/paypal-webhooks`
   - Subscription transitions to **Active**
   - `PaymentGateway` column = `1` (PayPal)
   - `GatewayCustomerId` = PayPal payer ID
   - `GatewaySubscriptionId` = PayPal subscription ID (`I-xxx`)

### Scenario B: PayPal One-Time Payment

1. **Action:** Use a Lifetime edition (one-time payment)
2. **Expected:** PayPal creates an Order (not a subscription)
3. **Webhook:** `CHECKOUT.ORDER.APPROVED` → subscription activated

### Scenario C: PayPal Cancellation

1. **Setup:** Have an active PayPal subscription
2. **Action:** Click "Cancel via PayPal" in NEXORA
3. **Expected:** NEXORA calls `POST /v1/billing/subscriptions/{id}/cancel`
4. **Webhook:** `BILLING.SUBSCRIPTION.CANCELLED` → subscription canceled

> [!IMPORTANT]
> PayPal does NOT have a Customer Portal equivalent. The "Open Billing Portal" button is automatically hidden for PayPal subscriptions in the UI. Users must manage their PayPal subscriptions through paypal.com.

---

## 🧪 PART 6: Testing Paymob Checkout Flow

### Scenario A: Paymob Card Payment

```mermaid
flowchart TD
    A[Admin assigns paid edition] --> B[Status: PendingPayment]
    B --> C[Create Checkout with Paymob]
    C --> D[Redirect to Paymob iframe]
    D --> E[Enter test card details]
    E --> F[Payment processed]
    F --> G[Paymob callback: transaction.success]
    G --> H[Subscription → Active]
    H --> I[PaymentGateway = Paymob]
```

1. **Setup:** Set `DefaultGateway` to `Paymob` and ensure `PaymobEnabled: true`
2. **Setup:** Ensure the edition's currency is supported (EGP, SAR, AED, or PKR)
3. **Action:** Assign the edition → status becomes **PendingPayment**
4. **Action:** Click **Checkout** → redirected to Paymob's hosted checkout iframe
5. **Action:** Enter test card: `5123456789012346`, Exp: `12/25`, CVC: `123`
6. **Expected Result:**
   - Callback hits `/api/paymob-webhooks?hmac=xxx`
   - HMAC-SHA512 signature verified
   - Subscription transitions to **Active**
   - `PaymentGateway` column = `2` (Paymob)
   - `GatewayCustomerId` = Paymob card token (for future charges)

### Scenario B: Declined Card

1. **Action:** Use test card `5100000000000412`
2. **Expected:** Paymob returns `declined` status
3. **Webhook:** `transaction.failed` → PaymentTransaction recorded as **Failed**
4. **Subscription stays in PendingPayment**

### Scenario C: Unsupported Currency

1. **Setup:** Create an edition priced in USD (not in Paymob's supported list)
2. **Action:** Try to checkout with Paymob
3. **Expected:** Error returned: "Currency USD is not supported by Paymob"

> [!NOTE]
> **Paymob does NOT have native subscription management.** Recurring billing is handled by NEXORA's `SubscriptionReconciliationJob`, which uses the saved card token to charge the tenant on their billing cycle. The first payment creates the token; subsequent payments use it.

---

## 🧪 PART 7: Testing Gateway Switching

### Scenario: Different Tenants, Different Gateways

This is the most powerful test — proving the multi-gateway architecture works:

1. **Tenant A (Egypt):** Set to Paymob (EGP pricing)
2. **Tenant B (USA):** Keep on Stripe (USD pricing)
3. **Tenant C (International):** Set to PayPal (USD pricing)

**Steps:**
1. Create 3 tenants
2. Set gateway overrides:
   ```sql
   -- Tenant A uses Paymob (value 2)
   UPDATE TenantSubscriptions SET PaymentGateway = 2 WHERE TenantId = '<TenantA-ID>';
   -- Tenant C uses PayPal (value 1)
   UPDATE TenantSubscriptions SET PaymentGateway = 1 WHERE TenantId = '<TenantC-ID>';
   -- Tenant B stays on default (Stripe = 0)
   ```
3. Checkout each tenant → each redirects to the correct gateway
4. Verify each subscription shows the correct gateway badge in the UI

---

## 🧪 PART 8: Webhook Testing Without Real Gateways

For development without configuring real gateway accounts, you can simulate webhooks using `curl`:

### Simulate PayPal Webhook

```bash
curl -X POST http://localhost:5035/api/paypal-webhooks \
  -H "Content-Type: application/json" \
  -H "PAYPAL-TRANSMISSION-ID: test-id" \
  -H "PAYPAL-TRANSMISSION-TIME: 2026-01-01T00:00:00Z" \
  -H "PAYPAL-CERT-URL: https://test.paypal.com/cert" \
  -H "PAYPAL-AUTH-ALGO: SHA256withRSA" \
  -H "PAYPAL-TRANSMISSION-SIG: test-sig" \
  -d '{
    "event_type": "BILLING.SUBSCRIPTION.ACTIVATED",
    "resource": {
      "id": "I-TEST123",
      "custom_id": "nexora_sub_<subscription-id>",
      "subscriber": { "payer_id": "TESTPAYER123" }
    }
  }'
```

> [!WARNING]
> This will fail HMAC verification in production mode. In development, you can temporarily bypass verification for testing by checking your gateway's `VerifyWebhookAsync` implementation.

### Simulate Paymob Callback

```bash
curl -X POST "http://localhost:5035/api/paymob-webhooks?hmac=test-hmac" \
  -H "Content-Type: application/json" \
  -d '{
    "obj": {
      "id": 12345,
      "success": true,
      "amount_cents": 9900,
      "currency": "EGP",
      "order": { "merchant_order_id": "nexora_sub_<subscription-id>" },
      "source_data": { "type": "card", "sub_type": "Visa" }
    },
    "type": "TRANSACTION"
  }'
```

---

## 📊 Webhook Event Summary (All Gateways)

### Stripe Events (existing)

| Event | Status Transition | Side Effects |
|---|---|---|
| `checkout.session.completed` | PendingPayment → **Active** | Grant permissions, create invoice |
| `invoice.paid` | PastDue → **Active** | Restore permissions |
| `invoice.payment_failed` | Active → **PastDue** | Set grace period |
| `customer.subscription.deleted` | Any → **Canceled** | Revoke permissions |

### PayPal Events

| Event | Status Transition | Side Effects |
|---|---|---|
| `BILLING.SUBSCRIPTION.ACTIVATED` | PendingPayment → **Active** | Grant permissions, record transaction |
| `PAYMENT.SALE.COMPLETED` | — | Record payment transaction |
| `BILLING.SUBSCRIPTION.CANCELLED` | Active → **Canceled** | Revoke permissions |
| `BILLING.SUBSCRIPTION.SUSPENDED` | Active → **Suspended** | Set grace period |
| `CHECKOUT.ORDER.APPROVED` | PendingPayment → **Active** | One-time payment activation |
| `PAYMENT.SALE.REFUNDED` | — | Record refund transaction |

### Paymob Events

| Event | Status Transition | Side Effects |
|---|---|---|
| `transaction.success` | PendingPayment → **Active** | Grant permissions, save card token |
| `transaction.failed` | — (stays PendingPayment) | Record failed transaction |
| `transaction.refunded` | — | Record refund, update invoice |
| `transaction.voided` | — | Record void transaction |

---

## 🔍 PART 9: Database Verification Queries

### Check Gateway Distribution

```sql
SELECT
    PaymentGateway,
    CASE PaymentGateway
        WHEN 0 THEN 'Stripe'
        WHEN 1 THEN 'PayPal'
        WHEN 2 THEN 'Paymob'
        WHEN 3 THEN 'Manual'
    END AS GatewayName,
    COUNT(*) AS SubscriptionCount,
    SUM(TotalAmount) AS TotalRevenue
FROM TenantSubscriptions
WHERE IsDeleted = 0 AND Status IN ('Active', 'Trialing')
GROUP BY PaymentGateway;
```

### Check Transactions by Gateway

```sql
SELECT
    Gateway,
    Status,
    COUNT(*) AS TransactionCount,
    SUM(Amount) AS TotalAmount,
    Currency
FROM PaymentTransactions
WHERE IsDeleted = 0
GROUP BY Gateway, Status, Currency
ORDER BY Gateway, Status;
```

### Verify Webhook Processing

```sql
SELECT TOP 20
    Id,
    Gateway,
    GatewayTransactionId,
    Amount,
    Currency,
    Status,
    ProcessedAt,
    FailureReason
FROM PaymentTransactions
ORDER BY CreatedAt DESC;
```

---

## 🚨 Troubleshooting

| Problem | Likely Cause | Fix |
|---|---|---|
| PayPal webhook returns 400 | Missing signature headers | Ensure ngrok is forwarding headers correctly |
| Paymob returns "unsupported currency" | Edition uses USD/EUR | Change edition currency to EGP, SAR, AED, or PKR |
| "Gateway disabled" error | `PayPalEnabled`/`PaymobEnabled` is `false` | Set to `true` in appsettings.json and restart |
| No webhook received | Tunnel not running | Start ngrok: `ngrok http 5035` |
| HMAC verification failed | Wrong HMAC secret | Re-copy from Paymob dashboard |
| PayPal OAuth token error | Wrong Client ID/Secret | Re-copy from PayPal Developer Dashboard |
| "Billing Portal" button hidden | Non-Stripe gateway | Expected — only Stripe has a hosted portal |
| Recurring charge fails | Card token not saved | Ensure first payment completed successfully |
| Checkout redirects to wrong gateway | Tenant override conflict | Check `PaymentGateway` column in `TenantSubscriptions` |

---

## ✅ Post-Test Checklist

- [ ] Stripe checkout works (regression from previous phases)
- [ ] PayPal sandbox checkout → subscription activated
- [ ] Paymob test card checkout → subscription activated
- [ ] PayPal cancellation webhook processed correctly
- [ ] Paymob declined card → transaction recorded as failed
- [ ] Paymob unsupported currency → clear error message
- [ ] Gateway switching: different tenants use different gateways
- [ ] UI shows correct gateway badge on subscription detail
- [ ] "Billing Portal" button hidden for non-Stripe gateways
- [ ] "Cancel via [Gateway]" button shows correct gateway name
- [ ] Database: `PaymentGateway` column correctly set per subscription
- [ ] Database: `GatewayCustomerId` populated after first payment
- [ ] All 3 webhook endpoints return 200 for valid payloads
