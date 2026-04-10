# 🚀 NEXORA SaaS Platform — Complete Architecture & Implementation Plan

## Executive Summary

After deep exploration of the **actual codebase** (not just documentation), here is the ground truth:

> [!CAUTION]
> **Critical Finding:** The gap analysis document claims 60/60 gaps complete, but all gap analysis code (Phases 2–4) has been **surgically removed**. The codebase is clean but contains ONLY the core foundation. There is **no payment gateway, no billing controller, no invoice entity, no user-level subscriptions, no plugins, no workflows, no GraphQL** in the actual source code.

### What Actually Exists (Verified in Code)

| Component | Status | Evidence |
|---|---|---|
| Identity Module (30 entities) | ✅ Exists | Admin, User, Role, Permission, Tenant, SSO, OAuth, Themes, Menus, etc. |
| Entitlements Module (19 entities) | ✅ Exists | Edition, Feature, EditionFeature, EditionPrice, TenantSubscription, Promotions, etc. |
| Feature Resolution Chain | ✅ Working | `FeatureChecker.cs` — Override → Edition → Default with merge rules |
| EditionSeeder (3 tiers + 9 prices) | ✅ Working | Free, Standard ($49/mo), Enterprise ($99/mo) with USD/EUR/SAR |
| Subscription Controller (14 endpoints) | ✅ Working | Assign, Change, Renew, Convert, Suspend, Resume, Cancel, Export, Receipt |
| Core Abstractions (42 interfaces) | ✅ Exists | IFeatureChecker, IWebhookService, ICacheService, IEmailSender, etc. |
| Frontend (11 modules, 44 routes) | ✅ Exists | Dashboard, IAM, Tenants, Entitlements, Messaging, Customization, etc. |
| Webhook Service | ✅ Exists | `WebhookService.cs` with HMAC signing |
| MediatR Pipeline | ✅ Working | Validation → Auth → FeatureCheck → Cache → Audit → Handler |
| NEXORA CLI (62 commands) | ✅ Working | Module/feature scaffolding, migrations, builds |

### What Does NOT Exist (Must Be Built)

| Component | Status | What's Needed |
|---|---|---|
| Payment Gateway (Stripe/PayPal/Paymob) | ❌ Missing | `IPaymentGateway`, Stripe implementation, webhook handler |
| Invoice Generation | ❌ Missing | Invoice entity, PDF generation, Scriban templates |
| Dunning (Failed Payment Recovery) | ❌ Missing | Background job, email notifications, status transitions |
| User-Level Subscriptions (Tier 2) | ❌ Missing | TenantPlan, UserSubscription, UserFeatureChecker |
| Module Feature Registry | ❌ Missing | IModuleFeatureSeeder, ModuleFeatureDefinition |
| Stripe Connect (Tenant Payments) | ❌ Missing | Connected accounts, commission tracking |
| Revenue Dashboard | ❌ Missing | MRR/ARR/Churn widgets, financial analytics |
| Compliance Features | ❌ Missing | Retention policies, DSR, consent management |
| Plugin Architecture | ❌ Missing | IPluginRegistry, plugin manifest, lifecycle |
| Workflow Engine | ❌ Missing | Workflow definitions, instances, approvals |
| GraphQL Gateway | ❌ Missing | Hot Chocolate setup, resolvers |

---

## Part A: Business Analysis

### A1. Complete Business Domain Model

```mermaid
erDiagram
    %% ═══════════ IDENTITY MODULE ═══════════
    Tenant ||--o{ TenantSubscription : "subscribes to"
    Tenant ||--o| TenantSettings : "has"
    Tenant ||--o{ TenantDomain : "has"
    Tenant ||--o{ TenantPermission : "granted"
    Tenant ||--o{ Admin : "employs"
    Tenant ||--o{ User : "serves"
    Tenant ||--o{ Role : "defines"
    Tenant ||--o{ UserGroup : "organizes"
    Tenant }|--o| Tenant : "parent/child"
    
    Admin }o--o{ Role : "assigned via AdminRole"
    Admin }o--o{ UserGroup : "member via AdminUserGroup"
    User }o--o{ UserGroup : "member"
    
    Role ||--o{ RolePermission : "has"
    Role ||--o{ RoleMenuItem : "has"
    Permission ||--o{ RolePermission : "granted to"
    
    %% ═══════════ ENTITLEMENTS MODULE ═══════════
    Edition ||--o{ EditionFeature : "defines"
    Edition ||--o{ EditionPrice : "priced at"
    Edition ||--o{ EditionPromotion : "discounted by"
    Edition ||--o{ EditionVersion : "versioned"
    Edition ||--o{ TenantSubscription : "subscribed via"
    Edition }|--o| Edition : "fallback to"
    
    Feature ||--o{ EditionFeature : "valued in"
    Feature ||--o{ TenantFeatureOverride : "overridden by"
    
    TenantSubscription }|--|| Edition : "for edition"
    TenantSubscription }|--|| Tenant : "for tenant"
    TenantSubscription ||--o| TrialSnapshot : "snapshot if trial"
    
    TenantFeatureOverride }|--|| Tenant : "for tenant"
    TenantFeatureOverride }|--|| Feature : "overrides"
    
    QuotaCounter }|--|| Tenant : "tracks for"
    QuotaCounter }|--|| Feature : "tracks feature"
    
    %% ═══════════ NEW: BILLING MODULE ═══════════
    Invoice }|--|| Tenant : "billed to"
    Invoice }|--|| TenantSubscription : "for subscription"
    PaymentTransaction }|--|| Invoice : "pays"
    PaymentTransaction }|--|| Tenant : "from"
    
    %% ═══════════ NEW: USER SUBSCRIPTIONS (TIER 2) ═══════════
    TenantPlan }|--|| Tenant : "created by"
    TenantPlan ||--o{ TenantPlanFeature : "includes"
    UserSubscription }|--|| User : "for user"
    UserSubscription }|--|| TenantPlan : "to plan"
```

