# SCRIPE — Complete Platform Resource Document

> **Version:** 1.0 | **Date:** June 2026 | **Author:** Seif Moustafa
> **Purpose:** This is the SINGLE, COMPREHENSIVE resource file for generating PRDs, showcases, and marketing materials. Upload this to ChatGPT or Claude as project knowledge to give the AI complete context about SCRIPE.

---

## SECTION 1: WHAT IS SCRIPE?

### 1.1 Platform Overview

SCRIPE is an **enterprise-grade modular monolith SaaS infrastructure platform** that provides everything needed to build, launch, and scale multi-tenant SaaS applications. Instead of spending 6-18 months building authentication, multi-tenancy, billing, compliance, and extensibility from scratch, organizations deploy SCRIPE and start building their unique business logic on day one.

### 1.2 The Problem SCRIPE Solves

Every SaaS company needs the same foundational infrastructure:

| Infrastructure Component | Build From Scratch Time | Build From Scratch Cost |
|---|---|---|
| Authentication system (multi-method) | 3-6 months | $75,000-$150,000 |
| Multi-tenancy architecture | 2-4 months | $50,000-$100,000 |
| Subscription & billing | 2-3 months | $50,000-$75,000 |
| GDPR/compliance | 1-2 months | $25,000-$50,000 |
| Plugin extensibility | 1-2 months | $25,000-$50,000 |
| Permission system | 1-2 months | $25,000-$50,000 |
| Dashboard & analytics | 1-2 months | $25,000-$50,000 |
| **TOTAL** | **12-21 months** | **$275,000-$525,000** |

SCRIPE delivers ALL of this in under 10 minutes of setup time.

### 1.3 The SCRIPE Promise

```bash
# 1. Clone & install (5 minutes)
git clone <repo> && scripe install && scripe restore

# 2. Generate a new module with full CRUD (30 seconds)
scripe new-module Products

# 3. Add features with properties (30 seconds each)
scripe new-feature Products Invoice -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"

# 4. Run migrations and verify (70 seconds)
scripe db add-migration Initial -m Products && scripe db update -m Products && scripe check

# 5. Start everything (10 seconds)
scripe dev all

# Result: Full CRUD with auth, permissions, audit, localization, multi-tenancy,
# pagination, search, soft-delete, rate limiting, caching, encrypted IDs
# Total: Under 10 minutes
```

### 1.4 Platform Statistics (EXACT Numbers)

| Metric | Value | Context |
|---|---|---|
| Domain Entities | **114** | Across 5 core modules |
| CLI Commands | **110+** | Across 14 categories |
| Authentication Methods | **9** | From password to biometric passkeys |
| Core Backend Modules | **5** | Identity, Entitlements, Compliance, Plugins, Marketplace |
| Database Providers | **3** | SQL Server, Oracle, PostgreSQL — config-only switching |
| Supported Languages | **7** | EN, AR, FR, RU, ZH, ES, DE (docs portal) |
| UI Components | **75+** | Shadcn/ui-based design system |
| API Controllers | **81** | Organized by domain area (11 controller groups) |
| Frontend Modules | **20** | Including 5 demo modules |
| Frontend Sub-Modules | **55+** | Full MVVM architecture |
| Architecture Rules | **30** | Enforced by `scripe arch-check` |
| Payment Gateways | **3** | Stripe, PayPal, Paymob |
| Background Job Providers | **3** | Native, Hangfire, Quartz.NET |
| Rate Limiting Policies | **3** | Per-user (100/min), Login (10/5min), Global (1000/min/IP) |

---

## SECTION 2: TECHNOLOGY STACK

### 2.1 Complete Technology Table

| Layer | Technology | Version | Role | Justification |
|---|---|---|---|---|
| **Backend Runtime** | .NET | 10 | API, business logic, background jobs | Performance, enterprise support, cross-platform |
| **Frontend Framework** | Next.js | 16 | Admin panel, user portal, docs | Server components, App Router, React latest |
| **Frontend Language** | TypeScript | 5.x | Type-safe frontend code | Developer experience, refactoring safety |
| **Primary Database** | SQL Server | Latest | Default storage | Enterprise standard, mature tooling |
| **Database Option** | Oracle | Latest | Government/enterprise | Oracle mandates in regulated industries |
| **Database Option** | PostgreSQL | Latest | Open source deployments | Developer-friendly, cost-effective |
| **ORM** | EF Core | Latest | Database access, migrations | Code-first, multi-provider, mature |
| **Cache** | Redis | Latest | Distributed cache, sessions | High performance, with in-memory fallback |
| **Mediator (CQRS)** | AstraFlow | Custom | Command/query dispatch | Pipeline behaviors, decoupled architecture |
| **Validation** | FluentValidation | Latest | Input validation | Declarative, testable, auto-400 responses |
| **Query Specs** | Ardalis.Specification | Latest | Reusable query predicates | Composable, testable query filters |
| **UI Components** | Shadcn/ui | Latest | 75+ accessible components | Customizable, accessible, modern |
| **Data Fetching** | TanStack Query | v5 | Server state management | Caching, pagination, refetching |
| **Client State** | Zustand | Latest | Client-only state | Lightweight, simple, performant |
| **E2E Testing** | Playwright | Latest | Cross-browser testing | Reliable, fast, multi-browser |
| **CLI** | Node.js + TypeScript | Latest | Code generation, DevOps | Fast execution, rich ecosystem |
| **Studio Dashboard** | Express + Socket.io + Next.js | Latest | Real-time developer tools | WebSocket live updates, visual UI |
| **JSON Serialization** | System.Text.Json | Latest | API serialization | Performance (not Newtonsoft) |
| **Background Jobs** | Native / Hangfire / Quartz | Switchable | Scheduled tasks | Config-only provider switching |
| **Containerization** | Docker | Latest | Deployment packaging | Standard container orchestration |
| **API Gateway** | YARP | Latest | Reverse proxy (microservice mode) | .NET native, high performance |

### 2.2 Repository Structure

