# Marketplace Financials

Marketplace purchase processing, balance calculation, and developer payouts.

The financial subsystem tracks listing purchases, manages developer balances, collects platform commission, and schedules payouts.

## Financial Endpoints

Marketplace financials are handled by AppFinancialsController and automated background tasks.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | Retrieve developer balance, total earnings, and unpaid balance | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | List payout history for the logged developer | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | Trigger a manual payout request for unpaid earnings | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | Admin endpoint to run batch payout processing | AdminOnly | `marketplace.financials.process_payouts` |

## Payout Processing Workflow

Payout processing clears earnings and payouts securely.

### Step 1: Transaction Recording

When a tenant purchases an app, a purchase ledger record is created. Platform commission is split, and the remainder is credited to the developer's balance.

### Step 2: Payout Batching

The PayoutBatchJob runs on schedule to collect all approved payout requests and aggregate them into a settlement batch.

### Step 3: Settlement Clearing

Payments are processed via Stripe Connect, transferring settled balances to the developer's bank account, and resetting the unpaid balance.

---

## See Also

- [Marketplace Overview](../../technical-docs/09-modules/marketplace)
- [App Catalog](../../technical-docs/09-modules/marketplace)
- [App Submissions](../../technical-docs/09-modules/marketplace)