### A2. Feature Resolution Chain (EXISTING — Working in Code)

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

### A3. User Journey Maps

#### Persona 1: Platform Super Admin (NEXORA Owner)

```mermaid
journey
    title Platform Super Admin Journey
    section Setup
      Login as super admin: 5: Super Admin
      Configure editions & pricing: 4: Super Admin
      Seed features catalog: 4: Super Admin
      Configure payment gateway: 3: Super Admin
    section Manage Tenants
      Create tenant organization: 5: Super Admin
      Assign edition to tenant: 5: Super Admin
      Set per-tenant feature overrides: 4: Super Admin
      Monitor subscription status: 4: Super Admin
    section Revenue
      View MRR/ARR dashboard: 5: Super Admin
      Handle failed payments: 3: Super Admin
      Generate invoices: 4: Super Admin
      Track trial conversions: 4: Super Admin
    section Operations
      Monitor audit trail: 4: Super Admin
      Manage security policies: 4: Super Admin
      Configure webhooks: 3: Super Admin
```

#### Persona 2: Tenant Admin (Customer Using NEXORA)

```mermaid
journey
    title Tenant Admin Journey
    section Onboarding
      Sign up or receive invite: 5: Tenant Admin
      Choose edition/plan: 4: Tenant Admin
      Complete payment: 3: Tenant Admin
      Configure organization: 5: Tenant Admin
    section User Management
      Create admins and roles: 5: Tenant Admin
      Invite end-users: 4: Tenant Admin
      Set up user groups: 4: Tenant Admin
      Configure SSO/OIDC: 3: Tenant Admin
    section Plan Management (Tier 2)
      Create plans for end-users: 4: Tenant Admin
      Set plan pricing and features: 4: Tenant Admin
      Monitor user subscriptions: 4: Tenant Admin
      View revenue dashboard: 5: Tenant Admin
    section Customization
      Upload logo and branding: 5: Tenant Admin
      Customize login theme: 4: Tenant Admin
      Configure menu items: 4: Tenant Admin
```

### A4. Revenue Model Analysis

```mermaid
flowchart LR
    subgraph "Tier 1: Platform → Tenant (B2B)"
        P[NEXORA Platform] -->|Subscription| T[Tenant]
        T -->|Pays| P
        P -->|Provides| E[Editions: Free/Standard/Enterprise]
    end
    
    subgraph "Tier 2: Tenant → End-User (B2B2C)"
        T -->|Creates Plans| TP[Tenant Plans]
        TP -->|Subscribes| U[End Users]
        U -->|Pays via Stripe Connect| T
        T -->|Commission %| P
    end
    
    subgraph "Revenue Streams"
        R1[Subscription Revenue<br/>$49-$99/mo per tenant]
        R2[Platform Commission<br/>5-15% of Tier 2 revenue]
        R3[Professional Services<br/>Custom development]
        R4[Marketplace Commission<br/>Module sales cut]
    end
```

---

## Part B: Architecture Design

### B1. Multi-Tier Subscription Architecture

