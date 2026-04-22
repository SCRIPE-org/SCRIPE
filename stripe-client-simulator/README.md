# NEXORA Stripe Connect — Client Simulator

A standalone Node.js/Express storefront for end-to-end testing of the Stripe Connect revenue-split flow.
No Stripe Dashboard product setup required — it creates products dynamically.

---

## Quick Start

### 1. Install dependencies
```bash
cd stripe-client-simulator
npm install
```

### 2. Configure `.env`
```bash
cp .env.example .env
```

Edit `.env` and fill in:

| Variable | How to get it |
|---|---|
| `STRIPE_SECRET_KEY` | Stripe Dashboard → Developers → API Keys → Secret key (`sk_test_...`) |
| `STRIPE_CONNECT_ACCOUNT_ID` | NEXORA Admin → Stripe Connect → Select tenant → copy `acct_...` |
| `STRIPE_WEBHOOK_SECRET` | Output of `stripe listen ...` command below |
| `COMMISSION_RATE` | Must match the rate configured in NEXORA for the tenant (e.g. `0.10`) |
| `TENANT_NAME` | Display name for the storefront (e.g. `Acme Corp`) |

### 3. Start Stripe CLI webhook forwarding (two terminals)

**Terminal A — Forward to this simulator:**
```bash
stripe listen --forward-to http://localhost:3001/webhook
```
Copy the `whsec_...` output and paste it into `STRIPE_WEBHOOK_SECRET` in your `.env`.

**Terminal B — Forward Connect events to NEXORA backend:**
```bash
stripe listen --forward-connect-to http://localhost:5035/api/v1/stripe-connect-webhooks
```

### 4. Start the simulator
```bash
# Development (auto-restart on file changes)
npm run dev

# Production
npm start
```

Open **http://localhost:3001**

---

## Pages

| URL | Purpose |
|---|---|
| `http://localhost:3001` | Tenant storefront with 3 subscription plans |
| `http://localhost:3001/dashboard` | Live webhook event inspector + KPIs |
| `http://localhost:3001/success?session_id=...` | Post-payment confirmation + revenue split |
| `http://localhost:3001/cancel` | Cancellation page |
| `http://localhost:3001/webhook` | Stripe webhook receiver (POST only) |

---

## Full E2E Test Flow

1. **Onboard a tenant** via NEXORA Admin → Stripe Connect → Create Account
2. Copy the tenant's `acct_...` into `.env` as `STRIPE_CONNECT_ACCOUNT_ID`
3. Start both Stripe CLI listeners and the simulator
4. Open the storefront at `http://localhost:3001`
5. Click **Subscribe** on any plan
6. At the Stripe Checkout page, use test card: `4242 4242 4242 4242` · any future date · any CVC
7. You are redirected to `/success` — verify the revenue split breakdown
8. Check the **Dashboard** at `/dashboard` for the webhook event log
9. Verify in the NEXORA database:

```sql
SELECT Id, TenantId, GrossAmount, CommissionAmount, NetAmount, Status, CreatedAt
FROM PlatformCommissions
ORDER BY CreatedAt DESC;
```

Expected: `Status = 'Collected'`, amounts match the split shown on the success page.

---

## Revenue Split Logic

For a **$79 Professional plan** with **10% commission**:

| | Amount |
|---|---|
| Customer pays (gross) | $79.00 |
| Platform commission (10%) | −$7.90 |
| Tenant receives (net) | $71.10 |

This is implemented via `application_fee_amount` on the Stripe Checkout session,
with `transfer_data.destination = acct_...` for automatic tenant payout.

---

## Test Cards

| Card number | Scenario |
|---|---|
| `4242 4242 4242 4242` | Successful payment |
| `4000 0000 0000 0002` | Card declined |
| `4000 0025 0000 3155` | 3D Secure required |

All cards: any future expiry, any 3-digit CVC, any postal code.

---

## Architecture

```
stripe-client-simulator/
├── server.js           # Express entry point
├── routes/
│   ├── index.js        # GET  /           — storefront home
│   ├── checkout.js     # POST /checkout   — create Stripe session
│   ├── success.js      # GET  /success    — post-payment page
│   ├── cancel.js       # GET  /cancel     — cancellation page
│   ├── webhook.js      # POST /webhook    — Stripe event receiver
│   └── dashboard.js    # GET  /dashboard  — live event inspector
├── views/              # EJS templates (premium dark UI)
│   ├── home.ejs
│   ├── success.ejs
│   ├── cancel.ejs
│   └── dashboard.ejs
└── public/
    └── style.css       # Design system (dark glassmorphism)
```
