# Phase 2: Revenue Engine — Implementation Plan (FINAL)

> **Skills Loaded:** `stripe-integration` · `payment-integration` · `architect-review` · `dotnet-backend` · `database-architect` · `security-audit` · `code-reviewer` · `saas-multi-tenant` · `api-security-best-practices` · `event-sourcing-architect`

---

## Overview

Phase 2 transforms NEXORA into an **enterprise-grade, Shopify-tier billing platform** that enables:

1. **Platform → Tenant billing** (Stripe Checkout + hosted invoices + branded PDFs)
2. **Tenant → End-User billing** (Stripe Connect for online payments + Admin-Only for manual assignment)
3. **Full hybrid flexibility** — tenants choose their payment model per plan

| Track | Focus | Gaps | Scope |
|---|---|---|---|
| **2A — Billing & Payments** | Platform collects from tenants | 2.1–2.7 | Stripe Checkout, Invoices, Dunning, Tax, Metering |
| **2B — User Subscription Engine** | Tenants monetize their end-users | 2.8–2.13 | Stripe Connect + Admin-Only + Feature Enforcement |

---

## Resolved Decisions

| # | Question | Decision |
|---|---|---|
| ✅ Q1 | Stripe Account | **Confirmed** — Config placeholders with `CHANGE_ME` values. User fills keys. |
| ✅ Q2 | Track B Scope | **Full implementation** — All 13 gaps (2.1–2.13), nothing deferred |
| ✅ Q3 | User Payments | **Option C (Full Hybrid)** — Complete Stripe Connect (online) + Complete Admin-Only (offline). Tenant chooses per-plan. |
| ✅ Q4 | Invoice PDFs | **Both** — Stripe hosted invoices (quick access) + Server-generated branded PDFs (Scriban + QuestPDF) |

---

## What Already Exists (Leverage Points)

| Component | Status | Details |
|---|---|---|
| `TenantSubscription` entity | ✅ Complete | Full lifecycle, pricing fields, refund tracking, concurrency stamp |
| `Edition` + `EditionPrice` | ✅ Complete | Multi-currency pricing, billing cycles, trial config |
| `EditionPromotion` | ✅ Complete | Stripe-style coupon + promo code pattern |
| `SubscriptionCommandHandlers` | ✅ Complete | 2000+ LOC, full state machine |
| `IFeatureChecker` | ✅ Complete | Core abstraction with NoOp fallback |
| `ICurrencyExchangeService` | ✅ Complete | FX conversion service |
| `WebhookService` | ✅ Complete | HMAC-SHA256 signed webhooks |
| Frontend Entitlements module | ✅ Complete | DI, repositories, views |

---

## Architecture: The Full Picture

```mermaid
graph TB
    subgraph "Platform Level (Tier 1)"
        PA["Platform Admin"] --> EC["Editions Controller"]
        EC --> SPG["StripePaymentGateway"]
        SPG --> SA["Stripe API"]
        SA --> WH1["Webhook: invoice.paid"]
        WH1 --> SWH["StripeWebhookHandler"]
        SWH --> SM["Subscription State Machine"]
        SM --> INV["Invoice Generator"]
        SM --> DUN["Dunning Engine"]
        SM --> FE["Feature Enforcer"]
    end

    subgraph "Tenant Level (Tier 2 — Hybrid)"
        TA["Tenant Admin"] --> TPB["Plan Builder"]
        TPB --> TPC["TenantPlansController"]

        subgraph "Option A: Stripe Connect"
            EU1["End-User"] --> UCO["User Checkout"]
            UCO --> SC["Stripe Connect"]
            SC --> TAcc["Tenant Stripe Account"]
            TAcc --> COM["Commission Engine"]
            COM --> PLAT["Platform Revenue"]
        end

        subgraph "Option B: Admin-Only"
            TA2["Tenant Admin"] --> ASN["Assign Plan UI"]
            ASN --> UPC["UserPlanController"]
            UPC --> USub["UserSubscription"]
        end

        TPC --> UFB["UserFeatureCheckBehavior"]
        UFB --> MT["Metering Service"]
        MT --> RD["Redis Counters"]
        RD -.-> |"flush 5m"| DB["Database"]
    end

    subgraph "Shared Infrastructure"
        DB
        RD
        SA
    end
```

---

## Proposed Changes

### Execution Order (15 Steps)

```
Phase 2 Execution Order (Dependencies First)
─────────────────────────────────────────────

 Step 1:  Core Abstractions (IPaymentGateway, domain events, config)
    │
 Step 2:  Stripe Infrastructure — Tier 1 (StripePaymentGateway, webhooks)
    │
 Step 3:  Subscription State Machine (transition events + notifications)
    │
 Step 4:  Invoice Generation (Stripe hosted + branded PDFs via Scriban + QuestPDF)
    │
 Step 5:  Tax Calculation (Stripe Tax integration)
    │
 Step 6:  Dunning Engine (background job + email escalation)
    │
 Step 7:  Usage Metering (Redis counters + DB flush)
    │
 Step 8:  Stripe Connect Infrastructure — Tier 2 (Connected Accounts, KYC, payouts)
    │
 Step 9:  Commission Engine (platform fees, per-edition overrides)
    │
 Step 10: Module Feature Registry (IModuleFeatureSeeder)
    │
 Step 11: Tenant Plan Builder (CRUD + payment mode toggle)
    │
 Step 12: User Plan Assignment + Resolution Chain (Admin-Only path)
    │
 Step 13: User Checkout Flow (Stripe Connect path)
    │
 Step 14: User Feature Enforcement (MediatR pipeline + dashboard)
    │
 Step 15: Documentation Update (docs pages, all 7 locales)
```