```mermaid
flowchart TD
    subgraph "Tier 1: Platform Billing"
        A1[Edition: Free/Standard/Enterprise] 
        A2[EditionPrice: USD/EUR/SAR × Monthly/Yearly/Lifetime]
        A3[TenantSubscription: Links tenant to edition]
        A4[EditionPromotion: Discount codes]
        A1 --> A2
        A1 --> A3
        A1 --> A4
    end
    
    subgraph "NEW: Payment Processing"
        B1[IPaymentGateway abstraction]
        B2[StripePaymentGateway]
        B3[PayPalPaymentGateway]
        B4[PaymobPaymentGateway]
        B1 --> B2
        B1 --> B3
        B1 --> B4
    end
    
    subgraph "NEW: Invoice & Billing"
        C1[Invoice entity]
        C2[InvoiceLineItem]
        C3[PaymentTransaction]
        C4[InvoiceGenerationService]
        C1 --> C2
        C1 --> C3
        C4 --> C1
    end
    
    subgraph "NEW: Tier 2 User Plans"
        D1[TenantPlan]
        D2[TenantPlanFeature]
        D3[UserSubscription]
        D4[UserFeatureChecker]
        D1 --> D2
        D3 --> D1
    end
    
    A3 -->|"triggers"| C4
    B2 -->|"webhook"| C3
    A3 -->|"defines features"| D1
```

### B2. Payment Integration Design

```mermaid
sequenceDiagram
    participant Admin as Platform Admin
    participant API as NEXORA API
    participant Stripe as Stripe API
    participant DB as Database
    participant Webhook as Webhook Handler
    
    Note over Admin, DB: Subscription Assignment Flow
    Admin->>API: POST /tenants/{id}/subscription
    API->>DB: Create TenantSubscription (Status=PendingPayment)
    API->>Stripe: Create Checkout Session
    Stripe-->>API: Return checkout URL
    API-->>Admin: Redirect to checkout URL
    
    Note over Admin, Stripe: Payment Flow
    Admin->>Stripe: Complete payment on Stripe checkout
    Stripe->>Webhook: POST /api/stripe-webhooks (checkout.session.completed)
    Webhook->>DB: Update TenantSubscription (Status=Active)
    Webhook->>DB: Create Invoice + PaymentTransaction
    Webhook->>DB: Sync tenant permissions from edition
    
    Note over Stripe, DB: Renewal Flow
    Stripe->>Webhook: POST /api/stripe-webhooks (invoice.paid)
    Webhook->>DB: Extend subscription.EndDate
    Webhook->>DB: Create Invoice for renewal
    
    Note over Stripe, DB: Failed Payment (Dunning)
    Stripe->>Webhook: POST /api/stripe-webhooks (invoice.payment_failed)
    Webhook->>DB: Update TenantSubscription (Status=PastDue)
    Webhook->>API: Trigger dunning flow (email, retry, suspend)
```

### B3. New Entities Needed

#### Billing Module (New — in Entitlements)

| Entity | Purpose | Key Fields |
|---|---|---|
| `Invoice` | Billing document | TenantId, SubscriptionId, InvoiceNumber, Currency, SubTotal, Tax, Total, Status, PdfUrl, DueDate, PaidAt |
| `InvoiceLineItem` | Invoice detail | InvoiceId, Description, Quantity, UnitPrice, Amount |
| `PaymentTransaction` | Payment record | InvoiceId, TenantId, Gateway (Stripe/PayPal/Paymob), GatewayTransactionId, Amount, Currency, Status, GatewayResponse |
| `PaymentGatewayConfig` | Per-tenant gateway config | TenantId, Gateway, ApiKey (encrypted), WebhookSecret (encrypted), IsActive |

#### User Subscription Engine (New — in Entitlements)

| Entity | Purpose | Key Fields |
|---|---|---|
| `ModuleFeatureDefinition` | Module-registered features | Key, Module, DisplayNameEn, DisplayNameAr, ValueType, DefaultValue, IsEnforceable |
| `TenantPlan` | Tenant's plan for end-users | TenantId, Name, Description, Price, Currency, BillingCycle, IsActive, SortOrder |
| `TenantPlanFeature` | Features in a tenant plan | TenantPlanId, ModuleFeatureKey, Value, IsIncluded |
| `UserSubscription` | End-user subscription | UserId, TenantId, TenantPlanId, Status, StartDate, EndDate, StripeSubscriptionId |
| `PlatformRevenueRecord` | Commission tracking | UserSubscriptionId, TenantId, GrossAmount, CommissionRate, CommissionAmount, Currency |

### B4. API Endpoints Needed

#### Phase-by-Phase Endpoint Design

**Phase 1 — Payment Gateway Integration:**
```
POST   /api/v1/billing/gateway-config          # Configure payment gateway
GET    /api/v1/billing/gateway-config           # Get gateway config
POST   /api/v1/billing/checkout-session         # Create Stripe checkout
POST   /api/stripe-webhooks                     # Stripe webhook handler (no auth)
```

