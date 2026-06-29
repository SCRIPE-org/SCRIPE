# SCRIPE Backend Business Reality Audit

Date: 2026-06-29  
Repository: `D:\01_PROJECTS\SCRIPE`  
Backend audited: `SCRIPE-Backend`  
Current branch observed: `development`  
Source rule: actual backend code only. Documentation, README claims, exported docs, product pages, generated docs, and commercial material were not treated as truth.

## 1. Executive Summary

SCRIPE today is a substantial backend platform control plane. It has real work in identity, tenancy, platform subscription billing, permissions, webhooks, notifications, compliance/privacy operations, plugin records, and marketplace records. It is not yet a horizontal B2B business foundation in the sense of CRM, request/case management, document vault, workflow approvals, tenant business finance, HR-lite, inventory, or operations management.

The codebase is strongest where it serves SCRIPE as a SaaS platform: who can log in, what tenant exists, what edition a tenant has, what features are enabled, what platform invoices and payment transactions exist, and how platform signup/subscription flows are coordinated. It is much weaker where future tenant customers would need to run their own business inside SCRIPE.

The backend contains five actual module folders under `SCRIPE-Backend/src/Modules`: `Identity`, `Entitlements`, `Compliance`, `Plugins`, and `Marketplace`. Several API controller labels look like modules but are not actual backend modules: `Auth`, `System`, `Communication`, `Media`, and `Customization`. That distinction matters because controller filtering uses `[BelongsToModule]` and `MODULE_NAME`; in microservice mode, these labels can remove important endpoints even when the underlying infrastructure is registered elsewhere.

### What SCRIPE Actually Is Today

SCRIPE is currently:

| Area | Reality |
|---|---|
| SaaS identity and access control | Real and broad. Admins, users, roles, permissions, groups, tenant hierarchy, custom domains, auth flows, passkeys, QR login, OIDC/SAML surfaces, external logins, audit logs, field-level restrictions. |
| Platform subscription and entitlements engine | Real and deep, but over-expanded. Editions, features, tenant subscriptions, quotas, platform leads, platform invoices, gateway transactions, Stripe/PayPal/Paymob surfaces, tenant plans, user subscriptions, commissions, signup onboarding. |
| Compliance/privacy operations | Real partial. Consent, DSR, retention, data inventory, compliance reports, jobs. Strong as privacy/compliance CRUD plus background processing, not a complete GRC/SOC2 control system. |
| Communication/integration base | Partial. Message templates, email logs, notifications, webhooks, webhook delivery logs, webhook retry/cleanup. Not a unified communication center. |
| Plugin ecosystem | Partial infrastructure. Plugin catalog/installations/permissions/logs/data store/API keys/webhooks exist. Tier 1 runs in process; Tier 2 forwards HTTP to BaseUrl; sandbox is rate limiting/metering, not true isolation. |
| Marketplace | Partial record system. App listings, categories, submissions, reviews, purchases, payouts exist. Purchase/payout commerce is not production-complete; payout handler explicitly simulates success. |
| Horizontal B2B business app foundation | Mostly missing. No first-class CRM, cases/tickets, workflow engine, document vault, tenant business invoices/payments, HR-lite, tasks, inventory/assets, knowledge base, or generic analytics module. |

### What It Is Not Yet

SCRIPE is not yet:

- A CRM platform.
- A request/ticket/case management backend.
- A document management system.
- A generic workflow/approval engine.
- A tenant business finance system.
- A people/HR-lite directory.
- An inventory or assets system.
- A production plugin sandbox.
- A production marketplace payment and payout system.
- A cleanly extractable microservice suite.

### Top 10 Hard Truths

| # | Hard truth | Evidence |
|---|---|---|
| 1 | The backend is platform-first, not tenant-business-first. | Actual modules are `Identity`, `Entitlements`, `Compliance`, `Plugins`, `Marketplace`; no `CRM`, `Cases`, `Documents`, `Finance`, `Catalog`, `Workflow`, `HR`, or `Inventory` modules. |
| 2 | Entitlements has become a catch-all for billing, product catalog, platform CRM leads, tenant plans, user subscriptions, commissions, onboarding, and analytics. | `EntitlementsDbContext` has `Feature`, `Edition`, `TenantSubscription`, `PlatformLead`, `Invoice`, `PaymentTransaction`, `TenantPlan`, `UserSubscription`, `PlatformCommission`, `CommissionInvoice`, onboarding content, and analytics entities. |
| 3 | The microservice mode is not cleanly real for all core surfaces. | `ModuleControllerFeatureProvider` filters controllers by `MODULE_NAME`; auth controllers are tagged `Auth`, while `RegisterModules` only recognizes `Identity`, `Entitlements`, `Compliance`, `Plugins`, `Marketplace`, and `Gateway`. |
| 4 | Signup is explicitly monolith-coupled. | `PostBuildInitialization.cs` has a startup hard stop when `Signup:Enabled` is true and `MODULE_NAME` is a single module, because signup depends on in-process cross-module events between Identity and Entitlements. |
| 5 | Plugin sandboxing is overstated if described as security isolation. | `PluginSandbox` only enforces Redis-backed rate limits. `Tier1PluginHost` says Tier 1 plugins run in-process. `Tier2PluginGateway` forwards to `PluginDefinition.BaseUrl`. |
| 6 | Marketplace financial flows are not production payment flows. | `ProcessPayoutCommandHandler` says a real implementation would call Stripe and currently simulates immediate success. `PurchaseAppCommandHandler` records purchases; no verified payment checkout/reconciliation path was found for marketplace purchases. |
| 7 | Compliance is useful, but not full enterprise governance. | DSR, consent, retention, inventory, reports exist; dashboard export returns `501 NotImplemented`, and validator placeholders exist. No evidence of full SOC2/ISO/NIST control evidence workflow. |
| 8 | Docs/config can claim future product modules that code does not implement. | `FeatureFlags` include module names such as `CRM`, `HRMS`, and `Inventory`, but backend module folders/entities/controllers for those products are missing. |
| 9 | File upload/download is not a document vault. | Core file services support schemes, magic-byte checks, blob storage, chunk upload, download sessions. No generic `Document`, `Attachment`, `DocumentVersion`, checklist, expiry, or access-control entity exists. |
| 10 | Tracked backend config contains non-empty cloud storage credential fields. | `SCRIPE-Backend/src/Host/API/appsettings.json` contains non-empty Cloudflare/R2-style storage credential fields. Values are not reproduced here. Rotate and move to secrets. |

### Top 10 Strongest Assets

| # | Asset | Why it matters |
|---|---|---|
| 1 | Modular backend layout | Each actual module has Domain/Application/Infrastructure projects with DbContexts, repositories, commands/queries, and DI. |
| 2 | Identity depth | Auth, roles, permissions, tenant hierarchy, custom domains, identity providers, OAuth apps, passkeys, QR login, external logins, and audit logs are much broader than basic auth. |
| 3 | Entitlements billing depth | Platform editions, features, subscriptions, quota counters, trials, gateway logs, invoices, payment transactions, tenant plans, user subscriptions, and commissions exist. |
| 4 | Provider-specific migrations | Modules have SQL Server, PostgreSQL, and Oracle migration folders. |
| 5 | CQRS pipeline | `Core.Application.DependencyInjection` registers mediator behaviors for logging, validation, feature checks, webhook dispatch, caching, and stream logging. |
| 6 | Background jobs | Jobs exist for cleanup, webhooks, signup recovery, subscription reconciliation, dunning, analytics snapshots/reports, compliance processing, plugin health, and marketplace maintenance. |
| 7 | Webhook infrastructure | Webhook subscriptions, delivery logs, HMAC signing, delivery engine, retry/cleanup jobs, and SSRF protections exist. |
| 8 | Audit/soft-delete/outbox foundation | `BaseDbContext` handles audit stamping, soft-delete conversion on delete, domain-event outbox capture, and module outbox registration. |
| 9 | Security middleware stack | Program pipeline includes global exception handling, security headers, CORS, CSRF, input sanitization, auth, rate limiting, replay protection, tenant context validation, ETag, observability, and request logging. |
| 10 | Tests exist in key areas | Tests cover identity command handlers, entitlements subscription/payment/signup flows, compliance DSR, plugins activation, marketplace developer registration, persistence filters, background jobs, and security helpers. |

### Top 10 Biggest Gaps

| # | Gap | Classification |
|---|---|---|
| 1 | No generic CRM module with accounts, contacts, deals, pipelines, activities, notes, follow-ups, conversion flow. | MISSING |
| 2 | No service/request/case/ticket module with SLA, comments, assignees, internal/external visibility, attachments. | MISSING |
| 3 | No reusable workflow/approval engine. | MISSING |
| 4 | No document vault with versioning, required document checklists, expiry, permissions, entity attachments. | MISSING |
| 5 | No tenant business finance module separate from SCRIPE platform billing. | MISSING |
| 6 | No people/employee/staff directory beyond identity users/admins/groups. | MISSING |
| 7 | No generic tasks/work management. | MISSING |
| 8 | No tenant business analytics/KPI module. | MISSING |
| 9 | No inventory/assets module despite config flags. | MISSING / DOC_CLAIM_ONLY |
| 10 | Microservice runtime has controller-label and in-process-event coupling. | VERIFIED_PARTIAL |

### Recommended Strategic Direction

Stabilize SCRIPE as a modular monolith first. Do not try to sell the current backend as a complete horizontal B2B business base. The right next move is not more marketplace/plugin expansion. The right next move is to build a clean horizontal business foundation around Organization, CRM Lite, Service Management, Documents, Workflow, Catalog, Finance Lite, Communication, Integrations, and Analytics, while extracting misplaced concepts from Entitlements and clarifying platform-vs-tenant billing.

Plugins and Marketplace should remain postponed until the core business model is real. They are technically interesting but currently distract from the missing base business capabilities.

## 2. /goal

### What I Am Auditing

This audit evaluates the backend reality of SCRIPE as implemented in code under `SCRIPE-Backend`. It focuses on:

- Actual backend module structure.
- Domain entities, enums, value objects, domain events, and interfaces.
- Application commands, queries, handlers, validators, DTOs, mapping, and services.
- Infrastructure repositories, DbContexts, EF configurations, migrations, jobs, seeders, and DI.
- API controllers, route prefixes, permissions, auth attributes, and endpoint surfaces.
- Host startup, middleware, module loading, gateway configuration, database modes, event bus, background jobs, and configuration consumption.
- Tests that indicate code paths are exercised.
- Actual evidence of horizontal B2B business capabilities.

### What I Am Not Auditing

This audit does not evaluate:

- Frontend implementation quality.
- Generated docs or exported HTML docs as truth.
- Marketing claims.
- README/product docs as truth.
- UI readiness.
- Performance under load.
- Production deployment behavior in a live environment.
- Data quality in a real database.
- Security penetration results.
- Business desirability of future verticals beyond backend architecture implications.

### What "Verified In Code" Means

"Verified in code" means the claim is supported by one or more of:

- A backend domain entity or enum.
- A DbSet and EF configuration or migration.
- A repository interface and implementation.
- An application command/query/handler/validator/DTO.
- An API controller endpoint with route and permission/auth attributes.
- A DI registration, middleware registration, background job registration, or config binding.
- A test exercising the relevant behavior.

If a concept appears only in a comment, documentation page, feature flag name, menu label, README, old docs, generated docs, or exported docs, it is not treated as verified. It is marked `DOC_CLAIM_ONLY`, `INFRASTRUCTURE_ONLY`, or `MISSING` depending on context.

### What "Business Capability" Means

A business capability is a backend-supported function that a tenant or platform operator can use to run a real business process. It requires more than a table. A usable business capability should generally have:

- Domain model with clear business meaning.
- Persistence and constraints.
- Application commands/queries/handlers.
- Validation.
- API exposure.
- Permission model.
- Tenant scoping where relevant.
- Status/lifecycle behavior where relevant.
- Audit and soft-delete behavior where relevant.
- Background jobs or integrations where relevant.
- Tests or at least evidence of intentional flow coverage.

### What "Horizontal Module" Means

A horizontal module is reusable across many B2B verticals. Examples: Organization, CRM, Service Management, Workflow, Documents, Catalog, Finance, Communication, Analytics, Integrations, Compliance. Horizontal modules should not depend on a single industry vocabulary such as real estate, healthcare, education, or logistics.

### What "Vertical Module" Means

A vertical module implements industry-specific workflows or domain models on top of horizontal modules. Examples: RealEstate, Healthcare, Education, Logistics, Legal, Construction. A vertical module should consume horizontal capabilities such as customers, documents, workflows, invoices, tasks, cases, and notifications rather than re-creating them in isolated silos.

### Classification System

This audit uses the exact scale requested:

| Classification | Meaning |
|---|---|
| VERIFIED_READY | Exists in code, has complete backend flow, reasonable persistence, API exposure, validation, permissions, and can likely be used. |
| VERIFIED_PARTIAL | Exists but is missing important pieces such as validators, endpoints, persistence, migrations, tests, permissions, lifecycle, or business completeness. |
| INFRASTRUCTURE_ONLY | Technical foundation exists, but not a real business feature yet. |
| MISPLACED_OR_MISNAMED | Exists but in the wrong module or named in a way that will hurt future business architecture. |
| DUPLICATED_OR_OVERLAPPING | Similar concepts exist in multiple places and need consolidation. |
| DOC_CLAIM_ONLY | Claimed in docs/config/labels but not verified in backend code. |
| MISSING | Does not exist in backend code. |
| SHOULD_POSTPONE | Exists or is planned but should not be part of the immediate business foundation. |
| SHOULD_REMOVE_OR_RETHINK | Exists but may be confusing, overbuilt, harmful, or strategically wrong. |

### Risk Of Trusting Docs Instead Of Code

Docs and config labels in this repository can describe a future state. Code does not always match those claims. For example:

- Config feature flags mention `CRM`, `HRMS`, and `Inventory`, but backend modules are missing.
- Documentation can describe marketplace or plugin readiness, while code shows simulated payouts and rate-limit-only plugin sandboxing.
- Architecture docs can describe microservice extraction, while startup code contains explicit signup hard stops for single-module mode.

Planning from docs would overestimate product readiness. Planning from code shows a strong platform core plus large missing horizontal business areas.

### Final Output Structure

This report is structured as:

1. Executive Summary.
2. `/goal`.
3. Methodology.
4. Current Backend Architecture Map.
5. Monolith-to-Microservices Reality.
6. Module-by-Module Deep Dive.
7. Horizontal Business Capability Matrix.
8. Hidden / Misplaced Business Concepts.
9. CRM Lite Gap Analysis.
10. Request / Case Management Gap Analysis.
11. Workflow & Approvals Gap Analysis.
12. Documents Vault Gap Analysis.
13. Finance Lite vs Entitlements Boundary.
14. Technical Debt / Architecture Risks.
15. What To Keep, Refactor, Move, Build, Postpone, Remove.
16. Recommended Backend Roadmap.
17. Suggested Future Module Architecture.
18. Evidence Appendix.

## 3. Methodology

### Directories Inspected

The audit inspected:

- `SCRIPE-Backend/src/Host/API`
- `SCRIPE-Backend/src/Host/API/Controllers`
- `SCRIPE-Backend/src/Host/API/Extensions`
- `SCRIPE-Backend/src/Core/Core.Domain`
- `SCRIPE-Backend/src/Core/Core.Application`
- `SCRIPE-Backend/src/Core/Core.Infrastructure`
- `SCRIPE-Backend/src/Modules/Identity`
- `SCRIPE-Backend/src/Modules/Entitlements`
- `SCRIPE-Backend/src/Modules/Compliance`
- `SCRIPE-Backend/src/Modules/Plugins`
- `SCRIPE-Backend/src/Modules/Marketplace`
- `SCRIPE-Backend/tests`
- backend `appsettings*.json` and `.env.example`
- module migrations under `Migrations/SqlServer`, `Migrations/PostgreSql`, and `Migrations/Oracle`

### Search Strategy

The audit used code searches for:

- Modules and projects.
- DbContexts and DbSets.
- Controllers, route attributes, auth/permission attributes.
- `BelongsToModule`, `MODULE_NAME`, `Architecture:Mode`, `ServiceDiscovery`.
- Entities and enums.
- Commands, queries, handlers, validators, DTOs.
- `IAutoRegisteredJob`, background jobs, outbox.
- `FeatureFlags`, database options, payment gateway options, blob/file settings, event bus options.
- Business terms such as lead, customer, account, contact, deal, task, ticket, case, workflow, approval, document, attachment, invoice, payment, product, service, employee, department, webhook, integration, API key, external ID.
- TODO, FIXME, placeholder, simulated implementation, not implemented.

### Files And Patterns Inspected

Key files include:

- `Program.cs`
- `ModuleRegistration.cs`
- `ModuleControllerFeatureProvider.cs`
- `GatewayConfiguration.cs`
- `MiddlewarePipeline.cs`
- `CoreServiceRegistration.cs`
- `AdditionalServiceRegistration.cs`
- `PostBuildInitialization.cs`
- `BackgroundJobsConfiguration.cs`
- `Core.Application/DependencyInjection.cs`
- `Core.Infrastructure/DependencyInjection.cs`
- `Core.Infrastructure/Database/BaseDbContext.cs`
- `Core.Infrastructure/Database/DatabaseExtensions.cs`
- each module `DependencyInjection.cs`
- each module DbContext
- representative controllers and services
- migrations and test folders

### What Was Excluded

Excluded as truth sources:

- Exported docs under `docs-export`.
- Marketing/commercial docs.
- README claims unless backed by code.
- Generated documentation.
- Product roadmap documents.
- Frontend implementation, except when a backend config name implied a backend feature.

### Evidence Rules

The audit favors executable code over comments. Comments are included only when they reveal intentional limitations, such as simulated payouts or placeholder event bus implementation. Any claim without code support is marked as missing, partial, or doc/config-only.

### Limitations

- I did not run the full backend test suite because the task is documentation-only and no backend code changes were made.
- I did not execute the application in every runtime mode. Runtime conclusions are based on startup/configuration code.
- I did not inspect every single handler line-by-line. I inspected module structures, representative flows, controllers, DbContexts, entities, DI, jobs, and targeted files where business readiness mattered.
- I did not disclose secret values found in configuration. One tracked configuration file contains non-empty cloud storage credential fields; this report only names the risk.

## 4. Current Backend Architecture Map

### Host/API Flow

`SCRIPE-Backend/src/Host/API/Program.cs` is a small orchestration entry point:

1. `ConfigureHostDefaults`.
2. `RegisterCoreServices`.
3. `RegisterModules`.
4. `RegisterAdditionalServices`.
5. Build app.
6. `InitializePostBuild`.
7. `ConfigureMiddlewarePipeline`.
8. `Run`.

This is a clean host pattern. Most meaningful logic lives in extension classes and module DI.

### Core Layers

| Layer | Observed role |
|---|---|
| `Core.Domain` | Base entities, Result/Error primitives, audit entities, notification/webhook/message template entities, shared abstractions. |
| `Core.Application` | Mediator behaviors, permissions abstractions, feature checks, webhook abstractions, file/email DTOs, message/email/webhook application features, localization abstractions. |
| `Core.Infrastructure` | Current user, audit service, file/blob storage, cache, event bus, outbox, database options, background jobs, distributed locks, saga orchestrator, localization, settings, no-op fallbacks. |
| `Host/API` | Controllers, middleware, auth wiring, versioning, gateway, Swagger, CORS, health, SignalR, runtime mode selection. |

### Module Loading

`ModuleRegistration.cs` controls module registration with the `MODULE_NAME` environment variable:

| `MODULE_NAME` value | Code behavior |
|---|---|
| Empty or unset | Monolith mode: registers all actual modules. |
| `Gateway` | Gateway mode: does not register business modules. |
| `Identity` | Registers Identity module only. |
| `Entitlements` | Registers Entitlements module only and includes an Infrastructure marker assembly because some handlers live there. |
| `Compliance` | Registers Compliance module only. |
| `Plugins` | Registers Plugins module only. |
| `Marketplace` | Registers Marketplace module only. |
| Anything else | Throws unsupported module error. |

Controllers are independently filtered by `ModuleControllerFeatureProvider`, also using `MODULE_NAME`:

- Empty `MODULE_NAME`: keep all controllers.
- `Gateway`: remove all controllers.
- Any other value: keep only controllers whose `[BelongsToModule]` equals the active module.

This creates a major mismatch: many controllers are tagged with labels that are not actual registered modules (`Auth`, `System`, `Communication`, `Media`, `Customization`).

### CQRS / Mediator Flow

`Core.Application.DependencyInjection` registers AstraFlow mediator with:

1. `LoggingBehavior<,>`
2. `ValidationBehavior<,>`
3. `FeatureCheckBehavior<,>`
4. `WebhookDispatchBehavior<,>`
5. `CachingBehavior<,>`
6. `StreamLoggingBehavior<,>` for streaming

This differs from some documentation-style claims that mention unhandled exception, authorization, or audit behaviors in the mediator pipeline. In code, authorization is mainly API/ASP.NET policy based through attributes and dynamic permission policy provider; global exception handling is middleware, not a mediator behavior.

### Middleware

`MiddlewarePipeline.cs` wires a broad API pipeline:

- forwarded headers
- global exception handling
- Swagger in development
- security headers
- correlation ID
- observability
- HTTPS in production
- response compression
- request localization
- static files under `/api/files`
- CORS
- Cloudflare origin verification
- background job dashboard and recurring job registration
- rate limiting
- response caching
- cache headers
- cookie auth
- authentication
- CSRF protection
- input sanitization
- authorization
- must-change-password enforcement
- replay protection
- tenant context validation
- field projection
- request logging
- health checks
- ETag
- controllers
- metrics
- SignalR hubs
- YARP gateway pipeline

This is a strong platform API pipeline.

### DI Reality

Core registers no-op fallbacks for several services:

- `IFeatureChecker` -> `NoOpFeatureChecker`
- `IQuotaCounterService` -> `NoOpQuotaCounterService`
- `IPaymentGateway` -> `NoOpPaymentGateway`
- `IPublicEditionProvider` -> `NoOpPublicEditionProvider`
- `ISubscriptionPricingSummary` -> no-op
- `ISubscriptionDashboardProvider` -> no-op

Modules override these where available. Entitlements provides the real feature checker, quota counter, pricing, payment gateway, subscription/dashboard providers, and public edition provider. Identity provides real email sender, permission cache, audit/notification/webhook persistence, and multiple cross-module resolver interfaces.

### Background Jobs

Background job registration is code-based through `IAutoRegisteredJob`. Providers include:

- Native hosted service.
- Hangfire.
- Quartz.

Observed jobs include:

| Area | Jobs |
|---|---|
| Core | Outbox processor, outbox cleanup, email queue worker. |
| Identity | Email processing, webhook retry, webhook log cleanup, soft-delete cleanup, auth session cleanup, signup session cleanup, pending signup reaper. |
| Entitlements | Soft-delete cleanup, subscription reconciliation, trial notification, dunning, edition rollout, promo reconciliation, signup reconciliation, pending signup recovery, user subscription reconciliation, analytics snapshot/report, tenant health score, commission invoicing, commission auto-charge, commission charge reconciliation, Paymob recurring billing. |
| Compliance | Soft-delete cleanup, DSR execution, DSR escalation, DSR export cleanup, retention enforcement, consent expiry. |
| Plugins | Soft-delete cleanup, health check, data cleanup. |
| Marketplace | Soft-delete cleanup, payout batch, install count aggregation, stale submission reminders. |

### Config Flow

Important config families are actually consumed:

- `Database`
- `Database:Modules`
- `Architecture`
- `ServiceDiscovery`
- `BackgroundJobs`
- `Cache`
- `DistributedLock`
- `EventBus`
- `Signup`
- `Tenancy`
- `Branding`
- `Jwt`
- `IdEncryption`
- `OpenIddict`
- `ExternalAuth`
- `BlobStorage`
- `FileSettings` plus profile/logo/image settings
- `Stripe`, `PayPal`, `Paymob`, `PaymentGateways`
- `Security`, `Csrf`, `RateLimiting`, `Cors`
- `Observability`, `Serilog`, `Loki`

But several config flags are ahead of code reality. `FeatureFlags:Modules:CRM`, `HRMS`, and `Inventory` appear in backend config examples, but there are no matching backend modules.

## 5. Monolith-to-Microservices Reality

### Actual Environment Variables And Options

| Control | Location | Actual effect |
|---|---|---|
| `MODULE_NAME` | Environment variable read in `ModuleRegistration.cs` and `ModuleControllerFeatureProvider.cs` | Selects module DI and filters controllers. Empty means all modules. `Gateway` means no business controllers. |
| `Architecture:Mode` | Config read by gateway configuration | Controls whether YARP service discovery/routes are used. Does not itself select module DI. |
| `ServiceDiscovery:Services` | Config | Provides YARP upstream service URLs per module. |
| `Database:Mode` | Config | `Single` or `Multi`; affects module connection/provider/schema selection in `DatabaseExtensions.cs`. |
| `Database:Provider` | Config | Default provider: SQL Server, Oracle, PostgreSQL. |
| `Database:Modules:{Module}` | Config | Module-specific connection/provider/schema overrides, mainly active in multi-database mode or fallback scenarios. |
| `Signup:Enabled` | Config | Enables signup, but `PostBuildInitialization.cs` blocks single-module runtime with signup enabled. |

### Actual Runtime Behavior

#### Monolith Mode

`MODULE_NAME` empty:

- All actual modules register.
- All controllers load, including controllers tagged `Auth`, `System`, `Communication`, `Media`, and `Customization`.
- In-process cross-module event flows can work.
- Signup can work, assuming Entitlements and Identity are both loaded and config is valid.
- This is the most realistic runtime today.

Classification: `VERIFIED_READY` for startup pattern, `VERIFIED_PARTIAL` for production business completeness.

#### Single Module Mode

`MODULE_NAME=Identity`, `Entitlements`, `Compliance`, `Plugins`, or `Marketplace`:

- Only the named module registers.
- Controllers with non-matching `[BelongsToModule]` are removed.
- This works only for controller surfaces whose label exactly matches the actual module name.

Critical mismatch:

| Controller label | Actual module folder? | Consequence |
|---|---:|---|
| `Identity` | Yes | Kept by `MODULE_NAME=Identity`. |
| `Auth` | No | Removed by `MODULE_NAME=Identity`; impossible as standalone `Auth` because `RegisterModules` does not support `Auth`. |
| `System` | No | Removed by `MODULE_NAME=Identity`; not registrable as `System`. |
| `Communication` | No | Removed by `MODULE_NAME=Identity`; data/services live mostly in Core/Identity. |
| `Media` | No | Removed by any real module; not registrable as `Media`. |
| `Customization` | No | Removed by any real module; not registrable as `Customization`. |

This means `MODULE_NAME=Identity` is not a full identity/auth service. It removes auth controllers tagged `Auth`, even though Identity Infrastructure registers the underlying auth services.

Classification: `VERIFIED_PARTIAL` and high risk.

#### Gateway Mode

`MODULE_NAME=Gateway`:

- `RegisterModules` registers no business module.
- `ModuleControllerFeatureProvider` clears all controllers.
- YARP routes depend on `Architecture:Mode=Microservice` and configured `ServiceDiscovery:Services`.

Risk:

- `MODULE_NAME=Gateway` without `Architecture:Mode=Microservice` can produce a host with no business controllers and no effective gateway routing.
- Gateway correctness depends on complete service discovery config and separate module services that can actually expose needed controllers.

Classification: `VERIFIED_PARTIAL`.

### Database Isolation

Database isolation has a stronger foundation than service isolation.

Observed:

- Each actual module has a module DbContext.
- Each actual module has provider-specific migration folders for SQL Server, PostgreSQL, and Oracle.
- `DatabaseExtensions.cs` supports module-specific provider/context registration.
- `Database:Mode` supports `Single` and `Multi`.
- `Database:Modules` supports per-module connection strings, provider, schema, command timeout, retry count, and migration assembly.

Risks:

- `DatabaseOptions` class defaults `Mode` to `Multi`, while appsettings examples often set `Single`. This is manageable but confusing.
- `BaseDbContext` comments say global soft-delete filters were removed because of Oracle issues, so repositories must remember to filter `IsDeleted`.
- Cross-module in-process flows still weaken microservice extraction even if each module has a DbContext.
- Outbox table ownership is special: Identity includes outbox migrations, and other contexts exclude outbox from migrations unless initialized. This can work, but it is a future migration pain point.

Classification: `VERIFIED_PARTIAL`.