```
SCRIPE/
├── SCRIPE-Backend/                    # .NET 10 modular monolith
│   ├── src/
│   │   ├── Core/                      # Shared kernel (abstractions, pipeline behaviors)
│   │   │   ├── Core.Application/      # Shared commands, queries, DTOs, behaviors
│   │   │   ├── Core.Domain/           # Base entities, enums, value objects
│   │   │   └── Core.Infrastructure/   # Shared infrastructure (caching, auth, logging)
│   │   ├── Host/
│   │   │   └── API/                   # ASP.NET host — controllers, middleware, Program.cs
│   │   │       └── Controllers/       # 11 controller groups, 81 controllers total
│   │   │           ├── Auth/          # 13 auth controllers (every auth method)
│   │   │           ├── Identity/      # 7 controllers (admins, roles, users, etc.)
│   │   │           ├── Tenancy/       # 1 controller (656 lines — massive)
│   │   │           ├── Entitlements/  # 27 controllers (billing, subscriptions, plans)
│   │   │           ├── Compliance/    # 7 controllers (GDPR, consent, DSR)
│   │   │           ├── Plugins/       # 6 controllers (catalog, gateway, webhooks)
│   │   │           ├── Marketplace/   # 6 controllers (apps, reviews, developers)
│   │   │           ├── System/        # 5 controllers (dashboard, menus, audit, recycle bin)
│   │   │           ├── Customization/ # 2 controllers (themes, branding)
│   │   │           ├── Communication/ # 4 controllers (emails, notifications, webhooks)
│   │   │           └── Media/         # 4 controllers (uploads, downloads, images)
│   │   └── Modules/                   # Domain modules (3-project pattern each)
│   │       ├── Identity/              # 35 entities
│   │       ├── Entitlements/          # 47 entities
│   │       ├── Compliance/            # 11 entities
│   │       ├── Plugins/               # 8 entities
│   │       └── Marketplace/           # 13 entities
│   └── tests/                         # Unit & integration tests
├── SCRIPE-Frontend/                   # Next.js 16 modular frontend
│   └── src/
│       ├── app/                       # Next.js App Router (route connectors)
│       ├── core/                      # Shared infrastructure (75+ UI components)
│       └── modules/                   # 20 frontend modules, 55+ sub-modules
├── tools/
│   ├── scripe-cli/                    # Code generation CLI (v3.5, 110+ commands)
│   └── scripe-studio/                 # Visual developer dashboard
├── docs/                              # Legacy reference
└── scripe.config.json                 # Monorepo configuration
```

---

## SECTION 3: BACKEND ARCHITECTURE

### 3.1 The 3-Project Module Pattern

Every backend module follows an IDENTICAL structure — no exceptions:

```
src/Modules/{Module}/
├── {Module}.Domain/              # Innermost — ZERO dependencies
│   ├── Entities/                 # Domain entities (inherit AuditableEntity)
│   ├── Enums/                    # Domain enumerations
│   ├── Events/                   # Domain events (AstraFlow INotification)
│   ├── Interfaces/               # Repository interfaces (I{Entity}Repository)
│   ├── Specifications/           # Ardalis.Specification search specs
│   └── ValueObjects/             # Value objects
│
├── {Module}.Application/         # Middle — depends on Domain only
│   ├── Commands/{Feature}/       # Write operations (ICommand<Result<T>>)
│   ├── Queries/{Feature}/        # Read operations (IQuery<T>)
│   ├── DTOs/{Feature}/           # Request/Response DTOs
│   ├── Mapping/                  # AstraFlow Mapper profiles
│   ├── Validators/               # FluentValidation rules
│   ├── Services/                 # Application services
│   └── DependencyInjection.cs
│
└── {Module}.Infrastructure/      # Outermost — depends on both
    ├── Persistence/
    │   ├── {Module}DbContext.cs
    │   ├── EntityConfigurations/
    │   └── Repositories/
    ├── BackgroundJobs/
    ├── Migrations/               # 3 provider subfolders
    │   ├── SqlServer/
    │   ├── Oracle/
    │   └── PostgreSql/
    └── DependencyInjection.cs
```

**Dependency Rule:** Domain has NO dependencies → Application depends on Domain → Infrastructure depends on both. Application NEVER references Infrastructure.

### 3.2 AstraFlow Pipeline — Every Request's Journey

Every command or query passes through 7 pipeline behaviors in EXACT order:

```
1. UnhandledExceptionBehavior   → Global exception catching (no stack trace leaks)
2. ValidationBehavior           → FluentValidation (auto-400 with structured errors)
3. AuthorizationBehavior        → Permission & role checks ([PermissionRequired])
4. FeatureCheckBehavior         → Edition/entitlement gating (IRequireFeature)
5. CachingBehavior              → Redis cache read (skip handler if cached)
6. AuditBehavior                → Mutation audit logging
7. Handler                      → Your actual business logic
```

### 3.3 Entity Hierarchy

```
BaseEntity (Id: Guid)
  └── AuditableEntity
        ├── CreatedBy, CreatedAt
        ├── UpdatedBy, UpdatedAt
        ├── DeletedBy, DeletedAt, IsDeleted (soft delete)
        └── RowVersion (optimistic concurrency)
              └── Your Entity
```

**Entity Rules:**
- ALL entities inherit from `AuditableEntity`
- ALL IDs are `Guid` (auto-generated)
- ALL entities use soft delete (`IsDeleted` + `DeletedAt`) — NEVER hard delete
- ALL string properties initialized with `string.Empty`
- ALL navigation properties use `virtual` keyword
- Collections use `ICollection<T>` or `IReadOnlyCollection<T>` (NEVER `List<T>`)
- Enums always have explicit integer values

### 3.4 CQRS Patterns

**Command Example:**
```csharp
public record CreateInvoiceCommand(string Title, decimal Amount) : ICommand<Guid>;

public sealed class CreateInvoiceCommandHandler : IRequestHandler<CreateInvoiceCommand, Result<Guid>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IInvoiceRepository _invoiceRepository;

    public async Task<Result<Guid>> Handle(CreateInvoiceCommand request, CancellationToken ct)
    {
        var invoice = Invoice.Create(request.Title, request.Amount);
        await _invoiceRepository.AddAsync(invoice, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        return Result<Guid>.Success(invoice.Id);
    }
}
```

**Query Example:**
```csharp
public record GetInvoicesQuery(int Page, int PageSize, string? Search) 
    : IQuery<PagedResult<InvoiceListResponse>>;
```

