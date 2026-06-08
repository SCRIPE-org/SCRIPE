# 🚀 SCRIPE SaaS Platform — Complete System Analysis & Implementation Plan 

> **Skills Applied:** brainstorming, multi-agent-brainstorming, senior-architect, software-architecture, architecture-patterns, ddd-strategic-design, saas-multi-tenant, micro-saas-launcher, stripe-integration, payment-integration, billing-automation, kpi-dashboard-design, product-manager, security-audit, api-design-principles
>
> **Research Sources:** Shopify, Odoo, Atlassian, HubSpot, Salesforce, Stripe Docs

---

## Table of Contents

1. [Platform Ground Truth — What Actually Exists](#part-1-ground-truth)
2. [Industry Benchmark — How the Greats Do It](#part-2-industry-benchmark)
3. [Feature Map — What Each Feature Does & How They Connect](#part-3-feature-map)
4. [Subscription Engine Architecture — The Best Flow Ever](#part-4-subscription-engine)
5. [Complete Gap Matrix — Everything Missing](#part-5-gap-matrix)
6. [Domain Model & Entity Relationships](#part-6-domain-model)
7. [Phased Implementation Roadmap (25 Phases)](#part-7-roadmap)
8. [Security & Compliance Review](#part-8-security)
9. [Public Website Architecture (Future)](#part-9-public-website)
10. [Decision Log](#part-10-decisions)

---

## Part 1: Ground Truth — What Actually Exists in Code {#part-1-ground-truth}

> [!NOTE]
> **Status (as of 2026-05-01, 01:42 UTC+3):** Phases 0–13 are fully implemented, audited, and **production-ready** (including PayPal and Paymob multi-gateway support). The **63-point billing audit** is **100% complete** (7 Critical, 11 High, 20 Medium, 13 Low, 9 UX Enhancements, 3 Architecture items — all resolved). Phase 12-13 (PayPal + Paymob Gateways) added: PayPalPaymentGateway (586 lines, native Subscriptions API for recurring), PaymobPaymentGateway (393 lines, HMAC-SHA512, tokenized recurring via PaymobRecurringBillingJob), PaymentGatewaySettingsController, PaymentGatewayResolver, webhook controllers + handlers for both gateways, frontend PaymentGatewaySettingsView (12KB), and GatewaySelectionStep for user checkout. Phase 11.5 (Production Blockers Remediation): 29 automated billing tests, migration squash (SquashedBaseline across 3 providers), invoice atomicity (DB-managed identity columns), webhook rate limiting (500 req/min/IP), zero `:any` TypeScript violations across all entitlements modules (verified via grep sweep). Backend: 0 build errors (50+ controllers). Frontend: 0 build errors (78+ pages). All 3 DB providers migrated (SQL Server, PostgreSQL, Oracle). Entitlements module: 47 entities. **Phase 14 is NEXT.**
>
> **Billing Audit (completed 2026-04-27):** 63 items resolved across 6 categories. Critical: Lifetime checkout mode, ChangeEdition privilege escalation, zero-decimal currency safety, SSO/SAML payment bypass, AssignEdition event gating, webhook event timing. UX: Edition Comparison Matrix (componentized: 6 sub-components + ViewModel + View using @core/ui/table), ARPU/Churn KPIs, bulk PDF export, multi-currency toggle, MaxActiveSubscriptions quota guard (full-stack). Architecture: IFallbackDowngradeService extraction, reconciliation job isolation.
>
> **Architecture Decoupling (completed 2026-04-19):** Purged ALL `Identity.Domain.Interfaces` imports from `Entitlements.Application`. Created `ITenantInfoResolver` + `ITenantAdminEmailResolver` Core abstractions. Removed `Identity.Domain` project reference from `Entitlements.Application.csproj`. Multi-agent brainstorming review confirmed 0 issues, 0 regressions. All 5 entitlements frontend submodules (`editions`, `features`, `tenant-plans`, `user-subscriptions`, `subscriptions`) underwent deep refactoring: 0 `Record<string, unknown>` remaining, 0 `: any` types, 0 `as any` casts, 0 IApiService leaks in repositories, all mappers return typed DTOs, all views use component extraction (thin orchestrator pattern). Backend verified: 19 entities inherit `AuditableEntity<Guid>`, all controllers use AstraFlow + `[PermissionRequired]` + `[EnableRateLimiting]`, all 3 layers build with 0 errors.

### 1.1 Backend Architecture (Verified in Source)

```
SCRIPE-Backend/src/
├── Core/                          # Shared abstractions (42 interfaces)
│   ├── Core.Domain/               # Base entities, enums, shared types
│   ├── Core.Application/          # IFeatureChecker, IWebhookService, ICacheService, etc.
│   └── Core.Infrastructure/       # Redis, Email, WebhookService, FileStorage
├── Host/
│   └── API/                       # Controllers, middleware, startup
│       └── Controllers/
│           ├── Auth/              # AdminAuth, UserAuth (JWT + refresh)
│           ├── Identity/          # Admins, Users, Roles, Permissions, etc.
│           └── Entitlements/      # Editions, Features, Subscriptions, Overrides
├── Modules/
│   ├── Identity/                  # 30 entities, full IAM
│   │   ├── Identity.Domain/       # Admin, User, Role, Tenant, SSO, OAuth, etc.
│   │   ├── Identity.Application/  # CQRS commands/queries + 49 permissions
│   │   └── Identity.Infrastructure/
│   └── Entitlements/              # 47 entities, subscription engine
│       ├── Entitlements.Domain/   # Edition, Feature, TenantSubscription, etc.
│       ├── Entitlements.Application/
│       └── Entitlements.Infrastructure/
```

### 1.2 Frontend Architecture (Verified in Source)

```
SCRIPE-Frontend/src/
├── app/
│   ├── (auth)/                    # Login, register pages
│   ├── (modules)/                 # 78 protected routes
│   ├── (docs)/                    # Technical docs (7 languages)
│   └── (com-docs)/                # Commercial docs
├── modules/
│   ├── system/                    # Core admin modules
│   │   ├── admin/                 # Admin management
│   │   ├── roles/                 # Role management
│   │   ├── permissions/           # Permission management
│   │   ├── tenants/               # Tenant management
│   │   └── ...                    # Users, groups, audit, notifications, etc.
│   ├── entitlements/              # Billing modules
│   │   ├── editions/              # Edition CRUD
│   │   ├── features/              # Feature catalog
│   │   ├── subscriptions/         # Subscription management
│   │   └── overrides/             # Tenant feature overrides
│   ├── messaging/                 # Communication
│   │   ├── email-templates/       # Email template builder
│   │   └── webhooks/              # Webhook management
│   ├── customization/             # Branding & theming
│   │   ├── themes/                # Login theme marketplace
│   │   ├── branding/              # Logo, colors
│   │   └── menus/                 # Menu customization
│   └── docs/                      # Docs portal
├── core/
│   ├── ui/                        # 75+ shadcn/ui components
│   ├── crud/                      # Generic CRUD engine
│   ├── store/                     # Zustand stores
│   ├── providers/                 # QueryProvider, LanguageProvider
│   └── network/                   # Axios, API interceptors
```

### 1.3 What Each Existing System Actually Does

#### Identity Module — IAM + Multi-Tenancy

| System | What It Does | Features |
|---|---|---|
| **Admin Management** | CRUD for admin users within a tenant | Create, invite, lock/unlock, reset password, 2FA, impersonate |
| **User Management** | CRUD for end-users (tenant's customers) | Registration, profile, suspend, bulk ops |
| **Role Management** | Dynamic RBAC | 49+ permissions, clone roles, per-tenant scoping |
| **Permission System** | Granular access control | Field-level, feature-gated, per-role, per-group |
| **Tenant Hierarchy** | Parent-child organizations | Multi-level nesting, cascade delete, drill-down |
| **SSO Federation** | External identity providers | Google, Microsoft, OIDC, SAML |
| **OAuth2 Server** | SCRIPE as identity provider | Client credentials, authorization code, PKCE |
| **Session Management** | Concurrent session control | Max sessions, timeout, device tracking |
| **Audit Trail** | Forensic logging | Who did what, when, from where (IP, device) |
| **Recycle Bin** | Soft-delete recovery | Restore deleted entities within retention period |

#### Entitlements Module — Subscription Engine

| System | What It Does | Features |
|---|---|---|
| **Edition Management** | Plan tiers (Free/Standard/Enterprise) | Name, description, tier level, fallback edition, self-service toggle |
| **Feature Catalog** | 80+ configurable features | Boolean/Numeric/String types, grouped by module |
| **EditionFeature** | Links features to editions with values | Maps each feature to a specific value per edition |
| **EditionPrice** | Multi-currency pricing | 9 currencies × 3 billing cycles (Monthly/Yearly/Lifetime) |
| **EditionPromotion** | Discount codes | Percentage/fixed, time-limited, max redemptions, promo codes |
| **TenantSubscription** | Tenant → Edition binding | Lifecycle: Pending → Trial → Active → PastDue → Suspended → Cancelled → Expired |
| **Feature Resolution** | 3-level value resolution | TenantOverride → EditionFeature → Feature.DefaultValue |
| **Feature Merge** | Multi-subscription merge | Boolean=OR, Numeric=MAX, String=first wins |
| **Quota Tracking** | Usage limits | QuotaCounter per tenant per feature |
| **Trial Management** | Free trial periods | TrialSnapshot, TrialNotification, auto-conversion |
| **Edition Versioning** | Track edition changes | EditionVersion history |

#### Communication Module

| System | What It Does | Features |
|---|---|---|
| **Email Templates** | Reusable email designs | Scriban templating, HTML editor, test send |
| **Manual Emails** | Send emails from admin panel | Single recipient, template selection |
| **Bulk Emails** | Mass email campaigns | CSV upload, template merge, rate-limited |
| **Notifications** | Real-time push via SignalR | Bell icon, read/unread, grouped |
| **Webhooks** | Event-driven HTTP callbacks | HMAC-signed, per-tenant URLs, event selection |

#### Customization Module

| System | What It Does | Features |
|---|---|---|
| **Theme Marketplace** | Login page themes | 20+ designs, tier-gated, preview, apply log |
| **Branding** | Tenant identity | Logo upload, primary/secondary colors, company name |
| **Menu Customization** | Sidebar navigation | Reorder, hide, rename, per-role scoping |
| **Dashboard Builder** | Configurable home screen | Drag-and-drop layouts, presets, export/import |
| **Logo Customization** | Dashboard/login logo | Per-tenant logo override |

#### Developer Tools

| System | What It Does | Features |
|---|---|---|
| **SCRIPE CLI** | 62 scaffolding commands | new-module, new-feature, migrations, builds, docker |
| **SCRIPE Studio** | Visual developer dashboard | Module browser, entity inspector, health checks, config viewer |
| **Docs Portal** | 7-language documentation | Technical + commercial, lazy-loaded sections |

---

## Part 2: Industry Benchmark — How the Greats Do It {#part-2-industry-benchmark}

### 2.1 Platform Architecture Comparison

```mermaid
flowchart TB
    subgraph "Shopify Architecture"
        S1[shopify.com<br/>Public Website<br/>Marketing + Pricing]
        S2[admin.shopify.com<br/>Admin Panel<br/>Store Management]
        S3[developers.shopify.com<br/>API + Docs<br/>Developer Portal]
        S4[apps.shopify.com<br/>App Store<br/>Marketplace]
    end
    
    subgraph "Odoo Architecture"
        O1[odoo.com<br/>Public Website<br/>Pricing + Apps]
        O2[mydb.odoo.com<br/>Admin Panel<br/>ERP Modules]
        O3[apps.odoo.com<br/>App Store<br/>Marketplace]
    end
    
    subgraph "SCRIPE Architecture (Current + Planned)"
        N1[scripe.org<br/>Public Website<br/>FUTURE - Phase 15+]
        N2[admin.scripe.org<br/>Admin Panel<br/>✅ EXISTS]
        N3[docs.scripe.org<br/>Docs Portal<br/>✅ EXISTS]
        N4[studio.scripe.org<br/>Developer Studio<br/>✅ EXISTS]
    end
```

### 2.2 How Great Platforms Handle Subscriptions

| Platform | Self-Service | Contact Sales | Payment Gateway | Customer Portal | Dunning |
|---|---|---|---|---|---|
| **Shopify** | ✅ Free trial → auto-convert | ✅ Shopify Plus (Enterprise) | Stripe | ✅ Billing page in admin | ✅ Smart Retries + email |
| **Odoo** | ✅ Pick app → pay → deploy | ✅ Custom plans for large orgs | Stripe + Wire transfer | ✅ Customer portal | ✅ Auto-retry + suspend |
| **Atlassian** | ✅ Jira/Confluence tiers | ✅ Data Center (on-premise) | Stripe + PayPal | ✅ admin.atlassian.com | ✅ Grace period → suspend |
| **HubSpot** | ✅ Free → Starter → Pro | ✅ Enterprise (call sales) | Stripe | ✅ Account settings | ✅ Failed payment → downgrade |
| **Salesforce** | ❌ (mostly sales-led) | ✅ Everything via sales team | Wire + Invoice | Portal for billing | ✅ Net-30 invoicing |

### 2.3 The Universal Pattern

**Every great B2B SaaS follows this formula:**

1. **3-4 edition tiers** (Free/Starter → Professional → Enterprise → Custom)
2. **Self-service for lower tiers** with Stripe Checkout
3. **"Contact Sales" for top tier** with generated payment links
4. **Manual override for exceptions** (partners, internal, custom deals)
5. **Stripe Customer Portal** for self-service billing management
6. **Webhooks** as the single source of truth for state synchronization
7. **Dunning** with graduated stages (retry → email → suspend → cancel)
8. **Invoice generation** for tax and compliance

---

## Part 3: Feature Map — How Everything Connects {#part-3-feature-map}

### 3.1 Feature Connection Diagram

```mermaid
flowchart TD
    subgraph "Tenant Onboarding Flow"
        A[New Tenant Signup] --> B{Edition Selection}
        B -->|Free| C[Instant Activation]
        B -->|Paid Self-Service| D[Stripe Checkout]
        B -->|Contact Sales| E[Admin Creates + Payment Link]
        B -->|Manual| F[Admin Assigns + Skip Payment]
        D --> G[Webhook: checkout.session.completed]
        E --> G
        G --> H[Subscription Activated]
        C --> H
        F --> H
    end
    
    subgraph "Feature Resolution (Per Request)"
        H --> I[AstraFlow Pipeline]
        I --> J[FeatureCheckBehavior]
        J --> K{3-Level Resolution}
        K --> L[TenantFeatureOverride]
        K --> M[EditionFeature Value]
        K --> N[Feature Default]
    end
    
    subgraph "What Features Control"
        M --> O[Admin Management quotas]
        M --> P[Theme Marketplace access]
        M --> Q[Branding capabilities]
        M --> R[Menu Customization]
        M --> S[Dashboard Builder limits]
        M --> T[Webhook limits]
        M --> U[Email sending limits]
        M --> V[Storage limits]
        M --> W[Audit retention]
    end
    
    subgraph "Webhook System (Integration)"
        X[Domain Events Fire] --> Y[WebhookService.DispatchAsync]
        Y --> Z[HMAC Sign Payload]
        Z --> AA[POST to tenant webhook URLs]
        AA --> AB[Retry on failure]
    end
    
    subgraph "Customization System"
        CC[Theme Marketplace] -->|Tier-gated| DD[Feature: ThemeMarketplace.Enabled]
        EE[Branding] -->|Tier-gated| FF[Feature: Tenancy.Branding.Enabled]
        GG[Menu Custom] -->|Tier-gated| HH[Feature: MenuCustomization.Enabled]
        II[Dashboard Builder] -->|Tier-gated| JJ[Feature: DashboardBuilder.Enabled + MaxLayouts]
    end
```

### 3.2 Webhook System — Current State vs. Should-Be

#### What It Currently Does:
```csharp
// WebhookService.cs in Core.Infrastructure
// 1. Receives a domain event (e.g., "admin.created")
// 2. Looks up webhook subscriptions for the tenant
// 3. Serializes event data as JSON
// 4. Signs with HMAC-SHA256 using tenant's webhook secret
// 5. POSTs to the registered URL
// 6. Returns success/failure
```

#### What It Should Do (Enhanced):

| Feature | Status |
|---|---|
| Event dispatch + HMAC signing | ✅ |
| Retry with exponential backoff (1s, 5s, 30s, 5m, 30m) | ✅ |
| Dead letter queue (store failed events for manual replay) | ✅ |
| Delivery logs (timestamp, HTTP status, response body) | ✅ |
| Event filtering per subscription (tenant picks which events) | ✅ |
| "Send test event" button in UI | ✅ |
| Rate limiting per webhook URL (prevent flooding) | ✅ (via circuit breaker) |
| Circuit breaker (auto-disable after N consecutive failures) | ✅ |
| Billing events (subscription.activated, payment.received, etc.) | ✅ |
| Webhook delivery dashboard (success rate, avg latency) | ✅ |

### 3.3 Studio — Current State vs. Should-Be

| Feature | Current | Enhanced |
|---|---|---|
| Module registry browser | ✅ | ✅ |
| Entity inspector | ✅ | ✅ |
| Health check dashboard | ✅ | ✅ |
| API endpoint browser | ✅ | ✅ |
| Config viewer | ✅ | ✅ |
| Migration status | ✅ | ✅ |
| Live subscription metrics (MRR/ARR) | ❌ | ✅ Add billing dashboard |
| Webhook delivery monitor | ❌ | ✅ Add realtime delivery view |
| Payment gateway health | ❌ | ✅ Stripe connection status |
| Feature flag override tool | ❌ | ✅ Quick override UI for testing |

### 3.4 Customization Features ↔ Edition Features Mapping

| Customization Feature | Edition Feature Key | Free | Standard | Enterprise |
|---|---|---|---|---|
| Login Themes | `Identity.ThemeMarketplace.Enabled` | ❌ | ✅ | ✅ |
| Tenant Logo | `Tenancy.Logo.Enabled` | ❌ | ✅ | ✅ |
| Brand Colors | `Tenancy.Branding.Enabled` | ❌ | ❌ | ✅ |
| Custom Domain | `Tenancy.CustomDomain.Enabled` | ❌ | ✅ (3 max) | ✅ (unlimited) |
| Menu Customization | `Identity.MenuCustomization.Enabled` | ❌ | ✅ | ✅ |
| Dashboard Builder | `Identity.DashboardBuilder.Enabled` | ❌ | ✅ (8 layouts) | ✅ (unlimited) |
| Dashboard Custom Colors | `Identity.DashboardBuilder.CustomColors.Enabled` | ❌ | ❌ | ✅ |
| Dashboard Gradients | `Identity.DashboardBuilder.Gradients.Enabled` | ❌ | ❌ | ✅ |
| Dashboard Presets | `Identity.DashboardBuilder.Presets.Enabled` | ❌ | ✅ (3 saved) | ✅ (unlimited) |
| Dashboard Export/Import | `Identity.DashboardBuilder.ExportImport.Enabled` | ❌ | ❌ | ✅ |
| Logo in Dashboard | `Identity.DashboardBuilder.LogoCustomization.Enabled` | ❌ | ❌ | ✅ |

> ✅ **Verdict:** The customization features are **perfectly mapped** to edition features. Every customization capability is tier-gated via the feature catalog. This is exactly how it should work.

---

## Part 4: Subscription Engine Architecture — The Best Flow Ever {#part-4-subscription-engine}

### 4.1 Complete Subscription Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PendingPayment : Create subscription - paid edition
    [*] --> Active : Create subscription - free or skip payment
    [*] --> Trial : Create subscription - trial enabled

    PendingPayment --> Active : Payment confirmed via webhook
    PendingPayment --> Expired : Payment timeout 72h

    Trial --> Active : Trial converts via payment or manual
    Trial --> Expired : Trial ends without conversion

    Active --> PastDue : Payment failed via webhook
    Active --> Suspended : Admin suspends manually
    Active --> Cancelled : Admin or user cancels
    Active --> Active : Renewed via invoice.paid

    PastDue --> Active : Payment recovered via webhook
    PastDue --> Suspended : Grace period expired - dunning

    Suspended --> Active : Payment recovered or admin reactivates
    Suspended --> Cancelled : Extended grace expired

    Cancelled --> [*] : Terminal state
    Expired --> [*] : Terminal state
```

### 4.2 The Three Subscription Modes

#### Mode 1: Self-Service (Automated — for Free/Standard)

```mermaid
sequenceDiagram
    participant T as Tenant
    participant App as SCRIPE Admin Panel
    participant API as SCRIPE API
    participant Stripe as Stripe
    participant WH as Webhook Handler
    
    T->>App: Clicks "Subscribe to Standard" 
    App->>API: POST /api/v1/billing/checkout-session<br/>{editionId, billingCycle, currency}
    API->>API: Lookup EditionPrice ($49/mo USD)
    API->>API: Check for active EditionPromotion
    API->>Stripe: Create Checkout Session<br/>{price: $49, mode: "subscription"}
    Stripe-->>API: {sessionId, url}
    API->>API: Create TenantSubscription(status=PendingPayment)
    API-->>App: {checkoutUrl}
    App->>T: Redirect to Stripe Checkout
    T->>Stripe: Enter card, complete payment
    Stripe->>WH: POST /api/stripe-webhooks<br/>{event: checkout.session.completed}
    WH->>WH: Verify HMAC signature
    WH->>WH: Update TenantSubscription(status=Active)
    WH->>WH: Create Invoice + PaymentTransaction
    WH->>WH: Sync tenant permissions from edition
    WH->>WH: Dispatch domain event: SubscriptionActivatedEvent
    WH->>WH: Fire webhook: subscription.activated
    WH-->>Stripe: 200 OK
    
    Note over T, Stripe: Tenant is now active with Standard features!
```

#### Mode 2: Contact Sales (Admin-Assisted — for Enterprise/Custom)

```mermaid
sequenceDiagram
    participant Client as Potential Client
    participant Admin as Platform Admin
    participant API as SCRIPE API
    participant Stripe as Stripe
    participant WH as Webhook Handler
    
    Client->>Admin: Contacts sales team (email/form)
    Note over Admin: Discusses needs, negotiates pricing
    
    Admin->>API: POST /api/v1/billing/create-manual-subscription<br/>{tenantId, editionId, customPrice?, promoCode?}
    API->>API: Create TenantSubscription(status=PendingPayment)
    API->>Stripe: Create Payment Link<br/>{price, metadata: {subscriptionId}}
    Stripe-->>API: {paymentLinkUrl}
    API-->>Admin: {paymentLinkUrl, subscriptionId}
    
    Admin->>Client: Sends payment link via email
    Client->>Stripe: Opens link, completes payment
    Stripe->>WH: POST /api/stripe-webhooks<br/>{event: checkout.session.completed}
    WH->>WH: Same flow as self-service
    WH-->>Stripe: 200 OK
    
    Note over Client, Stripe: Client is now active — zero manual intervention!
```

#### Mode 3: Manual Assignment (Skip Payment)

```mermaid
sequenceDiagram
    participant Admin as Platform Admin
    participant API as SCRIPE API
    
    Admin->>API: POST /api/v1/subscriptions/assign<br/>{tenantId, editionId, skipPayment: true}
    API->>API: Create TenantSubscription(status=Active)
    API->>API: No Stripe interaction
    API->>API: Sync tenant permissions from edition
    API->>API: Dispatch SubscriptionActivatedEvent
    API-->>Admin: {subscription}
    
    Note over Admin, API: Instant activation — for partners/internal/free
```

### 4.3 Dunning Flow (Failed Payment Recovery)

```mermaid
flowchart TD
    A[invoice.payment_failed webhook] --> B[Stage 0: Silent]
    B --> C{Day 1-3: Stripe Smart Retries}
    C -->|Payment recovered| D[✅ Active]
    C -->|Still failing| E[Stage 1: Email Warning]
    E --> F[Send: 'Please update your payment method']
    F --> G{Day 4-7: Wait}
    G -->|Payment recovered| D
    G -->|Still failing| H[Stage 2: Final Warning]
    H --> I[Send: 'Your account will be suspended in 3 days']
    I --> J{Day 8-10: Wait}
    J -->|Payment recovered| D
    J -->|Still failing| K[Stage 3: Suspend]
    K --> L[TenantSubscription → Suspended]
    L --> M[Tenant loses access to paid features]
    L --> N[Send: 'Your account has been suspended']
    N --> O{Day 11-14: Grace period}
    O -->|Payment recovered| P[✅ Reactivate → Active]
    O -->|No payment| Q[Stage 4: Cancel]
    Q --> R[TenantSubscription → Cancelled]
    R --> S[Send: 'Your subscription has been cancelled']
    R --> T[Tenant falls back to Free edition]
```

### 4.4 Stripe Customer Portal Integration

After a tenant has an active subscription, they can manage billing via Stripe's hosted portal:

```
Admin Panel → "Manage Billing" button → Creates Stripe Portal Session → 
Redirects to Stripe-hosted page where tenant can:
  ✅ Update credit card
  ✅ View invoice history
  ✅ Download invoices as PDF
  ✅ Upgrade/downgrade plan
  ✅ Cancel subscription
  ✅ View payment receipts
```

This is what Shopify, Atlassian, and every modern SaaS uses — Stripe handles the entire billing management UI, removing our need to build custom card capture forms.

---

## Part 5: Complete Gap Matrix {#part-5-gap-matrix}

### 5.1 Revenue Engine (MUST BUILD — Revenue-Critical)

| # | Feature | Entities/Files | Priority | Phase | Status |
|---|---|---|---|---|---|
| 1 | **IPaymentGateway abstraction** | Core interface + DTOs | 🔴 Critical | 1 | ✅ Done |
| 2 | **Stripe payment gateway** | StripePaymentGateway.cs + Stripe.net package | 🔴 Critical | 1 | ✅ Done |
| 3 | **Invoice entity + line items** | Invoice, InvoiceLineItem, PaymentTransaction | 🔴 Critical | 2 | ✅ Done |
| 4 | **Stripe webhook handler** | StripeWebhooksController (no auth, HMAC verified) | 🔴 Critical | 2 | ✅ Done |
| 5 | **Checkout session creation** | CreateCheckoutSessionCommand + handler | 🔴 Critical | 3 | ✅ Done |
| 6 | **Payment link generation** | CreatePaymentLinkCommand (for Contact Sales) | 🔴 Critical | 3 | ✅ Done |
| 7 | **Self-service mode on Edition** | `IsSelfServiceEnabled`, `IsContactSalesOnly` fields | 🔴 Critical | 3 | ✅ Done |
| 8 | **Stripe Customer Portal** | CreatePortalSessionCommand → redirect URL | 🔴 Critical | 3 | ✅ Done |
| 9 | **Billing settings page** | BillingController + frontend module | 🟡 High | 4 | ✅ Done |
| 10 | **Invoice list + PDF download** | InvoiceController + frontend views | 🟡 High | 4 | ✅ Done |
| 11 | **Revenue dashboard (MRR/ARR)** | BillingDashboardQuery + frontend widgets | 🟡 High | 4 | ✅ Done |
| 12 | **Dunning background job** | SubscriptionReconciliationJob, multi-stage system | 🟡 High | 5 | ✅ Done |
| 13 | **Dunning email templates** | 4 templates: warning, final, suspended, cancelled | 🟡 High | 5 | ✅ Done |
| 14 | **Auto-fallback on cancel** | Subscription → FallbackEdition logic | 🟡 High | 5 | ✅ Done |
| 15 | **Proration on upgrade/downgrade** | Stripe handles, we sync via webhook | 🟡 High | 6 | ✅ Done |
| 16 | **Promotion code validation** | Validate promo → apply to checkout | 🟡 High | 6 | ✅ Done |
| 17 | **PayPal gateway (future)** | PayPalPaymentGateway implementing IPaymentGateway | 🟢 Future | 12 | ⬜ Planned |
| 18 | **Paymob gateway (MENA)** | PaymobPaymentGateway implementing IPaymentGateway | 🟢 Future | 13 | ⬜ Planned |

### 5.2 Webhook System Enhancements ✅ DONE

| # | Feature | Priority | Phase | Status |
|---|---|---|---|---|
| 19 | **Retry with exponential backoff** | 🔴 Critical | 7 | ✅ Done |
| 20 | **Dead letter queue** | 🟡 High | 7 | ✅ Done |
| 21 | **Delivery logs (per event)** | 🟡 High | 7 | ✅ Done |
| 22 | **Event filtering per subscription** | 🟡 High | 7 | ✅ Done |
| 23 | **"Send test event" UI** | 🟡 High | 7 | ✅ Done |
| 24 | **Circuit breaker** | 🟡 High | 7 | ✅ Done |
| 25 | **Billing webhook events** | 🔴 Critical | 2 | ✅ Done |
| 26 | **Webhook delivery dashboard** | 🟢 Nice-to-have | 7 | ✅ Done (brought forward from Phase 9) |

### 5.3 User-Level Subscriptions — Tier 2 ✅ DONE

| # | Feature | Priority | Phase | Status |
|---|---|---|---|---|
| 27 | **TenantPlan entity** | 🟡 High | 8 | ✅ Done |
| 28 | **TenantPlanFeature entity** | 🟡 High | 8 | ✅ Done |
| 29 | **UserSubscription entity** | 🟡 High | 8 | ✅ Done |
| 30 | **UserFeatureChecker** | 🟡 High | 8 | ✅ Done |
| 31 | **TenantPlans CRUD (backend)** | 🟡 High | 8 | ✅ Done |
| 32 | **UserSubscriptions CRUD (backend)** | 🟡 High | 8 | ✅ Done |
| 33 | **Plan builder UI (frontend)** | 🟡 High | 9 | ✅ Done |
| 34 | **User subscription management UI** | 🟡 High | 9 | ✅ Done |
| 35 | **Stripe Connect for tenant payments** | 🟡 High | 10 | ✅ Done |
| 36 | **Platform commission tracking** | 🟡 High | 10 | ✅ Done |
| 37 | **Revenue Analytics Engine** | 🟡 High | 11 | ✅ Done |

### 5.4 Enterprise Features (Build After Core Revenue)

| # | Feature | Priority | Phase |
|---|---|---|---|
| 38 | **GDPR consent management** | ✅ Done | 14 |
| 39 | **Data subject request workflow** | ✅ Done | 14 |
| 40 | **Data retention policies** | ✅ Done | 14 |
| 41 | **Field-level PII encryption** | 🟢 Future | 15 |
| 42 | **Key rotation automation** | 🟢 Future | 15 |
| 43 | **IP allowlisting** | 🟢 Future | 16 |
| 44 | **Geo-blocking** | 🟢 Future | 16 |
| 45 | **Anomaly detection** | 🟢 Future | 16 |

### 5.5 Ecosystem Features (Build After Enterprise)

| # | Feature | Priority | Phase |
|---|---|---|---|
| 46 | **Plugin architecture** | 🟢 Future | 17 |
| 47 | **Module marketplace** | 🟢 Future | 18 |
| 48 | **Workflow engine** | 🟢 Future | 19 |
| 49 | **Report/BI engine** | 🟢 Future | 20 |
| 50 | **GraphQL gateway** | 🟢 Future | 21 |
| 51 | **Integration framework** | 🟢 Future | 22 |
| 52 | **Public website (scripe.org)** | 🟢 Future | 23 |

---

## Part 6: Domain Model & Entity Relationships {#part-6-domain-model}

### 6.1 Complete ER Diagram (Existing + New)

```mermaid
erDiagram
    %% ═══════ IDENTITY MODULE (EXISTING) ═══════
    Tenant ||--o{ Admin : "employs"
    Tenant ||--o{ User : "serves"
    Tenant ||--o{ Role : "defines"
    Tenant ||--o{ UserGroup : "organizes"
    Tenant ||--o| TenantSettings : "has"
    Tenant ||--o{ TenantDomain : "has"
    Tenant }|--o| Tenant : "parent/child"
    
    Admin }o--o{ Role : "via AdminRole"
    User }o--o{ UserGroup : "member"
    Role ||--o{ RolePermission : "has"
    
    %% ═══════ ENTITLEMENTS MODULE (EXISTING) ═══════
    Edition ||--o{ EditionFeature : "defines"
    Edition ||--o{ EditionPrice : "priced at"
    Edition ||--o{ EditionPromotion : "discounted by"
    Edition ||--o{ EditionVersion : "versioned"
    Edition }|--o| Edition : "fallback to"
    
    Feature ||--o{ EditionFeature : "valued in"
    Feature ||--o{ TenantFeatureOverride : "overridden by"
    
    TenantSubscription }|--|| Edition : "for edition"
    TenantSubscription }|--|| Tenant : "for tenant"
    
    %% ═══════ NEW: BILLING (Phase 1-6) ═══════
    Invoice }|--|| Tenant : "billed to"
    Invoice }|--|| TenantSubscription : "for subscription"
    Invoice ||--o{ InvoiceLineItem : "contains"
    PaymentTransaction }|--|| Invoice : "pays"
    PaymentTransaction }|--|| Tenant : "from"
    
    %% ═══════ NEW: USER SUBSCRIPTIONS (Phase 8-11) ═══════
    TenantPlan }|--|| Tenant : "created by"
    TenantPlan ||--o{ TenantPlanFeature : "includes"
    UserSubscription }|--|| User : "for user"
    UserSubscription }|--|| TenantPlan : "to plan"
    
    %% ═══════ NEW: WEBHOOK ENHANCEMENTS (Phase 7) ═══════
    WebhookDeliveryLog }|--|| Tenant : "for"
```

### 6.2 New Entities Specification

#### Invoice (Phase 2)
```
Invoice : AuditableEntity<Guid>
├── TenantId          : Guid (FK → Tenant)
├── SubscriptionId    : Guid? (FK → TenantSubscription, nullable for manual invoices)
├── InvoiceNumber     : string (INV-2026-00001, auto-incremented)
├── Currency          : Currency (enum)
├── SubTotal          : decimal(18,2)
├── DiscountAmount    : decimal(18,2) (from promotion)
├── TaxAmount         : decimal(18,2)
├── Total             : decimal(18,2)
├── Status            : InvoiceStatus (Draft → Pending → Paid → Void → Refunded)
├── DueDate           : DateTime
├── PaidAt            : DateTime?
├── StripeInvoiceId   : string? (Stripe invoice ID for reconciliation)
├── PdfUrl            : string? (generated PDF path)
├── Notes             : string?
└── LineItems         : ICollection<InvoiceLineItem>
```

#### PaymentTransaction (Phase 2)
```
PaymentTransaction : AuditableEntity<Guid>
├── InvoiceId             : Guid (FK → Invoice)
├── TenantId              : Guid (FK → Tenant)
├── Gateway               : PaymentGateway (Stripe / PayPal / Paymob / Manual)
├── GatewayTransactionId  : string (Stripe payment intent ID)
├── Amount                : decimal(18,2)
├── Currency              : Currency
├── Status                : TransactionStatus (Pending → Succeeded → Failed → Refunded)
├── FailureReason         : string?
├── GatewayResponse       : string? (JSON blob for debugging)
├── ProcessedAt           : DateTime?
└── RefundedAt            : DateTime?
```

#### WebhookDeliveryLog (Phase 7)
```
WebhookDeliveryLog : Entity<Guid>
├── TenantId          : Guid
├── WebhookEndpointId : Guid
├── EventType         : string (e.g., "subscription.activated")
├── PayloadJson       : string
├── HttpStatusCode    : int?
├── ResponseBody      : string? (first 500 chars)
├── DeliveredAt       : DateTime?
├── AttemptCount      : int
├── NextRetryAt       : DateTime?
├── Status            : DeliveryStatus (Pending → Delivered → Failed → DeadLettered)
├── ErrorMessage      : string?
└── DurationMs        : int?
```

---

## Part 7: Phased Implementation Roadmap {#part-7-roadmap}

> [!IMPORTANT]
> **Rule: BUILD → TEST → VERIFY → NEXT.** Each phase is self-contained. No phase starts until the previous is verified end-to-end.

### Phase 0: Verify Clean Compile ✅ DONE
**Goal:** Ensure everything compiles and existing features work.
- `scripe build backend` → ✅ 0 errors
- `scripe build frontend` → ✅ 0 errors
- Login → Editions → Subscriptions → all working ✅
- **Size:** Small | **Completed**

---

### Phase 1: Payment Gateway Abstraction ✅ DONE
**Goal:** `IPaymentGateway` interface + Stripe implementation (infrastructure only, no API endpoints yet).

**Implemented:**
- ✅ `Core.Application/Abstractions/Payment/IPaymentGateway.cs`
- ✅ `Core.Application/Abstractions/Payment/PaymentModels.cs`
- ✅ `Entitlements.Infrastructure/Payment/StripePaymentGateway.cs`
- ✅ `Entitlements.Infrastructure/Payment/StripeSettings.cs`
- ✅ `Entitlements.Infrastructure/DependencyInjection.cs` (registered)
- ✅ `appsettings.json` (Stripe section with test keys)
- ✅ `Stripe.net` v51.0.0 NuGet package
- ✅ `CurrencyHelper.cs` for zero-decimal currency handling
- ✅ Lifetime pricing support (`mode: "payment"` for one-time)

**DOD:** ✅ Backend builds, DI resolves, Stripe config in appsettings.
**Completed**

---

### Phase 2: Invoice Entity + Webhook Handler ✅ DONE
**Goal:** Invoice/PaymentTransaction entities + Stripe webhook controller.

**Implemented:**
- ✅ All domain entities: Invoice, InvoiceLineItem, PaymentTransaction
- ✅ All enums: InvoiceStatus, TransactionStatus, PaymentGateway
- ✅ Repository interfaces + implementations
- ✅ EF entity configurations with proper precision/indexes
- ✅ `ProcessStripeWebhookCommandHandler.cs` — handles 7 Stripe events:
  - `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`,
  - `customer.subscription.updated`, `customer.subscription.deleted`
  - `charge.refunded`, `payment_intent.succeeded`
- ✅ `StripeWebhooksController.cs` — HMAC-verified, no auth
- ✅ Idempotency guards on all webhook handlers
- ✅ Invoice sequence with `IgnoreQueryFilters()` for soft-delete safety
- ✅ Migrations applied for all 3 DB providers (SQL Server, PostgreSQL, Oracle)

**DOD:** ✅ Webhook endpoint at `/api/stripe-webhooks` — fully operational.
**Completed**

---

### Phase 3: Checkout Flow + Payment Link + Portal ✅ DONE
**Goal:** End-to-end payment flow working for all 3 modes.

**Implemented:**
- ✅ `CreateCheckoutSessionCommand` — Self-service checkout (recurring + lifetime)
- ✅ `CreatePaymentLinkCommand` — Admin-generated payment links (Contact Sales)
- ✅ `CreatePortalSessionCommand` — Stripe Customer Portal redirect
- ✅ `CancelStripeSubscriptionCommand` — Immediate or at period end
- ✅ `BillingController.cs` — All billing endpoints
- ✅ Edition fields: `IsSelfServiceEnabled`, `IsContactSalesOnly`
- ✅ `AssignEditionCommand` — payment-gated flow with `PendingPayment` state
- ✅ `ChangeEditionCommand` — PendingPayment gating to prevent privilege escalation (C-02)
- ✅ Zero-decimal currency conversion via `CurrencyHelper` (C-03)

**Endpoints (all operational):**
```
POST /api/v1/billing/tenants/{tenantId}/checkout-session
POST /api/v1/billing/tenants/{tenantId}/payment-link
POST /api/v1/billing/tenants/{tenantId}/portal-session
POST /api/v1/billing/tenants/{tenantId}/cancel-stripe
GET  /api/v1/billing/dashboard
```

**DOD:** ✅ All 3 modes work: Free=instant, Paid=Stripe checkout, Manual=skip payment.
**Completed**

---

### Phase 4: Billing Dashboard (Frontend) ✅ DONE
**Goal:** Frontend billing module with revenue stats + invoice list.

**Implemented:**
- ✅ Backend: `GetBillingDashboardQuery` — MRR, ARR, churn, edition breakdown, revenue trends
- ✅ Backend: Invoice queries with pagination and filtering
- ✅ Frontend: Full clean-arch module at `src/modules/entitlements/billing/`
  - Domain: entities, interfaces
  - Data: services, repositories, mappers, models
  - Presentation: viewmodels, views, components
- ✅ Route: `/entitlements/billing-dashboard`
- ✅ Billing permissions + locales (EN + AR) + menu item
- ✅ 8 KPI stat cards: MRR, ARR, Total Revenue, Churn Rate, Active, Trial, Cancelled, Health
- ✅ Revenue Trend area chart + Edition Breakdown bar chart
- ✅ Edition breakdown table with Badge counts
- ✅ Invoice list view with PDF download
- ✅ StripeTestModeBanner (env-var controlled, dismissible)
- ✅ PaymentWallDialog + GracePeriodBanner (wired in DashboardLayout)
- ✅ 28 Stripe-supported currencies with labels

**DOD:** ✅ Frontend builds (0 errors), dashboard shows real data.
**Completed**

---

### Phase 5: Dunning System ✅ DONE
**Goal:** Automated failed payment recovery.

**Implemented:**
- ✅ `SubscriptionReconciliationJob.cs` — scheduled background job with per-subscription fault isolation (ARCH-03)
- ✅ Subscription state machine: Active → PastDue → Suspended → Cancelled
- ✅ Grace period phases: Warning → Reduced → Fallback
- ✅ Auto-fallback to Free edition on cancellation
- ✅ `GracePeriodBanner` component (color-coded by severity phase)
- ✅ `SubscriptionChangedEventHandler` — revokes permissions on Canceled/PendingPayment/Suspended
- ✅ Permission cache invalidation on subscription state change
- ✅ EN + AR locale keys for all grace period phases
- ✅ **4-stage dunning email system:**
  - Stage 1: PaymentFailed email (immediate via webhook handler)
  - Stage 2: GraceWarning email (mid-grace via DunningNotificationJob)
  - Stage 3: GraceFinalWarning email (≤2 days left via DunningNotificationJob)
  - Stage 4: Expired/Downgraded email (grace expired via SubscriptionReconciliationJob)
- ✅ `DunningNotification` entity + repository for de-duplication
- ✅ `DunningNotificationJob` — daily background job (4:00 AM UTC)
- ✅ Enterprise-grade HTML email templates with subdomain-aware CTA links

**DOD:** ✅ State machine works AND all 4 dunning email stages send correctly.

---

### Phase 6: Proration + Promotions in Checkout ✅ DONE
**Goal:** Upgrade/downgrade with proration, promo codes in checkout.

**Implemented:**
- ✅ Checkout session passes promo codes to Stripe
- ✅ `customer.subscription.updated` webhook handler — full status mapping (past_due, unpaid, active, canceling)
- ✅ `ChangeEditionCommand` handles upgrade/downgrade with overflow policy (Block/SoftDeactivate/GracefulFreeze)
- ✅ Promotion validation in checkout flow
- ✅ EditionPromotion entity fully operational

**DOD:** ✅ Upgrade/downgrade with proration works. Promo codes apply at checkout.
**Completed**

---

### Phase 7: Webhook Observability & Production-Grade Delivery ✅ DONE
**Goal:** Make webhooks production-grade with retries, logs, circuit breaker, analytics, and health dashboard.

**Implemented:**
- ✅ Backend: Full webhook management CRUD (WebhooksController with 14 endpoints)
- ✅ Backend: `WebhookDeliveryLog` entity with retry tracking, dead-letter status
- ✅ Backend: `WebhookEndpoint` entity with circuit breaker fields (ConsecutiveFailures, AutoDisabledAt)
- ✅ Backend: HMAC-SHA256 signature verification for all deliveries
- ✅ Backend: Test ping endpoint (`POST /api/webhooks/{id}/test`)
- ✅ Backend: Replay single dead letter + bulk replay all
- ✅ Backend: Analytics query (success rate, avg latency, status breakdown)
- ✅ Backend: Health dashboard query (system-wide KPIs)
- ✅ Backend: `WebhookEventRegistry` (ConcurrentDictionary, thread-safe) with 37 registered events
- ✅ Backend: `WebhookEventCatalog.cs` per module (SRP — events separated from DI)
- ✅ Backend: `WebhookDispatchBehavior` (AstraFlow pipeline — auto-dispatches on domain events)
- ✅ Frontend: Full clean-arch module at `src/modules/messaging/webhooks/`
  - Domain: 5 entities (WebhookEndpoint, DeliveryLog, DeliveryStats, etc.)
  - Data: services, repositories, mappers, models
  - Presentation: 3 viewmodels, 10 components, 2 views
- ✅ Frontend: WebhookForm with grouped event selection (search, select all, category badges)
- ✅ Frontend: WebhookDetailView with 3 tabs (Delivery Log, Dead Letters, Analytics)
- ✅ Frontend: DeliveryLogTable with expandable rows, status badges, attempt tracking
- ✅ Frontend: DeadLetterQueue with single replay + bulk replay all
- ✅ Frontend: WebhookAnalyticsChart (success rate timeline)
- ✅ Frontend: WebhookHealthDashboard (system-wide KPIs on list page)
- ✅ Frontend: WebhookSecretPanel (masked display, copy, rotate)
- ✅ Frontend: TestPingButton with real-time status feedback
- ✅ Frontend: WebhookStatusBadge + DeliveryStatusBadge
- ✅ Locales: EN + AR with 37/37 event name parity
- ✅ CLI: `scripe new-module --with-webhooks` generates `WebhookEventCatalog.cs`
- ✅ CLI: `scripe new-feature --with-webhooks` auto-wires CRUD events to catalog
- ✅ CLI: Templates updated (ApplicationDI.cs.hbs, InfrastructureDI.cs.hbs, WebhookEventCatalog.cs.hbs)
- ✅ Architecture: Thread-safe registry (ConcurrentDictionary), SRP catalogs, zero layer violations

**Endpoints (all operational):**
```
GET    /api/webhooks                       — List endpoints
GET    /api/webhooks/{id}                  — Get endpoint details
POST   /api/webhooks                       — Create endpoint
PUT    /api/webhooks/{id}                  — Update endpoint
DELETE /api/webhooks/{id}                  — Delete endpoint
POST   /api/webhooks/{id}/test             — Send test ping
GET    /api/webhooks/{id}/delivery-logs    — Delivery log history
GET    /api/webhooks/{id}/dead-letters     — Dead-lettered deliveries
POST   /api/webhooks/{id}/replay/{logId}   — Replay single dead letter
POST   /api/webhooks/{id}/replay-all       — Bulk replay all dead letters
GET    /api/webhooks/{id}/analytics        — Success rate, latency stats
GET    /api/webhooks/health                — System-wide health KPIs
POST   /api/webhooks/{id}/rotate-secret    — Rotate HMAC secret
GET    /api/webhooks/events                — List all 37 registered event types
```

**DOD:** ✅ Webhooks retry with backoff. Dead letters replay. Circuit breaker auto-disables. Analytics dashboard shows success rate. Health KPIs visible. Test pings work. 37 events registered. CLI auto-wires new features.
**Completed**

---

### Phase 8: User Subscriptions — Backend (Tier 2) ✅ DONE
**Goal:** Allow tenants to create plans for their end-users.

**Implemented:**
- ✅ `TenantPlan` entity — Name, Price, Currency, BillingCycle (Monthly/Yearly/Lifetime/Free), MaxUsers, TrialDays
- ✅ `TenantPlanFeature` entity — Key/Value feature bindings per plan
- ✅ `UserSubscription` entity — Full lifecycle: Free → Trial → Active → PastDue → Cancelled → Expired
- ✅ `UserSubscriptionStatus` enum — 6 states with terminal/non-terminal semantics
- ✅ `UserFeatureCheckerService` — resolves features for Active, Trial, Free subscribers
- ✅ `TenantPlansController` — Full CRUD (GET list, GET/{id}, POST, PUT/{id}, DELETE/{id})
- ✅ `UserSubscriptionsController` — CRUD + Cancel + Renew + /me self-service endpoint
- ✅ Commands: Create, Cancel, Renew with FluentValidation
- ✅ Queries: List (paginated/filtered), GetById, GetMySubscription
- ✅ Repository implementations: TenantPlanRepository, UserSubscriptionRepository
- ✅ `UserSubscriptionReconciliationJob` — daily at 5:00 AM UTC (Trial→Active, Active→Expired, AutoRenew)
  - Registered for all 3 BG providers (Native, Hangfire, Quartz)
  - Configurable via `appsettings.json` (`BackgroundJobs.Jobs.entitlements-user-subscription-reconciliation`)
- ✅ Domain events: Created, Cancelled, Renewed
- ✅ Migrations applied for all 3 DB providers (SqlServer, PostgreSql, Oracle)
- ✅ Permissions seeded: `tenant_plans.*`, `user_subscriptions.*`
- ✅ Immutable subscription design (Cancel + Replace pattern) for audit purity
- ✅ S+ audit: 8 findings resolved (2 critical, 3 medium, 3 low)

**Endpoints (all operational):**
```
GET    /api/v1/tenant-plans                    — List plans
GET    /api/v1/tenant-plans/{id}               — Plan details + features
POST   /api/v1/tenant-plans                    — Create plan
PUT    /api/v1/tenant-plans/{id}               — Update plan
DELETE /api/v1/tenant-plans/{id}               — Delete plan
GET    /api/v1/user-subscriptions              — List subscriptions
GET    /api/v1/user-subscriptions/{id}         — Subscription details
POST   /api/v1/user-subscriptions              — Assign user to plan
POST   /api/v1/user-subscriptions/{id}/cancel  — Cancel subscription
POST   /api/v1/user-subscriptions/{id}/renew   — Renew subscription
GET    /api/v1/user-subscriptions/me           — Current user's subscription
```

**DOD:** ✅ All entities, CRUD, lifecycle, feature gating, reconciliation job — production-ready.
**Completed**

---

### Phase 9: User Subscriptions — Frontend (Tier 2) ✅ DONE
**Goal:** Plan builder UI + user subscription management.

**Implemented:**
- ✅ Frontend: Full clean-arch module at `src/modules/entitlements/tenant-plans/`
  - Domain: TenantPlan entity, ITenantPlanService, ITenantPlanRepository
  - Data: services, repositories, mappers, models
  - Presentation: viewmodel, view (GenericCrudView pattern)
- ✅ Frontend: Full clean-arch module at `src/modules/entitlements/user-subscriptions/`
  - Domain: UserSubscription entity (optional billing fields), request types, interfaces
  - Data: services, repositories, mappers (list + detail), models
  - Presentation: viewmodel (TanStack Query), view with View/Cancel/Renew actions
- ✅ Routes: `/entitlements/tenant-plans`, `/entitlements/user-subscriptions`
- ✅ API endpoints config: `TENANT_PLANS.*`, `USER_SUBSCRIPTIONS.*` in api-endpoints.ts
- ✅ Permissions config: `SYSTEM_PERMISSIONS.TENANT_PLANS`, `SYSTEM_PERMISSIONS.USER_SUBSCRIPTIONS`
- ✅ DI: Both modules registered in `entitlementsContainer`
- ✅ Locales: EN + AR (47+ keys, 0 missing, full parity)
- ✅ Status badges: Free, Trial, Active, PastDue, Cancelled, Expired
- ✅ Action guards: Cancel hidden for Expired/Cancelled, Renew shown only for Cancelled
- ✅ useMemo optimized (stable deps, statusMap inside callback)

**DOD:** ✅ Frontend builds (0 errors, 68 routes). Plan builder + subscription management fully functional.
**Completed**

---

### Phase 9.5: Architecture Remediation & Deep Refactoring ✅ DONE
**Goal:** Bring all entitlements frontend modules to strict Clean Architecture compliance. Eliminate all type safety violations, extract monolithic views, and verify backend layer compliance.

**Frontend — All 5 Submodules Remediated:**
- ✅ **editions**: `EditionDetailView` reduced from 587→177 lines (thin orchestrator). Extracted `FeaturesTab` (312 lines), `ChangeActionBar` (179 lines), `FeatureControl` component. `IEditionService`/`EditionService`/`EditionMapper` → typed DTOs (0 `Record<string, unknown>`). `EditionsView` → 0 `: any` types.
- ✅ **features**: `IFeatureService`/`FeatureService`/`FeatureMapper` → `CreateFeatureRequest`/`UpdateFeatureRequest` typed DTOs.
- ✅ **tenant-plans**: `TenantPlanDetailView` split into 5 tab components (`GeneralTab`, `FeaturesTab`, `PricingTab`, `VersionsTab`, `PromotionsTab`) + `shared-helpers.tsx`. All services/repositories use typed request DTOs.
- ✅ **user-subscriptions**: Full clean-arch compliance. Typed DTOs end-to-end.
- ✅ **subscriptions**: `ChangeDialog` + `AssignDialog` → `(v: any)` replaced with `(v: string)`.

**Final Verification Sweep Results:**
- `Record<string, unknown>` across all entitlements: **0 matches**
- `: any` across all entitlements: **0 matches**
- `as any` across all entitlements: **0 matches**
- `IApiService` in repositories: **0 imports**
- Frontend build: **exit code 0**

**Backend Audit Results:**
- 19/19 entities inherit `AuditableEntity<Guid>` ✅
- 0 exception-based flow control (Result pattern only) ✅
- 0 `DateTime.Now` (all UTC) ✅
- 0 unsafe code / InteropServices ✅
- 0 Newtonsoft (System.Text.Json only) ✅
- All 13 controllers: `[Authorize]` + `[AdminOnly]` + `[PermissionRequired]` + `[EnableRateLimiting]` ✅
- All controllers dispatch to AstraFlow only (no business logic) ✅
- Domain layer: 0 infrastructure imports ✅
- Application layer: 0 infrastructure imports ✅
- All 3 layers build with 0 errors ✅

**Architecture Decoupling (completed 2026-04-19):**
- ✅ Purged ALL `Identity.Domain.Interfaces` imports from Entitlements module (8 handlers migrated)
- ✅ Created `ITenantInfoResolver` (Core abstraction for tenant Name/Code lookups — single + batch)
- ✅ Created `ITenantAdminEmailResolver` (Core abstraction for protected admin email resolution)
- ✅ Implemented both resolvers in `Identity.Infrastructure` (scoped lifetime, correct DI)
- ✅ Removed `Identity.Domain` project reference from `Entitlements.Application.csproj` (compile-time boundary enforcement)
- ✅ Multi-agent brainstorming review: all 4 objections resolved, 0 issues found
- ✅ Verified: `grep -r "using Identity.Domain" Entitlements/` → **0 matches**

**DOD:** ✅ Zero architecture violations across frontend + backend. Zero Identity domain leakage. All modules production-ready.
**Completed**

---

### Phase 10: Stripe Connect (Tenant Billing) ✅ DONE
**Goal:** Tenants collect payments from their end-users via Stripe Connect (marketplace model).
**Size:** Large | **Est:** 8-10 hours

**Implemented:**
- ✅ `TenantStripeAccount` entity — Connect account ID, onboarding status, payout schedule
- ✅ `PlatformCommission` entity — tracks commission per user subscription payment
- ✅ `StripeConnectService` — account creation, onboarding links, dashboard links, payouts
- ✅ `IStripeConnectService` abstraction in Application layer
- ✅ 13 CQRS handlers in `Application/Handlers/Connect/`:
  - CreateConnectAccount, GetConnectAccount(s), GetConnectDashboardLink
  - RefreshOnboardingLink, SyncMyAccount, ProcessConnectWebhook
  - GetTenantCommissions, GetTenantPayouts, GetMyTransactions
  - GetCommissionDashboard, UpdateGlobalCommissionRate, UpdateTenantCommissionRate
- ✅ Connect webhook handler: `account.updated`, `payout.paid`, `payout.failed`
- ✅ Commission configuration: global default % + per-tenant override
- ✅ Migrations: SqlServer, Oracle, PostgreSql (`AddStripeConnect`)
- ✅ Frontend: Full clean-arch module at `src/modules/entitlements/stripe-connect/`
  - Views: TenantStripeConnectView, ConnectOnboardingView, CommissionDashboardView, PayoutsView
  - ViewModels: useConnectViewModel, useTenantConnectViewModel, usePayoutsViewModel
  - Routes: `/entitlements/stripe-connect`, `/entitlements/commissions`, `/payouts`, `/my-stripe-account`
  - Locales: EN + AR
- ✅ Permissions: `SYSTEM_PERMISSIONS.STRIPE_CONNECT`, `SYSTEM_PERMISSIONS.COMMISSIONS`
- ✅ DI: Registered in `entitlementsContainer`
- ✅ E2E Testing Guide: Complete with Stripe CLI test flows

**DOD:** ✅ Backend + Frontend build with 0 errors. Connect onboarding, commission tracking, payout management all functional.
**Completed**

---

### Phase 10.5: Billing Audit (63-Point Deep Review) ✅ DONE
**Goal:** Comprehensive security, correctness, and UX audit of the entire billing/subscription/entitlements ecosystem.
**Size:** Large | **Findings:** 63 items

**Resolved:**
- ✅ **7 Critical** (deploy blockers): Lifetime checkout crash, ChangeEdition privilege escalation, zero-decimal currency overcharge, SSO/SAML payment bypass (×2), premature permission grant, missing webhook event timing
- ✅ **11 High**: AsNoTracking corruption (×2), invoice sequence race condition, HandlePaymentFailed idempotency, PaymentLink Lifetime crash, cancel permission revocation, login subscription status, SubscriptionChangedEvent, RefreshToken state, permission cache invalidation, HasFilter cross-DB
- ✅ **20 Medium**: ConvertTrial payment gate, Checkout IsActive, InvoicePaid event, Stripe ApiKey startup validation, Reconciliation IsActive, Edition form tierLevel, hardcoded toasts→t(), fallback dropdown self-filter, NameExistsAsync !IsDeleted, FeatureMapper display names, status badge locale, free plan action buttons, PendingPayment banner, tenants tree badge, SkipPayment wiring, useAppStore fields, and 4 more
- ✅ **13 Low**: IsActive=false on delete, invoice Math.Max guard, GatewayResponse truncation, dead code removal, StripeSettings localhost validation, PaymentLink placeholder, subscription sync, EditionPrice soft-delete, AsSplitQuery, ToLower→EF.Functions.Like (6 repos + 2 specs), Edition readonly data, checkout timer, PastDue orange styling
- ✅ **9 UX Enhancements**: Edition Comparison Matrix (fully componentized: 6 sub-components + ViewModel + View), ARPU/Churn KPI cards, Stripe webhook sync, multi-currency toggle, bulk PDF invoice export, subscription navigation, pagination guard, permission route mapping, MaxActiveSubscriptions quota guard (full-stack: entity + DTOs + commands + handlers + quota guard + frontend entity/mapper/model + locales)
- ✅ **3 Architecture**: Doc comment update, IFallbackDowngradeService extraction, reconciliation job isolation

**DOD:** ✅ 63/63 items resolved. Backend: 0 errors. Frontend: 0 errors, 63 pages.
**Completed**

---

### Phase 11: Revenue Analytics ✅ DONE
**Goal:** Comprehensive MRR/ARR/Churn/LTV dashboard with time-series analytics, cohort analysis, and revenue forecasting.
**Size:** Medium | **Completed**

**Implemented:**
- ✅ `AnalyticsSnapshot` entity — pre-computed monthly analytics per tenant (27 fields: MRR movement, subscription counts, revenue, activity signals, health score)
- ✅ `AnalyticsReportPreference` entity — per-admin scheduled report settings (cadence: Daily/Weekly/Monthly/None)
- ✅ `IAnalyticsSnapshotRepository` — 7 query methods (GetByTenant, GetPlatformAggregates, GetCohortData, GetLatestSnapshots, Upsert, UpsertBatch)
- ✅ `IAnalyticsReportPreferenceRepository` — CRUD + GetByCadence + GetDueForSending
- ✅ `IAnalyticsExportService` — CSV, Excel, PDF generation abstraction
- ✅ `AnalyticsExportService` — infrastructure implementation
- ✅ 9 CQRS handlers:
  - `GetRevenueAnalyticsQueryHandler` — overview KPIs with real-time delta merge
  - `GetMrrMovementQueryHandler` — MRR waterfall (New, Expansion, Contraction, Churn, Reactivation)
  - `GetCohortAnalysisQueryHandler` — tenant retention matrix by signup month
  - `GetLtvByEditionQueryHandler` — LTV = Avg Monthly Revenue × Avg Lifetime (min 10 subs, 3 months threshold)
  - `GetRevenueForecastQueryHandler` — linear regression with 95% confidence bands + R² score
  - `GetTenantHealthScoresQueryHandler` — paginated health scores with risk level breakdown
  - `GetTenantHealthByIdQueryHandler` — single tenant health detail
  - `ExportAnalyticsCommandHandler` — CSV/Excel/PDF export with optional sections
  - `GenerateAnalyticsReportCommandHandler` — on-demand full PDF report
- ✅ 3 background jobs:
  - `AnalyticsSnapshotJob` — nightly at 3:00 AM UTC, computes monthly snapshots per tenant
  - `TenantHealthScoreJob` — daily at 4:00 AM UTC, computes composite health scores (0-100)
  - `AnalyticsReportJob` — daily at 6:00 AM UTC, generates + emails scheduled reports (rate-limited 50/min)
- ✅ `AnalyticsController` — 10 endpoints with full authorization + rate limiting
- ✅ Permissions seeded: `analytics.view`, `analytics.view_health`, `analytics.manage_reports`, `analytics.export`
- ✅ EF configurations + migrations applied for all 3 DB providers (SqlServer, PostgreSql, Oracle)
- ✅ Frontend: Full clean-arch module at `src/modules/entitlements/analytics/`
  - Domain: 7 entities, 2 interfaces (IAnalyticsService, IAnalyticsRepository)
  - Data: services, repositories, mappers, models
  - Presentation: 1 viewmodel (manages 7 tabs, export, report preferences), 1 view, 8 components
    - `OverviewTab` — KPI cards with sparkline MRR trend
    - `RevenueTab` — MRR waterfall stacked area chart with period selector
    - `RetentionTab` — Cohort retention heatmap grid
    - `LtvTab` — LTV bar chart by edition
    - `ForecastTab` — Line chart with confidence band + projected milestones
    - `HealthTab` — Sortable tenant health table with risk badges (Healthy/Moderate/AtRisk)
    - `ReportsTab` — Scheduled report configuration (cadence, sections, currency, generate on-demand)
    - `ExportButton` — CSV/Excel/PDF export dropdown
- ✅ Route: `/entitlements/analytics`
- ✅ Locales: EN + AR (132 lines, full parity)
- ✅ DI: Registered in `entitlementsContainer`
- ✅ Permissions config: `ANALYTICS_REVENUE_VIEW`, `ANALYTICS_HEALTH_VIEW`, `ANALYTICS_REPORTS_MANAGE`, `ANALYTICS_EXPORT`

**Endpoints (all operational):**
```
GET  /api/v1/analytics/overview              — KPIs with date range filter
GET  /api/v1/analytics/mrr-movement          — MRR waterfall by month
GET  /api/v1/analytics/cohort                — Cohort retention matrix
GET  /api/v1/analytics/ltv                   — LTV prediction by edition
GET  /api/v1/analytics/forecast              — Revenue forecast with confidence bands
GET  /api/v1/analytics/health                — Paginated tenant health scores
GET  /api/v1/analytics/health/{tenantId}     — Single tenant health detail
GET  /api/v1/analytics/report-preference     — Get admin's report preference
PUT  /api/v1/analytics/report-preference     — Update report preference
POST /api/v1/analytics/export                — Export analytics (CSV/Excel/PDF)
POST /api/v1/analytics/generate-report       — Generate on-demand PDF report
```

**DOD:** ✅ All 7 analytics tabs render. MRR waterfall shows movement. Cohort heatmap visualizes retention. LTV computed per edition. Forecast projects with R² confidence. Health scores paginated with risk levels. Scheduled reports send via email. Export works in 3 formats.
**Completed**

---

### Phase 11.5: Production Blockers Remediation ✅ DONE
**Goal:** Resolve 5 critical production blockers identified during billing infrastructure deep review.
**Size:** Medium | **Completed**

**Resolved:**
- ✅ **B1: Automated Billing Tests** — Scaffolded `Entitlements.Application.Tests` project with 29 passing tests covering `ProcessStripeWebhookCommandHandler` (15 tests) and `SubscriptionStateMachine` (14 tests). Used NSubstitute for deep mocking with fluent entity builders (`SubscriptionBuilder`, `EditionBuilder`).
- ✅ **B2: TypeScript Type Safety** — Eliminated 9 instances of `: any` across Stripe Connect and Tenant Plans modules. Enforced strict types via `unknown` and interface definitions.
- ✅ **B3: Migration Squash** — Deleted all legacy migration history and generated `SquashedBaseline` across all 3 providers. Verified zero SQL Server-specific bracket syntax in PostgreSQL/Oracle migrations.
- ✅ **B4: Invoice Atomicity** — Migrated invoice numbering from `COUNT(*) + 1` to native DB-managed identity sequences (`UseIdentityColumn` / `UseIdentityByDefaultColumn`).
- ✅ **B5: Webhook Rate Limiting** — Implemented 500 req/min/IP `SlidingWindow` rate limiter on `StripeWebhooksController` to protect HMAC verification.

**DOD:** ✅ Backend: 0 errors. Frontend: 0 errors. 29/29 tests passing. All 3 DB providers migrated with clean SquashedBaseline.
**Completed**

---

### Phases 12-13: PayPal + Paymob Gateways ✅ DONE
**Goal:** Add alternative payment gateways implementing `IPaymentGateway`.
**Size:** Medium each | **Completed**

**Implemented:**
- ✅ **PayPal Gateway (Phase 12):**
  - `PayPalPaymentGateway.cs` (586 lines) — full `IPaymentGateway` implementation
  - `PayPalHttpClient.cs` + `PayPalSettings.cs` — OAuth2 token management, REST API v2
  - `PayPalWebhooksController.cs` — anonymous POST endpoint with PayPal signature verification
  - `ProcessPayPalWebhookCommandHandler.cs` — handles BILLING.SUBSCRIPTION.*, PAYMENT.CAPTURE.*, CHECKOUT.ORDER.* events
  - `GatewayPriceMapping` cache — prevents PayPal API rate-limit exhaustion on price lookups
  - Recurring billing: Native PayPal Subscriptions API (platform-side job NOT needed — PayPal manages billing cycle natively)
- ✅ **Paymob Gateway (Phase 13):**
  - `PaymobPaymentGateway.cs` (393 lines) — full `IPaymentGateway` implementation
  - `PaymobHttpClient.cs` + `PaymobSettings.cs` — authentication token management
  - `PaymobWebhooksController.cs` — HMAC-SHA512 webhook signature verification
  - `ProcessPaymobWebhookCommandHandler.cs` — handles transaction callbacks
  - `PaymobRecurringBillingJob.cs` (11,559 bytes) — platform-managed tokenized recurring charges (Paymob does not natively support recurring)
- ✅ **Shared Infrastructure:**
  - `PaymentGatewaySettingsController.cs` — Admin-only gateway configuration + toggle + test-connection endpoints
  - `PaymentGatewayResolver.cs` — runtime gateway resolution based on configuration
  - Gateway toggle: config-driven via `appsettings.json` (DB-persistence planned as future enhancement)
  - Stripe remains the backbone gateway and cannot be disabled
- ✅ **Frontend:**
  - Full clean-arch module at `src/modules/entitlements/payment-gateways/`
  - `PaymentGatewaySettingsView.tsx` (12KB) — gateway configuration, toggle, test connection
  - `GatewaySelectionStep.tsx` — typed `GatewayOption` interface for checkout flow
  - `usePaymentGatewaysViewModel.ts` — TanStack Query mutations with fully typed callbacks
  - Route: `/payment-gateways`
  - Permissions: `payment_gateways.manage`
- ✅ **Type Safety Remediation (2026-05-01):**
  - Eliminated all 18+ `: any` and `as any` violations across commission-ledger, tenant-plans, payment-gateways, and user-subscriptions modules
  - Created `CommissionListParams` interface, `GatewayOption` interface, typed mutation callbacks
  - Final grep: 0 non-comment `: any` / `as any` in entire entitlements module

**DOD:** ✅ Backend + Frontend build with 0 errors. PayPal + Paymob gateways functional. Zero type-safety violations.
**Completed**

---

### Phase 14: Compliance Foundation ✅ DONE
**Goal:** GDPR consent, DSR workflow, retention policies.
**Size:** Large | **Completed**

**Implemented:**
- ✅ Compliance.Domain entities: ConsentRecord, ConsentSnapshot, ConsentPurpose, DataSubjectRequest, DsrModuleExecution, RetentionPolicy, DataInventoryItem, etc.
- ✅ Compliance.Infrastructure background jobs: ConsentExpiryJob, DsrExecutionJob, DsrEscalationJob, DsrExportCleanupJob, RetentionEnforcementJob, ComplianceSoftDeleteCleanupJob
- ✅ Compliance.Application commands for DSR submission, review, cancellation, and erasure confirmation.
- ✅ Compliance.Application commands for Consent and Retention policies.
- ✅ Host.API controllers: ComplianceConsent, ComplianceDashboard, ComplianceDataInventory, ComplianceDsr, ComplianceRegulations, ComplianceReports, ComplianceRetention
- ✅ Frontend: Clean architecture module src/modules/compliance/ including dashboard, consent, data inventory, dsr, regulations, reports, and retention UI.
- ✅ Frontend: 100% Type-safe implementation with proper TS interfaces.
- ✅ Build: Backend and frontend build with 0 errors.

**DOD:** ✅ GDPR consent, DSR workflow (submission, tracking, and erasure), and data retention policies fully functional.
**Completed**

---

### Phases 15-22: Enterprise & Ecosystem ⬜ ← NEXT
PII encryption, security hardening, plugins, marketplace, workflows, reports, GraphQL, integrations.
**Detailed planning begins now that Phase 14 is complete.**

---

### Phase 23: Public Website ⬜
**Goal:** Separate Next.js site at scripe.org with pricing page, about us, etc.

**Architecture:** Completely separate codebase consuming SCRIPE public API.
**Pages:** Landing, Pricing, Features, About, Contact Sales, Blog, Docs
**Detailed planning happens after Phase 14.**

---

## Part 8: Security & Compliance {#part-8-security}

### 8.1 Payment Security (PCI-DSS)

| Requirement | Our Approach | Status |
|---|---|---|
| Never store card data | Stripe Checkout (hosted) — card data never touches our servers | ✅ Implemented |
| Webhook signature verification | HMAC-SHA256 via Stripe SDK | ✅ Implemented |
| Idempotent webhook handlers | Dedup guards via transaction/invoice ID checks | ✅ Implemented |
| HTTPS for all payment endpoints | Enforced via ASP.NET HTTPS middleware | ✅ Implemented |
| Amount validation server-side | Prices from EditionPrice DB + CurrencyHelper | ✅ Implemented |
| Stripe Customer ID storage | Stored in TenantSubscription (ID-encrypted in transit) | ✅ Implemented |
| Test vs. production key isolation | Different keys per environment in appsettings + StripeTestModeBanner | ✅ Implemented |

### 8.2 Tenant Data Isolation for Billing

| Data | Isolation Method |
|---|---|
| Invoices | `WHERE TenantId = @current` in all queries |
| Payment transactions | Scoped to tenant via Invoice FK |
| Stripe customer IDs | Per-tenant, never shared |
| Webhook secrets | Per-tenant, AES-encrypted in DB |
| Revenue dashboard | Super admin = all, tenant admin = own data only |

---

## Part 9: Public Website Architecture (Future — Phase 23+) {#part-9-public-website}

### 9.1 Platform Architecture (How Shopify/Odoo Do It)

```mermaid
flowchart TB
    subgraph "scripe.org (Public Website)"
        PW1[Landing Page]
        PW2[Pricing Page]
        PW3[Features Page]
        PW4[About Us]
        PW5[Contact Sales]
        PW6[Blog]
        PW7[Login → Redirect to app]
    end
    
    subgraph "admin.scripe.org (SaaS Admin Panel)"
        AP1[Dashboard]
        AP2[Tenant Management]
        AP3[Billing & Subscriptions]
        AP4[All admin functions]
    end
    
    subgraph "docs.scripe.org"
        D1[Technical Docs]
        D2[API Reference]
        D3[CLI Docs]
    end
    
    PW2 -->|"Subscribe" button| AP3
    PW5 -->|"Contact Sales" form| AP2
    PW7 -->|Redirect| AP1
```

### 9.2 Public Website Pages (Based on Shopify/Odoo/Atlassian Research)

| Page | Content | What It Does |
|---|---|---|
| **/** | Hero banner, features showcase, testimonials, CTA | First impression, conversion |
| **/pricing** | Edition cards with pricing, feature comparison table, FAQs | Self-service subscription start |
| **/features** | Detailed feature breakdown by category | Education before purchase |
| **/about** | Company story, team, mission | Trust building |
| **/contact** | Sales inquiry form, WhatsApp, email | Enterprise lead capture |
| **/blog** | Content marketing, SEO articles | Organic traffic |
| **/docs** | Technical documentation (redirects to docs.scripe.org) | Developer onboarding |
| **/login** | Redirects to admin.scripe.org/login | User access |

**⚠️ This is Phase 23+ — AFTER the core SaaS engine is complete. The public website is a marketing tool; building it before the product works is putting the cart before the horse.**

---

## Part 10: Decision Log {#part-10-decisions}

### Decisions Made

| # | Decision | Alternatives Considered | Rationale |
|---|---|---|---|
| D1 | **Stripe-first, PayPal/Paymob later** | All three simultaneously | 90%+ payment coverage. `IPaymentGateway` abstraction makes adding providers trivial. |
| D2 | **Both self-service AND admin-assigned subscriptions** | Self-service only / Admin only | Industry standard. Free/Standard = self-service. Enterprise = contact sales. Manual = exceptions. |
| D3 | **Stripe Customer Portal for billing management** | Build custom billing UI | Stripe Portal handles card updates, upgrades, cancellations, invoice history out-of-the-box. Saves weeks of development. |
| D4 | **Stripe Checkout (hosted) for payment capture** | Custom card form (Payment Intents) | Minimal PCI scope (SAQ A). Handles 3D Secure, multi-currency, tax automatically. |
| D5 | **Billing inside admin panel first, public website later** | Build public website first | Revenue engine must work before marketing it. Phase 23+. |
| D6 | **4-stage dunning system** | Simple retry only | Shopify/Atlassian-grade recovery. Retry → Email Warning → Final Warning → Suspend → Cancel. |
| D7 | **Webhook enhancements (retry, logs, circuit breaker)** | Current basic system | Production-grade webhook delivery is essential for integration ecosystem. |
| D8 | **User-level subscriptions (Tier 2) after platform billing** | Build both simultaneously | Platform billing must work first. Tier 2 builds on top of it. |
| D9 | **Edition pricing fully flexible from edition management** | Hardcoded pricing | Already implemented — EditionPrice entity supports any currency × any billing cycle. |
| D10 | **Public website as completely separate codebase** | Same codebase as admin panel | Industry standard (Shopify, Atlassian, HubSpot). Separate codebases for operational isolation. |

### Assumptions

| # | Assumption | Impact if Wrong |
|---|---|---|
| A1 | Stripe is accessible in target deployment regions | Need PayPal/Paymob sooner |
| A2 | Current 3 editions (Free/Standard/Enterprise) are sufficient initial tiers | Need to add more tiers in seeder |
| A3 | Redis is available for webhook retry queue | Need in-memory fallback |
| A4 | PDF invoice generation can use a simple HTML→PDF library | May need a dedicated PDF service |
| A5 | Stripe Customer Portal branding can match SCRIPE brand | May need custom billing management UI |

---

> **SCRIPE will be the greatest B2B SaaS platform because we're not guessing — we're implementing the exact patterns that made Shopify, Atlassian, and Odoo what they are today, combined with our unique 9-layer security pipeline, multi-tenancy engine, and bilingual (EN/AR) architecture that no competitor offers.**
>
> **The approach is clear: Build one phase at a time. Test it. Verify it. Then move on.**
