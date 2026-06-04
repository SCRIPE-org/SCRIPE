# Phase 10 — Stripe Connect: Complete E2E Testing Guide

> **Who is this for?** You, right now. This guide tells you exactly what to do, in what order, with exact URLs, commands, and SQL queries to verify every detail.

---

## System Map — What We Built

```mermaid
flowchart TB
    subgraph "SCRIPE Admin Panel (You)"
        A1["/entitlements/stripe-connect<br/>Create & manage tenant accounts"]
        A2["/entitlements/commissions<br/>Platform-wide commission dashboard"]
        A3["/payouts<br/>Tenant-facing payout history"]
        A4["/entitlements/platform-stripe<br/>Platform Stripe account mirror"]
        A5["/my-subscription<br/>Tenant self-service subscription"]
    end

    subgraph "Stripe Client Simulator (Test storefront)"
        B1["http://localhost:3001<br/>3 subscription plans"]
        B2["http://localhost:3001/dashboard<br/>Live event inspector"]
        B3["Stripe Checkout (hosted)"]
    end

    subgraph "Stripe Infrastructure"
        C1["Stripe Connect Express Account<br/>(acct_...)"]
        C2["Stripe Webhook Events"]
        C3["Stripe CLI listener"]
    end

    subgraph "SCRIPE Backend"
        D1["POST /api/v1/stripe-connect/accounts<br/>Create Connect account"]
        D2["GET /api/v1/stripe-connect/accounts<br/>List accounts"]
        D3["POST /api/stripe-connect-webhooks<br/>Webhook receiver (non-versioned)"]
        D4["PlatformCommissions table"]
    end

    A1 --> D1
    D1 --> C1
    B1 --> B3
    B3 --> C1
    C2 --> C3
    C3 --> D3
    D3 --> D4
    D4 --> A2
    D4 --> A3
```

---

## Prerequisites Checklist

Before starting, verify all these are running:

| # | What | How to check |
|---|---|---|
| ✅ 1 | SCRIPE backend running | `http://localhost:5035/health` → 200 |
| ✅ 2 | SCRIPE frontend running | `http://localhost:3000` loads |
| ✅ 3 | Stripe CLI installed | `stripe --version` |
| ✅ 4 | Stripe webhook listener active | See Step 2 below |
| ✅ 5 | Client simulator configured | `.env` filled, `npm run dev` |
| ✅ 6 | DB seeded (permissions + menus) | `platform_stripe.view` permission exists, "Platform Stripe" menu item visible. If missing: `scripe db seed --reset` |

---

## PART 1: Start Everything (Do This First Every Time)

### Step 1 — Start SCRIPE

```bash
# Terminal 1 — Backend
scripe dev backend

# Terminal 2 — Frontend
scripe dev frontend
```

### Step 2 — Start Stripe CLI (two separate terminals)

```bash
# Terminal 3 — Simulator webhook forwarding
stripe listen --forward-to http://localhost:3001/webhook
# → Copy the whsec_... value into stripe-client-simulator/.env as STRIPE_WEBHOOK_SECRET

# Terminal 4 — SCRIPE backend Connect events
# Terminal 4 — SCRIPE backend Connect events (NON-versioned route — no /v1/)
stripe listen --forward-connect-to http://localhost:5035/api/stripe-connect-webhooks
```

> [!WARNING]
> The Connect webhook endpoint is **NOT** versioned (`/api/stripe-connect-webhooks`, not `/api/v1/...`).
> Using `/api/v1/stripe-connect-webhooks` will return 404.

### Step 3 — Start the Client Simulator

```bash
# Terminal 5
cd E:\Projects\SCRIPE\stripe-client-simulator
npm run dev
```

Open **http://localhost:3001** — you should see the Acme Corp storefront.

---

## PART 2: Admin Flow — Onboard a Tenant to Stripe Connect

```mermaid
flowchart LR
    A["Login as\nSCRIPE Admin"] --> B["Go to\n/entitlements/stripe-connect"]
    B --> C["Click 'Create Account'\nSelect a tenant"]
    C --> D["Stripe onboarding\n(Express account setup)"]
    D --> E["Account status:\nComplete ✅"]
    E --> F["Copy acct_... ID\nto simulator .env"]
```

### Step-by-step:

1. **Login** → `http://localhost:3000/login`
   - Use your admin credentials

