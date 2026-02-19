# Phase 6: Documentation — World-Class Overhaul

> **Effort**: ~8 days · **35 new pages** · **46 enhancements** · **7 locale files**
>
> *Goal: Unify all documentation into a single, searchable, multilingual docs portal. Make NEXORA documentation best-in-class.*

---

## Master Dashboard

| Section | New Pages | Enhance Existing | Status | Days |
|---------|-----------|-----------------|--------|------|
| Distributed Systems | 6 | — | ⬜ | 1.5 |
| Deployment | 5 | — | ⬜ | 1 |
| CLI Reference | 5 | — | ⬜ | 1 |
| Architecture Modes | 4 | — | ⬜ | 0.5 |
| Localization | 2 | — | ⬜ | 0.5 |
| Testing | 4 | — | ⬜ | 0.5 |
| Troubleshooting | 3 | — | ⬜ | 0.5 |
| Notifications | 2 | — | ⬜ | 0.5 |
| Additional | 4 | — | ⬜ | 0.5 |
| Enhance Existing | — | 46 | ⬜ | 2 |
| **Σ** | **35** | **46** | | **~8 days** |

---

## Problem Statement

Two disconnected doc systems exist today:

| System | Location | Pages | In Portal? |
|--------|----------|-------|------------|
| Backend markdown | `NEXORA-Backend/docs/` | 40 files | ❌ No |
| Frontend portal | `NEXORA-Frontend/src/modules/docs/src/data/content/` | 26 content files | ✅ Yes |

**Solution**: Bring ALL documentation into the frontend portal's content system using the `registerPage()` pattern, ensuring everything is searchable, navigable, and multilingual from one place.

---

## Current Portal Inventory

### Existing Content Files (26 total)

| Category | Slug | Content File | Pages |
|----------|------|-------------|-------|
| **Get Started** | `get-started/overview` | `get-started/overview.ts` | 4 pages |
| | `get-started/prerequisites` | `get-started/prerequisites.ts` | |
| | `get-started/quick-start` | `get-started/quick-start.ts` | |
| | `get-started/project-structure` | `get-started/project-structure.ts` | |
| **Tutorials** | `tutorials/first-backend-module` | `tutorials/first-backend-module.ts` | 8 pages |
| | `tutorials/first-frontend-module` | `tutorials/first-frontend-module.ts` | |
| | `tutorials/add-entity` | `tutorials/add-entity.ts` | |
| | `tutorials/add-command` | `tutorials/add-command.ts` | |
| | `tutorials/add-query` | `tutorials/add-query.ts` | |
| | `tutorials/add-permissions` | `tutorials/add-permissions.ts` | |
| | `tutorials/add-api-endpoint` | `tutorials/add-api-endpoint.ts` | |
| | `tutorials/api-integration` | `tutorials/api-integration.ts` | |
| **Architecture** | `architecture/overview` | `architecture/overview.ts` | 8 pages |
| | `architecture/backend` | `architecture/backend.ts` | |
| | `architecture/frontend` | `architecture/frontend.ts` | |
| | `architecture/cqrs` | `architecture/cqrs.ts` | |
| | `architecture/modules` | `architecture/modules.ts` | |
| | `architecture/solid-pattern` | `architecture/solid-pattern.ts` | |
| | `architecture/state-management` | `architecture/state-management.ts` | |
| | `architecture/data-flow` | `architecture/data-flow.ts` | |
| **Features** | `features/*` | `features/index.ts` | 14 pages |
| **Frontend** | `frontend/*` | `frontend/index.ts` | 4 pages |
| **Security** | `security/*` | `security/index.ts` | 4 pages |
| **API Reference** | `api-reference/*` | `api-reference/index.ts` | 7 pages |
| **Infrastructure** | `infrastructure/*` | `infrastructure/index.ts` | 4 pages |

### Locale Files (7 total)