---

### Component 1: Core Abstractions

#### [NEW] `IPaymentGateway.cs` — [Core.Application/Abstractions/](file:///e:/Templates/NEXORA/NEXORA-Backend/src/Core/Core.Application/Abstractions)

```csharp
public interface IPaymentGateway
{
    // ── Customer Management ──
    Task<string> CreateCustomerAsync(Guid tenantId, string email, string name, CancellationToken ct = default);
    Task UpdateCustomerAsync(string customerId, string email, string name, CancellationToken ct = default);
    
    // ── Checkout (Tier 1: Platform → Tenant) ──
    Task<CheckoutSessionResult> CreateCheckoutSessionAsync(CreateCheckoutRequest request, CancellationToken ct = default);
    Task<BillingPortalResult> CreateBillingPortalSessionAsync(string customerId, string returnUrl, CancellationToken ct = default);
    
    // ── Subscriptions ──
    Task<PaymentSubscriptionResult> GetSubscriptionAsync(string subscriptionId, CancellationToken ct = default);
    Task CancelSubscriptionAsync(string subscriptionId, bool immediately, CancellationToken ct = default);
    Task<PaymentSubscriptionResult> UpdateSubscriptionAsync(string subscriptionId, string newPriceId, CancellationToken ct = default);
    
    // ── Refunds ──
    Task<RefundResult> CreateRefundAsync(string paymentIntentId, decimal? amount, string? reason, CancellationToken ct = default);
    
    // ── Webhooks ──
    Task<WebhookEventResult> ConstructWebhookEventAsync(string payload, string signature, CancellationToken ct = default);
    
    // ── Invoices ──
    Task<PaymentInvoiceResult> GetInvoiceAsync(string invoiceId, CancellationToken ct = default);
    Task<IReadOnlyList<PaymentInvoiceResult>> ListInvoicesAsync(string customerId, int limit = 10, CancellationToken ct = default);
    
    // ── Products & Prices (Sync) ──
    Task<string> SyncProductAsync(Guid editionId, string name, string description, CancellationToken ct = default);
    Task<string> SyncPriceAsync(string productId, decimal amount, string currency, string interval, CancellationToken ct = default);
}
```

#### [NEW] `IConnectedAccountService.cs` — Core.Application/Abstractions/

Stripe Connect abstraction for tenant payment collection:

```csharp
public interface IConnectedAccountService
{
    // ── Onboarding ──
    Task<ConnectedAccountResult> CreateConnectedAccountAsync(Guid tenantId, string email, string businessName, string country, CancellationToken ct = default);
    Task<AccountOnboardingResult> CreateOnboardingLinkAsync(string accountId, string returnUrl, string refreshUrl, CancellationToken ct = default);
    Task<AccountStatusResult> GetAccountStatusAsync(string accountId, CancellationToken ct = default);
    
    // ── Checkout (Tier 2: Tenant → End-User) ──
    Task<CheckoutSessionResult> CreateConnectedCheckoutAsync(CreateConnectedCheckoutRequest request, CancellationToken ct = default);
    Task<BillingPortalResult> CreateConnectedBillingPortalAsync(string customerId, string connectedAccountId, string returnUrl, CancellationToken ct = default);
    
    // ── Payouts & Revenue ──
    Task<BalanceResult> GetAccountBalanceAsync(string accountId, CancellationToken ct = default);
    Task<IReadOnlyList<PayoutResult>> ListPayoutsAsync(string accountId, int limit = 10, CancellationToken ct = default);
    
    // ── Commission ──
    Task<TransferResult> CreatePlatformFeeAsync(string chargeId, decimal feeAmount, string currency, CancellationToken ct = default);
}
```

#### [NEW] DTOs — Core.Application/Abstractions/Payment/

```csharp
// Tier 1 DTOs
public record CreateCheckoutRequest(
    string CustomerId, Guid TenantId, Guid EditionId,
    BillingCycle BillingCycle, Currency Currency,
    string SuccessUrl, string CancelUrl,
    string? PromoCode = null, bool EnableTax = true);

public record CheckoutSessionResult(string SessionId, string Url);
public record BillingPortalResult(string Url);
public record PaymentSubscriptionResult(string Id, string Status, DateTime? CurrentPeriodEnd, string? LatestInvoiceId);
public record RefundResult(string RefundId, string Status, decimal AmountRefunded);
public record WebhookEventResult(string EventType, string EventId, string ObjectType, string RawJson);
public record PaymentInvoiceResult(string Id, string Number, string Status, decimal Total, decimal Tax, string Currency, string? PdfUrl, DateTime Created);

// Tier 2 DTOs (Stripe Connect)
public record CreateConnectedCheckoutRequest(
    string ConnectedAccountId, string CustomerId,
    Guid TenantId, Guid TenantPlanId, Guid UserId,
    decimal Amount, Currency Currency,
    string SuccessUrl, string CancelUrl,
    decimal PlatformFeePercent, decimal? PlatformFeeFixed);

public record ConnectedAccountResult(string AccountId, string OnboardingUrl);
public record AccountOnboardingResult(string Url, DateTime ExpiresAt);
public record AccountStatusResult(string AccountId, bool ChargesEnabled, bool PayoutsEnabled, bool DetailsSubmitted, string BusinessType);
public record BalanceResult(decimal Available, decimal Pending, string Currency);
public record PayoutResult(string Id, decimal Amount, string Currency, string Status, DateTime ArrivalDate);
public record TransferResult(string TransferId, decimal Amount, string Currency);
```