**Phase 2 — Invoice & Billing:**
```
GET    /api/v1/billing/invoices                 # List invoices (paginated)
GET    /api/v1/billing/invoices/{id}            # Get invoice detail
GET    /api/v1/billing/invoices/{id}/pdf        # Download invoice PDF
POST   /api/v1/billing/invoices/{id}/send       # Email invoice to tenant
GET    /api/v1/billing/transactions             # Payment history
```

**Phase 3 — User Subscription Engine:**
```
POST   /api/v1/tenant-plans                     # Create plan (tenant admin)
GET    /api/v1/tenant-plans                     # List plans
PUT    /api/v1/tenant-plans/{id}                # Update plan
DELETE /api/v1/tenant-plans/{id}                # Delete plan
POST   /api/v1/user-subscriptions               # Subscribe user to plan
PUT    /api/v1/user-subscriptions/{id}           # Change user plan
DELETE /api/v1/user-subscriptions/{id}           # Cancel user subscription
GET    /api/v1/user-subscriptions                # List user subscriptions
```

**Phase 4 — Revenue Dashboard:**
```
GET    /api/v1/billing/dashboard                 # Revenue summary (MRR, ARR, churn)
GET    /api/v1/billing/dashboard/trends          # Revenue trends over time
GET    /api/v1/billing/dashboard/breakdown       # Revenue by edition/currency
```

### B5. Event/Webhook Architecture

```mermaid
flowchart LR
    subgraph "Domain Events (Internal)"
        E1[SubscriptionActivatedEvent]
        E2[SubscriptionCancelledEvent]
        E3[SubscriptionSuspendedEvent]
        E4[PaymentReceivedEvent]
        E5[PaymentFailedEvent]
        E6[InvoiceGeneratedEvent]
        E7[UserSubscribedEvent]
    end
    
    subgraph "Webhook Dispatch"
        WS[WebhookService.DispatchAsync]
    end
    
    subgraph "External Subscribers"
        S1[Tenant webhook URLs]
        S2[Integration connectors]
    end
    
    E1 --> WS
    E2 --> WS
    E3 --> WS
    E4 --> WS
    E5 --> WS
    E6 --> WS
    E7 --> WS
    
    WS -->|HMAC-signed POST| S1
    WS -->|HMAC-signed POST| S2
```

**Webhook Event Types to Implement:**
| Event | Payload | Triggered When |
|---|---|---|
| `subscription.activated` | TenantId, EditionId, StartDate | Payment confirmed or manually assigned |
| `subscription.cancelled` | TenantId, Reason, RefundAmount | Admin cancels or auto-cancel after dunning |
| `subscription.suspended` | TenantId, Reason | Payment failure after grace period |
| `subscription.renewed` | TenantId, NewEndDate, Amount | Auto-renewal payment succeeds |
| `subscription.trial_ending` | TenantId, TrialEndsAt, DaysLeft | 3 days before trial expires |
| `payment.received` | TenantId, Amount, Currency, InvoiceId | Any successful payment |
| `payment.failed` | TenantId, Amount, FailureReason | Payment attempt fails |
| `invoice.generated` | TenantId, InvoiceId, Amount, PdfUrl | Invoice created |
| `user.subscribed` | UserId, TenantId, PlanId | End-user subscribes to tenant plan |

---

## Part C: Phased Implementation Roadmap

> [!IMPORTANT]
> Each phase is **self-contained** and produces a **testable deliverable**. NO phase starts until the previous is user-verified.

---

### Phase 0: Codebase Verification & Clean Compile ⬜

**Goal:** Verify the current codebase compiles and the existing features work.

**What to do:**
- [ ] Run `nexora build backend` — confirm 0 errors
- [ ] Run `nexora build frontend` — confirm 0 errors
- [ ] Start both servers and verify login works
- [ ] Navigate to `/entitlements/editions` and confirm Free/Standard/Enterprise are seeded
- [ ] Navigate to `/tenants` and confirm tenant listing works
- [ ] Assign an edition to a tenant via `/entitlements/subscriptions` and confirm it works

**Definition of Done:** Both backends compile, frontend builds, and existing subscription assignment works end-to-end.

**Test Plan:**
1. `nexora build backend` → 0 errors
2. `nexora build frontend` → 0 errors
3. `nexora dev backend` → starts on localhost:5001
4. `nexora dev frontend` → starts on localhost:3000
5. Login with super admin credentials
6. Navigate to Editions → see 3 editions
7. Navigate to Tenants → see tenant list
8. Assign Standard edition to a tenant → subscription appears

**Estimated Complexity:** Small

---

### Phase 1: Payment Gateway Abstraction (Backend Only) ⬜

**Goal:** Build the `IPaymentGateway` interface and Stripe implementation in Core + Entitlements modules.