**Cache Invalidation:**
```csharp
public record UpdateInvoiceCommand(...) : ICommand, IInvalidatesCache
{
    public string[] CachePrefixesToInvalidate => ["Invoice:"];
}
```

### 3.5 DTO Conventions

| DTO Pattern | Used For | Example |
|---|---|---|
| `{Entity}Response` | Full detail (GET by ID) | `InvoiceResponse` |
| `{Entity}ListResponse` | Lightweight list (GET paginated) | `InvoiceListResponse` |
| `Create{Entity}Request` | Input for creation (POST) | `CreateInvoiceRequest` |
| `Update{Entity}Request` | Input for update (PUT) + RowVersion | `UpdateInvoiceRequest` |

**Rule:** NEVER expose domain entities through the API — always use DTOs.

### 3.6 API Conventions

| Convention | Implementation |
|---|---|
| **Versioning** | URL-based: `/api/v1/{endpoint}` (default v1, auto-applied) |
| **Serialization** | `System.Text.Json`, camelCase, ignore null, enums as strings, DateTime UTC |
| **ID Encryption** | All entity IDs are AES-encrypted in API transit |
| **ETag Caching** | GET responses include `ETag`; `If-None-Match` returns 304 |
| **Pagination Guard** | `pageSize = Math.Min(pageSize, 100)` on every list endpoint |
| **Rate Limiting** | per-user (100/min), login (10/5min), global (1000/min per IP) |
| **CSRF** | Double-submit cookie pattern on all mutations |
| **Replay Protection** | `X-Request-Timestamp` + `X-Request-Nonce` headers validated |
| **Soft Delete** | `IsDeleted` + `DeletedAt` — NEVER hard delete |
| **Optimistic Concurrency** | `RowVersion` on all update requests |
| **Result Pattern** | ALL handlers return `Result<T>` — never throw for expected errors |

### 3.7 Controller Conventions

```csharp
[ApiController]
[Route("api/[controller]")]
[Authorize]
[EnableRateLimiting("per-user")]
[AdminOnly]
public class InvoicesController : ControllerBase
{
    [HttpGet]              // 1. List (paginated)
    [HttpGet("{id}")]      // 2. Get by ID
    [HttpPost]             // 3. Create
    [HttpPut("{id}")]      // 4. Update
    [HttpDelete("{id}")]   // 5. Delete
}
```

**Rule:** NEVER put business logic in controllers — dispatch only to AstraFlow.

---

## SECTION 4: FRONTEND ARCHITECTURE

### 4.1 Modular Clean Architecture (MVVM)

```
src/modules/{module}/{sub-module}/
├── index.ts                      # Barrel exports
├── locales/                      # Sub-module-owned translations (EN + AR)
│   ├── {sub-module}.en.ts
│   ├── {sub-module}.ar.ts
│   └── index.ts
└── src/
    ├── domain/
    │   ├── entities/              # Domain entities (class with getters + copyWith)
    │   └── interfaces/            # Repository & service interfaces
    ├── data/
    │   ├── models/                # API DTOs (raw API shapes)
    │   ├── services/              # HTTP calls via IApiService
    │   ├── repositories/          # Service + Mapper → Entity
    │   └── mappers/               # DTO ↔ Entity conversion
    └── presentation/
        ├── viewmodels/            # React hooks (useCrudViewModel)
        ├── views/                 # Page components (~60 lines max)
        ├── components/            # Feature-specific components
        └── schemas/               # Form validation schemas
```

### 4.2 Strict Data Flow (NEVER bypass)

```
View → ViewModel (hook) → Repository → Service → IApiService → HTTP
```

| Layer | Can Import | CANNOT Import |
|---|---|---|
| Domain Entity | Nothing | — |
| Data Service | IApiService, API_ENDPOINTS | Domain entities |
| Data Mapper | Entities, Models | — |
| Data Repository | Service, Mapper, Entities | IApiService directly |
| ViewModel/Hook | Repository (via DI), Entities | IApiService, data models |
| View/Component | ViewModel, Entities, UI components | Data layer anything |

### 4.3 Frontend Module Breakdown

| Module | Sub-Modules | Purpose |
|---|---|---|
| auth | Login, registration, password reset | Authentication UI |
| identity | 9 sub-modules (admins, roles, tenants, users, etc.) | Identity management |
| entitlements | 15 sub-modules (editions, billing, Stripe, etc.) | Billing & subscriptions |
| compliance | 7 sub-modules (consent, DSR, regulations, etc.) | GDPR compliance |
| plugins | 5 sub-modules (catalog, installed, logs, etc.) | Plugin management |
| marketplace | 6 sub-modules (listings, reviews, developers) | App marketplace |
| customization | 5 sub-modules (branding, menus, studio, themes) | Theming & customization |
| monitoring | 4 sub-modules (analytics, audit, dashboard, security) | Platform monitoring |
| messaging | 4 sub-modules (emails, templates, notifications, webhooks) | Communication |
| profile | Admin profile management | Profile settings |
| home | Dashboard home page | Main dashboard |
| docs | Technical & commercial documentation portal | 7-language docs |
| ecosystem | Recycle bin | Data recovery |
| mock-accounting | Demo module: accounting | Demo |
| mock-crm | Demo module: CRM | Demo |
| mock-hrms | Demo module: HR management | Demo |
| mock-inventory | Demo module: inventory | Demo |
| mock-payroll | Demo module: payroll | Demo |

### 4.4 State Management — Dual Store Strategy

| Store | Library | Purpose | Rule |
|---|---|---|---|
| Client State | Zustand | Auth, UI prefs, toast, tenant context | — |
| Server State | TanStack Query v5 | API data, caching, refetch, pagination | NEVER put API responses in Zustand |

### 4.5 Localization Architecture

- **Core kernel** (`core/locales/`): ~1,156 shared keys — eagerly loaded
- **Module registry** (`module-registry.ts`): Eagerly imports ALL module locales at build time (~568KB)
- **Sub-module locales**: Feature-specific keys, co-located with code
- **Docs module**: Separate i18n system with 7 languages (EN, AR, FR, RU, ZH, ES, DE) + lazy-loading per page
- EN and AR MUST have identical key structure
- All AR files use native UTF-8 (no `\uXXXX` escapes)
- Zero-flash rendering: translations available on first render