#### [NEW] Domain Events — Entitlements.Domain/Events/

```csharp
// ── Tier 1 Events (Platform → Tenant) ──
public record SubscriptionActivatedEvent(Guid TenantId, Guid SubscriptionId, Guid EditionId) : INotification;
public record SubscriptionTrialStartedEvent(Guid TenantId, Guid SubscriptionId, DateTime TrialEndsAt) : INotification;
public record SubscriptionPastDueEvent(Guid TenantId, Guid SubscriptionId, int DunningDay) : INotification;
public record SubscriptionSuspendedEvent(Guid TenantId, Guid SubscriptionId, string Reason) : INotification;
public record SubscriptionCanceledEvent(Guid TenantId, Guid SubscriptionId, string Reason) : INotification;
public record SubscriptionRenewedEvent(Guid TenantId, Guid OldSubscriptionId, Guid NewSubscriptionId) : INotification;
public record PaymentSucceededEvent(Guid TenantId, string PaymentIntentId, decimal Amount, Currency Currency) : INotification;
public record PaymentFailedEvent(Guid TenantId, string PaymentIntentId, string FailureReason) : INotification;
public record InvoiceGeneratedEvent(Guid TenantId, Guid InvoiceId, string InvoiceNumber) : INotification;

// ── Tier 2 Events (Tenant → End-User) ──
public record UserPlanAssignedEvent(Guid TenantId, Guid UserId, Guid TenantPlanId, string AssignmentMethod) : INotification;
public record UserPlanUpgradedEvent(Guid TenantId, Guid UserId, Guid OldPlanId, Guid NewPlanId) : INotification;
public record UserPlanCanceledEvent(Guid TenantId, Guid UserId, Guid TenantPlanId, string Reason) : INotification;
public record UserPaymentReceivedEvent(Guid TenantId, Guid UserId, decimal Amount, Currency Currency, decimal PlatformFee) : INotification;

// ── Connect Events ──
public record ConnectedAccountActivatedEvent(Guid TenantId, string StripeAccountId) : INotification;
public record ConnectedAccountDeactivatedEvent(Guid TenantId, string StripeAccountId, string Reason) : INotification;
public record PayoutCompletedEvent(Guid TenantId, string PayoutId, decimal Amount, Currency Currency) : INotification;
```

---

### Component 2: Stripe Infrastructure — Tier 1

#### [NEW] `StripePaymentGateway.cs` — Entitlements.Infrastructure/Services/

Implements `IPaymentGateway` using Stripe.net SDK:

- Idempotency keys for all mutation operations (using `IdempotencyKey` in `RequestOptions`)
- Metadata linking: `edition_id`, `tenant_id`, `subscription_id` in Stripe metadata
- Auto-sync: Edition → Stripe Product, EditionPrice → Stripe Price
- Structured logging: every Stripe API call logged with correlation ID
- Error handling: all `StripeException` types caught and mapped to `Result<T>`

| NEXORA Concept | Stripe Concept |
|---|---|
| Edition | Product |
| EditionPrice | Price (recurring/one-time) |
| EditionPromotion | Coupon + Promotion Code |
| TenantSubscription | Subscription |
| Invoice | Invoice |
| Tenant | Customer |

#### [NEW] `StripeWebhookHandler.cs` — Entitlements.Application/Services/

| Stripe Event | Domain Action | Domain Event |
|---|---|---|
| `checkout.session.completed` | Create/activate subscription | `SubscriptionActivatedEvent` |
| `invoice.paid` | Renew subscription | `SubscriptionRenewedEvent` + `PaymentSucceededEvent` |
| `invoice.payment_failed` | Start/continue dunning | `PaymentFailedEvent` + `SubscriptionPastDueEvent` |
| `customer.subscription.updated` | Sync status changes | Status-specific event |
| `customer.subscription.deleted` | Cancel subscription | `SubscriptionCanceledEvent` |
| `charge.refunded` | Record refund | `PaymentSucceededEvent` (negative) |
| `charge.dispute.created` | Flag for review | `DisputeCreatedEvent` |

**Security guarantees** (from `payment-integration` + `api-security-best-practices` skills):
- ✅ Signature verification using `Stripe.Webhook.ConstructEvent()` — NEVER skip
- ✅ Raw body preservation — read from `Request.Body` directly, before JSON middleware
- ✅ Idempotent processing — `ProcessedWebhookEvent` table tracks event IDs
- ✅ Quick response — return 200 immediately, process async via domain events
- ✅ Server-side verification — re-fetch status from Stripe API for critical events
- ✅ Rate limiting on webhook endpoint — prevent flood attacks

#### [NEW] `StripeWebhooksController.cs` — Host/API/Controllers/Entitlements/