### Cross-Module Coupling

Important coupling exists through interfaces and in-process events:

- Entitlements depends on Identity-provided resolvers for tenant info, admin email, resource counts, tenant provisioning, user/admin info, and resource deactivation.
- Identity signup handlers reference Entitlements integration events/commands by design.
- `PostBuildInitialization.cs` explicitly states signup is blocked in single-module mode until outbox/message-bus integration replaces in-process events.
- Core no-op services are overridden only when the right module is loaded.

Classification: `VERIFIED_PARTIAL`.

### What Works

- Monolith module loading.
- Actual modules with Domain/Application/Infrastructure.
- Controller filtering in simple cases where module labels match actual modules.
- Gateway controller clearing.
- Database provider/migration structure.
- Background job discovery.
- Feature checker no-op fallback and real Entitlements override.

### What Is Risky

- Controller labels do not match actual module boundaries.
- Signup cannot run as independent microservices.
- RabbitMQ config exists, but `RabbitMqEventBus` currently falls back to in-process publishing.
- Marketplace and plugin modules expose APIs with incomplete production safety/commerce.
- Shared Core/Identity persistence for communication/system/media surfaces makes future service extraction non-trivial.

### What Is Missing

- Real distributed event bus implementation.
- Clear `Auth`, `System`, `Communication`, `Media`, `Customization` module registrations or remapping into actual modules.
- API gateway service discovery defaults that prove a working microservice topology.
- Contract tests that verify each `MODULE_NAME` mode boots and exposes expected endpoints.
- Full cross-module outbox/inbox integration for signup, billing, identity provisioning, and entitlement changes.

## 6. Module-by-Module Deep Dive

### 6.1 Core / Host Shared Platform

Core is not an actual business module, but it is the technical substrate for all modules.

#### Purpose In Code

Core provides shared abstractions and infrastructure:

- Result/Error primitives.
- Base entities and audit.
- Current user context.
- Authorization helpers and dynamic permission policies.
- Feature flags and no-op feature/entitlement services.
- Cache abstraction.
- Event bus abstraction.
- Outbox/inbox.
- File/blob services.
- Email queue.
- Webhook infrastructure.
- Notifications.
- Message templates.
- Field-level security filters.
- Localization.
- Background jobs.
- Database provider/multi-module support.

#### Business Meaning

Core is platform infrastructure, not a business capability by itself.

Classification: `INFRASTRUCTURE_ONLY`, with some communication features `VERIFIED_PARTIAL`.

#### Important Entities

Core domain entities persisted mostly through Identity:

- `AuditLog`
- `MessageTemplate`
- `NotificationPreference`
- `SentEmailLog`
- `UserNotification`
- `WebhookDeliveryLog`
- `WebhookSubscription`

#### Important Services

- `FileService`
- `UploadService`
- `DownloadService`
- `WebhookService`
- `WebhookDeliveryEngine`
- `NotificationService`
- `AuditService`
- `FeatureFlagService`
- `PermissionChecker`
- `DataScopeService`
- `IdEncryptionService`
- `InProcessEventBus`
- `RabbitMqEventBus` placeholder fallback
- `OutboxProcessorJob`
- `OutboxCleanupJob`

#### Current Classification

| Capability | Classification | Notes |
|---|---|---|
| Shared platform infrastructure | VERIFIED_PARTIAL | Broad and useful. |
| Webhooks | VERIFIED_PARTIAL | Stronger than many areas; has SSRF protections, HMAC, logs, retry. |
| Notifications/email templates | VERIFIED_PARTIAL | Useful, but not a unified communication center. |
| File upload/download | INFRASTRUCTURE_ONLY | File storage, not document management. |
| Distributed events | VERIFIED_PARTIAL | RabbitMQ option exists, but implementation falls back to in-process. |

#### Risks

- Core owns too many cross-cutting features that may become business modules later.
- Communication concepts are persisted through Identity, which will complicate extraction.
- File/document concepts are only technical storage, not domain documents.
- Event bus config can imply distributed behavior that code does not implement.

#### Recommended Next Actions

- Keep Core infrastructure but keep business concepts out of Core.
- Split future Communication and Documents modules from Core/Identity surfaces.
- Replace RabbitMQ placeholder with real distributed bus only after module boundaries are clarified.

### 6.2 Identity

#### Purpose In Code

Identity owns:

- Admin identities.
- End-user identities.
- Roles and permissions.
- Tenant hierarchy.
- Tenant domains.
- User groups.
- Menus/workspaces/dashboard presets.
- Login themes/customization.
- Audit and notification persistence.
- Message templates and email logs.
- Webhook subscriptions and delivery logs.
- External logins.
- Identity providers.
- OAuth applications.
- WebAuthn/passkeys.
- QR login.
- Signup sessions.
- Multiple cross-module provider interfaces used by Entitlements and Compliance.

#### Business Meaning

Identity is a real technical identity and access platform. It is also partially an organization platform because `Tenant` supports hierarchy, domains, settings, and admin/user assignment. It is not yet full Organization Management because there are no branch, department, team, employee, staff profile, position, manager, employment status, or workspace-as-business-unit models.

#### Domain Entities

Observed Identity entities:

| Group | Entities |
|---|---|
| People and access | `Admin`, `User`, `Role`, `Permission`, `AdminRole`, `RolePermission`, `TenantPermission`, `UserGroup`, `AdminUserGroup`, `UserGroupRole`, `UserGroupRestriction` |
| Tenancy | `Tenant`, `TenantDomain`, `TenantSettings`, `TenantMenuOverride`, `MenuOverrideScope` |
| Sessions/auth | `RefreshToken`, `OtpCode`, `ExternalLogin`, `IdentityProvider`, `OAuthApplication`, `AdminPasskey`, `WebAuthnChallenge`, `QrLoginSession`, `SignupSession` |
| Navigation/customization | `MenuItem`, `RoleMenuItem`, `Workspace`, `DashboardPreset`, `AdminWorkspacePins`, `LoginTheme`, `TenantThemeFavorite`, `ThemeApplyLog`, `LoginThemePurchase` |
| Settings/audit | `SystemSettings`, `SettingsAuditLog` |

IdentityDbContext also persists Core entities:

- `AuditLog`
- `UserNotification`
- `NotificationPreference`
- `MessageTemplate`
- `SentEmailLog`
- `WebhookSubscription`
- `WebhookDeliveryLog`

#### Important Business Interpretations

| Entity | Business meaning | Readiness |
|---|---|---|
| `Tenant` | Organization/account/workspace hierarchy root with parent-child tenant tree, status, suspension, cached edition state, domains/settings. | VERIFIED_PARTIAL for Organization Management. |
| `Admin` | Platform/tenant operator identity with admin roles, account setup, 2FA/passkeys/profile/settings. | VERIFIED_READY for technical identity. |
| `User` | End-user/customer-login identity scoped to tenant. | VERIFIED_PARTIAL; useful for portals, not employee/customer domain model. |
| `UserGroup` | Permission/role grouping, not a business team/department. | VERIFIED_PARTIAL. |
| `Workspace` | UI/navigation workspace, not a business workspace. | MISPLACED_OR_MISNAMED if used as business workspace. |
| `TenantDomain` | Custom domain verification/ownership. | VERIFIED_PARTIAL. |
| `IdentityProvider`/`OAuthApplication` | Enterprise identity integration surfaces. | VERIFIED_PARTIAL. |

#### Controllers

Identity-related controllers are split across labels:

| Controller group | Route examples | Label | Reality |
|---|---|---|---|
| Identity management | `/api/v{version}/Admins`, `/Users`, `/Roles`, `/Permissions`, `/UserGroups`, `/identity-providers`, `/oauth-applications` | `Identity` | Kept by `MODULE_NAME=Identity`. |
| Tenancy | `/api/v{version}/Tenants` | `Identity` | Kept by `MODULE_NAME=Identity`. |
| Auth | `/auth/admin`, `/auth/user`, `/auth/signup`, `/auth/passkeys`, `/auth/qr-login`, `/auth/saml`, `/auth/oidc`, `/account-setup` | `Auth` | Removed by `MODULE_NAME=Identity`; no actual `Auth` module registration exists. |
| System | `/Dashboard`, `/Audit`, `/Menus`, `/Workspaces`, `/recycle-bin` | `System` | Backed by Identity/Core but not an actual module. |
| Communication | `/webhooks`, `/notifications`, `/message-templates`, `/emails` | `Communication` | Backed by Identity/Core but not an actual module. |
| Media | `/uploads`, `/Downloads` | `Media` | Core file services, no actual module. |
| Customization | `/customization`, `/Themes` | `Customization` | Identity customization data, no actual module. |

#### Commands/Queries

Command folders include:

- `Admin`
- `Auth`
- `DashboardPreset`
- `IdentityProvider`
- `Menu`
- `OAuthApplication`
- `Passkey`
- `QrLogin`
- `RecycleBin`
- `Role`
- `Signup`
- `Tenant`
- `TenantDomain`
- `User`
- `UserGroup`
- `Workspace`

Query folders include:

- `Admin`
- `Audit`
- `Auth`
- `Dashboard`
- `IdentityProvider`
- `Menu`
- `OAuthApplication`
- `Permission`
- `RecycleBin`
- `Role`
- `Tenant`
- `Theme`
- `User`
- `UserGroup`
- `Workspace`

This is broad and mature for platform identity.

#### Services

Identity Infrastructure registers:

- JWT/token services.
- Password hashing and validation.
- OTP and 2FA.
- WebAuthn/passkeys.
- Email/SMS auth services.
- External auth, OIDC, SAML.
- Tenant hierarchy services.
- Tenant settings.
- Quota/resource count providers.
- Tenant provisioning for Entitlements signup.
- Permission readers/managers.
- Webhook delivery engine.
- Email processing and notifications.
- Compliance DSR providers/anonymizers for Identity data.

#### DbContext / Migrations

`IdentityDbContext` has DbSets for all Identity and core communication/audit entities. It applies configuration classes and tenant filters. It includes outbox/inbox migrations and hashes refresh tokens on save.

Migrations exist for SQL Server, PostgreSQL, and Oracle.

#### Background Jobs

Registered jobs:

- `EmailProcessingJob`
- `WebhookRetryJob`
- `WebhookLogCleanupJob`
- `IdentitySoftDeleteCleanupJob`
- `AuthSessionCleanupJob`
- `SignupSessionCleanupJob`
- `PendingSignupReaperJob`

#### Permissions

Controllers use many `PermissionRequired` attributes:

- `admins.*`
- `users.*`
- `roles.*`
- `permissions.*`
- `tenants.*`
- `menus.*`
- `dashboard.view`
- `security.view`
- `audit.*`
- `webhooks.*`
- `emails.*`
- `notifications.*`
- `message-templates.*`
- `recycle_bin.*`

The dynamic permission policy provider and permission cache support these checks.

#### Current Classification

| Area | Classification | Reason |
|---|---|---|
| Technical identity | VERIFIED_READY | Broad code coverage, controllers, handlers, repositories, persistence, permissions, tests. |
| Organization management | VERIFIED_PARTIAL | Tenants/hierarchy/domains/settings exist, but branch/department/team/staff/business-unit model is missing. |
| Communication center | VERIFIED_PARTIAL | Email/templates/notifications/webhooks exist, but no unified multi-channel business communication module. |
| Auth microservice extraction | VERIFIED_PARTIAL / SHOULD_RETHINK | Controller labels break standalone Identity service for auth routes. |
| Business workspace/team | MISPLACED_OR_MISNAMED | `Workspace` and `UserGroup` are access/navigation concepts, not business operations constructs. |

#### Reuse Potential

High:

- Reuse `Tenant` hierarchy for Organization module root.
- Reuse `TenantDomain` for custom domains.
- Reuse roles/permissions and field restrictions.
- Reuse Admin/User auth mechanics.
- Reuse webhooks/templates/notifications in a future Communication module.

#### Refactor Needs

- Split Organization concepts from pure Identity.
- Decide whether `User` means end customer, portal user, or generic person. It should not silently become employee/contact/customer.
- Move Communication controllers and entities out of Identity/Core into a real Communication module over time.
- Align controller labels with actual module registration.
- Separate UI navigation workspaces from business workspaces.

#### Missing Pieces For B2B Foundation

- Branch.
- Department.
- Team.
- Employee/staff profile.
- Job title.
- Manager relationship.
- Employment status.
- Business unit.
- Organization contacts independent of login users.
- Tenant customer/account model.
- Tenant-level operating locations.

#### Risks

- Identity becomes a junk drawer for Organization, Communication, Customization, Media, and System.
- `Admin` and `User` separation may not map cleanly to B2B employees, customer contacts, and portal users.
- Microservice extraction will fail for auth/system/communication/media/customization unless labels and registrations are corrected.

#### Recommended Next Actions

1. Keep Identity focused on authentication, authorization, accounts, sessions, identity providers, and security.
2. Create an Organization module for tenants, company profile, branches, departments, teams, staff membership, and business hierarchy.
3. Create a Communication module or at least define a future boundary for notifications, email logs, message templates, and webhooks.
4. Fix controller module labels before any serious microservice work.

### 6.3 Entitlements

#### Purpose In Code

Entitlements owns platform monetization and feature gating, but it also contains several future business concepts:

- Platform features.
- Editions/categories/prices/versions/promotions.
- Tenant subscriptions/trials/quotas/overrides.
- Platform leads and lead activities.
- Platform invoices, line items, payment transactions, dunning.
- Stripe, PayPal, Paymob gateway integrations and webhook logs.
- Tenant-created plans/features/prices/versions/promotions.
- User subscriptions to tenant plans.
- Tenant payment gateway settings.
- Stripe Connect accounts.
- Platform commissions, commission invoices, ledger entries, charge attempts.
- Signup onboarding questions/content/rules/trust marks/customer logos.
- Revenue analytics snapshots and reports.

#### Business Meaning

Entitlements is simultaneously:

- SCRIPE platform subscription billing.
- Platform feature-gating and quotas.
- Platform sales lead tracking.
- Tenant plan/catalog management.
- Tenant user subscription billing.
- Commission/revenue share engine.
- Signup onboarding content engine.
- Revenue analytics engine.

This is powerful but over-concentrated. It is the biggest source of misplaced future business concepts.

#### Domain Entities

Observed Entitlements entities:

| Group | Entities |
|---|---|
| Platform features/plans | `Feature`, `FeatureValueType`, `Edition`, `EditionCategory`, `EditionFeature`, `EditionPrice`, `EditionVersion`, `EditionPromotion`, `PromotionRedemption`, `OverrideCostAdjustment`, `TenantFeatureOverride`, `QuotaCounter`, `TrialSnapshot`, `TrialNotification`, `OperationalAlert` |
| Platform subscriptions | `TenantSubscription`, `SubscriptionStatus`, `SubscriptionType`, `BillingCycle`, `ExpiryBehavior`, `OverflowPolicy` |
| Platform leads | `PlatformLead`, `LeadActivity`, `LeadCommunicationLog` |
| Platform billing | `Invoice`, `InvoiceLineItem`, `InvoiceStatus`, `PaymentTransaction`, `TransactionStatus`, `DunningNotification`, `PaymentGatewayType`, `StripeEventLog`, `PaymobEventLog`, `RecurringBillingAttempt`, `GatewayPriceMapping` |
| Tenant plans/user subscriptions | `TenantPlan`, `TenantPlanFeature`, `TenantPlanPrice`, `TenantPlanVersion`, `TenantPlanPromotion`, `TenantFeatureDefinition`, `UserSubscription`, `UserSubscriptionStatus`, `PlanStatus`, `PlanBillingCycle` |
| Tenant gateways/Connect | `TenantStripeAccount`, `TenantPaymentGateway`, `StripeConnectEnums`, `PlatformCommission`, `ConnectPlatformSettings` |
| Commissions | `CommissionLedgerEntry`, `CommissionInvoice`, `CommissionChargeAttempt`, `CommissionEnums` |
| Signup/onboarding/content | `OnboardingQuestion`, `OnboardingAnswerOption`, `OnboardingAnswerOptionCondition`, `RecommendationRule`, `SignupSessionAnswer`, `SignupWelcomeContent`, `SignupTrustMark`, `SignupCustomerLogo`, `SignupContentSettings`, `PendingSignupSession` |
| Analytics | `AnalyticsSnapshot`, `AnalyticsReportPreference` |

#### Controllers

Major Entitlements controllers:

| Controller | Route | Capability |
|---|---|---|
| `FeaturesController` | `/api/v{version}/Features` | Platform feature management. |
| `EditionsController` | `/api/v{version}/Editions` | Platform editions/plans. |
| `EditionCategoriesController` | `/api/v{version}/EditionCategories` | Plan grouping. |
| `PromotionsController` | `/api/v1/editions/{editionId}/promotions` | Edition promotions. |
| `SubscriptionsController` | `/api/v{version}` | Tenant subscription lifecycle. |
| `MyTenantSubscriptionController` | `/api/v{version}` | Tenant's own subscription status. |
| `TenantFeaturesController` | `/tenants/{tenantId}/features` | Feature overrides. |
| `BillingController` | `/billing` | Checkout/payment/billing actions. |
| `InvoicesController` | `/Invoices` | Platform invoices and transactions. |
| `PaymentGatewaySettingsController` | `/api/v1/payment-gateways` | Platform gateway settings. |
| `StripeWebhooksController` | `/api/stripe-webhooks` | Stripe webhook ingestion. |
| `PayPalWebhooksController` | `/api/paypal-webhooks` | PayPal webhook ingestion. |
| `PaymobWebhooksController` | `/api/paymob-webhooks` | Paymob webhook ingestion. |
| `StripeConnectController` | `/stripe-connect` | Platform/tenant Connect. |
| `TenantStripeConnectController` | `/tenant-stripe-connect` | Tenant Connect. |
| `TenantPaymentGatewaysController` | `/tenant-gateways` | Tenant gateway settings. |
| `TenantPlansController` | `/tenant-plans` | Tenant-created plans. |
| `TenantFeatureDefinitionsController` | `/tenant-feature-definitions` | Tenant-defined plan features. |
| `TenantPlanPromotionsController` | `/tenant-plan-promotions` | Tenant plan promotions. |
| `UserSubscriptionsController` | `/user-subscriptions` | User subscriptions to tenant plans. |
| `CommissionsController` | `/commissions` | Commission operations. |
| `CommissionLedgerController` | `/commission-ledger` | Commission ledger. |
| `CommissionInvoicesController` | `/commission-invoices` | Commission invoicing. |
| `LeadsController` | `/leads` | Platform sales leads. |
| `OnboardingController` | `/onboarding` | Plan recommendation/onboarding. |
| `OnboardingQuestionsController` | `/onboarding/questions` | Onboarding question management. |
| `OnboardingRulesController` | `/onboarding/rules` | Recommendation rules. |
| `SignupContentController` | `/signup/content` | Signup content management. |
| `PublicStorefrontController` | `/public` | Anonymous plan browsing. |
| `AnalyticsController` | `/analytics` | Revenue/subscription analytics. |

#### Commands/Queries

Command folders include:

- `Billing`
- `Commissions`
- `Connect`
- `EditionCategories`
- `Editions`
- `EditionVersions`
- `Features`
- `Leads`
- `Onboarding`
- `Overrides`
- `Pricing`
- `Promotions`
- `SignupContent`
- `Subscriptions`
- `TenantFeatureDefinitions`
- `TenantPlanPromotions`
- `TenantPlans`
- `UserSubscriptions`

Query folders include:

- `Analytics`
- `Billing`
- `Commissions`
- `Connect`
- `EditionCategories`
- `Editions`
- `EditionVersions`
- `Features`
- `Leads`
- `Onboarding`
- `Overrides`
- `Pricing`
- `Promotions`
- `Receipts`
- `SignupContent`
- `Subscriptions`
- `TenantFeatureDefinitions`
- `TenantPlans`
- `UserSubscriptions`

#### Services

Entitlements Infrastructure registers:

- `FeatureChecker`
- `QuotaCounterService`
- pricing services
- subscription dashboard/status/public edition providers
- tenant subscription manager
- Stripe payment gateway
- PayPal payment gateway
- Paymob payment gateway
- gateway resolver
- Stripe platform service
- Stripe Connect services
- catalog sync services
- commission services
- signup recovery/reconciliation services
- analytics services

#### DbContext / Migrations

`EntitlementsDbContext` has the broadest DbSet list in the backend. Migrations exist for SQL Server, PostgreSQL, and Oracle, including many recent billing/signup/lead/payment/commission migrations.

#### Background Jobs

Registered jobs include:

- subscription reconciliation
- trial notification
- dunning notification
- edition rollout
- promotion reconciliation
- signup reconciliation sweep
- pending signup session recovery
- user subscription reconciliation
- analytics snapshot
- tenant health score
- analytics report
- commission invoicing
- commission auto-charge
- commission charge reconciliation
- Paymob recurring billing
- soft-delete cleanup

#### Permissions

Controllers use permissions such as:

- `billing.manage`
- `revenue_analytics.view`
- `revenue_analytics.view_health`
- `revenue_analytics.manage_reports`
- `revenue_analytics.export`
- `leads.*`
- `invoices.*`
- `transactions.view`
- `user_subscriptions.*`
- `tenant_plans.*`
- `tenant_payment_gateways.*`
- `tenant_stripe_connect.*`
- `commissions.*`

#### Current Classification

| Area | Classification | Reason |
|---|---|---|
| Platform feature gating | VERIFIED_READY | Feature checker, features, editions, overrides, quotas, pipeline behavior. |
| Platform subscription billing | VERIFIED_PARTIAL | Strong model and gateway surfaces; production readiness depends on config/webhook/live payment testing. |
| Platform CRM leads | VERIFIED_PARTIAL / MISPLACED_OR_MISNAMED | Leads exist but belong in future CRM or PlatformSales, not Entitlements. |
| Tenant plan/catalog | VERIFIED_PARTIAL / MISPLACED_OR_MISNAMED | Useful seed for Catalog, but currently inside Entitlements. |
| User subscriptions | VERIFIED_PARTIAL / MISPLACED_OR_MISNAMED | Could support tenant customer subscriptions, but boundary with tenant finance/catalog is unclear. |
| Tenant business finance | MISSING | No generic tenant invoices/receipts/refunds/balances/taxes/customer billing separate from platform subscription and tenant plans. |
| Analytics | VERIFIED_PARTIAL | Revenue/subscription-focused, not generic business analytics. |

#### Reuse Potential

High but needs boundaries:

- `Feature`, `Edition`, `TenantSubscription`, `QuotaCounter`, `TenantFeatureOverride` should stay in Entitlements.
- `TenantPlan`, `TenantPlanFeature`, `TenantPlanPrice`, `TenantPlanPromotion`, `UserSubscription` can seed Catalog/Finance, but should be moved or separated.
- `PlatformLead`, `LeadActivity`, `LeadCommunicationLog` can seed CRM Lite but should be moved out of Entitlements.
- `Invoice`, `PaymentTransaction`, `DunningNotification` can inform Finance Lite, but current objects are platform billing objects.

#### Refactor Needs

- Split platform billing from tenant business billing.
- Split platform plans/editions from tenant catalog plans.
- Split platform leads into CRM or PlatformSales.
- Avoid overloading "plan" across platform editions and tenant plans.
- Define payment gateway ownership: platform gateway vs tenant gateway.
- Ensure user subscriptions have clean relation to Identity users/customers/contacts.

#### Missing Pieces

- Customer/account model for tenant billing.
- General invoice/receipt/refund/credit note.
- General tax/discount/balance.
- Product/service catalog beyond plans/features.
- Quote/proposal/order/contract.
- Reconciliation beyond platform subscription/payment flows.
- General accounts receivable lifecycle.

#### Risks

- Entitlements will become unmaintainable if all commercial operations stay there.
- Future tenant modules will accidentally depend on platform billing concepts.
- A tenant's own customer billing could be confused with SCRIPE billing the tenant.
- Lead, plan, invoice, payment, subscription, and commission names will collide with future horizontal modules.

#### Recommended Next Actions

1. Freeze Entitlements scope to platform subscription, feature gating, quotas, trials, platform invoices, platform payment gateway config, and platform subscription lifecycle.
2. Move platform leads to `CRM` or `PlatformSales`.
3. Move tenant plans and user subscriptions to future `Catalog`/`Finance` boundary.
4. Create a separate `Finance` module for tenant business billing.
5. Create explicit naming: `PlatformInvoice`, `PlatformPaymentTransaction`, `PlatformSubscription`, `TenantPlan`, `CustomerSubscription`, etc., where needed.

### 6.4 Compliance

#### Purpose In Code

Compliance owns:

- Regulation profiles.
- Consent purposes and consent records.
- Consent snapshots.
- Data subject requests.
- DSR status history.
- DSR module execution records.
- Retention policies.
- Retention executions.
- Data inventory items.
- Compliance reports.

#### Business Meaning

Compliance is a real partial privacy/compliance operations module. It supports GDPR-like flows, DSR processing, retention enforcement, consent tracking, and data inventory. It is not a full GRC platform or enterprise control evidence system.

#### Domain Entities

| Entity | Business meaning |
|---|---|
| `RegulationProfile` | Regulation configuration/profile. |
| `ConsentPurpose` | Purpose for collecting consent. |
| `ConsentRecord` | Consent event/record. Comment says append-only ledger, but entity is mutable/auditable. |
| `ConsentSnapshot` | Snapshot of consent state. |
| `DataSubjectRequest` | Privacy request/ticket with subject, type, status, deadline, assignment, export/delete/anonymization state. |
| `DsrStatusHistory` | Status history for DSR. |
| `DsrModuleExecution` | Per-module execution/retry/error state for DSR actions. |
| `RetentionPolicy` | Data retention policy. |
| `RetentionExecution` | Execution run of retention policy. |
| `DataInventoryItem` | Data inventory entry. |
| `ComplianceReport` | Generated/compliance report metadata. |

#### Controllers

| Controller | Route | Capability |
|---|---|---|
| `ComplianceDashboardController` | `/compliance/dashboard` | KPIs; export returns 501. |
| `ComplianceConsentController` | `/compliance/consent` | Consent management/analytics. |
| `ComplianceDsrController` | `/compliance/dsr` | DSR request lifecycle. |
| `ComplianceRetentionController` | `/compliance/retention` | Retention policy management. |
| `ComplianceDataInventoryController` | `/compliance/data-inventory` | Data inventory CRUD. |
| `ComplianceReportsController` | `/compliance/reports` | Compliance reports. |
| `ComplianceRegulationsController` | `/compliance/regulations` | Regulation profiles. |

#### Commands/Queries

Command folders:

- `Consent`
- `DataInventory`
- `Dsr`
- `Regulations`
- `Reports`
- `Retention`

Query folders:

- `Consent`
- `Dashboard`
- `DataInventory`
- `Dsr`
- `Regulations`
- `Reports`
- `Retention`

#### Services / Jobs

Registered jobs:

- `DsrExecutionJob`
- `DsrEscalationJob`
- `DsrExportCleanupJob`
- `RetentionEnforcementJob`
- `ConsentExpiryJob`
- `ComplianceSoftDeleteCleanupJob`

Identity also registers Compliance DSR providers/anonymizers for Identity data.

#### DbContext / Migrations

`ComplianceDbContext` has DbSets for all compliance entities and provider-specific migrations for SQL Server, PostgreSQL, and Oracle.

#### Current Classification

| Area | Classification | Reason |
|---|---|---|
| Consent management | VERIFIED_PARTIAL | Entities/controllers/jobs exist; append-only semantics are not fully proven. |
| DSR processing | VERIFIED_PARTIAL | Strongest compliance area; tests include `SubmitDsrCommandHandlerTests`. |
| Retention policies | VERIFIED_PARTIAL | Model and jobs exist; enterprise evidence depth unclear. |
| Data inventory | VERIFIED_PARTIAL | CRUD support exists. |
| Compliance dashboard/export | VERIFIED_PARTIAL | Dashboard exists; export endpoint returns 501. |
| Enterprise GRC/SOC2/ISO/NIST | MISSING | No verified control library, evidence collection, audit readiness workflows. |

#### Reuse Potential

- DSR request lifecycle can inform future generic request/case management, but should not become the generic case module.
- Retention and data inventory can remain in Compliance.
- Status history pattern can inform workflow/audit design.

#### Refactor Needs

- Ensure consent ledger immutability if audit/legal claims require it.
- Implement dashboard export or remove endpoint until ready.
- Replace placeholder validators with real validators where missing.
- Avoid using Compliance DSR as a generic ticket/case system.

