---
title: "Invoices & Revenue"
description: "Invoice entity lifecycle, PaymentTransaction tracking, revenue dashboard (MRR/ARR/Churn), multi-currency support, and export formats."
category: "modules"
order: 7
last_updated: "2026-04-18"
lang: "en"
slug: "modules/invoices"
health_score: 85
health_grade: "Excellent"
---

# Invoices & Revenue

Invoice entity lifecycle, PaymentTransaction tracking, revenue dashboard (MRR/ARR/Churn), multi-currency support, and export formats.

The invoicing system tracks every payment event as an immutable Invoice record with one or more InvoiceLineItems and a corresponding PaymentTransaction. Invoices are created automatically by the Stripe webhook handler on successful payments. The revenue dashboard aggregates invoice data into MRR, ARR, churn rate, and edition-level analytics.

## Invoice Entity

An Invoice represents a billing event for a tenant. It is created by the Stripe webhook handler when a payment succeeds or a subscription renews.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | Tenant this invoice belongs to |
| SubscriptionId | Guid? | Linked TenantSubscription (nullable for manual invoices) |
| InvoiceNumber | string | Auto-incremented: INV-YYYY-NNNNN |
| Currency | Currency | ISO currency code (USD, EUR, SAR, etc.) |
| SubTotal | decimal(18,2) | Pre-discount amount |
| DiscountAmount | decimal(18,2) | Promotion discount applied |
| TaxAmount | decimal(18,2) | Tax charged (if applicable) |
| Total | decimal(18,2) | Final amount billed |
| ExchangeRateToUsd | decimal(18,6) | Exchange rate at billing time |
| TotalAmountUsd | decimal(18,2) | Total normalized to USD |
| Status | InvoiceStatus | Draft | Pending | Paid | Void | Refunded |
| DueDate | DateTime | Payment due date |
| PaidAt | DateTime? | When the invoice was paid |
| StripeInvoiceId | string? | Stripe invoice ID for idempotency |
| PdfUrl | string? | Generated PDF file path |
| Notes | string? | Optional admin notes |

> [!NOTE]
> StripeInvoiceId is used for idempotency — the webhook handler checks this field before creating a new invoice. InvoiceNumber follows the pattern INV-YYYY-NNNNN (auto-incremented per tenant).

## Invoice Line Items

Each Invoice contains one or more InvoiceLineItems. A line item represents a single billable unit — typically the subscription price for a billing cycle, a promo discount, or a manual adjustment.

| Field | Type | Description |
| --- | --- | --- |
| Description | string | Human-readable line item label |
| Quantity | int | Number of units (usually 1) |
| UnitPrice | decimal(18,2) | Price per unit |
| Total | decimal(18,2) | Quantity × UnitPrice |
| Type | LineItemType | Subscription | Discount | Tax | Adjustment |

## PaymentTransaction Entity

A PaymentTransaction records the raw payment event from the gateway. It is linked to an Invoice and captures the gateway-specific transaction ID, the exact amount charged, the currency, and the processing status.

| Field | Type | Description |
| --- | --- | --- |
| InvoiceId | Guid | Linked invoice |
| TenantId | Guid | Tenant that was charged |
| Gateway | PaymentGateway | Stripe | PayPal | Paymob | Manual |
| GatewayTransactionId | string | Stripe Payment Intent ID or Charge ID |
| Amount | decimal(18,2) | Amount charged |
| Currency | Currency | Currency of the charge |
| Status | TransactionStatus | Pending | Succeeded | Failed | Refunded |
| FailureReason | string? | Gateway failure message |
| GatewayResponse | string? | Full JSON response (for debugging) |
| ProcessedAt | DateTime? | When the payment was processed |
| RefundedAt | DateTime? | When the refund was processed |

## Invoice Status Lifecycle

Invoices move through a linear lifecycle from creation to settlement or cancellation.

```mermaid
graph LR
    draft["Draft"]
    pending{{"Pending"}}
    paid(["Paid"])
    void["Void"]
    refunded["Refunded"]
    draft -->|"issued"| pending
    pending -->|"payment succeeds"| paid
    pending -->|"cancelled"| void
    paid -->|"charge.refunded"| refunded
```

## Invoice Numbering

Invoice numbers follow the pattern INV-YYYY-NNNNN. The sequence is maintained per-tenant using IgnoreQueryFilters() to ensure soft-deleted invoices are included in the sequence count, preventing gaps in numbering for audit purposes.

## Revenue Dashboard

The billing dashboard aggregates invoice data into 8 key performance indicators. It is accessible at GET /api/v1/billing/dashboard and requires the billing.view permission.

### Dashboard KPIs

The dashboard provides the following metrics, all computed from the Invoice and TenantSubscription tables:

- modules.invoices.metric1
- modules.invoices.metric2
- modules.invoices.metric3
- modules.invoices.metric4
- modules.invoices.metric5
- modules.invoices.metric6
- modules.invoices.metric7
- modules.invoices.metric8

## Multi-Currency Support

NEXORA supports 28 Stripe-supported currencies. Each Invoice stores the Currency (ISO code), SubTotal, DiscountAmount, TaxAmount, and Total in the original currency. ExchangeRateToUsd and TotalAmountUsd fields normalize amounts for consistent USD-based reporting across all currencies.

| Currency Group | Examples | Stripe Handling |
| --- | --- | --- |
| Standard (×100 to cents) | USD, EUR, GBP, SAR, AED, EGP | Amount multiplied by 100 |
| Zero-decimal | JPY, KWD, BHD | Amount passed as-is |
| 3-decimal | OMR, TND | Amount multiplied by 1000 |

## Export Formats

The subscription export system (GET /api/v1/subscriptions/export) generates comprehensive reports in three formats.

- modules.invoices.exportCsv
- modules.invoices.exportExcel
- modules.invoices.exportPdf

## API Endpoints

Invoice endpoints are exposed through the InvoicesController and the BillingController:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/invoices` | List invoices with pagination and filters (status, tenant, date range) | JWT | `billing.view` |
| `GET` | `/api/v1/invoices/{id}` | Get invoice details including line items | JWT | `billing.view` |
| `GET` | `/api/v1/invoices/{id}/pdf` | Download invoice as PDF | JWT | `billing.view` |
| `GET` | `/api/v1/billing/dashboard` | Get revenue dashboard (MRR, ARR, churn, trends) | JWT | `billing.view` |
| `GET` | `/api/v1/subscriptions/export` | Export subscriptions as CSV, Excel, or PDF | JWT | `billing.export` |

---

## See Also

- [Billing Engine](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [Subscriptions](../../technical-docs/09-modules/entitlements)