```csharp
[ApiController]
[Route("api/webhooks/stripe")]
[AllowAnonymous]  // Stripe can't auth — signature verification is the security layer
[IgnoreAntiforgery] // Webhooks bypass CSRF
public class StripeWebhooksController : ControllerBase
{
    [HttpPost]
    [RequestSizeLimit(65_536)] // 64KB max — Stripe events are small
    public async Task<IActionResult> HandleWebhook()
    {
        // Read raw body (BEFORE any middleware touches it)
        var payload = await new StreamReader(Request.Body).ReadToEndAsync();
        var signature = Request.Headers["Stripe-Signature"].ToString();
        
        var result = await _webhookHandler.ProcessAsync(payload, signature);
        return result.Succeeded ? Ok() : StatusCode(500);
    }
}
```

#### [MODIFY] `TenantSubscription.cs` — add Stripe tracking fields

```csharp
// Payment Gateway Integration
public string? StripeCustomerId { get; set; }
public string? StripeSubscriptionId { get; set; }
public string? StripePaymentIntentId { get; set; }
public string? StripeInvoiceId { get; set; }
public string? StripeProductId { get; set; }
public string? StripePriceId { get; set; }

// Dunning Tracking
public int DunningAttempt { get; set; }
public DateTime? LastPaymentAttemptAt { get; set; }
public DateTime? NextRetryAt { get; set; }
public string? LastPaymentFailureReason { get; set; }
```

#### [NEW] Stripe Config — `appsettings.json`

```json
{
  "Stripe": {
    "SecretKey": "CHANGE_ME_sk_test_...",
    "PublishableKey": "CHANGE_ME_pk_test_...",
    "WebhookSecret": "CHANGE_ME_whsec_...",
    "ConnectWebhookSecret": "CHANGE_ME_whsec_connect_...",
    "EnableTax": true,
    "TaxBehavior": "exclusive",
    "DefaultCurrency": "usd",
    "SuccessUrl": "{BaseUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}",
    "CancelUrl": "{BaseUrl}/billing/cancel",
    "PlatformFee": {
      "DefaultPercent": 10,
      "DefaultFixedCents": 0,
      "MinimumChargeCents": 50
    }
  }
}
```

---

### Component 3: Invoice Generation — Dual Mode

#### [NEW] `Invoice` entity — Entitlements.Domain/Entities/

```csharp
public class Invoice : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    public Guid SubscriptionId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;      // INV-2026-0001
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;
    public InvoiceSource Source { get; set; } = InvoiceSource.Platform; // Platform or UserSubscription
    public DateTime InvoiceDate { get; set; }
    public DateTime DueDate { get; set; }
    
    // Amounts (all in smallest currency unit for precision)
    public decimal Subtotal { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public decimal? PlatformFee { get; set; }     // For Stripe Connect invoices
    public Currency Currency { get; set; }
    
    // Stripe sync
    public string? StripeInvoiceId { get; set; }
    public string? StripePaymentIntentId { get; set; }
    public string? StripeHostedUrl { get; set; }     // Stripe's hosted invoice page
    public string? StripePdfUrl { get; set; }        // Stripe's auto-generated PDF
    
    // Server-generated branded PDF
    public string? BrandedPdfPath { get; set; }      // Local storage path for custom PDF
    
    // Billing details (snapshot at invoice time — legal compliance)
    public string? CompanyName { get; set; }
    public string? CompanyAddress { get; set; }
    public string? VatId { get; set; }
    public string? TaxRegistrationNumber { get; set; }
    
    // Navigation
    public virtual TenantSubscription Subscription { get; set; } = null!;
    public virtual ICollection<InvoiceLineItem> LineItems { get; set; } = new List<InvoiceLineItem>();
}

public class InvoiceLineItem : BaseEntity<Guid>
{
    public Guid InvoiceId { get; set; }
    public string Description { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal TotalPrice { get; set; }
    public decimal TaxRate { get; set; }
    public decimal TaxAmount { get; set; }
    public string? TaxCode { get; set; }
    public virtual Invoice Invoice { get; set; } = null!;
}

public enum InvoiceStatus { Draft = 0, Sent = 1, Paid = 2, Void = 3, Refunded = 4, Uncollectible = 5 }
public enum InvoiceSource { Platform = 0, UserSubscription = 1 }
```

#### [NEW] `InvoiceService.cs` — Entitlements.Application/Services/

- Auto-generates on `SubscriptionActivatedEvent` and `SubscriptionRenewedEvent`
- Sequential numbering per tenant: `INV-{YEAR}-{PADDED_SEQ}` (e.g., `INV-2026-0042`)
- Stripe hosted PDF linked from `StripePdfUrl` (accessible via URL)
- Branded PDF generated via **Scriban template → QuestPDF** (stored locally)
- Bilingual rendering based on tenant language setting (EN/AR)
- PDF/A archival format for compliance

---

### Component 4: Dunning Engine

#### [NEW] `DunningBackgroundJob` — Entitlements.Infrastructure/BackgroundJobs/

```
Dunning Escalation Timeline
────────────────────────────
Day 0:  Payment fails → Status = PastDue, DunningAttempt = 1
Day 1:  Silent retry via Stripe API (no user notification)
Day 3:  Retry + Email to billing admin: "Payment failed, please update"
Day 7:  Retry + Email to ALL admins: "Account will be suspended in 7 days"
Day 14: Suspend subscription → read-only access → banner in UI → email
Day 30: Cancel subscription → full deactivation → data retained 90 days

At ANY stage: Payment succeeds → Instant reactivation + confirmation email
```