2. **Navigate** → Sidebar → Entitlements → Stripe Connect
   - URL: `http://localhost:3000/entitlements/stripe-connect`

3. **Create Account**
   - Click `+ Create Account`
   - In the dialog: type the tenant name (e.g., "Acme") in the search box
   - Select the tenant from the dropdown (**System tenant will NOT appear — by design**)
   - Click `Create`

4. **Complete Stripe Onboarding**
   - You are redirected to Stripe's hosted onboarding page
   - Use test data:
     - Business type: `Individual`
     - Country: `United States`
     - Phone: any US number (e.g., `555-000-0000`)
     - Last 4 SSN: `0000`
     - Bank account: routing `110000000`, account `000123456789`
   - Click through all steps → Submit

5. **Verify Account Status**
   - Back in SCRIPE → Stripe Connect page
   - Account card shows: **Status = Complete ✅**
   - `chargesEnabled: true`, `payoutsEnabled: true`

6. **Copy the Account ID**
   - Click on the account row → copy the `acct_...` value
   - Paste into `stripe-client-simulator/.env`:
     ```
     STRIPE_CONNECT_ACCOUNT_ID=acct_PASTE_HERE
     ```
   - Restart simulator: `Ctrl+C` → `npm run dev`

> **Verify in DB:**
> ```sql
> SELECT Id, TenantId, StripeAccountId, OnboardingStatus,
>        ChargesEnabled, PayoutsEnabled, CreatedAt
> FROM TenantStripeAccounts
> ORDER BY CreatedAt DESC;
> ```
> Expected: `OnboardingStatus = 'Complete'`, `ChargesEnabled = 1`, `PayoutsEnabled = 1`

---

## PART 3: Configure Commission Rate

### Option A — Global Rate (applies to all tenants by default)
1. Go to **Settings** or the **Stripe Connect** admin page
2. Look for `Global Commission Rate` field
3. Set to `10` (= 10%)

### Option B — Per-Tenant Override
1. On the Stripe Connect list, find your tenant's account row
2. Click the `%` (commission rate) button
3. Enter a custom rate (e.g., `15` for 15%)
4. Click Save

> **Verify in DB:**
> ```sql
> SELECT Id, TenantId, CommissionRate, EffectiveCommissionRate
> FROM TenantStripeAccounts
> WHERE OnboardingStatus = 'Complete';
> ```
> `CommissionRate` is NULL = uses global. Non-null = override.

---

## PART 4: Run a Test Payment (The Core E2E Flow)

```mermaid
sequenceDiagram
    participant You
    participant Simulator
    participant Stripe
    participant SCRIPE

    You->>Simulator: Open localhost:3001
    You->>Simulator: Click "Subscribe to Professional" ($79)
    Simulator->>Stripe: Create Checkout Session<br/>application_fee_amount = $7.90 (10%)<br/>transfer_data.destination = acct_...
    Stripe->>You: Redirect to hosted checkout page
    You->>Stripe: Enter card 4242 4242 4242 4242
    Stripe->>Simulator: Redirect to /success?session_id=...
    Simulator->>You: Show breakdown: $79 gross / $7.90 fee / $71.10 net
    Stripe->>SCRIPE: POST /webhook (checkout.session.completed)
    SCRIPE->>SCRIPE: Record PlatformCommission row
    Stripe->>Simulator: POST /webhook (same events)
    Simulator->>You: Dashboard shows events live
```

### Step-by-step:

1. Open **http://localhost:3001**

2. Verify the **revenue split preview** is visible on each plan card:
   - Starter ($29): Platform fee = $2.90 | Tenant receives = $26.10
   - Professional ($79): Platform fee = $7.90 | Tenant receives = $71.10
   - Enterprise ($199): Platform fee = $19.90 | Tenant receives = $179.10

3. Click **Subscribe to Professional**
   - You are redirected to `checkout.stripe.com`

4. Enter test card details:
   ```
   Card number:  4242 4242 4242 4242
   Expiry:       12/30  (any future date)
   CVC:          123    (any 3 digits)
   Name:         Test User
   ```

5. Click **Pay $79.00**

6. You land on the **Success page** (`/success?session_id=cs_test_...`)
   - Verify breakdown:
     - ✅ **Customer Paid (Gross):** $79.00
     - ✅ **Platform Commission (10%):** −$7.90
     - ✅ **Tenant Net Payout:** $71.10
   - Copy the **Payment Intent ID** (pi_test_...)