| File | Language | Status |
|------|----------|--------|
| `doc.en.ts` | English | ✅ Primary |
| `doc.ar.ts` | Arabic | ✅ Full |
| `doc.zh.ts` | Chinese | ✅ Full |
| `doc.de.ts` | German | ⚠️ Partial |
| `doc.ru.ts` | Russian | ⚠️ Partial |
| `doc.es.ts` | Spanish | ⚠️ Partial |
| `doc.fr.ts` | French | ⚠️ Partial |

---

## Architecture: How to Add a New Page

Every docs page follows the same `registerPage()` pattern:

```typescript
// 1. Create content file: src/modules/docs/src/data/content/{category}/{slug}.ts
import { registerPage } from "../../repositories/DocsRepository";
import type { DocPageData } from "../../../domain/entities/DocPage";

registerPage({
  slug: "category/page-name",
  titleKey: "category.pageName.title",        // locale key
  descriptionKey: "category.pageName.description", // locale key
  category: "category",
  order: 1,
  relatedSlugs: ["other/related-page"],
  sections: [
    { type: "paragraph", contentKey: "category.pageName.intro" },
    { type: "table", headers: [...], rows: [...] },
    { type: "code", language: "csharp", filename: "Example", code: `...` },
    { type: "flowchart", title: "...", nodes: [...], connections: [...] },
    { type: "info", variant: "note|tip|warning", contentKey: "..." },
    { type: "list", variant: "ordered|unordered", items: [...] },
    { type: "step-guide", steps: [...] },
    { type: "api-table", endpoints: [...] },
  ],
});

// 2. Register in registry.ts
import "./category/page-name";

// 3. Add locale keys to ALL 7 doc locale files
// doc.en.ts, doc.ar.ts, doc.zh.ts, doc.de.ts, doc.ru.ts, doc.es.ts, doc.fr.ts
```

---

## 35 New Pages — Detailed Specifications

---

### Section 1: Distributed Systems (6 pages)

> **Backend docs exist**: `docs/features/distributed-systems.md` — content needs to be ported to the portal.

#### [NEW] `distributed-systems/event-bus.ts`

| Field | Value |
|-------|-------|
| **Slug** | `distributed-systems/event-bus` |
| **Category** | `distributed-systems` |
| **Locale key prefix** | `distributedSystems.eventBus` |
| **Related** | `distributed-systems/outbox`, `architecture/modules` |

**Sections**:
1. `paragraph` — What is an Event Bus and why NEXORA uses one
2. `table` — 4 providers comparison (InProcess, RabbitMQ, Azure Service Bus, Kafka) with columns: Provider, Use Case, Config Key, NuGet Package
3. `code` (json) — Config example: `{ "EventBus": { "Provider": "InProcess" } }`
4. `code` (csharp) — Publishing from a command handler: `await _eventBus.PublishAsync(new InvoiceCreatedEvent(...))`
5. `code` (csharp) — Subscribing/consuming: `INotificationHandler<InvoiceCreatedEvent>`
6. `flowchart` — Domain Events vs Integration Events flow
7. `info` (note) — InProcess is default, zero external dependencies needed

---

#### [NEW] `distributed-systems/outbox-pattern.ts`

| Field | Value |
|-------|-------|
| **Slug** | `distributed-systems/outbox-pattern` |
| **Locale key prefix** | `distributedSystems.outboxPattern` |
| **Related** | `distributed-systems/event-bus` |

**Sections**:
1. `paragraph` — The dual-write problem explained
2. `flowchart` — How outbox solves it: SaveChanges → Outbox table → Background worker → Publish
3. `table` — Outbox components: OutboxMessage entity, OutboxInterceptor, OutboxProcessor, OutboxCleanupJob, InboxMessage
4. `code` (csharp) — `OutboxMessage` entity fields
5. `code` (csharp) — SaveChanges interceptor serializing domain events
6. `info` (warning) — Retry policy: 3 attempts with exponential backoff, then dead-letter

---

#### [NEW] `distributed-systems/distributed-locking.ts`

| Field | Value |
|-------|-------|
| **Slug** | `distributed-systems/distributed-locking` |
| **Locale key prefix** | `distributedSystems.distributedLocking` |
| **Related** | `infrastructure/caching` |