**Implementation**:
- Background job runs **every hour** (configurable)
- Each stage is idempotent — safe to retry
- Uses distributed locking to prevent concurrent dunning on same subscription
- Email templates use existing `MessageTemplateService` (already in NEXORA)

---

### Component 5: Usage Metering

#### [NEW] `IMeteringService` — Core.Application/Abstractions/

```csharp
public interface IMeteringService
{
    Task RecordUsageAsync(Guid tenantId, Guid? userId, string featureKey, long quantity = 1, CancellationToken ct = default);
    Task<long> GetCurrentUsageAsync(Guid tenantId, Guid? userId, string featureKey, CancellationToken ct = default);
    Task<MeteringPeriodUsage> GetPeriodUsageAsync(Guid tenantId, Guid? userId, string featureKey, DateTime periodStart, DateTime periodEnd, CancellationToken ct = default);
    Task ResetPeriodAsync(Guid tenantId, Guid? userId, string featureKey, CancellationToken ct = default);
    Task<IReadOnlyList<FeatureUsageSummary>> GetUsageSummaryAsync(Guid tenantId, Guid? userId, CancellationToken ct = default);
}
```

**Dual-scope**: works for both tenant-level (Tier 1) and user-level (Tier 2) metering via optional `userId`.

#### [NEW] `RedisMeteringService` — Entitlements.Infrastructure/Services/

- Redis key pattern: `metering:{tenantId}:{userId?}:{featureKey}:{yyyyMM}`
- Atomic `INCRBY` for high-throughput counter increments
- Background job flushes to `UsageRecord` table every 5 minutes
- Period boundaries auto-aligned to billing cycle

#### [NEW] `UsageRecord` entity — Entitlements.Domain/Entities/

```csharp
public class UsageRecord : BaseEntity<Guid>
{
    public Guid TenantId { get; set; }
    public Guid? UserId { get; set; }
    public string FeatureKey { get; set; } = string.Empty;
    public long Quantity { get; set; }
    public DateTime PeriodStart { get; set; }
    public DateTime PeriodEnd { get; set; }
    public DateTime RecordedAt { get; set; }
}
```

---

### Component 6: Webhook Event Tracking (Idempotency)

#### [NEW] `ProcessedWebhookEvent` entity

```csharp
public class ProcessedWebhookEvent : BaseEntity<Guid>
{
    public string Provider { get; set; } = "stripe";     // Future-proof for PayPal, etc.
    public string EventId { get; set; } = string.Empty;  // evt_...
    public string EventType { get; set; } = string.Empty; // invoice.paid
    public DateTime ProcessedAt { get; set; }
    public bool Succeeded { get; set; }
    public string? ErrorMessage { get; set; }
    public string? RawPayload { get; set; }              // Store for debugging (encrypted at rest)
}
```

---

### Component 7: Stripe Connect — Tier 2 Infrastructure

> [!IMPORTANT]
> This is the component that makes NEXORA **compete with Shopify**. Tenants can accept payments from their end-users, with NEXORA taking a configurable platform commission.

#### [NEW] `StripeConnectedAccountService.cs` — Entitlements.Infrastructure/Services/

Implements `IConnectedAccountService`:

```
Stripe Connect Onboarding Flow
───────────────────────────────
1. Tenant Admin clicks "Enable Online Payments"
2. NEXORA creates Stripe Connected Account (Standard type)
3. Redirects tenant to Stripe's hosted KYC onboarding
4. Stripe verifies identity + bank account
5. Webhook: account.updated → charges_enabled = true
6. Tenant can now accept payments from end-users
```

**Account type**: Standard Connect (Stripe handles all compliance, tenant has full Stripe Dashboard access)

#### [NEW] `TenantPaymentConfiguration` entity — Entitlements.Domain/Entities/

```csharp
public class TenantPaymentConfiguration : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    
    // ── Payment Mode ──
    public PaymentCollectionMode Mode { get; set; } = PaymentCollectionMode.AdminOnly;
    
    // ── Stripe Connect ──
    public string? StripeConnectedAccountId { get; set; }
    public ConnectedAccountStatus ConnectedAccountStatus { get; set; } = ConnectedAccountStatus.None;
    public DateTime? OnboardingCompletedAt { get; set; }
    public bool ChargesEnabled { get; set; }
    public bool PayoutsEnabled { get; set; }
    
    // ── Commission (inherits from platform default, can be overridden per-tenant) ──
    public decimal? CommissionPercent { get; set; }   // null = use platform default (10%)
    public decimal? CommissionFixed { get; set; }     // null = use platform default ($0)
    
    // ── Payout Schedule ──
    public PayoutSchedule PayoutSchedule { get; set; } = PayoutSchedule.Automatic;
    
    // ── Branding ──
    public string? StatementDescriptor { get; set; }  // Appears on user's bank statement
}

public enum PaymentCollectionMode
{
    AdminOnly = 0,       // Tenant admin manually assigns plans (no online payment)
    StripeConnect = 1,   // End-users pay online via Stripe Connect
    Hybrid = 2           // Per-plan choice: some plans are free/admin, some need payment
}

public enum ConnectedAccountStatus
{
    None = 0,
    Pending = 1,          // Onboarding started but not completed
    Active = 2,           // Fully onboarded, charges + payouts enabled
    Restricted = 3,       // Some restrictions (e.g., missing documents)
    Deactivated = 4       // Disabled by platform admin
}

public enum PayoutSchedule { Automatic = 0, Manual = 1, Weekly = 2, Monthly = 3 }
```