**What to build:**
- [ ] `Core.Application/Abstractions/Payment/IPaymentGateway.cs` — Gateway interface
- [ ] `Core.Application/Abstractions/Payment/PaymentDTOs.cs` — DTOs (CheckoutSession, PaymentResult, etc.)
- [ ] `Entitlements.Infrastructure/Payment/StripePaymentGateway.cs` — Stripe implementation
- [ ] `Entitlements.Infrastructure/Payment/StripeSettings.cs` — Config class
- [ ] Add `Stripe.net` NuGet package to Entitlements.Infrastructure
- [ ] Register in DI: `Entitlements.Infrastructure/DependencyInjection.cs`
- [ ] Add Stripe configuration section to `appsettings.json`

**Dependencies:** Phase 0 verified

**Definition of Done:**
- Backend builds with 0 errors
- `IPaymentGateway` interface has: `CreateCheckoutSessionAsync`, `CreatePortalSessionAsync`, `CancelSubscriptionAsync`, `VerifyWebhookSignatureAsync`
- Stripe implementation reads config from `appsettings.json`
- No API endpoints yet — this is infrastructure only

**Test Plan:**
1. `nexora build backend` → 0 errors
2. Verify DI registration resolves correctly (check startup logs)
3. Verify Stripe config section exists in appsettings.json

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
- [ ] `Entitlements.Application/Commands/Payment/` — Webhook processing commands
- [ ] `Host/API/Controllers/Billing/StripeWebhooksController.cs` — Webhook endpoint (no auth)
- [ ] `Entitlements.Application/Events/BillingEvents.cs` — Domain events
- [ ] Migration: `nexora db add-migration AddBillingEntities -m Entitlements`

**Dependencies:** Phase 1 complete

**Definition of Done:**
- Backend builds with 0 errors
- Migration applies successfully
- Webhook endpoint accepts POST at `/api/stripe-webhooks`
- Invoice records are created on successful payment
- Domain events fire for payment success/failure

**Test Plan:**
1. `nexora build backend` → 0 errors
2. `nexora db add-migration AddBillingEntities -m Entitlements` → success
3. `nexora db update -m Entitlements` → success
4. Start backend: `nexora dev backend`
5. Use Stripe CLI: `stripe listen --forward-to localhost:5001/api/stripe-webhooks`
6. Send test event: `stripe trigger invoice.paid`
7. Check logs for webhook processing confirmation
8. Verify Invoice record in database

**Estimated Complexity:** Large

---

### Phase 3: Checkout Session Flow + Payment-Gated Subscriptions ⬜

**Goal:** Create checkout sessions when assigning subscriptions, so subscriptions are "pending" until payment is confirmed.

**What to build:**
- [ ] Modify `AssignEditionCommand` handler to create Stripe checkout session for paid editions
- [ ] Add `SubscriptionStatus.PendingPayment` to existing enum
- [ ] `Host/API/Controllers/Billing/BillingController.cs` — Billing endpoints
- [ ] `Entitlements.Application/Commands/Billing/CreateCheckoutSessionCommand.cs`
- [ ] `Entitlements.Application/Commands/Billing/ProcessWebhookCommand.cs`
- [ ] Update `StripeWebhooksController.cs` to activate subscription on `checkout.session.completed`
- [ ] Add billing config page endpoint: `GET/PUT /api/v1/billing/config`

**Dependencies:** Phase 2 complete

**Definition of Done:**
- Assigning a paid edition to a tenant returns a Stripe checkout URL
- After payment on Stripe checkout → subscription becomes Active
- Free edition assignment remains instant (no checkout)
- Trial subscription assignment works without payment

**Test Plan:**
1. Start backend + frontend
2. Login as super admin
3. Go to Tenants → select a tenant → Assign Edition
4. Select "Standard" edition (paid, $49/mo)
5. Expected: Subscription created with status "PendingPayment" + checkout URL returned
6. Open checkout URL in browser
7. Use test card: `4242 4242 4242 4242`, any future date, any CVC
8. After payment: Subscription status → Active in database
9. Verify Invoice record created
10. Verify tenant permissions synced from Standard edition features

**Edge Cases:**
- Assign "Free" edition → should be instant Active (no payment)
- Assign with promo code "LAUNCH50" → verify discounted checkout
- Payment declined with card `4000 0000 0000 0002` → subscription stays PendingPayment

**Estimated Complexity:** Large

---

### Phase 4: Billing Dashboard (Frontend) ⬜

**Goal:** Create the billing/revenue dashboard page for platform admins.