---

## SECTION 5: THE FIVE CORE MODULES — COMPLETE ENTITY CATALOG

### 5.1 Module 1: Identity & Access Management (35 Entities)

**Tagline:** "Every way to authenticate. Every way to authorize."

| # | Entity | Description |
|---|---|---|
| 1 | `Admin` | Platform/tenant administrators (username, email, password, 2FA, lockout, avatar, status) |
| 2 | `AdminPasskey` | WebAuthn/FIDO2 passkey credentials for passwordless biometric login |
| 3 | `AdminRole` | Many-to-many: admin ↔ role assignment |
| 4 | `AdminUserGroup` | Many-to-many: admin ↔ user group membership |
| 5 | `AdminWorkspacePin` | Pinned workspace bookmarks for quick navigation |
| 6 | `DashboardPreset` | Saved dashboard configurations and layouts |
| 7 | `ExternalLogin` | OAuth/OIDC linked accounts (Google, Facebook, Apple, Microsoft) |
| 8 | `IdentityProvider` | SSO identity provider configuration (OIDC, SAML) |
| 9 | `LoginTheme` | Customizable login page themes (colors, images, layout) |
| 10 | `LoginThemePurchase` | Theme marketplace purchases |
| 11 | `MenuItem` | Configurable sidebar navigation items |
| 12 | `MenuOverrideScope` | Per-tenant/per-role menu overrides |
| 13 | `OAuthApplication` | OAuth2 client applications (client credentials, authorization code) |
| 14 | `OtpCode` | One-time password codes (email/phone verification, password reset) |
| 15 | `Permission` | Granular permissions (module.resource.action format) |
| 16 | `QrLoginSession` | Cross-device QR code sign-in sessions |
| 17 | `RefreshToken` | JWT refresh tokens (device info, IP, expiry) |
| 18 | `Role` | RBAC roles with permission sets |
| 19 | `RoleMenuItem` | Per-role menu visibility configuration |
| 20 | `RolePermission` | Many-to-many: role ↔ permission |
| 21 | `SettingsAuditLog` | Audit trail for system settings changes |
| 22 | `SystemSettings` | Global platform configuration |
| 23 | `Tenant` | Organization/workspace (hierarchical parent-child) |
| 24 | `TenantDomain` | Custom domains per tenant |
| 25 | `TenantMenuOverride` | Per-tenant menu customization |
| 26 | `TenantPermission` | Available permissions per tenant (subset of system permissions) |
| 27 | `TenantSettings` | Per-tenant config (branding, security, password policies, customization) |
| 28 | `TenantThemeFavorite` | Favorited login themes |
| 29 | `ThemeApplyLog` | Theme application history |
| 30 | `User` | End users (clients of tenants) |
| 31 | `UserGroup` | User group containers (with restrictions) |
| 32 | `UserGroupRestriction` | IP, time, location-based access restrictions |
| 33 | `UserGroupRole` | Many-to-many: user group ↔ role |
| 34 | `WebAuthnChallenge` | WebAuthn challenge storage |
| 35 | `Workspace` | Admin workspace contexts |

### 5.2 Module 2: Entitlements & Billing (47 Entities)

**Tagline:** "From pricing page to payout. Fully automated."

**Core Entities:**
| # | Entity | Description |
|---|---|---|
| 1 | `Edition` | Product tier (Free, Starter, Pro, Enterprise) with feature sets |
| 2 | `EditionFeature` | Feature ↔ edition mapping with values |
| 3 | `EditionPrice` | Multi-currency pricing per edition |
| 4 | `EditionPromotion` | Time-limited promotional offers |
| 5 | `EditionVersion` | Version tracking for edition changes |
| 6 | `Feature` | Platform features with value types (boolean, numeric, string) |
| 7 | `FeatureValueType` | Feature value type definitions |
| 8 | `TenantFeatureDefinition` | Tenant-specific feature definitions |
| 9 | `TenantFeatureOverride` | Per-tenant feature value overrides |

**Plan System (Tenant-Facing):**
| 10 | `TenantPlan` | Reseller plans created by tenants for their users |
| 11 | `TenantPlanFeature` | Features included in tenant plans |
| 12 | `TenantPlanPrice` | Multi-currency tenant plan pricing |
| 13 | `TenantPlanPromotion` | Tenant-level promotions |
| 14 | `TenantPlanVersion` | Version tracking for tenant plans |

**Subscription System:**
| 15 | `TenantSubscription` | Platform → tenant subscriptions (active, trial, expired) |
| 16 | `UserSubscription` | Tenant → end-user subscriptions |
| 17 | `SubscriptionStatus` | Subscription lifecycle states |
| 18 | `SubscriptionType` | Subscription type definitions |
| 19 | `QuotaCounter` | Usage tracking for quota-based features |

**Billing & Payments:**
| 20 | `Invoice` | Subscription invoices |
| 21 | `InvoiceLineItem` | Invoice line item details |
| 22 | `InvoiceStatus` | Invoice lifecycle states |
| 23 | `BillingCycle` | Billing period definitions |
| 24 | `PaymentTransaction` | Payment records |
| 25 | `TransactionStatus` | Payment states |

**Payment Gateway Integration:**
| 26 | `TenantPaymentGateway` | Per-tenant payment gateway config |
| 27 | `TenantStripeAccount` | Stripe Connect accounts |
| 28 | `ConnectPlatformSettings` | Platform Stripe settings |
| 29 | `GatewayPriceMapping` | Price ID mappings across gateways |
| 30 | `PaymentGatewayType` | Supported gateways (Stripe, PayPal, Paymob) |

**Commission System:**
| 31 | `PlatformCommission` | Commission rules per edition/plan |
| 32 | `CommissionLedgerEntry` | Commission calculation ledger |
| 33 | `CommissionInvoice` | Commission invoicing |
| 34 | `CommissionEnums` | Commission types and calculations |