#### [NEW] `ConnectWebhooksController.cs` — Host/API/Controllers/Entitlements/

Handles Stripe Connect-specific webhooks:

| Connect Event | Domain Action |
|---|---|
| `account.updated` | Update `TenantPaymentConfiguration` status |
| `payment_intent.succeeded` (connect) | Activate user subscription + record commission |
| `payment_intent.payment_failed` (connect) | Notify tenant admin + trigger user dunning |
| `payout.paid` | Log payout completion |
| `payout.failed` | Alert tenant admin |
| `charge.dispute.created` | Flag for review + freeze user subscription |

---

### Component 8: Commission Engine

#### [NEW] `CommissionService.cs` — Entitlements.Application/Services/

```csharp
public class CommissionService : ICommissionService
{
    /// Calculates platform fee for a user subscription payment.
    /// Resolution: TenantOverride → EditionOverride → PlatformDefault
    public CommissionResult Calculate(Guid tenantId, Guid editionId, decimal chargeAmount, Currency currency)
    {
        // 1. Check tenant-specific override
        // 2. Check edition-specific override  
        // 3. Fall back to Stripe.PlatformFee config
        
        // Example: $20 charge, 10% commission + $0.30 fixed
        // → Platform fee: $2.30
        // → Tenant receives: $17.70
    }
}
```

**Revenue tracking**: Every commission is recorded in `PlatformRevenueRecord` for analytics.

#### [NEW] `PlatformRevenueRecord` entity

```csharp
public class PlatformRevenueRecord : BaseEntity<Guid>
{
    public Guid TenantId { get; set; }
    public Guid? UserId { get; set; }
    public Guid? UserSubscriptionId { get; set; }
    public string StripeChargeId { get; set; } = string.Empty;
    public decimal GrossAmount { get; set; }
    public decimal PlatformFeeAmount { get; set; }
    public decimal NetToTenant { get; set; }
    public Currency Currency { get; set; }
    public DateTime TransactionDate { get; set; }
}
```

---

### Component 9: User Subscription Engine (Track B — Gaps 2.8-2.13)

#### [NEW] `ModuleFeatureDefinition` entity

```csharp
public class ModuleFeatureDefinition : AuditableEntity<Guid>
{
    public string Key { get; set; } = string.Empty;            // "erp.max_invoices_per_month"
    public string Module { get; set; } = string.Empty;         // "ERP"
    public string DisplayNameEn { get; set; } = string.Empty;
    public string DisplayNameAr { get; set; } = string.Empty;
    public string? DescriptionEn { get; set; }
    public string? DescriptionAr { get; set; }
    public FeatureValueType Type { get; set; }
    public string DefaultValue { get; set; } = string.Empty;
    public bool IsEnforceable { get; set; }                    // true = MediatR pipeline checks
    public string? Unit { get; set; }                          // "invoices", "GB", "users"
    public int SortOrder { get; set; }
}
```

#### [NEW] `IModuleFeatureSeeder` interface

```csharp
public interface IModuleFeatureSeeder
{
    IEnumerable<ModuleFeatureDefinition> GetFeatures();
}
```

Each module implements this to register its features at startup. Only modules can register `Enforceable` features.

#### [NEW] `TenantPlan` entity

```csharp
public class TenantPlan : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal Price { get; set; }
    public Currency Currency { get; set; }
    public BillingCycle BillingCycle { get; set; }
    public bool IsActive { get; set; } = true;
    public bool IsDefault { get; set; }
    public int SortOrder { get; set; }
    
    // Payment mode for THIS plan
    public PlanPaymentMode PaymentMode { get; set; } = PlanPaymentMode.Free;
    
    // Stripe sync (when PaymentMode = Online)
    public string? StripeProductId { get; set; }
    public string? StripePriceId { get; set; }
    
    // Trial config
    public int? TrialDays { get; set; }
    
    // Navigation
    public virtual ICollection<TenantPlanFeature> Features { get; set; } = new List<TenantPlanFeature>();
    public virtual ICollection<UserSubscription> Subscriptions { get; set; } = new List<UserSubscription>();
}

public enum PlanPaymentMode
{
    Free = 0,        // No payment needed, instant assignment
    AdminOnly = 1,   // Admin assigns manually (payment handled offline)
    Online = 2       // End-user pays via Stripe Connect
}
```

#### [NEW] `TenantPlanFeature` entity

```csharp
public class TenantPlanFeature : BaseEntity<Guid>
{
    public Guid TenantPlanId { get; set; }
    public string FeatureKey { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public bool IsIncluded { get; set; } = true;
    public virtual TenantPlan TenantPlan { get; set; } = null!;
}
```

#### [NEW] `UserSubscription` entity — Entitlements.Domain/Entities/

