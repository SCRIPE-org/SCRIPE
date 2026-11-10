export const REPO_ROOT = {
  url: "https://github.com/SCRIPE-org/SCRIPE.git",
  provider: "github",
  link_mode: "web",
  revision: "ffc972a40a448abee3f41b394bd3e823457fc346",
};

export const FULLSTACK_SPECS = [
  {
    id: "fullstack-architecture",
    pillar: "fullstack",
    mode: "architecture",
    title: "SCRIPE v6.0 Full-Stack System Architecture (5 Guided Views)",
    subtitle: "Interactive Full-Stack Topology: Next.js 16 MVVM Portal -> 29-Stage Security Ingress -> AstraFlow 2.3.0 CQRS -> 18 Domain Modules -> Dual-Mode DB & SignalR",
    description: "Native Archify Architecture diagram with 5 Guided Views, live comet animations, Route Probe, Semantic Lens, and pinned monorepo provenance.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE",
    spec: {
      schema_version: 1,
      diagram_type: "architecture",
      meta: {
        title: "SCRIPE v6.0 Full-Stack Operating System Architecture",
        locale: "en",
        output: "public/archify-hub/fullstack-architecture.html",
        quality_profile: "showcase",
        repository: REPO_ROOT,
        views: [
          {
            id: "full_stack_overview",
            label: "1. Complete Full-Stack OS",
            focus: ["edge_guard", "mvvm_ui", "mvvm_data", "api_service", "http_security", "astraflow_bus", "domain_modules", "base_db", "outbox_signalr", "redis_cluster"],
            note: "Complete end-to-end topology across Next.js 16 MVVM, .NET 10 AstraFlow 2.3.0 Monolith, Dual-Mode Persistence, and Real-Time SignalR."
          },
          {
            id: "mvvm_to_cqrs_write",
            label: "2. 5-Layer MVVM -> 3-TX Command Path",
            focus: ["mvvm_ui", "mvvm_data", "api_service", "http_security", "astraflow_bus", "domain_modules", "base_db"],
            note: "Traces a mutating command from the React 19 View through ApiService idempotency headers, 29-stage security, and 3-TX backend commit."
          },
          {
            id: "outbox_realtime_loop",
            label: "3. Transactional Outbox & SignalR Loop",
            focus: ["domain_modules", "base_db", "outbox_signalr", "mvvm_ui", "astraflow_bus"],
            note: "Shows how domain events saved in BaseDbContext are polled by OutboxProcessorJob and pushed live to React 19 Views via SignalR."
          },
          {
            id: "zero_trust_security",
            label: "4. 5-Layer Security & Tenant Isolation",
            focus: ["edge_guard", "api_service", "http_security", "redis_cluster", "base_db"],
            note: "Highlights Next.js Edge proxy, RouteGuard, single-flight 401 refresh mutex, 29-stage middleware, Redis revocation, and DB tenant filters."
          },
          {
            id: "cli_governance_gate",
            label: "5. CLI Toolchain & Universal Check Gate",
            focus: ["scripe_cli", "mvvm_ui", "domain_modules", "base_db"],
            note: "Demonstrates how scripe-cli (193 commands) governs scaffolding, migrations, locale parity, and Clean Architecture boundaries."
          }
        ]
      },
      components: [
        {
          id: "edge_guard",
          type: "security",
          label: "Edge Proxy & RouteGuard",
          sublabel: "proxy.ts + PBAC Gate",
          tag: "Layer 1-3 Client",
          pos: [40, 60],
          size: [155, 64],
          sources: [
            { path: "AGENTS.md", line: 95, end_line: 115, label: "Frontend MVVM & Route Invariants" }
          ]
        },
        {
          id: "mvvm_ui",
          type: "frontend",
          label: "Views & @core/ui/*",
          sublabel: "Next.js 16 + React 19",
          tag: "Nexus Tokens",
          pos: [40, 200],
          size: [155, 64],
          sources: [
            { path: "AGENTS.md", line: 102, end_line: 130, label: "@core/ui/* & Bilingual EN/AR Laws" }
          ]
        },
        {
          id: "mvvm_data",
          type: "frontend",
          label: "ViewModel & Repository",
          sublabel: "TanStack + Zustand + DI",
          tag: "5-Layer MVVM",
          pos: [260, 200],
          size: [155, 64],
          sources: [
            { path: "AGENTS.md", line: 95, end_line: 108, label: "View -> VM -> Repo -> Service" }
          ]
        },
        {
          id: "api_service",
          type: "frontend",
          label: "ApiService Gateway",
          sublabel: "401 Mutex + Idempotency",
          tag: "Single-Flight",
          pos: [260, 60],
          size: [155, 64],
          sources: [
            { path: "AGENTS.md", line: 98, end_line: 101, label: "IApiService HTTP boundary" }
          ]
        },
        {
          id: "scripe_cli",
          type: "cloud",
          label: "scripe-cli Toolchain",
          sublabel: "193 Commands + Check Gate",
          tag: "CLI-First",
          pos: [40, 360],
          size: [155, 64],
          sources: [
            { path: "AGENTS.md", line: 32, end_line: 64, label: "Core Development & Verification Commands" }
          ]
        },
        {
          id: "http_security",
          type: "security",
          label: "29-Stage Security Gate",
          sublabel: "JWT + CSRF + Replay + PBAC",
          tag: "Zero-Trust",
          pos: [510, 60],
          size: [160, 64],
          sources: [
            { path: "AGENTS.md", line: 139, end_line: 152, label: "5-Layer Defense Architecture" }
          ]
        },
        {
          id: "astraflow_bus",
          type: "messagebus",
          label: "AstraFlow 2.3.0 Mediator",
          sublabel: "6 Behaviors + 3-TX Idem",
          tag: "927+ Handlers",
          pos: [510, 200],
          size: [160, 64],
          sources: [
            { path: ".agents/rules/astraflow-ecosystem-and-evolution.md", line: 13, end_line: 34, label: "AstraFlow 15-Package Ecosystem" }
          ]
        },
        {
          id: "redis_cluster",
          type: "database",
          label: "Redis L1 & Locks",
          sublabel: "Revocation + HybridCache",
          tag: "Sub-2ms",
          pos: [760, 60],
          size: [155, 64],
          sources: [
            { path: "AGENTS.md", line: 131, end_line: 137, label: "Performance & Caching Invariants" }
          ]
        },
        {
          id: "domain_modules",
          type: "backend",
          label: "18 Domain Modules",
          sublabel: "Venue / CRM / Pricing / Fin",
          tag: "Result<T>",
          pos: [760, 200],
          size: [155, 64],
          sources: [
            { path: "AGENTS.md", line: 69, end_line: 80, label: "3-Project Module Boundary & Result Pattern" }
          ]
        },
        {
          id: "base_db",
          type: "database",
          label: "BaseDbContext & Schemas",
          sublabel: "PG / SQL Server / Oracle",
          tag: "Dual-Mode DB",
          pos: [1000, 200],
          size: [160, 64],
          sources: [
            { path: "AGENTS.md", line: 81, end_line: 94, label: "Dual-Mode Enterprise Persistence" }
          ]
        },
        {
          id: "outbox_signalr",
          type: "cloud",
          label: "Outbox & SignalR Hub",
          sublabel: "Transactional Event Push",
          tag: "At-Least-Once",
          pos: [760, 360],
          size: [155, 64],
          sources: [
            { path: "AGENTS.md", line: 85, end_line: 91, label: "Per-Module Outbox/Inbox & Eventing" }
          ]
        }
      ],
      boundaries: [
        {
          kind: "region",
          label: "SCRIPE-Frontend (Next.js 16 + React 19 SOLID MVVM)",
          wraps: ["edge_guard", "mvvm_ui", "mvvm_data", "api_service"]
        },
        {
          kind: "security-group",
          label: "SCRIPE-Backend (.NET 10 Modular Monolith & AstraFlow 2.3.0)",
          wraps: ["http_security", "astraflow_bus", "redis_cluster", "domain_modules", "base_db", "outbox_signalr"]
        }
      ],
      connections: [
        { id: "c_edge_ui", from: "edge_guard", to: "mvvm_ui", label: "authorized route", variant: "security" },
        { id: "c_ui_vm", from: "mvvm_ui", to: "mvvm_data", label: "UI action", variant: "emphasis" },
        { id: "c_vm_api", from: "mvvm_data", to: "api_service", label: "repo -> service", variant: "emphasis" },
        { id: "c_api_sec", from: "api_service", to: "http_security", label: "HTTPS + JWT + Key", variant: "emphasis" },
        { id: "c_sec_af", from: "http_security", to: "astraflow_bus", label: "ISender.Send", variant: "emphasis" },
        { id: "c_af_redis", from: "astraflow_bus", to: "redis_cluster", label: "L1 receipt & cache" },
        { id: "c_af_mod", from: "astraflow_bus", to: "domain_modules", label: "dispatch handler", variant: "emphasis" },
        { id: "c_mod_db", from: "domain_modules", to: "base_db", label: "atomic SaveChanges", variant: "emphasis" },
        { id: "c_db_outbox", from: "base_db", to: "outbox_signalr", label: "poll outbox_messages", variant: "dashed" },
        { id: "c_outbox_ui", from: "outbox_signalr", to: "mvvm_ui", label: "SignalR push", variant: "dashed" },
        { id: "c_cli_fe", from: "scripe_cli", to: "mvvm_ui", label: "validate-locales", variant: "dashed" },
        { id: "c_cli_be", from: "scripe_cli", to: "domain_modules", label: "arch-check & seed", variant: "dashed" }
      ],
      cards: [
        {
          dot: "emerald",
          title: "Symmetrical Full-Stack Invariants",
          items: [
            "Frontend enforces 5-layer SOLID MVVM (View -> ViewModel -> Repository -> Service -> IApiService) with 100% @core/ui/* primitives.",
            "Backend enforces 3-project Clean Architecture (Domain, Application, Infrastructure) across 18 schema-isolated modules.",
            "Both tiers forbid raw exceptions on business paths, communicating via structured Result<T> envelopes."
          ]
        },
        {
          dot: "rose",
          title: "5-Layer Zero-Trust Security",
          items: [
            "Edge proxy.ts and client RouteGuard validate cookies, PAGE_PERMISSIONS, and Edition entitlements before hydration.",
            "ApiService queues concurrent 401 calls behind a single-flight refresh mutex and injects X-Idempotency-Key.",
            "Backend 29-stage MiddlewarePipeline enforces JWT revocation, CSRF, replay nonces, PBAC, and BaseDbContext TenantId filters."
          ]
        },
        {
          dot: "cyan",
          title: "Transactional Outbox & CLI Governance",
          items: [
            "BaseDbContext commits entity changes, AuditLog diffs, and outbox_messages in one atomic database transaction.",
            "OutboxProcessorJob dispatches integration events and real-time SignalR notifications to connected React clients.",
            "scripe-cli (193 commands) enforces 0 architectural violations via scripe arch-check and scripe check."
          ]
        }
      ]
    }
  },
  {
    id: "fullstack-master-explainer",
    pillar: "fullstack",
    mode: "explainer",
    title: "SCRIPE v6.0 Super Full-Stack Single Source of Truth",
    subtitle: "End-to-End Platform Architecture: Next.js 16 MVVM Portal + .NET 10 AstraFlow Modular Monolith + Dual-Mode Persistence + 193-Command CLI",
    description: "Interactive multi-panel Explainer Board uniting Frontend, Backend, Security, Persistence, Outbox Eventing, and DevOps into one authoritative Single Source of Truth.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE",
    content: `# How do SCRIPE-Frontend and SCRIPE-Backend unite into a zero-trust operating system? {#scripe-fullstack-ssot}

SCRIPE v6.0 pairs a **5-layer MVVM Next.js 16 portal** with an **18-module .NET 10 modular monolith** governed by \`scripe-cli\`.[](source:agents_constitution)

- Frontend features live in isolated sub-modules following \`View -> ViewModel -> Repository -> Service -> IApiService\` with co-located EN/AR locales.[](source:agents_frontend)
- Every API request clears a 29-stage security pipeline and a 6-behavior AstraFlow mediator before returning \`Result<T>\`.[](source:agents_backend)
- \`BaseDbContext\` atomically commits tenant-filtered rows, \`idempotency_receipts\`, and \`outbox_messages\` across PostgreSQL, SQL Server, and Oracle.[](source:agents_persistence)
- \`scripe-cli\` enforces boundary checks (\`scripe arch-check\`), locale parity (\`scripe validate-locales\`), and 11-point UAT readiness.[](source:uat_protocol)

@answer scope="Next.js 16 + React 19 · .NET 10 + AstraFlow 2.3.0 · 18 Backend Modules · 65+ Frontend Sub-Modules · 193 CLI Commands"
@meta locale=en style=editorial quality_profile=showcase repo_url=${REPO_ROOT.url} repo_revision=${REPO_ROOT.revision}
@source agents_constitution title="SCRIPE v6.0 Universal Constitution" path=AGENTS.md lines=15:64
@source agents_backend title="Backend Clean Architecture & AstraFlow Invariants" path=AGENTS.md lines=68:94
@source agents_frontend title="Frontend 5-Layer MVVM, Nexus UI & Bilingual Laws" path=AGENTS.md lines=95:130
@source agents_persistence title="5-Layer Security & Multi-Tenant Persistence" path=AGENTS.md lines=131:156
@source astraflow_lock title="AstraFlow 15-Package Total Ecosystem Lock" path=.agents/rules/astraflow-ecosystem-and-evolution.md lines=13:56
@source uat_protocol title="Permanent 11-Point UAT & Seeding Protocol" path=.agents/rules/uat-readiness-and-seeding.md lines=14:118

## How does a user action travel from a React 19 View to Dual-Mode persistence? {#fullstack-topology}

@diagram architecture id=fullstack-arch source=fullstack-architecture.architecture.json title="SCRIPE v6.0 End-to-End Full-Stack Topology"

@steps id=fullstack-tour
| st_edge |Edge & RouteGuard| Next.js \`proxy.ts\` checks auth cookies at the edge; \`RouteGuard\` verifies \`PAGE_PERMISSIONS\` and Edition entitlements. | fullstack-arch | edge_guard |
| st_mvvm |5-Layer MVVM UI & Data| Views compose \`@core/ui\` primitives and bind to ViewModels (\`useCrudViewModel\`) that call Repositories and Services. | fullstack-arch | mvvm_data |
| st_api |Single-Flight ApiService| Injects Bearer JWT, \`X-Tenant-Id\`, and \`X-Idempotency-Key\`, queuing concurrent 401 responses behind a single refresh mutex. | fullstack-arch | api_service |
| st_sec |29-Stage Security Gate| Enforces rate limits, Redis JWT revocation checks, CSRF tokens, replay nonces, and PBAC authorization. | fullstack-arch | http_security |
| st_af |AstraFlow 2.3.0 Pipeline| Dispatches \`ICommand<T>\` through Logging, Validation, 3-TX Idempotency, Caching, and compile-time \`[AstraGenerateMapping]\`. | fullstack-arch | astraflow_bus |
| st_db |BaseDbContext & Outbox| Commits schema-isolated rows and \`outbox_messages\` in one ACID transaction; \`OutboxProcessor\` broadcasts SignalR updates. | fullstack-arch | base_db |

## How do the 5 frontend MVVM layers and 3 backend transactions coordinate a mutation? {#fullstack-sequence}

@sequence id=e2e-booking-seq title="End-to-End Reservation Confirmation & Single-Flight 401 Recovery"
| actor view | BookingWorkspaceView | frontend | source:agents_frontend |
| actor vm | ViewModel + Repo | frontend | source:agents_frontend |
| actor api | ApiService (401 Mutex) | frontend | source:agents_frontend |
| actor mw | 29-Stage Pipeline | security | source:agents_persistence |
| actor af | AstraFlow + 3-TX Idem | backend | source:astraflow_lock |
| actor db | BaseDbContext + Outbox | database | source:agents_backend |
| phase | 1. Frontend 5-Layer MVVM Dispatch & 401 Mutex |
| view | vm | confirmReservation(slotId, quoteId) | emphasis |
| vm | api | BookingRepository.create() -> Service.post() | emphasis |
| api | mw | POST /api/v1/venue/reservations (X-Idempotency-Key) | security |
| phase | 2. Backend 3-Transaction Idempotency & Atomic Outbox |
| mw | af | PBAC + Replay Verified -> ISender.Send(Command) | emphasis |
| af | db | TX 1: INSERT Reserved Receipt (2m Lease) | security |
| db | af | Claim Committed | return |
| af | db | TX 2: Save Reservation + AuditLog + outbox_messages | emphasis |
| af | db | TX 3: UPDATE Receipt Completed (AES-GCM Envelope) | security |
| af | api | 200 OK Result<ReservationResponse> | return |
| phase | 3. Cache Invalidation & Real-Time SignalR Broadcast |
| api | vm | Unwrap Result<T> -> Map Domain Entity | return |
| vm | view | Invalidate TanStack Query + Semantic Toast | return |
| db | view | OutboxProcessor -> SignalR Live Calendar Sync | dashed |

@callout level=note title="Why pair client X-Idempotency-Key headers with backend 3-TX receipts?"
When \`ApiService\` replays a mutating call after a single-flight \`401\` refresh, it reuses the same \`X-Idempotency-Key\`. \`IdempotencyBehavior\` returns the sealed \`Result<T>\` receipt instead of double-booking.[](source:agents_backend)

## How are architectural invariants enforced symmetrically across the monorepo? {#symmetry-matrix}

| Architectural Dimension | SCRIPE-Frontend (\`Next.js 16 + React 19\`) | SCRIPE-Backend (\`.NET 10 + AstraFlow 2.3.0\`) | Verification Gate (\`scripe-cli\`) |
| --- | --- | --- | --- |
| Layer Boundaries {#row-layers} | \`View -> ViewModel -> Repository -> Service -> IApiService\` {good:Zero fetch in hooks} | \`Controller -> AstraFlow -> Application -> Domain <- Infrastructure\` {good:3 projects/module} | \`scripe arch-check\` (0 boundary errors) |
| Business Error Contract {#row-result} | Envelope unwrap + typed \`ApiError\` + localized toast | \`Result<T>\` & \`Error\` structs {good:Zero business exceptions} | Static analyzers & unit test suite |
| Multi-Tenant Isolation {#row-tenant} | \`useAppStore\` active tenant + \`X-Tenant-Id\` header | \`TenantResolutionMiddleware\` + expression-tree \`TenantId\` filter {good:Zero cross-tenant leak} | Multi-tenant security integration tests |
| Authorization (PBAC) {#row-pbac} | Edge \`proxy.ts\` + \`RouteGuard\` + \`PermissionGate\` | \`[PermissionRequired]\` + \`PermissionAuthorizationHandler\` {good:RBAC+GBAC+ABAC} | \`PermissionSeeder\` & UAT role matrix |
| Design & Localization {#row-i18n} | 100% \`@core/ui\` primitives + Nexus tokens + EN/AR locales {good:Zero inline ternaries} | Bilingual entity columns (\`NameEn\`/\`NameAr\`) + \`Accept-Language\` | \`scripe validate-locales\` (100% EN/AR parity) |

## How is the SCRIPE monorepo structured across its five operational pillars? {#monorepo-tree}

@tree id=monorepo-hierarchy title="SCRIPE v6.0 Monorepo & Pillar Decomposition"
| root | SCRIPE Monorepo (v6.0) | - |
| be | SCRIPE-Backend (.NET 10) | root |
| fe | SCRIPE-Frontend (Next.js 16) | root |
| docs | SCRIPE-Docs-Portal (:3002) | root |
| cli | SCRIPE-Dev-Tools (scripe-cli) | root |
| be_host | Host API & 29-Stage Pipeline | be |
| be_core | Core (AstraFlow 2.3.0 + BaseDbContext) | be |
| be_mods | 18 Isolated 3-Project Modules | be |
| fe_core | Core UI + CRUD Engine + ApiService | fe |
| fe_mods | 65+ MVVM Sub-Modules + EN/AR Locales | fe |
| docs_arch | /archify Integrated SSOT Mode (23 Pages) | docs |
| docs_und | /understand + /technical + /commercial | docs |
| cli_cmds | 193 Commands (scaffold, db, check) | cli |

@facts id=platform-scale-facts
| Backend Domain Modules | 18 isolated modules (54 Clean Architecture projects) with per-module schemas |
| AstraFlow CQRS Ecosystem | 15 in-house packages at v2.3.0 powering 927+ request/event handlers |
| Frontend Sub-Modules | 65+ isolated MVVM sub-modules with shared UI primitives and EN/AR parity |
| Database Agnosticism | Dual-Mode (Single-DB or Multi-DB) across PostgreSQL, SQL Server, and Oracle |
| Universal Verification Gate | scripe check + 11-Point UAT Readiness & Seeding Protocol |

## What does the universal constitution mandate in code? {#constitution-code}

@code source=agents_backend language=markdown

@code source=agents_frontend language=markdown
`
  },
  {
    id: "fullstack-e2e-sequence",
    pillar: "fullstack",
    mode: "sequence",
    title: "Full-Stack End-to-End Mutation, 401 Refresh & Real-Time SignalR Sequence",
    subtitle: "7-Participant Call Trace: Next.js View -> ViewModel/Repo -> ApiService -> 29-Stage Pipeline -> AstraFlow 3-TX -> BaseDbContext -> SignalR",
    description: "Native Archify Sequence diagram capturing every synchronous and asynchronous hop of a full-stack SCRIPE transaction, including 401 token refresh recovery and Outbox dispatch.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE",
    spec: {
      schema_version: 1,
      diagram_type: "sequence",
      meta: {
        title: "Full-Stack Reservation & Quote Confirmation Sequence",
        output: "public/archify-hub/fullstack-e2e-sequence.html",
        column_fit: "spread",
        animation: "trace",
        quality_profile: "showcase",
        repository: REPO_ROOT
      },
      participants: [
        { id: "view", type: "frontend", label: "BookingView", sublabel: "React 19 UI", sources: [{ path: "AGENTS.md", line: 95, end_line: 105, label: "Frontend View Layer" }] },
        { id: "vm_repo", type: "frontend", label: "VM + Repo", sublabel: "MVVM Domain", sources: [{ path: "AGENTS.md", line: 95, end_line: 105, label: "MVVM Hook & Repo" }] },
        { id: "api_svc", type: "frontend", label: "ApiService", sublabel: "401 Mutex", sources: [{ path: "AGENTS.md", line: 98, end_line: 102, label: "IApiService Boundary" }] },
        { id: "mw_pipe", type: "security", label: "Security Gate", sublabel: "29-Stage Pipe", sources: [{ path: "AGENTS.md", line: 139, end_line: 152, label: "5-Layer Defense" }] },
        { id: "astraflow", type: "messagebus", label: "AstraFlow 2.3.0", sublabel: "3-TX Idem", sources: [{ path: ".agents/rules/astraflow-ecosystem-and-evolution.md", line: 13, end_line: 34, label: "AstraFlow Mediator" }] },
        { id: "db_ctx", type: "database", label: "BaseDbContext", sublabel: "Schema + Outbox", sources: [{ path: "AGENTS.md", line: 81, end_line: 94, label: "Dual-Mode Persistence" }] },
        { id: "signalr", type: "cloud", label: "Outbox & Hub", sublabel: "Async Push", sources: [{ path: "AGENTS.md", line: 85, end_line: 91, label: "Per-Module Outbox" }] }
      ],
      segments: [
        { from: 145, to: 280, label: "1. Client MVVM & Single-Flight 401 Refresh" },
        { from: 295, to: 475, label: "2. 29-Stage Security & 3-TX Atomic Commit" },
        { from: 490, to: 610, label: "3. Response Unwrap & Async SignalR Sync" }
      ],
      messages: [
        { id: "m1", from: "view", to: "vm_repo", y: 162, label: "confirmBooking(slotId, quoteId)", variant: "emphasis" },
        { id: "m2", from: "vm_repo", to: "api_svc", y: 194, label: "repo.create() -> service.post()", variant: "default" },
        { id: "m3", from: "api_svc", to: "mw_pipe", y: 228, label: "POST /auth/refresh (if 401 queued)", variant: "security" },
        { id: "m4", from: "mw_pipe", to: "api_svc", y: 262, label: "rotated 15m JWT + cookie", variant: "return" },
        { id: "m5", from: "api_svc", to: "mw_pipe", y: 312, label: "POST /api/v1/venue/reservations", variant: "emphasis" },
        { id: "m6", from: "mw_pipe", to: "astraflow", y: 346, label: "PBAC + Replay OK -> Send(Command)", variant: "security" },
        { id: "m7", from: "astraflow", to: "db_ctx", y: 382, label: "TX-1 Reserve Receipt -> TX-2 Save + Outbox", variant: "emphasis" },
        { id: "m8", from: "db_ctx", to: "astraflow", y: 418, label: "ACID Commit + [AstraGenerateMapping]", variant: "return" },
        { id: "m9", from: "astraflow", to: "db_ctx", y: 452, label: "TX-3 Complete Receipt (AES-GCM)", variant: "security" },
        { id: "m10", from: "astraflow", to: "api_svc", y: 508, label: "200 OK Result<ReservationDto>", variant: "return" },
        { id: "m11", from: "api_svc", to: "view", y: 540, label: "Invalidate Query + Toast Success", variant: "return" },
        { id: "m12", from: "db_ctx", to: "signalr", y: 570, label: "poll venue.outbox_messages", variant: "dashed" },
        { id: "m13", from: "signalr", to: "view", y: 600, label: "SignalR Broadcast: ReservationConfirmed", variant: "dashed" }
      ],
      activations: [
        { participant: "view", from: 155, to: 605, type: "frontend" },
        { participant: "vm_repo", from: 162, to: 535, type: "frontend" },
        { participant: "api_svc", from: 190, to: 515, type: "frontend" },
        { participant: "mw_pipe", from: 222, to: 355, type: "security" },
        { participant: "astraflow", from: 340, to: 512, type: "messagebus" },
        { participant: "db_ctx", from: 376, to: 460, type: "database" },
        { participant: "signalr", from: 565, to: 604, type: "cloud" }
      ],
      cards: [
        {
          dot: "emerald",
          title: "5-Layer MVVM Client Discipline",
          items: [
            "BookingView triggers the ViewModel hook without importing DTOs or HTTP services.",
            "ApiService attaches X-Tenant-Id and X-Idempotency-Key automatically.",
            "Single-flight 401 refresh mutex prevents token refresh storms across concurrent widgets."
          ]
        },
        {
          dot: "rose",
          title: "3-TX Idempotency & Security",
          items: [
            "MiddlewarePipeline validates JWT revocation, CSRF, replay nonce, and PBAC before controller entry.",
            "TX-1 claims the idempotency key; TX-2 commits domain rows and outbox_messages; TX-3 seals the encrypted receipt."
          ]
        },
        {
          dot: "orange",
          title: "Asynchronous Outbox & SignalR",
          items: [
            "Outbox polling is decoupled from the synchronous HTTP response path.",
            "SignalR pushes real-time calendar updates to all connected operators in the tenant."
          ]
        }
      ]
    }
  },
  {
    id: "fullstack-dataflow",
    pillar: "fullstack",
    mode: "dataflow",
    title: "Full-Stack Data Lineage, AES-GCM Encryption & Projection Pipeline",
    subtitle: "5-Stage Data Flow: Client Sources -> Zero-Trust Ingress -> AstraFlow CQRS & FLS -> Dual-Mode Schemas -> Read Projections & SignalR",
    description: "Native Archify Dataflow diagram tracing how payloads move from React 19 forms through security scrubbing, AES-GCM field encryption, isolated schemas, and compile-time projections.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE",
    spec: {
      schema_version: 1,
      diagram_type: "dataflow",
      meta: {
        title: "SCRIPE Full-Stack Data Lineage, PII Encryption & Projection Flow",
        output: "public/archify-hub/fullstack-dataflow.html",
        viewBox: [1080, 520],
        animation: "trace",
        quality_profile: "showcase",
        repository: REPO_ROOT
      },
      stages: [
        { label: "1. Client MVVM" },
        { label: "2. Edge & Ingress" },
        { label: "3. CQRS & Security" },
        { label: "4. Dual-Mode DB" },
        { label: "5. Projections" }
      ],
      nodes: [
        { id: "fe_form", type: "frontend", label: "React 19 Form", sublabel: "@core/ui/* + Zod", stage: 0, row: 0, tag: "EN/AR input", sources: [{ path: "AGENTS.md", line: 95, end_line: 130, label: "Frontend Form & Locale Rules" }] },
        { id: "coach_app", type: "frontend", label: "Coach Mobile App", sublabel: "Flutter pitch-side", stage: 0, row: 2, tag: "telemetry", sources: [{ path: "AGENTS.md", line: 23, end_line: 31, label: "Monorepo Structure" }] },
        { id: "mw_ingress", type: "security", label: "29-Stage Ingress", sublabel: "CSRF + Replay + PBAC", stage: 1, row: 1, tag: "TLS 1.3", sources: [{ path: "AGENTS.md", line: 139, end_line: 152, label: "5-Layer Defense" }] },
        { id: "fls_codec", type: "security", label: "AstraFlow Security", sublabel: "FLS + SecureIdCodec", stage: 2, row: 0, tag: "AES-GCM", sources: [{ path: ".agents/rules/astraflow-ecosystem-and-evolution.md", line: 13, end_line: 34, label: "AstraFlow.Security" }] },
        { id: "cqrs_bus", type: "messagebus", label: "AstraFlow Bus", sublabel: "Validation + 3-TX", stage: 2, row: 2, tag: "Result<T>", sources: [{ path: "AGENTS.md", line: 74, end_line: 80, label: "Result Pattern & AstraFlow" }] },
        { id: "pii_vault", type: "security", label: "Encrypted Columns", sublabel: "AES-GCM + AuditLog", stage: 3, row: 0, tag: "Tenant RLS", sources: [{ path: "AGENTS.md", line: 147, end_line: 156, label: "Data & Audit Layers" }] },
        { id: "module_schema", type: "database", label: "18 Module Schemas", sublabel: "venue.* / crm.* / fin.*", stage: 3, row: 1, tag: "Dual-Mode", sources: [{ path: "AGENTS.md", line: 81, end_line: 94, label: "Dual-Mode Persistence" }] },
        { id: "outbox_store", type: "database", label: "outbox_messages", sublabel: "per-schema queue", stage: 3, row: 2, tag: "ACID TX", sources: [{ path: "AGENTS.md", line: 85, end_line: 91, label: "Per-Module Outbox" }] },
        { id: "project_to", type: "backend", label: "ProjectTo Mapper", sublabel: "[AstraGenerateMapping]", stage: 4, row: 0, tag: "Zero-Alloc", sources: [{ path: ".agents/rules/astraflow-ecosystem-and-evolution.md", line: 38, end_line: 75, label: "Compile-Time Mappers" }] },
        { id: "realtime_sink", type: "cloud", label: "TanStack & SignalR", sublabel: "Live UI & Analytics", stage: 4, row: 2, tag: "WebSocket", sources: [{ path: "AGENTS.md", line: 95, end_line: 115, label: "Frontend State & SignalR" }] }
      ],
      flows: [
        { id: "df1", from: "fe_form", to: "mw_ingress", label: "DTO + IdempotencyKey", classification: "signed HTTPS", variant: "emphasis", fromSide: "right", toSide: "left", via: [[205, 157], [205, 271]], labelAt: [204, 108] },
        { id: "df2", from: "coach_app", to: "mw_ingress", label: "pitch evaluations", classification: "mobile sync", variant: "default", fromSide: "right", toSide: "left", via: [[222, 385], [222, 271]], labelAt: [220, 342] },
        { id: "df3", from: "mw_ingress", to: "fls_codec", label: "claims + PII fields", classification: "FLS check", variant: "security", fromSide: "top", toSide: "left", via: [[315, 112], [450, 112], [450, 157]], labelAt: [382, 100] },
        { id: "df4", from: "mw_ingress", to: "cqrs_bus", label: "verified ICommand", classification: "PBAC cleared", variant: "emphasis", fromSide: "right", toSide: "left", via: [[420, 271], [420, 385]], labelAt: [438, 324] },
        { id: "df5", from: "fls_codec", to: "pii_vault", label: "AES-GCM ciphertext", classification: "encrypted PII", variant: "security", route: "straight", labelAt: [638, 144] },
        { id: "df6", from: "cqrs_bus", to: "module_schema", label: "AuditableEntity rows", classification: "TenantId filtered", variant: "emphasis", fromSide: "right", toSide: "left", via: [[638, 385], [638, 271]], labelAt: [638, 326] },
        { id: "df7", from: "module_schema", to: "outbox_store", label: "domain events", classification: "same DB TX", variant: "dashed", fromSide: "bottom", toSide: "top", route: "straight", labelAt: [745, 326] },
        { id: "df8", from: "module_schema", to: "project_to", label: "AsNoTracking SQL", classification: "page <= 100", variant: "default", fromSide: "right", toSide: "bottom", via: [[852, 271], [960, 271]], labelAt: [876, 258] },
        { id: "df9", from: "outbox_store", to: "realtime_sink", label: "outbox -> SignalR", classification: "async push", variant: "dashed", route: "straight", labelAt: [852, 372] },
        { id: "df10", from: "pii_vault", to: "project_to", label: "redacted DTO mask", classification: "FLS allowed only", variant: "security", route: "straight", labelAt: [852, 144] }
      ],
      cards: [
        {
          dot: "emerald",
          title: "Zero-Allocation Read & Write Lineage",
          items: [
            "Commands move through 29-stage ingress and AstraFlow 3-TX validation into isolated module schemas.",
            "Read queries use AsNoTracking() and AstraFlow ProjectTo with page sizes strictly guarded to <= 100."
          ]
        },
        {
          dot: "rose",
          title: "Field-Level Security & AES-GCM",
          items: [
            "Sensitive PII fields are encrypted with AES-GCM before hitting disk and redacted on egress via AstraFlow.Security.",
            "Internal GUIDs are wrapped at the API boundary using ScripeSecureIdCodec."
          ]
        },
        {
          dot: "orange",
          title: "Transactional Outbox Consumers",
          items: [
            "Domain events are captured atomically into {module}.outbox_messages during SaveChangesAsync.",
            "OutboxProcessor feeds both internal analytics projections and live SignalR WebSocket streams."
          ]
        }
      ]
    }
  },
  {
    id: "fullstack-waterfall",
    pillar: "fullstack",
    mode: "waterfall",
    title: "End-to-End Full-Stack Request Latency Waterfall (P95 Trace)",
    subtitle: "OpenTelemetry Distributed Span Breakdown: Client MVVM -> 29-Stage Security -> AstraFlow 3-TX -> BaseDbContext -> Async Outbox & SignalR",
    description: "Native Archify Waterfall diagram profiling the millisecond execution spans of a full-stack SCRIPE write transaction and asynchronous Outbox broadcast.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE",
    spec: {
      schema_version: 1,
      diagram_type: "waterfall",
      meta: {
        title: "Full-Stack Command Execution & Outbox Telemetry Waterfall",
        subtitle: "OpenTelemetry Activity trace for POST /api/v1/venue/reservations across Next.js 16 and .NET 10 (ms).",
        output: "public/archify-hub/fullstack-waterfall.html",
        evidence: "illustrative",
        unit: "ms",
        quality_profile: "showcase",
        repository: REPO_ROOT
      },
      spans: [
        { id: "e2e_total", name: "Full-Stack Reservation Mutation & Live Sync", service: "scripe-fullstack", start: 0, end: 115, detail: "End-to-end trace from React 19 button click to HTTP 200 (88ms) and async SignalR push (115ms).", sources: [{ path: "AGENTS.md", line: 68, end_line: 115, label: "Full-Stack Architecture" }] },
        { id: "fe_prep", name: "ViewModel + Repository + ApiService Headers", service: "scripe-frontend", start: 0, duration: 8, parent: "e2e_total", detail: "Zod validation, UUIDv4 X-Idempotency-Key generation, and Bearer JWT header injection.", sources: [{ path: "AGENTS.md", line: 95, end_line: 110, label: "Frontend MVVM Pipeline" }] },
        { id: "mw_gate", name: "29-Stage Security, Blacklist, Replay & PBAC Gate", service: "api-host", start: 8, duration: 14, parent: "e2e_total", detail: "Validates Cloudflare origin, Redis JWT revocation, CSRF, replay nonce, TenantId, and PBAC policy.", sources: [{ path: "AGENTS.md", line: 139, end_line: 152, label: "5-Layer Security" }] },
        { id: "af_val_tx1", name: "AstraFlow Validation + TX-1 Idempotency Claim", service: "astraflow-pipeline", start: 22, duration: 16, parent: "e2e_total", detail: "Runs FluentValidation and commits InProgress receipt in module_idempotency_receipts.", sources: [{ path: ".agents/rules/astraflow-ecosystem-and-evolution.md", line: 13, end_line: 34, label: "AstraFlow Pipeline" }] },
        { id: "domain_quote", name: "Conflict Engine & Commercial Quote Verification", service: "venue-pricing", start: 38, duration: 18, parent: "e2e_total", detail: "Verifies zero pitch slot overlap and validates frozen PriceQuote snapshot.", sources: [{ path: "AGENTS.md", line: 69, end_line: 80, label: "Domain Execution" }] },
        { id: "db_tx2", name: "TX-2: BaseDbContext SaveChanges (Entity + Audit + Outbox)", service: "postgres-db", start: 56, duration: 20, parent: "e2e_total", detail: "Atomic commit of venue.reservations, core.audit_logs, and venue.outbox_messages.", sources: [{ path: "AGENTS.md", line: 81, end_line: 94, label: "Dual-Mode Persistence" }] },
        { id: "db_tx3_resp", name: "TX-3: Seal AES-GCM Receipt & Map DTO ([AstraGenerateMapping])", service: "astraflow-pipeline", start: 76, duration: 12, parent: "e2e_total", detail: "Updates receipt to Completed, caches in Redis L1, and returns HTTP 200 Result<T>.", sources: [{ path: ".agents/rules/astraflow-ecosystem-and-evolution.md", line: 38, end_line: 56, label: "Compile-Time Mapping" }] },
        { id: "fe_cache", name: "Client Envelope Unwrap & TanStack Query Invalidation", service: "scripe-frontend", start: 88, duration: 10, parent: "e2e_total", detail: "Updates React 19 calendar state and renders localized semantic toast.", sources: [{ path: "AGENTS.md", line: 95, end_line: 125, label: "Frontend Hydration" }] },
        { id: "outbox_push", name: "Async Outbox Poll, Inbox Dedup & SignalR Broadcast", service: "outbox-worker", start: 78, duration: 37, parent: "e2e_total", detail: "Polls venue.outbox_messages in background and pushes live update over SignalR.", sources: [{ path: "AGENTS.md", line: 85, end_line: 91, label: "Transactional Outbox" }] }
      ]
    }
  },
  {
    id: "fullstack-devops-workflow",
    pillar: "fullstack",
    mode: "workflow",
    title: "SCRIPE CLI Toolchain, Multi-DB Migration & 11-Point UAT Workflow",
    subtitle: "Swimlane Engineering Pipeline: scripe-cli (193 Commands) -> Arch-Check & Locales -> Multi-DB Seeding -> Live Playwright UAT -> Docs Portal SSOT",
    description: "Native Archify Workflow v2 diagram illustrating the mandatory CLI-First development lifecycle and 5-stage verification gate.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE",
    spec: {
      schema_version: 2,
      diagram_type: "workflow",
      meta: {
        title: "SCRIPE CLI-First Engineering & 11-Point UAT Readiness Workflow",
        animation: "trace",
        visual_preset: "signal-flow",
        quality_profile: "showcase",
        output: "public/archify-hub/fullstack-devops-workflow.html",
        repository: REPO_ROOT
      },
      lanes: [
        { id: "cli_lane", label: "1. scripe-cli Scaffolding" },
        { id: "gate_lane", label: "2. 5-Stage Verification Gate" },
        { id: "recovery_lane", label: "3. Undo & Violation Recovery", variant: "exception" },
        { id: "uat_lane", label: "4. Multi-DB Seeding & Live UAT" }
      ],
      phases: [
        { id: "ph_scaffold", label: "Scaffold & Codegen", fromCol: 0, toCol: 1 },
        { id: "ph_verify", label: "Arch-Check & Universal Gate", fromCol: 2, toCol: 3, variant: "emphasis" },
        { id: "ph_release", label: "Seed, UAT & Docs SSOT", fromCol: 4, toCol: 5, variant: "dashed" }
      ],
      groups: [
        { id: "grp_gates", label: "Zero-Error Quality Gate", lane: "gate_lane", fromCol: 2, toCol: 3, variant: "emphasis" },
        { id: "grp_rollback", label: "Fail-Closed Rollback", lane: "recovery_lane", fromCol: 2, toCol: 4, variant: "security" },
        { id: "grp_uat", label: "11-Point Founder Readiness", lane: "uat_lane", fromCol: 4, toCol: 5, variant: "dashed" }
      ],
      mainPath: ["cmd_new", "cmd_ddd", "gate_arch", "gate_check", "db_seed", "live_uat"],
      nodes: [
        { id: "cmd_new", lane: "cli_lane", col: 0, type: "external", label: "scripe new-*", sublabel: "module / sub-module", tag: "193 cmds", width: 136, sources: [{ path: "AGENTS.md", line: 32, end_line: 64, label: "CLI Commands" }] },
        { id: "cmd_ddd", lane: "cli_lane", col: 1, type: "backend", label: "DDD & Mapper Gen", sublabel: "[AstraGenerateMapping]", width: 136, sources: [{ path: ".agents/rules/astraflow-ecosystem-and-evolution.md", line: 38, end_line: 56, label: "Mapper Codegen" }] },
        { id: "gate_arch", lane: "gate_lane", col: 2, type: "security", label: "scripe arch-check", sublabel: "+ validate-locales", tag: "0 errors", width: 136, sources: [{ path: "AGENTS.md", line: 47, end_line: 56, label: "Quality Gates" }] },
        { id: "gate_check", lane: "gate_lane", col: 3, type: "backend", label: "scripe check", sublabel: "lint + build + test", tag: "5-stage", width: 136, sources: [{ path: "AGENTS.md", line: 47, end_line: 56, label: "Universal Gate" }] },
        { id: "err_block", lane: "recovery_lane", col: 2, type: "security", label: "Gate Blocked", sublabel: "boundary / locale error", width: 136, sources: [{ path: ".agents/rules/cli-feedback-and-evolution.md", line: 10, end_line: 45, label: "CLI Feedback Protocol" }] },
        { id: "cmd_undo", lane: "recovery_lane", col: 3, type: "messagebus", label: "scripe undo", sublabel: "journal rollback", width: 136, sources: [{ path: ".agents/rules/cli-feedback-and-evolution.md", line: 50, end_line: 58, label: "Undo Journal" }] },
        { id: "db_migrate", lane: "uat_lane", col: 1, type: "database", label: "scripe db migrate", sublabel: "PG / SQL / Oracle", width: 136, sources: [{ path: "AGENTS.md", line: 92, end_line: 94, label: "Multi-DB Migrations" }] },
        { id: "db_seed", lane: "uat_lane", col: 4, type: "database", label: "scripe db seed --dev", sublabel: "RBAC + Menus + Data", tag: "Idempotent", width: 136, sources: [{ path: ".agents/rules/uat-readiness-and-seeding.md", line: 14, end_line: 76, label: "Mandatory Seeding" }] },
        { id: "live_uat", lane: "uat_lane", col: 5, type: "frontend", label: "Browser UAT & SSOT", sublabel: ":3000 + :3002 /archify", tag: "11-Point DoD", width: 136, sources: [{ path: ".agents/rules/uat-readiness-and-seeding.md", line: 79, end_line: 120, label: "Real Browser UAT" }] }
      ],
      edges: [
        { id: "we1", from: "cmd_new", to: "cmd_ddd", variant: "default" },
        { id: "we2", from: "cmd_ddd", to: "gate_arch", label: "static audit", variant: "emphasis" },
        { id: "we3", from: "gate_arch", to: "gate_check", label: "pass", variant: "emphasis" },
        { id: "we4", from: "gate_arch", to: "err_block", label: "violation", variant: "security", role: "error" },
        { id: "we5", from: "err_block", to: "cmd_undo", label: "clean dirty state", variant: "dashed", role: "branch" },
        { id: "we6", from: "gate_check", to: "db_seed", label: "builds green", variant: "emphasis" },
        { id: "we7", from: "db_migrate", to: "db_seed", label: "schemas ready", variant: "dashed" },
        { id: "we8", from: "db_seed", to: "live_uat", label: "verify live UI", variant: "emphasis" }
      ],
      cards: [
        {
          dot: "cyan",
          title: "CLI-First Governance (193 Commands)",
          items: [
            "All scaffolding, tactical DDD generation, and database migrations run through scripe-cli.",
            "Undo journal guarantees partial writes can be rolled back cleanly via scripe undo."
          ]
        },
        {
          dot: "emerald",
          title: "Permanent 11-Point UAT Definition of Done",
          items: [
            "Every vertical slice seeds Permissions, Edition Features, Quotas, Bilingual Menus, and Dev Personas.",
            "Archify SSOT explainers and native diagrams are compiled and verified into SCRIPE-Docs-Portal (/archify)."
          ]
        }
      ]
    }
  },
  {
    id: "fullstack-timeline",
    pillar: "fullstack",
    mode: "timeline",
    title: "SCRIPE v6.0 Platform Architecture & Governance Timeline",
    subtitle: "Observed Repository Evolution across Backend Modular Monolith, AstraFlow 2.3.0, Frontend Nexus MVVM, CLI Toolchain & Archify SSOT",
    description: "Native Archify Timeline diagram tracking the major architectural milestones across the SCRIPE monorepo.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE",
    spec: {
      schema_version: 1,
      diagram_type: "timeline",
      meta: {
        title: "SCRIPE v6.0 Platform Architecture & Governance Timeline",
        subtitle: "Key engineering milestones across SCRIPE-Backend, SCRIPE-Frontend, scripe-cli, and SCRIPE-Docs-Portal.",
        output: "public/archify-hub/fullstack-timeline.html",
        evidence: "observed",
        timezone: "UTC",
        quality_profile: "showcase",
        repository: REPO_ROOT
      },
      layout: {
        width: 1400
      },
      lanes: [
        { id: "backend_lane", label: "SCRIPE-Backend (.NET 10)" },
        { id: "frontend_lane", label: "SCRIPE-Frontend (Next.js 16)" },
        { id: "gov_lane", label: "CLI & Docs Portal SSOT" }
      ],
      events: [
        { id: "ev_clean_arch", at: "2026-11-01T09:00:00Z", title: "18-Module 3-Project Clean Architecture", lane: "backend_lane", kind: "change", detail: "Domain, Application, and Infrastructure split with Result<T> pattern", sources: [{ path: "AGENTS.md", line: 69, end_line: 76, label: "Backend Invariants" }] },
        { id: "ev_mvvm_sub", at: "2026-11-02T11:30:00Z", title: "65+ Sub-Module 5-Layer SOLID MVVM", lane: "frontend_lane", kind: "change", detail: "View -> ViewModel -> Repository -> Service -> IApiService isolation", sources: [{ path: "AGENTS.md", line: 95, end_line: 105, label: "Frontend MVVM" }] },
        { id: "ev_dual_db", at: "2026-11-04T14:00:00Z", title: "Dual-Mode Persistence & Per-Schema Outbox", lane: "backend_lane", kind: "action", detail: "PostgreSQL, SQL Server, and Oracle support with 3-TX idempotency receipts", sources: [{ path: "AGENTS.md", line: 81, end_line: 94, label: "Dual-Mode DB" }] },
        { id: "ev_nexus_i18n", at: "2026-11-06T16:15:00Z", title: "Nexus Token System & 100% EN/AR Parity", lane: "frontend_lane", kind: "change", detail: "Mandatory @core/ui/* primitives, flat matte hairline cards, and co-located locales", sources: [{ path: "AGENTS.md", line: 116, end_line: 130, label: "Nexus Tokens & i18n" }] },
        { id: "ev_astraflow_23", at: "2026-11-08T10:00:00Z", title: "AstraFlow 2.3.0 Total Ecosystem Lock", lane: "backend_lane", kind: "change", detail: "15 in-house packages, 927+ CQRS handlers, and [AstraGenerateMapping]", sources: [{ path: ".agents/rules/astraflow-ecosystem-and-evolution.md", line: 13, end_line: 56, label: "AstraFlow 2.3.0 Lock" }] },
        { id: "ev_cli_uat", at: "2026-11-09T15:00:00Z", title: "scripe-cli 193 Commands & 11-Point UAT Gate", lane: "gov_lane", kind: "action", detail: "Universal scripe check gate and mandatory live browser UAT protocol", sources: [{ path: ".agents/rules/uat-readiness-and-seeding.md", line: 89, end_line: 118, label: "11-Point DoD" }] },
        { id: "ev_archify_ssot", at: "2026-11-10T12:00:00Z", title: "Archify Integrated SSOT Mode in Docs Portal", lane: "gov_lane", kind: "change", detail: "23 interactive Explainer Boards and Native Diagrams across Backend, Frontend & Full-Stack", sources: [{ path: "AGENTS.md", line: 1, end_line: 60, label: "AGENTS.md Constitution" }] }
      ]
    }
  }
];