**Analytics & Monitoring:**
| 35 | `AnalyticsSnapshot` | Periodic metrics snapshots (MRR, ARR, churn) |
| 36 | `AnalyticsReportPreference` | Saved report configurations |
| 37 | `TrialSnapshot` | Trial conversion tracking |
| 38 | `TrialNotification` | Trial expiry notifications |
| 39 | `DunningNotification` | Failed payment retry notifications |

**Rollout & Behavior:**
| 40 | `RolloutEnums` | Feature rollout stages |
| 41 | `ExpiryBehavior` | Post-expiry behavior config |
| 42 | `OverflowPolicy` | Quota overflow handling |
| 43 | `OverrideCostAdjustment` | Override cost impact tracking |

*(Plus 4 additional entities for edge cases and lifecycle management)*

**Two-Level Subscription Model:**
```
Level 1: Platform → Tenant
    You sell editions to organizations (Free, Starter, Pro, Enterprise)

Level 2: Tenant → End Users  
    Tenants sell plans to their users (custom plans from their features)
    
Revenue sharing: Configurable commission on tenant transactions
```

**Feature Gating Resolution Chain:**
```
TenantFeatureOverride → EditionFeature → Feature.DefaultValue

Boolean: OR — true wins (across multi-subscriptions)
Numeric: MAX — highest wins, -1 = unlimited
String: First subscription wins (Base > Trial > AddOn)
```

### 5.3 Module 3: Compliance & Governance (11 Entities)

**Tagline:** "GDPR, CCPA, HIPAA — compliant by design."

| # | Entity | Description |
|---|---|---|
| 1 | `RegulationProfile` | Regulation definitions (GDPR, CCPA, HIPAA — configurable) |
| 2 | `ConsentPurpose` | Data processing purposes (marketing, analytics, essential) |
| 3 | `ConsentRecord` | Individual consent given/withdrawn records |
| 4 | `ConsentSnapshot` | Point-in-time consent state snapshots |
| 5 | `DataInventoryItem` | Data inventory (what data, where, why, retention) |
| 6 | `DataSubjectRequest` | DSR management (access, rectification, erasure, portability) |
| 7 | `DsrModuleExecution` | Per-module DSR execution tracking |
| 8 | `DsrStatusHistory` | DSR lifecycle audit trail |
| 9 | `RetentionPolicy` | Data retention rules per category |
| 10 | `RetentionExecution` | Retention policy execution logs |
| 11 | `ComplianceReport` | Generated compliance reports for auditors |

### 5.4 Module 4: Plugin Ecosystem (8 Entities)

**Tagline:** "Extend everything. Break nothing."

| # | Entity | Description |
|---|---|---|
| 1 | `PluginDefinition` | Plugin metadata (name, version, capabilities, scope) |
| 2 | `PluginVersion` | Version history and upgrade paths |
| 3 | `PluginInstallation` | Per-tenant installation tracking |
| 4 | `PluginApiKey` | Plugin-specific API keys |
| 5 | `PluginDataStore` | Sandboxed key-value storage per plugin |
| 6 | `PluginPermissionGrant` | Permission grants for installed plugins |
| 7 | `PluginExecutionLog` | Execution audit trail |
| 8 | `PluginWebhookSubscription` | Plugin webhook subscriptions for real-time events |

### 5.5 Module 5: Marketplace (13 Entities)

**Tagline:** "Your own app store. Built in."

| # | Entity | Description |
|---|---|---|
| 1 | `DeveloperProfile` | Developer/publisher profiles |
| 2 | `AppListing` | Marketplace app listings (description, screenshots, pricing) |
| 3 | `AppScreenshot` | App listing screenshots |
| 4 | `AppCategory` | Category taxonomy |
| 5 | `AppCategoryMapping` | Many-to-many: app ↔ category |
| 6 | `AppSubmission` | App review/approval submissions |
| 7 | `AppReview` | User reviews and star ratings |
| 8 | `AppReviewReply` | Developer replies to reviews |
| 9 | `AppReviewTask` | Review moderation tasks |
| 10 | `AppPricing` | App pricing models (free, paid, subscription, freemium) |
| 11 | `AppPurchase` | Purchase records |
| 12 | `AppInstallCount` | Install tracking per tenant |
| 13 | `DeveloperPayout` | Developer payment disbursements |

---

## SECTION 6: AUTHENTICATION SYSTEM — ALL 9 METHODS

### 6.1 Complete Authentication Method Catalog

| # | Method | Controller | Flow | Security Level |
|---|---|---|---|---|
| 1 | **Password + 2FA** | `AdminAuthController` / `UserAuthController` | Email → workspace discovery → password → optional 2FA | AAL1 (AAL2 with 2FA) |
| 2 | **WebAuthn Passkeys** | `PasskeyController` | Biometric prompt → assertion → JWT (no password needed) | AAL2+ |
| 3 | **QR Code Login** | `QrLoginController` | Desktop QR display → mobile scan → desktop JWT | AAL2 |
| 4 | **Magic Link** | `MagicLinkController` | Email → click link → JWT (passwordless) | AAL1 |
| 5 | **Phone OTP** | `PhoneOtpLoginController` | Phone number → SMS OTP → JWT | AAL1 |
| 6 | **OIDC SSO** | `OidcClientController` / `OidcServerController` | Redirect to IdP → auth code → token exchange → JWT | AAL1-2 |
| 7 | **SAML SSO** | `SamlClientController` / `SamlServerController` | SAML request → IdP auth → assertion → JWT | AAL1-2 |
| 8 | **Social Login** | Via `ExternalLogin` entity | Provider button → OAuth flow → auto-provision → JWT | AAL1 |
| 9 | **Self-Service Signup** | `SelfServiceSignupController` | View editions → email OTP → subdomain → register → JWT | AAL1 |

### 6.2 Self-Service Tenant Signup Flow (Detailed)

```
1. GET  /auth/signup/editions        → View available plans with pricing
2. POST /auth/signup/send-otp        → Send 6-digit email verification code
3. POST /auth/signup/verify-otp      → Verify code, receive signed verification token
4. GET  /auth/signup/check-subdomain → Real-time subdomain availability check
5. POST /auth/signup/register        → Create: tenant + admin + subscription + JWT

Registration includes:
- Full name, username, password
- Workspace name, subdomain
- Region (data residency), locale, timezone
- Terms of service acceptance
- Optional: promo code, marketing opt-in
```