```csharp
public class UserSubscription : AuditableEntity<Guid>
{
    public Guid UserId { get; set; }
    public Guid TenantId { get; set; }
    public Guid TenantPlanId { get; set; }
    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Active;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public DateTime? TrialEndsAt { get; set; }
    
    // Pricing snapshot at subscription time
    public decimal Amount { get; set; }
    public Currency Currency { get; set; }
    
    // Stripe sync (when plan uses Online payment)
    public string? StripeCustomerId { get; set; }
    public string? StripeSubscriptionId { get; set; }
    
    // Assignment tracking
    public UserSubscriptionSource Source { get; set; }
    public Guid? AssignedByAdminId { get; set; }
    
    // Dunning (for paid plans)
    public int DunningAttempt { get; set; }
    
    // Navigation
    public virtual TenantPlan TenantPlan { get; set; } = null!;
}

public enum UserSubscriptionSource
{
    AdminAssigned = 0,      // Tenant admin manually assigned
    SelfService = 1,        // User subscribed via checkout
    AutoDefault = 2,        // Auto-assigned default plan
    ApiAssigned = 3         // Assigned via API
}
```

#### [NEW] `UserPlanOverride` entity — per-user feature exceptions

```csharp
public class UserPlanOverride : AuditableEntity<Guid>
{
    public Guid UserId { get; set; }
    public Guid TenantId { get; set; }
    public string FeatureKey { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public string? Reason { get; set; }          // "VIP customer", "Trial extension"
    public DateTime? ExpiresAt { get; set; }     // Null = permanent
}
```

#### [NEW] Feature Resolution Chain

```
User Feature Check
      │
      ▼
┌─ 1. UserPlanOverride ────────┐  Per-user exception (admin-granted)
│  "John gets 200 invoices"     │
└──────────┬───────────────────┘
           │ not found?
           ▼
┌─ 2. UserSubscription Plan ───┐  Active plan the user is on
│  "Gold Plan: 100/month"      │
└──────────┬───────────────────┘
           │ not found?
           ▼
┌─ 3. TenantDefault Plan ─────┐  Default plan for all unsubscribed users
│  "Free: 10/month"            │
└──────────────────────────────┘
```

**Merge rules** (same as Tier 1 — proven pattern):
- Boolean → **OR** (true wins)
- Numeric → **MAX** (highest wins, `-1` = unlimited)
- Label → First plan wins

#### [NEW] `IUserFeatureChecker` — Core.Application/Abstractions/

```csharp
public interface IUserFeatureChecker
{
    Task<bool> IsEnabledAsync(Guid userId, Guid tenantId, string featureKey, CancellationToken ct = default);
    Task<int> GetLimitAsync(Guid userId, Guid tenantId, string featureKey, CancellationToken ct = default);
    Task<UserFeatureResolution> ResolveAsync(Guid userId, Guid tenantId, string featureKey, CancellationToken ct = default);
}

public record UserFeatureResolution(string Value, string Source, string? PlanName, DateTime? ExpiresAt);
```

#### [NEW] `UserFeatureCheckBehavior` — MediatR Pipeline

```csharp
// Commands that need user-level feature gating:
public record CreateInvoiceCommand(...) : ICommand<Guid>, IRequireUserFeature
{
    public string FeatureKey => "erp.max_invoices_per_month";
    public UserFeatureCheckType CheckType => UserFeatureCheckType.QuotaIncrement;
}

// Pipeline: checks BEFORE handler executes
// 1. Resolve user's active plan features
// 2. Check current usage against quota
// 3. Allow → proceed to handler
// 4. Deny → return Result.Fail("Quota exceeded: 100/100 invoices used this month. Upgrade plan.")
```

---

### Component 10: Frontend Changes

#### [NEW] Billing Portal (Tier 1)

| Page | Route | Description |
|---|---|---|
| Billing Overview | `/billing` | Current plan, usage, next invoice date, payment method |
| Checkout Success | `/billing/success` | Post-checkout confirmation with receipt |
| Checkout Cancel | `/billing/cancel` | Checkout canceled, return to plans |
| Invoice History | `/billing/invoices` | All invoices, PDF download (Stripe + branded) |
| Payment Methods | `/billing/methods` | Redirect to Stripe Customer Portal |
| Plan Comparison | `/billing/plans` | Edition comparison with pricing toggle (monthly/yearly) |

#### [NEW] Stripe Connect Onboarding (Tier 2)

| Page | Route | Description |
|---|---|---|
| Payment Settings | `/settings/payments` | Enable/disable online payments, onboarding status |
| Revenue Dashboard | `/settings/payments/revenue` | MRR, payouts, commission breakdown |
| Payout History | `/settings/payments/payouts` | All payouts with status |

#### [NEW] Plan Builder (Tier 2)

| Page | Route | Description |
|---|---|---|
| Plans List | `/user-plans` | CRUD for tenant plans, payment mode toggle |
| Plan Editor | `/user-plans/[id]` | Feature picker, pricing config, trial settings |
| User Assignments | `/user-plans/assignments` | Assign/revoke plans per user |
| User Plan Override | `/user-plans/overrides` | Per-user feature exceptions |

#### [NEW] User-Facing Plan Selection

| Page | Route | Description |
|---|---|---|
| Available Plans | `/plans` | End-user sees available plans with features comparison |
| My Subscription | `/my-plan` | Current plan details, usage, upgrade option |
| User Checkout | `/plans/checkout` | Stripe Checkout redirect (for online-paid plans) |

---

### Component 11: Database Migrations

