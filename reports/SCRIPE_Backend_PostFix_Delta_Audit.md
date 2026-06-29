# SCRIPE Backend Post-Fix Delta Audit

Date: 2026-06-29  
Repository: `D:\01_PROJECTS\SCRIPE`  
Backend audited: `SCRIPE-Backend`  
Baseline report: `reports/SCRIPE_Backend_Business_Reality_Audit.md`  
Source rule: current backend code wins over previous report, documentation, comments, generated docs, and assumptions.

## 1. Executive Summary

### Backend Reality Now

SCRIPE is safer than the previous audit in a few narrow areas, but it is not yet stable enough to claim true microservices readiness. The current backend is best described as a strong modular monolith with partial server-role support.

The recent code changes improved controller filtering by adding server-role mappings and made plugin sandbox wording more honest. The current code also added host-level signup saga handlers and explicit boundary comments in Entitlements entities. Those are useful directionally.

The fixes did not fully stabilize the top risks. The most serious current problem is configuration: `appsettings.Production.json` and `appsettings.local.json` contain real-looking secrets for database, email, cloud storage, and Stripe. Values are intentionally not reproduced in this report. Those credentials must be treated as exposed if the repo has ever been pushed or shared.

### What Improved

| Area | Status | Evidence |
|---|---:|---|
| Controller filtering no longer relies only on raw `MODULE_NAME` matching | PARTIALLY_FIXED | `ModuleControllerFeatureProvider.cs` reads `Architecture:ServerRoles:{MODULE_NAME}:Controllers`. |
| Identity/Auth server roles can expose Auth controllers | PARTIALLY_FIXED | `appsettings.json` and `appsettings.Production.json` map `Identity` to controllers `Identity`, `Auth`, `System`, `Communication`, `Media`, `Customization`. |
| Identity/Auth server roles register Entitlements services | PARTIALLY_FIXED | `ModuleRegistration.cs` uses `DynamicModuleName` and `ServerRoles:{role}:Services`; `Identity` and `Auth` map to `Identity` plus `Entitlements`. |
| Plugin sandbox overclaim improved | VERIFIED_FIXED in code wording, not product risk | `PluginSandbox.cs` explicitly says it is not an execution sandbox. |
| Platform billing vs tenant billing boundary is more explicit in comments | PARTIALLY_FIXED | `Invoice`, `TenantPlan`, and `UserSubscription` include boundary warnings. |
| Build health | VERIFIED_READY for compile only | `dotnet build SCRIPE-Backend.sln --no-restore` passed with 0 warnings and 0 errors. |

### What Did Not Improve

| Area | Status | Evidence |
|---|---:|---|
| True microservice readiness | NOT_FIXED | RabbitMQ event bus is still a placeholder fallback to in-process publishing; cross-module domain events still require in-process handlers. |
| Signup in single-module/microservice mode | PARTIALLY_FIXED but inconsistent | `RequireSignupRuntimeAttribute` allows roles with Entitlements services; `PostBuildInitialization.cs` says module services return 503, but the filter only blocks roles without Entitlements. |
| Entitlements God Module | NOT_FIXED | `EntitlementsDbContext` still owns platform editions/features, subscriptions, invoices, payment transactions, platform leads, tenant plans, user subscriptions, Stripe Connect, commissions, onboarding, and analytics. |
| Marketplace production financial readiness | NOT_FIXED | `ProcessPayoutCommandHandler.cs` still simulates success instead of calling a payout provider. |
| Horizontal B2B business modules | NOT_FIXED | No first-class modules for CRM, Service Management, Documents, Workflow, Finance Lite, Organization, Tasks, HR Lite, or generic Analytics. |

### What Regressed Or New Risks

| Risk | Status | Evidence |
|---|---:|---|
| `TenantPaymentGatewaysController` disappears in any `MODULE_NAME` runtime | NEW_RISK | It has `[ApiController]` and route `api/v{version}/tenant-gateways`, but no `[BelongsToModule]`. `rg --files-without-match "BelongsToModule" ...Controllers` found only this controller. |
| Production/local secrets remain in tracked appsettings | REGRESSED relative to previous narrow finding | Base `appsettings.json` storage credentials are cleaned, but `appsettings.Production.json` and `appsettings.local.json` contain real-looking non-empty secrets. |
| Gateway startup is not proven | NEEDS_MORE_VERIFICATION | Gateway mode clears controllers, but auth/authorization services are registered only by Identity. `UseAuthentication()` and `UseAuthorization()` always run. No gateway startup tests found. |
| Signup topology messaging conflicts with runtime guard | NEW_RISK | `PostBuildInitialization.cs` logs that public signup endpoints return 503 in any non-Gateway module; `RequireSignupRuntimeAttribute` allows Identity/Auth when Entitlements services are active. |
| Direct signup checkout endpoints may be hidden in Identity/Auth role | NEW_RISK | `SignupCheckoutController` route is `/auth/signup/*` but it is tagged `Entitlements`; Identity/Auth controller maps do not include `Entitlements`. |

### Is SCRIPE More Stable Now?

Yes for modular-monolith operation and role-aware controller filtering. No for production microservices. The backend should currently claim:

- `MONOLITH_READY`
- `MODULAR_MONOLITH_READY`
- `MICROSERVICE_PARTIAL`
- `GATEWAY_PARTIAL`

It should not claim full microservices readiness yet.

### Can We Start Building Horizontal Business Modules?

Not today. Do a short Phase 0 stabilization first. The blockers are not massive refactors; they are sharp stability items:

1. Remove and rotate tracked secrets.
2. Fix the untagged controller.
3. Add runtime tests for `MODULE_NAME` controller filtering.
4. Decide one truthful signup topology: monolith-only, Identity+Entitlements server role, or distributed saga with broker.
5. Stop presenting missing modules as enabled feature flags.

After that, start horizontal foundation work. Do not refactor all of Entitlements before building business modules, but fence it clearly and avoid reusing its tenant-billing objects as Finance Lite.

### Recommended Immediate Decision

`STABILIZE_CORE_FIRST_THEN_BUILD`

The stabilization scope should be small and practical. Do not start a broad Entitlements extraction first. Do not expand Marketplace or Plugins first. Do not claim production microservices yet.

## 2. /goal

### What This Follow-Up Audit Verifies

This audit verifies the current backend reality after the prior backend audit and after recent changes. It focuses on whether the previous top risks are fixed, partially fixed, not fixed, or worsened.

### What Changed Since The Previous Audit If Detectable