**Sections**:
1. `paragraph` — Race conditions in multi-instance deployments
2. `flowchart` — Race condition diagram (without lock) vs safe execution (with lock)
3. `table` — Providers: InMemory (SemaphoreSlim) vs Redis (RedLock algorithm)
4. `code` (csharp) — `using` pattern: `await using var handle = await _lock.AcquireAsync("key", timeout)`
5. `info` (tip) — Use InMemory lock for monolith, switch to Redis when scaling

---

#### [NEW] `distributed-systems/sagas.ts`

| Field | Value |
|-------|-------|
| **Slug** | `distributed-systems/sagas` |
| **Locale key prefix** | `distributedSystems.sagas` |
| **Related** | `distributed-systems/event-bus`, `distributed-systems/outbox-pattern` |

**Sections**:
1. `paragraph` — Distributed transactions, 2PC vs Saga pattern
2. `table` — Orchestration vs Choreography comparison
3. `flowchart` — 3-step saga: Step1 → Step2 → Step3, with compensating actions on failure
4. `code` (csharp) — `SagaStep` definition: Execute + Compensate lambdas
5. `code` (csharp) — Real-world example: CreateOrderSaga (Reserve Inventory → Charge Payment → Send Notification)
6. `info` (warning) — Compensating actions must be idempotent

---

#### [NEW] `distributed-systems/service-discovery.ts`

| Field | Value |
|-------|-------|
| **Slug** | `distributed-systems/service-discovery` |
| **Locale key prefix** | `distributedSystems.serviceDiscovery` |
| **Related** | `distributed-systems/api-gateway`, `architecture-modes/microservice` |

**Sections**:
1. `paragraph` — Why service discovery matters in microservices
2. `table` — Config-based vs Consul-based discovery
3. `code` (json) — `ServiceDiscovery` configuration in appsettings
4. `code` (csharp) — Registration and resolution via `IServiceDiscovery`
5. `info` (note) — In monolith mode, discovery resolves to localhost

---

#### [NEW] `distributed-systems/api-gateway.ts`

| Field | Value |
|-------|-------|
| **Slug** | `distributed-systems/api-gateway` |
| **Locale key prefix** | `distributedSystems.apiGateway` |
| **Related** | `distributed-systems/service-discovery`, `architecture-modes/overview` |

**Sections**:
1. `paragraph` — YARP reverse proxy overview
2. `flowchart` — Client → Gateway → Route matching → Backend service
3. `code` (json) — YARP route configuration example
4. `table` — Gateway features: Load balancing, rate limiting, auth passthrough, health aggregation
5. `info` (tip) — Gateway is no-op in monolith mode, only activates in microservice mode

---

### Section 2: Deployment (5 pages)

#### [NEW] `deployment/docker.ts`

| Field | Value |
|-------|-------|
| **Slug** | `deployment/docker` |
| **Locale key prefix** | `deployment.docker` |
| **Related** | `deployment/kubernetes` |

**Sections**:
1. `paragraph` — Docker deployment overview
2. `code` (dockerfile) — Multi-stage Dockerfile
3. `code` (yaml) — `docker-compose.yml` (API + SQL Server + Redis + RabbitMQ)
4. `table` — Environment variables reference
5. `table` — Volume mounts and health checks
6. `info` (tip) — Use `docker-compose.monolith.yml` for single-container deployment

---

#### [NEW] `deployment/kubernetes.ts`

| Field | Value |
|-------|-------|
| **Slug** | `deployment/kubernetes` |
| **Locale key prefix** | `deployment.kubernetes` |
| **Related** | `deployment/docker` |

**Sections**:
1. `paragraph` — K8s deployment architecture
2. `code` (yaml) — Deployment manifest
3. `code` (yaml) — Service + Ingress
4. `table` — ConfigMaps, Secrets, HPA settings
5. `info` (warning) — Set resource limits to prevent OOM kills

---

#### [NEW] `deployment/azure.ts`

| Field | Value |
|-------|-------|
| **Slug** | `deployment/azure` |
| **Locale key prefix** | `deployment.azure` |
| **Related** | `deployment/docker` |

