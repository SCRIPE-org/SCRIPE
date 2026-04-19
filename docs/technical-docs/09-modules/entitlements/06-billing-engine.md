---
title: "Billing Engine"
description: "Stripe-powered payment processing with self-service checkout, payment links, customer portal, and webhook-driven state synchronization."
category: "modules"
order: 6
last_updated: "2026-04-18"
---

# Billing Engine

Stripe-powered payment processing with self-service checkout, payment links, customer portal, and webhook-driven state synchronization.

The Billing Engine integrates Stripe into NEXORA's subscription lifecycle. It provides three subscription modes: Self-Service (tenant picks a plan and pays via Stripe Checkout), Contact Sales (admin generates a payment link for enterprise deals), and Manual Assignment (admin assigns a plan and skips payment for partners or internal tenants). All payment events are synchronized via Stripe webhooks.

## IPaymentGateway Abstraction

The payment system is built on an IPaymentGateway interface in Core.Application. This abstraction allows swapping payment providers (Stripe → PayPal → Paymob) without touching business logic. Only the Stripe implementation is currently active.

<!-- Core.Application/Abstractions/Payment/IPaymentGateway.cs -->
```csharp
public interface IPaymentGateway
{
    Task<CreateCheckoutSessionResult> CreateCheckoutSessionAsync(CreateCheckoutSessionRequest request);
    Task<CreatePaymentLinkResult> CreatePaymentLinkAsync(CreatePaymentLinkRequest request);
    Task<CreatePortalSessionResult> CreatePortalSessionAsync(string customerId, string returnUrl);
    Task<CancelSubscriptionResult> CancelSubscriptionAsync(string subscriptionId, bool cancelAtPeriodEnd);
}
```

## Three Subscription Modes

Every tenant onboarding follows one of three paths. The mode is chosen by whether the edition has IsSelfServiceEnabled or IsContactSalesOnly set.

### Self-Service (Automated)

The tenant selects an edition and billing cycle in the admin panel. NEXORA creates a Stripe Checkout Session, sets TenantSubscription to PendingPayment, and redirects the tenant to Stripe's hosted checkout page. On successful payment, the checkout.session.completed webhook fires and NEXORA activates the subscription automatically.

**Flow Description:**

- Tenant selects edition + billing cycle ➔ POST /billing/checkout-session
- POST /billing/checkout-session ➔ Stripe Checkout Session created
- Stripe Checkout Session created ➔ TenantSubscription → PendingPayment
- TenantSubscription → PendingPayment ➔ Tenant redirected to Stripe Checkout
- Tenant redirected to Stripe Checkout ➔ checkout.session.completed webhook
- checkout.session.completed webhook ➔ HMAC signature verified
- HMAC signature verified ➔ TenantSubscription → Active ✅

```mermaid
graph TD
    A["Tenant selects edition + billing cycle"]
    B["POST /billing/checkout-session"]
    C["Stripe Checkout Session created"]
    D["TenantSubscription → PendingPayment"]
    E["Tenant redirected to Stripe Checkout"]
    F["checkout.session.completed webhook"]
    G["HMAC signature verified"]
    H["TenantSubscription → Active ✅"]
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

### Contact Sales (Admin-Assisted)

For enterprise or custom-priced deals, the admin creates a subscription with a payment link. NEXORA calls Stripe to create a Payment Link, returns the URL to the admin, who sends it to the client. The same webhook flow activates the subscription once the client pays.

**Flow Description:**

- Admin negotiates deal with client ➔ POST /billing/payment-link
- POST /billing/payment-link ➔ Stripe Payment Link created
- Stripe Payment Link created ➔ Admin sends URL to client
- Admin sends URL to client ➔ Client pays via Stripe
- Client pays via Stripe ➔ Same webhook flow as self-service

```mermaid
graph TD
    A["Admin negotiates deal with client"]
    B["POST /billing/payment-link"]
    C["Stripe Payment Link created"]
    D["Admin sends URL to client"]
    E["Client pays via Stripe"]
    F["Same webhook flow as self-service"]
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

