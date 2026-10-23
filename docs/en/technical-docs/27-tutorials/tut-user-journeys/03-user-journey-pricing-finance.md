# Pricing & Finance Journey

Master class in configuring dynamic surge pricing matrices, payment gateway processing, and double-entry ledger bookkeeping.

Follow financial operations from demand-driven tariff rate calculations to reconciliation across multi-currency chart of accounts.

> [!TIP]
> **Double-Entry Guarantee**
> 
> Every ledger transaction strictly enforces debits equaling credits with zero round-off floating point errors.

## Step 1: Dynamic Rate Rules & Surge Configuration

Establish peak-hour multipliers, weekend surcharge tables, and member discount tiers.

## Step 2: Checkout & Payment Intent Creation

Initiate secure payment sessions via Stripe, Fawry, or HyperPay with cryptographic signature verification.

<!-- Rate Card Definition (POST /api/v1/pricing/rate-cards) -->
```json
{
  "name": "Standard Prime-Time Rate Card",
  "resourceKind": "Court.Tennis",
  "baseHourlyRate": 75.00,
  "currency": "USD",
  "modifiers": [
    {
      "name": "Peak Evening Surcharge",
      "type": "Percentage",
      "value": 25.0,
      "conditions": {
        "daysOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday"],
        "startTime": "18:00",
        "endTime": "22:00"
      }
    },
    {
      "name": "Member Tier Discount",
      "type": "Percentage",
      "value": -15.0,
      "conditions": {
        "customerTier": "GoldMember"
      }
    }
  ]
}
```

## Step 3: Webhook Ingestion & Transaction Confirmation

Handle asynchronous payment provider webhooks idempotently using the transactional outbox pattern.

## Step 4: Double-Entry Ledger Posting

Automatically post balanced debit and credit journal entries to revenue, tax, and accounts receivable accounts.

## Step 5: Automated Invoicing & VAT Compliance

Emit ZATCA-compliant electronic tax invoices with embedded QR cryptographic digests and audit tracking.

<!-- Double-Entry Transaction Balance Sheet -->
```text
Transaction: TX-2026-8812 (Reservation Confirmation)
├── Debit:  Accounts Receivable (Asset 1100)        $93.75
└── Credit: Venue Booking Revenue (Revenue 4100)    $85.23
└── Credit: Sales Tax Payable (Liability 2200)       $8.52
─────────────────────────────────────────────────────────────
SUM DEBITS = $93.75 | SUM CREDITS = $93.75 (BALANCED: OK)
```

---

## See Also

- [Catalog & Dynamic Pricing Engine](../../technical-docs/06-module-catalog-pricing)
- [Finance & Payment Settlement](../../technical-docs/07-module-finance)
- [Venue Booking Journey](../../technical-docs/27-tutorials/tut-user-journeys)