### 6.3 Admin Authentication Features

- Login with workspace discovery (multi-tenant email lookup)
- JWT access + refresh tokens (httpOnly cookie for refresh)
- Session management (list, revoke individual, revoke all)
- Security activity log
- Admin impersonation (with permission: `admins.impersonate`)
- Stop impersonation (restore original session)
- External account linking (link/unlink OAuth providers)
- Password reset via email OTP
- Account setup via secure link
- Account lockout (configurable threshold + duration per tenant)
- Password policy (configurable per tenant: min length, uppercase, number, special, expiry)

---

## SECTION 7: SECURITY ARCHITECTURE

| Feature | Implementation |
|---|---|
| **RBAC** | Dynamic permission-based: `[PermissionRequired("module.resource.action")]` |
| **ID Encryption** | AES encryption of all entity IDs in API transit (key per deployment) |
| **CSRF Protection** | Double-submit cookie pattern on all mutation endpoints |
| **Replay Protection** | Nonce + timestamp headers validated per request for uniqueness |
| **Rate Limiting** | Per-user (100/min sliding), Login (10/5min), Global (1000/min/IP DDoS) |
| **Password Policy** | Configurable per tenant: min length, uppercase, number, special char, expiry |
| **Account Lockout** | Configurable threshold + duration per tenant |
| **Soft Delete** | All entities — NEVER hard delete. 30-day recovery window |
| **Optimistic Concurrency** | `RowVersion` on all auditable entities for conflict detection |
| **Audit Trail** | Full mutation logging (who, what, when, from where) |
| **Field-Level Security** | `[FieldProjection]` restricts visible fields per role |
| **ETag Caching** | GET responses include `ETag`; `If-None-Match` → 304 Not Modified |
| **JWT Tokens** | Short-lived access + long-lived refresh (httpOnly cookie) |
| **Input Sanitization** | All inputs sanitized via `@core/common/sanitize.ts` on frontend |
| **Error Responses** | Global exception handler — NEVER leak stack traces |

---

## SECTION 8: MULTI-TENANCY DEEP DIVE

### 8.1 Hierarchical Tenant Model

```
Your SaaS Platform (Root)
├── Acme Corporation (Enterprise edition)
│   ├── Custom domain: portal.acmecorp.com
│   ├── Custom login branding: Acme logo, blue theme
│   ├── 25 admins, 500 users
│   ├── Oracle database (government requirement)
│   ├── Acme East Division (Child)
│   │   └── 5 admins, 100 users
│   └── Acme West Division (Child)
│       └── 3 admins, 75 users
├── StartupXYZ (Starter edition, trial)
│   ├── Custom domain: app.startupxyz.io
│   └── 3 admins, 50 users
└── GovAgency (Enterprise, on-premise)
    ├── Oracle database
    ├── SAML SSO via ADFS
    └── Full GDPR compliance enabled
```

### 8.2 Multi-Tenancy Capabilities

| Capability | Description |
|---|---|
| **Hierarchical Tenants** | Parent-child relationships with unlimited depth |
| **Custom Domains** | Each tenant gets their own domain (e.g., `acme.yourplatform.com`) |
| **Scoped Permissions** | Each tenant sees only their permitted features (subset of parent) |
| **Custom Branding** | Per-tenant login pages, logos, colors, themes, favicons |
| **Settings Inheritance** | Child tenants inherit parent settings by default, with override capability |
| **Data Isolation** | Complete data separation between tenants at the database level |
| **Drill-Down Navigation** | Platform admins can "enter" any tenant's context to see what they see |
| **Cascade Operations** | Delete a parent tenant and optionally cascade to all children |
| **Protection Mode** | Mark critical tenants as protected from accidental deletion |
| **Custom Domains** | DNS verification, certificate management |
| **Draft → Live Settings** | Changes go through draft/publish workflow before going live |
| **Auto-Created Roles** | `{CODE}_SUPER_ADMIN` and `{CODE}_DEFAULT` created per tenant |

### 8.3 Database Modes

| Mode | Description | Use Case |
|---|---|---|
| **Single** (default) | All modules share one database (separate DbContexts) | Development, small deployments |
| **Multi** | Each module gets its own database | Production, microservice-ready |

### 8.4 Deployment Modes

| Config | Behavior |
|---|---|
| `MODULE_NAME=""` | All modules load — monolith mode |
| `MODULE_NAME="Gateway"` | YARP reverse proxy only — API gateway |
| `MODULE_NAME="Identity"` | Single module — microservice mode |

---

## SECTION 9: CLI SPECIFICATION (110+ COMMANDS, 14 CATEGORIES)

### 9.1 Module & Feature Lifecycle

```bash
scripe new-module <Name>                          # Full stack (backend + frontend) — 47 files
scripe new-module <Name> --backend-only           # Backend only
scripe new-module <Name> --frontend-only          # Frontend only
scripe new-module <Name> --with-no-entity         # Bare skeleton
scripe new-module <Name> --dry-run                # Preview without creating
scripe new-feature <Module> <Entity> -p "<props>" # Full CRUD entity — 32 files
scripe remove-module <Module> --confirm           # Complete removal
scripe remove-feature <Module> <Entity> --confirm # Feature removal
```

**Property Syntax:**
```
Name:Type[:modifier1][:modifier2]
Types:     string, int, long, decimal, double, float, bool, datetime, guid, FK:Entity, enum(Val1|Val2)
Modifiers: required, max(N), min(N), maxLength(N), minLength(N), email, url, default(V)
Nullable:  Type?
Array:     Type[]
```

### 9.2 Database Commands

```bash
scripe db add-migration <Name> -m <Module>           # All 3 providers simultaneously
scripe db add-migration <Name> -m <Module> -p Oracle # Specific provider
scripe db update -m <Module>                         # Apply (auto-detect provider)
scripe db update --all                               # All modules
scripe db remove-migration -m <Module>               # Remove last migration
scripe db seed                                       # Production seeders
scripe db seed --dev -m Identity                     # Dev data for module
scripe db seed --reset                               # Truncate + re-seed
scripe db status --all                               # Migration status
scripe db reset -m <Module> --confirm                # Drop + recreate (destructive)
scripe db backup --all                               # Backup all databases
```