Git evidence:

- Root repo working tree is clean: `git status --short` returned no modified files.
- Root repo `git diff --stat` returned no changes.
- Root latest commit is `6a70a48 feat: implement modular architecture with runtime controller filtering and self-service signup capabilities`, but root `git show --stat HEAD` shows only the `SCRIPE-Backend` submodule pointer changed.
- Backend submodule working tree is clean.
- Backend latest commit is `e6ad01f4 feat: implement modular architecture with runtime controller filtering and self-service signup capabilities`.
- Backend latest commit touched 22 files, including controller filtering, module registration, signup handlers, signup runtime guard, plugin gateway/sandbox, appsettings examples, and Entitlements boundary comments.

### How Previous Findings Are Compared Against Current Code

The previous report is used as a baseline list of claims and risks only. The current code decides the status. If current code contradicts the previous report, current code wins.

### What "Fixed" Means

`VERIFIED_FIXED` means the risk is materially resolved in executable backend code and has a clear runtime path. Strong fixes also have tests.

### What "Partially Fixed" Means

`PARTIALLY_FIXED` means the direction improved, but there are still missing runtime paths, missing tests, incomplete scope, inconsistent code comments, or hidden coupling.

### What "Regressed" Means

`REGRESSED` means the current code or configuration creates a worse risk than the baseline, or a fix narrowed one issue while exposing another.

### What "Ready To Build Business Modules" Means

Ready means the platform core is stable enough that new horizontal modules can be added without building on broken runtime assumptions, exposed secrets, or ambiguous billing/domain boundaries.

### What "Must Stabilize First" Means

Must stabilize first means the issue can block safe development, production deployment, or reliable planning. It does not mean all architecture debt must be fixed before any feature work.

### What "Safe To Postpone" Means

Safe to postpone means the issue is real but not required for the first horizontal business foundation. Marketplace automation and plugin isolation are examples.

### Evidence Standard

Evidence must be from code, config, tests, Git status/diff/log, or build/test results. Comments can explain intent, but comments alone do not prove runtime readiness.

### Why Docs Are Not Trusted

Docs can describe desired architecture. Current backend code shows actual architecture. The previous audit already found mismatches between feature flags/docs and implemented modules. This audit repeats that rule.

### Why Manual Changes Are Reviewed Objectively

The current working tree is clean, so manual changes are either committed, staged elsewhere before this run, or not present. The latest backend commit is evaluated on architecture, correctness, runtime safety, business alignment, and testability. No change is accepted or rejected because of who made it.

## 3. Previous Findings vs Current Code Matrix

| Previous finding | Previous severity | Current status | Evidence | Fixed/partial/not fixed/regressed | Remaining risk | Recommended next action |
|---|---:|---|---|---|---|---|
| Microservice controller mismatch: `MODULE_NAME=Identity` drops Auth controllers | High | Role map added | `ModuleControllerFeatureProvider.cs`; `appsettings.json` `Architecture:ServerRoles:Identity:Controllers` includes `Auth`. | PARTIALLY_FIXED | Direct `/auth/signup/checkout` controller is tagged `Entitlements`, not exposed by Identity/Auth role. One Entitlements controller has no module tag. | Add runtime tests for Identity/Auth/Entitlements/Gateway controller exposure. |
| Auth pseudo-module issue | High | Auth role exists in config | `ServerRoles:Auth` maps controllers `Auth`, `System`, `Communication`, `Media`, `Customization`, services `Identity`, `Entitlements`. | PARTIALLY_FIXED | `Auth` is still not a real module folder. It is a server role label. | Treat `Auth` as a host/server role, not a module. |
| Communication/Media/System pseudo-module issue | Medium | Exposed through Identity/Auth roles | Config maps those controller labels into Identity/Auth roles. | PARTIALLY_FIXED | They are still not real modules; dependencies are hosted mostly by Identity/Core. | Rename conceptually to platform host surfaces or extract later. |
| Signup monolith coupling | Critical | Guard added, but inconsistent | `RequireSignupRuntimeAttribute.cs`; `PostBuildInitialization.cs`; host saga handlers. | PARTIALLY_FIXED | Code allows Identity/Auth roles with Entitlements services; comments say module mode returns 503. True distributed signup still not ready. | Decide topology and add tests. |
| Entitlements God Module | Critical | Boundary comments added | `EntitlementsDbContext.cs`; `Invoice.cs`; `TenantPlan.cs`; `UserSubscription.cs`. | NOT_FIXED | Module still owns too many business concepts. | Fence now, extract later after first horizontal modules. |
| Platform vs tenant billing boundary blurred | Critical | Comments improved | `Invoice` says platform invoice only; `TenantPlan` and `UserSubscription` say not Finance Lite. | PARTIALLY_FIXED | API/controller/module names still blur boundary; tenant billing objects still live in Entitlements. | Add naming decision and extraction plan before Finance Lite. |
| Plugin sandbox overstatement | High | Code wording corrected | `PluginSandbox.cs` says not execution sandbox. `Tier2PluginGateway.cs` enforces HTTPS/host/private IP checks. | VERIFIED_FIXED for wording; VERIFIED_PARTIAL for security | Still no process/container isolation for Tier 1. Tier 2 depends on remote plugin security. | Keep plugins postponed. Avoid product claims of sandbox isolation. |
| Marketplace payout simulation | High | Still simulated | `ProcessPayoutCommandHandler.cs` comment says real implementation would call Stripe and current code simulates success. | NOT_FIXED | Payouts can be marked Paid without gateway proof. | Keep marketplace financials non-production/postponed. |
| Missing CRM | High | Still missing tenant CRM | Only `PlatformLead` exists in Entitlements. | NOT_FIXED | Platform sales lead can be mistaken for tenant CRM. | Build CRM Lite after Phase 0. |
| Missing Requests/Cases | High | Still missing | No request/case/ticket/service module found. | NOT_FIXED | Vertical modules will reinvent cases if not built. | Build Service Management after CRM/Organization. |
| Missing Documents | High | Still missing | Media upload/download and blob storage exist, but no document aggregate/version/checklist. | NOT_FIXED | Attachments will fragment across modules. | Build Documents Vault as horizontal dependency. |
| Missing Workflow | High | Still missing | Status enums and handlers exist per entity; no generic workflow engine. | NOT_FIXED | Approvals will become hardcoded per module. | Build a small workflow/status-transition core after initial CRM/Service needs are clear. |
| Missing Finance Lite | High | Still missing as tenant business finance | Entitlements platform billing exists; tenant user subscriptions exist; no customer invoice/receipt/refund/balance module. | NOT_FIXED | Reusing Entitlements invoice for tenant customers would corrupt boundaries. | Build separate Finance Lite only after boundary decision. |
| Secrets/config risks | Critical | Base file improved; production/local still bad | `appsettings.json` BlobStorage is empty/local; `appsettings.Production.json` and `appsettings.local.json` contain real-looking secrets. | REGRESSED / NOT_FIXED | Credentials may already be exposed in Git. | Rotate secrets, remove from tracked files, purge history if required. |
| Feature flags for missing modules | Medium | Still present | `FeatureFlags` include `Modules.CRM`, `Modules.HRMS`, `Modules.Inventory` while no modules exist. | NOT_FIXED | Product and engineering planning can overestimate readiness. | Disable or rename as placeholders until modules exist. |