**What to build:**
- [ ] Backend: `Entitlements.Application/Queries/Billing/GetBillingDashboardQuery.cs` — MRR, ARR, churn stats
- [ ] Backend: `BillingController.cs` → `GET /api/v1/billing/dashboard`
- [ ] Frontend: `src/modules/entitlements/billing/` — Full clean architecture module
  - [ ] Domain: `BillingEntities.ts`, `IBillingRepository.ts`
  - [ ] Data: Models, Service, Repository, Mapper
  - [ ] Presentation: ViewModel, View components
- [ ] Frontend: `src/app/(modules)/entitlements/billing/page.tsx`
- [ ] Frontend: Revenue stat cards (MRR, ARR, Total Revenue, Active Subscriptions)
- [ ] Frontend: Invoice list table with PDF download
- [ ] Add `BILLING` permissions to `permissions.ts`
- [ ] Add billing menu item to navigation
- [ ] Add EN/AR locales for billing module

**Dependencies:** Phase 3 complete

**Definition of Done:**
- Frontend builds with 0 errors
- Billing dashboard page renders at `/entitlements/billing`
- Shows MRR, ARR, Active Subscriptions, Churn Rate stat cards
- Shows invoice history table
- Invoice PDF download works

**Test Plan:**
1. `nexora build frontend` → 0 errors
2. Start both servers
3. Login → navigate to `/entitlements/billing`
4. Expected: Revenue dashboard with stat cards showing real data
5. Scroll down → Invoice list table with at least 1 invoice from Phase 3 testing
6. Click PDF icon on an invoice → downloads PDF document
7. Switch language to Arabic → verify RTL layout and Arabic labels

**Estimated Complexity:** Large

---

### Phase 5: Dunning — Failed Payment Recovery ⬜

**Goal:** Implement the 4-stage dunning flow for failed payments.

**What to build:**
- [ ] `Entitlements.Infrastructure/BackgroundJobs/DunningBackgroundJob.cs` — Daily job
- [ ] `Entitlements.Application/Commands/Billing/ProcessDunningCommand.cs`
- [ ] Add `DunningStage` enum: SilentRetry → EmailWarning → FinalWarning → Suspend → Cancel
- [ ] Add `DunningStage`, `DunningStartedAt`, `NextDunningAction` fields to TenantSubscription
- [ ] Email templates for each dunning stage (via existing IEmailSender)
- [ ] Auto-suspension after configurable grace period
- [ ] Auto-cancellation after extended grace period
- [ ] Auto-reactivation when payment recovers
- [ ] Migration for new fields
- [ ] Register background job in DI

**Dependencies:** Phase 3 complete (needs webhook handler for `invoice.payment_failed`)

**Definition of Done:**
- Backend builds with 0 errors
- Failed payment webhook → subscription moves to PastDue
- Day 1-3: Silent retry (Stripe handles)
- Day 4: Email warning sent
- Day 7: Final warning email
- Day 10: Subscription suspended
- Day 14: Subscription cancelled + tenant suspended
- If payment recovered at any stage → subscription reactivated

**Test Plan:**
1. Assign paid edition to tenant
2. Use Stripe test card `4000 0000 0000 0341` (attach succeeds, payment fails)
3. Send test webhook: `stripe trigger invoice.payment_failed`
4. Check subscription status → PastDue
5. Run dunning job manually or wait for schedule
6. Check email logs for warning emails
7. After grace period: verify subscription → Suspended
8. Send `invoice.paid` webhook → verify reactivation

**Edge Cases:**
- Tenant already suspended by admin → dunning should not interfere
- Multiple failed payments in a row → should not send duplicate emails
- Tenant cancels during dunning → stop dunning flow

**Estimated Complexity:** Medium

---

### Phase 6: User-Level Subscription Engine (Tier 2 - Backend) ⬜

**Goal:** Allow tenant admins to create plans for their end-users.

**What to build:**
- [ ] `Entitlements.Domain/Entities/TenantPlan.cs` — Tenant's plan for users
- [ ] `Entitlements.Domain/Entities/TenantPlanFeature.cs` — Plan features
- [ ] `Entitlements.Domain/Entities/UserSubscription.cs` — User → Plan link
- [ ] `Entitlements.Domain/Entities/ModuleFeatureDefinition.cs` — Module-registered features
- [ ] `Core.Application/Abstractions/IModuleFeatureSeeder.cs` — Interface for modules to register features
- [ ] `Core.Application/Abstractions/IUserFeatureChecker.cs` — User-level feature checks
- [ ] `Entitlements.Infrastructure/Services/UserFeatureChecker.cs` — Implementation
- [ ] `Entitlements.Application/Commands/TenantPlans/` — CRUD commands
- [ ] `Entitlements.Application/Commands/UserSubscriptions/` — Subscribe/Cancel commands
- [ ] `Entitlements.Application/Queries/TenantPlans/` — List/Get queries
- [ ] `Host/API/Controllers/Billing/TenantPlansController.cs` — REST endpoints
- [ ] `Host/API/Controllers/Billing/UserSubscriptionsController.cs` — REST endpoints
- [ ] `Core.Application/Behaviors/UserFeatureCheckBehavior.cs` — MediatR pipeline
- [ ] Migration: `nexora db add-migration AddUserSubscriptions -m Entitlements`

