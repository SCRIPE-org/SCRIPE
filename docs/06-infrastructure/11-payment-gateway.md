# Payment Gateway Setup Guide

This guide explains how to configure payment processing in NEXORA. The platform uses a **Strategy Pattern** that supports multiple payment providers (Stripe, PayPal, Paymob, Manual) and can be switched via configuration without code changes.

---

## Architecture Overview

```
IPaymentGateway (Core.Application — provider-agnostic interface)
├── StripePaymentGateway   ← Default, fully implemented
├── PayPalPaymentGateway   ← Stub, ready for implementation  
├── PaymobPaymentGateway   ← Stub, ready for implementation
└── ManualPaymentGateway   ← Offline billing fallback

IPaymentGatewayFactory → Resolves the active provider from config
```

### Two-Tier Billing System

| Tier | Flow | Provider |
|------|------|----------|
| **Tier 1** | Platform → Tenant (edition subscriptions) | `IPaymentGateway` |
| **Tier 2** | Tenant → End-User (SaaS billing via Stripe Connect) | `IConnectedAccountService` |

---

## Quick Start: Stripe (Default)

### 1. Get API Keys

1. Create a Stripe account at [dashboard.stripe.com](https://dashboard.stripe.com)
2. Navigate to **Developers** → **API Keys**
3. Copy: Secret Key (`sk_test_...`) and Publishable Key (`pk_test_...`)
4. Create a webhook endpoint pointing to `https://yourdomain.com/api/webhooks/stripe`
5. Copy the **Webhook Signing Secret** (`whsec_...`)

### 2. Configure `appsettings.json`

```json
{
  "Payment": {
    "Provider": "Stripe",
    "PlatformFeePercent": 10,
    "EnableTax": false,
    "SupportedCurrencies": ["usd", "eur", "gbp", "egp"],
    "Stripe": {
      "SecretKey": "sk_test_YOUR_KEY",
      "PublishableKey": "pk_test_YOUR_KEY",
      "WebhookSecret": "whsec_YOUR_SECRET",
      "EnableTax": false,
      "EnableConnect": true
    }
  }
}
```

### 3. Sync Editions to Stripe Products

When creating editions in the admin, NEXORA automatically syncs them as Stripe Products and Prices via `SyncProductAsync` and `SyncPriceAsync`.

### 4. Test with Stripe Test Cards

| Card Number | Result |
|---|---|
| `4242 4242 4242 4242` | Payment succeeds |
| `4000 0000 0000 0002` | Payment declined |
| `4000 0025 0000 3155` | 3D Secure required |
| `4000 0000 0000 9995` | Insufficient funds |

---

## Switching to PayPal

### 1. Configure

```json
{
  "Payment": {
    "Provider": "PayPal",
    "PayPal": {
      "ClientId": "YOUR_CLIENT_ID",
      "ClientSecret": "YOUR_CLIENT_SECRET",
      "UseSandbox": true,
      "WebhookId": "YOUR_WEBHOOK_ID"
    }
  }
}
```

### 2. Status
PayPal gateway is a **stub** — all methods have `NotImplementedException` with API documentation links. To implement:

1. Install NuGet: `PayPalCheckoutSdk`
2. Implement each method following the API docs referenced in comments
3. Rebuild: `nexora build backend`

---

## Switching to Paymob (MENA Region)

### 1. Configure

```json
{
  "Payment": {
    "Provider": "Paymob",
    "Paymob": {
      "ApiKey": "YOUR_API_KEY",
      "CardIntegrationId": "YOUR_CARD_INTEGRATION_ID",
      "WalletIntegrationId": "YOUR_WALLET_ID",
      "HmacSecret": "YOUR_HMAC_SECRET",
      "IframeId": "YOUR_IFRAME_ID"
    }
  }
}
```

### 2. Status
Paymob gateway is a **stub** — ready for implementation using Paymob Accept API.

---

## Manual/Offline Billing

For self-hosted deployments without payment processing:

```json
{
  "Payment": {
    "Provider": "Manual"
  }
}
```

Subscriptions are managed by platform administrators. All `IPaymentGateway` calls return stub results.

---

## Adding a New Payment Provider

### Step 1: Add Enum Value

```csharp
// Core.Application/Abstractions/Payment/PaymentProvider.cs
public enum PaymentProvider
{
    // ... existing values ...
    MyProvider = 10,
}
```

### Step 2: Add Settings

```csharp
// Core.Application/Abstractions/Payment/PaymentSettings.cs
public class PaymentSettings
{
    // ... existing settings ...
    public MyProviderSettings MyProvider { get; set; } = new();
}

public class MyProviderSettings
{
    public string ApiKey { get; set; } = string.Empty;
    // ... provider-specific settings ...
}
```

### Step 3: Implement IPaymentGateway

```csharp
// Entitlements.Infrastructure/Services/MyProviderGateway.cs
public class MyProviderGateway : IPaymentGateway
{
    // Implement all interface methods
}
```

### Step 4: Register in DI

```csharp
// Entitlements.Infrastructure/DependencyInjection.cs
services.AddKeyedScoped<IPaymentGateway, MyProviderGateway>(
    nameof(PaymentProvider.MyProvider));
```

### Step 5: Add Webhook Endpoint

```csharp
// Host/API/Controllers/Entitlements/MyProviderWebhooksController.cs
[Route("api/webhooks/myprovider")]
public class MyProviderWebhooksController : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> HandleWebhook(...)
}
```

### Step 6: Build and Test

```bash
nexora build backend   # Must be 0 errors
```

---

## Webhook Security

All webhook endpoints MUST:

1. **Verify signatures** — never process unverified payloads
2. **Return 200 quickly** — before processing (async processing recommended)
3. **Be idempotent** — handle duplicate deliveries
4. **Use raw body** — don't parse JSON before signature verification

### Webhook Endpoints

| Provider | Endpoint | Verification |
|---|---|---|
| Stripe | `POST /api/webhooks/stripe` | HMAC-SHA256 via `Stripe-Signature` header |
| PayPal | `POST /api/webhooks/paypal` | REST API verification call |
| Paymob | `POST /api/webhooks/paymob` | HMAC-SHA512 of specific fields |

---

## Production Deployment Checklist

- [ ] Use **production** API keys (NOT test keys)
- [ ] Configure **webhook secret** for signature verification
- [ ] Set `WebhookBaseUrl` if behind a load balancer
- [ ] Configure `SupportedCurrencies` for your region
- [ ] Set appropriate `PlatformFeePercent`
- [ ] Test with provider's test mode before going live
- [ ] Enable `EnableTax` if required by jurisdiction
- [ ] Configure Stripe Connect if tenants collect payments (`EnableConnect: true`)