## 4. Recent Changes Review

### Git Status Summary

| Scope | Result |
|---|---|
| Root `git status --short` | Clean |
| Root `git diff --stat` | Empty |
| Backend submodule `git status --short` | Clean |
| Backend submodule `git diff --stat` | Empty |
| Root latest commit | `6a70a48`, submodule pointer update |
| Backend latest commit | `e6ad01f4`, modular runtime/signup changes |

### Changed File Summary From Latest Backend Commit

| File | What changed | Architecture assessment |
|---|---|---|
| `Core.Application/Helpers/GeoIpApplicationHelper.cs` | Centralized country detection helper. | Good local cleanup. Not a module-boundary risk. |
| `Host/API/Controllers/Auth/SelfServiceSignupController.cs` | Signup orchestration moved toward host saga handlers; still public Auth surface. | Better than embedding all cross-module orchestration in module application code, but still host-coupled. |
| `Host/API/Controllers/Plugins/PluginGatewayController.cs` | Plugin gateway wording/behavior updated. | Good; aligns wording with actual remote HTTP gateway. |
| `Host/API/Extensions/ModuleControllerFeatureProvider.cs` | Reads server-role controller mappings. | Good and necessary. Needs tests. |
| `Host/API/Extensions/ModuleRegistration.cs` | Adds `DynamicModuleName` and server-role service mappings. | Useful, but it makes `Identity` not truly Identity-only because it loads Entitlements too. |
| `Host/API/Extensions/PostBuildInitialization.cs` | Signup topology warning changed to log that public endpoints return 503. | Risky/inconsistent because the filter does not always return 503. |
| `Host/API/Extensions/ServiceExtensions.cs` | Wires controller feature provider with configuration. | Good. |
| `Host/API/Filters/RequireSignupRuntimeAttribute.cs` | New runtime guard for signup. | Good intent, but only checks Entitlements service presence, not distributed event topology. |
| `Host/API/Handlers/RegisterSelfServiceSagaHandler.cs` | Host-level cross-module registration saga. | Better centralization, but still requires Identity and Entitlements in one process for current flow. |
| `Host/API/Handlers/ChangePlanSagaHandler.cs` | Host-level change-plan saga. | Same as above. Practical, but not distributed. |
| `appsettings.*.example.json` | ServerRole and configuration examples updated. | Good, but examples are not proof. |
| `Entitlements.Domain/Entities/Invoice.cs` | Comment clarifies platform invoice only. | Good boundary documentation; no structural extraction. |
| `Entitlements.Domain/Entities/TenantPlan.cs` | Comment clarifies not Finance Lite. | Good boundary documentation; concept still misplaced for future architecture. |
| `Entitlements.Domain/Entities/UserSubscription.cs` | Comment clarifies not Finance Lite. | Good boundary documentation; concept still future Finance/Catalog candidate. |
| `Identity.Application/Queries/Signup/GetPricingContextQueryHandler.cs` | Country/currency flow update. | Signup polish, not core architecture. |
| `Identity.Application/Queries/Signup/GetPublicCategoriesQueryHandler.cs` | Public edition category query update. | Depends on Entitlements provider surface. |
| `Identity.Application/Queries/Signup/GetPublicEditionsQueryHandler.cs` | Public edition query update. | Depends on Entitlements provider surface. |
| `Identity.Application/Commands/Signup/SignupCommands.cs` | Signup command shape changed. | Supports host saga flow. |
| `Plugins.Infrastructure/PluginHost/PluginSandbox.cs` | Clarifies no execution sandbox; Redis-backed rate limiting. | Good honesty. |
| `Plugins.Infrastructure/PluginHost/Tier2PluginGateway.cs` | Adds safer URL validation and header filtering. | Good security improvement for remote plugin calls. |

### Good Changes

- Server-role-based controller filtering is the correct direction.
- Server-role-based service loading is better than raw `MODULE_NAME` one-to-one matching.
- Plugin sandbox comments are now honest.
- Tier 2 plugin gateway has stronger HTTPS/host/private-IP validation.
- Entitlements entity comments now explicitly warn against reusing platform billing objects as tenant Finance Lite.
- Signup cross-module orchestration moved to Host/API handlers, making the coupling visible.

### Risky Changes

- The runtime model now has two knobs that can conflict: `MODULE_NAME` controls module service/controller loading, while `Architecture:Mode` controls YARP. They are not a single coherent deployment mode.
- `Identity` server role loads Entitlements. That fixes signup/Auth but means `MODULE_NAME=Identity` is not an Identity microservice.
- `RequireSignupRuntimeAttribute` does not enforce the same rule that `PostBuildInitialization.cs` describes.
- `SignupCheckoutController` is tagged `Entitlements` while serving `/auth/signup` routes. In Identity/Auth role, it is filtered out.
- `TenantPaymentGatewaysController` is missing `[BelongsToModule]`.

### Suspicious Or Dangerous Changes

- Tracked production/local appsettings contain real-looking secrets. This is not just a local inconvenience. It is a production incident risk.
- `Gateway` mode has no controller surface, but the middleware pipeline still runs authentication and authorization even when Identity module services are not loaded. Without startup tests, gateway readiness is not proven.
- RabbitMQ event bus is still a placeholder fallback. Any documentation or deployment plan claiming distributed eventing is inaccurate.

### Missing Tests

No tests were found for:

- `ModuleControllerFeatureProvider`.
- `MODULE_NAME=Identity` controller exposure.
- `MODULE_NAME=Auth` controller exposure.
- `MODULE_NAME=Entitlements` controller exposure.
- `MODULE_NAME=Gateway` startup.
- `Architecture:Mode=Microservice` plus non-Gateway role behavior.
- `RequireSignupRuntimeAttribute`.
- Host signup saga behavior across role configurations.
- Detection of controllers missing `[BelongsToModule]`.

## 5. Microservices / Modular Runtime Final Assessment

### Current Runtime Knobs

| Knob | Code location | What it actually controls |
|---|---|---|
| `MODULE_NAME` | `ModuleRegistration.cs`; `ModuleControllerFeatureProvider.cs`; `RequireSignupRuntimeAttribute.cs`; `PostBuildInitialization.cs` | Which services are registered, which controllers are kept, and signup warnings/guards. |
| `Architecture:Mode` | `ArchitectureOptions.cs`; `GatewayConfiguration.cs` | Whether YARP reverse proxy is registered/mapped. Does not control module DI or controller filtering directly. |
| `Architecture:ServerRoles:{role}:Controllers` | `appsettings.json`; `appsettings.Production.json`; examples | Controller labels allowed for a role. |
| `Architecture:ServerRoles:{role}:Services` | `ModuleRegistration.cs`; appsettings | Module services loaded for a role. |
| `ServiceDiscovery:Services` | `GatewayConfiguration.cs`; `ConfigServiceDiscovery.cs` | YARP route targets and service lookup in microservice mode. |

### Runtime Modes

| Mode | How to trigger | Current behavior | Classification |
|---|---|---|---|
| Monolith | No `MODULE_NAME`; `Architecture:Mode=Monolith` default | Loads all modules and all controllers. | MONOLITH_READY |
| Modular monolith/server-role | `MODULE_NAME=Identity`, `Auth`, `Entitlements`, etc. | Loads mapped services and mapped controller labels. | MODULAR_MONOLITH_READY with caveats |
| Gateway | `MODULE_NAME=Gateway` plus `Architecture:Mode=Microservice` | Clears all controllers and maps YARP routes if `ServiceDiscovery` exists. | GATEWAY_PARTIAL |
| True microservice | Separate processes with distributed events and isolated DBs | Not proven; RabbitMQ bus fallback is in-process. | MICROSERVICE_PARTIAL / MICROSERVICE_NOT_READY for signup |

### Controller Exposure Matrix

| `MODULE_NAME` | Controllers kept by config/provider | Services loaded by config/provider | Main caveat |
|---|---|---|---|
| empty/null | All controllers | All modules | Works as monolith. |
| `Gateway` | No controllers | No modules | YARP only if `Architecture:Mode=Microservice`; auth pipeline not proven without Identity services. |
| `Identity` | `Identity`, `Auth`, `System`, `Communication`, `Media`, `Customization` | `Identity`, `Entitlements` | Not Identity-only. Entitlements services and jobs load. |
| `Auth` | `Auth`, `System`, `Communication`, `Media`, `Customization` | `Identity`, `Entitlements` | Not a real module folder. Direct Entitlements-tagged signup checkout controller hidden. |
| `Entitlements` | `Entitlements` | `Entitlements` | Missing auth services if Identity is not loaded; secured endpoints may fail unless auth is separately provided. |
| `Compliance` | `Compliance` | `Compliance` | Identity-auth middleware/services are not loaded by this role. Startup/request auth behavior needs test. |
| `Plugins` | `Plugins` | `Plugins` | Same auth concern. |
| `Marketplace` | `Marketplace` | `Marketplace` | Same auth concern. |

### Can Identity Run Alone Now?

No, not honestly. `MODULE_NAME=Identity` currently loads both `Identity` and `Entitlements` services via `ServerRoles:Identity:Services`. That is a useful server-role composition, not an isolated Identity microservice.

### Can Auth Endpoints Exist When Identity Runs Alone?

Partially yes, under current config. Auth controllers are included in the Identity controller role. But because Identity role also loads Entitlements, this is not Identity alone.

### Can Gateway Mode Run Safely?

Needs verification. Code clears controllers for `MODULE_NAME=Gateway` and maps YARP when `Architecture:Mode=Microservice`. But `UseAuthentication()` and `UseAuthorization()` always run while auth services appear to be registered only by `AddIdentityModule`. No gateway startup test was found.

### Can Signup Run In Microservice Mode?

Not as a true distributed flow. Current signup can run only when Identity and Entitlements services/handlers are available in the same process, such as monolith or Identity/Auth composite server role. It is not safe as separate Identity and Entitlements microservices because:

- `SubscriptionChangedEvent` handlers are in Identity.
- `SignupCheckoutCompletedEvent` handlers are in Identity.
- Entitlements publishes these as domain notifications or outbox replay to in-process handlers.
- `RabbitMqEventBus` is a placeholder fallback to in-process.

### Are Pseudo-Modules Handled Correctly?

Partially.

- `Auth`, `System`, `Communication`, `Media`, and `Customization` are now included in Identity/Auth role controller maps.
- They are still controller labels, not backend modules.
- Any new pseudo-module controller requires explicit role mapping or it disappears in server-role runtime.

### Are Controllers Exposed Correctly Per Module?

Not fully.

- `TenantPaymentGatewaysController.cs` is an `[ApiController]` with no `[BelongsToModule]`; it will be removed in any `MODULE_NAME` runtime.
- `SignupCheckoutController.cs` serves `/api/v1/auth/signup/checkout` routes but is tagged `Entitlements`; it is not exposed by Identity/Auth role maps.

### Background Job Readiness

Background jobs are discovered from DI via `IAutoRegisteredJob`, which is a decent modular pattern. Jobs only appear if their module services are loaded. However:

- Identity/Auth roles load Entitlements jobs too.
- Gateway likely gets core jobs only, with no module contexts.
- No runtime tests prove role-specific jobs are exactly correct.

### Database Isolation Readiness

Each module has a DbContext and provider-specific migration folders. `Database:Modules:{Module}` configuration exists. This is infrastructure-ready but operationally partial:

- Default config uses `Database:Mode=Single`.
- Cross-module flows still assume in-process services/events.
- Data extraction later will require migration planning for Entitlements concepts.

### Event Bus Readiness

`MICROSERVICE_NOT_READY` for distributed domain events.

Evidence:

- `RabbitMqEventBus.cs` is explicitly a placeholder and falls back to `InProcessEventBus`.
- `OutboxProcessorJob` replays events, but domain-event replay still resolves handlers from the same service provider.

### Final Classification