```bash
# Tier 1 — Platform Billing
nexora db add-migration AddStripePaymentFields -m Entitlements
nexora db add-migration AddInvoiceTables -m Entitlements
nexora db add-migration AddWebhookEventTracking -m Entitlements
nexora db add-migration AddUsageMetering -m Entitlements

# Tier 2 — User Subscriptions + Stripe Connect
nexora db add-migration AddTenantPaymentConfiguration -m Entitlements
nexora db add-migration AddModuleFeatureRegistry -m Entitlements
nexora db add-migration AddTenantPlanBuilder -m Entitlements
nexora db add-migration AddUserSubscription -m Entitlements
nexora db add-migration AddUserPlanOverride -m Entitlements
nexora db add-migration AddPlatformRevenueRecord -m Entitlements

# Apply all
nexora db update -m Entitlements
```

---

### Component 12: NuGet Dependencies

```xml
<!-- Entitlements.Infrastructure.csproj -->
<PackageReference Include="Stripe.net" Version="45.*" />
<PackageReference Include="QuestPDF" Version="2024.*" />
```

Everything else (Scriban, StackExchange.Redis, MediatR, FluentValidation) is already in the stack.

---

### Component 13: Security Hardening

From `security-audit` + `api-security-best-practices` + `payment-integration` skills:

| Security Layer | Implementation |
|---|---|
| **PCI Compliance** | Never handle raw cards — Stripe Checkout/Elements handles card data in their iframe |
| **Webhook Security** | HMAC-SHA256 signature verification on ALL webhook endpoints |
| **Idempotency** | `ProcessedWebhookEvent` table prevents double-processing |
| **CSRF on Mutations** | All billing mutation endpoints use double-submit cookie pattern |
| **Rate Limiting** | Webhook endpoints: `ip-based` policy. Billing APIs: `per-user` policy |
| **ID Encryption** | All billing entity IDs encrypted in transit (existing `IdEncryptionHelper`) |
| **Audit Trail** | Every payment, refund, assignment change logged to audit system |
| **Secret Management** | Stripe keys in `appsettings.json` with `CHANGE_ME` prefix — user fills values |
| **Fraud Prevention** | Velocity checks on checkout sessions (max 10/hour per tenant) |
| **Data Isolation** | Stripe Connect uses separate connected accounts — tenant data never mixes |

---

## Verification Plan

### Automated Tests

```bash
# Build after each component
nexora build backend        # MUST be 0 errors
nexora build frontend       # MUST compile

# Test suites
nexora test backend
nexora test frontend
```

### Manual Verification Matrix

| Test Scenario | How | Expected |
|---|---|---|
| **Tier 1: Checkout** | Create subscription via Stripe Checkout | Webhook activates subscription |
| **Tier 1: Success** | Test card `4242424242424242` | Status = Active, invoice generated |
| **Tier 1: Failure** | Test card `4000000000000002` | Dunning starts, email sent |
| **Tier 1: 3D Secure** | Test card `4000002500003155` | SCA flow completes, subscription active |
| **Tier 1: Refund** | Issue refund via API | Refund recorded, invoice updated |
| **Tier 1: Invoice PDF** | Download branded PDF | Correct branding, amounts, tax |
| **Tier 1: Dunning** | Simulate failed payment | Day 1/3/7/14/30 escalation works |
| **Tier 2: Connect Onboard** | Tenant enables online payments | Stripe KYC flow, account activated |
| **Tier 2: User Checkout** | End-user subscribes to paid plan | Payment splits (tenant + platform fee) |
| **Tier 2: Admin Assign** | Admin assigns plan to user | Instant activation, no payment |
| **Tier 2: Feature Gate** | User exceeds quota | Command rejected with clear message |
| **Tier 2: Override** | Admin grants extra quota | User can exceed plan limit |
| **Webhook Idempotency** | Send same event twice | Processed only once |
| **Webhook Forgery** | Send unsigned webhook | Rejected with 400 |

### Documentation Updates

After implementation, update/add docs pages in all 7 locales (EN, AR, DE, ES, FR, RU, ZH):
- New section: "Billing & Payments"
- New section: "Stripe Connect Integration"
- New section: "User Plans & Feature Gating"
- Update: "Infrastructure Architecture" (add billing components)
- Update: "Module Development Guide" (add `IModuleFeatureSeeder`)

---

## Summary: What Makes This Shopify-Tier

| Capability | Shopify | NEXORA (After Phase 2) |
|---|---|---|
| Platform billing | ✅ | ✅ Stripe Checkout + Tax + Dunning |
| Merchant payments | ✅ Shopify Payments | ✅ Stripe Connect (Standard) |
| Commission engine | ✅ Fixed % | ✅ Configurable % + fixed, per-tenant/edition overrides |
| User plans | ❌ (app-level) | ✅ Built-in tenant plan builder |
| Feature gating | ❌ (app-level) | ✅ MediatR pipeline enforcement |
| Usage metering | ✅ | ✅ Redis + DB with auto-flush |
| Multi-currency | ✅ | ✅ 9+ currencies, Stripe FX |
| Tax compliance | ✅ | ✅ Stripe Tax (auto-detect VAT/GST) |
| Invoice generation | ✅ | ✅ Dual: Stripe hosted + branded PDF |
| Revenue dashboard | ✅ | ✅ MRR/ARR, payout tracking, churn |
| Webhook security | ✅ | ✅ HMAC-SHA256 + idempotency |
| Multi-payment mode | ❌ | ✅ Hybrid: online + offline + free per plan |