#### Missing Pieces

- Control/evidence framework for SOC2/ISO/NIST.
- Policy attestation.
- Vendor risk.
- Control owner assignment.
- Evidence document vault.
- Audit review workflow.
- Formal exception/remediation workflow.

#### Risks

- Compliance may be mistaken as enterprise GRC because the module name is broad.
- DSR can look like a generic request system, but it is specialized and should remain privacy-focused.

#### Recommended Next Actions

1. Keep Compliance focused on privacy/compliance operations.
2. Implement real validators and dashboard export if compliance reporting is a near-term requirement.
3. Use Compliance patterns to design, not host, future workflow/case modules.

### 6.5 Plugins

#### Purpose In Code

Plugins owns:

- Plugin definitions.
- Plugin versions.
- Tenant plugin installations.
- Plugin permission grants.
- Plugin data store.
- Plugin API keys.
- Plugin webhook subscriptions.
- Plugin execution logs.
- Tier 1 in-process plugin host.
- Tier 2 HTTP gateway to remote plugin servers.
- Plugin token issuance.
- Rate limiting/metering via `PluginSandbox`.

#### Business Meaning

Plugins is an integration/plugin infrastructure module, not yet a safe enterprise plugin platform. It has useful records and lifecycle APIs, but true isolation/sandboxing is not proven.

#### Domain Entities

| Entity | Business meaning |
|---|---|
| `PluginDefinition` | Plugin catalog/metadata/manifest/base URL/tier/developer tenant. |
| `PluginVersion` | Plugin release/version. |
| `PluginInstallation` | Tenant installation of a plugin. |
| `PluginPermissionGrant` | Granted plugin permissions. |
| `PluginDataStore` | Key-value or scoped plugin storage. |
| `PluginApiKey` | API key for plugin authentication. |
| `PluginWebhookSubscription` | Plugin event subscription. |
| `PluginExecutionLog` | Gateway/execution log. |

#### Controllers

| Controller | Route | Capability |
|---|---|---|
| `PluginCatalogController` | `/api/v{version}/plugins` | Plugin definitions, install/uninstall/activate/deactivate/upgrade/logs. |
| `PluginGatewayController` | `/api/v{version}/plugin-gateway/{installationId}/{**path}` | Authenticated user-facing proxy to Tier 2 plugin BaseUrl. |
| `PluginAuthController` | `/plugin-api/v{version}/tokens` | Anonymous token exchange for plugin API keys. |
| `PluginDataStoreController` | `/plugin-api/v{version}/data` | Plugin data store API. |
| `PluginContextController` | `/plugin-api/v{version}/context` | Plugin runtime context. |
| `PluginWebhookController` | `/plugin-api/v{version}/events` | Plugin event/webhook interface. |

#### Commands/Queries

Command folders:

- `ActivatePlugin`
- `Auth`
- `DeactivatePlugin`
- `DeletePluginDefinition`
- `DeprecatePluginDefinition`
- `GrantPluginPermission`
- `InstallPlugin`
- `PluginDataStore`
- `PublishPluginDefinition`
- `RegisterPluginDefinition`
- `RevokePluginPermission`
- `UninstallPlugin`
- `UpdatePluginDefinition`
- `UpdatePluginSettings`
- `UpgradePlugin`
- `WebhookSubscription`

Queries:

- `PluginQueries.cs`
- `PluginQueryHandlers.cs`

#### Services

| Service | Reality |
|---|---|
| `Tier1PluginHost` | Tier 1 plugins run in process and install/activate immediately. |
| `Tier2PluginGateway` | Forwards HTTP calls to `PluginDefinition.BaseUrl` and logs execution. |
| `PluginSandbox` | Redis-backed per-tenant/per-plugin rate limiter. Not process/network isolation. |
| `PluginLifecycleManager` | Cleanup, compatibility validation, installation event logging. Compatibility validation currently returns success after loading records. |
| `PluginTokenService` | Issues plugin API tokens. |

#### DbContext / Migrations

`PluginsDbContext` has DbSets for plugin entities and migrations for SQL Server, PostgreSQL, and Oracle.

#### Background Jobs

- `PluginsSoftDeleteCleanupJob`
- `PluginHealthCheckJob`
- `PluginDataCleanupJob`

#### Permissions

Controllers use plugin permissions such as:

- `plugins_catalog.view`
- `plugins_catalog.install`
- `plugins_installed.view`
- `plugins_installed.manage`
- `plugins_execution_logs.view`
- `plugins_definition.*`

But in `Plugins.Infrastructure.DependencyInjection.cs`, plugin permission/menu/feature providers are commented out. That makes permission seeding/completeness unclear.

#### Current Classification

| Area | Classification | Reason |
|---|---|---|
| Plugin records/lifecycle | VERIFIED_PARTIAL | Entities, controllers, handlers, repositories, migrations exist. |
| Plugin sandbox | INFRASTRUCTURE_ONLY / SHOULD_RETHINK | Rate limiting only; no verified execution isolation. |
| Plugin gateway | VERIFIED_PARTIAL | HTTP forwarding and logs exist; destination safety and tenant data access boundaries need hardening. |
| Plugin permissions | VERIFIED_PARTIAL | Permission grants exist, controller permissions exist, provider registration commented out. |
| Immediate business priority | SHOULD_POSTPONE | Not needed before horizontal B2B foundation. |

#### Reuse Potential

- Integration logging.
- API key model.
- Webhook subscription model.
- Tenant installation pattern.
- Rate limit pattern.

#### Refactor Needs

- Rename sandbox claims unless real isolation is implemented.
- Add strict outbound destination allowlist/SSRF protections equivalent to webhook delivery.
- Re-enable/complete permission provider seeding if plugins stay active.
- Define plugin data access contracts.
- Add contract tests for tenant isolation.

#### Missing Pieces

- Real plugin execution sandbox.
- Verified plugin permission enforcement beyond records.
- Static/dynamic security scanning for plugin code.
- Marketplace purchase/install linkage.
- Safe secret management for plugin configs.
- Tenant data access policy.

#### Risks

- In-process plugins can compromise process safety if third-party code is allowed.
- Tier 2 forwarding to arbitrary BaseUrl may create SSRF/exfiltration risk unless destination controls are added.
- "Sandbox" naming overstates safety.

#### Recommended Next Actions

1. Postpone plugin expansion.
2. Keep internal/certified plugin support only if needed.
3. Harden gateway and destination validation before external plugin ecosystem.
4. Do not position plugins as production-safe third-party extensibility yet.

### 6.6 Marketplace

#### Purpose In Code

Marketplace owns:

- Developer profiles.
- App listings.
- App categories/mappings.
- Screenshots.
- App pricing.
- App submissions.
- Review tasks.
- App reviews/replies.
- App purchases.
- Developer payouts.
- App install counts.
- Manifest security scanning.

#### Business Meaning

Marketplace is a partial marketplace record and review system. It is not a production marketplace commerce system. The code supports listings, submissions, reviews, purchases as records, and payouts as simulated processing.

#### Domain Entities

| Entity | Business meaning |
|---|---|
| `DeveloperProfile` | Marketplace developer/vendor profile. |
| `AppListing` | Marketplace app listing. |
| `AppCategory` | Category taxonomy. |
| `AppCategoryMapping` | App-category assignment. |
| `AppScreenshot` | Listing media. |
| `AppPricing` | App pricing metadata. |
| `AppSubmission` | Submission/review workflow item. |
| `AppReviewTask` | Internal review task. |
| `AppReview` | User/developer-facing review. |
| `AppReviewReply` | Review reply. |
| `AppPurchase` | Purchase record. |
| `DeveloperPayout` | Payout record. |
| `AppInstallCount` | Install count aggregate. |

#### Controllers

| Controller | Route | Capability |
|---|---|---|
| `DeveloperProfileController` | `/marketplace/developers` | Developer profile CRUD/verification. |
| `AppCatalogController` | `/marketplace/catalog` | Listings/catalog. |
| `AppCategoryController` | `/marketplace/categories` | Categories. |
| `AppSubmissionController` | `/marketplace/submissions` | Submission lifecycle. |
| `AppReviewController` | `/marketplace/reviews` | Reviews. |
| `AppFinancialsController` | `/marketplace/financials` | Purchases and payouts. |

#### Commands/Queries

Marketplace commands are grouped in:

- `MarketplaceCommands.cs`
- `MarketplaceCommandHandlers.cs`
- `ProcessPayoutCommand.cs`
- `ProcessPayoutCommandHandler.cs`
- `MarketplaceValidatorsPlaceholder.cs`

Marketplace queries are grouped in:

- `MarketplaceQueries.cs`
- `MarketplaceQueryHandlers.cs`

The placeholder validator file is explicit evidence that validation coverage is incomplete.

#### Services

- `ManifestSecurityScanner` checks manifest JSON for regex patterns: SQL injection-like strings, XSS/script patterns, disallowed URL schemes, wildcard permissions, and too many permissions.

This is a basic static heuristic, not a full marketplace security review.

#### DbContext / Migrations

`MarketplaceDbContext` has DbSets for marketplace entities and migrations for SQL Server, PostgreSQL, and Oracle.

#### Background Jobs

- `MarketplaceSoftDeleteCleanupJob`
- `PayoutBatchJob`
- `InstallCountAggregationJob`
- `StaleSubmissionReminderJob`

#### Permissions

Controllers use permissions such as:

- `developerprofiles.*`
- `applistings.*`
- `appsubmissions.*`
- `appreviews.*`
- `apppurchases.*`
- `developerpayouts.*`

But in `Marketplace.Infrastructure.DependencyInjection.cs`, permission/menu/feature providers are commented out. Permission seeding/completeness is unclear.

#### Current Classification

| Area | Classification | Reason |
|---|---|---|
| Listing/catalog records | VERIFIED_PARTIAL | Entities/controllers/repositories exist. |
| Submission/review workflow | VERIFIED_PARTIAL | Submission and review tasks exist, but validation/security depth limited. |
| Purchases | VERIFIED_PARTIAL | Purchase records exist; no verified payment checkout/reconciliation. |
| Payouts | VERIFIED_PARTIAL / SHOULD_RETHINK | Handler explicitly simulates immediate success instead of real Stripe transfer. |
| Marketplace security scan | INFRASTRUCTURE_ONLY | Regex manifest scan only. |
| Immediate priority | SHOULD_POSTPONE | Not needed before horizontal B2B foundation. |

#### Reuse Potential

- Listing/review/submission patterns could be useful later.
- Payout and purchase structures can be reference material but should not be reused as tenant finance.
- App review task lifecycle can inform workflow design, but it is marketplace-specific.

#### Refactor Needs

- Separate marketplace commerce from platform subscription billing and tenant finance.
- Implement real payment and payout flows before production use.
- Add real validators.
- Re-enable or complete permission provider seeding.
- Decide relationship between Marketplace app purchases and Plugin installations.

#### Missing Pieces

- Real checkout/payment.
- Refunds.
- Taxes.
- Reconciliation.
- Disputes.
- Vendor KYC/verification depth.
- Real payout provider integration.
- Marketplace contracts/terms acceptance.
- Security scanning beyond manifest regex.

#### Risks

- Marketplace can absorb engineering time before the core B2B product exists.
- Simulated payout logic can be mistaken for production finance.
- Permission provider comments suggest incomplete operational wiring.

#### Recommended Next Actions

1. Postpone marketplace expansion.
2. Keep current code as experimental/internal.
3. Do not integrate it into core business foundation planning until plugin and tenant business capabilities mature.

## 7. Horizontal Business Capability Matrix