| Classification | Result |
|---|---|
| `MONOLITH_READY` | Yes |
| `MODULAR_MONOLITH_READY` | Yes, with runtime tests missing |
| `MICROSERVICE_PARTIAL` | Yes |
| `MICROSERVICE_NOT_READY` | Yes for signup/distributed events |
| `GATEWAY_READY` | No |
| `GATEWAY_PARTIAL` | Yes |

## 6. Entitlements Boundary Final Assessment

### Current Entitlements Contents

Entitlements currently owns:

- Platform feature catalog: `Feature`, `Edition`, `EditionFeature`, `EditionPrice`, `EditionPromotion`, `EditionVersion`, `QuotaCounter`.
- Platform tenant subscriptions: `TenantSubscription`, trials, dunning, fallback/downgrade, invoices, payment transactions.
- Platform signup and growth: `PendingSignupSession`, `SignupWelcomeContent`, `SignupTrustMark`, `SignupCustomerLogo`, `SignupContentSettings`, onboarding questions/rules/answers.
- Platform sales: `PlatformLead`, `LeadActivity`, `LeadCommunicationLog`.
- Tenant monetization: `TenantPlan`, `TenantPlanFeature`, `TenantPlanPrice`, `TenantPlanPromotion`, `TenantFeatureDefinition`, `UserSubscription`.
- Tenant payment gateway surfaces: `TenantPaymentGateway`, `TenantStripeAccount`, Stripe Connect, gateway price mappings.
- Platform commission revenue: `PlatformCommission`, `CommissionLedgerEntry`, `CommissionInvoice`, `CommissionChargeAttempt`.
- Entitlements analytics: `AnalyticsSnapshot`, `AnalyticsReportPreference`.

This is still a God Module.

### What Belongs There

| Concept | Decision | Reason |
|---|---|---|
| Features | KEEP_IN_ENTITLEMENTS | Core entitlement primitive. |
| Editions | KEEP_IN_ENTITLEMENTS | Platform subscription plans for SCRIPE tenants. |
| Edition prices/promotions | KEEP_IN_ENTITLEMENTS for now | Platform billing catalog. |
| Tenant subscriptions to SCRIPE | KEEP_IN_ENTITLEMENTS | Platform subscription state. |
| Quotas/feature checks | KEEP_IN_ENTITLEMENTS | Entitlements enforcement. |
| Trial/dunning/fallback for SCRIPE subscription | KEEP_IN_ENTITLEMENTS | Platform billing lifecycle. |
| Platform invoices/payment transactions | KEEP_IN_ENTITLEMENTS short term; rename/fence | They are platform billing, not tenant Finance Lite. |

### What Does Not Belong Long Term

| Concept | Classification | Target |
|---|---|---|
| `PlatformLead` | MOVE_TO_PLATFORM_SALES | Platform sales CRM, not entitlements. |
| `LeadActivity` | MOVE_TO_PLATFORM_SALES / CRM | Activity tracking belongs with sales/CRM. |
| `LeadCommunicationLog` | MOVE_TO_PLATFORM_SALES / Communication | Communication history should not live in Entitlements. |
| `TenantPlan` | MOVE_TO_CATALOG | Tenant-defined offerings are catalog/subscription product concepts. |
| `TenantPlanPrice` | MOVE_TO_CATALOG / FINANCE | Pricing belongs catalog; billing execution belongs finance. |
| `TenantPlanPromotion` | MOVE_TO_CATALOG / FINANCE | Discount definitions cross catalog/finance. |
| `TenantFeatureDefinition` | MOVE_TO_CATALOG | Tenant service features are catalog attributes. |
| `UserSubscription` | MOVE_TO_FINANCE or CustomerSubscriptions | Tenant-customer subscription lifecycle. |
| `TenantPaymentGateway` | MOVE_TO_FINANCE / Integrations | Tenant payment setup is tenant finance/integration config. |
| `TenantStripeAccount` | MOVE_TO_FINANCE / Payments | Stripe Connect is tenant payments infrastructure. |
| `PlatformCommission` | MOVE_TO_PLATFORM_REVENUE / FINANCE | Platform take-rate/commission revenue. |
| `CommissionInvoice` | MOVE_TO_PLATFORM_REVENUE / FINANCE | Platform revenue collection, not entitlement check. |
| `AnalyticsSnapshot` | MOVE_TO_ANALYTICS | Analytics should be cross-module. |
| Onboarding questions/content | MOVE_TO_PLATFORM_GROWTH or SIGNUP | Signup UX/content, not entitlement enforcement. |

### Concept Extraction Table

| Current concept | Current module | Target classification | Extract now? | Migration risk |
|---|---|---|---:|---|
| `Feature` | Entitlements | KEEP_IN_ENTITLEMENTS | No | Low |
| `Edition` | Entitlements | KEEP_IN_ENTITLEMENTS | No | Low |
| `TenantSubscription` | Entitlements | KEEP_IN_ENTITLEMENTS | No | Medium |
| `Invoice` | Entitlements | KEEP_IN_ENTITLEMENTS for platform billing | No, but rename route/docs later | Medium |
| `PaymentTransaction` | Entitlements | KEEP_IN_ENTITLEMENTS for platform billing | No | Medium |
| `PlatformLead` | Entitlements | MOVE_TO_PLATFORM_SALES | Later, after CRM shape | Medium |
| `TenantPlan` | Entitlements | MOVE_TO_CATALOG | Later | High |
| `TenantPlanPromotion` | Entitlements | MOVE_TO_CATALOG / FINANCE | Later | High |
| `UserSubscription` | Entitlements | MOVE_TO_FINANCE | Later | High |
| `TenantPaymentGateway` | Entitlements | MOVE_TO_FINANCE / INTEGRATIONS | Later | High |
| `TenantStripeAccount` | Entitlements | MOVE_TO_FINANCE / PAYMENTS | Later | High |
| `PlatformCommission` | Entitlements | MOVE_TO_PLATFORM_REVENUE | Later | High |
| `CommissionInvoice` | Entitlements | MOVE_TO_PLATFORM_REVENUE | Later | High |
| `AnalyticsSnapshot` | Entitlements | MOVE_TO_ANALYTICS | Later | Medium |
| Signup onboarding/content | Entitlements | MOVE_TO_PLATFORM_GROWTH | Later | Medium |

### Refactor Now Or Later?

Later, except for names and fences.

Do not perform a large extraction before building the first horizontal modules. The system needs product clarity first. But do enforce boundary rules now:

- Do not reuse Entitlements `Invoice` for tenant customer invoices.
- Do not reuse Entitlements `TenantPlan` as the final Product/Service Catalog model.
- Do not treat `PlatformLead` as tenant CRM.
- Prefix API docs/routes internally as platform billing where appropriate.

## 7. Business Foundation Readiness Matrix

| Capability | Current code evidence | Readiness | Reusable pieces | Missing pieces | Dependencies | Build priority | Should build now? | Notes |
|---|---|---|---|---|---|---:|---:|---|
| Organization | `Tenant`, `TenantDomain`, `Workspace`, `UserGroup`, `Role`, `Admin`, `User` in Identity | VERIFIED_PARTIAL | Tenancy, auth, roles, domains, workspaces | Company profile, branches, departments, teams, business units, staff directory split | Identity stabilization | 1 | Yes after Phase 0 | Start here or alongside CRM. |
| CRM Lite | `PlatformLead`, `LeadActivity`, `LeadCommunicationLog` in Entitlements | MISSING for tenant CRM | Lead lifecycle pattern, activity pattern | Accounts, contacts, deals, pipeline, notes, tasks, tenant-scoped activities | Organization | 2 | Yes after Phase 0 | Build tenant CRM; do not move PlatformLead first. |
| Service Management | None found as module/entity | MISSING | Status enum patterns, comments/attachments can be informed by future Documents | Tickets, cases, SLA, priorities, assignees, comments, customer portal updates | Organization, CRM, Documents | 3 | Soon | Critical for many verticals. |
| Documents Vault | `BlobStorage`, `UploadsController`, `DownloadsController`, file settings | INFRASTRUCTURE_ONLY | Blob storage, upload/download, file validation | Document aggregate, attachments, versions, checklist, expiry, permissions, audit | Organization, permissions | 3 | Soon | Build before verticals need files. |
| Workflow & Approvals | Entity-specific statuses only | MISSING | Domain events, audit, status enums | Generic workflow definitions, transitions, approvals, delegation, audit per transition | Organization, target modules | 4 | Not first | Build after first workflows are concrete. |
| Catalog | `Edition`, `TenantPlan`, `TenantFeatureDefinition` | VERIFIED_PARTIAL but misplaced | Pricing/versioning/promotion ideas | Product/service/package catalog independent of entitlements | CRM/Finance decisions | 4 | Not first | Do not reuse TenantPlan directly as final catalog. |
| Finance Lite | Platform `Invoice`, `PaymentTransaction`; tenant `UserSubscription` | VERIFIED_PARTIAL but boundary-confused | Gateway abstractions, invoice concepts | Customer invoices, receipts, refunds, balances, taxes, aging, tenant accounting state | Catalog, CRM | 5 | Not until boundary decision | Separate platform billing from tenant finance. |
| Communication Center | Message templates, sent email logs, notifications, webhooks in Identity/Core | VERIFIED_PARTIAL | Templates, email sending, notification prefs, webhook delivery | Unified tenant-facing comms, campaign/history, SMS/WhatsApp abstraction | Organization, CRM | 5 | Soon but scoped | Reuse cautiously from Identity/Core. |
| Tasks | No first-class task module | MISSING | None beyond statuses/audit | Tasks, due dates, reminders, assignees, related entity links | Organization, CRM/Service | 5 | After CRM seed | Could be small and generic. |
| People Directory | Identity users/admins/groups | VERIFIED_PARTIAL | Users/admins, groups, roles | Employee profile, job title, manager, department, employment status, documents | Organization, Documents | 6 | Not first | Avoid conflating employees with auth users. |
| Business Analytics | Entitlements analytics snapshots/reports | VERIFIED_PARTIAL for billing analytics only | Snapshot/report job patterns | Generic metrics, dashboards, saved filters, exports per business module | Modules to analyze | 7 | Later | Build after CRM/Service data exists. |
| Integration Center | Webhooks, OAuth apps, plugin tokens, event logs | VERIFIED_PARTIAL | Webhook delivery/retry, OAuth app model, API key patterns | Tenant integrations registry, API keys, import/export jobs, external IDs | Organization, Communication | 6 | Later | Good foundation but scattered. |

## 8. Stabilize First vs Build New Decision

### Must Stabilize Before Building New Modules

1. Remove and rotate secrets in `appsettings.Production.json` and `appsettings.local.json`.
2. Add `[BelongsToModule("Entitlements")]` or equivalent to `TenantPaymentGatewaysController`.
3. Add tests that fail if any `[ApiController]` lacks `[BelongsToModule]`.
4. Add tests for controller exposure under `MODULE_NAME=Identity`, `Auth`, `Entitlements`, and `Gateway`.
5. Resolve signup topology inconsistency between `PostBuildInitialization.cs` and `RequireSignupRuntimeAttribute.cs`.
6. Decide whether `SignupCheckoutController` should be exposed in Identity/Auth role or moved/retagged.

### Should Stabilize Soon But Does Not Block Business Modules

1. Add gateway startup tests with `MODULE_NAME=Gateway` and `Architecture:Mode=Microservice`.
2. Add tests for `Architecture:Mode=Microservice` plus non-Gateway roles to prove YARP is not accidentally mapped on module services.
3. Decide whether non-Identity module roles must register auth validation services.
4. Rename or document "server role" versus "module" to avoid claiming `Auth` is a real module.
5. Disable or clearly mark missing module feature flags (`Modules.CRM`, `Modules.HRMS`, `Modules.Inventory`) as placeholders.

### Can Be Postponed

1. Full RabbitMQ/MassTransit distributed event bus.
2. Full Entitlements extraction.
3. Marketplace real payment and payout automation.
4. True plugin execution sandbox/container isolation.
5. Generic workflow engine beyond the first concrete horizontal workflows.

### Should Not Be Touched Now

1. Do not refactor all Entitlements entities before product boundaries are decided.
2. Do not expand Marketplace before core horizontal modules exist.
3. Do not expand Plugins before security/isolation requirements are real.
4. Do not build Finance Lite by reusing Entitlements `Invoice` and `PaymentTransaction` as tenant-customer finance.
5. Do not claim microservices in product or architecture docs beyond "partial/in progress".

## 9. Recommended Next Engineering Plan

### Phase 0 - Final Stabilization

Goal: make the current modular monolith safe enough to build on.

Scope:

- Config/secrets cleanup and rotation.
- Controller tagging guard.
- Runtime mode tests.
- Signup topology decision and test.
- Feature flag cleanup for missing modules.