**Sections**:
1. `paragraph` — Azure services mapping
2. `table` — NEXORA component → Azure service (App Service, Azure SQL, Redis Cache, Service Bus, Blob Storage)
3. `step-guide` — CI/CD with Azure DevOps (3 steps)
4. `info` (note) — Use Managed Identity for secret-free connections

---

#### [NEW] `deployment/aws.ts`

| Field | Value |
|-------|-------|
| **Slug** | `deployment/aws` |
| **Locale key prefix** | `deployment.aws` |
| **Related** | `deployment/docker` |

**Sections**:
1. `paragraph` — AWS services mapping
2. `table` — NEXORA component → AWS service (ECS/EKS, RDS, ElastiCache, SQS/SNS, S3)
3. `step-guide` — CI/CD with CodePipeline (3 steps)
4. `info` (note) — Use IAM roles for container access

---

#### [NEW] `deployment/digital-ocean.ts`

| Field | Value |
|-------|-------|
| **Slug** | `deployment/digital-ocean` |
| **Locale key prefix** | `deployment.digitalOcean` |
| **Related** | `deployment/docker` |

**Sections**:
1. `paragraph` — DigitalOcean App Platform deployment
2. `table` — NEXORA component → DO service (App Platform, Managed DB, Spaces)
3. `step-guide` — CI/CD setup (3 steps)

---

### Section 3: CLI Reference (5 pages)

> **Backend docs exist**: `docs/tutorials/01-add-new-module.md` (partial) — needs full CLI reference.

#### [NEW] `cli/overview.ts`

| Field | Value |
|-------|-------|
| **Slug** | `cli/overview` |
| **Locale key prefix** | `cli.overview` |
| **Related** | `cli/new-solution`, `cli/new-module`, `cli/new-feature` |

**Sections**:
1. `paragraph` — NEXORA CLI intro and 4.3× speedup claim
2. `code` (powershell) — Installation: `npm install -g nexora-cli` or `npx nexora`
3. `table` — Available commands: `new-solution`, `new-module`, `new-feature`, `sync-api`
4. `code` (powershell) — Quick examples for each command
5. `info` (tip) — Run `nexora --help` for full options

---

#### [NEW] `cli/new-solution.ts`

**Sections**: Flags table, output structure tree, what each generated file does, database provider selection

---

#### [NEW] `cli/new-module.ts`

**Sections**: Backend 20+ files generated, frontend 10+ files generated, auto-wiring details (Program.cs, .sln, DatabaseSeeder), all flags/options

---

#### [NEW] `cli/new-feature.ts`

**Sections**: Property syntax reference table (string, int, decimal, DateTime, bool, enum, FK, string[]), all 18 backend + 10 frontend generated files with explanations, example command

---

#### [NEW] `cli/sync-api.ts`

**Sections**: Swagger URL config, what gets generated (Zod schemas, DTOs, repositories, mappers, query keys), handling API changes

---

### Section 4: Architecture Modes (4 pages)

> **Backend docs exist**: `docs/features/mono-micro-toggle.md` — needs portal version.

#### [NEW] `architecture-modes/overview.ts`

**Sections**: Decision tree (when monolith, when micro), the config toggle, comparison table

---

#### [NEW] `architecture-modes/monolith.ts`

**Sections**: Internal workings, shared DB, in-process MediatR, SemaphoreSlim locking

---

#### [NEW] `architecture-modes/microservice.ts`

**Sections**: Module extraction, DB-per-service, distributed event bus, YARP gateway, Docker Compose layout

---

#### [NEW] `architecture-modes/migration-guide.ts`

**Sections**: Step-by-step mono→micro (5 steps), DB splitting, event contract definition, integration testing

---

### Section 5: Localization (2 pages)

#### [NEW] `localization/backend.ts`

**Sections**: JSON architecture, `ILocalizer` API, error codes (RFC 9457), `Accept-Language` flow, fallback chain diagram

---

#### [NEW] `localization/adding-language.ts`

**Sections**: Step-by-step guide (create JSON file → add supportedCultures → register in Program.cs → add frontend locale)

---