| Capability | Current status | Evidence in code | Existing module/location | Business readiness | Reusable pieces | Missing pieces | Recommended action | Priority |
|---|---|---|---|---|---|---|---|---|
| Organization Management | VERIFIED_PARTIAL | `Tenant`, `TenantDomain`, `TenantSettings`, `UserGroup`, `Admin`, `User`, `Roles`, `Permissions`, TenantsController | Identity | Medium for tenant hierarchy, low for business org operations | Tenant hierarchy, custom domains, permissions, settings | Branches, departments, teams, employees, business units, locations, org chart | Build separate Organization module; reuse Tenant carefully | P0/P1 |
| CRM Lite | VERIFIED_PARTIAL / MISPLACED_OR_MISNAMED | `PlatformLead`, `LeadActivity`, `LeadCommunicationLog`, LeadsController | Entitlements | Low; platform sales lead only | Lead status, activity, assignment, conversion ideas | Accounts, contacts, deals, pipelines, notes, follow-ups, customer relationships | Move/separate into CRM or PlatformSales; build tenant CRM Lite | P1 |
| Service / Requests / Cases | MISSING | Only DSR is request-like | Compliance DSR only | None for general business cases | DSR status history pattern | Tickets, cases, comments, SLA, priority, assignees, attachments, visibility | Build ServiceManagement module | P1 |
| Workflow & Approvals | VERIFIED_PARTIAL / INFRASTRUCTURE_ONLY | Status enums, DSR status history, AppSubmission/AppReviewTask, domain events | Compliance, Marketplace, Entitlements | Low; no generic engine | Status history patterns, domain events, audit | Workflow definitions, transitions, approval chains, escalation, tenant config | Build generic Workflow module after first case/doc flows | P1/P2 |
| Documents Vault | INFRASTRUCTURE_ONLY / MISSING | `FileService`, uploads/downloads, blob storage, PDF/document schemes | Core/Media label | Low; storage only | File validation, blob providers, download sessions | Document entity, attachments, versions, checklists, expiry, permissions | Build Documents module | P1 |
| Product / Service Catalog | VERIFIED_PARTIAL / MISPLACED_OR_MISNAMED | `Edition`, `Feature`, `TenantPlan`, `TenantPlanFeature`, prices/promotions | Entitlements | Medium for platform plans, low for tenant catalog | Pricing/version/promotion ideas | Products, services, packages, bundles, availability, tenant service catalog | Keep platform editions in Entitlements; move tenant catalog to Catalog | P1 |
| Finance Lite | VERIFIED_PARTIAL / MISPLACED_OR_MISNAMED | `Invoice`, `PaymentTransaction`, `CommissionInvoice`, `UserSubscription`, `TenantPaymentGateway` | Entitlements | Medium for platform billing, low for tenant finance | Invoices/payment transaction patterns, gateways | Tenant customer invoices, receipts, refunds, balances, taxes, discounts, AR | Build Finance module; rename/separate platform billing | P1/P2 |
| Tasks & Work Management | MISSING | `AppReviewTask` only marketplace-specific | Marketplace | None for general tasks | App review task concept | Generic tasks, due dates, assignees, reminders, related entity links | Build lightweight Tasks or embed in Workflow/ServiceManagement | P2 |
| Business Analytics | VERIFIED_PARTIAL | `AnalyticsSnapshot`, `AnalyticsReportPreference`, `AnalyticsController`, dashboard controllers | Entitlements, Identity/System, Compliance | Medium for platform revenue/security, low for tenant business KPIs | Snapshot/report preference patterns | Generic KPI engine, saved filters, exports, tenant metrics | Build Analytics after horizontal entities exist | P2 |
| Communication Center | VERIFIED_PARTIAL | `MessageTemplate`, `SentEmailLog`, `UserNotification`, `WebhookSubscription`, email/webhook controllers | Core/Identity with Communication label | Medium for platform notifications | Templates, email logs, webhooks, notifications | SMS/WhatsApp abstraction depth, campaigns, entity timelines, tenant messaging | Split into Communication module | P1 |
| People Directory / HR Lite | MISSING / VERIFIED_PARTIAL | `Admin`, `User`, `UserGroup` | Identity | Low for HR | Login identities, groups | Employee, staff profile, department, title, manager, status, documents | Build People/HR Lite after Organization | P2 |
| Integration Center | VERIFIED_PARTIAL | Webhooks, OAuth apps, identity providers, plugin API keys/logs, external logins | Core/Identity/Plugins | Medium for platform integrations | Webhooks, OAuth app records, plugin API keys/logs | Generic external IDs, import/export, integration logs/retries, connector registry | Build Integrations module or extract from Communication/Identity | P2 |
| Knowledge Base / Forms | VERIFIED_PARTIAL / MISSING | `MessageTemplate`, onboarding questions/rules/content | Core/Entitlements | Low | Template/onboarding question patterns | Articles, SOPs, forms, checklists, reusable templates | Postpone; build after CRM/cases/docs | P3 |
| Inventory / Assets | DOC_CLAIM_ONLY / MISSING | `FeatureFlags:Modules:Inventory` only; no backend module/entities found | Config only | None | None | Items, assets, warehouses, stock, movements | Do not claim; postpone until vertical requires it | P4 |
| Plugin Ecosystem | VERIFIED_PARTIAL / SHOULD_POSTPONE | Plugin entities/controllers/gateway/sandbox/jobs | Plugins | Low-to-medium for internal plugins, low for third-party ecosystem | Installations, API keys, logs, data store | Real sandbox, permission enforcement, security model, marketplace linkage | Postpone external ecosystem; harden later | P4 |
| Marketplace | VERIFIED_PARTIAL / SHOULD_POSTPONE | App listings/submissions/reviews/purchases/payouts, simulated payout handler | Marketplace | Low for production commerce | Listings, submissions, reviews | Real checkout, payouts, refunds, taxes, KYC, security reviews | Postpone until core product and plugin safety exist | P4 |

## 8. Hidden / Misplaced Business Concepts

### Platform Leads Inside Entitlements

Evidence:

- `PlatformLead`
- `LeadActivity`
- `LeadCommunicationLog`
- `LeadsController`
- `Entitlements.Application/Commands/Leads`
- lead migrations such as `AddPlatformLead`, `AddLeadActivity`, `AddLeadCommunicationLog`

Reality:

- This is a platform sales lead mini-CRM.
- It is not tenant CRM.
- It lives in Entitlements because leads are tied to editions/signup/contact sales.

Classification: `MISPLACED_OR_MISNAMED` and `VERIFIED_PARTIAL`.

Recommended boundary:

- Move to `CRM` if it becomes tenant reusable.
- Or move to `PlatformSales` if only SCRIPE uses it to sell SCRIPE subscriptions.

### Tenant Plans Inside Entitlements

Evidence:

- `TenantPlan`
- `TenantPlanFeature`
- `TenantPlanPrice`
- `TenantPlanVersion`
- `TenantPlanPromotion`
- `TenantFeatureDefinition`
- `UserSubscription`

Reality:

- These are tenant business catalog/subscription concepts.
- They are not platform entitlement concepts in the narrow sense.

Classification: `MISPLACED_OR_MISNAMED` and `VERIFIED_PARTIAL`.

Recommended boundary:

- Move catalog-like pieces to `Catalog`.
- Move customer subscription/billing pieces to `Finance`.
- Keep `Feature`, `Edition`, `TenantSubscription`, and quotas in Entitlements.

### Invoices And Payments Inside Entitlements

Evidence:

- `Invoice`
- `InvoiceLineItem`
- `PaymentTransaction`
- `DunningNotification`
- billing controllers and gateway services.

Reality:

- These currently represent platform subscription billing, not generic tenant customer billing.
- Reusing them as tenant business invoices would confuse boundaries.

Classification: `MISPLACED_OR_MISNAMED` if used for tenant finance.

Recommended boundary:

- Rename or clearly scope to `PlatformInvoice`/`PlatformPaymentTransaction`.
- Build separate `Finance` entities for tenant business billing.

### Communication Concepts Split Across Core/Identity

Evidence:

- Core domain entities: `MessageTemplate`, `SentEmailLog`, `UserNotification`, `NotificationPreference`, `WebhookSubscription`, `WebhookDeliveryLog`.
- Persisted in `IdentityDbContext`.
- Controllers tagged `Communication`.

Reality:

- Communication is a real partial capability, but not an actual module.

Classification: `DUPLICATED_OR_OVERLAPPING` / `MISPLACED_OR_MISNAMED`.

Recommended boundary:

- Extract Communication module when adding business messaging timelines, templates, channels, SMS/WhatsApp, and notification rules.

### Files Treated As Media/Storage, Not Documents

Evidence:

- `UploadsController`, `DownloadsController`, `FileService`, `BlobStorageConfiguration`.
- Schemes include `document`, `pdf`, `email-attachments`.

Reality:

- Storage exists. Document business model does not.

Classification: `INFRASTRUCTURE_ONLY`.

Recommended boundary:

- Build `Documents` module with attachments, document versions, permissions, expiry, required document checklists, entity links.

### Marketplace Purchases Confused With Business Finance

Evidence:

- `AppPurchase`, `DeveloperPayout`, `AppFinancialsController`, `ProcessPayoutCommandHandler`.

Reality:

- Marketplace purchases/payouts are not tenant finance.
- Payout processing is simulated.

Classification: `VERIFIED_PARTIAL` / `SHOULD_POSTPONE`.

Recommended boundary:

- Keep marketplace financial records isolated from platform subscription billing and tenant finance.

### Users/Admins/Employees Overlap Risk

Evidence:

- `Admin` and `User` are identity login models.
- No `Employee`, `StaffProfile`, `Department`, or `JobTitle`.

Reality:

- `Admin` is not automatically employee.
- `User` is not automatically customer/contact.

Classification: `DUPLICATED_OR_OVERLAPPING` risk.

Recommended boundary:

- Future People/Organization module should reference identity accounts but own business person/staff/contact profiles.

### Features/Editions Confused With Catalog/Services

Evidence:

- `Feature`/`Edition` for platform plans.
- `TenantPlan`/`TenantFeatureDefinition` for tenant plans.

Reality:

- These are two different worlds using similar vocabulary.

Classification: `DUPLICATED_OR_OVERLAPPING`.

Recommended boundary:

- Entitlements: what SCRIPE sells to tenants.
- Catalog: what tenants sell to their customers.
- Finance: how money moves for tenant business operations.

## 9. CRM Lite Gap Analysis

| CRM question | Backend reality |
|---|---|
| Does backend have Accounts? | No. `Tenant` is platform organization/tenant, not CRM account. |
| Contacts? | No first-class `Contact` entity. `PlatformLead` has contact fields, but no reusable contact model. |
| Leads? | Yes, but only `PlatformLead` inside Entitlements. This is SCRIPE/platform sales, not tenant CRM. |
| Deals/opportunities? | Missing. No `Deal`, `Opportunity`, or opportunity pipeline found. |
| Activities? | Partial. `LeadActivity` and `LeadCommunicationLog` exist for platform leads only. |
| Pipeline? | Missing. Lead statuses exist but no configurable pipeline/stages. |
| Follow-ups? | Missing as generic model. Lead activity may include notes/activity, but no due follow-up task model verified. |
| Assignments? | Partial. `PlatformLead` has assignment concepts. No generic CRM ownership/team queue. |
| Conversion flow? | Partial. LeadsController has conversion actions tied to tenant creation/subscription flow. Not generic lead-to-account/contact/deal conversion. |
| Notes? | Partial. Lead notes exist; no generic notes/timeline. |
| Email/activity history? | Partial. `LeadCommunicationLog` and SentEmailLog exist, but no general entity activity timeline. |
| Customer portal relation? | Missing. `User` is a login identity, not a CRM contact/customer relation model. |

### CRM Classification

Current status: `VERIFIED_PARTIAL` for platform lead management, `MISSING` for tenant CRM Lite.

### Minimum Future CRM Module Shape

Do not implement yet, but the minimum shape should be:

| Entity | Purpose |
|---|---|
| `Account` | Tenant-owned company/customer organization. |
| `Contact` | Person related to account; may link to Identity `User` if portal login exists. |
| `Lead` | Pre-customer inquiry/prospect. |
| `Opportunity` or `Deal` | Revenue opportunity with amount, stage, probability, expected close date. |
| `Pipeline` | Tenant-configurable pipeline. |
| `PipelineStage` | Ordered stages with win/loss semantics. |
| `Activity` | Call/email/meeting/note/follow-up. |
| `Assignment` | Owner/team assignment. |
| `Note` | Timeline note linked to CRM entities. |
| `ConversionRecord` | Lead conversion audit to account/contact/deal. |

Required integrations:

- Organization for tenant/branch/team ownership.
- Communication for email/activity history.
- Tasks for follow-ups.
- Documents for attachments.
- Workflow for approvals if required.

## 10. Request / Case Management Gap Analysis

| Case-management question | Backend reality |
|---|---|
| Requests/tickets/cases? | Missing for general business. `DataSubjectRequest` exists only for privacy compliance. |
| Comments? | Missing as generic case comments. |
| Attachments? | Missing as entity attachments; file storage exists only as infrastructure. |
| SLA? | Missing. DSR has deadlines, but no generic SLA policy/clock/escalation model. |
| Priority? | Missing as generic case priority. |
| Status lifecycle? | Missing as reusable lifecycle. DSR and marketplace submissions have specialized statuses. |
| Assignees? | Partial in DSR and leads, not generic. |
| Internal vs external visibility? | Missing. |
| Customer portal updates? | Missing. |

### Classification

Current status: `MISSING`, with `DataSubjectRequest` as specialized `VERIFIED_PARTIAL` privacy request.

### Minimum Future ServiceManagement Module Shape

| Entity | Purpose |
|---|---|
| `Case` or `ServiceRequest` | Root request/ticket/complaint. |
| `CaseType` | Tenant-configurable type/category. |
| `CaseStatus` or workflow binding | Lifecycle. |
| `CasePriority` | Priority/severity. |
| `SlaPolicy` | Response/resolution deadlines. |
| `SlaClock` | Tracks deadlines, pauses, breaches. |
| `CaseComment` | Internal/external comments. |
| `CaseAttachment` | Link to Documents. |
| `CaseAssignee` | User/team assignment. |
| `CaseEvent` | Timeline/audit. |
| `CaseVisibility` | Internal/customer-visible controls. |

## 11. Workflow & Approvals Gap Analysis

| Workflow question | Backend reality |
|---|---|
| Reusable workflow engine? | No. |
| Statuses hardcoded per entity? | Yes. Entitlements, Compliance, Marketplace use domain-specific statuses. |
| Approvals generic or custom? | Custom/specialized. Marketplace submissions/review tasks exist; no generic approval model. |
| Transitions audited? | Partial. DSR has `DsrStatusHistory`; general audit logs exist. No reusable transition ledger. |
| Tenant-configured workflows? | Missing. |
| Enterprise-grade approvals? | Missing. |

### Classification

Current status: `VERIFIED_PARTIAL` for specialized workflows, `MISSING` for generic workflow/approvals.

### Minimum Future Workflow Module Shape

| Entity | Purpose |
|---|---|
| `WorkflowDefinition` | Tenant/system workflow definition. |
| `WorkflowState` | Allowed states. |
| `WorkflowTransition` | Allowed transitions, conditions, roles. |
| `WorkflowInstance` | Workflow bound to an entity. |
| `WorkflowStep` | Approval/review/task step. |
| `ApprovalRequest` | Approval instance assigned to users/groups. |
| `ApprovalDecision` | Approve/reject/delegate/escalate record. |
| `TransitionAudit` | Immutable transition history. |
| `EscalationRule` | SLA/escalation configuration. |

Start small. The first implementation should support case and document approval flows, not a general BPM suite.

## 12. Documents Vault Gap Analysis

| Documents question | Backend reality |
|---|---|
| Are files generic? | Storage is generic by scheme, but no business document entity exists. |
| Can any entity have attachments? | Not verified. No generic attachment/link table found. |
| Document versioning? | Missing. |
| Required document checklists? | Missing. |
| Expiry dates? | Missing for generic documents. |
| Access permissions? | Missing at document domain level. Download sessions exist, but no document ACL. |
| Customer-visible documents? | Missing. |
| Templates? | Only message templates and onboarding content; no document templates. |
| Audit? | File actions may be logged generally, but no document audit model found. |

### Classification

Current status: `INFRASTRUCTURE_ONLY` for file storage, `MISSING` for document vault.

### Existing File Infrastructure Worth Reusing

- `FileService` with schemes: image, tenant-logo, profile-image, admin-image, video, pdf, document, email-images, email-attachments.
- Magic-byte validation for known types.
- SVG sanitization.
- Path traversal protection in loading.
- Blob providers: local, Azure, S3/Cloudflare/R2, MinIO.
- Chunked upload service.
- Download sessions.
- Range downloads and ETags.

### Minimum Future Documents Module Shape

| Entity | Purpose |
|---|---|
| `Document` | Business document metadata. |
| `DocumentVersion` | File versions and storage pointers. |
| `DocumentAttachment` | Polymorphic link to any entity. |
| `DocumentFolder` | Organization. |
| `DocumentTemplate` | Template metadata. |
| `RequiredDocumentChecklist` | Required docs by case/type/process. |
| `RequiredDocumentItem` | Checklist item. |
| `DocumentPermission` | ACL/visibility. |
| `DocumentExpiry` | Expiry/reminder tracking. |
| `DocumentAuditEvent` | View/upload/download/delete/version audit. |