**Dependencies:** Phase 4 complete

**Definition of Done:**
- Backend builds with 0 errors
- Tenant admin can create plans with features and pricing
- Users can be subscribed to plans
- UserFeatureChecker resolves features: UserPlanOverride → UserPlan → TenantDefault
- MediatR pipeline enforces user-level feature checks

**Test Plan:**
1. `nexora build backend` → 0 errors
2. Login as tenant admin (impersonate tenant)
3. `POST /api/v1/tenant-plans` → create "Basic Doctor Plan" with features
4. `GET /api/v1/tenant-plans` → see the plan listed
5. `POST /api/v1/user-subscriptions` → subscribe a user to the plan
6. Verify user feature values resolve correctly via UserFeatureChecker

**Estimated Complexity:** Large

---

### Phase 7: User Plans UI (Frontend) ⬜

**Goal:** Build the frontend for tenant admins to manage their user plans.

**What to build:**
- [ ] Frontend module: `src/modules/entitlements/user-plans/`
- [ ] Plan builder UI with feature toggles
- [ ] User subscription management UI
- [ ] User subscription status tracking
- [ ] Route: `/entitlements/user-plans`
- [ ] Route: `/entitlements/user-subscriptions`
- [ ] Update DI container, API endpoints, permissions, locales

**Dependencies:** Phase 6 complete

**Definition of Done:**
- Frontend builds with 0 errors
- Tenant admin can create/edit/delete user plans
- Tenant admin can subscribe/unsubscribe users
- Plan feature matrix view shows which features each plan includes

**Estimated Complexity:** Large

---

### Phase 8: Stripe Connect for Tenant Payments (Tier 2 Billing) ⬜

**Goal:** Enable tenants to collect payments from their end-users via Stripe Connect.