### Section 6: Testing (4 pages)

#### [NEW] `testing/unit-tests.ts`

**Sections**: xUnit setup, handler test patterns, mocking with NSubstitute, testing Result pattern, coverage targets

---

#### [NEW] `testing/integration-tests.ts`

**Sections**: `TestWebApplicationFactory`, in-memory DB, authenticated requests, seed data helpers

---

#### [NEW] `testing/e2e-tests.ts`

**Sections**: Playwright setup, page object pattern, login flow test, CRUD flow test, CI integration

---

#### [NEW] `testing/test-factories.ts`

**Sections**: Data builder pattern (`.WithEmail("x").WithRole("Admin").Build()`), Bogus/Faker integration, deterministic test data

---

### Section 7: Troubleshooting (3 pages)

#### [NEW] `troubleshooting/common-errors.ts`

**Sections**: Top 20 errors with cause and fix (table), categorized by Backend/Frontend/Database

---

#### [NEW] `troubleshooting/debugging-guide.ts`

**Sections**: Serilog logs reading, correlation IDs, SQL query logging, SignalR debugging, browser DevTools tips

---

#### [NEW] `troubleshooting/faq.ts`

**Sections**: 30+ "How do I...?" questions with concise answers, grouped by area

---

### Section 8: Notifications (2 pages)

> **Backend docs exist**: `docs/features/notification-center.md` — needs portal version.

#### [NEW] `notifications/backend.ts`

**Sections**: Architecture, channels, templates, SignalR hub, 7 API endpoints table, DI wiring

---

#### [NEW] `notifications/frontend.ts`

**Sections**: Bell component, notification panel, settings UI, real-time subscription via SignalR

---

### Section 9: Additional Pages (4 pages)

#### [NEW] `additional/webhook-system.ts`

> **Backend docs exist**: `docs/webhook-system.md`

**Sections**: Subscriptions CRUD, HMAC-SHA256 signed payloads, retry with exponential backoff, delivery logs

---

#### [NEW] `additional/health-dashboard.ts`

**Sections**: System health page in admin panel, DB/Redis/RabbitMQ checks, response time graphs

---

#### [NEW] `additional/module-dependencies.ts`

**Sections**: Dependency visualization mermaid diagram, boundary rules, cross-module communication patterns

---

#### [NEW] `additional/contribution-guide.ts`

**Sections**: Git workflow, branch naming, commit conventions, PR checklist, code review guidelines

---

## 46 Existing Pages — Enhancement Plan

### Get Started (4 pages)

| Page | Enhancements |
|------|-------------|
| `get-started/overview` | Add estimated completion times, "What You'll Build" preview section |
| `get-started/prerequisites` | Add version compatibility matrix, common setup pitfalls |
| `get-started/quick-start` | Add "Common Mistakes" warning boxes, verify all commands work |
| `get-started/project-structure` | Add interactive file tree with descriptions, link to architecture |

### Tutorials (8 pages)

| Page | Enhancements |
|------|-------------|
| `tutorials/first-backend-module` | Add "Why this pattern?" explanations, output screenshots |
| `tutorials/first-frontend-module` | Add component hierarchy diagram, "Next Steps" section |
| `tutorials/add-entity` | Add property type reference table, soft-delete explanation |
| `tutorials/add-command` | Add validator pattern, `ILocalizer` usage for error messages |
| `tutorials/add-query` | Add pagination example, `AsNoTracking` explanation |
| `tutorials/add-permissions` | Add permission hierarchy diagram, scope examples |
| `tutorials/add-api-endpoint` | Add Swagger annotations, `[ProducesResponseType]` examples |
| `tutorials/api-integration` | Add full request/response JSON bodies, error scenarios |

### Architecture (8 pages)

