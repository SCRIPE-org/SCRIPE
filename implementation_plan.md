# 🚀 NEXORA SaaS Platform — Complete Architecture & Implementation Plan

> **Single Source of Truth** — This document contains THE comprehensive analysis, architecture decisions, and phased roadmap for transforming NEXORA into a production-ready SaaS revenue engine.

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Part A: Complete Codebase Inventory](#part-a-complete-codebase-inventory)
3. [Part B: DDD Bounded Context Map](#part-b-ddd-bounded-context-map)
4. [Part C: Existing Feature Audit](#part-c-existing-feature-audit)
5. [Part D: Platform Comparison Matrix](#part-d-platform-comparison-matrix)
6. [Part E: Revenue Architecture Design](#part-e-revenue-architecture-design)
7. [Part F: Controller Refactoring (Phase -1)](#part-f-controller-refactoring-phase--1)
8. [Part G: Phased Implementation Roadmap](#part-g-phased-implementation-roadmap)
9. [Part H: Security Review](#part-h-security-review)
10. [Part I: Marketing Website (Future Project)](#part-i-marketing-website-future-project)
11. [Open Questions](#open-questions)
12. [Verification Plan](#verification-plan)

---

## Executive Summary

After deep exploration of the **actual codebase** (not documentation), here is the ground truth:

> [!CAUTION]
> **Critical Finding:** The gap analysis document claims 60/60 gaps complete, but all gap analysis code (Phases 2–4) has been **surgically removed**. The codebase is clean but contains ONLY the core foundation. There is **no payment gateway, no billing controller, no invoice entity, no user-level subscriptions, no plugins, no workflows, no GraphQL** in the actual source code.

### Architecture Strategy: Three-Surface Decoupled Platform

```mermaid
flowchart LR
    subgraph "Surface 1: Marketing Website"
        MW["nexora.io<br/>(Future — Phase 11+)"]
        MW --> P1[Pricing Page]
        MW --> P2[About Us]
        MW --> P3[Features]
        MW --> P4[Blog]
        MW --> P5[Contact Sales]
        MW --> P6[Docs]
    end

    subgraph "Surface 2: Admin Panel"
        AP["app.nexora.io<br/>(Current Focus)"]
        AP --> A1[Dashboard]
        AP --> A2[IAM]
        AP --> A3[Entitlements]
        AP --> A4[Billing]
        AP --> A5[Customization]
    end

    subgraph "Surface 3: API Backend"
        API["api.nexora.io<br/>(Shared Service Layer)"]
    end

    MW -->|"Public API calls"| API
    AP -->|"Authenticated API calls"| API
    API -->|"Stripe API"| Stripe["Stripe"]

    style MW fill:#1a1a2e,stroke:#e94560,color:#fff
    style AP fill:#1a1a2e,stroke:#0f3460,color:#fff
    style API fill:#1a1a2e,stroke:#16213e,color:#fff
```

- **Surface 1 (Marketing Website)**: Public-facing, SEO-optimized. Built separately (Next.js SSG/ISR or Astro). **Deferred to future project.**
- **Surface 2 (Admin Panel)**: The core SaaS product. Current Next.js frontend. **Primary focus.**
- **Surface 3 (API Backend)**: Shared .NET backend serving both surfaces. **Current focus.**

---

## Part A: Complete Codebase Inventory

### A1. Backend Entities (49 Total)

#### Identity Module — 30 Entities

| # | Entity | File | Purpose |
|---|---|---|---|
| 1 | `Admin` | Admin.cs | Admin user accounts |
| 2 | `AdminRole` | AdminRole.cs | Admin ↔ Role junction |
| 3 | `AdminUserGroup` | AdminUserGroup.cs | Admin ↔ UserGroup junction |
| 4 | `DashboardPreset` | DashboardPreset.cs | Saved dashboard configurations |
| 5 | `ExternalLogin` | ExternalLogin.cs | OAuth/OIDC external logins |
| 6 | `IdentityProvider` | IdentityProvider.cs | SSO provider configurations |
| 7 | `LoginTheme` | LoginTheme.cs | Theme marketplace themes |
| 8 | `LoginThemePurchase` | LoginThemePurchase.cs | Theme purchase records |
| 9 | `MenuItem` | MenuItem.cs | Navigation menu items |
| 10 | `MenuOverrideScope` | MenuOverrideScope.cs | Menu override scoping |
| 11 | `OAuthApplication` | OAuthApplication.cs | OAuth client applications |
| 12 | `OtpCode` | OtpCode.cs | One-time passwords |
| 13 | `Permission` | Permission.cs | Granular permissions |
| 14 | `RefreshToken` | RefreshToken.cs | JWT refresh tokens |
| 15 | `Role` | Role.cs | RBAC roles |
| 16 | `RoleMenuItem` | RoleMenuItem.cs | Role ↔ MenuItem junction |
| 17 | `RolePermission` | RolePermission.cs | Role ↔ Permission junction |
| 18 | `SettingsAuditLog` | SettingsAuditLog.cs | Settings change history |
| 19 | `SystemSettings` | SystemSettings.cs | Platform-wide defaults |
| 20 | `Tenant` | Tenant.cs | Tenant organizations |
| 21 | `TenantDomain` | TenantDomain.cs | Custom domain mappings |
| 22 | `TenantMenuOverride` | TenantMenuOverride.cs | Per-tenant menu overrides |
| 23 | `TenantPermission` | TenantPermission.cs | Tenant-scoped permissions |
| 24 | `TenantSettings` | TenantSettings.cs | Per-tenant branding & config |
| 25 | `TenantThemeFavorite` | TenantThemeFavorite.cs | Theme favorites per admin |
| 26 | `ThemeApplyLog` | ThemeApplyLog.cs | Theme application history |
| 27 | `User` | User.cs | End-user accounts (B2C) |
| 28 | `UserGroup` | UserGroup.cs | User grouping |
| 29 | `UserGroupRestriction` | UserGroupRestriction.cs | Group-level restrictions |
| 30 | `UserGroupRole` | UserGroupRole.cs | Group ↔ Role junction |

#### Entitlements Module — 19 Entities

| # | Entity | File | Purpose |
|---|---|---|---|
| 1 | `Edition` | Edition.cs | Subscription tiers (Free/Standard/Enterprise) |
| 2 | `EditionFeature` | EditionFeature.cs | Feature values per edition |
| 3 | `EditionPrice` | EditionPrice.cs | Multi-currency pricing |
| 4 | `EditionPromotion` | EditionPromotion.cs | Discount/coupon codes |
| 5 | `EditionVersion` | EditionVersion.cs | Edition change history |
| 6 | `Feature` | Feature.cs | Feature catalog definitions |
| 7 | `TenantSubscription` | TenantSubscription.cs | Tenant ↔ Edition subscription link |
| 8 | `TenantFeatureOverride` | TenantFeatureOverride.cs | Per-tenant feature overrides |
| 9 | `QuotaCounter` | QuotaCounter.cs | Usage quota tracking |
| 10 | `TrialSnapshot` | TrialSnapshot.cs | Trial state snapshots |
| 11 | `TrialNotification` | TrialNotification.cs | Trial notification records |
| 12 | `OverrideCostAdjustment` | OverrideCostAdjustment.cs | Cost adjustments for overrides |
| 13 | `BillingCycle` | BillingCycle.cs | Billing cycle definitions |
| 14 | `SubscriptionStatus` | SubscriptionStatus.cs | Status enum (Active/Trialing/PastDue/Suspended/Canceled/Expired) |
| 15 | `SubscriptionType` | SubscriptionType.cs | Type enum |
| 16 | `FeatureValueType` | FeatureValueType.cs | Value type enum (Boolean/Numeric/String) |
| 17 | `ExpiryBehavior` | ExpiryBehavior.cs | Expiry handling enum |
| 18 | `OverflowPolicy` | OverflowPolicy.cs | Quota overflow handling |
| 19 | `RolloutEnums` | RolloutEnums.cs | Feature rollout enums |

### A2. Backend Controllers (33 Total)

| # | Folder | Controller | Module Attr | Endpoints |
|---|---|---|---|---|
| 1 | Identity/ | `AdminAuthController` | Identity | Login, Refresh, Logout, 2FA |
| 2 | Identity/ | `AdminsController` | Identity | CRUD admins, block/unblock |
| 3 | Identity/ | `RolesController` | Identity | CRUD roles, permissions |
| 4 | Identity/ | `PermissionsController` | Identity | List permissions, categories |
| 5 | Identity/ | `UsersController` | Identity | CRUD end-users |
| 6 | Identity/ | `UserGroupsController` | Identity | CRUD user groups |
| 7 | Identity/ | `IdentityProvidersController` | Identity | SSO provider config |
| 8 | Identity/ | `OAuthApplicationsController` | Identity | OAuth client apps |
| 9 | Identity/ | `OidcClientController` | Identity | OIDC client flow |
| 10 | Identity/ | `OidcLoginController` | Identity | OIDC login redirects |
| 11 | Identity/ | `OidcServerController` | Identity | OIDC server endpoints |
| 12 | Identity/ | `SamlClientController` | Identity | SAML client flow |
| 13 | Identity/ | `SamlServerController` | Identity | SAML server endpoints |
| 14 | Identity/ | `UserAuthController` | Identity | User auth (B2C) |
| 15 | Identity/ | `ThemesController` | **Customization** | Theme marketplace CRUD |
| 16 | Tenancy/ | `TenantsController` | Identity | Tenant CRUD, drill-down |
| 17 | Tenancy/ | `CustomizationController` | **Customization** | Branding, settings, publish/rollback |
| 18 | Entitlements/ | `EditionsController` | Entitlements | Edition CRUD |
| 19 | Entitlements/ | `FeaturesController` | Entitlements | Feature catalog CRUD |
| 20 | Entitlements/ | `SubscriptionsController` | Entitlements | Assign/Change/Renew/Cancel subscriptions |
| 21 | Entitlements/ | `PromotionsController` | Entitlements | Promo code CRUD |
| 22 | Entitlements/ | `TenantFeaturesController` | Entitlements | Feature overrides per tenant |
| 23 | Entitlements/ | `CurrencyController` | Entitlements | Currency list |
| 24 | Communication/ | `EmailsController` | Identity | Email dispatch |
| 25 | Communication/ | `NotificationsController` | Identity | In-app notifications |
| 26 | Communication/ | `MessageTemplatesController` | Identity | Email/notification templates |
| 27 | Communication/ | `WebhooksController` | Identity | Webhook subscription CRUD |
| 28 | System/ | `DashboardController` | Identity | Dashboard widgets/statistics |
| 29 | System/ | `AuditController` | Identity | Audit log queries |
| 30 | System/ | `MenusController` | Identity | Menu management |
| 31 | System/ | `RecycleBinController` | Identity | Soft-deleted items |
| 32 | Media/ | `UploadController` | Media | Chunked file upload |
| 33 | Media/ | `UploadsController` | Identity | Simple file upload |
| — | Media/ | `ImageUploadController` | Identity | Image upload (tenant logos) |
| — | Media/ | `DownloadsController` | Identity | Secure file download |

### A3. Frontend Modules (11 Total)

| # | Module | Path | Purpose |
|---|---|---|---|
| 1 | `auth` | modules/auth/ | Login, register, password reset |
| 2 | `home` | modules/home/ | Dashboard/landing |
| 3 | `identity` | modules/identity/ | Admins, Roles, Users, UserGroups, Tenants |
| 4 | `entitlements` | modules/entitlements/ | Editions, Features, Subscriptions, Overrides |
| 5 | `customization` | modules/customization/ | Branding, themes, studio |
| 6 | `messaging` | modules/messaging/ | Emails, notifications, templates |
| 7 | `monitoring` | modules/monitoring/ | Audit logs |
| 8 | `ecosystem` | modules/ecosystem/ | Recycle bin (formerly plugins/marketplace — cleaned) |
| 9 | `profile` | modules/profile/ | Admin profile settings |
| 10 | `docs` | modules/docs/ | Documentation viewer (7 languages) |
| 11 | `_template` | modules/_template/ | Module scaffolding template |

### A4. Core Infrastructure Abstractions (Key Interfaces)

| Interface | Location | Status |
|---|---|---|
| `IFeatureChecker` | Core.Application | ✅ Implemented in Entitlements.Infrastructure |
| `IWebhookService` | Core.Application | ✅ Implemented (HMAC-signed dispatch) |
| `ICacheService` | Core.Application | ✅ Implemented (Redis + in-memory fallback) |
| `IEmailSender` | Core.Application | ✅ Implemented |
| `IIdEncryptionService` | Core.Application | ✅ Implemented (AES) |
| `ICurrentUser` | Core.Application | ✅ Implemented (JWT claims) |
| `IUnitOfWork` | Core.Domain | ✅ Implemented |
| `IPaymentGateway` | — | ❌ **Does NOT exist** |
| `IInvoiceService` | — | ❌ **Does NOT exist** |
| `IUserFeatureChecker` | — | ❌ **Does NOT exist** |

---

## Part B: DDD Bounded Context Map

```mermaid
graph TB
    subgraph "Identity Context"
        IC[Identity Module]
        IC_E["30 entities<br/>Admin, User, Role, Permission,<br/>Tenant, SSO, OAuth, Themes"]
    end

    subgraph "Entitlements Context"
        EC[Entitlements Module]
        EC_E["19 entities<br/>Edition, Feature, Subscription,<br/>Promotion, Quota, Trial"]
    end

    subgraph "Customization Context"
        CC[Customization]
        CC_E["Tenant branding, themes,<br/>dashboard presets, studio"]
    end

    subgraph "Communication Context"
        COM[Communication]
        COM_E["Email, Notifications,<br/>Message Templates, Webhooks"]
    end

    subgraph "🔴 NEW: Billing Context"
        BC["Billing (to build)"]
        BC_E["Invoice, PaymentTransaction,<br/>PaymentGatewayConfig,<br/>StripeWebhook processing"]
    end

    subgraph "🔴 NEW: User Subscription Context"
        USC["User Plans (to build)"]
        USC_E["TenantPlan, TenantPlanFeature,<br/>UserSubscription,<br/>PlatformRevenueRecord"]
    end

    IC -->|"Conformist"| EC
    EC -->|"Shared Kernel<br/>(TenantId, EditionId)"| IC
    CC -->|"Open-Host Service"| IC
    COM -->|"Anti-Corruption Layer"| IC
    BC -->|"Downstream<br/>(webhook events)"| EC
    USC -->|"Customer-Supplier"| EC

    style BC fill:#e94560,stroke:#fff,color:#fff
    style USC fill:#e94560,stroke:#fff,color:#fff
```

### Context Boundaries

| Context | Owns | Consumes From | Communication Pattern |
|---|---|---|---|
| **Identity** | Admin, User, Tenant, Role, Permission, SSO | — | Upstream (shared kernel) |
| **Entitlements** | Edition, Feature, Subscription, Quota | Identity (TenantId) | Conformist to Identity |
| **Customization** | Branding, Themes, Settings, Presets | Identity (TenantId, AdminId) | Open-Host |
| **Communication** | Email, Notification, Template, Webhook | Identity (AdminId, TenantId) | ACL |
| **Billing** *(NEW)* | Invoice, Payment, Gateway Config | Entitlements (SubscriptionId) | Downstream consumer |
| **User Plans** *(NEW)* | TenantPlan, UserSubscription | Entitlements (Feature definitions) | Customer-Supplier |

---

## Part C: Existing Feature Audit

> [!NOTE]
> The user asked: *"What does our webhook, customizer, and studio actually do?"*. Here is the precise audit.

### C1. Webhook System — What It Does

**Location:** `Communication/WebhooksController.cs` + `Core.Infrastructure/Services/WebhookService.cs`

**Purpose:** Allows **tenants** to register external URLs that receive HMAC-signed POST notifications when events occur in NEXORA. This is a **tenant-side integration** feature — NOT for receiving Stripe webhooks.

| Feature | Status | How It Works |
|---|---|---|
| **Create Webhook Subscription** | ✅ Working | Admin registers a URL + selects events to listen to |
| **Event Catalog** | ✅ 21 events | admin.*, role.*, tenant.*, user.*, notification.*, email.*, security.*, audit.*, webhook.test |
| **HMAC Signature** | ✅ Working | Each delivery signed with tenant's webhook secret |
| **Delivery Logging** | ✅ Working | Every dispatch logged with status, latency, response body |
| **Retry Logic** | ✅ Working | Failed deliveries retried with exponential backoff |
| **Test Ping** | ✅ Working | `POST /{id}/test` sends a test payload to verify URL |
| **Scoping** | ✅ Working | Super admin sees all; tenant admin sees only their webhooks |

**What's MISSING for Billing:**
- ❌ No `subscription.activated`, `payment.received`, `invoice.generated` events in the catalog
- ❌ No `StripeWebhooksController` to **receive** Stripe events (we need a completely separate controller)
- ❌ No billing-related event types in the `EventCatalog`

**Solution:** The existing webhook system stays as-is for tenant integrations. We add:
1. New billing events to the `EventCatalog` (subscription.*, payment.*, invoice.*)
2. A NEW `StripeWebhooksController` for receiving Stripe events (separate purpose entirely)

### C2. Customization System — What It Does

**Location:** `Tenancy/CustomizationController.cs` + `Identity/ThemesController.cs`

**Purpose:** A complete tenant branding and theming engine with draft/publish lifecycle.

| Feature | Status | How It Works |
|---|---|---|
| **Domain Resolution** | ✅ Anonymous | Pre-auth branding via `?domain=acme.nexora.com` |
| **My Tenant Branding** | ✅ Post-login | Returns logo, colors, login theme for current tenant |
| **Settings CRUD** | ✅ Working | Full tenant settings: passwords, 2FA, branding, logo, colors |
| **Draft → Publish Lifecycle** | ✅ Working | Changes go to draft first → explicit publish action |
| **Optimistic Concurrency** | ✅ Working | `expectedVersion` check prevents overwrite conflicts (409) |
| **Rollback** | ✅ Working | Rollback to any previous settings version |
| **Reset Baselines** | ✅ Working | Reset to Published / GlobalDefault / FactoryDefault |
| **Safe Mode** | ✅ Working | System admin can disable all customization for a tenant |
| **Settings Audit Log** | ✅ Working | Full version history of all settings changes |
| **System Settings** | ✅ Working | Platform-wide defaults (logo, colors, etc.) |
| **Admin Personal Settings** | ✅ Working | Per-admin dashboard preferences |
| **Dashboard Presets** | ✅ Working | Save/apply/delete dashboard configurations |
| **Theme Marketplace** | ✅ Working | Browse, preview, apply, favorite themes |
| **Theme Management** | ✅ Working | Create, update, delete, deprecate, duplicate, reorder themes |

**Relationship to Editions:** Theme availability can be gated by edition tier (`MinTierLevel` field on `LoginTheme`). The theme `Apply` command checks edition eligibility via `FeatureChecker`. **This is already correctly wired to the Entitlements module.**

### C3. NEXORA Studio — What It Does

**Location:** `nexora-studio/` (separate Node.js application)

**Purpose:** A visual developer dashboard/IDE for managing the NEXORA platform. It provides:

| Feature | Status | How It Works |
|---|---|---|
| **Module Explorer** | ✅ Working | Visualizes all backend modules, entities, features |
| **API Endpoint Browser** | ✅ Working | Lists all REST endpoints with method/route/controller |
| **Database Inspector** | ✅ Working | Shows migration status, entity configurations |
| **Diagnostics** | ✅ Working | Health checks, config validation, dependency analysis |
| **Code Generation** | ✅ Working | GUI for `nexora new-feature`, `nexora new-module` |
| **Settings Editor** | ✅ Working | Visual editor for appsettings.json |
| **Locale Validator** | ✅ Working | EN/AR parity checker |

**Studio is a development-time tool** — not exposed to end-users/tenants. It's the admin IDE for platform operators.

---

## Part D: Platform Comparison Matrix

### How Industry Leaders Handle What We're Building

| Capability | Shopify | Odoo | Salesforce | Auth0 | NEXORA (Current) | NEXORA (Target) |
|---|---|---|---|---|---|---|
| **Self-Service Signup** | ✅ Public pricing page | ✅ SaaS plans | ✅ | ✅ Free tier | ❌ | ✅ Phase 3 |
| **Contact Sales Flow** | ✅ Enterprise plan | ✅ Custom pricing | ✅ | ✅ Enterprise | ❌ | ✅ Phase 3 |
| **Admin Manual Assign** | ✅ Partner program | ✅ On-premise | ❌ | ❌ | ✅ Existing | ✅ Enhanced |
| **Payment Gateway** | Stripe + Custom | Stripe + Mollie | Stripe | Stripe | ❌ | ✅ Stripe (Phase 1) |
| **Multi-Provider Payments** | ✅ Many | ✅ Many | ❌ Single | ❌ Single | ❌ | 🔮 Future |
| **Invoice Generation** | ✅ Auto PDF | ✅ Full accounting | ✅ | ✅ | ❌ | ✅ Phase 2 |
| **Dunning (Recovery)** | ✅ Smart retry | ✅ Email + retry | ✅ | ✅ | ❌ | ✅ Phase 5 |
| **Feature Gating** | ✅ Plan-based | ✅ Module-based | ✅ | ✅ Quota-based | ✅ Working | ✅ Enhanced |
| **User Subscriptions (B2B2C)** | ✅ (Merchant → Customer) | ✅ (Modules per user) | ❌ | ❌ | ❌ | ✅ Phase 6-7 |
| **Marketing Website** | ✅ shopify.com | ✅ odoo.com | ✅ | ✅ auth0.com | ❌ | 🔮 Future Project |
| **Revenue Dashboard** | ✅ Analytics | ✅ Reports | ✅ | ✅ | ❌ | ✅ Phase 9 |
| **Webhook Integrations** | ✅ 100+ events | ✅ Custom | ✅ | ✅ | ✅ 21 events | ✅ +9 billing events |
| **White-Label/Branding** | ✅ | ✅ | ❌ | ✅ | ✅ Full system | ✅ |

### Key Industry Standard: Payment Providers

> [!IMPORTANT]
> **Industry standard: Start with ONE provider (Stripe), design for future multi-provider.**
>
> - **Stripe is the default** for 80%+ of SaaS platforms (Shopify, Vercel, Linear, Notion, Figma, Auth0)
> - **Multi-provider** is only needed for: (a) regional payment methods (Paymob for Egypt/MENA), (b) enterprise negotiated rates
> - **Our approach:** Build `IPaymentGateway` interface → implement `StripePaymentGateway` → later add PayPal/Paymob implementations without touching business logic

---

## Part E: Revenue Architecture Design

### E1. Three Billing Flows

```mermaid
flowchart TD
    subgraph "Flow 1: Self-Service (Automated)"
        S1[Client visits pricing page] --> S2[Selects edition + billing cycle]
        S2 --> S3[Clicks 'Subscribe']
        S3 --> S4[API creates TenantSubscription<br/>status=PendingPayment]
        S4 --> S5[Stripe Checkout Session created]
        S5 --> S6[Client pays on Stripe]
        S6 --> S7["Stripe webhook → checkout.session.completed"]
        S7 --> S8[Subscription → Active<br/>Invoice + Receipt generated<br/>Features synced automatically]
    end

    style S1 fill:#0f3460,stroke:#e94560,color:#fff
    style S8 fill:#16a085,stroke:#fff,color:#fff
```

```mermaid
flowchart TD
    subgraph "Flow 2: Contact Sales (Semi-Automated)"
        C1[Client fills 'Contact Sales' form] --> C2[Lead stored in system]
        C2 --> C3["Admin reviews lead in CRM view"]
        C3 --> C4[Admin creates custom deal:<br/>- Custom edition/pricing<br/>- Special feature overrides<br/>- Negotiated terms]
        C4 --> C5{"Payment method?"}
        C5 -->|"Generate Payment Link"| C6[Stripe Payment Link created]
        C6 --> C7[Link sent to client via email]
        C7 --> C8[Client pays on Stripe]
        C8 --> C9["Stripe webhook → auto-activate"]
        C5 -->|"Skip Payment<br/>(free/partner/exception)"| C10[Subscription → Active immediately]
    end

    style C1 fill:#0f3460,stroke:#e94560,color:#fff
    style C9 fill:#16a085,stroke:#fff,color:#fff
    style C10 fill:#16a085,stroke:#fff,color:#fff
```

```mermaid
flowchart TD
    subgraph "Flow 3: Admin Manual (Full Control)"
        M1[Admin opens Tenant management] --> M2[Creates/selects tenant]
        M2 --> M3[Assigns edition to tenant]
        M3 --> M4{"Edition is paid?"}
        M4 -->|"Yes"| M5{"Admin choice:"}
        M5 -->|"Generate Payment Link"| M6[Stripe Payment Link created<br/>Subscription = PendingPayment]
        M6 --> M7[Admin shares link with client]
        M7 --> M8["Client pays → auto-activate"]
        M5 -->|"Skip Payment"| M9[Subscription → Active<br/>with admin note: 'Comp/Partner/Trial']
        M4 -->|"No (Free edition)"| M10[Subscription → Active immediately]
    end

    style M1 fill:#0f3460,stroke:#e94560,color:#fff
    style M8 fill:#16a085,stroke:#fff,color:#fff
    style M9 fill:#f39c12,stroke:#fff,color:#fff
    style M10 fill:#16a085,stroke:#fff,color:#fff
```

### E2. Payment Integration Sequence

```mermaid
sequenceDiagram
    participant Admin as Platform Admin
    participant API as NEXORA API
    participant Stripe as Stripe API
    participant DB as Database
    participant WH as Webhook Handler
    participant WS as WebhookService (Tenant)

    Note over Admin, DB: Self-Service / Payment Link Flow
    Admin->>API: POST /billing/checkout-session<br/>{editionId, tenantId, billingCycle}
    API->>DB: Create TenantSubscription (Status=PendingPayment)
    API->>Stripe: Create Checkout Session / Payment Link
    Stripe-->>API: Return URL
    API-->>Admin: Return checkout/payment URL

    Note over Admin, Stripe: Client Payment
    Admin->>Stripe: Client completes payment on Stripe
    Stripe->>WH: POST /api/stripe-webhooks<br/>(checkout.session.completed)
    WH->>WH: Verify HMAC signature
    WH->>WH: Check idempotency (event.id)
    WH->>DB: Update TenantSubscription (Status=Active)
    WH->>DB: Create Invoice + PaymentTransaction
    WH->>DB: Sync tenant features from edition
    WH->>WS: Dispatch 'subscription.activated' to tenant webhooks
    WH->>WS: Dispatch 'payment.received' to tenant webhooks

    Note over Stripe, DB: Auto-Renewal
    Stripe->>WH: POST /api/stripe-webhooks<br/>(invoice.paid)
    WH->>DB: Extend subscription.EndDate
    WH->>DB: Create renewal Invoice
    WH->>WS: Dispatch 'subscription.renewed'

    Note over Stripe, DB: Failed Payment (Dunning)
    Stripe->>WH: POST /api/stripe-webhooks<br/>(invoice.payment_failed)
    WH->>DB: Update subscription (Status=PastDue)
    WH->>WS: Dispatch 'payment.failed'
    WH->>API: Trigger dunning flow
```

### E3. New Entities Needed

#### Billing Entities (in Entitlements Module)

| Entity | Purpose | Key Fields |
|---|---|---|
| `Invoice` | Billing document | TenantId, SubscriptionId, InvoiceNumber, Currency, SubTotal, TaxAmount, Total, Status (Draft/Sent/Paid/Void), PdfUrl, DueDate, PaidAt, StripeInvoiceId |
| `InvoiceLineItem` | Invoice detail line | InvoiceId, Description, Quantity, UnitPrice, Amount, PeriodStart, PeriodEnd |
| `PaymentTransaction` | Payment record | InvoiceId, TenantId, Gateway, GatewayTransactionId, Amount, Currency, Status (Succeeded/Failed/Refunded), GatewayResponseJson, ProcessedAt |
| `PaymentGatewayConfig` | Platform payment config | Gateway (Stripe/PayPal/Paymob), ApiKey (encrypted), WebhookSecret (encrypted), IsActive, IsTestMode |

#### User Subscription Entities (in Entitlements Module)

| Entity | Purpose | Key Fields |
|---|---|---|
| `TenantPlan` | Tenant's plan for end-users | TenantId, Name, Description, Price, Currency, BillingCycle, IsActive, SortOrder, MaxUsers |
| `TenantPlanFeature` | Features in a plan | TenantPlanId, FeatureKey, Value, IsIncluded |
| `UserSubscription` | End-user subscription | UserId, TenantId, TenantPlanId, Status, StartDate, EndDate, StripeSubscriptionId |
| `ModuleFeatureDefinition` | Module-registered features | Key, Module, DisplayNameEn, DisplayNameAr, ValueType, DefaultValue |
| `PlatformRevenueRecord` | Commission tracking | UserSubscriptionId, TenantId, GrossAmount, CommissionRate, CommissionAmount, Currency |

### E4. Feature Resolution Chain (Existing — Unchanged)

```mermaid
flowchart TD
    A[Request hits endpoint] --> B{MediatR Pipeline}
    B --> C[FeatureCheckBehavior]
    C --> D{Command implements IRequireFeature?}
    D -->|No| E[Skip check]
    D -->|Yes| F[FeatureChecker.IsEnabledAsync / GetLimitAsync]
    F --> G{Step 1: TenantFeatureOverride}
    G -->|Found| H[Return override value]
    G -->|Not found| I{Step 2: EditionFeature from active subscription}
    I -->|Found| J{Multiple subscriptions?}
    J -->|Single| K[Return edition value]
    J -->|Multiple| L[Merge: Boolean=OR, Numeric=MAX, String=first]
    L --> K
    I -->|Not found| M{Step 3: Feature.DefaultValue}
    M --> N[Return global default]

    style G fill:#f9f,stroke:#333
    style I fill:#bbf,stroke:#333
    style M fill:#bfb,stroke:#333
```

### E5. Extended Webhook Event Catalog

**Existing:** 21 events (admin.*, role.*, tenant.*, user.*, notification.*, email.*, security.*, audit.*, webhook.*)

**New billing events to add to EventCatalog:**

| Event Key | Category | Description | Triggered When |
|---|---|---|---|
| `subscription.activated` | Subscription | Subscription activated after payment or manual assign | Payment confirmed or admin skip-payment |
| `subscription.cancelled` | Subscription | Subscription cancelled | Admin cancels or auto-cancel after dunning |
| `subscription.suspended` | Subscription | Subscription suspended | Payment failure after grace period |
| `subscription.renewed` | Subscription | Subscription auto-renewed | Renewal payment succeeds |
| `subscription.trial_ending` | Subscription | Trial period ending soon | 3 days before trial expiry |
| `subscription.edition_changed` | Subscription | Edition upgrade or downgrade | Admin changes edition |
| `payment.received` | Payment | Successful payment processed | Any successful payment |
| `payment.failed` | Payment | Payment attempt failed | Payment decline or error |
| `invoice.generated` | Invoice | New invoice created | Invoice generated for subscription |

**Total after addition:** 30 webhook event types

---

## Part F: Controller Refactoring (Phase -1)

> [!WARNING]
> **This refactoring is the FIRST code change** before any billing work. It aligns the controller folder structure with the DDD bounded contexts and future microservice boundaries.

### Current vs. Proposed Controller Structure

```diff
Host/API/Controllers/
 ├── Identity/
 │   ├── AdminAuthController.cs          # [BelongsToModule("Identity")]
 │   ├── AdminsController.cs             # [BelongsToModule("Identity")]
 │   ├── RolesController.cs              # [BelongsToModule("Identity")]
 │   ├── PermissionsController.cs        # [BelongsToModule("Identity")]
 │   ├── UsersController.cs              # [BelongsToModule("Identity")]
 │   ├── UserGroupsController.cs         # [BelongsToModule("Identity")]
 │   ├── IdentityProvidersController.cs  # [BelongsToModule("Identity")]
 │   ├── OAuthApplicationsController.cs  # [BelongsToModule("Identity")]
 │   ├── OidcClientController.cs         # [BelongsToModule("Identity")]
 │   ├── OidcLoginController.cs          # [BelongsToModule("Identity")]
 │   ├── OidcServerController.cs         # [BelongsToModule("Identity")]
 │   ├── SamlClientController.cs         # [BelongsToModule("Identity")]
 │   ├── SamlServerController.cs         # [BelongsToModule("Identity")]
 │   ├── UserAuthController.cs           # [BelongsToModule("Identity")]
-│   └── ThemesController.cs             # ⚠️ [BelongsToModule("Customization")] — WRONG FOLDER
+│   # ThemesController MOVED to Customization/
 ├── Tenancy/
 │   ├── TenantsController.cs            # [BelongsToModule("Identity")]
-│   └── CustomizationController.cs      # ⚠️ [BelongsToModule("Customization")] — WRONG FOLDER
+│   # CustomizationController MOVED to Customization/
+├── Customization/                       # 🆕 NEW folder
+│   ├── CustomizationController.cs       # [BelongsToModule("Customization")]
+│   └── ThemesController.cs             # [BelongsToModule("Customization")]
 ├── Entitlements/
 │   ├── EditionsController.cs           # [BelongsToModule("Entitlements")]
 │   ├── FeaturesController.cs           # [BelongsToModule("Entitlements")]
 │   ├── SubscriptionsController.cs      # [BelongsToModule("Entitlements")]
 │   ├── PromotionsController.cs         # [BelongsToModule("Entitlements")]
 │   ├── TenantFeaturesController.cs     # [BelongsToModule("Entitlements")]
 │   └── CurrencyController.cs           # [BelongsToModule("Entitlements")]
+├── Billing/                             # 🆕 NEW folder (Phase 2-3)
+│   ├── BillingController.cs            # [BelongsToModule("Entitlements")]
+│   ├── StripeWebhooksController.cs     # No auth (HMAC verified)
+│   ├── TenantPlansController.cs        # [BelongsToModule("Entitlements")] (Phase 6)
+│   └── UserSubscriptionsController.cs  # [BelongsToModule("Entitlements")] (Phase 6)
 ├── Communication/
 │   ├── EmailsController.cs
 │   ├── NotificationsController.cs
 │   ├── MessageTemplatesController.cs
 │   └── WebhooksController.cs           # Tenant webhook management (STAYS HERE)
 ├── System/
 │   ├── DashboardController.cs
 │   ├── AuditController.cs
 │   ├── MenusController.cs
 │   └── RecycleBinController.cs
 └── Media/
     ├── UploadController.cs
     ├── UploadsController.cs
     ├── ImageUploadController.cs
     └── DownloadsController.cs
```

### Phase -1 Changes (Move Only — No Logic Changes)

| Action | File | From | To |
|---|---|---|---|
| **Move** | `ThemesController.cs` | `Identity/` | `Customization/` (new folder) |
| **Move** | `CustomizationController.cs` | `Tenancy/` | `Customization/` (new folder) |
| **Create** | `Customization/` folder | — | New folder |

> [!NOTE]
> **Why this is safe:** Both controllers already have `[BelongsToModule("Customization")]` — their module routing is correct. Only the physical folder location is wrong. Moving them is purely organizational with zero runtime impact.

---

## Part G: Phased Implementation Roadmap

> [!IMPORTANT]
> Each phase is **self-contained** and produces a **testable deliverable**. NO phase starts until the previous is user-verified. **Strict BUILD → TEST → VERIFY → NEXT flow.**

---

### Phase -1: Controller Refactoring ⬜

**Goal:** Align controller folder structure with DDD bounded contexts.

**What to do:**
- [ ] Create `Host/API/Controllers/Customization/` folder
- [ ] Move `ThemesController.cs` from `Identity/` → `Customization/`
- [ ] Move `CustomizationController.cs` from `Tenancy/` → `Customization/`
- [ ] Verify namespaces still resolve (they use `namespace API.Controllers;`)
- [ ] `nexora build backend` → 0 errors

**Estimated Complexity:** Trivial (file move only)

---

### Phase 0: Codebase Verification & Clean Compile ⬜

**Goal:** Verify the current codebase compiles and the existing features work.

**What to do:**
- [ ] Run `nexora build backend` — confirm 0 errors
- [ ] Run `nexora build frontend` — confirm 0 errors
- [ ] Start both servers and verify login works
- [ ] Navigate to `/entitlements/editions` and confirm Free/Standard/Enterprise are seeded
- [ ] Navigate to `/tenants` and confirm tenant listing works
- [ ] Assign an edition to a tenant and confirm it works

**Definition of Done:** Both solutions compile, frontend builds, and existing subscription assignment works end-to-end.

**Estimated Complexity:** Small

---

### Phase 1: Payment Gateway Abstraction (Backend Only) ⬜

**Goal:** Build the `IPaymentGateway` interface and Stripe implementation.

**What to build:**
- [ ] `Core.Application/Abstractions/Payment/IPaymentGateway.cs` — Gateway interface
- [ ] `Core.Application/Abstractions/Payment/PaymentDTOs.cs` — DTOs (CheckoutSession, PaymentResult, PaymentLink, etc.)
- [ ] `Entitlements.Infrastructure/Payment/StripePaymentGateway.cs` — Stripe implementation
- [ ] `Entitlements.Infrastructure/Payment/StripeSettings.cs` — Config class
- [ ] Add `Stripe.net` NuGet package to Entitlements.Infrastructure
- [ ] Register in DI: `Entitlements.Infrastructure/DependencyInjection.cs`
- [ ] Add Stripe configuration section to `appsettings.json`

**Key interface methods:**
```csharp
public interface IPaymentGateway
{
    Task<CheckoutSessionResult> CreateCheckoutSessionAsync(CreateCheckoutRequest request);
    Task<PaymentLinkResult> CreatePaymentLinkAsync(CreatePaymentLinkRequest request);
    Task<PortalSessionResult> CreatePortalSessionAsync(string stripeCustomerId);
    Task<CancelResult> CancelSubscriptionAsync(string stripeSubscriptionId);
    Task<RefundResult> RefundPaymentAsync(string paymentIntentId, decimal? amount);
    bool VerifyWebhookSignature(string payload, string signature, string secret);
}
```

**Dependencies:** Phase 0 verified

**Definition of Done:**
- Backend builds with 0 errors
- `IPaymentGateway` registered in DI
- No API endpoints yet — infrastructure only

**Estimated Complexity:** Medium

---

### Phase 2: Stripe Webhook Handler + Invoice Entity ⬜

**Goal:** Handle Stripe webhook events and create the Invoice entity for billing records.

**What to build:**
- [ ] `Entitlements.Domain/Entities/Invoice.cs` — Invoice entity
- [ ] `Entitlements.Domain/Entities/InvoiceLineItem.cs` — Line items
- [ ] `Entitlements.Domain/Entities/PaymentTransaction.cs` — Payment records
- [ ] `Entitlements.Domain/Interfaces/IInvoiceRepository.cs`
- [ ] `Entitlements.Domain/Interfaces/IPaymentTransactionRepository.cs`
- [ ] `Entitlements.Infrastructure/Persistence/EntityConfigurations/InvoiceConfiguration.cs`
- [ ] `Entitlements.Infrastructure/Persistence/Repositories/InvoiceRepository.cs`
- [ ] `Entitlements.Application/Commands/Payment/ProcessStripeWebhookCommand.cs`
- [ ] `Host/API/Controllers/Billing/StripeWebhooksController.cs` — Webhook endpoint (**no auth, HMAC only**)
- [ ] `Entitlements.Application/Events/BillingEvents.cs` — Domain events
- [ ] Add 9 billing events to webhook `EventCatalog`
- [ ] Migration: `nexora db add-migration AddBillingEntities -m Entitlements`

**StripeWebhooksController Security:**
```csharp
[ApiController]
[Route("api/stripe-webhooks")]
[AllowAnonymous]  // No JWT — verified by HMAC signature
public class StripeWebhooksController : ControllerBase
{
    // Reads raw body → verifies Stripe HMAC → queues for async processing
    // Idempotent: checks event.id to prevent duplicate processing
}
```

**Dependencies:** Phase 1 complete

**Test Plan:**
1. `nexora build backend` → 0 errors
2. Apply migration → success
3. Stripe CLI: `stripe listen --forward-to localhost:5001/api/stripe-webhooks`
4. Test event: `stripe trigger invoice.paid` → verify invoice created in DB

**Estimated Complexity:** Large

---

### Phase 3: Checkout Flow + Payment-Gated Subscriptions ⬜

**Goal:** Create checkout sessions / payment links when assigning subscriptions. Support all three billing flows.

**What to build:**
- [ ] Add `PendingPayment = 6` to `SubscriptionStatus` enum
- [ ] Modify `AssignEditionCommand` handler: paid editions → Stripe checkout
- [ ] `Host/API/Controllers/Billing/BillingController.cs` — Billing endpoints
- [ ] `Entitlements.Application/Commands/Billing/CreateCheckoutSessionCommand.cs`
- [ ] `Entitlements.Application/Commands/Billing/CreatePaymentLinkCommand.cs`
- [ ] `Entitlements.Application/Commands/Billing/SkipPaymentCommand.cs`
- [ ] Update webhook handler: `checkout.session.completed` → activate subscription
- [ ] Billing config endpoint: `GET/PUT /api/v1/billing/config`

**Three flows implemented:**
1. **Self-Service:** `POST /billing/checkout-session` → Stripe Checkout URL → webhook activates
2. **Payment Link:** `POST /billing/payment-link` → Stripe Payment Link → email to client → webhook activates
3. **Skip Payment:** `POST /billing/skip-payment` → immediate activation with admin note

**Dependencies:** Phase 2 complete

**Test Plan:**
1. Assign Standard edition → Stripe checkout URL returned
2. Pay with `4242 4242 4242 4242` → subscription becomes Active
3. Assign Free edition → instant Active (no payment)
4. Generate payment link → link works, webhook activates subscription
5. Skip payment → immediate Active with reason logged
6. Decline with `4000 0000 0000 0002` → stays PendingPayment

**Estimated Complexity:** Large

---

### Phase 4: Billing Dashboard (Frontend) ⬜

**Goal:** Create the billing/revenue dashboard page for platform admins.

**What to build:**
- [ ] Backend: `GetBillingDashboardQuery.cs` — MRR, ARR, revenue stats
- [ ] Backend: `BillingController` → `GET /api/v1/billing/dashboard`
- [ ] Backend: Invoice list/detail/PDF endpoints
- [ ] Frontend: `src/modules/entitlements/billing/` — Full clean architecture module
  - Domain: entities, interfaces
  - Data: models, service, repository, mapper
  - Presentation: viewmodel, view, components
- [ ] Route: `/entitlements/billing`
- [ ] Revenue stat cards (MRR, ARR, Total Revenue, Active Subscriptions)
- [ ] Invoice list table with PDF download
- [ ] `BILLING` permissions + EN/AR locales

**Dependencies:** Phase 3 complete

**Estimated Complexity:** Large

---

### Phase 5: Dunning — Failed Payment Recovery ⬜

**Goal:** Implement the 4-stage dunning flow for failed payments.

**Dunning stages:**
```
Day 0: invoice.payment_failed → Status=PastDue (Stripe retries silently)
Day 4: Email warning to tenant admin
Day 7: Final warning email
Day 10: Subscription suspended (tenant loses access)
Day 14: Subscription cancelled + tenant suspended
→ If payment recovers at ANY stage → auto-reactivate
```

**What to build:**
- [ ] `DunningBackgroundJob.cs` — Daily scheduled job
- [ ] `ProcessDunningCommand.cs`
- [ ] Add `DunningStage`, `DunningStartedAt`, `NextDunningAction` fields to TenantSubscription
- [ ] Email templates for each dunning stage
- [ ] Auto-suspension and auto-reactivation logic
- [ ] Migration for new fields

**Dependencies:** Phase 3 complete (needs webhook handler for `invoice.payment_failed`)

**Estimated Complexity:** Medium

---

### Phase 6: User-Level Subscription Engine (Tier 2 Backend) ⬜

**Goal:** Allow tenant admins to create plans for their end-users.

**What to build:**
- [ ] `TenantPlan.cs`, `TenantPlanFeature.cs`, `UserSubscription.cs` entities
- [ ] `ModuleFeatureDefinition.cs` — module-registered features
- [ ] `IUserFeatureChecker` interface + implementation
- [ ] `UserFeatureCheckBehavior` — MediatR pipeline behavior
- [ ] `TenantPlansController.cs`, `UserSubscriptionsController.cs`
- [ ] CRUD commands/queries for tenant plans and user subscriptions
- [ ] Migration

**Dependencies:** Phase 4 complete

**Estimated Complexity:** Large

---

### Phase 7: User Plans UI (Frontend) ⬜

**Goal:** Build the frontend for tenant admins to manage user plans.

**What to build:**
- [ ] Frontend module: `src/modules/entitlements/user-plans/`
- [ ] Plan builder UI with feature toggles
- [ ] User subscription management UI
- [ ] Routes: `/entitlements/user-plans`, `/entitlements/user-subscriptions`
- [ ] DI, endpoints, permissions, locales

**Dependencies:** Phase 6 complete

**Estimated Complexity:** Large

---

### Phase 8: Stripe Connect for Tenant Payments (Tier 2 Billing) ⬜

**Goal:** Enable tenants to collect payments from end-users via Stripe Connect.

**What to build:**
- [ ] `StripeConnectedAccountService.cs`
- [ ] `PlatformRevenueRecord.cs` entity
- [ ] Tenant onboarding flow for Stripe Connect
- [ ] Platform commission calculation and tracking
- [ ] Connected account webhook handler

**Dependencies:** Phase 7 complete + Stripe Connect account

**Estimated Complexity:** Large

---

### Phase 9: Revenue Analytics Dashboard ⬜

**Goal:** Comprehensive revenue dashboard with MRR/ARR/Churn/LTV metrics.

**What to build:**
- [ ] MRR trend chart (line chart over time)
- [ ] Churn rate tracking
- [ ] Revenue by edition breakdown (pie chart)
- [ ] Revenue by currency breakdown
- [ ] Trial conversion rate
- [ ] Top tenants by revenue table
- [ ] CSV/PDF export

**Dependencies:** Phase 4 + billing data

**Estimated Complexity:** Medium

---

### Phase 10: Compliance Foundation ⬜

**Goal:** Data retention policies, consent management, DSR workflow.

**What to build:**
- [ ] `RetentionPolicy.cs`, `ConsentRecord.cs`, `DataSubjectRequest.cs`
- [ ] `RetentionEnforcementJob.cs` — background job
- [ ] `ComplianceController.cs`
- [ ] Frontend compliance settings page
- [ ] DSR workflow: Request → Review → Execute → Confirm

**Dependencies:** Phase 0 (core compiles)

**Estimated Complexity:** Large

---

## Part H: Security Review

### H1. Payment Flow Security

| Risk | Mitigation | Status |
|---|---|---|
| **PCI-DSS** | Never store card data — Stripe handles all card processing. Only store Stripe IDs | ✅ Designed |
| **Webhook HMAC** | Every Stripe webhook verified via HMAC. Invalid = HTTP 400 | ✅ Designed |
| **CSRF on Payments** | Checkout on Stripe's domain. No CSRF risk | ✅ Designed |
| **Idempotency** | Stripe event.id checked for duplicate processing | ✅ Designed |
| **API Key Storage** | appsettings.json (dev), Key Vault (prod). Never in code | ✅ Designed |
| **Amount Tampering** | Amounts calculated server-side from EditionPrice. Never trust client | ✅ Designed |
| **Race Conditions** | ConcurrencyStamp + distributed lock for checkout creation | ✅ Existing |
| **Webhook Timeout** | Async queue-based processing. Return 200 immediately, process in background | ✅ Designed |

### H2. Tenant Data Isolation

| Check | Implementation |
|---|---|
| Invoice data isolation | `WHERE TenantId = @currentTenantId` enforced in all queries |
| Payment transaction isolation | PaymentTransaction scoped to tenant |
| User subscription isolation | UserSubscription filtered by TenantId |
| Billing dashboard isolation | Dashboard queries scoped to tenant (or all for super admin) |

### H3. API Security Audit

| Endpoint Group | Auth | RBAC | Rate Limit | CSRF |
|---|---|---|---|---|
| Stripe Webhooks | None (HMAC verified) | N/A | IP-based | N/A |
| Billing Config | JWT + Admin | `billing.configure` | per-user | ✅ |
| Invoice API | JWT + Admin | `billing.view` | per-user | ✅ |
| Checkout Session | JWT + Admin | `billing.manage` | per-user + 10/min | ✅ |
| Payment Link | JWT + Admin | `billing.manage` | per-user + 10/min | ✅ |
| Tenant Plans | JWT + TenantAdmin | `plans.manage` | per-user | ✅ |
| User Subscriptions | JWT + TenantAdmin | `subscriptions.manage` | per-user | ✅ |

---

## Part I: Marketing Website (Future Project)

> [!NOTE]
> This is a **separate project** to be built AFTER the core SaaS revenue engine (Phases 0-9) is complete. Documented here as a reference for future planning.

### Architecture Decision

**Completely decoupled from the admin panel.** Separate repository, separate deployment.

| Decision | Choice | Rationale |
|---|---|---|
| **Framework** | Next.js (SSG/ISR) or Astro | SEO-critical, static generation for fast loads |
| **Hosting** | Vercel / Cloudflare Pages | Edge CDN, zero-config deployment |
| **CMS** | Headless (Strapi / Sanity / MDX) | Blog content, pricing page updates without deploys |
| **API Communication** | Public endpoints on NEXORA API | Pricing data, contact form submission, self-service signup |
| **Domain** | `nexora.io` | Separate from `app.nexora.io` |

### Pages Reference (Inspired by Shopify, Odoo, Auth0)

| Page | Purpose | Key Sections | Inspiration |
|---|---|---|---|
| **Home** | Landing page | Hero, features overview, social proof, CTA | shopify.com |
| **Pricing** | Edition comparison | Feature matrix, pricing cards, FAQ, "Contact Sales" CTA | auth0.com/pricing |
| **Features** | Feature deep-dives | Feature pages per module, screenshots, videos | odoo.com/app |
| **About Us** | Company story | Team, mission, values, timeline | — |
| **Blog** | Content marketing | Articles, case studies, product updates | shopify.com/blog |
| **Docs** | Technical documentation | API reference, guides, SDK docs | stripe.com/docs |
| **Contact Sales** | Enterprise lead capture | Form, calendly embed, live chat | salesforce.com/contact |
| **Customers** | Social proof | Case studies, testimonials, logos | — |
| **Partners** | Partner program | Benefits, application form | shopify.com/partners |
| **Security** | Trust/compliance | SOC2, GDPR, security practices | auth0.com/security |
| **Status** | System status page | Uptime monitoring, incident history | status.stripe.com |

### Self-Service Signup Flow (Marketing → Admin Panel)

```mermaid
sequenceDiagram
    participant User as Visitor
    participant MW as nexora.io
    participant API as api.nexora.io
    participant Stripe as Stripe
    participant App as app.nexora.io

    User->>MW: Visits /pricing
    MW->>API: GET /api/v1/public/editions (public endpoint)
    API-->>MW: Returns editions + prices
    MW-->>User: Shows pricing cards

    User->>MW: Clicks "Start Free Trial" or "Subscribe"
    MW->>API: POST /api/v1/public/signup {email, plan, company}
    API->>API: Create Tenant + Admin + TenantSubscription
    
    alt Paid Plan
        API->>Stripe: Create Checkout Session
        Stripe-->>API: Return checkout URL
        API-->>MW: Redirect to Stripe Checkout
        User->>Stripe: Completes payment
        Stripe->>API: Webhook → activate subscription
    else Free Plan
        API-->>MW: Redirect to app.nexora.io/onboarding
    end

    User->>App: Redirected to admin panel
    App-->>User: Onboarding wizard
```

---

## Open Questions

> [!IMPORTANT]
> **Q1: PayPal + Paymob Priority** — Should we build Stripe integration first (Phase 1-5) and add PayPal/Paymob later? Or do you need all three from the start? **Recommendation: Stripe first.**

> [!IMPORTANT]
> **Q2: Compliance Features Timing** — Phases 1-9 cover the core revenue engine. Phase 10 (compliance) is deferred. Do you want compliance alongside billing, or after billing is complete?

> [!IMPORTANT]
> **Q3: Module Ecosystem** — Plugins, marketplace, workflow engine, report builder, GraphQL — these are massive features. Should they be in a separate planning session AFTER the billing engine is working?

> [!IMPORTANT]
> **Q4: Edition Seeder** — Current seeder creates Free ($0), Standard ($49/mo), Enterprise ($99/mo). Do these prices match your intended pricing?

---

## Verification Plan

### Per-Phase Verification

| Type | Tool | What |
|---|---|---|
| **Backend Build** | `nexora build backend` | 0 errors after each phase |
| **Frontend Build** | `nexora build frontend` | 0 errors after each phase |
| **Stripe Testing** | Stripe CLI | `stripe listen` + `stripe trigger` |
| **Database** | SQL queries | Verify entity state after operations |
| **API** | Browser DevTools / Postman | Verify endpoints return correct responses |

### Integration Testing

- Complete subscription lifecycle: Trial → Active → PastDue → Suspended → Cancelled
- Payment flow: Checkout → Payment → Invoice → Receipt
- Downgrade flow: Enterprise → Standard → Free (with prorated refund)
- Upgrade flow: Free → Standard → Enterprise (with proration)
- Payment link flow: Generate → Share → Pay → Auto-activate
- Skip payment flow: Assign → Skip → Active with reason

### Stripe Test Cards

| Card | Behavior |
|---|---|
| `4242 4242 4242 4242` | Success |
| `4000 0000 0000 0002` | Decline |
| `4000 0000 0000 0341` | Attach succeeds, payment fails |
| `4000 0025 0000 3155` | Requires 3D Secure |

---

> **The approach is clear: Build one phase at a time. Test it. Verify it. Then move on. Quality over speed. Every. Single. Time.**