---

## PART 5: Verify the Commission Was Recorded in SCRIPE

### 5A — Database Query (most reliable)

```sql
-- Main commission record
SELECT
    Id,
    TenantId,
    GrossAmount / 100.0   AS GrossDollars,
    CommissionAmount / 100.0 AS FeeDollars,
    NetAmount / 100.0        AS NetDollars,
    CommissionRate,
    Status,
    StripePaymentIntentId,
    CreatedAt
FROM PlatformCommissions
ORDER BY CreatedAt DESC;
```

**Expected result:**
| Column | Expected Value |
|---|---|
| `GrossDollars` | 79.00 |
| `FeeDollars` | 7.90 |
| `NetDollars` | 71.10 |
| `CommissionRate` | 0.10 |
| `Status` | `Collected` |
| `StripePaymentIntentId` | `pi_test_...` (matches success page) |

### 5B — SCRIPE Admin UI

1. Go to `http://localhost:3000/entitlements/commissions`
2. Verify:
   - ✅ KPI cards show updated totals
   - ✅ The new transaction appears in the list
   - ✅ Status = `Collected`
   - ✅ Gross/Fee/Net match your calculation

### 5C — Client Simulator Dashboard

Open **http://localhost:3001/dashboard**
- ✅ **Commission Events** table has 1 row with $79.00 / $7.90 / $71.10
- ✅ **All Webhook Events** shows `checkout.session.completed` highlighted
- ✅ KPI row shows running totals

---

## PART 6: Tenant-Facing Payouts Page

This is what the tenant admin sees for their own commissions.

1. **As a tenant admin**, go to `http://localhost:3000/payouts`
2. Verify:
   - ✅ **Account Status Badge** = `Complete` (green)
   - ✅ **4 KPI Cards** are populated:
     - Total Gross = $79.00
     - Platform Fee = $7.90
     - Net Earnings = $71.10
     - Payouts Enabled = Yes
   - ✅ **Stripe Connect Account** card shows `acct_...` ID
   - ✅ **Commission History** table has 1 row

3. Test filtering:
   - Filter by `Status = Collected` → same row appears
   - Filter by `Status = Refunded` → empty state shows
   - Clear filter → row reappears

---

## PART 7: Test All Account States

```mermaid
stateDiagram-v2
    [*] --> NotOnboarded: Tenant has no Connect account
    NotOnboarded --> Pending: Account created, onboarding started
    Pending --> Complete: Stripe onboarding finished
    Complete --> Restricted: Stripe requires more info
    Restricted --> Complete: Info provided to Stripe
```

### Test each state:

| State | How to simulate | Expected UI |
|---|---|---|
| **Not Onboarded** | Use a tenant that has no account | Empty state card with "Connect Bank Account" button |
| **Pending** | Create account but don't complete onboarding | Account card shows "Continue Setup" + "Refresh Link" buttons |
| **Complete** | Complete full onboarding | Account card shows "Stripe Dashboard" button, all KPIs active |
| **Restricted** | In Stripe test mode: trigger restriction | Red alert banner "Action Required" appears in AccountStatusCard |

---

## PART 8: Test Declined / Failed Payments

1. Go to the simulator storefront
2. Click **Subscribe to Starter** ($29)
3. Use the **declined card**: `4000 0000 0000 0002`
4. Stripe shows "Your card was declined"
5. Click cancel → redirected to `/cancel`

**Verify:**
- ✅ No new row in `PlatformCommissions` table
- ✅ Dashboard shows no new commission event
- ✅ Webhook log shows `payment_intent.payment_failed` event (no `checkout.session.completed`)

---

## PART 9: Test 3D Secure Payment

1. Use card: `4000 0025 0000 3155`
2. Stripe shows a 3D Secure challenge
3. Click **Complete authentication**
4. Payment succeeds normally

**Verify:**
- ✅ Success page shows correct split
- ✅ `PlatformCommissions` row created with `Status = Collected`

---

## PART 10: Verify Webhook Events (What SCRIPE Processes)

Open **http://localhost:3001/dashboard** → All Webhook Events section

After a successful payment you should see ALL of these events, in order:

| Event | Meaning | Commission Action |
|---|---|---|
| `checkout.session.completed` | 🟢 Customer paid | ← **Creates PlatformCommission row** |
| `payment_intent.succeeded` | Payment intent confirmed | Informational |
| `charge.succeeded` | Actual charge captured | Informational |
| `transfer.created` | Money moved to tenant account | Informational |