| Page | Enhancements |
|------|-------------|
| `architecture/overview` | Add comparison vs MVC, decision tree for when to use each layer |
| `architecture/backend` | Add project dependency graph, "When NOT to use" callouts |
| `architecture/frontend` | Add component hierarchy diagram, prop type tables |
| `architecture/cqrs` | Add deeper code examples with `Result<T>` pattern |
| `architecture/modules` | Add module boundary enforcement rules, import examples |
| `architecture/solid-pattern` | Add hook return type docs, real usage examples per scenario |
| `architecture/state-management` | Add decision matrix flowchart, anti-pattern examples |
| `architecture/data-flow` | Add TanStack Query lifecycle diagram, cache invalidation patterns |

### Features (14 pages)

| Page | Enhancements |
|------|-------------|
| `features/authentication` | Add full login flow sequence diagram with 2FA branch |
| `features/two-factor-auth` | Update: TOTP-based (not email OTP), add backup codes documentation |
| `features/session-management` | Add concurrent session handling, device fingerprinting |
| `features/profile-management` | Add avatar upload flow, username change cooldown |
| `features/admin-management` | Add bulk operations, import/export, protected admin rules |
| `features/role-management` | Add scope-based permissions, restricted fields flow |
| `features/permission-system` | Add full permission matrix per module, seed mechanism |
| `features/tenant-management` | Add hierarchical tenant tree, drill-down, quota system |
| `features/menu-system` | Add drag-drop reordering, permission-based visibility |
| `features/dashboard-analytics` | Add chart configuration, custom KPI definitions |
| `features/audit-logging` | Add retention policies, export formats, real-time via SignalR |
| `features/recycle-bin` | Add auto-purge configuration, bulk restore |
| `features/file-management` | Add magic-byte validation, SVG sanitization (Phase 11 S0) |
| `features/user-authentication` | Add social login providers, tenant-scoped registration |

### Frontend (4 pages)

| Page | Enhancements |
|------|-------------|
| `frontend/auth-module` | Add impersonation flow, token refresh strategy |
| `frontend/profile-module` | Add all form sections, session list component |
| `frontend/system-module` | Add all sub-module screenshots, navigation flow |
| `frontend/crud-engine` | Add all column helpers with examples, form field types |

### Security (4 pages)

| Page | Enhancements |
|------|-------------|
| `security/rbac` | Add threat model table, attack scenarios with mitigations |
| `security/field-level` | Add UI masking behavior, per-field override examples |
| `security/id-encryption` | Update: AES-GCM (not CBC), add key rotation guide |
| `security/tokens` | Add httpOnly cookie flow (Phase 11 P5.2), CSRF protection |

### API Reference (7 pages)

| Page | Enhancements |
|------|-------------|
| `api-reference/admin-auth` | Add full request/response JSON bodies, all error codes |
| `api-reference/user-auth` | Add social login endpoints, 2FA verify with backup codes |
| `api-reference/admin-management` | Add filtering, sorting, pagination params |
| `api-reference/roles` | Add permission assignment request/response bodies |
| `api-reference/tenants` | Add hierarchy endpoints, settings management |
| `api-reference/menus` | Add reorder endpoint, tree response format |
| `api-reference/audit` | Add export endpoint, filter parameters |

### Infrastructure (4 pages)

| Page | Enhancements |
|------|-------------|
| `infrastructure/database` | Add connection pool tuning, query performance tips |
| `infrastructure/multi-database` | Add Oracle support status, migration per-provider |
| `infrastructure/migrations` | Add rollback strategies, data migration patterns |
| `infrastructure/caching` | Add Redis configuration, cache stampede prevention (Phase 11 P0.5) |

---

## File Creation Checklist

### New Content Files (35 files)