Files/modules:

- `Host/API/appsettings.Production.json`
- `Host/API/appsettings.local.json`
- `Host/API/Controllers/Entitlements/TenantPaymentGatewaysController.cs`
- `Host/API/Extensions/ModuleControllerFeatureProvider.cs`
- `Host/API/Extensions/ModuleRegistration.cs`
- `Host/API/Filters/RequireSignupRuntimeAttribute.cs`
- `Host/API/Extensions/PostBuildInitialization.cs`
- API integration/runtime test project

Acceptance criteria:

- No real secrets in tracked appsettings files.
- Secrets rotated if already exposed.
- All `[ApiController]` classes have `[BelongsToModule]`.
- Tests prove controller exposure for Identity/Auth/Entitlements/Gateway roles.
- Signup behavior is either supported in Identity/Auth composite role or blocked consistently with 503.
- `dotnet build` passes.
- Targeted tests pass; integration tests either pass with Docker or are clearly skipped when Docker is unavailable.

What not to touch:

- No Entitlements extraction.
- No new business modules.
- No marketplace/plugin expansion.

### Phase 1 - First Horizontal Business Modules

Recommended first modules:

1. `Organization`
2. `CRM`
3. `Documents`
4. `ServiceManagement`

Why:

- Organization gives business structure.
- CRM gives accounts/contacts/leads/deals and is needed for sales/service relationships.
- Documents prevents every later module from inventing attachments.
- ServiceManagement supports requests/cases/tickets, which many verticals need.

Initial Organization entities:

- `OrganizationProfile`
- `BusinessUnit`
- `Branch`
- `Department`
- `Team`
- `Location`

Initial CRM entities:

- `Account`
- `Contact`
- `Lead`
- `Opportunity`
- `PipelineStage`
- `Activity`
- `Note`

Initial Documents entities:

- `Document`
- `DocumentVersion`
- `Attachment`
- `DocumentRequirement`
- `DocumentAccessGrant`

Initial Service Management entities:

- `Case` or `ServiceRequest`
- `CaseComment`
- `CaseAttachment`
- `SlaPolicy`
- `CaseStatusTransition`

Acceptance criteria:

- Tenant-scoped entities.
- Permissions.
- CRUD plus minimal lifecycle where needed.
- Tests for core handlers and controller authorization.
- No dependency on Entitlements tenant billing objects.

### Phase 2 - Boundary Extraction

Move only after replacement modules exist:

- `PlatformLead` to `PlatformSales` or shared CRM if platform sales is modeled there.
- `TenantPlan` and related feature/price/promotion objects to Catalog.
- `UserSubscription`, tenant payment gateway, tenant Stripe account, and customer payment state to Finance/Payments.
- Entitlements analytics to Analytics.
- Signup onboarding content to PlatformGrowth/Signup.

How to avoid migration pain:

- Introduce new modules with new tables first.
- Add compatibility readers/writers if needed.
- Migrate data with explicit versioned scripts.
- Keep old Entitlements APIs deprecated, not silently changed.

### Phase 3 - First Vertical Readiness

Before choosing or implementing a vertical, the backend should have:

- Organization hierarchy.
- CRM accounts/contacts.
- Documents/attachments.
- Service requests/cases.
- Basic workflow/status transition audit.
- Communication hooks.

Only then pick a vertical such as real estate, service portals, healthcare, education, or logistics.

## 10. Decision Questions For The Product/Founder

1. Is SCRIPE first selling a platform to SaaS builders, or business operations software to companies?
2. Will tenants bill their own customers through SCRIPE in v1?
3. Is CRM tenant-facing, platform-sales-only, or both?
4. Do we need customer portal users in v1?
5. Do documents need customer visibility in v1?
6. Do we need branches/departments before CRM, or can tenant/team structure wait?
7. Should `Auth` remain a server role label, or become part of Identity naming?
8. Do we publicly claim microservices, or claim modular monolith until RabbitMQ/distributed events are real?
9. Should marketplace/plugins be completely postponed from v1 business foundation?
10. What is the first vertical candidate, and what horizontal capabilities does it require?
11. Are tenant plans/user subscriptions a real v1 tenant monetization feature, or a postponed advanced feature?
12. Are platform leads managed by SCRIPE sales only, or should they become a reusable CRM lead model?
13. What payment gateways matter for v1 tenant business finance, if any?
14. Are invoices required for tenant customers in v1, or only platform subscription invoices to tenants?
15. Does compliance need enterprise evidence workflows in v1, or is DSR/consent/retention enough?

## 11. Final Recommendation

`STABILIZE_CORE_FIRST_THEN_BUILD`

Reasons:

- The code compiles and many application tests pass.
- Modular monolith is stronger than before.
- Server-role mapping is a real improvement.
- But secrets are still in tracked production/local config.
- Runtime mode behavior is not covered by tests.
- A current controller disappears in module mode due to a missing `[BelongsToModule]`.
- Signup topology is still not truly distributed.
- Entitlements is still too broad, but a full extraction is not the immediate blocker.

Do a small stabilization pass, then build Organization + CRM + Documents + Service Management as the first horizontal business foundation.

## 12. Evidence Appendix

### Important File Paths

| Area | Path |
|---|---|
| Startup | `SCRIPE-Backend/src/Host/API/Program.cs` |
| Module registration | `SCRIPE-Backend/src/Host/API/Extensions/ModuleRegistration.cs` |
| Controller filtering | `SCRIPE-Backend/src/Host/API/Extensions/ModuleControllerFeatureProvider.cs` |
| Gateway | `SCRIPE-Backend/src/Host/API/Extensions/GatewayConfiguration.cs` |
| Middleware | `SCRIPE-Backend/src/Host/API/Extensions/MiddlewarePipeline.cs` |
| Post-build checks | `SCRIPE-Backend/src/Host/API/Extensions/PostBuildInitialization.cs` |
| Signup runtime guard | `SCRIPE-Backend/src/Host/API/Filters/RequireSignupRuntimeAttribute.cs` |
| Signup saga | `SCRIPE-Backend/src/Host/API/Handlers/RegisterSelfServiceSagaHandler.cs` |
| Change plan saga | `SCRIPE-Backend/src/Host/API/Handlers/ChangePlanSagaHandler.cs` |
| Entitlements DbContext | `SCRIPE-Backend/src/Modules/Entitlements/Entitlements.Infrastructure/Persistence/EntitlementsDbContext.cs` |
| Plugin sandbox | `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/PluginHost/PluginSandbox.cs` |
| Plugin gateway | `SCRIPE-Backend/src/Modules/Plugins/Plugins.Infrastructure/PluginHost/Tier2PluginGateway.cs` |
| Marketplace payout handler | `SCRIPE-Backend/src/Modules/Marketplace/Marketplace.Application/Commands/ProcessPayoutCommandHandler.cs` |
| RabbitMQ placeholder | `SCRIPE-Backend/src/Core/Core.Infrastructure/Events/RabbitMqEventBus.cs` |
| Outbox processor | `SCRIPE-Backend/src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs` |