**What to build:**
- [ ] `Entitlements.Infrastructure/Payment/StripeConnectedAccountService.cs`
- [ ] `Entitlements.Domain/Entities/PlatformRevenueRecord.cs` — Commission tracking
- [ ] `Entitlements.Application/Commands/StripeConnect/` — Onboard, Create session
- [ ] Tenant onboarding flow for Stripe Connect
- [ ] Platform commission calculation and tracking
- [ ] User checkout session creation (through tenant's connected account)
- [ ] Webhook handler for connected account events

**Dependencies:** Phase 7 complete, Requires Stripe Connect account

**Definition of Done:**
- Tenants can onboard to Stripe Connect
- Users can pay for tenant plans via Stripe checkout
- Platform commission is automatically deducted
- Revenue records track gross, commission, and net amounts

**Estimated Complexity:** Large

---

### Phase 9: Revenue Analytics Dashboard ⬜

**Goal:** Comprehensive revenue dashboard with MRR/ARR/Churn/LTV metrics.

**What to build:**
- [ ] Backend: Revenue analytics queries (MRR trends, churn calculation, ARPU, LTV)
- [ ] Frontend: Enhanced billing dashboard with charts
- [ ] MRR trend chart (line chart over time)
- [ ] Churn rate tracking (monthly/weekly)
- [ ] Revenue by edition breakdown (pie chart)
- [ ] Revenue by currency breakdown
- [ ] Trial conversion rate
- [ ] Top tenants by revenue table

**Dependencies:** Phase 4 (basic dashboard) + at least 1 month of billing data

**Definition of Done:**
- Dashboard shows real-time revenue metrics
- Charts render correctly with real data
- Export to CSV/PDF works

**Estimated Complexity:** Medium

---

### Phase 10: Compliance Foundation ⬜

**Goal:** Data retention policies, consent management, DSR workflow.

**What to build:**
- [ ] `Core.Domain/Entities/RetentionPolicy.cs`
- [ ] `Core.Domain/Entities/ConsentRecord.cs`
- [ ] `Core.Domain/Entities/DataSubjectRequest.cs`
- [ ] `Core.Infrastructure/BackgroundJobs/RetentionEnforcementJob.cs`
- [ ] `Core.Infrastructure/Services/DataSubjectRequestService.cs`
- [ ] `Host/API/Controllers/System/ComplianceController.cs`
- [ ] Frontend compliance settings page

**Dependencies:** Phase 0 (core compiles)

**Definition of Done:**
- Retention policies configurable per entity type
- Consent records with version tracking
- DSR workflow: Request → Review → Execute → Confirm

**Estimated Complexity:** Large

---

## Part D: Security Review

### D1. Payment Flow Security Assessment

| Risk | Mitigation | Status |
|---|---|---|
| **PCI-DSS Compliance** | Never store card data — Stripe handles all card processing. NEXORA only stores Stripe customer/subscription IDs | ✅ Designed |
| **Webhook Signature Verification** | Every Stripe webhook verified via HMAC using webhook secret. Invalid signatures → HTTP 400 immediately | ✅ Designed |
| **CSRF on Payment Endpoints** | Checkout sessions created server-side. Payment happens on Stripe's domain. No CSRF risk on Stripe-hosted checkout | ✅ Designed |
| **Idempotency** | Stripe webhook events include `event.id`. Handler checks for duplicate processing | ✅ Designed |
| **API Key Storage** | Stripe secret key stored in `appsettings.json` (never in code). Production uses Azure Key Vault / env vars | ✅ Designed |
| **Amount Tampering** | Amounts calculated server-side from EditionPrice. Never trust client-provided amounts | ✅ Designed |
| **Race Conditions** | TenantSubscription has `ConcurrencyStamp` for optimistic concurrency. Distributed lock for checkout creation | ✅ Existing |

### D2. Tenant Data Isolation

| Check | Implementation |
|---|---|
| Invoice data isolation | `WHERE TenantId = @currentTenantId` enforced in all queries |
| Payment transaction isolation | PaymentTransaction scoped to tenant |
| User subscription isolation | UserSubscription filtered by TenantId |
| Billing dashboard isolation | Dashboard queries scoped to current tenant (or all for super admin) |

### D3. API Security Audit

| Endpoint Group | Auth | RBAC | Rate Limit | CSRF |
|---|---|---|---|---|
| Stripe Webhooks | None (verified by HMAC) | N/A | IP-based | N/A |
| Billing Config | JWT + Admin | `billing.configure` | per-user | ✅ |
| Invoice API | JWT + Admin | `billing.view` | per-user | ✅ |
| Tenant Plans | JWT + TenantAdmin | `plans.manage` | per-user | ✅ |
| User Subscriptions | JWT + TenantAdmin | `subscriptions.manage` | per-user | ✅ |
| Checkout Session | JWT + Admin | `billing.manage` | per-user + custom (10/min) | ✅ |

---

## Open Questions for User Review

> [!IMPORTANT]
> **Q1: PayPal + Paymob Priority** — Should we build Stripe integration first (Phase 1-5) and add PayPal/Paymob later? Or do you need all three from the start?

> [!IMPORTANT]
> **Q2: Self-Service vs Admin-Assigned Subscriptions** — Should tenants be able to self-service subscribe via a pricing page, or should subscriptions only be assigned by platform admins? This significantly changes the checkout flow.

> [!IMPORTANT]
> **Q3: Compliance Features Timing** — Phases 1-9 cover the core revenue engine. Phase 10 (compliance) and beyond (plugins, workflows, GraphQL) are intentionally deferred. Do you want compliance alongside billing, or after billing is complete?

> [!IMPORTANT]
> **Q4: Module Ecosystem (Plugins/Marketplace/Workflows)** — The gap analysis described plugins, marketplace, workflow engine, report builder, bulk operations, and GraphQL. These are massive features. Should they be in a separate planning session AFTER the billing/payment engine is working, or should I include rough phases for them now?

> [!IMPORTANT]
> **Q5: Edition Seeder Updates** — The current seeder creates Free ($0), Standard ($49/mo), Enterprise ($99/mo). Do these prices, names, and feature allocations match your intended pricing strategy, or should we adjust them?

---

## Verification Plan

### Automated Tests (Per Phase)
- `nexora build backend` — 0 errors after each phase
- `nexora build frontend` — 0 errors after each phase
- Stripe CLI webhook testing: `stripe trigger <event>`
- SQL queries to verify database state

### Manual Verification (Per Phase)
- Full E2E walkthrough with step-by-step instructions
- Browser DevTools → Network tab verification for API calls
- Database verification queries
- Edge case testing with Stripe test cards

### Integration Testing
- Complete subscription lifecycle: Trial → Active → PastDue → Suspended → Cancelled
- Payment flow: Checkout → Payment → Invoice → Receipt
- Downgrade flow: Enterprise → Standard → Free (with prorated refund)
- Upgrade flow: Free → Standard → Enterprise (with proration)

---

> **The approach is clear: Build one phase at a time. Test it. Verify it. Then move on. Quality over speed. Every. Single. Time.**