```
src/modules/docs/src/data/content/
├── distributed-systems/           [NEW DIRECTORY]
│   ├── index.ts                   # registerPage helper + all 6 pages
│   ├── event-bus.ts               # OR consolidated in index.ts
│   ├── outbox-pattern.ts
│   ├── distributed-locking.ts
│   ├── sagas.ts
│   ├── service-discovery.ts
│   └── api-gateway.ts
├── deployment/                    [NEW DIRECTORY]
│   └── index.ts                   # 5 pages (docker, k8s, azure, aws, do)
├── cli/                           [NEW DIRECTORY]
│   └── index.ts                   # 5 pages (overview, new-solution, new-module, new-feature, sync-api)
├── architecture-modes/            [NEW DIRECTORY]
│   └── index.ts                   # 4 pages (overview, monolith, microservice, migration-guide)
├── localization/                  [NEW DIRECTORY]
│   └── index.ts                   # 2 pages (backend, adding-language)
├── testing/                       [NEW DIRECTORY]
│   └── index.ts                   # 4 pages (unit, integration, e2e, factories)
├── troubleshooting/               [NEW DIRECTORY]
│   └── index.ts                   # 3 pages (common-errors, debugging, faq)
├── notifications/                 [NEW DIRECTORY]
│   └── index.ts                   # 2 pages (backend, frontend)
└── additional/                    [NEW DIRECTORY]
    └── index.ts                   # 4 pages (webhooks, health, dependencies, contribution)
```

### Registry Updates

```typescript
// registry.ts — ADD these imports
import "./distributed-systems/index";
import "./deployment/index";
import "./cli/index";
import "./architecture-modes/index";
import "./localization/index";
import "./testing/index";
import "./troubleshooting/index";
import "./notifications/index";
import "./additional/index";
```

### Locale Key Additions

Each new page needs keys in ALL 7 locale files:

| File | Required Keys per Page | Total New Keys (35 pages) |
|------|----------------------|--------------------------|
| `doc.en.ts` | `title` + `description` + section content | ~140+ keys |
| `doc.ar.ts` | Same structure, Arabic translations | ~140+ keys |
| `doc.zh.ts` | Same structure, Chinese translations | ~140+ keys |
| `doc.de.ts` | At minimum: `title` + `description` | ~70 keys |
| `doc.ru.ts` | At minimum: `title` + `description` | ~70 keys |
| `doc.es.ts` | At minimum: `title` + `description` | ~70 keys |
| `doc.fr.ts` | At minimum: `title` + `description` | ~70 keys |

---

## Sidebar Navigation Update

The docs portal sidebar needs new categories:

```typescript
// Expected sidebar categories (update navigation config)
const categories = [
  { key: "get-started",          icon: "Rocket",        order: 1 },
  { key: "tutorials",            icon: "GraduationCap", order: 2 },
  { key: "architecture",         icon: "Layers",        order: 3 },
  { key: "features",             icon: "Sparkles",      order: 4 },
  { key: "frontend",             icon: "Monitor",       order: 5 },
  { key: "security",             icon: "Shield",        order: 6 },
  { key: "api-reference",        icon: "Code",          order: 7 },
  { key: "infrastructure",       icon: "Server",        order: 8 },
  // ─── NEW SECTIONS ───
  { key: "distributed-systems",  icon: "Network",       order: 9 },
  { key: "deployment",           icon: "Cloud",         order: 10 },
  { key: "cli",                  icon: "Terminal",      order: 11 },
  { key: "architecture-modes",   icon: "GitBranch",     order: 12 },
  { key: "localization",         icon: "Globe",         order: 13 },
  { key: "testing",              icon: "TestTube",      order: 14 },
  { key: "troubleshooting",      icon: "Bug",           order: 15 },
  { key: "notifications",        icon: "Bell",          order: 16 },
  { key: "additional",           icon: "BookOpen",      order: 17 },
];
```

---

## Implementation Order

```
Day 1-2:  Distributed Systems (6 pages) + Deployment (5 pages)
Day 3:    CLI Reference (5 pages) + Architecture Modes (4 pages)
Day 4:    Localization (2) + Testing (4) + Troubleshooting (3)
Day 5:    Notifications (2) + Additional (4) + Registry + Sidebar
Day 6-7:  Enhance 46 existing pages (content updates)
Day 8:    Locale translations (AR, ZH full; DE, RU, ES, FR titles)
```

---

## Verification Plan

### Automated
- `npx tsc --noEmit` — All new content files compile
- Dev server loads — No import errors, all pages render

### Manual
- Navigate to each new section in sidebar → page loads with content
- Switch language EN → AR → ZH → verify translations render
- Click "Related" links → cross-references work
- Search docs → new pages appear in search results
- Mobile responsive check on all new pages