### Changed Files From Latest Backend Commit

Backend commit: `e6ad01f4 feat: implement modular architecture with runtime controller filtering and self-service signup capabilities`

Changed files:

- `Core.Application/Helpers/GeoIpApplicationHelper.cs`
- `Host/API/Controllers/Auth/SelfServiceSignupController.cs`
- `Host/API/Controllers/Plugins/PluginGatewayController.cs`
- `Host/API/Extensions/ModuleControllerFeatureProvider.cs`
- `Host/API/Extensions/ModuleRegistration.cs`
- `Host/API/Extensions/PostBuildInitialization.cs`
- `Host/API/Extensions/ServiceExtensions.cs`
- `Host/API/Filters/RequireSignupRuntimeAttribute.cs`
- `Host/API/Handlers/ChangePlanSagaHandler.cs`
- `Host/API/Handlers/RegisterSelfServiceSagaHandler.cs`
- `Host/API/appsettings.Oracle.example.json`
- `Host/API/appsettings.PostgreSQL.example.json`
- `Host/API/appsettings.example.json`
- `Entitlements.Domain/Entities/Invoice.cs`
- `Entitlements.Domain/Entities/TenantPlan.cs`
- `Entitlements.Domain/Entities/UserSubscription.cs`
- `Identity.Application/Queries/Signup/GetPricingContextQueryHandler.cs`
- `Identity.Application/Queries/Signup/GetPublicCategoriesQueryHandler.cs`
- `Identity.Application/Queries/Signup/GetPublicEditionsQueryHandler.cs`
- `Identity.Application/Commands/Signup/SignupCommands.cs`
- `Plugins.Infrastructure/PluginHost/PluginSandbox.cs`
- `Plugins.Infrastructure/PluginHost/Tier2PluginGateway.cs`

### Important Classes

| Class | Finding |
|---|---|
| `ModuleControllerFeatureProvider` | Now supports server-role controller mappings; no tests found. |
| `DynamicModuleName` | Lets a role activate multiple services; useful but blurs module vs server role. |
| `RequireSignupRuntimeAttribute` | Blocks signup when disabled or when current role lacks Entitlements; does not enforce true monolith/distributed-event safety. |
| `RegisterSelfServiceSagaCommandHandler` | Host-level cross-module saga; centralized but still in-process. |
| `ChangePlanSagaCommandHandler` | Same pattern for plan changes. |
| `PluginSandbox` | Rate limiting/metering only, explicitly not execution isolation. |
| `Tier2PluginGateway` | Remote HTTPS gateway with URL and header protections. |
| `ProcessPayoutCommandHandler` | Simulates payout success. |
| `RabbitMqEventBus` | Placeholder; falls back to in-process publishing. |

### Important Controllers

| Controller | Finding |
|---|---|
| `SelfServiceSignupController` | Tagged `Auth`; exposed by Identity/Auth roles; uses host saga. |
| `SignupCheckoutController` | Tagged `Entitlements` but route is `/auth/signup`; hidden from Identity/Auth role maps. |
| `TenantPaymentGatewaysController` | Missing `[BelongsToModule]`; removed in any `MODULE_NAME` runtime. |
| `AppFinancialsController` | Exposes marketplace purchases/payouts; payout processing is not real gateway payout. |
| `PluginGatewayController` | Forwards plugin requests through `IPluginGateway`; not process sandboxing. |

### Important Configs

| Config | Finding |
|---|---|
| `Architecture:Mode` | Controls YARP/gateway only. |
| `MODULE_NAME` | Controls DI service selection and MVC controller filtering. |
| `Architecture:ServerRoles` | Maps controller labels and services for server roles. |
| `ServiceDiscovery:Services` | YARP route targets. |
| `FeatureFlags:Modules.CRM/HRMS/Inventory` | Flags exist but modules do not. |
| `EventBus:Provider=RabbitMQ` | Not truly distributed because RabbitMQ bus falls back to in-process. |
| `appsettings.Production.json` | Contains real-looking secrets; values omitted. |
| `appsettings.local.json` | Contains real-looking secrets; values omitted. |

### Build And Test Results

| Command | Result |
|---|---|
| `dotnet build SCRIPE-Backend.sln --no-restore` | Passed, 0 warnings, 0 errors. |
| `dotnet test tests\Identity.Application.Tests\Identity.Application.Tests.csproj --no-build` | Passed: 28/28. |
| `dotnet test tests\Entitlements.Application.Tests\Entitlements.Application.Tests.csproj --no-build` | Passed: 121/121. |
| `dotnet test tests\Marketplace.Application.Tests\Marketplace.Application.Tests.csproj --no-build` | Passed: 2/2. |
| `dotnet test tests\Plugins.Application.Tests\Plugins.Application.Tests.csproj --no-build` | Passed: 4/4. |
| `dotnet test tests\API.IntegrationTests\API.IntegrationTests.csproj --no-build` | 79 passed, 30 failed because Docker/Testcontainers was unavailable or misconfigured. |

### Important Test Gaps

- No runtime-mode tests found for `MODULE_NAME`.
- No controller-exposure tests found.
- No test found for controllers missing `[BelongsToModule]`.
- No Gateway startup test found.
- No test found proving signup behavior in Identity/Auth role.
- No test found proving `Architecture:Mode=Microservice` does not accidentally map YARP on non-Gateway services.

### Important Risks

1. Real-looking secrets are tracked in production/local appsettings.
2. `TenantPaymentGatewaysController` disappears in module runtime.
3. Microservice eventing is still in-process.
4. Signup topology is internally inconsistent.
5. Entitlements remains a God Module.
6. Marketplace payout processing is simulated.
7. Plugin sandbox is not execution isolation.
8. Feature flags imply missing modules exist.
9. Gateway mode is not startup-tested.
10. Auth service registration for non-Identity module roles is unclear and untested.
