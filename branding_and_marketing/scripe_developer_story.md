# SCRIPE — The Complete Developer Story
> **The definitive, exhaustive guide for developers who build with SCRIPE.**
> This document covers every layer of the platform — from the CLI that generates your code, to the visual Studio dashboard, to the modular monolith architecture, to the enterprise frontend, to deployment and operations.
---
## Table of Contents
1. [What Is SCRIPE?](#what-is-scripe)
2. [The Developer Experience Vision](#the-developer-experience-vision)
3. [Repository Structure & Monorepo](#repository-structure--monorepo)
4. [The SCRIPE CLI — 110+ Commands](#the-scripe-cli--110-commands)
5. [SCRIPE Studio — Visual Developer Dashboard](#scripe-studio--visual-developer-dashboard)
6. [Backend Architecture Deep Dive](#backend-architecture-deep-dive)
7. [Frontend Architecture Deep Dive](#frontend-architecture-deep-dive)
8. [The Five Core Backend Modules](#the-five-core-backend-modules)
9. [Authentication System — Every Auth Method](#authentication-system--every-auth-method)
10. [Security Architecture](#security-architecture)
11. [Database & Migrations](#database--migrations)
12. [Background Jobs System](#background-jobs-system)
13. [Communication & Webhooks](#communication--webhooks)
14. [Customization & Theming Engine](#customization--theming-engine)
15. [Plugin Architecture](#plugin-architecture)
16. [Marketplace Ecosystem](#marketplace-ecosystem)
17. [Compliance & Data Governance (GDPR)](#compliance--data-governance-gdpr)
18. [Entitlements, Billing & Subscriptions](#entitlements-billing--subscriptions)
19. [Multi-Tenancy Deep Dive](#multi-tenancy-deep-dive)
20. [Testing Strategy](#testing-strategy)
21. [Deployment & DevOps](#deployment--devops)
22. [The Full Developer Workflow](#the-full-developer-workflow)
---
## 1. What Is SCRIPE?
SCRIPE is an **enterprise-grade modular monolith platform** that provides everything you need to build, launch, and scale multi-tenant SaaS applications. It is a complete technology stack:
| Layer | Technology | Purpose |
|---|---|---|
| **Backend** | .NET 10 + Clean Architecture (DDD, CQRS, AstraFlow) | Business logic, API, background jobs |
| **Frontend** | Next.js 16 + Modular Clean Architecture (MVVM) | Admin panel, user portal, documentation |
| **CLI** | Node.js-based (TypeScript) | Code generation, scaffolding, 110+ commands |
| **Studio** | Express + Socket.io + Next.js | Visual developer dashboard & real-time monitoring |
| **Database** | SQL Server / Oracle / PostgreSQL (switchable) | Multi-provider, multi-mode storage |
| **Cache** | Redis (with in-memory fallback) | Distributed caching, session storage |
| **Background Jobs** | Native / Hangfire / Quartz.NET (switchable) | Scheduled tasks, cleanup, reconciliation |
SCRIPE eliminates months of boilerplate by providing production-ready infrastructure for identity management, multi-tenancy, subscriptions, billing, compliance, plugins, and a marketplace — all out of the box.
---
## 2. The Developer Experience Vision
SCRIPE was designed with a single obsession: **developer productivity without sacrificing enterprise quality**.
### The Pain Points We Solve
| Traditional Approach | SCRIPE Approach |
|---|---|
| Spend 3-6 months building auth, tenancy, billing | Get it all day one with 5 battle-tested modules |
| Manually scaffold CRUD for every entity | `scripe new-feature Products Invoice -p "..."` generates full stack in seconds |
| Write migration files by hand | `scripe db add-migration` generates for all 3 DB providers automatically |
| No architecture enforcement | `scripe arch-check` runs 30 architectural compliance rules |
| Scattered documentation | Integrated docs portal with 7-language support |
| Manual locale management | `scripe validate-locales` ensures EN↔AR parity automatically |
| Complex deployment configs | `scripe docker up --monolith` or `scripe docker up --all` |
| No visual tooling | SCRIPE Studio gives you a real-time visual dashboard |
### The Zero-to-Production Promise
```bash
# 1. Clone & install (5 minutes)
git clone <repo>
scripe install
scripe restore
# 2. Generate a new module with full CRUD (30 seconds)
scripe new-module Products
# 3. Add features with properties (30 seconds each)
scripe new-feature Products Invoice -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"
# 4. Run migrations (10 seconds)
scripe db add-migration Initial -m Products
scripe db update -m Products
# 5. Build & verify (60 seconds)
scripe check
# 6. Start everything (10 seconds)
scripe dev all
# You now have a fully functional, multi-tenant, permission-gated, paginated,
# searchable, soft-deletable CRUD for Products/Invoices — with localization,
# audit trail, rate limiting, and caching — running in under 10 minutes.
```
---
## 3. Repository Structure & Monorepo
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
│   │   │       └── Controllers/       # Organized by domain area (11 controller groups)
│   │   │           ├── Auth/          # 13 auth controllers (every auth method)
│   │   │           ├── Identity/      # 7 controllers (admins, roles, users, etc.)
│   │   │           ├── Tenancy/       # 1 controller (massive — 656 lines)
│   │   │           ├── Entitlements/  # 27 controllers (billing, subscriptions, plans)
│   │   │           ├── Compliance/    # 7 controllers (GDPR, consent, DSR)
│   │   │           ├── Plugins/       # 6 controllers (catalog, gateway, webhooks)
│   │   │           ├── Marketplace/   # 6 controllers (apps, reviews, developers)
│   │   │           ├── System/        # 5 controllers (dashboard, menus, audit, recycle bin)
│   │   │           ├── Customization/ # 2 controllers (themes, branding)
│   │   │           ├── Communication/ # 4 controllers (emails, notifications, webhooks)
│   │   │           └── Media/         # 4 controllers (uploads, downloads, images)
│   │   └── Modules/                   # Domain modules (3-project pattern each)
│   │       ├── Identity/              # 35 entities — users, admins, roles, tenants
│   │       ├── Entitlements/          # 47 entities — editions, plans, subscriptions
│   │       ├── Compliance/            # 11 entities — GDPR, consent, data governance
│   │       ├── Plugins/               # 8 entities — plugin lifecycle, sandboxing
│   │       └── Marketplace/           # 13 entities — app store, reviews, payouts
│   └── tests/                         # Unit & integration tests
├── SCRIPE-Frontend/                   # Next.js 16 modular frontend
│   └── src/
│       ├── app/                       # Next.js App Router (route connectors)
│       ├── core/                      # Shared infrastructure (75+ UI components)
│       └── modules/                   # 20 frontend modules
│           ├── auth/                  # Login, registration, password reset
│           ├── identity/              # 9 sub-modules (admin, roles, tenants, etc.)
│           ├── entitlements/          # 15 sub-modules (editions, billing, Stripe, etc.)
│           ├── compliance/            # 7 sub-modules (consent, DSR, regulations, etc.)
│           ├── plugins/               # 5 sub-modules (catalog, installed, logs, etc.)
│           ├── marketplace/           # 6 sub-modules (listings, reviews, developers)
│           ├── customization/         # 5 sub-modules (branding, menus, studio, themes)
│           ├── monitoring/            # 4 sub-modules (analytics, audit, dashboard, security)
│           ├── messaging/             # 4 sub-modules (emails, templates, notifications, webhooks)
│           ├── profile/               # Admin profile management
│           ├── home/                  # Dashboard home page
│           ├── docs/                  # Technical & commercial documentation portal
│           ├── ecosystem/             # Recycle bin
│           ├── mock-accounting/       # Demo module: accounting
│           ├── mock-crm/              # Demo module: CRM
│           ├── mock-hrms/             # Demo module: HR management
│           ├── mock-inventory/        # Demo module: inventory
│           └── mock-payroll/          # Demo module: payroll
├── tools/
│   ├── scripe-cli/                    # Code generation CLI (v3.5, 110+ commands)
│   └── scripe-studio/                 # Visual developer dashboard
├── docs/                              # Legacy reference
└── scripe.config.json                 # Monorepo configuration
```
### Entity Count by Module
| Module | Domain Entities | Controllers | Frontend Sub-Modules |
|---|---|---|---|
| **Identity** | 35 | 7 + 13 (Auth) | 9 |
| **Entitlements** | 47 | 27 | 15 |
| **Compliance** | 11 | 7 | 7 |
| **Plugins** | 8 | 6 | 5 |
| **Marketplace** | 13 | 6 | 6 |
| **System/Core** | — | 5 + 4 (Media) + 4 (Comms) + 2 (Custom) | 4 + 5 + 4 |
| **TOTAL** | **114 entities** | **81 controllers** | **55+ sub-modules** |
---
## 4. The SCRIPE CLI — 110+ Commands
The SCRIPE CLI is the developer's Swiss Army knife. It generates code, manages databases, runs builds, enforces architecture, and handles deployment.
### Command Categories (14 categories, 110+ commands)
#### Module & Feature Lifecycle
```bash
scripe new-module <Name>                          # Full-stack module (backend + frontend)
scripe new-module <Name> --backend-only           # Backend only
scripe new-module <Name> --frontend-only          # Frontend only
scripe new-module <Name> --with-no-entity         # Bare skeleton (no default entity)
scripe new-module <Name> --dry-run                # Preview without creating files
scripe new-feature <Module> <Entity> -p "<props>" # Full CRUD entity with all layers
scripe remove-module <Module> --confirm           # Complete removal
scripe remove-feature <Module> <Entity> --confirm # Feature removal
```
**What `scripe new-module Products` auto-generates:**
- Backend: 3 projects (Domain, Application, Infrastructure)
- Default entity with full CRUD (commands, queries, handlers, DTOs, validators)
- EF Core DbContext + entity configuration
- Repository interface + implementation
- API controller with 5 endpoints (list, get, create, update, delete)
- Frontend: Sub-module with domain, data, and presentation layers
- DI container registration
- Locale files (EN + AR)
- Module registry entry
- API endpoint constants
- Permission constants
- Route page
- Docker compose service block
- Solution file references
- `Program.cs` module registration
**Property Syntax for `new-feature`:**
```
Name:Type[:modifier1][:modifier2]
Types:     string, int, long, decimal, double, float, bool, datetime, guid, FK:Entity, enum(Val1|Val2)
Modifiers: required, max(N), min(N), maxLength(N), minLength(N), email, url, default(V)
Nullable:  Type?
Array:     Type[]
```
#### Granular Code Generators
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
#### Database Commands
```bash
scripe db add-migration <Name> -m <Module>           # All 3 providers simultaneously
scripe db add-migration <Name> -m <Module> -p Oracle # Specific provider
scripe db update -m <Module>                         # Apply migrations (auto-detect provider)
scripe db update --all                               # All modules
scripe db remove-migration -m <Module>               # Remove last migration
scripe db seed                                       # Production data seeders
scripe db seed --dev -m Identity                     # Dev data for specific module
scripe db seed --reset                               # Truncate + re-seed
scripe db status --all                               # Migration status report
scripe db reset -m <Module> --confirm                # Drop + recreate (destructive)
scripe db backup --all                               # Backup all databases
```
#### Build & Development
```bash
scripe build backend          # dotnet build (MUST be 0 errors)
scripe build frontend         # pnpm run build (MUST compile)
scripe build all              # Both
scripe build cli              # Rebuild CLI after source changes
scripe dev frontend           # Start Next.js dev server + auto-open browser
scripe dev backend            # Start .NET dev server
scripe dev all                # Start both concurrently with labeled output
scripe start frontend         # Production mode
scripe start backend          # Production mode
scripe start all              # Both production + auto-open browser
scripe start all --published  # From pre-compiled DLLs (fastest startup)
```
#### Code Quality & Architecture Enforcement
```bash
scripe lint                    # ESLint + dotnet format
scripe lint frontend --fix     # Auto-fix lint issues
scripe format                  # Prettier + dotnet format
scripe format --check          # Verify-only (CI mode)
scripe validate-locales        # EN↔AR parity check
scripe validate-locales --docs # Include 7-language docs
scripe check                   # Full gate: lint + format + build + test + locales
scripe check --quick           # Skip tests
scripe check --fix             # Auto-fix then verify
scripe analyze frontend        # Bundle size analysis
scripe arch-check              # 30-rule architecture compliance audit
scripe arch-check --json       # JSON output for CI (exit 1 on critical violations)
scripe arch-check --export docx -o ./reports/  # Export branded DOCX report
```
#### Studio
```bash
scripe studio                  # Launch visual dashboard (production mode)
scripe studio --dev            # Hot-reload mode for development
scripe studio build            # Build without starting
```
#### Docker Management
```bash
scripe docker up               # Start default compose
scripe docker up redis rabbitmq # Specific services
scripe docker up --monolith    # Monolith compose file
scripe docker up --all         # Merge all compose files
scripe docker down -v          # Stop + remove volumes
scripe docker build --no-cache # Force rebuild all images
scripe docker logs -f gateway  # Follow specific service logs
scripe docker status           # Container health table
```
#### Package Management
```bash
scripe add frontend <packages...>                     # pnpm add
scripe add frontend <packages...> -D                  # Dev dependency
scripe add backend <packages...> -m Identity          # dotnet add package
scripe add backend <packages...> -m Identity -l Domain # Target specific layer
scripe remove-pkg frontend <packages...>
scripe outdated                                       # Check all outdated
scripe deps frontend                                  # Dependency list
scripe deps backend -m Identity --tree                # Dependency tree
```
#### Environment & Security
```bash
scripe env init              # Copy .env.example → .env
scripe env validate          # Check completeness
scripe secrets generate      # Generate JWT + AES + Refresh secrets
scripe secrets generate --apply  # Write to appsettings.json
scripe audit                 # Vulnerability scan
scripe audit frontend --fix  # Auto-fix frontend vulnerabilities
```
#### Testing & E2E
```bash
scripe test backend                    # All .NET tests
scripe test frontend --coverage        # Frontend with coverage
scripe e2e                             # Playwright E2E
scripe e2e --headed                    # Visible browser
scripe e2e --ui                        # Playwright UI mode
scripe storybook                       # Start Storybook
```
#### Diagnostics
```bash
scripe info                  # Platform dashboard
scripe doctor                # Prerequisite check
scripe doctor --full         # Include connectivity + build checks
scripe list modules          # Discover all modules
scripe list features Identity # Features in a module
scripe list routes           # All Next.js routes
scripe list permissions      # Permission constants
scripe list endpoints        # API endpoints
scripe list events           # Domain events
scripe list bg-jobs          # Background jobs
scripe clean                 # Remove build artifacts
scripe clean --deep          # Also node_modules
```
#### Localization
```bash
scripe validate-locales --fix    # Add missing keys with [MISSING] placeholder
scripe locale add fr             # Scaffold new language files
scripe locale add de --docs      # Including docs pages
scripe locale sync               # Sync missing keys across languages
scripe locale sync -m Identity   # Sync specific module
```
#### Release & Rebranding
```bash
scripe release patch               # Bump patch version
scripe release minor --tag         # Bump + git tag + push
scripe rebrand --name "NewBrand" --dry-run  # Preview rebrand
scripe rebrand --name "NewBrand" --confirm  # Execute rebrand
```
#### API Sync
```bash
scripe sync-api <swagger-url> -m <module>  # Swagger → TypeScript client
```
---
## 5. SCRIPE Studio — Visual Developer Dashboard
SCRIPE Studio is a **real-time visual developer dashboard** built with Express, Socket.io, and Next.js. It provides:
### Capabilities
| Feature | Description |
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
### Running Studio
```bash
scripe studio              # Production mode
scripe studio --dev        # Development mode with hot-reload
scripe studio --port 4300  # Custom UI port (default: 4200)
```
---
## 6. Backend Architecture Deep Dive
### Clean Architecture — The 3-Project Module Pattern
Every backend module follows the exact same structure — no exceptions:
```
src/Modules/{Module}/
├── {Module}.Domain/              # Innermost layer — ZERO dependencies
│   ├── Entities/                 # Domain entities (inherit AuditableEntity)
│   ├── Enums/                    # Domain enumerations
│   ├── Events/                   # Domain events (AstraFlow INotification)
│   ├── Interfaces/               # Repository interfaces (I{Entity}Repository)
│   ├── Specifications/           # Ardalis.Specification search specs
│   └── ValueObjects/             # Value objects
│
├── {Module}.Application/         # Middle layer — depends on Domain
│   ├── Commands/{Feature}/       # Write operations (ICommand<Result<T>>)
│   ├── Queries/{Feature}/        # Read operations (IQuery<T>)
│   ├── DTOs/{Feature}/           # Request/Response DTOs
│   ├── Mapping/                  # AstraFlow Mapper profiles
│   ├── Validators/               # FluentValidation rules
│   ├── Services/                 # Application services
│   └── DependencyInjection.cs    # AstraFlow + Mapper registration
│
└── {Module}.Infrastructure/      # Outermost layer — depends on Application + Domain
    ├── Persistence/
    │   ├── {Module}DbContext.cs   # EF Core DbContext
    │   ├── EntityConfigurations/  # Fluent API configurations
    │   └── Repositories/         # Repository implementations
    ├── BackgroundJobs/           # IAutoRegisteredJob implementations
    ├── Migrations/               # EF Core migrations (3 provider subfolders)
    │   ├── SqlServer/
    │   ├── Oracle/
    │   └── PostgreSql/
    └── DependencyInjection.cs    # DbContext + Repository + Job DI
```
### The AstraFlow Pipeline — Every Request's Journey
Every command or query passes through these pipeline behaviors **in exact order**:
```
1. UnhandledExceptionBehavior   → Global exception catching (no stack trace leaks)
2. ValidationBehavior           → FluentValidation (auto-400 with structured errors)
3. AuthorizationBehavior        → Permission & role checks ([PermissionRequired])
4. FeatureCheckBehavior         → Edition/entitlement gating (IRequireFeature)
5. CachingBehavior              → Redis cache read (skip handler if cached)
6. AuditBehavior                → Mutation audit logging
7. Handler                      → Your actual business logic
```
### CQRS Pattern — Commands & Queries
**Commands** (write operations):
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
**Queries** (read operations):
```csharp
public record GetInvoicesQuery(int Page, int PageSize, string? Search) 
    : IQuery<PagedResult<InvoiceListResponse>>;
```
### Entity Hierarchy
```
BaseEntity (Id: Guid)
  └── AuditableEntity
        ├── CreatedBy, CreatedAt
        ├── UpdatedBy, UpdatedAt
        ├── DeletedBy, DeletedAt, IsDeleted (soft delete)
        └── RowVersion (optimistic concurrency)
              └── Your Entity
```
### Result Pattern — No Exceptions for Business Logic
```csharp
// Every handler returns Result<T>
if (entity == null)
    return Result<EntityResponse>.Fail("Entity not found");
if (!isValid)
    return Result<Guid>.Fail("Validation failed");
return Result<Guid>.Success(entity.Id);
```
### DTO Conventions
| DTO Pattern | Used For | Example |
|---|---|---|
| `{Entity}Response` | Full detail response (GET by ID) | `InvoiceResponse` |
| `{Entity}ListResponse` | Lightweight list item (GET paginated) | `InvoiceListResponse` |
| `Create{Entity}Request` | Input for creation (POST) | `CreateInvoiceRequest` |
| `Update{Entity}Request` | Input for update (PUT) + RowVersion | `UpdateInvoiceRequest` |
### API Conventions
| Convention | Implementation |
|---|---|
| **Versioning** | URL-based: `/api/v1/{endpoint}` (default v1, auto-applied) |
| **Serialization** | `System.Text.Json`, camelCase, ignore null, enums as strings |
| **ID Encryption** | All entity IDs are AES-encrypted in API transit |
| **ETag Caching** | GET responses include `ETag`; `If-None-Match` → 304 |
| **Pagination Guard** | `pageSize = Math.Min(pageSize, 100)` on every list endpoint |
| **Rate Limiting** | per-user (100/min), login (10/5min), global (1000/min per IP) |
| **CSRF** | Double-submit cookie pattern on all mutations |
| **Replay Protection** | `X-Request-Timestamp` + `X-Request-Nonce` headers |
| **Soft Delete** | `IsDeleted` + `DeletedAt` — NEVER hard delete |
| **Optimistic Concurrency** | `RowVersion` on all update requests |
---
## 7. Frontend Architecture Deep Dive
### Modular Clean Architecture (MVVM)
```
src/modules/{module}/{sub-module}/
├── index.ts                      # Barrel exports
├── locales/                      # Sub-module-owned translations (EN + AR)
│   ├── {sub-module}.en.ts
│   ├── {sub-module}.ar.ts
│   └── index.ts
└── src/
    ├── domain/
    │   ├── entities/              # Domain entities (class with getter + copyWith)
    │   └── interfaces/            # Repository & service interfaces
    ├── data/
    │   ├── models/                # API DTOs (raw API shapes)
    │   ├── services/              # HTTP calls via IApiService
    │   ├── repositories/          # Service + Mapper → Entity
    │   └── mappers/               # DTO ↔ Entity conversion
    └── presentation/
        ├── viewmodels/            # React hooks (useCrudViewModel)
        ├── views/                 # Page components (~200 lines max)
        ├── components/            # Feature-specific components
        └── schemas/               # Form validation schemas
```
### Strict Data Flow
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
### DI Container Pattern
Every module has a central DI container (`di.ts`) that wires all sub-module services:
```typescript
export const systemContainer = {
  get myRepository() { return getSystemContainer().myRepository; },
};
// Consumed in viewmodels:
export function useMyViewModel() {
  const { myRepository } = systemContainer;
  // ...
}
```
### State Management — Dual Store Strategy
| Store Type | Library | Purpose |
|---|---|---|
| **Client State** | Zustand | Auth, UI preferences, toast, tenant context |
| **Server State** | TanStack Query v5 | API data, caching, refetch, pagination |
**Rule:** NEVER put API responses in Zustand — always use TanStack Query.
### UI Component System — 75+ Components
75+ Shadcn/ui-based components at `@core/ui/{name}`:
- Input, Button, Select, Textarea, Card, Dialog, Badge, Checkbox, Label, Tabs, Tooltip, Popover, Avatar, Breadcrumb, Table, DataTable, PasswordInput, and 60+ more.
**Mandate:** NEVER use native HTML form elements (`<input>`, `<button>`, `<select>`). ALWAYS use `@core/ui/*` components.
### Localization — Eager-Loaded, Zero Flash
- **Core kernel** (`core/locales/`): ~1,156 shared keys — eagerly loaded
- **Module registry** (`module-registry.ts`): Eagerly imports ALL module locales at build time (~568KB)
- **Sub-module locales**: Feature-specific keys, co-located with code
- **Docs module**: Separate i18n system with 7 languages (EN, AR, FR, RU, ZH, ES, DE) + lazy-loading per page
- EN and AR MUST have identical key structure
- All AR files use native UTF-8 (no `\uXXXX` escapes)
---
## 8. The Five Core Backend Modules
### Module 1: Identity (35 Entities)
The Identity module is the heart of the platform. It manages everything about who can access what.
**Entities:**
- `Admin` — Platform/tenant administrators (username, email, password, 2FA, lockout, avatar, status)
- `AdminPasskey` — WebAuthn/FIDO2 passkey credentials
- `AdminRole` — Many-to-many: admin ↔ role assignment
- `AdminUserGroup` — Many-to-many: admin ↔ user group
- `AdminWorkspacePin` — Pinned workspace bookmarks
- `DashboardPreset` — Saved dashboard configurations
- `ExternalLogin` — OAuth/OIDC linked accounts (Google, Facebook, Apple, Microsoft)
- `IdentityProvider` — SSO identity provider configuration (OIDC, SAML)
- `LoginTheme` — Customizable login page themes (colors, images, layout)
- `LoginThemePurchase` — Theme marketplace purchases
- `MenuItem` — Configurable sidebar navigation items
- `MenuOverrideScope` — Per-tenant/per-role menu overrides
- `OAuthApplication` — OAuth2 client applications (client credentials, authorization code)
- `OtpCode` — One-time password codes (email/phone verification, password reset)
- `Permission` — Granular permissions (module.resource.action format)
- `QrLoginSession` — Cross-device QR code sign-in sessions
- `RefreshToken` — JWT refresh tokens (device info, IP, expiry)
- `Role` — RBAC roles with permission sets
- `RoleMenuItem` — Per-role menu visibility configuration
- `RolePermission` — Many-to-many: role ↔ permission
- `SettingsAuditLog` — Audit trail for system settings changes
- `SystemSettings` — Global platform configuration
- `Tenant` — Organization/workspace (hierarchical parent-child)
- `TenantDomain` — Custom domains per tenant
- `TenantMenuOverride` — Per-tenant menu customization
- `TenantPermission` — Available permissions per tenant (subset of system permissions)
- `TenantSettings` — Per-tenant configuration (branding, security, password policies, customization)
- `TenantThemeFavorite` — Favorited login themes
- `ThemeApplyLog` — Theme application history
- `User` — End users (clients of tenants)
- `UserGroup` — User group containers (with restrictions)
- `UserGroupRestriction` — IP, time, location-based access restrictions
- `UserGroupRole` — Many-to-many: user group ↔ role
- `WebAuthnChallenge` — WebAuthn challenge storage
- `Workspace` — Admin workspace contexts
### Module 2: Entitlements (47 Entities)
The Entitlements module handles everything about what tenants can do and how they pay for it.
**Core Entities:**
- `Edition` — Product tier (Free, Starter, Pro, Enterprise) with feature sets
- `EditionFeature` — Feature ↔ edition mapping with values
- `EditionPrice` — Multi-currency pricing per edition
- `EditionPromotion` — Time-limited promotional offers
- `EditionVersion` — Version tracking for edition changes
- `Feature` — Platform features with value types (boolean, numeric, string)
- `FeatureValueType` — Feature value type definitions
- `TenantFeatureDefinition` — Tenant-specific feature definitions
- `TenantFeatureOverride` — Per-tenant feature value overrides
**Plan System (Tenant-Facing):**
- `TenantPlan` — Reseller plans created by tenants for their users
- `TenantPlanFeature` — Features included in tenant plans
- `TenantPlanPrice` — Multi-currency tenant plan pricing
- `TenantPlanPromotion` — Tenant-level promotions
- `TenantPlanVersion` — Version tracking for tenant plans
**Subscription System:**
- `TenantSubscription` — Platform → tenant subscriptions (active, trial, expired)
- `UserSubscription` — Tenant → end-user subscriptions
- `SubscriptionStatus`, `SubscriptionType` — Status/type enums
- `QuotaCounter` — Usage tracking for quota-based features
**Billing & Payments:**
- `Invoice` — Subscription invoices
- `InvoiceLineItem` — Invoice line item details
- `InvoiceStatus` — Invoice lifecycle states
- `BillingCycle` — Billing period definitions
- `PaymentTransaction` — Payment records
- `TransactionStatus` — Payment states
**Payment Gateway Integration:**
- `TenantPaymentGateway` — Per-tenant payment gateway config
- `TenantStripeAccount` — Stripe Connect accounts
- `ConnectPlatformSettings` — Platform Stripe settings
- `GatewayPriceMapping` — Price ID mappings across gateways
- `PaymentGatewayType` — Supported gateways (Stripe, PayPal, Paymob)
**Commission System:**
- `PlatformCommission` — Commission rules per edition/plan
- `CommissionLedgerEntry` — Commission calculation ledger
- `CommissionInvoice` — Commission invoicing
- `CommissionEnums` — Commission types
**Analytics & Monitoring:**
- `AnalyticsSnapshot` — Periodic metrics snapshots (MRR, ARR, churn)
- `AnalyticsReportPreference` — Saved report configurations
- `TrialSnapshot` — Trial conversion tracking
- `TrialNotification` — Trial expiry notifications
- `DunningNotification` — Failed payment retry notifications
**Rollout & Behavior:**
- `RolloutEnums` — Feature rollout stages
- `ExpiryBehavior` — Post-expiry behavior config
- `OverflowPolicy` — Quota overflow handling
- `OverrideCostAdjustment` — Override cost impact tracking
### Module 3: Compliance (11 Entities)
Full GDPR/data governance compliance built in.
- `RegulationProfile` — Regulation definitions (GDPR, CCPA, HIPAA — configurable)
- `ConsentPurpose` — Data processing purposes (marketing, analytics, essential, etc.)
- `ConsentRecord` — Individual consent given/withdrawn records
- `ConsentSnapshot` — Point-in-time consent state snapshots
- `DataInventoryItem` — Data inventory tracking (what data, where, why)
- `DataSubjectRequest` — DSR management (access, rectification, erasure, portability)
- `DsrModuleExecution` — Per-module DSR execution tracking
- `DsrStatusHistory` — DSR lifecycle audit trail
- `RetentionPolicy` — Data retention rules per category
- `RetentionExecution` — Retention policy execution logs
- `ComplianceReport` — Generated compliance reports
### Module 4: Plugins (8 Entities)
Extensible plugin system with sandboxing and lifecycle management.
- `PluginDefinition` — Plugin metadata (name, version, capabilities, scope)
- `PluginVersion` — Version history
- `PluginInstallation` — Per-tenant installation tracking
- `PluginApiKey` — Plugin-specific API keys
- `PluginDataStore` — Sandboxed key-value storage per plugin
- `PluginPermissionGrant` — Permission grants for installed plugins
- `PluginExecutionLog` — Execution audit trail
- `PluginWebhookSubscription` — Plugin webhook subscriptions
### Module 5: Marketplace (13 Entities)
Full app marketplace with developer portal, review system, and financials.
- `DeveloperProfile` — Developer/publisher profiles
- `AppListing` — Marketplace app listings (description, screenshots, pricing)
- `AppScreenshot` — App listing screenshots
- `AppCategory` — Category taxonomy
- `AppCategoryMapping` — Many-to-many: app ↔ category
- `AppSubmission` — App review/approval submissions
- `AppReview` — User reviews and ratings
- `AppReviewReply` — Developer replies to reviews
- `AppReviewTask` — Review moderation tasks
- `AppPricing` — App pricing models (free, paid, subscription, freemium)
- `AppPurchase` — Purchase records
- `AppInstallCount` — Install tracking per tenant
- `DeveloperPayout` — Developer payment disbursements
---
## 9. Authentication System — Every Auth Method
SCRIPE supports **9 authentication methods**, each with its own controller:
| Auth Method | Controller | Description |
|---|---|---|
| **Password Login** | `AdminAuthController` / `UserAuthController` | Traditional email/username + password |
| **Two-Factor Authentication (2FA)** | Integrated in Auth controllers | TOTP-based with QR code setup + backup codes |
| **WebAuthn/FIDO2 Passkeys** | `PasskeyController` | Passwordless biometric authentication |
| **QR Code Cross-Device Login** | `QrLoginController` | Scan QR on mobile to login on desktop |
| **Magic Link** | `MagicLinkController` | Email-based passwordless sign-in |
| **Phone OTP** | `PhoneOtpLoginController` | SMS-based one-time password login |
| **OAuth2/OpenID Connect** | `OidcClientController` / `OidcServerController` | SSO via external providers (Google, Microsoft, etc.) |
| **SAML 2.0** | `SamlClientController` / `SamlServerController` | Enterprise SSO (ADFS, Okta, etc.) |
| **Self-Service Signup** | `SelfServiceSignupController` | Tenant self-registration with email OTP verification |
### Self-Service Tenant Signup Flow
```
1. GET  /auth/signup/editions        → View available plans
2. POST /auth/signup/send-otp        → Send email verification code
3. POST /auth/signup/verify-otp      → Verify code, get signed token
4. GET  /auth/signup/check-subdomain → Check subdomain availability
5. POST /auth/signup/register        → Create tenant + admin + subscription + JWT
```
### Admin Authentication Features
- Login with workspace discovery (multi-tenant email lookup)
- JWT access + refresh tokens (httpOnly cookie for refresh)
- Session management (list, revoke individual, revoke all)
- Security activity log
- Admin impersonation (with permission: `admins.impersonate`)
- Stop impersonation (restore original session)
- External account linking (link/unlink OAuth providers)
- Password reset via email OTP
- Account setup via secure link
---
## 10. Security Architecture
| Feature | Implementation |
|---|---|
| **RBAC** | Dynamic permission-based: `[PermissionRequired("module.resource.action")]` |
| **ID Encryption** | AES encryption of all entity IDs in API transit |
| **CSRF Protection** | Double-submit cookie pattern on all mutations |
| **Replay Protection** | Nonce + timestamp headers validated per request |
| **Rate Limiting** | Per-user (100/min), Login (10/5min), Global (1000/min/IP) |
| **Password Policy** | Configurable per tenant: min length, uppercase, number, special, expiry |
| **Account Lockout** | Configurable threshold + duration per tenant |
| **Soft Delete** | All entities — never hard delete |
| **Optimistic Concurrency** | `RowVersion` on all entities |
| **Audit Trail** | Full mutation logging (who, what, when, from where) |
| **Field-Level Security** | `[FieldProjection]` restricts visible fields per role |
| **ETag Caching** | Reduces bandwidth for unchanged data |
---
## 11. Database & Migrations
### Three Database Providers — Config-Only Switching
```json
// appsettings.json
{ "Database": { "Provider": "SqlServer" } }   // or "Oracle" or "PostgreSql"
```
No code changes needed. Provider differences handled automatically:
| Feature | SQL Server | Oracle | PostgreSQL |
|---|---|---|---|
| Bool type | `bit` | `NUMBER(1)` | `boolean` |
| GUID type | `uniqueidentifier` | `RAW(16)` | `uuid` |
| DateTime | `datetime2` | `TIMESTAMP` | `timestamp` |
| Naming | PascalCase | UPPERCASE | snake_case |
### Two Database Modes
| Mode | Description | Use Case |
|---|---|---|
| **Single** (default) | All modules share one database | Development, small deployments |
| **Multi** | Each module gets its own database | Production, microservice-ready |
### Migration Workflow
```bash
# 1. Make entity changes in Domain layer
# 2. Generate migrations (auto-creates for all 3 providers)
scripe db add-migration AddInvoiceAmount -m Products
# 3. Apply migrations
scripe db update -m Products
# 4. Verify
scripe db status --all
```
---
## 12. Background Jobs System
### Provider-Agnostic Architecture
```json
// Switch provider in appsettings.json — no code changes
{ "BackgroundJobs": { "Provider": "Native" } }   // or "Hangfire" or "Quartz"
```
### Creating a Job
```csharp
public class MyCleanupJob(IMyRepo repo, ILogger<MyCleanupJob> logger) : IAutoRegisteredJob
{
    public string JobId => "products-cleanup";
    public string CronExpression => "0 3 * * *";  // Daily at 3 AM
    
    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        // Your job logic
    }
}
```
Register in DI (**BOTH lines required**):
```csharp
services.AddScoped<MyCleanupJob>();
services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<MyCleanupJob>());
```
### Built-In Jobs
| Job | Schedule | Purpose |
|---|---|---|
| `SoftDeleteCleanupJob` | Daily 3:00 AM | Permanently delete items after 30 days |
| `TrialReconciliationJob` | Daily 2:00 AM | Expire trial subscriptions |
| `QrSessionCleanupJob` | Every 5 min | Clean up expired QR login sessions |
---
## 13. Communication & Webhooks
### Email System
- Template-based email composition
- Multi-language email templates
- SMTP configuration per tenant
- Email sending with retry and tracking
### Notification System
- Real-time notifications
- Read/unread tracking
- Bulk notification management
- Push notification support
### Webhook System
- Outbound webhook management
- Event type subscriptions
- Delivery tracking with retry
- Payload signing for verification
### Message Templates
- CRUD for reusable message templates
- Variable interpolation
- Multi-language support
- Template versioning
---
## 14. Customization & Theming Engine
### Platform Customization
- **Login Page Branding** — Custom logo, colors, headlines, subtitles, background images
- **Dashboard Themes** — Custom color schemes and layouts
- **Menu Configuration** — Customizable sidebar navigation per role/tenant
- **Theme Marketplace** — Purchase and apply pre-built login themes
### Per-Tenant Customization
- Custom domains (with DNS verification)
- Logo upload
- Primary/secondary colors
- Favicon
- Custom login text
- Terms of service / privacy policy URLs
- Draft → Live settings publishing workflow
### Customization Studio (Visual Editor)
- Real-time visual editor for branding
- Live preview of login pages
- Color picker integration
- Layout configuration
- Slot-based customization system
---
## 15. Plugin Architecture
### Plugin Lifecycle
1. **Definition** → Developer creates plugin definition with capabilities
2. **Submission** → Submit to marketplace for review
3. **Installation** → Per-tenant installation with permission grants
4. **Execution** → Plugin runs with sandboxed permissions
5. **Data Store** → Isolated key-value storage per plugin
6. **Webhooks** → Event subscriptions for real-time integration
### Plugin Gateway
- Proxy for plugin API calls
- Authentication via plugin API keys
- Context injection (tenant, user)
- Rate limiting per plugin
- Execution logging
---
## 16. Marketplace Ecosystem
### Developer Portal
- Developer profile management
- App listing creation with screenshots
- App submission for review
- Financial dashboard with payout tracking
### App Catalog
- Browse apps by category
- Search and filter
- Detailed app pages with screenshots
- Pricing display (free, paid, subscription, freemium)
### Review System
- User reviews and ratings
- Developer reply capability
- Review moderation tasks
- Star rating aggregation
### Financial System
- App purchase tracking
- Developer payout management
- Commission calculation
- Revenue reporting
---
## 17. Compliance & Data Governance (GDPR)
### Regulation Profiles
- Define regulation rules (GDPR, CCPA, HIPAA, or custom)
- Configurable compliance requirements
- Region-based application
### Consent Management
- Define consent purposes (marketing, analytics, essential, etc.)
- Track individual consent records (given/withdrawn with timestamp)
- Point-in-time consent snapshots for audit
### Data Subject Requests (DSR)
- Handle access, rectification, erasure, and portability requests
- Per-module execution tracking
- Full status history audit trail
- Automated deadline tracking
### Data Inventory
- Track what personal data exists, where, and why
- Data classification and categorization
- Legal basis documentation
### Retention Policies
- Define retention rules per data category
- Automated retention execution
- Execution logging and verification
### Compliance Reports
- Generate compliance reports on demand
- Export for auditor review
---
## 18. Entitlements, Billing & Subscriptions
### Two-Level Subscription Architecture
```
Platform → Tenant (via Editions)
Tenant → End Users (via Tenant Plans)
```
### Edition Management
- Create editions (Free, Starter, Pro, Enterprise)
- Assign features with values (boolean, numeric, string)
- Multi-currency pricing
- Version tracking
- Promotional campaigns
### Feature Resolution Chain
```
TenantFeatureOverride → EditionFeature → Feature.DefaultValue
```
| ValueType | Merge Rule (multi-subscription) |
|---|---|
| Boolean | OR — `true` wins |
| Numeric | MAX — highest wins, -1 = unlimited |
| String | First subscription wins |
### Payment Gateways
- **Stripe** — Full integration with Stripe Connect
- **PayPal** — Webhook-based integration
- **Paymob** — Regional payment processing
- Per-tenant gateway configuration
- Commission tracking and ledger
### Billing Features
- Automated invoicing
- Dunning notifications (failed payment retries)
- Trial management with expiry notifications
- MRR/ARR analytics
- Revenue dashboards with export (CSV/Excel/PDF)
---
## 19. Multi-Tenancy Deep Dive
### Hierarchical Tenant Model
- Parent-child tenant relationships
- Cascade operations (delete, permission propagation)
- Permission inheritance control
- Data scope isolation
### Tenant Settings
| Setting Category | Examples |
|---|---|
| **Security** | Password policy, lockout threshold, 2FA requirement |
| **Branding** | Logo, colors, favicon, login page text |
| **Limits** | Max admins, max roles, max sub-tenants |
| **Audit** | Retention days, enabled/disabled |
| **Identity** | Identity provider mode (password-only, SSO, mixed) |
| **Customization** | Dashboard theme, allowed layouts, admin theme override |
### Module Registration (Monolith → Microservice)
```
MODULE_NAME=""        → All modules (monolith mode)
MODULE_NAME="Gateway" → YARP proxy only
MODULE_NAME="Identity" → Single module (microservice mode)
```
---
## 20. Testing Strategy
```bash
scripe test backend                    # .NET unit + integration tests
scripe test frontend --coverage        # Frontend with coverage report
scripe test all                        # Everything
scripe e2e                             # Playwright end-to-end tests
scripe e2e --headed                    # With visible browser
scripe e2e --ui                        # Playwright interactive UI
scripe storybook                       # Component visual testing
```
---
## 21. Deployment & DevOps
### Docker Compose
```bash
scripe docker up                       # Start default stack
scripe docker up --monolith            # Monolith configuration
scripe docker up --all                 # All compose files merged
scripe docker build --no-cache         # Force rebuild
scripe docker status                   # Health check all containers
```
### Health Checks
| Endpoint | Purpose |
|---|---|
| `/health` | Liveness probe (process alive) |
| `/health/ready` | Readiness probe (DB, Redis, external services) |
### Monitoring
```bash
scripe health                          # Check /health endpoint
scripe health --ready                  # Check readiness
scripe health --watch                  # Live polling every 5s
scripe logs backend --level Error      # Filtered log tailing
```
### Production Checklist
- Change `Jwt.Secret` to unique 256-bit key
- Change `IdEncryption.Key` to unique AES key
- Set production database connection strings
- Enable Redis caching
- Configure CORS for production domain
- Disable Swagger
- Configure HTTPS/TLS
- Set rate limiting values
- Run migrations: `scripe db update --all`
- Verify health checks
---
## 22. The Full Developer Workflow
### Adding a New Feature End-to-End
```bash
# 1. Generate the module/feature
scripe new-feature Products Invoice -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"
# 2. Add migration
scripe db add-migration AddInvoice -m Products
# 3. Apply migration
scripe db update -m Products
# 4. Build to verify (MANDATORY — never skip)
scripe build backend
scripe build frontend
# 5. Validate locales
scripe validate-locales
# 6. Architecture check
scripe arch-check
# 7. Run full quality gate
scripe check
# 8. Start development
scripe dev all
# 9. Launch studio for monitoring
scripe studio --dev
```
### Mandatory Post-Change Workflow
```bash
# After ANY code change, always run:
scripe check          # Full gate: lint + format + build + test + locales
# Or at minimum:
scripe build backend  # MUST be 0 errors
scripe build frontend # MUST compile
```
---
## Summary — SCRIPE by the Numbers
| Metric | Count |
|---|---|
| Backend Modules | 5 |
| Domain Entities | 114 |
| API Controllers | 81 |
| Frontend Sub-Modules | 55+ |
| UI Components | 75+ |
| CLI Commands | 110+ |
| Authentication Methods | 9 |
| Database Providers | 3 |
| Job Providers | 3 |
| Languages Supported | 7 (EN, AR, FR, RU, ZH, ES, DE) |
| Architecture Rules (arch-check) | 30 |
| Core Locale Keys | ~1,156 |
---
*SCRIPE — Where enterprise meets developer experience. Build once, scale everywhere.*