### 9.3 Build & Development

```bash
scripe build backend          # dotnet build — MUST be 0 errors
scripe build frontend         # pnpm run build — MUST compile
scripe build all              # Both
scripe build cli              # Rebuild CLI
scripe dev frontend           # Next.js dev + auto-open browser
scripe dev backend            # .NET dev server
scripe dev all                # Both concurrently with labeled output
scripe start frontend         # Production mode
scripe start backend          # Production mode
scripe start all --published  # From pre-compiled DLLs (fastest)
```

### 9.4 Code Quality & Architecture

```bash
scripe lint                    # ESLint + dotnet format
scripe format                  # Prettier + dotnet format
scripe validate-locales        # EN↔AR parity check
scripe check                   # Full gate: lint + format + build + test + locales
scripe check --quick           # Skip tests
scripe analyze frontend        # Bundle size analysis
scripe arch-check              # 30-rule compliance audit (deep scan)
scripe arch-check --json       # JSON for CI (exit 1 on critical)
scripe arch-check --export docx -o ./reports/  # Branded DOCX report
```

### 9.5 Granular Code Generators

```bash
scripe new-event <Module> <Event> -p "UserId:Guid,Email:string"
scripe new-spec <Module> <Entity> --filter "search,status"
scripe new-validator <Module> <Command> -p "Title:required:maxLength(200)"
scripe new-enum <Module> <Name> "Draft,Sent,Paid,Cancelled"
scripe new-middleware <Name> --wire
scripe new-hook <Module> <useName>
scripe new-component <Module> <Name> --type view
scripe new-page <route> --permission "reports.view"
```

### 9.6 Docker, Environment & Diagnostics

```bash
scripe docker up                    # Start compose
scripe docker up --monolith         # Monolith compose
scripe docker up --all              # Merge all compose files
scripe docker down -v               # Stop + remove volumes
scripe docker status                # Container health table
scripe env init                     # .env.example → .env
scripe env validate                 # Check completeness
scripe secrets generate --apply     # Generate + write secrets
scripe audit                        # Vulnerability scan
scripe info                         # Platform dashboard
scripe doctor --full                # Full prerequisite check
scripe list modules / features / routes / permissions / endpoints / events / bg-jobs
scripe clean --deep                 # Remove all build artifacts + node_modules
```

### 9.7 Studio, Testing, Release

```bash
scripe studio                  # Launch visual dashboard
scripe studio --dev            # Hot-reload mode
scripe test backend            # .NET tests
scripe test frontend --coverage
scripe e2e --headed            # Playwright with visible browser
scripe storybook               # Component library
scripe release minor --tag     # Bump + git tag + push
scripe rebrand --name "NewBrand" --confirm  # Full rebrand
scripe sync-api <swagger-url> -m <module>   # Swagger → TypeScript
```

---

## SECTION 10: SCRIPE STUDIO — VISUAL DEVELOPER DASHBOARD

| Capability | Description |
|---|---|
| **Module Explorer** | Browse all modules, entities, features, and their relationships |
| **Real-time Logs** | Live backend/frontend logs streamed via WebSocket |
| **Database Viewer** | Inspect migration status, entity configurations, indexes |
| **API Explorer** | Browse all endpoints, test requests, view response schemas |
| **Architecture Map** | Visual dependency graph of modules and their relationships |
| **Job Monitor** | View background job schedules, last run, next run, failures |
| **Permission Browser** | Navigate the complete permission tree by module/category |
| **Build Dashboard** | Build status, errors, warnings — one-click rebuild |
| **Code Generator UI** | Visual interface for `scripe new-module` / `scripe new-feature` |

---

## SECTION 11: COMMUNICATION, CUSTOMIZATION & BACKGROUND JOBS

### 11.1 Communication System

- **Email**: Template-based, multi-language, SMTP per tenant, retry + tracking
- **Notifications**: Real-time, read/unread tracking, bulk management, push support
- **Webhooks**: Outbound management, event type subscriptions, delivery tracking + retry, payload signing
- **Message Templates**: CRUD, variable interpolation, multi-language, versioning

### 11.2 Customization & Theming

- **Login Page Branding**: Custom logo, colors, headlines, background images per tenant
- **Dashboard Themes**: Custom color schemes and layouts
- **Menu Configuration**: Customizable sidebar navigation per role/tenant
- **Theme Marketplace**: Purchase and apply pre-built login themes
- **Customization Studio**: Real-time visual editor with live preview, color picker, layout config

### 11.3 Background Jobs System

- **Provider-Agnostic**: Native, Hangfire, or Quartz.NET — config-only switching
- **IAutoRegisteredJob**: Auto-discovered at runtime from DI container (zero manual wiring)
- **Per-Job Config**: Override enabled/cron via `appsettings.json`
- **Built-In Jobs**: SoftDeleteCleanupJob (daily 3AM), TrialReconciliationJob (daily 2AM), QrSessionCleanupJob (every 5min)

---

## SECTION 12: BUSINESS MODEL & FINANCIALS

### 12.1 Revenue Streams

| Stream | Share | Description |
|---|---|---|
| Source Code Licensing | 60% | One-time perpetual licenses (Solo → Enterprise) |
| Annual Support | 25% | Ongoing support subscriptions with SLAs |
| Marketplace Commission | 10% | Platform cut on plugin/app sales |
| Professional Services | 5% | Consulting, custom development, training |

### 12.2 Pricing Tiers

| Tier | Price | Target | Includes |
|---|---|---|---|
| **Solo** | $499 | Individual developers | Full source, 1 project, community support, 6mo updates |
| **Startup** | $2,499 | Small teams | Full source, unlimited projects, email support (48h), 12mo updates, CLI + Studio |
| **Business** | $7,999 | Growing companies, agencies | Everything in Startup + priority support (24h), arch review, 24mo updates |
| **Enterprise** | $24,999+ | Large organizations | Everything + dedicated support, custom dev hours, unlimited updates, on-site training |

### 12.3 Support Tiers

| Plan | Price/Year | SLA |
|---|---|---|
| Community | Free | Best effort |
| Standard | $1,499/year | 48h response |
| Priority | $3,999/year | 24h response |
| Premium | $9,999/year | 4h response, dedicated engineer |