### Manual Assignment (Skip Payment)

For partners, internal accounts, or free trials, the admin assigns an edition directly. No Stripe interaction occurs — the subscription is set to Active immediately. Use this for Free editions, internal tenants, or manually negotiated deals.

```http
POST /api/v1/subscriptions/assign
Authorization: Bearer <admin-jwt>

{
  "tenantId": "encrypted-id",
  "editionId": "encrypted-id",
  "subscriptionType": "Monthly",
  "currency": "USD"
  // No Stripe interaction — instant activation
}
```

## Stripe Webhook Handler

The StripeWebhooksController at POST /api/stripe-webhooks receives all Stripe events. It verifies the HMAC-SHA256 signature using the webhook secret, then dispatches to ProcessStripeWebhookCommandHandler which handles 7 event types:

| Event Type | Handler Action |
| --- | --- |
| checkout.session.completed | Activate subscription, create Invoice + PaymentTransaction |
| invoice.paid | Record renewal payment, create new subscription row |
| invoice.payment_failed | Move to PastDue, start dunning, send warning email |
| customer.subscription.updated | Sync status (active/past_due/canceled/unpaid) |
| customer.subscription.deleted | Cancel subscription, trigger fallback edition |
| charge.refunded | Create refund record, void invoice |
| payment_intent.succeeded | Record successful payment intent |

> [!TIP]
> All webhook handlers are idempotent — processing the same event twice has no side effects. The StripeInvoiceId and StripeSessionId fields are checked before creating new records. This protects against Stripe's at-least-once delivery guarantee.

## Idempotency

All webhook handlers are idempotent — processing the same event twice has no side effects. The StripeInvoiceId and StripeSessionId fields are checked before creating new records. This protects against Stripe's at-least-once delivery guarantee.

## Configuration

Stripe is configured in appsettings.json under the Stripe section. Use test keys for development and production keys for live deployments.

<!-- appsettings.json -->
```json
{
  "Stripe": {
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_...",
    "SuccessUrl": "https://app.nexora.io/billing/success",
    "CancelUrl": "https://app.nexora.io/billing/cancel"
  }
}
```

## Stripe Customer Portal

Once a tenant has an active subscription, they can manage billing via Stripe's hosted Customer Portal. NEXORA creates a portal session and redirects the tenant to Stripe's page where they can update their card, view invoice history, download invoices as PDF, and cancel their subscription.

## Edition Self-Service Fields

Two fields on the Edition entity control which payment mode is available: IsSelfServiceEnabled (tenant can check out without contacting sales) and IsContactSalesOnly (the Checkout button shows 'Contact Sales' and triggers the payment link flow instead).

| Field | Type | Effect |
| --- | --- | --- |
| IsSelfServiceEnabled | bool | true = tenant can self-checkout. false = must contact sales. |
| IsContactSalesOnly | bool | true = checkout button triggers payment link flow, not checkout session. |

## Zero-Decimal Currency Handling

NEXORA includes a CurrencyHelper that correctly converts amounts for Stripe's zero-decimal currencies (JPY, KWD, BHD, etc.). Regular currencies (USD, EUR, SAR, etc.) are multiplied by 100 to convert to cents. Zero-decimal currencies are passed as-is.

## API Endpoints

The BillingController exposes 5 endpoints under /api/v1/billing:

| Method | Endpoint | Description | Auth | Permission |
|---|---|---|---|---|
| `POST` | `/api/v1/billing/tenants/{id}/checkout-session` | Create Stripe Checkout Session (self-service payment) | Public | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/payment-link` | Generate Stripe Payment Link (Contact Sales flow) | Public | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/portal-session` | Create Stripe Customer Portal session (billing self-management) | Public | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/cancel-stripe` | Cancel Stripe subscription (immediate or at period end) | Public | `billing.manage` |
| `GET` | `/api/v1/billing/dashboard` | Get revenue dashboard (MRR, ARR, churn, trends) | Public | `billing.view` |
| `POST` | `/api/stripe-webhooks` | Stripe webhook receiver — no auth, HMAC-verified | Public | `None` |