## 13. Finance Lite vs Entitlements Boundary

This is the most important business boundary in the backend.

### Two Different Billing Worlds

| Billing world | Who sells? | Who buys? | Current code status |
|---|---|---|---|
| SCRIPE platform billing | SCRIPE/platform owner | Tenants | Exists in Entitlements. |
| Tenant business billing | Tenant | Tenant's own customers/users | Mostly missing; partial and misplaced pieces exist in Entitlements. |

### SCRIPE Platform Billing

This is what Entitlements should own.

Evidence:

- `Edition`
- `Feature`
- `EditionFeature`
- `EditionPrice`
- `EditionPromotion`
- `TenantSubscription`
- `TenantFeatureOverride`
- `QuotaCounter`
- `TrialSnapshot`
- `Invoice`
- `InvoiceLineItem`
- `PaymentTransaction`
- `DunningNotification`
- `StripeEventLog`
- `PaymobEventLog`
- gateway services/controllers

Business meaning:

- SCRIPE defines editions/plans.
- Tenants subscribe to editions.
- SCRIPE invoices tenants.
- SCRIPE collects payment through Stripe/PayPal/Paymob.
- Feature gating/quota enforcement depends on subscription state.

Classification: `VERIFIED_PARTIAL`, close to `VERIFIED_READY` for some feature-gating/subscription-management surfaces, but live billing readiness depends on gateway configuration and full payment/webhook operational verification.

### Tenant Business Billing

This is how each tenant bills its own customers. This is not cleanly built yet.

Current partial pieces:

- `TenantPlan`
- `TenantPlanFeature`
- `TenantPlanPrice`
- `TenantPlanVersion`
- `TenantPlanPromotion`
- `TenantFeatureDefinition`
- `UserSubscription`
- `TenantPaymentGateway`
- `TenantStripeAccount`
- `PlatformCommission`
- `CommissionLedgerEntry`
- `CommissionInvoice`

These are useful, but they are not a complete Finance Lite system.

Missing:

- Customer account billing profiles.
- Customer invoice.
- Receipt.
- Refund.
- Credit note.
- Balance/ledger.
- Tax model.
- Discounts independent from plan promotions.
- Payment allocation.
- Billing address.
- Dunning for tenant customers.
- Reconciliation.
- Manual/offline payments.
- Quotes/orders/contracts.

Classification: `VERIFIED_PARTIAL` for tenant subscription monetization, `MISSING` for generic Finance Lite.

### Recommended Clean Module Boundaries

| Module | Should own | Should not own |
|---|---|---|
| Entitlements | Platform editions, platform features, platform tenant subscriptions, quotas, platform invoices/payments, platform trials, feature checks. | Tenant's own customer invoices, products/services, CRM leads, generic finance, generic catalog. |
| Catalog | Tenant products, services, packages, bundles, price books, service availability, tenant plans if generalized. | Platform editions/features. |
| Finance | Tenant customer invoices, receipts, refunds, balances, taxes, customer billing lifecycle, tenant payment gateways. | Platform subscription billing. |
| CRM | Accounts, contacts, leads, deals, customer relationships. | Platform plan/edition logic. |
| Marketplace | App purchases/payouts only when plugin marketplace is mature. | Tenant finance or platform subscription billing. |

### Naming Recommendation

Avoid ambiguous terms:

- Rename or alias Entitlements invoice concepts as `PlatformInvoice` and `PlatformPaymentTransaction` if a Finance module is introduced.
- Reserve `Edition` for SCRIPE subscription tiers.
- Reserve `Plan` carefully: `PlatformEdition` vs `TenantPlan` vs `ServicePackage`.
- Do not use `UserSubscription` as generic customer billing without a clear customer/account relation.

## 14. Technical Debt / Architecture Risks

### Coupling Risks

- Identity and Entitlements are coupled through in-process signup events and cross-module interfaces.
- Core no-op services rely on module overrides; wrong module combinations can silently degrade behavior.
- Communication entities live in Core but persist through Identity.
- Controller labels do not match actual module boundaries.

### Naming Risks

- `Workspace` can be confused with business workspace but is primarily UI/navigation.
- `UserGroup` can be confused with team/department but is permission grouping.
- `Invoice` can be confused between platform invoice and tenant invoice.
- `Plan` can mean platform edition, tenant plan, or future service package.
- `User` can mean login account, customer portal user, contact, or employee if not constrained.

### Module Boundary Violations

- Entitlements contains leads, tenant plan catalog, tenant user subscriptions, commissions, and analytics.
- Identity contains communication/system/customization/media surfaces through controller labels and shared persistence.
- Plugins and Marketplace have permission attributes but permission providers are commented out in their DI files.

### Overbuilt Areas

- Marketplace appears ahead of core business need.
- Plugin ecosystem appears ahead of product foundation and security maturity.
- Multiple payment gateway/commission flows exist before a clear tenant business finance model.

### Underbuilt Areas

- CRM.
- Cases/requests.
- Workflow approvals.
- Documents.
- Organization.
- Tenant business finance.
- HR/people.
- Task/work management.
- Generic analytics.

### Broken Or Weak Abstractions

- `RabbitMqEventBus` option exists but falls back to in-process publishing.
- `PluginSandbox` name suggests isolation but only rate-limits.
- Compliance consent ledger comment suggests append-only, but entity mutability needs enforcement verification.
- Microservice mode and controller labels are misaligned.

### Configuration Risks

- Tracked `appsettings.json` contains non-empty cloud storage credential fields.
- Feature flags advertise modules that do not exist in backend code.
- `Architecture:Mode` and `MODULE_NAME` are separate knobs and can be misconfigured.
- `MODULE_NAME=Gateway` without gateway architecture/service discovery can produce no business endpoints.

### Multi-Database Risks

- Provider-specific migrations exist, but cross-module flows remain in-process.
- Soft-delete global query filters were removed due Oracle issues; repository filtering discipline is required.
- Outbox table migration ownership is special and could create per-module deployment complexity.

### Migration Risks

- Moving Entitlements concepts later will require careful data migrations:
  - `PlatformLead` to CRM/PlatformSales.
  - `TenantPlan` and `UserSubscription` to Catalog/Finance.
  - invoice/payment names to platform-scoped names.
- Communication extraction from Identity will require moving Core entities persisted in IdentityDbContext.

### Security Risks

- Non-empty credentials in tracked appsettings.
- Plugin Tier 2 gateway lacks the same visible SSRF/connect-time protection pattern that webhook delivery has.
- Tier 1 plugins run in process.
- Marketplace manifest scan is regex-based only.
- Marketplace payouts are simulated.
- File storage has good validations, but no document-level permission model.

### Testing Gaps

- Tests exist but do not appear to cover every controller/module runtime mode.
- Need startup tests for `MODULE_NAME=Identity`, `Entitlements`, `Compliance`, `Plugins`, `Marketplace`, and `Gateway`.
- Need tests proving auth endpoints are present in intended module modes.
- Need tests for plugin gateway destination validation and permission enforcement.
- Need integration tests for marketplace commerce if marketplace remains active.

### Business Modeling Risks

- Platform billing and tenant billing are blurred.
- Platform leads and tenant CRM are blurred.
- Login users and business people are blurred.
- Feature flags and module names can create false confidence in missing business capabilities.

## 15. What To Keep, Refactor, Move, Build, Postpone, Remove

### Keep

- Modular monolith structure.
- Identity technical auth/access foundation.
- Tenant hierarchy as a seed for Organization.
- Entitlements feature gating, editions, tenant subscriptions, quotas.
- Platform invoice/payment transaction patterns for SCRIPE billing.
- Compliance DSR/retention/consent foundation.
- Webhook infrastructure.
- Notifications/email templates and sent email logs.
- File/blob storage infrastructure.
- Background job abstraction.
- Multi-provider migrations.
- Outbox foundation.
- Permission system and field-level restrictions.

### Refactor

- Controller module labels and module registration alignment.
- `Auth`, `System`, `Communication`, `Media`, `Customization` pseudo-module handling.
- Entitlements boundaries.
- `Workspace` naming/meaning.
- `UserGroup` vs team/department boundaries.
- Marketplace and Plugins permission provider registrations.
- RabbitMQ event bus placeholder if microservices are planned.
- Consent append-only semantics if legally required.

### Move

- Move `PlatformLead`, `LeadActivity`, `LeadCommunicationLog` out of Entitlements into `CRM` or `PlatformSales`.
- Move tenant plan/catalog concepts out of Entitlements into `Catalog`.
- Move tenant customer subscription/billing concepts into `Finance`.
- Move notifications/templates/webhooks/email logs into a future `Communication` module.
- Move file business semantics into `Documents` while keeping storage in Core.
- Move organization/team/department/staff concepts out of Identity into `Organization`/`People`.

### Build Next

1. Organization module.
2. CRM Lite module.
3. Service Management module.
4. Documents module.
5. Communication module extraction.
6. Catalog module for tenant products/services/plans.
7. Finance Lite module for tenant business billing.
8. Workflow/Approvals module, starting with narrow case/document approvals.

### Postpone

- External plugin ecosystem.
- Marketplace commerce.
- Inventory/assets unless a selected vertical needs it.
- Full HRMS.
- Full ERP.
- Advanced generic analytics until core business entities exist.
- Complex BPM/workflow designer.

### Remove / Rethink

- Do not claim `CRM`, `HRMS`, or `Inventory` modules based only on feature flags.
- Rethink plugin "sandbox" naming.
- Rethink simulated marketplace payout path before any production exposure.
- Rethink `MODULE_NAME` controller filtering labels before microservice claims.
- Rethink using Entitlements as a home for all commercial concepts.

## 16. Recommended Backend Roadmap

### Phase 0 - Stabilize Reality

Goal:

- Make the current backend truthful and operable as a modular monolith.

Modules/capabilities:

- Identity.
- Entitlements.
- Compliance.
- Core communication/file/webhook surfaces.

Backend changes:

- Fix or document controller/module label mismatch.
- Add runtime startup tests for each `MODULE_NAME`.
- Decide whether pseudo-modules are real modules or labels.
- Remove/disable claims for missing CRM/HRMS/Inventory modules.
- Rotate/remove tracked cloud storage credentials.
- Mark marketplace/plugin limitations clearly.
- Add missing validators where placeholder validator files exist.

Risks:

- Startup mode changes can break deployment scripts.
- Permissions may need reseeding after module label corrections.

Dependencies:

- Product decision on whether microservice extraction is near-term or future-only.

### Phase 1 - Horizontal Business Foundation

Goal:

- Build the reusable B2B base that vertical modules can consume.

Modules/capabilities:

- Organization.
- CRM Lite.
- ServiceManagement.
- Documents.
- Communication.
- Catalog.
- Finance Lite foundation.

Backend changes:

- Introduce Organization model: company, branch, department, team, staff membership.
- Introduce CRM account/contact/lead/activity basics.
- Introduce request/case model with comments, assignees, priority, status.
- Introduce Documents with attachments and versioning.
- Extract communication boundaries.
- Split tenant catalog from Entitlements.
- Define platform billing vs tenant billing.

Risks:

- Entity naming collisions with Entitlements.
- Data migration from Entitlements lead/plan/user subscription concepts.

Dependencies:

- Clear product baseline for first target vertical.

### Phase 2 - First Vertical MVP Support

Goal:

- Support one vertical MVP using horizontal modules instead of duplicating foundations.

Modules/capabilities:

- Vertical module, for example RealEstate or ServiceBusiness.
- CRM/Service/Documents/Workflow extensions.

Backend changes:

- Add vertical-specific entities only where horizontal modules are insufficient.
- Link vertical entities to accounts, contacts, cases, documents, invoices, tasks.
- Add vertical-specific workflows and required document checklists.

Risks:

- Premature vertical-specific shortcuts can pollute horizontal modules.

Dependencies:

- Phase 1 horizontal base at least partially working.

### Phase 3 - Enterprise Hardening

Goal:

- Make core capabilities robust for enterprise customers.

Modules/capabilities:

- Compliance hardening.
- Workflow approvals.
- Integrations.
- Analytics.
- Observability and operations.

Backend changes:

- Real distributed event bus if microservice mode remains a goal.
- Stronger outbox/inbox across modules.
- Full audit/event timelines.
- Import/export framework.
- Integration logs and retries.
- Saved filters and dashboard metrics.
- Document-level ACLs and audit.
- Workflow transition audit.

Risks:

- Overbuilding enterprise features before first vertical usage.

Dependencies:

- Real usage data from Phase 2.

### Phase 4 - Marketplace/Plugins Later

Goal:

- Revisit plugins/marketplace after core product proves value.

Modules/capabilities:

- Plugins.
- Marketplace.
- Developer ecosystem.

Backend changes:

- Real plugin sandbox/isolation.
- Secure plugin data access contracts.
- Plugin security scanning.
- Marketplace checkout/refunds/payouts/taxes.
- Developer KYC/agreements.
- App purchase to plugin installation lifecycle.

Risks:

- High security and compliance burden.
- High operational complexity.

Dependencies:

- Mature core product, stable APIs, tenant demand for extensions.

## 17. Suggested Future Module Architecture

The future backend should separate platform control-plane capabilities from tenant business capabilities.

### Recommended Modules

