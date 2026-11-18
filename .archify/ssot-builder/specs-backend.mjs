export const REPO_BACKEND = {
  url: "https://github.com/SCRIPE-org/SCRIPE-Backend.git",
  provider: "github",
  link_mode: "web",
  revision: "f941b1500a9ef98b0f81bdb473d1306f554d6526",
};

export const BACKEND_SPECS = [
  {
    id: "backend-architecture",
    pillar: "backend",
    mode: "architecture",
    title: "SCRIPE-Backend .NET 10 Modular Monolith Architecture (4 Guided Views)",
    subtitle: "Interactive C4 Container & Component Map: 29-Stage Security Pipeline, AstraFlow 2.3.0 Mediator, 18 Modules, BaseDbContext & OutboxProcessor",
    description: "Native Archify Architecture diagram for SCRIPE-Backend with 4 Guided Views, live comet animations, Route Probe, Semantic Lens, and pinned C# provenance.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend",
    spec: {
      schema_version: 1,
      diagram_type: "architecture",
      meta: {
        title: "SCRIPE-Backend Architecture (.NET 10 Modular Monolith & AstraFlow 2.3.0 CQRS)",
        locale: "en",
        output: "public/archify-hub/backend-architecture.html",
        quality_profile: "showcase",
        repository: REPO_BACKEND,
        views: [
          {
            id: "request_ingress",
            label: "1. 29-Stage Security & HTTP Ingress",
            focus: ["client", "http_pipeline", "identity_auth", "observability", "controllers"],
            note: "29-stage ordered middleware pipeline enforcing Cloudflare origin, JWT revocation, CSRF, replay protection, and tenant context."
          },
          {
            id: "astraflow_cqrs",
            label: "2. AstraFlow 2.3 CQRS Pipeline",
            focus: ["controllers", "mediator", "redis_cache", "handlers", "pricing_engine"],
            note: "AstraFlow v2.3.0 mediator runs Logging, Validation, Idempotency (3-TX), Authorization, Caching, and compile-time mappers."
          },
          {
            id: "persistence_outbox",
            label: "3. Dual-Mode DB & Transactional Outbox",
            focus: ["handlers", "pricing_engine", "base_dbcontext", "module_db", "outbox_processor", "event_bus", "mediator"],
            note: "BaseDbContext commits domain rows, outbox_messages, and idempotency_receipts atomically per module schema across PG, SQL Server & Oracle."
          },
          {
            id: "cross_module_contracts",
            label: "4. Cross-Module Contracts & Event Bus",
            focus: ["handlers", "pricing_engine", "event_bus", "outbox_processor", "mediator"],
            note: "Synchronous reads use Contracts interfaces (ICatalogPricingCalculationService); asynchronous updates flow via Outbox & Inbox."
          }
        ]
      },
      components: [
        {
          id: "client",
          type: "external",
          label: "Clients & Edge",
          sublabel: "Next.js 16 / Coach App",
          pos: [40, 180],
          size: [145, 64],
          sources: [
            { path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 55, end_line: 59, label: "Forwarded headers & ingress" }
          ]
        },
        {
          id: "identity_auth",
          type: "security",
          label: "JWT & Revocation",
          sublabel: "Bearer + revocation gate",
          tag: "Fail-Closed",
          pos: [255, 40],
          size: [155, 64],
          sources: [
            { path: "src/Core/Core.Infrastructure/DependencyInjection.cs", line: 544, end_line: 652, label: "JWT & IAccountRevocationCache" }
          ]
        },
        {
          id: "http_pipeline",
          type: "security",
          label: "Middleware Pipeline",
          sublabel: "29-stage HTTP security",
          tag: "CSRF + Replay",
          pos: [255, 180],
          size: [155, 64],
          sources: [
            { path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 48, end_line: 104, label: "Pipeline stages 1-6" },
            { path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 230, end_line: 293, label: "Auth, CSRF, Replay & Tenant" }
          ]
        },
        {
          id: "observability",
          type: "cloud",
          label: "OTel & Real-Time",
          sublabel: "/metrics + SignalR hubs",
          pos: [255, 330],
          size: [155, 64],
          sources: [
            { path: "src/Host/API/Extensions/CoreServiceRegistration.cs", line: 56, end_line: 63, label: "AstraFlow OpenTelemetry" },
            { path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 296, end_line: 308, label: "Prometheus & SignalR" }
          ]
        },
        {
          id: "controllers",
          type: "backend",
          label: "API Controllers",
          sublabel: "Versioned REST + PBAC",
          tag: "Result<T>",
          pos: [495, 180],
          size: [155, 64],
          sources: [
            { path: "src/Host/API/Controllers/CatalogPricing/PriceQuotesController.cs", line: 16, end_line: 58, label: "PriceQuotesController" }
          ]
        },
        {
          id: "redis_cache",
          type: "database",
          label: "Redis L1 & Locks",
          sublabel: "Receipts + HybridCache",
          tag: "Distributed",
          pos: [745, 40],
          size: [155, 64],
          sources: [
            { path: "src/Core/Core.Application/Behaviors/CachingBehavior.cs", line: 78, end_line: 133, label: "Tenant-isolated CachingBehavior" },
            { path: "src/Core/Core.Application/Behaviors/IdempotencyBehavior.cs", line: 61, end_line: 133, label: "L1 + DB 3-TX Idempotency" }
          ]
        },
        {
          id: "mediator",
          type: "messagebus",
          label: "AstraFlow Mediator",
          sublabel: "6 ordered behaviors",
          tag: "3-TX Idempotency",
          pos: [745, 180],
          size: [155, 64],
          sources: [
            { path: "src/Core/Core.Application/DependencyInjection.cs", line: 59, end_line: 117, label: "AstraFlow pipeline registration" }
          ]
        },
        {
          id: "event_bus",
          type: "messagebus",
          label: "EventBus & Inbox",
          sublabel: "InProcess / RabbitMQ",
          tag: "At-Least-Once",
          pos: [745, 330],
          size: [155, 64],
          sources: [
            { path: "src/Core/Core.Infrastructure/DependencyInjection.cs", line: 280, end_line: 331, label: "EventBus & Inbox Consumer" },
            { path: "src/Core/Core.Infrastructure/Events/IntegrationEventConsumer.cs", line: 17, end_line: 43, label: "IntegrationEvent -> AstraFlow bridge" }
          ]
        },
        {
          id: "handlers",
          type: "backend",
          label: "18 Domain Modules",
          sublabel: "927+ CQRS Handlers",
          tag: "3-Project Split",
          pos: [995, 130],
          size: [160, 64],
          sources: [
            { path: "src/Host/API/Extensions/ModuleRegistration.cs", line: 69, end_line: 182, label: "Module registration & DI guards" },
            { path: "src/Modules/Venue/Venue.Domain/Entities/Reservation.cs", line: 1, end_line: 90, label: "Venue Reservation Aggregate" }
          ]
        },
        {
          id: "pricing_engine",
          type: "backend",
          label: "CatalogPricing Engine",
          sublabel: "Commercial Snapshot",
          tag: "PriceQuote",
          pos: [995, 240],
          size: [160, 64],
          sources: [
            { path: "src/Modules/CatalogPricing/CatalogPricing.Application/Commands/CalculatePriceQuoteCommandHandler.cs", line: 86, end_line: 166, label: "CalculatePriceQuoteCommandHandler" }
          ]
        },
        {
          id: "base_dbcontext",
          type: "backend",
          label: "BaseDbContext",
          sublabel: "RLS + UTC + Outbox hook",
          tag: "Atomic UoW",
          pos: [995, 360],
          size: [160, 64],
          sources: [
            { path: "src/Core/Core.Infrastructure/Database/BaseDbContext.cs", line: 280, end_line: 361, label: "SaveChanges & Outbox extraction" },
            { path: "src/Core/Core.Infrastructure/Database/BaseDbContext.cs", line: 450, end_line: 553, label: "Expression-tree TenantId filters" }
          ]
        },
        {
          id: "outbox_processor",
          type: "backend",
          label: "OutboxProcessorJob",
          sublabel: "Polls module schemas",
          tag: "Distributed Lock",
          pos: [745, 480],
          size: [155, 64],
          sources: [
            { path: "src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs", line: 55, end_line: 176, label: "Outbox polling & dispatch" }
          ]
        },
        {
          id: "module_db",
          type: "database",
          label: "Schema-Isolated DBs",
          sublabel: "PG / SQL Server / Oracle",
          tag: "Dual-Mode DB",
          pos: [995, 480],
          size: [160, 64],
          sources: [
            { path: "src/Core/Core.Infrastructure/Database/BaseDbContext.cs", line: 185, end_line: 274, label: "Per-schema Outbox, Inbox & Receipts" },
            { path: "src/Core/Core.Infrastructure/Database/DatabaseExtensions.cs", line: 200, end_line: 272, label: "Multi-provider module DB wiring" }
          ]
        }
      ],
      boundaries: [
        {
          kind: "region",
          label: "SCRIPE-Backend Host (.NET 10 Modular Monolith / Server Roles)",
          wraps: [
            "identity_auth",
            "redis_cache",
            "http_pipeline",
            "controllers",
            "mediator",
            "handlers",
            "pricing_engine",
            "observability",
            "event_bus",
            "base_dbcontext",
            "outbox_processor",
            "module_db"
          ]
        },
        {
          kind: "security-group",
          label: "AstraFlow 2.3.0 CQRS & Transactional Domain Core",
          wraps: ["mediator", "handlers", "pricing_engine", "event_bus", "base_dbcontext"]
        }
      ],
      connections: [
        { id: "client-to-pipeline", from: "client", to: "http_pipeline", label: "HTTPS", variant: "emphasis" },
        { id: "pipeline-to-auth", from: "http_pipeline", to: "identity_auth", label: "verify JWT", variant: "security" },
        { id: "pipeline-to-observability", from: "http_pipeline", to: "observability", label: "traces & hubs", variant: "dashed" },
        { id: "pipeline-to-controllers", from: "http_pipeline", to: "controllers", label: "PBAC route", variant: "emphasis" },
        { id: "controllers-to-mediator", from: "controllers", to: "mediator", label: "ISender.Send", variant: "emphasis" },
        { id: "mediator-to-cache", from: "mediator", to: "redis_cache", label: "L1 cache & lock" },
        { id: "mediator-to-handlers", from: "mediator", to: "handlers", label: "dispatch", variant: "emphasis" },
        { id: "handlers-to-pricing", from: "handlers", to: "pricing_engine", label: "Quote Contract", variant: "default" },
        { id: "handlers-to-dbcontext", from: "handlers", to: "base_dbcontext", label: "SaveChanges", variant: "emphasis" },
        { id: "pricing-to-dbcontext", from: "pricing_engine", to: "base_dbcontext", label: "Freeze Quote", variant: "default" },
        { id: "dbcontext-to-db", from: "base_dbcontext", to: "module_db", label: "atomic commit", variant: "emphasis" },
        { id: "db-to-outbox", from: "module_db", to: "outbox_processor", label: "poll outbox", variant: "dashed" },
        { id: "outbox-to-bus", from: "outbox_processor", to: "event_bus", label: "publish batch", variant: "dashed" },
        { id: "bus-to-mediator", from: "event_bus", to: "mediator", label: "INotification", variant: "dashed" }
      ],
      cards: [
        {
          dot: "rose",
          title: "5-Layer Defense & 29-Stage HTTP Pipeline",
          items: [
            "MiddlewarePipeline enforces strict ordering: ForwardedHeaders -> GlobalException -> SecurityHeaders -> CorrelationId -> OTel -> CORS -> Cloudflare Origin -> RateLimiting.",
            "Auth & mutation defense: CookieAuth -> JwtBearer (fail-closed IAccountRevocationCache) -> CsrfProtection -> InputSanitization -> PBAC Authorization -> ReplayProtection -> TenantContextValidation."
          ]
        },
        {
          dot: "cyan",
          title: "AstraFlow 2.3.0 Total Ecosystem Lock",
          items: [
            "Ordered mediator pipeline: LoggingBehavior -> ValidationBehavior -> IdempotencyBehavior -> AuthorizationBehavior -> CachingBehavior -> PerformanceBehavior.",
            "ScripeSecureIdCodec & [AstraGenerateMapping] encrypt internal Guid keys at the DTO boundary and provide zero-allocation compile-time mappings."
          ]
        },
        {
          dot: "emerald",
          title: "18 Sovereign Modules & Fail-Closed DI",
          items: [
            "Modules follow strict Domain / Application / Infrastructure boundaries with zero cross-module foreign keys.",
            "ModuleRegistration validates cross-module contract dependencies at startup so server-role splits fail fast at boot."
          ]
        },
        {
          dot: "amber",
          title: "Dual-Mode Multi-DB & Transactional Outbox",
          items: [
            "AddModuleMultiProviderDatabase resolves SqlServer, Oracle, or PostgreSQL DbContexts per module in Single-DB or Multi-DB mode.",
            "SaveChangesAsync atomically captures aggregate domain events into schema-local outbox_messages alongside 3-transaction idempotency_receipts."
          ]
        }
      ]
    }
  },
  {
    id: "backend-master-explainer",
    pillar: "backend",
    mode: "explainer",
    title: "SCRIPE-Backend Master Deep Dive: .NET 10 Modular Monolith & AstraFlow 2.3.0",
    subtitle: "18 Isolated 3-Project Domain Modules, 927+ AstraFlow CQRS Handlers, 3-Transaction Idempotency & Transactional Outbox",
    description: "Comprehensive interactive Explainer Board for SCRIPE-Backend covering Clean Architecture invariants, AstraFlow 2.3.0 pipeline behaviors, commercial pricing snapshots, and actual C# source code.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend",
    content: `# How is SCRIPE-Backend architected for zero-trust, multi-DB modular scale? {#scripe-backend-deep-dive}

SCRIPE-Backend runs a **zero-trust .NET 10 modular monolith** powered by **AstraFlow 2.3.0** that can split into server roles and multi-DB engines without code changes.[](source:program_entry)

- Every request passes ordered origin, JWT revocation, CSRF, replay, and tenant guards before reaching a controller.[](source:middleware_pipeline)
- AstraFlow runs six ordered behaviors (\`Logging\` to \`Caching\` + \`Idempotency\`) and sequential notifications across 927+ handlers.[](source:core_app_di)
- Startup DI guards enforce cross-module contract pairs so server-role splits fail at boot, not on traffic.[](source:module_reg)
- \`BaseDbContext\` commits domain rows, \`outbox_messages\`, and \`idempotency_receipts\` per module schema across PostgreSQL, SQL Server, and Oracle.[](source:base_dbcontext)

@answer scope=".NET 10 · AstraFlow 2.3.0 · 18 Modules · 927+ CQRS Handlers · PostgreSQL / SQL Server / Oracle"
@meta locale=en style=editorial quality_profile=showcase repo_url=${REPO_BACKEND.url} repo_revision=${REPO_BACKEND.revision}
@source program_entry title="Host API Entry Point" path=src/Host/API/Program.cs lines=18:35
@source middleware_pipeline title="29-Stage Middleware Pipeline" path=src/Host/API/Extensions/MiddlewarePipeline.cs lines=48:104
@source middleware_security title="Auth, CSRF, Replay & Tenant Guards" path=src/Host/API/Extensions/MiddlewarePipeline.cs lines=230:293
@source module_reg title="Conditional Module Registration & DI Guards" path=src/Host/API/Extensions/ModuleRegistration.cs lines=69:182
@source core_app_di title="AstraFlow Mediator & Pipeline Registration" path=src/Core/Core.Application/DependencyInjection.cs lines=59:117
@source idempotency_tx title="3-Transaction Durable Module Receipt Store" path=src/Core/Core.Application/Behaviors/IdempotencyBehavior.cs lines=346:490
@source base_dbcontext title="BaseDbContext SaveChanges & Outbox Capture" path=src/Core/Core.Infrastructure/Database/BaseDbContext.cs lines=280:361
@source tenant_filters title="Expression-Tree Tenant Query Filters" path=src/Core/Core.Infrastructure/Database/BaseDbContext.cs lines=450:553
@source multi_db title="Multi-Provider Module Database Registration" path=src/Core/Core.Infrastructure/Database/DatabaseExtensions.cs lines=200:272
@source outbox_proc title="OutboxProcessorJob Distributed Polling" path=src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs lines=55:176
@source quote_handler title="CalculatePriceQuoteCommandHandler" path=src/Modules/CatalogPricing/CatalogPricing.Application/Commands/CalculatePriceQuoteCommandHandler.cs lines=86:166

## How do requests flow from edge ingress to schema-isolated persistence? {#system-topology}

@diagram architecture id=backend-arch source=backend-architecture.architecture.json title="SCRIPE-Backend End-to-End Architecture"

@steps id=arch-tour
| step_edge |Middleware Pipeline| Enforces Cloudflare origin secret, rate limits, JWT revocation via \`IAccountRevocationCache\`, CSRF, replay nonce, and \`X-Tenant-Context\`. | backend-arch | http_pipeline |
| step_ctrl |API Controllers| Versioned REST controllers check \`[PermissionRequired]\` and send typed commands to \`ISender\` without business exceptions. | backend-arch | controllers |
| step_med |AstraFlow Mediator| Runs \`Logging\`, \`Validation\`, \`Idempotency\`, \`Authorization\`, \`Caching\`, and \`PerformanceBehavior\`. | backend-arch | mediator |
| step_hdl |18 Module Handlers| Executes domain logic and synchronous cross-module reads (\`ICatalogPricingCalculationService\`) returning \`Result<T>\`. | backend-arch | handlers |
| step_db |BaseDbContext & UoW| Applies expression-tree \`TenantId\` filters, UTC conversion, \`RowVersion\` bumps, and atomic outbox capture in one transaction. | backend-arch | base_dbcontext |
| step_out |OutboxProcessorJob| Acquires distributed lock and publishes pending events to \`IEventBus\` or \`IDomainEventPublisher\`. | backend-arch | outbox_processor |

## How does a mutating command guarantee at-most-once execution and at-least-once events? {#command-sequence}

@sequence id=cqrs-flow title="3-Transaction Idempotency & Transactional Outbox Flow"
| actor ctrl | API Controller | backend | source:quote_handler |
| actor med | IdempotencyBehavior | backend | source:idempotency_tx |
| actor cache | Redis L1 Cache | database | source:idempotency_tx |
| actor hdl | CommandHandler | backend | source:quote_handler |
| actor db | BaseDbContext (DB) | database | source:base_dbcontext |
| actor outbox | OutboxProcessorJob | backend | source:outbox_proc |
| phase | 1. Fast L1 Check & Autonomous Claim TX |
| ctrl | med | Send(Command + IdempotencyKey) | emphasis |
| med | cache | GET idempotency:receipt |
| cache | med | L1 Miss | return |
| med | db | TX 1: INSERT InProgress claim (2m lease) | security |
| db | med | Claim committed | return |
| phase | 2. Business TX + Atomic Outbox & Receipt Completion |
| med | hdl | next() -> Handle(Command) | emphasis |
| hdl | db | TX 2: SaveChanges (Entity + OutboxMessage) | emphasis |
| med | db | TX 2/3: UPDATE Receipt Status=Completed (AES-GCM) | security |
| med | cache | SET L1 receipt cache (24h TTL) | dashed |
| med | ctrl | Result<T> (201 Created) | return |
| phase | 3. Asynchronous Outbox Dispatch |
| outbox | db | Poll unprocessed OutboxMessages (Batch=50) | dashed |
| db | outbox | Pending Domain / Integration Events | return |
| outbox | db | Mark ProcessedOn = UtcNow | emphasis |

@callout level=note title="Why three separate persistence phases?"
Transaction 1 commits the \`InProgress\` claim row immediately so concurrent duplicate requests hit the unique index \`(TenantId, ActorKey, Operation, KeyHash)\` and return \`409 Conflict\` instead of racing inside the handler.[](source:idempotency_tx)

## How are the 18 modules organized and guarded across deployment modes? {#module-hierarchy}

@tree id=module-tree title="SCRIPE-Backend 3-Layer Core & 18 Business Modules"
| root | SCRIPE-Backend | - |
| host | Host (API) | root |
| core | Core (Domain / App / Infra) | root |
| sec_mods | Security & Platform | root |
| ops_mods | Sports & Venue Ops | root |
| com_mods | Commercial & Enterprise | root |
| m_id | Identity & Auth | sec_mods |
| m_ent | Entitlements & Quotas | sec_mods |
| m_comp | Compliance & Audit | sec_mods |
| m_cf | CustomFields & FLS | sec_mods |
| m_ven | Venue & Booking | ops_mods |
| m_org | OrganizationCore | ops_mods |
| m_pk | PartyKernel | ops_mods |
| m_wm | WorkManagement | ops_mods |
| m_cat | CatalogPricing | com_mods |
| m_fin | Finance & Receivables | com_mods |
| m_crm | CRM & Pipelines | com_mods |
| m_other | Media, Comms, Hrms & Plugins | com_mods |

| Architectural Axis | Mode 1: Single Monolith / Single DB | Mode 2: Server Roles / Multi-DB |
| --- | --- | --- |
| Process Topology {#row-proc} | \`MODULE_NAME\` unset loads all 18 modules in one host {good:Zero network hop} | \`MODULE_NAME\` loads role slice; YARP routes external traffic {caution:Requires DI co-deployment guards} |
| Cross-Module Auth & Feature Checks {#row-auth} | In-memory \`PermissionChecker\` and \`FeatureChecker\` | \`HttpPermissionReader\` and \`HttpFeatureChecker\` signed with \`InternalServiceRequestSigner\` {good:Fail-closed} |
| Database Topology {#row-db} | Shared \`Database:ConnectionString\` with strict per-module schemas (\`identity.*\`, \`venue.*\`) {good:Zero dbo collapse} | Per-module \`Database:Modules:{Name}:ConnectionString\` across SQL Server, PostgreSQL, or Oracle {good:Zero code change} |
| Event Delivery {#row-events} | \`InProcessEventBus\` + \`NotificationPublishStrategy.Sequential\` | MassTransit \`RabbitMqEventBus\` with \`IntegrationEventConsumer<T>\` bridging to AstraFlow |

## What do the core pipeline and persistence seams look like in code? {#code-evidence}

@code source=core_app_di language=csharp

@code source=base_dbcontext language=csharp
`
  },
  {
    id: "backend-security-persistence-explainer",
    pillar: "backend",
    mode: "explainer",
    title: "SCRIPE-Backend Deep Dive: 5-Layer Security, 29-Stage Middleware & Dual-Mode Persistence",
    subtitle: "PBAC Policy Engine, JWT Revocation, CSRF & Replay Defense, AES-GCM Field Encryption, SecureIdCodec & Multi-Database Schema Isolation",
    description: "Interactive Explainer Board dedicated to SCRIPE-Backend's defense-in-depth security architecture and dual-mode multi-database persistence engine (PostgreSQL, SQL Server, Oracle).",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend",
    content: `# How does SCRIPE-Backend enforce 5-layer zero-trust security and multi-DB tenant isolation? {#backend-security-persistence}

SCRIPE-Backend enforces a **29-stage ordered HTTP middleware gate**, **fail-closed Redis JWT revocation**, **expression-tree tenant query filters**, and **Dual-Mode persistence** across PostgreSQL, SQL Server, and Oracle.[](source:mw_sec_stages)

- Every mutating request must clear Cloudflare origin verification, rate limits, JWT revocation, CSRF, replay nonce, and PBAC before entering AstraFlow.[](source:mw_early_stages)
- \`BaseDbContext\` compiles expression-tree global filters for \`TenantId\` and \`!IsDeleted\` on every entity while stamping UTC audit trails.[](source:db_tenant_filters)
- \`AddModuleMultiProviderDatabase\` resolves each module's \`DbContext\` to either the shared physical database (Mode 1) or a dedicated module database (Mode 2) while preserving isolated schemas.[](source:db_multi_provider)
- Sensitive PII and idempotency receipt payloads are encrypted with **AES-GCM** and external IDs are obfuscated via \`ScripeSecureIdCodec\`.[](source:idem_encryption)

@answer scope="29-Stage HTTP Gate · PBAC (RBAC+GBAC+ABAC) · AES-GCM · PostgreSQL / SQL Server / Oracle"
@meta locale=en style=editorial quality_profile=showcase repo_url=${REPO_BACKEND.url} repo_revision=${REPO_BACKEND.revision}
@source mw_early_stages title="Middleware Stages 1-6 (Headers, OTel, Rate Limits)" path=src/Host/API/Extensions/MiddlewarePipeline.cs lines=48:104
@source mw_sec_stages title="Auth, Revocation, CSRF, Replay & Tenant Pipeline" path=src/Host/API/Extensions/MiddlewarePipeline.cs lines=230:293
@source jwt_revocation title="JWT Bearer & Fail-Closed Account Revocation" path=src/Core/Core.Infrastructure/DependencyInjection.cs lines=544:652
@source db_schema_tables title="Per-Schema Outbox, Inbox & Idempotency Tables" path=src/Core/Core.Infrastructure/Database/BaseDbContext.cs lines=185:274
@source db_tenant_filters title="Expression-Tree Tenant & Soft-Delete Filters" path=src/Core/Core.Infrastructure/Database/BaseDbContext.cs lines=450:553
@source db_multi_provider title="Dual-Mode Multi-Provider Database Registration" path=src/Core/Core.Infrastructure/Database/DatabaseExtensions.cs lines=200:272
@source idem_encryption title="AES-GCM Encrypted Idempotency Receipts" path=src/Core/Core.Application/Behaviors/IdempotencyBehavior.cs lines=346:490

## How are the 5 defense layers and Dual-Mode schemas wired across the backend host? {#sec-topology}

@diagram architecture id=sec-arch source=backend-architecture.architecture.json title="SCRIPE-Backend Security & Persistence Topology"

@facts id=security-layer-facts
| Layer 1: Network & Ingress | TLS 1.3, ForwardedHeaders, Cloudflare origin guard, strict CORS, and per-user/login/global rate limiting |
| Layer 2: Authentication | 15-minute access JWT + 30-day httpOnly refresh cookie + fail-closed Redis IAccountRevocationCache |
| Layer 3: Authorization (PBAC) | Declarative [PermissionRequired] combining RBAC roles, GBAC groups, and ABAC resource policies |
| Layer 4: Data & Tenant Isolation | Expression-tree TenantId query filters, AES-GCM PII encryption, and ScripeSecureIdCodec opaque IDs |
| Layer 5: Immutable Audit | Automatic before/after JSON field diffs written to core.audit_logs inside BaseDbContext.SaveChangesAsync |

## How does the 29-stage security gate validate and authorize a mutating request? {#sec-sequence}

@sequence id=sec-gate-seq title="Zero-Trust Ingress, Revocation Check, Replay Guard & Tenant Filter"
| actor client | API Caller | external | source:mw_early_stages |
| actor mw | MiddlewarePipeline | security | source:mw_sec_stages |
| actor redis | Redis Revocation/Nonce | database | source:jwt_revocation |
| actor pbac | PBAC Auth Handler | security | source:mw_sec_stages |
| actor db | BaseDbContext | database | source:db_tenant_filters |
| phase | 1. Ingress, JWT Revocation & Replay Nonce Verification |
| client | mw | POST /api/v1/venue/reservations (JWT + CSRF + Nonce) | emphasis |
| mw | redis | Check IAccountRevocationCache & Replay Nonce | security |
| redis | mw | Token Active & Nonce Fresh | return |
| phase | 2. Tenant Context & PBAC Policy Evaluation |
| mw | pbac | Evaluate [PermissionRequired] + Tenant Claim | security |
| pbac | mw | Policy Granted | return |
| phase | 3. Expression-Tree Tenant-Filtered Persistence |
| mw | db | Execute Handler -> SaveChangesAsync (TenantId == Current) | emphasis |
| db | client | 200 OK Result<T> (Sensitive Fields Redacted) | return |

@callout level=warning title="Fail-Closed Account Revocation & Cross-Tenant Guard"
If a user's role or session is revoked, \`IAccountRevocationCache\` immediately blocks active 15-minute JWTs before they expire. At the data layer, \`BaseDbContext\` rejects any entity mutation whose \`TenantId\` mismatches the authenticated \`ICurrentUser.TenantId\`.[](source:jwt_revocation)

## How does Dual-Mode persistence adapt across PostgreSQL, SQL Server, and Oracle? {#dual-mode-table}

| Persistence Dimension | Mode 1: Single Physical Database | Mode 2: Multi-Database (Per-Module DBs) |
| --- | --- | --- |
| Connection Config {#row-conn} | Shared \`Database:ConnectionString\` {good:Zero infra overhead} | \`Database:Modules:{Module}:ConnectionString\` {good:Independent scaling} |
| Schema Isolation {#row-schema} | Mandatory \`identity.*\`, \`venue.*\`, \`crm.*\`, \`pricing.*\` {good:Zero dbo/public pollution} | Retains module schema inside dedicated physical database |
| Outbox & Receipts {#row-outbox} | Per-schema \`{module}.outbox_messages\` & \`idempotency_receipts\` | Per-database \`{module}.outbox_messages\` & \`idempotency_receipts\` |
| Provider Support {#row-prov} | PostgreSQL, SQL Server, Oracle (<=30-char safe identifiers) | Can mix providers per module without changing Domain/Application code |

## How are the middleware security gates and multi-provider DbContexts implemented? {#sec-code}

@code source=mw_sec_stages language=csharp

@code source=db_multi_provider language=csharp
`
  },
  {
    id: "backend-middleware-workflow",
    pillar: "backend",
    mode: "workflow",
    title: "29-Stage Zero-Trust HTTP Security & PBAC Ingress Workflow",
    subtitle: "Exact Execution Flow of MiddlewarePipeline.cs: Network Hardening -> Auth & Blacklist -> Replay & CSRF -> Tenant & PBAC -> AstraFlow Dispatch",
    description: "Native Archify Workflow v2 diagram modeling every security gate in SCRIPE-Backend's MiddlewarePipeline.cs with failure rejection branches.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend",
    spec: {
      schema_version: 2,
      diagram_type: "workflow",
      meta: {
        title: "SCRIPE-Backend 29-Stage Zero-Trust HTTP Security Pipeline",
        animation: "trace",
        visual_preset: "signal-flow",
        quality_profile: "showcase",
        output: "public/archify-hub/backend-middleware-workflow.html",
        repository: REPO_BACKEND
      },
      lanes: [
        { id: "ingress", label: "1. Network & Telemetry" },
        { id: "auth_gate", label: "2. JWT, CSRF & Replay Gate" },
        { id: "reject_lane", label: "3. Fail-Closed Rejection", variant: "exception" },
        { id: "pbac_cqrs", label: "4. Tenant, PBAC & AstraFlow" }
      ],
      phases: [
        { id: "p_net", label: "Ingress & Quota", fromCol: 0, toCol: 1 },
        { id: "p_sec", label: "Auth & Replay", fromCol: 2, toCol: 3, variant: "emphasis" },
        { id: "p_exec", label: "PBAC & CQRS", fromCol: 4, toCol: 5, variant: "dashed" }
      ],
      groups: [
        { id: "g_auth", label: "Zero-Trust Token Gate", lane: "auth_gate", fromCol: 2, toCol: 3, variant: "emphasis" },
        { id: "g_reject", label: "RFC 7807 ProblemDetails Stops", lane: "reject_lane", fromCol: 1, toCol: 4, variant: "security" },
        { id: "g_dispatch", label: "Authorized Domain Execution", lane: "pbac_cqrs", fromCol: 4, toCol: 5, variant: "dashed" }
      ],
      mainPath: ["req_in", "rate_lim", "jwt_rev", "csrf_rep", "tenant_pbac", "astraflow_ok"],
      nodes: [
        { id: "req_in", lane: "ingress", col: 0, type: "external", label: "HTTPS Ingress", sublabel: "TLS + Trace", tag: "TLS 1.3", width: 112, sources: [{ path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 48, end_line: 104, label: "Early Middleware" }] },
        { id: "rate_lim", lane: "ingress", col: 1, type: "security", label: "Rate Limiter", sublabel: "Quota guard", width: 112, sources: [{ path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 160, end_line: 215, label: "Origin & Rate Limiting" }] },
        { id: "err_429", lane: "reject_lane", col: 1, type: "security", label: "429 Stop", sublabel: "Quota limit", width: 112, sources: [{ path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 196, end_line: 215, label: "429 Reject" }] },
        { id: "jwt_rev", lane: "auth_gate", col: 2, type: "security", label: "JWT & Revoke", sublabel: "Redis cache", tag: "Fail-Closed", width: 112, sources: [{ path: "src/Core/Core.Infrastructure/DependencyInjection.cs", line: 544, end_line: 652, label: "JWT Revocation" }] },
        { id: "err_401", lane: "reject_lane", col: 2, type: "security", label: "401 Stop", sublabel: "Revoked JWT", width: 112, sources: [{ path: "src/Core/Core.Infrastructure/DependencyInjection.cs", line: 590, end_line: 650, label: "401 Reject" }] },
        { id: "csrf_rep", lane: "auth_gate", col: 3, type: "security", label: "CSRF & Replay", sublabel: "Nonce gate", width: 112, sources: [{ path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 230, end_line: 275, label: "CSRF & Replay" }] },
        { id: "err_409", lane: "reject_lane", col: 3, type: "security", label: "409 Stop", sublabel: "Replay nonce", width: 112, sources: [{ path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 245, end_line: 275, label: "409 Reject" }] },
        { id: "tenant_pbac", lane: "pbac_cqrs", col: 4, type: "backend", label: "Tenant & PBAC", sublabel: "Policy gate", tag: "RBAC+ABAC", width: 112, sources: [{ path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 266, end_line: 293, label: "Tenant & PBAC" }] },
        { id: "err_403", lane: "reject_lane", col: 4, type: "security", label: "403 Stop", sublabel: "PBAC denied", width: 112, sources: [{ path: "src/Host/API/Extensions/MiddlewarePipeline.cs", line: 280, end_line: 293, label: "403 Reject" }] },
        { id: "astraflow_ok", lane: "pbac_cqrs", col: 5, type: "messagebus", label: "AstraFlow", sublabel: "3-TX + Outbox", tag: "Result<T>", width: 112, sources: [{ path: "src/Core/Core.Application/DependencyInjection.cs", line: 59, end_line: 117, label: "AstraFlow Mediator" }] }
      ],
      edges: [
        { id: "bwe1", from: "req_in", to: "rate_lim", variant: "default" },
        { id: "bwe2", from: "rate_lim", to: "jwt_rev", label: "ok", variant: "emphasis" },
        { id: "bwe3", from: "rate_lim", to: "err_429", label: "429", variant: "security", role: "error" },
        { id: "bwe4", from: "jwt_rev", to: "csrf_rep", label: "valid", variant: "emphasis" },
        { id: "bwe5", from: "jwt_rev", to: "err_401", label: "401", variant: "security", role: "error" },
        { id: "bwe6", from: "csrf_rep", to: "tenant_pbac", label: "fresh", variant: "emphasis" },
        { id: "bwe7", from: "csrf_rep", to: "err_409", label: "409", variant: "security", role: "error" },
        { id: "bwe8", from: "tenant_pbac", to: "astraflow_ok", label: "allow", variant: "emphasis" },
        { id: "bwe9", from: "tenant_pbac", to: "err_403", label: "403", variant: "security", role: "error" }
      ],
      cards: [
        {
          dot: "rose",
          title: "Fail-Closed Security Ordering",
          items: [
            "Every stage in MiddlewarePipeline.cs is strictly ordered so unauthenticated or replayed traffic never reaches controllers.",
            "Revoked JWTs are rejected immediately via Redis IAccountRevocationCache."
          ]
        },
        {
          dot: "cyan",
          title: "Tenant & PBAC Enforcement",
          items: [
            "TenantContextValidation binds ICurrentUser.TenantId before PBAC policy evaluation.",
            "All rejections emit standardized RFC 7807 ProblemDetails with X-Correlation-ID."
          ]
        }
      ]
    }
  },
  {
    id: "backend-cqrs-sequence",
    pillar: "backend",
    mode: "sequence",
    title: "AstraFlow 3-Transaction Idempotency & Cross-Module Outbox Sequence",
    subtitle: "Step-by-Step Execution Trace of IdempotencyBehavior.cs, CalculatePriceQuoteCommandHandler.cs, BaseDbContext.cs & OutboxProcessor.cs",
    description: "Native Archify Sequence diagram detailing how SCRIPE-Backend guarantees at-most-once command execution and at-least-once event delivery.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend",
    spec: {
      schema_version: 1,
      diagram_type: "sequence",
      meta: {
        title: "AstraFlow 3-Transaction Command Idempotency & Outbox Sequence",
        output: "public/archify-hub/backend-cqrs-sequence.html",
        column_fit: "spread",
        animation: "trace",
        quality_profile: "showcase",
        repository: REPO_BACKEND
      },
      participants: [
        { id: "ctrl", type: "backend", label: "QuotesCtrl", sublabel: "REST API", sources: [{ path: "src/Host/API/Controllers/CatalogPricing/PriceQuotesController.cs", line: 16, end_line: 58, label: "PriceQuotesController" }] },
        { id: "idem", type: "security", label: "Idempotency", sublabel: "3-TX Guard", sources: [{ path: "src/Core/Core.Application/Behaviors/IdempotencyBehavior.cs", line: 61, end_line: 133, label: "IdempotencyBehavior" }] },
        { id: "redis", type: "database", label: "Redis L1", sublabel: "Fast Cache", sources: [{ path: "src/Core/Core.Application/Behaviors/IdempotencyBehavior.cs", line: 61, end_line: 133, label: "L1 Receipt Cache" }] },
        { id: "handler", type: "backend", label: "QuoteHandler", sublabel: "Domain CQRS", sources: [{ path: "src/Modules/CatalogPricing/CatalogPricing.Application/Commands/CalculatePriceQuoteCommandHandler.cs", line: 86, end_line: 166, label: "CalculatePriceQuoteCommandHandler" }] },
        { id: "db", type: "database", label: "BaseDbContext", sublabel: "Schema + Outbox", sources: [{ path: "src/Core/Core.Infrastructure/Database/BaseDbContext.cs", line: 280, end_line: 361, label: "BaseDbContext SaveChanges" }] },
        { id: "outbox", type: "messagebus", label: "OutboxWorker", sublabel: "Event Poll", sources: [{ path: "src/Core/Core.Infrastructure/Outbox/OutboxProcessor.cs", line: 55, end_line: 176, label: "OutboxProcessorJob" }] }
      ],
      segments: [
        { from: 145, to: 315, label: "1. L1 Check & TX-1 InProgress Claim" },
        { from: 330, to: 535, label: "2. TX-2 Domain + Outbox & TX-3 Encrypted Receipt" },
        { from: 550, to: 650, label: "3. Async Outbox Poll & Inbox Delivery" }
      ],
      messages: [
        { id: "bm1", from: "ctrl", to: "idem", y: 160, label: "Send(CalculatePriceQuoteCommand)", variant: "emphasis" },
        { id: "bm2", from: "idem", to: "redis", y: 194, label: "GET idempotency:receipt:key", variant: "default" },
        { id: "bm3", from: "redis", to: "idem", y: 228, label: "L1 cache miss", variant: "return" },
        { id: "bm4", from: "idem", to: "db", y: 264, label: "TX-1: INSERT InProgress receipt (2m lease)", variant: "security" },
        { id: "bm5", from: "db", to: "idem", y: 300, label: "unique key lock acquired", variant: "return" },
        { id: "bm6", from: "idem", to: "handler", y: 346, label: "next() -> Handle(command)", variant: "emphasis" },
        { id: "bm7", from: "handler", to: "db", y: 382, label: "TX-2: Save PriceQuote + AuditLog + OutboxMessage", variant: "emphasis" },
        { id: "bm8", from: "db", to: "handler", y: 418, label: "committed -> map DTO [AstraGenerateMapping]", variant: "return" },
        { id: "bm9", from: "handler", to: "idem", y: 452, label: "Result.Success(PriceQuoteResponse)", variant: "return" },
        { id: "bm10", from: "idem", to: "db", y: 486, label: "TX-3: UPDATE receipt Completed (AES-GCM)", variant: "security" },
        { id: "bm11", from: "idem", to: "redis", y: 522, label: "SET L1 receipt cache (24h TTL)", variant: "dashed" },
        { id: "bm12", from: "idem", to: "ctrl", y: 566, label: "201 Created Result<PriceQuoteResponse>", variant: "return" },
        { id: "bm13", from: "outbox", to: "db", y: 602, label: "poll unprocessed pricing.outbox_messages", variant: "dashed" },
        { id: "bm14", from: "db", to: "outbox", y: 636, label: "dispatch batch -> mark ProcessedOnUtc", variant: "return" }
      ],
      activations: [
        { participant: "ctrl", from: 155, to: 575, type: "backend" },
        { participant: "idem", from: 160, to: 570, type: "security" },
        { participant: "redis", from: 188, to: 235, type: "database" },
        { participant: "handler", from: 340, to: 458, type: "backend" },
        { participant: "db", from: 258, to: 494, type: "database" },
        { participant: "outbox", from: 596, to: 644, type: "messagebus" }
      ],
      cards: [
        {
          dot: "rose",
          title: "TX-1 Autonomous Lease Claim",
          items: [
            "TX-1 commits an InProgress receipt row before handler execution.",
            "Concurrent duplicate requests hit the unique index and receive 409 Conflict immediately."
          ]
        },
        {
          dot: "emerald",
          title: "TX-2 Atomic Domain + Outbox",
          items: [
            "BaseDbContext extracts AggregateRoot.DomainEvents into schema-local outbox_messages in the same transaction.",
            "AuditLog diffs and UTC timestamps are stamped automatically."
          ]
        },
        {
          dot: "cyan",
          title: "TX-3 AES-GCM Receipt & L1 Replay",
          items: [
            "Completed response payloads are encrypted with AES-GCM in idempotency_receipts and cached in Redis L1.",
            "Safe retries replay the exact Result<T> response without re-running business logic."
          ]
        }
      ]
    }
  },
  {
    id: "backend-erd",
    pillar: "backend",
    mode: "erd",
    title: "SCRIPE-Backend Multi-Schema Physical Entity-Relationship Model (ERD)",
    subtitle: "Table-First Physical Schema Model across identity.*, venue.*, catalog_pricing.*, finance.*, crm.* & Per-Schema Outbox/Receipts",
    description: "Native Archify ERD diagram with 3 Guided Views showing physical tables, primary/foreign/unique keys, logical cross-module GUID references, and schema bands.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend",
    spec: {
      schema_version: 1,
      diagram_type: "erd",
      meta: {
        title: "SCRIPE-Backend Multi-Schema Physical Data Model (ERD)",
        locale: "en",
        output: "public/archify-hub/backend-erd.html",
        quality_profile: "showcase",
        repository: REPO_BACKEND,
        views: [
          {
            id: "identity_venue",
            label: "1. Identity & Venue Core",
            focus: ["identity_tenants", "identity_users", "venue_resources", "venue_reservations"],
            note: "Tenant and user roots in identity.* linked logically to schedulable resources and reservations in venue.*."
          },
          {
            id: "commercial_settlement",
            label: "2. Pricing, Finance & CRM",
            focus: ["venue_reservations", "pricing_quotes", "finance_invoices", "crm_opportunities"],
            note: "Commercial quote snapshots in catalog_pricing.* link logically to reservations, invoices, and CRM opportunities."
          },
          {
            id: "outbox_idempotency",
            label: "3. Per-Schema Outbox & Receipts",
            focus: ["venue_reservations", "pricing_quotes", "module_outbox", "module_receipts"],
            note: "Every module schema owns dedicated outbox_messages and idempotency_receipts tables committed in the same transaction."
          }
        ]
      },
      layout: {
        mode: "grid",
        gapY: 40,
        gapX: 76
      },
      entities: [
        {
          id: "identity_tenants",
          label: "identity.tenants",
          tag: "identity",
          row: 0,
          col: 0,
          width: 250,
          sources: [{ path: "src/Modules/Identity/Identity.Domain/Entities/Tenant.cs", line: 1, end_line: 70, label: "Tenant Entity" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "identifier", type: "varchar(80)", key: "uk" },
            { name: "name_en", type: "varchar(200)" },
            { name: "edition_id", type: "uuid" },
            { name: "is_active", type: "boolean" }
          ]
        },
        {
          id: "identity_users",
          label: "identity.users",
          tag: "identity",
          row: 1,
          col: 0,
          width: 250,
          sources: [{ path: "src/Modules/Identity/Identity.Domain/Entities/User.cs", line: 1, end_line: 80, label: "User Entity" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "tenant_id", type: "uuid", key: "fk", references: "identity_tenants.id" },
            { name: "email", type: "varchar(256)", key: "uk" },
            { name: "two_factor_enabled", type: "boolean" },
            { name: "row_version", type: "bytea" }
          ]
        },
        {
          id: "venue_resources",
          label: "venue.schedulable_resources",
          tag: "venue",
          row: 0,
          col: 1,
          width: 260,
          sources: [{ path: "src/Modules/Venue/Venue.Domain/Entities/SchedulableResource.cs", line: 1, end_line: 60, label: "SchedulableResource" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "tenant_id", type: "uuid", key: "fk", references: "identity_tenants.id" },
            { name: "code", type: "varchar(64)", key: "uk" },
            { name: "resource_type", type: "varchar(40)" },
            { name: "is_active", type: "boolean" }
          ]
        },
        {
          id: "venue_reservations",
          label: "venue.reservations",
          tag: "venue",
          row: 1,
          col: 1,
          width: 260,
          sources: [{ path: "src/Modules/Venue/Venue.Domain/Entities/Reservation.cs", line: 1, end_line: 90, label: "Reservation Aggregate" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "tenant_id", type: "uuid", key: "fk", references: "identity_tenants.id" },
            { name: "resource_id", type: "uuid", key: "fk", references: "venue_resources.id" },
            { name: "price_quote_id", type: "uuid", key: "fk", references: "pricing_quotes.id" },
            { name: "start_time_utc", type: "timestamptz" },
            { name: "status", type: "varchar(32)" }
          ]
        },
        {
          id: "pricing_quotes",
          label: "catalog_pricing.price_quotes",
          tag: "pricing",
          row: 0,
          col: 2,
          width: 260,
          sources: [{ path: "src/Modules/CatalogPricing/CatalogPricing.Domain/Entities/PriceQuote.cs", line: 1, end_line: 70, label: "PriceQuote Snapshot" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "tenant_id", type: "uuid", key: "fk", references: "identity_tenants.id" },
            { name: "quote_number", type: "varchar(48)", key: "uk" },
            { name: "total_amount", type: "numeric(18,2)" },
            { name: "expires_at_utc", type: "timestamptz" }
          ]
        },
        {
          id: "finance_invoices",
          label: "finance.customer_invoices",
          tag: "finance",
          row: 1,
          col: 2,
          width: 260,
          sources: [{ path: "src/Modules/Finance/Finance.Domain/Entities/CustomerInvoice.cs", line: 1, end_line: 60, label: "CustomerInvoice" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "tenant_id", type: "uuid", key: "fk", references: "identity_tenants.id" },
            { name: "invoice_number", type: "varchar(48)", key: "uk" },
            { name: "reservation_id", type: "uuid", key: "fk", references: "venue_reservations.id" },
            { name: "total_due", type: "numeric(18,2)" }
          ]
        },
        {
          id: "crm_opportunities",
          label: "crm.opportunities",
          tag: "crm",
          row: 0,
          col: 3,
          width: 250,
          sources: [{ path: "src/Modules/CRM/CRM.Domain/Entities/CrmOpportunity.cs", line: 1, end_line: 90, label: "CrmOpportunity" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "tenant_id", type: "uuid", key: "fk", references: "identity_tenants.id" },
            { name: "owner_user_id", type: "uuid", key: "fk", references: "identity_users.id" },
            { name: "expected_value", type: "numeric(18,2)" },
            { name: "status", type: "varchar(32)" }
          ]
        },
        {
          id: "module_outbox",
          label: "{schema}.outbox_messages",
          tag: "reliability",
          row: 1,
          col: 3,
          width: 250,
          sources: [{ path: "src/Core/Core.Infrastructure/Outbox/OutboxMessage.cs", line: 1, end_line: 44, label: "OutboxMessage" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "tenant_id", type: "uuid" },
            { name: "event_type", type: "varchar(256)" },
            { name: "occurred_on_utc", type: "timestamptz" },
            { name: "processed_on_utc", type: "timestamptz" }
          ]
        },
        {
          id: "module_receipts",
          label: "{schema}.idempotency_receipts",
          tag: "reliability",
          row: 2,
          col: 3,
          width: 250,
          sources: [{ path: "src/Core/Core.Domain/Entities/ModuleIdempotencyReceipt.cs", line: 1, end_line: 75, label: "ModuleIdempotencyReceipt" }],
          attributes: [
            { name: "id", type: "uuid", key: "pk" },
            { name: "key_hash", type: "varchar(128)", key: "uk" },
            { name: "status", type: "varchar(24)" },
            { name: "response_cipher", type: "bytea" },
            { name: "expires_at_utc", type: "timestamptz" }
          ]
        }
      ],
      relationships: [
        { id: "rel_user_tenant", from: "identity_users", to: "identity_tenants", label: "belongs to", fromCardinality: "many", toCardinality: "one" },
        { id: "rel_res_resource", from: "venue_reservations", to: "venue_resources", label: "books slot", fromCardinality: "many", toCardinality: "one" },
        { id: "rel_quote_resource", from: "pricing_quotes", to: "venue_resources", label: "prices resource", fromCardinality: "many", fromOptional: true, toCardinality: "one", identifying: false },
        { id: "rel_inv_res", from: "finance_invoices", to: "venue_reservations", label: "logical booking id", fromCardinality: "many", fromOptional: true, toCardinality: "one", identifying: false },
        { id: "rel_inv_quote", from: "finance_invoices", to: "pricing_quotes", label: "settles quote", fromCardinality: "many", fromOptional: true, toCardinality: "one", identifying: false },
        { id: "rel_opp_quote", from: "pricing_quotes", to: "crm_opportunities", label: "commercial offer", fromCardinality: "many", fromOptional: true, toCardinality: "one", identifying: false },
        { id: "rel_inv_outbox", from: "module_outbox", to: "finance_invoices", label: "same TX event", fromCardinality: "many", toCardinality: "one", identifying: false },
        { id: "rel_outbox_receipt", from: "module_receipts", to: "module_outbox", label: "3-TX receipt", fromCardinality: "one", toCardinality: "many", identifying: false }
      ],
      cards: [
        {
          dot: "cyan",
          title: "Strict Schema Isolation",
          items: [
            "Every module owns its isolated schema (identity.*, venue.*, catalog_pricing.*, finance.*, crm.*).",
            "Physical foreign keys exist only within the same module schema."
          ]
        },
        {
          dot: "amber",
          title: "Logical Cross-Module References",
          items: [
            "Cross-module relationships (dashed) use logical UUID columns without physical DB foreign keys.",
            "This allows Mode 2 to split any module onto its own physical database server with zero schema changes."
          ]
        },
        {
          dot: "emerald",
          title: "Per-Schema Outbox & Receipts",
          items: [
            "Every module schema migrates its own outbox_messages, inbox_messages, and idempotency_receipts tables.",
            "Domain state, audit logs, and outbox events commit in a single ACID transaction."
          ]
        }
      ]
    }
  },
  {
    id: "backend-class",
    pillar: "backend",
    mode: "class",
    title: "SCRIPE-Backend Clean Architecture & AstraFlow Class Hierarchy",
    subtitle: "C# Class & Contract Model: Entity -> AuditableEntity -> AggregateRoot, IDomainEvent, IdempotencyBehavior, BaseDbContext & Reservation",
    description: "Native Archify Class diagram illustrating the core C# abstractions, domain primitives, pipeline behaviors, and aggregate roots in SCRIPE-Backend.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend",
    spec: {
      schema_version: 1,
      diagram_type: "class",
      meta: {
        title: "SCRIPE-Backend Core Domain, Application & Infrastructure Class Model",
        subtitle: "AggregateRoot inherits AuditableEntity and raises IDomainEvent; BaseDbContext and IdempotencyBehavior guard persistence.",
        output: "public/archify-hub/backend-class.html",
        quality_profile: "showcase",
        repository: REPO_BACKEND
      },
      layout: {
        mode: "grid"
      },
      types: [
        {
          id: "auditable_entity",
          label: "AuditableEntity",
          kind: "abstract",
          sublabel: "GUID PK, UTC audit, IsDeleted & RowVersion",
          row: 0,
          col: 0,
          sources: [{ path: "src/Core/Core.Domain/Primitives/AuditableEntity.cs", line: 1, end_line: 14, label: "AuditableEntity.cs" }],
          attributes: [
            { name: "Id", type: "Guid", visibility: "public" },
            { name: "CreatedAt", type: "DateTime", visibility: "public" },
            { name: "IsDeleted", type: "bool", visibility: "public" },
            { name: "RowVersion", type: "byte[]", visibility: "public" }
          ]
        },
        {
          id: "aggregate_root",
          label: "AggregateRoot",
          kind: "abstract",
          sublabel: "Collects uncommitted domain events for Outbox",
          row: 0,
          col: 1,
          sources: [{ path: "src/Core/Core.Domain/Primitives/AggregateRoot.cs", line: 1, end_line: 29, label: "AggregateRoot.cs" }],
          attributes: [
            { name: "DomainEvents", type: "IReadOnlyCollection<IDomainEvent>", visibility: "public" }
          ],
          methods: [
            { name: "RaiseDomainEvent", parameters: "evt: IDomainEvent", returns: "void", visibility: "protected" },
            { name: "ClearDomainEvents", returns: "void", visibility: "public" }
          ]
        },
        {
          id: "idomain_event",
          label: "IDomainEvent",
          kind: "interface",
          sublabel: "Extends AstraFlow.Contracts.INotification",
          row: 0,
          col: 2,
          sources: [{ path: "src/Core/Core.Domain/Events/IDomainEvent.cs", line: 1, end_line: 45, label: "IDomainEvent.cs" }],
          methods: [
            { name: "OccurredOnUtc", returns: "DateTime", visibility: "public", abstract: true }
          ]
        },
        {
          id: "reservation",
          label: "Reservation",
          kind: "class",
          sublabel: "Venue booking aggregate root (venue.reservations)",
          row: 1,
          col: 0,
          sources: [{ path: "src/Modules/Venue/Venue.Domain/Entities/Reservation.cs", line: 1, end_line: 90, label: "Reservation.cs" }],
          attributes: [
            { name: "TenantId", type: "Guid", visibility: "public" },
            { name: "ResourceId", type: "Guid", visibility: "public" },
            { name: "PriceQuoteId", type: "Guid?", visibility: "public" },
            { name: "Status", type: "ReservationStatus", visibility: "public" }
          ],
          methods: [
            { name: "Confirm", parameters: "quoteId: Guid", returns: "Result", visibility: "public" },
            { name: "Cancel", parameters: "reason: string", returns: "Result", visibility: "public" }
          ]
        },
        {
          id: "price_quote",
          label: "PriceQuote",
          kind: "class",
          sublabel: "Frozen commercial calculation snapshot",
          row: 1,
          col: 1,
          sources: [{ path: "src/Modules/CatalogPricing/CatalogPricing.Domain/Entities/PriceQuote.cs", line: 1, end_line: 70, label: "PriceQuote.cs" }],
          attributes: [
            { name: "TenantId", type: "Guid", visibility: "public" },
            { name: "TotalAmount", type: "decimal", visibility: "public" },
            { name: "ExpiresAtUtc", type: "DateTime", visibility: "public" }
          ],
          methods: [
            { name: "LockQuote", parameters: "bookingId: Guid", returns: "Result", visibility: "public" }
          ]
        },
        {
          id: "base_dbcontext",
          label: "BaseDbContext",
          kind: "abstract",
          sublabel: "Enforces schema, TenantId filter, Audit & Outbox",
          row: 1,
          col: 2,
          sources: [{ path: "src/Core/Core.Infrastructure/Database/BaseDbContext.cs", line: 280, end_line: 361, label: "BaseDbContext.cs" }],
          attributes: [
            { name: "OutboxMessages", type: "DbSet<OutboxMessage>", visibility: "public" },
            { name: "IdempotencyReceipts", type: "DbSet<ModuleIdempotencyReceipt>", visibility: "public" }
          ],
          methods: [
            { name: "SaveChangesAsync", parameters: "ct: CancellationToken", returns: "Task<int>", visibility: "public" }
          ]
        }
      ],
      relationships: [
        { id: "agg_inherits_audit", from: "aggregate_root", to: "auditable_entity", kind: "inheritance" },
        { id: "agg_raises_event", from: "aggregate_root", to: "idomain_event", kind: "aggregation", label: "raises" },
        { id: "res_inherits_agg", from: "reservation", to: "aggregate_root", kind: "inheritance" },
        { id: "quote_inherits_agg", from: "price_quote", to: "aggregate_root", kind: "inheritance" },
        { id: "res_links_quote", from: "reservation", to: "price_quote", kind: "dependency", label: "PriceQuoteId" },
        { id: "db_persists_agg", from: "base_dbcontext", to: "aggregate_root", kind: "dependency", label: "extracts Outbox" }
      ]
    }
  },
  {
    id: "backend-lifecycle",
    pillar: "backend",
    mode: "lifecycle",
    title: "Venue Reservation, Commercial Snapshot & Idempotency State Machine",
    subtitle: "Domain State Transitions from ReservationLifecycle.cs & PriceQuote.cs: SlotHold -> Quoted -> Confirmed -> CheckedIn -> Settled / Cancelled",
    description: "Native Archify Lifecycle v3 state machine diagram modeling the guarded transitions, invariants, and recovery paths of a Venue Reservation.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend",
    spec: {
      schema_version: 3,
      diagram_type: "lifecycle",
      meta: {
        title: "SCRIPE-Backend Venue Reservation & Commercial Quote Lifecycle",
        output: "public/archify-hub/backend-lifecycle.html",
        animation: "trace",
        quality_profile: "showcase",
        repository: REPO_BACKEND
      },
      mainPath: ["slot_hold", "quote_frozen", "confirmed", "checked_in", "settled"],
      states: [
        { id: "slot_hold", type: "start", label: "SlotHold", sublabel: "TTL lock active", tag: "entry", step: "01", sources: [{ path: "src/Modules/Venue/Venue.Domain/Entities/BookingHold.cs", line: 1, end_line: 43, label: "BookingHold.cs" }] },
        { id: "quote_frozen", type: "active", label: "QuoteFrozen", sublabel: "PriceQuote bound", tag: "pricing", step: "02", sources: [{ path: "src/Modules/CatalogPricing/CatalogPricing.Domain/Entities/PriceQuote.cs", line: 1, end_line: 70, label: "PriceQuote.cs" }] },
        { id: "confirmed", type: "active", label: "Confirmed", sublabel: "3-TX + Outbox", tag: "booked", step: "03", sources: [{ path: "src/Modules/Venue/Venue.Domain/Entities/ReservationLifecycle.cs", line: 1, end_line: 90, label: "ReservationLifecycle.cs" }] },
        { id: "checked_in", type: "decision", label: "CheckedIn", sublabel: "arrival gate", tag: "in-play", step: "04", sources: [{ path: "src/Modules/Venue/Venue.Domain/Entities/Reservation.cs", line: 1, end_line: 90, label: "Reservation.cs" }] },
        { id: "settled", type: "success", label: "Settled", sublabel: "invoice closed", tag: "done", step: "05", sources: [{ path: "src/Modules/Finance/Finance.Domain/Entities/CustomerInvoice.cs", line: 1, end_line: 60, label: "CustomerInvoice.cs" }] },
        { id: "approval_wait", type: "waiting", label: "Credit Gate", sublabel: "sponsor review", tag: "pause" },
        { id: "payment_retry", type: "failure", label: "Declined", sublabel: "gateway retry", tag: "retryable" },
        { id: "rescheduled", type: "waiting", label: "Rescheduled", sublabel: "slot move wait", tag: "wait" },
        { id: "cancelled", type: "failure", label: "Cancelled", sublabel: "slot released", tag: "terminal" },
        { id: "expired", type: "failure", label: "Expired", sublabel: "TTL elapsed", tag: "terminal" }
      ],
      transitions: [
        { id: "t_hold_quote", from: "slot_hold", to: "quote_frozen", label: "quote" },
        { id: "t_quote_conf", from: "quote_frozen", to: "confirmed", label: "confirm" },
        { id: "t_conf_check", from: "confirmed", to: "checked_in", label: "check-in" },
        { id: "t_check_settled", from: "checked_in", to: "settled", label: "settle" },
        { id: "t_quote_approval", from: "quote_frozen", to: "approval_wait", label: "credit gate", variant: "security" },
        { id: "t_approval_conf", from: "approval_wait", to: "confirmed", label: "approved" },
        { id: "t_approval_cancel", from: "approval_wait", to: "cancelled", label: "denied", variant: "security" },
        { id: "t_quote_fail", from: "quote_frozen", to: "payment_retry", label: "declined", variant: "security" },
        { id: "t_fail_quote", from: "payment_retry", to: "quote_frozen", label: "retry", variant: "dashed" },
        { id: "t_conf_resched", from: "confirmed", to: "rescheduled", label: "move" },
        { id: "t_resched_conf", from: "rescheduled", to: "confirmed", label: "rebound" },
        { id: "t_resched_exp", from: "rescheduled", to: "expired", label: "timeout", variant: "security" }
      ],
      cards: [
        {
          dot: "emerald",
          title: "Guarded Main Lifecycle Path",
          items: [
            "Every reservation progresses through SlotHold -> QuoteFrozen -> Confirmed -> CheckedIn -> Settled.",
            "Commercial pricing is frozen in CatalogPricing before Reservation confirmation."
          ]
        },
        {
          dot: "rose",
          title: "Exception & Terminal Exits",
          items: [
            "Payment failures can retry while the BookingHold TTL remains active.",
            "Cancelled and Hold Expired release the schedulable resource back to venue inventory."
          ]
        }
      ]
    }
  },
  {
    id: "backend-astraflow-244-assertion-stop",
    pillar: "backend",
    mode: "explainer",
    title: "SCRIPE Backend AstraFlow 2.4.4 Assertion Migration Stop",
    subtitle: "Confirmed public API gaps, preserved failure reasons, and the .NET 10 resume gate",
    description: "A verified migration checkpoint that separates supported AstraFlow 2.4.4 call-site changes from missing assertion context overloads.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE",
    content: `# Why is the SCRIPE AstraFlow 2.4.4 assertion migration paused? {#astraflow-244-assertion-stop}

AstraFlow 2.4.4 supports the screenshot's \`BeTrue(reason)\` call, but several other SCRIPE assertion reason overloads and nullable equality shapes remain unavailable.[](source:migration)

- All 16 AstraFlow package pins and the local CLI are on 2.4.4.
- The backend remains on .NET 10.
- 109 typed-result calls were migrated to documented AstraFlow APIs.
- The isolated solution build still reports 66 unique compiler errors, including confirmed context API gaps.[](source:release)

@answer scope="SCRIPE backend · AstraFlow 2.4.4 · .NET 10"
@meta locale=en quality_profile=showcase
@source migration title="AstraFlow.Assertions 2.4.4 migration guide" url=https://github.com/seifmoustafa/AstraFlow/blob/v2.4.4/src/AstraFlow.Assertions/docs/assertion-migration.md
@source release title="AstraFlow 2.4.4 package-family README" url=https://github.com/seifmoustafa/AstraFlow/blob/v2.4.4/README.md

## What does 2.4.4 resolve? {#fixed-shape}

The screenshot's boolean reason overload compiles in 2.4.4. SCRIPE keeps the message in all four \`ResultAssertions\` helper sites. Type checks that need the asserted value now use \`BeOfTypeAndWhich<T>()\` or \`BeAssignableToAndWhich<T>()\`, as the migration guide directs.

## Which public signatures still block full context parity? {#api-gaps}

| Assertion | Current package shape | SCRIPE context that cannot be kept |
| --- | --- | --- |
| String prefix | \`StartWith(prefix)\` | The custom failure reason |
| Regex | \`MatchRegex(pattern, timeout)\` | A custom reason alongside the required finite timeout |
| Nullable equality | \`Be(T expected)\` | Equality when the expected value is \`T?\` and may be null |
| Inclusive comparison | \`BeGreaterThanOrEqualTo(value)\` | The explanation for the invariant |
| Reference/GUID inequality | \`BeSameAs(value)\`, \`NotBe(guid)\` | The test's diagnostic context |

The compiler confirms these call shapes against the restored 2.4.4 package. The migration guide says the package is not a drop-in replacement for every AwesomeAssertions API, so this report requests explicit compatibility coverage.

## What is the safe resume gate? {#resume-gate}

Keep the .NET 10 migration paused until AstraFlow publishes a 2.4.x patch that covers the listed APIs or the maintainer explicitly resolves each compatibility case. Then verify the NuGet package and publish workflow, rebuild the backend, and continue the full package-family audit.

@workflow id=astraflow-migration-gate title="AstraFlow assertion migration gate"
| gap | Confirm package gap | security |
| report | Send evidence to AstraFlow | backend |
| patch | Publish 2.4.x fix | external |
| verify | Check APIs and backend build | backend |
| resume | Continue ecosystem migration | backend |
| gap > report | compiler + XML |
| report > patch | maintainers respond |
| patch > verify | published package |
| verify > resume | all required calls compile | emphasis |
`
  }
];