> [!IMPORTANT]
> If `checkout.session.completed` appears in the simulator but NOT in SCRIPE's DB, the SCRIPE webhook listener (Terminal 4) is not running. Restart it:
> ```bash
> stripe listen --forward-connect-to http://localhost:5035/api/stripe-connect-webhooks
> ```

---

## PART 11: Commission Rate Override Testing

### Test global vs per-tenant rate:

1. **Set global rate to 10%** → Buy $79 plan → Verify fee = $7.90
2. **Set per-tenant override to 20%** → Buy $79 plan → Verify fee = $15.80
3. **Remove override** → Buy $79 plan → Verify fee = $7.90 again

**DB verification:**
```sql
-- Check which rate was applied to each transaction
SELECT
    StripePaymentIntentId,
    CommissionRate * 100 AS RatePercent,
    GrossAmount / 100.0  AS Gross,
    CommissionAmount / 100.0 AS Fee,
    CreatedAt
FROM PlatformCommissions
ORDER BY CreatedAt DESC;
```

---

## PART 12: Run Multiple Payments (Load Test)

1. Buy all 3 plans in sequence
2. Open dashboard → verify 3 rows in commission events
3. Verify KPI totals:
   - Expected Gross: $29 + $79 + $199 = **$307.00**
   - Expected Fee (10%): **$30.70**
   - Expected Net: **$276.30**

```sql
-- Verify aggregated totals
SELECT
    COUNT(*)                      AS TotalTransactions,
    SUM(GrossAmount) / 100.0      AS TotalGross,
    SUM(CommissionAmount) / 100.0 AS TotalFee,
    SUM(NetAmount) / 100.0        AS TotalNet
FROM PlatformCommissions
WHERE Status = 'Collected';
```

---

## PART 13: Admin Dashboard Verification

Go to `http://localhost:3000/entitlements/commissions`

| KPI Card | Expected |
|---|---|
| Total Commission | Sum of all `CommissionAmount` |
| Total Transactions | Count of `Collected` rows |
| Active Tenants | Count of distinct tenants with payments |
| Net Commission | After refunds |

Verify the **Top Tenants** section shows your test tenant.
Verify the **Trend chart** shows a spike for today's date.

---

## PART 14: Stripe Dashboard Cross-Check

Open **https://dashboard.stripe.com/test/payments**