### 12.4 Revenue Projections (3-Year Model)

| Metric | Year 1 | Year 2 | Year 3 |
|---|---|---|---|
| Solo licenses | $99,800 | $199,600 | $299,400 |
| Startup licenses | $124,950 | $299,880 | $499,800 |
| Business licenses | $119,985 | $319,960 | $639,920 |
| Enterprise licenses | $74,997 | $249,990 | $499,980 |
| Support subscriptions | $20,000 | $150,000 | $400,000 |
| Professional services | $50,000 | $200,000 | $500,000 |
| Marketplace commission | $5,000 | $50,000 | $200,000 |
| **Total Revenue** | **$494,732** | **$1,469,430** | **$3,039,100** |

### 12.5 Unit Economics (3-Year LTV)

| Segment | License | Support | Services | Marketplace | **3-Year LTV** |
|---|---|---|---|---|---|
| Solo | $499 | $0 | $0 | $0 | **$499** |
| Startup | $2,499 | $2,998 | $2,000 | $500 | **$7,997** |
| Business | $7,999 | $7,998 | $10,000 | $2,000 | **$27,997** |
| Enterprise | $24,999 | $19,998 | $50,000 | $5,000 | **$99,997** |

### 12.6 Competitive Positioning

| Competitor/Alternative | Cost (2yr, 5 devs) | SCRIPE Cost |
|---|---|---|
| Build from scratch | $300K-$500K | $2,499-$24,999 |
| Auth0 (auth only) | $13,200+/year | Included |
| Stripe Billing (billing only) | $6,000+/year | Included |
| ABP Framework | $7,999/year/dev = $39,995 | $7,999 one-time |
| Custom multi-tenancy | $50K-$100K | Included |

**SCRIPE delivers 10-50x ROI compared to alternatives.**

### 12.7 Customer Segments

| Segment | Size | Budget | Decision Maker | Key Pain |
|---|---|---|---|---|
| SaaS Startups | 2-30 people | $500-$3K | CTO | "Can't spend 6 months on auth before business logic" |
| Mid-Market | 30-500 people | $5K-$25K | VP Engineering | "Homegrown auth/tenancy is breaking at scale" |
| Digital Agencies | 10-200 people | $5K-$15K | Tech Director | "We rebuild same infra for every client" |
| Enterprise | 500+ people | $25K-$200K+ | CTO/VP Platform | "Need full control, no vendor lock-in" |
| Government | Varies | $50K-$500K+ | IT Director | "Cloud SaaS won't work — need on-premise" |

---

## SECTION 13: BRAND IDENTITY

### 13.1 Color Palette

```
--navy:      #02080f;    /* Base Background (Deep Space Navy) */
--navy2:     #040d1a;    /* Section Alternation (Midnight Navy) */
--navy3:     #061226;    /* Panel & Card Fill (Gothic Navy) */
--lime:      #C1FF3C;    /* Primary Accent (Neon Cyber Lime) */
--lime2:     #8fd41a;    /* Primary Gradient End (Forest Lime) */
--teal:      #2cffca;    /* Secondary Accent (Cyber Teal) */
--white:     #ecf2ff;    /* Primary Typography (Ice White) */
--muted:     #566a8a;    /* Low-Contrast Metadata (Slate) */
--muted2:    #8dabc8;    /* High-Contrast Body Copy (Silver-Slate) */
--red:       #FF3D6B;    /* Alert / Pain point (Crimson Red) */
--amber:     #FFBA35;    /* Warning / Custom (Cyber Amber) */
```

### 13.2 Typography

- **Header:** Barlow Condensed (weight 800-900, negative letter-spacing)
- **Body:** Syne (modern, artistic, tech-forward)
- **Code/Metrics:** DM Mono (engineering precision)

### 13.3 Visual Effects

- Noise overlay (fractal SVG at 1.8% opacity)
- Blurred orbs (lime/teal, blur(90px), 3-5% opacity)
- Grid background (72px pattern, radial gradient mask)
- Interactive glows (accent-matched box-shadows)

### 13.4 Core Taglines

- "Build Enterprise SaaS in Days, Not Months"
- "Stop Rebuilding Infrastructure. Start Building Business."
- "Enterprise Infrastructure Should Be Accessible, Not Exclusive."
- "114 Entities. 9 Auth Methods. One Platform."
- "The Most Complete SaaS Infrastructure Platform Ever Built."

### 13.5 Founder — Seif Moustafa

**Positioning:** SaaS Infrastructure Architect and founder of SCRIPE. Helps B2B SaaS startups and enterprises bypass the 6-18 month boilerplate phase, saving $250K+ in development costs.

**Short Bio:** Founder & Chief Architect, SCRIPE | SaaS Infrastructure Specialist | Helping teams bypass infrastructure hell & launch enterprise-grade products on Day 1.

---

## SECTION 14: USER EXPERIENCE HIGHLIGHTS

### 14.1 Dashboard Features

- KPI Summary Cards (admins, users, tenants, roles, login stats)
- Login Activity Chart (success vs. failed, configurable time range)
- Recent Changes Feed (real-time entity change feed)
- Event Type Distribution (pie chart)
- Security Events Summary (failed logins, lockouts, rate limits)
- Top Blocked IPs table
- Subscription Analytics (MRR, ARR, churn, conversion rates)
- Export to CSV, Excel, PDF

### 14.2 Admin Management Features

- Full CRUD with search, filter, sort, pagination
- Bulk operations (activate, deactivate, delete)
- Admin impersonation with UI indicator
- Admin transfer between tenants
- Admin streaming (Server-Sent Events for large datasets)
- Admin protection (prevent accidental deletion)
- Role assignment (single + bulk sync)
- Password management (self-change, admin reset)

### 14.3 Recycle Bin

- Soft-deleted items recoverable for 30 days
- Restore individual items or bulk restore
- Permanent purge with confirmation
- Automatic cleanup via background job

---

*© 2025-2026 Seif Moustafa. All rights reserved. SCRIPE is a trademark of Seif Moustafa.*
*This document contains proprietary information about the SCRIPE platform architecture, business model, and technical implementation.*