| Module | Purpose | Relationship to current code |
|---|---|---|
| Identity | Auth, accounts, sessions, roles, permissions, identity providers, OAuth/OIDC/SAML/passkeys. | Keep/refactor current Identity. |
| Organization | Tenants, companies, branches, departments, teams, staff memberships, business units, locations. | Extract from Identity tenant hierarchy and add missing business org concepts. |
| CRM | Accounts, contacts, leads, deals, activities, notes, pipelines. | Move/refactor `PlatformLead` if tenant CRM; otherwise create clean module. |
| ServiceManagement | Requests, tickets, cases, complaints, SLA, comments, assignees, visibility. | New. Use patterns from DSR/status history but do not reuse DSR. |
| Workflow | Definitions, transitions, approvals, delegation, escalation, transition audit. | New. Reuse audit/domain-event patterns. |
| Documents | Documents, versions, attachments, templates, checklists, expiry, permissions. | New. Use Core file/blob infrastructure. |
| Catalog | Products, services, packages, tenant plans, price books, availability, bundles. | Move tenant plan concepts from Entitlements. |
| Finance | Tenant customer invoices, receipts, refunds, balances, taxes, payments, customer billing state. | New. Reuse gateway patterns but not platform invoice entities directly. |
| Communication | Notifications, email templates/logs, SMS/WhatsApp abstraction, webhooks, event messages, timeline communications. | Extract from Core/Identity. |
| Analytics | Dashboards, KPIs, saved filters, exports, tenant/business metrics. | New after business entities exist; reuse Entitlements analytics snapshot pattern. |
| Integrations | API keys, external IDs, import/export, webhooks, connector logs, retries. | Extract and consolidate webhooks/OAuth apps/plugin API key patterns as appropriate. |
| Compliance | Consent, DSR, retention, data inventory, reports, future control evidence. | Keep/refactor current Compliance. |
| Entitlements | Platform editions, features, quotas, SCRIPE tenant subscriptions, platform billing. | Keep but narrow. |
| Plugins | Internal/certified plugin lifecycle and later third-party plugin platform. | Postpone/harden. |
| Marketplace | App listings, purchases, developer payouts, reviews. | Postpone/harden after Plugins. |

### Split / Merge / Rename Recommendations

| Current concept | Future action |
|---|---|
| `Tenant` | Keep core identity relation but let Organization own business org details. |
| `Workspace` | Keep as UI/navigation workspace or rename if business workspace is introduced. |
| `UserGroup` | Keep as access group; do not use as business team. |
| `PlatformLead` | Move to CRM or PlatformSales. |
| `TenantPlan` | Move to Catalog or rename as tenant catalog plan. |
| `UserSubscription` | Move to Finance/Catalog subscription boundary. |
| `Invoice` in Entitlements | Rename/scope as platform invoice when Finance module exists. |
| Communication controllers/entities | Extract to Communication. |
| Media controllers | Keep storage in Core; business docs move to Documents. |
| `Auth` controller label | Either map to Identity or create a real Auth module registration. |

## 18. Evidence Appendix

### Important Paths

| Area | Path |
|---|---|
| Host entry | `SCRIPE-Backend/src/Host/API/Program.cs` |
| Module registration | `SCRIPE-Backend/src/Host/API/Extensions/ModuleRegistration.cs` |
| Controller filtering | `SCRIPE-Backend/src/Host/API/Extensions/ModuleControllerFeatureProvider.cs` |
| Gateway config | `SCRIPE-Backend/src/Host/API/Extensions/GatewayConfiguration.cs` |
| Middleware pipeline | `SCRIPE-Backend/src/Host/API/Extensions/MiddlewarePipeline.cs` |
| Core app pipeline | `SCRIPE-Backend/src/Core/Core.Application/DependencyInjection.cs` |
| Core infra DI | `SCRIPE-Backend/src/Core/Core.Infrastructure/DependencyInjection.cs` |
| Base DbContext | `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs` |
| Database module/provider support | `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/DatabaseExtensions.cs` |
| Post-build startup checks | `SCRIPE-Backend/src/Host/API/Extensions/PostBuildInitialization.cs` |
| Background job config | `SCRIPE-Backend/src/Host/API/Extensions/BackgroundJobsConfiguration.cs` |
| App settings | `SCRIPE-Backend/src/Host/API/appsettings.json`, `appsettings.example.json`, `.env.example` |

### Actual Backend Modules

Observed under `SCRIPE-Backend/src/Modules`:

- `Identity`
- `Entitlements`
- `Compliance`
- `Plugins`
- `Marketplace`

No backend modules found for:

- `CRM`
- `ServiceManagement`
- `Documents`
- `Workflow`
- `Finance`
- `Catalog`
- `Communication`
- `Organization`
- `People`
- `HRMS`
- `Inventory`
- `Assets`
- `KnowledgeBase`

### Controller Module Labels

Important `[BelongsToModule]` labels found:

| Label | Actual module? | Example controllers |
|---|---:|---|
| `Identity` | Yes | `AdminsController`, `UsersController`, `RolesController`, `PermissionsController`, `TenantsController` |
| `Entitlements` | Yes | `EditionsController`, `FeaturesController`, `BillingController`, `LeadsController`, `TenantPlansController` |
| `Compliance` | Yes | `ComplianceDsrController`, `ComplianceConsentController`, `ComplianceRetentionController` |
| `Plugins` | Yes | `PluginCatalogController`, `PluginGatewayController` |
| `Marketplace` | Yes | `AppCatalogController`, `AppSubmissionController`, `AppFinancialsController` |
| `Auth` | No | `AdminAuthController`, `UserAuthController`, `SelfServiceSignupController`, `PasskeyController` |
| `System` | No | `DashboardController`, `AuditController`, `MenusController`, `WorkspacesController` |
| `Communication` | No | `WebhooksController`, `NotificationsController`, `MessageTemplatesController`, `EmailsController` |
| `Media` | No | `UploadsController`, `DownloadsController` |
| `Customization` | No | `CustomizationController`, `ThemesController` |

### Important DbContexts

| DbContext | Module | Key DbSets |
|---|---|---|
| `IdentityDbContext` | Identity | Admins, Users, Roles, Permissions, Tenants, TenantDomains, Workspaces, UserGroups, AuditLogs, Notifications, MessageTemplates, Webhooks, IdentityProviders, OAuthApplications, Passkeys, QrLoginSessions, SignupSessions. |
| `EntitlementsDbContext` | Entitlements | Features, Editions, TenantSubscriptions, FeatureOverrides, QuotaCounters, PlatformLeads, Invoices, PaymentTransactions, TenantPlans, UserSubscriptions, TenantPaymentGateways, Stripe/Paymob logs, Commissions, Analytics, Onboarding. |
| `ComplianceDbContext` | Compliance | RegulationProfiles, ConsentPurposes, ConsentRecords, ConsentSnapshots, DataSubjectRequests, DsrStatusHistories, DsrModuleExecutions, RetentionPolicies, RetentionExecutions, DataInventoryItems, ComplianceReports. |
| `PluginsDbContext` | Plugins | PluginDefinitions, PluginVersions, PluginInstallations, PluginPermissionGrants, PluginDataStores, PluginApiKeys, PluginWebhookSubscriptions, PluginExecutionLogs. |
| `MarketplaceDbContext` | Marketplace | DeveloperProfiles, AppListings, AppCategories, AppSubmissions, AppReviewTasks, AppReviews, AppPurchases, DeveloperPayouts, AppInstallCounts. |

### Migration Evidence

Provider-specific migration folders exist for actual modules:

- `Identity.Infrastructure/Migrations/SqlServer`
- `Identity.Infrastructure/Migrations/PostgreSql`
- `Identity.Infrastructure/Migrations/Oracle`
- `Entitlements.Infrastructure/Migrations/SqlServer`
- `Entitlements.Infrastructure/Migrations/PostgreSql`
- `Entitlements.Infrastructure/Migrations/Oracle`
- `Compliance.Infrastructure/Migrations/SqlServer`
- `Compliance.Infrastructure/Migrations/PostgreSql`
- `Compliance.Infrastructure/Migrations/Oracle`
- `Plugins.Infrastructure/Migrations/SqlServer`
- `Plugins.Infrastructure/Migrations/PostgreSql`
- `Plugins.Infrastructure/Migrations/Oracle`
- `Marketplace.Infrastructure/Migrations/SqlServer`
- `Marketplace.Infrastructure/Migrations/PostgreSql`
- `Marketplace.Infrastructure/Migrations/Oracle`

### Important Controllers

Identity/Auth/System/Communication/Media:

- `AdminsController`
- `UsersController`
- `RolesController`
- `PermissionsController`
- `UserGroupsController`
- `TenantsController`
- `AdminAuthController`
- `UserAuthController`
- `SelfServiceSignupController`
- `PasskeyController`
- `QrLoginController`
- `SamlClientController`
- `SamlServerController`
- `OidcClientController`
- `OidcServerController`
- `OAuthApplicationsController`
- `IdentityProvidersController`
- `WebhooksController`
- `NotificationsController`
- `MessageTemplatesController`
- `EmailsController`
- `UploadsController`
- `DownloadsController`

Entitlements:

- `FeaturesController`
- `EditionsController`
- `EditionCategoriesController`
- `PromotionsController`
- `SubscriptionsController`
- `MyTenantSubscriptionController`
- `TenantFeaturesController`
- `BillingController`
- `InvoicesController`
- `LeadsController`
- `TenantPlansController`
- `UserSubscriptionsController`
- `TenantPaymentGatewaysController`
- `TenantStripeConnectController`
- `StripeWebhooksController`
- `PayPalWebhooksController`
- `PaymobWebhooksController`
- `CommissionsController`
- `CommissionLedgerController`
- `CommissionInvoicesController`
- `AnalyticsController`

Compliance:

- `ComplianceDashboardController`
- `ComplianceConsentController`
- `ComplianceDsrController`
- `ComplianceRetentionController`
- `ComplianceDataInventoryController`
- `ComplianceReportsController`
- `ComplianceRegulationsController`

Plugins:

- `PluginCatalogController`
- `PluginGatewayController`
- `PluginAuthController`
- `PluginDataStoreController`
- `PluginContextController`
- `PluginWebhookController`

Marketplace:

- `DeveloperProfileController`
- `AppCatalogController`
- `AppCategoryController`
- `AppSubmissionController`
- `AppReviewController`
- `AppFinancialsController`

### Important Configuration Keys

| Config key | Consumed by code? | Notes |
|---|---:|---|
| `Database:Mode` | Yes | Single/Multi DB mode. |
| `Database:Provider` | Yes | SQL Server/Oracle/PostgreSQL provider. |
| `Database:Modules` | Yes | Per-module DB settings. |
| `Architecture:Mode` | Yes | Gateway/YARP mode. |
| `ServiceDiscovery:Services` | Yes | YARP upstream services. |
| `BackgroundJobs` | Yes | Native/Hangfire/Quartz and job overrides. |
| `Cache` | Yes | Memory/Redis. |
| `DistributedLock` | Yes | InMemory/Redis. |
| `EventBus` | Yes | InProcess/RabbitMQ selection, but RabbitMQ is fallback placeholder. |
| `Signup` | Yes | Self-service signup settings and hard-stop condition. |
| `Stripe`, `PayPal`, `Paymob`, `PaymentGateways` | Yes | Entitlements payment integration. |
| `BlobStorage`, `FileSettings` | Yes | File/blob services. |
| `FeatureFlags:Modules:CRM` | Config only for this audit | No CRM backend module found. |
| `FeatureFlags:Modules:HRMS` | Config only for this audit | No HRMS backend module found. |
| `FeatureFlags:Modules:Inventory` | Config only for this audit | No Inventory backend module found. |

### Important TODO / Placeholder / Incomplete Evidence

| Evidence | Meaning |
|---|---|
| `RabbitMqEventBus` comment says placeholder and falls back to in-process publishing. | Distributed event bus is not fully implemented. |
| `ComplianceDashboardController.ExportDashboard` returns `501 NotImplemented`. | Compliance dashboard export is not ready. |
| `ProcessPayoutCommandHandler` says real implementation would call Stripe and currently simulates immediate success. | Marketplace payouts are not production payment operations. |
| `Plugins.Application/Commands/PluginValidatorsPlaceholder.cs` | Plugin validators incomplete/placeholder. |
| `Marketplace.Application/Commands/MarketplaceValidatorsPlaceholder.cs` | Marketplace validators incomplete/placeholder. |
| `Compliance.Application/Commands/ComplianceValidatorsPlaceholder.cs` | Compliance validators incomplete/placeholder in at least one area. |
| `LeadsController` delete path simulates soft delete by updating status to Closed, with TODO for dedicated soft-delete command. | Lead lifecycle incomplete. |
| `FileService` TODO for private/sensitive cloud bucket/provider. | Documents/private file handling not fully cloud-ready. |
| `PostBuildInitialization.cs` startup hard stop for signup in single-module mode. | Microservice signup not ready. |

### Important Tests Observed

Identity:

- `CreateAdminCommandHandlerTests`
- `AdminLoginCommandHandlerTests`
- `AssignPermissionsToRoleCommandHandlerTests`
- `UpdateTenantPermissionsCommandHandlerTests`
- `SyncAdminRolesCommandHandlerTests`
- `PasskeyHandlersTests`
- `OtpServiceTimingTests`
- `SignupCheckoutExpiredEventHandlerTests`

Entitlements:

- `SubscriptionStateMachineTests`
- `WebhookOrchestratorPaymentStateTests`
- `ProcessStripeWebhookCommandHandlerTests`
- `ProcessPaymobWebhookCommandHandlerTests`
- `ProcessPaymobWebhookIdempotencyTests`
- `CreateSignupCheckoutSessionCommandHandlerTests`
- `DirectSignupCheckoutRecoveryServiceTests`
- `SubmitContactSalesLeadCommandHandlerTests`
- `SubmitContactSalesLeadCommandValidatorTests`
- `OnboardingRecommendationScorerTests`

Compliance:

- `SubmitDsrCommandHandlerTests`

Plugins:

- `ActivatePluginCommandHandlerTests`

Marketplace:

- `RegisterDeveloperProfileCommandHandlerTests`

Integration/persistence/security:

- `TenantQueryFilterTests`
- `PluginRepositoryReadPathTests`
- `MarketplaceCategoryRepositoryTests`
- `PermissionRepositoryTests`
- `NotificationRepositoryTests`
- `BackgroundJobRefactorTests`
- `PendingSignupReaperJobTests`
- `HealthCheckTests`
- `AdminAuthControllerTests`
- `CloudflareOriginVerifierTests`
- `CorsOriginValidatorTests`
- `GeoIpHelperTests`
- `PaymobRecurringBillingJobTests`
- `PaymobPlatformChargerTests`
- `CommissionChargeProcessorTests`

### Final Audit Judgment

SCRIPE has a credible backend platform skeleton and several serious platform modules. The strongest near-term product story is "modular SaaS platform with identity, tenant management, entitlements, billing, compliance, webhooks, and communications foundation." The code does not yet support claiming a broad horizontal B2B business suite. The next backend investment should be boring and foundational: Organization, CRM Lite, ServiceManagement, Documents, Communication, Catalog, Finance Lite, and workflow basics. Marketplace and external plugins should wait.