1. Find your test payments by amount
2. Click on the $79 payment
3. Verify:
   - ✅ **Application fee:** $7.90
   - ✅ **Transfer:** $71.10 → `acct_...` (your tenant's account)
   - ✅ Payment status: `Succeeded`

Open **https://dashboard.stripe.com/test/connect/accounts**
- Find your test tenant's Express account
- Verify balance shows the transferred amount

---

## PART 15: Onboarding Link Tests

### Test "Refresh Link" button
1. Go to `/payouts` as tenant admin
2. Account is in `Pending` state
3. Click **Refresh Link**
4. A new Stripe onboarding tab opens
5. Verify a fresh link was generated (not the original expired one)

### Test "Stripe Dashboard" button
1. Account is in `Complete` state
2. Click **Stripe Dashboard** in AccountStatusCard
3. Verify you are redirected to Stripe Express dashboard (not the SCRIPE admin)
4. This is the tenant's own financial dashboard on Stripe

---

## Quick Reference: All Test Cards

| Card | Behavior |
|---|---|
| `4242 4242 4242 4242` | ✅ Always succeeds |
| `4000 0000 0000 0002` | ❌ Always declined |
| `4000 0025 0000 3155` | 🔐 3D Secure required |
| `4000 0000 0000 9995` | ❌ Insufficient funds |
| `4000 0000 0000 0069` | ❌ Expired card |

All: any future expiry · any CVC · any billing zip

---

## Troubleshooting

| Problem | Likely Cause | Fix |
|---|---|---|
| Simulator says "Not Configured" | `STRIPE_CONNECT_ACCOUNT_ID` not set | Copy `acct_...` from SCRIPE admin and restart simulator |
| Webhook signature failed | `STRIPE_WEBHOOK_SECRET` wrong | Re-copy `whsec_...` from `stripe listen` output |
| No DB row after payment | SCRIPE webhook listener not running | Start Terminal 4: `stripe listen --forward-connect-to localhost:5035/api/stripe-connect-webhooks` |
| Commission fee is wrong | Rate mismatch between simulator and SCRIPE | Set `COMMISSION_RATE` in `.env` to match SCRIPE's configured rate |
| PayoutsView shows empty | Tenant has no `TenantStripeAccount` record | Complete Step in Part 2 first |
| "System" tenant appears in selector | Backend filter not applied | Check `GetEligibleTenantsForConnectQueryHandler` — must exclude `ParentTenantId IS NULL` |

---

## PART 16: Platform Stripe Dashboard (System Admin)

> **Page:** `/entitlements/platform-stripe`
> **Permission required:** `platform_stripe.view`
> **Who can see it:** System admins with the permission assigned to their role

```mermaid
flowchart LR
    A["Login as System Admin"] --> B["Sidebar → Entitlements → Platform Stripe"]
    B --> C["Dashboard loads live Stripe data"]
    C --> D["Verify all 6 sections"]
```

### Prerequisites
- ✅ `Stripe:SecretKey` is set in `appsettings.json` (a `sk_test_...` or `sk_live_...` key)
- ✅ Permission `platform_stripe.view` is assigned to your admin's role
- ✅ Menu item "Platform Stripe" is seeded (re-seed if missing: truncate `MenuItems` + restart)

### Step-by-step:

1. **Login** as a **system admin** (super admin) at `http://localhost:3000/login`

2. **Navigate** → Sidebar → Entitlements → **Platform Stripe**
   - URL: `http://localhost:3000/entitlements/platform-stripe`

3. **Verify 6 sections load:**

| Section | What to verify |
|---------|---------------|
| **Account Info** (hero card) | Shows `acct_...` ID, business name, country, charges/payouts enabled badges |
| **Balance** | Available + Pending amounts (may be $0.00 in test mode — that's normal) |
| **Connect Summary** | Total Accounts, Active, Pending Onboarding, Disabled counts. **Commissions Earned** and **Commissions Pending** match DB |
| **Recent Transactions** | Up to 10 balance transactions with type, amount, fee, net, currency |
| **Recent Payouts** | Up to 5 payouts with status badges (paid/pending/in_transit) |
| **Quick Links** | 8 deep-links to Stripe Dashboard (should open `dashboard.stripe.com/test/...` in test mode) |

4. **Verify Connect Summary numbers match DB:**
   ```sql
   -- Total accounts
   SELECT COUNT(*) AS TotalAccounts FROM TenantStripeAccounts WHERE IsDeleted = 0;

   -- Active accounts (charges AND payouts enabled)
   SELECT COUNT(*) FROM TenantStripeAccounts
   WHERE ChargesEnabled = 1 AND PayoutsEnabled = 1 AND IsDeleted = 0;

   -- Commissions earned (Collected + PartiallyRefunded)
   SELECT SUM(CommissionAmount) / 100.0 AS Earned
   FROM PlatformCommissions
   WHERE Status IN ('Collected', 'PartiallyRefunded') AND IsDeleted = 0;

   -- Commissions pending
   SELECT SUM(CommissionAmount) / 100.0 AS Pending
   FROM PlatformCommissions
   WHERE Status = 'Pending' AND IsDeleted = 0;
   ```

5. **Test Quick Links:**
   - Click each of the 8 links → verify they open the correct Stripe Dashboard section
   - In test mode, URLs should contain `/test/` path segment

6. **Test error state:**
   - Temporarily set `Stripe:SecretKey` to an invalid value → restart backend
   - Reload the dashboard → should show **"Unable to load Stripe data"** error with a **Retry** button
   - Fix the key → restart → click Retry → data loads

> [!TIP]
> If the "Platform Stripe" menu item is missing from the sidebar, re-seed the database:
> ```bash
> scripe db seed --reset
> ```

---

## PART 17: My Subscription (Tenant Self-Service)

> **Page:** `/my-subscription`
> **Permission required:** None (any authenticated admin can view their own subscription)
> **Who can see it:** Tenant admins viewing their own tenant's subscription

```mermaid
flowchart LR
    A["Login as Tenant Admin\nor Impersonate a Tenant"] --> B["Navigate to /my-subscription"]
    B --> C{Has active subscription?}
    C -- Yes --> D["Shows subscription details:\nEdition, billing, dates, status"]
    C -- No --> E["Shows 'No Active Subscription'\nempty state"]
```

### Prerequisites
- ✅ A tenant exists with an assigned subscription (use `/entitlements/subscriptions` to assign one)
- ✅ Either login directly as a tenant admin, OR impersonate a tenant from the system admin

### Step-by-step:

1. **Login as tenant admin** or **impersonate** a tenant:
   - Direct: Login with tenant admin credentials
   - Impersonate: System Admin → Tenants → click a tenant → Impersonate

2. **Navigate** to `http://localhost:3000/my-subscription`

3. **Verify subscription card shows:**

| Field | Expected Value | How to verify in DB |
|-------|---------------|---------------------|
| **Edition Name** | e.g., "Professional", "Enterprise" | `SELECT e.Name FROM Editions e JOIN TenantSubscriptions s ON s.EditionId = e.Id WHERE s.TenantId = '<your-tenant-id>' AND s.Status IN ('Active', 'Trialing')` |
| **Status** | Active / Trialing | Badge with color (green = Active, blue = Trialing) |
| **Type** | Monthly / Yearly / Lifetime / Trial | Pill badge |
| **Start Date** | Date subscription started | Formatted date |
| **End Date** | Next renewal date (or "—" for Lifetime) | |
| **Currency + Amount** | e.g., "$99.00 USD" | `SELECT Currency, TotalAmount FROM TenantSubscriptions WHERE ...` |

4. **Verify conditional sections:**

| Section | When it appears | What to check |
|---------|----------------|---------------|
| **Promotion** | Only if `AppliedPromotionName` is not null | Shows promo name + discount percentage |
| **Stripe** | Only if `StripeSubscriptionId` is not null | Shows Stripe Customer ID and Subscription ID |
| **Refund** | Only if `RefundType` is not "None" | Shows refund amount, date, reason |
| **Downgrade Info** | Only if `IsDowngraded = true` | Shows previous edition name and downgrade date |
| **Grace Period** | Only if `GracePeriodEndsAt` is set | Shows grace period end date with warning |

5. **Test "No Subscription" state:**
   - Impersonate a tenant that has **no** active subscription
   - Page should show a clean **"No Active Subscription"** empty state
   - No error, no crash — just a friendly message

6. **Test Refresh button:**
   - Click the refresh icon in the page header
   - Data should reload (you'll see a brief spinner)

7. **DB cross-check query:**
   ```sql
   -- Full subscription details for a tenant
   SELECT
       s.Id,
       e.Name AS EditionName,
       s.Type, s.Status,
       s.StartDate, s.EndDate, s.TrialEndsAt,
       s.Currency, s.BaseAmount, s.TotalAmount,
       s.AppliedPromotionName, s.PromotionDiscount,
       s.RefundType, s.RefundAmount, s.RefundedAt,
       s.StripeCustomerId, s.StripeSubscriptionId,
       s.IsDowngraded, s.DowngradedAt
   FROM TenantSubscriptions s
   JOIN Editions e ON s.EditionId = e.Id
   WHERE s.TenantId = '<YOUR_TENANT_ID>'
     AND s.Status IN ('Active', 'Trialing')
     AND s.IsDeleted = 0;
   ```

> [!IMPORTANT]
> The `appliedPromotionName` field in the JSON response maps to `AppliedPromotionName` in the DB.
> If you see the promo section empty despite having a value in the DB, clear browser cache and reload.

---

## Updated Troubleshooting (Parts 16-17)

| Problem | Likely Cause | Fix |
|---|---|---|
| Platform Stripe page shows "Unable to load" | `Stripe:SecretKey` not configured or invalid | Set a valid `sk_test_...` key in `appsettings.json` and restart backend |
| Platform Stripe menu not visible in sidebar | Permission not assigned or menu not seeded | Run `scripe db seed --reset` then re-assign `platform_stripe.view` to your role |
| "Commissions Pending" shows $0 but has pending commissions | Stale cache | Refresh the page; data fetches fresh on each load (30s stale time) |
| My Subscription shows "No Active Subscription" | Tenant has no Active/Trialing subscription | Assign an edition via `/entitlements/subscriptions` → Assign |
| My Subscription shows empty promo section | `AppliedPromotionName` is null in DB | This is correct — promo section only appears when a promotion was applied |
| Platform Stripe shows $0 balance | Test mode Stripe account has no balance | Make test payments through the simulator first (Part 4) |
