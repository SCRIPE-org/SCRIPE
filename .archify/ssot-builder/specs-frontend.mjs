export const REPO_FRONTEND = {
  url: "https://github.com/SCRIPE-org/SCRIPE-Frontend.git",
  provider: "github",
  link_mode: "web",
  revision: "f7d148d6630baadee15b5b41b1933cc4fdd9a75f",
};

export const FRONTEND_SPECS = [
  {
    id: "frontend-architecture",
    pillar: "frontend",
    mode: "architecture",
    title: "SCRIPE-Frontend Next.js 16 MVVM & Provider Topology (4 Guided Views)",
    subtitle: "Interactive Architecture Map: Edge Proxy, Provider Stack, 5-Layer MVVM Sub-Modules, Generic CRUD Engine, ApiService & SignalR",
    description: "Native Archify Architecture diagram for SCRIPE-Frontend with 4 Guided Views, live comet animations, Route Probe, Semantic Lens, and pinned TypeScript provenance.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend",
    spec: {
      schema_version: 1,
      diagram_type: "architecture",
      meta: {
        title: "SCRIPE-Frontend Next.js 16 + React 19 SOLID MVVM Architecture",
        locale: "en",
        output: "public/archify-hub/frontend-architecture.html",
        quality_profile: "showcase",
        repository: REPO_FRONTEND,
        views: [
          {
            id: "mvvm_pipeline",
            label: "1. 5-Layer SOLID MVVM Pipeline",
            focus: ["feature_view", "viewmodel_hook", "domain_repo", "data_service", "api_service", "backend_api"],
            note: "Mandatory 5-layer isolation: View -> ViewModel (hook) -> Repository -> Service -> IApiService -> HTTP."
          },
          {
            id: "edge_pbac_i18n",
            label: "2. Edge Proxy, PBAC & RTL Providers",
            focus: ["edge_proxy", "route_guard", "i18n_provider", "feature_view", "signalr_hub"],
            note: "Edge cookie verification (proxy.ts), client PBAC RouteGuard, UserFeatureGate, and EN/AR RTL hydration."
          },
          {
            id: "crud_state_engine",
            label: "3. @core/ui/* & Generic CRUD Engine",
            focus: ["core_ui", "crud_engine", "feature_view", "viewmodel_hook", "query_zustand"],
            note: "100% @core/ui/* primitives, GenericCrudView, useCrudViewModel, TanStack Query v5, and Zustand store."
          },
          {
            id: "single_flight_refresh",
            label: "4. 401 Mutex & SignalR Real-Time Sync",
            focus: ["viewmodel_hook", "api_service", "backend_api", "signalr_hub", "query_zustand"],
            note: "ApiService queues concurrent 401 requests behind a single-flight refresh mutex while SignalR pushes live domain events."
          }
        ]
      },
      components: [
        {
          id: "edge_proxy",
          type: "security",
          label: "Next.js Edge Proxy",
          sublabel: "src/proxy.ts cookie gate",
          tag: "Edge Guard",
          pos: [40, 155],
          size: [155, 64],
          sources: [
            { path: "src/proxy.ts", line: 21, end_line: 56, label: "Edge Auth Cookie Proxy" }
          ]
        },
        {
          id: "route_guard",
          type: "security",
          label: "RouteGuard & PBAC",
          sublabel: "Permission + Feature Gate",
          tag: "PAGE_PERMISSIONS",
          pos: [265, 155],
          size: [155, 64],
          sources: [
            { path: "src/core/providers/route-guard.tsx", line: 1, end_line: 100, label: "RouteGuard Provider" },
            { path: "src/core/providers/permission-provider.tsx", line: 1, end_line: 95, label: "PermissionProvider" }
          ]
        },
        {
          id: "i18n_provider",
          type: "cloud",
          label: "I18n & Nexus Theme",
          sublabel: "EN/AR + dir=ltr|rtl",
          tag: "100% Parity",
          pos: [40, 30],
          size: [155, 64],
          sources: [
            { path: "src/core/providers/i18n-provider.tsx", line: 1, end_line: 95, label: "I18nProvider & RTL Sync" }
          ]
        },
        {
          id: "core_ui",
          type: "frontend",
          label: "@core/ui System",
          sublabel: "Button / Card / Dialog",
          tag: "Nexus Tokens",
          pos: [40, 295],
          size: [155, 64],
          sources: [
            { path: "src/core/ui/card.tsx", line: 28, end_line: 90, label: "Flat Matte Card Primitive" },
            { path: "src/core/ui/button.tsx", line: 1, end_line: 90, label: "Signal Lime Button Primitive" }
          ]
        },
        {
          id: "feature_view",
          type: "frontend",
          label: "1. Feature View",
          sublabel: "BookingWorkspaceView",
          tag: "React 19",
          pos: [500, 155],
          size: [155, 64],
          sources: [
            { path: "src/modules/venue/booking/src/presentation/views/BookingWorkspaceView.tsx", line: 1, end_line: 95, label: "BookingWorkspaceView.tsx" },
            { path: "src/modules/venue/booking/locales/booking.en.ts", line: 1, end_line: 60, label: "Co-located EN Locale" }
          ]
        },
        {
          id: "crud_engine",
          type: "frontend",
          label: "Generic CRUD Engine",
          sublabel: "GenericCrudView + Hook",
          tag: "Declarative",
          pos: [265, 295],
          size: [155, 64],
          sources: [
            { path: "src/core/crud/hooks/useCrudViewModel.ts", line: 27, end_line: 86, label: "useCrudViewModel.ts" },
            { path: "src/core/crud/components/generic-crud-view.tsx", line: 1, end_line: 90, label: "GenericCrudView.tsx" }
          ]
        },
        {
          id: "viewmodel_hook",
          type: "frontend",
          label: "2. ViewModel Hook",
          sublabel: "useBookingWorkspaceVM",
          tag: "Zero Direct HTTP",
          pos: [500, 295],
          size: [155, 64],
          sources: [
            { path: "src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts", line: 1, end_line: 95, label: "useBookingWorkspaceViewModel.ts" }
          ]
        },
        {
          id: "query_zustand",
          type: "database",
          label: "TanStack & Zustand",
          sublabel: "Server Cache + AppStore",
          tag: "Optimistic UI",
          pos: [265, 455],
          size: [155, 64],
          sources: [
            { path: "src/core/crud/hooks/useGenericMutations.ts", line: 1, end_line: 90, label: "useGenericMutations" },
            { path: "src/core/store/useAppStore.ts", line: 1, end_line: 90, label: "useAppStore Zustand" }
          ]
        },
        {
          id: "domain_repo",
          type: "backend",
          label: "3. Domain Repository",
          sublabel: "BookingRepository",
          tag: "DTO -> Entity",
          pos: [740, 295],
          size: [155, 64],
          sources: [
            { path: "src/modules/venue/booking/src/data/repositories/BookingRepository.ts", line: 1, end_line: 90, label: "BookingRepository.ts" },
            { path: "src/modules/venue/booking/src/domain/entities/Booking.ts", line: 1, end_line: 90, label: "Booking Domain Entity" }
          ]
        },
        {
          id: "data_service",
          type: "backend",
          label: "4. Data Service",
          sublabel: "BookingService + DI",
          tag: "InversifyJS",
          pos: [740, 155],
          size: [155, 64],
          sources: [
            { path: "src/modules/venue/booking/src/data/services/BookingService.ts", line: 1, end_line: 90, label: "BookingService.ts" },
            { path: "src/core/di.ts", line: 1, end_line: 55, label: "Core Inversify DI Container" }
          ]
        },
        {
          id: "api_service",
          type: "security",
          label: "5. ApiService Adapter",
          sublabel: "401 Mutex + Idem Key",
          tag: "IApiService",
          pos: [740, 30],
          size: [155, 64],
          sources: [
            { path: "src/core/services/api.service.ts", line: 58, end_line: 120, label: "ApiService Request Interceptor" },
            { path: "src/core/services/api.service.ts", line: 200, end_line: 310, label: "Single-Flight 401 Refresh Queue" }
          ]
        },
        {
          id: "signalr_hub",
          type: "messagebus",
          label: "SignalRProvider",
          sublabel: "Live WebSocket Events",
          tag: "Real-Time",
          pos: [740, 455],
          size: [155, 64],
          sources: [
            { path: "src/core/providers/signalr-provider.tsx", line: 1, end_line: 90, label: "SignalRProvider" }
          ]
        },
        {
          id: "backend_api",
          type: "external",
          label: "SCRIPE-Backend API",
          sublabel: ".NET 10 + AstraFlow 2.3.0",
          pos: [1015, 155],
          size: [155, 64],
          sources: [
            { path: "src/core/interfaces/api.interface.ts", line: 1, end_line: 90, label: "IApiService & Result Envelope" }
          ]
        }
      ],
      boundaries: [
        {
          kind: "region",
          label: "SCRIPE-Frontend Portal (Next.js 16 + React 19 Shell & Sub-Modules)",
          wraps: [
            "edge_proxy",
            "route_guard",
            "i18n_provider",
            "core_ui",
            "crud_engine",
            "query_zustand",
            "feature_view",
            "viewmodel_hook",
            "domain_repo",
            "data_service",
            "api_service",
            "signalr_hub"
          ]
        },
        {
          kind: "security-group",
          label: "Isolated Sub-Module 5-Layer MVVM Core",
          wraps: ["feature_view", "viewmodel_hook", "domain_repo", "data_service"]
        }
      ],
      connections: [
        { id: "fc_edge_guard", from: "edge_proxy", to: "route_guard", label: "cookie ok", variant: "security" },
        { id: "fc_guard_view", from: "route_guard", to: "feature_view", label: "PBAC ok", variant: "security" },
        { id: "fc_i18n_view", from: "i18n_provider", to: "route_guard", label: "t() + dir", variant: "dashed" },
        { id: "fc_ui_view", from: "core_ui", to: "crud_engine", label: "@core/ui", variant: "default" },
        { id: "fc_crud_view", from: "crud_engine", to: "viewmodel_hook", label: "useCrudVM", variant: "default" },
        { id: "fc_view_vm", from: "feature_view", to: "viewmodel_hook", label: "1 -> 2 hook", variant: "emphasis" },
        { id: "fc_vm_query", from: "viewmodel_hook", to: "query_zustand", label: "TanStack", variant: "default" },
        { id: "fc_vm_repo", from: "viewmodel_hook", to: "domain_repo", label: "2 -> 3 repo", variant: "emphasis" },
        { id: "fc_repo_svc", from: "domain_repo", to: "data_service", label: "3 -> 4 DTO", variant: "emphasis" },
        { id: "fc_svc_api", from: "data_service", to: "api_service", label: "4 -> 5 API", variant: "emphasis" },
        { id: "fc_api_be", from: "api_service", to: "backend_api", label: "HTTPS + Idem", variant: "emphasis" },
        { id: "fc_be_sig", from: "backend_api", to: "signalr_hub", label: "WS push", variant: "dashed" },
        { id: "fc_sig_query", from: "signalr_hub", to: "query_zustand", label: "invalidate", variant: "dashed" }
      ],
      cards: [
        {
          dot: "emerald",
          title: "Strict 5-Layer SOLID MVVM Data Flow",
          items: [
            "1. View renders @core/ui primitives and calls t('...') for bilingual copy.",
            "2. ViewModel Hook orchestrates UI state and TanStack Query without importing IApiService or DTOs.",
            "3. Repository maps backend wire DTOs into clean frontend Domain Entities; 4. Service calls 5. IApiService."
          ]
        },
        {
          dot: "rose",
          title: "Edge Guard, PBAC & Single-Flight 401 Mutex",
          items: [
            "proxy.ts guards routes at the Next.js Edge; RouteGuard enforces PAGE_PERMISSIONS and Edition features.",
            "ApiService queues concurrent 401 responses in failedQueue while a single refresh token request executes."
          ]
        },
        {
          dot: "cyan",
          title: "Nexus Token System & 100% EN/AR Parity",
          items: [
            "Surfaces map to --nx-ground, --nx-surface, and --nx-raised; flat matte cards use 1px border-nx-line.",
            "Signal Lime primary buttons always use dark ink text (text-nx-on-fill), never white text.",
            "All static strings live in co-located locales/*.en.ts and *.ar.ts dictionaries verified by scripe validate-locales."
          ]
        }
      ]
    }
  },
  {
    id: "frontend-master-explainer",
    pillar: "frontend",
    mode: "explainer",
    title: "SCRIPE-Frontend Master Deep Dive: Next.js 16 + React 19 SOLID MVVM Architecture",
    subtitle: "Sub-Module Isolation, 5-Layer MVVM Data Flow, Inversify DI, Generic CRUD Engine, TanStack Query + Zustand & Single-Flight 401 Mutex",
    description: "Interactive Explainer Board for SCRIPE-Frontend covering sub-module isolation, the 5-layer SOLID MVVM pipeline, ApiService 401 refresh queuing, and actual TypeScript source code.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend",
    content: `# How is SCRIPE-Frontend architected for strict 5-layer SOLID MVVM and sub-module isolation? {#scripe-frontend-deep-dive}

SCRIPE-Frontend runs a **Next.js 16 + React 19 portal** where **65+ sub-modules** follow a strict **5-layer SOLID MVVM pipeline** with **Inversify DI** and **TanStack Query v5**.[](source:core_di)

- Every feature resides in an isolated sub-module (\`src/modules/{workspace}/{sub-module}/\`) containing \`domain/\`, \`data/\`, \`presentation/\`, and co-located \`locales/\`.[](source:booking_view)
- Presentation Views and ViewModels never import \`IApiService\` or wire DTOs; all traffic flows through \`View -> ViewModel -> Repository -> Service -> IApiService\`.[](source:booking_repo)
- \`ApiService\` automatically attaches \`X-Tenant-Id\` and \`X-Idempotency-Key\` headers and queues concurrent \`401\` responses behind a single refresh request.[](source:api_mutex)
- \`useCrudViewModel\` and \`GenericCrudView\` standardize pagination (\`<= 100\`), debounced search, and optimistic TanStack Query mutations across master-data modules.[](source:crud_vm)

@answer scope="Next.js 16 · React 19 Compiler · 65+ Sub-Modules · 5-Layer MVVM · TanStack Query v5 + Zustand"
@meta locale=en style=editorial quality_profile=showcase repo_url=${REPO_FRONTEND.url} repo_revision=${REPO_FRONTEND.revision}
@source edge_proxy title="Next.js Edge Auth Proxy" path=src/proxy.ts lines=21:56
@source core_di title="Core Inversify DI Container" path=src/core/di.ts lines=1:55
@source api_headers title="ApiService Request Interceptor & Headers" path=src/core/services/api.service.ts lines=58:120
@source api_mutex title="Single-Flight 401 Token Refresh Queue" path=src/core/services/api.service.ts lines=200:310
@source crud_vm title="Generic useCrudViewModel Hook" path=src/core/crud/hooks/useCrudViewModel.ts lines=27:86
@source route_guard title="PBAC RouteGuard & Feature Entitlement Gate" path=src/core/providers/route-guard.tsx lines=1:100
@source booking_view title="BookingWorkspaceView (1. View Layer)" path=src/modules/venue/booking/src/presentation/views/BookingWorkspaceView.tsx lines=1:95
@source booking_vm title="useBookingWorkspaceViewModel (2. ViewModel Layer)" path=src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts lines=1:95
@source booking_repo title="BookingRepository (3. Repository Layer)" path=src/modules/venue/booking/src/data/repositories/BookingRepository.ts lines=1:90
@source booking_svc title="BookingService (4. Data Service Layer)" path=src/modules/venue/booking/src/data/services/BookingService.ts lines=1:90

## How do the 5 MVVM layers, providers, and state stores connect across a feature sub-module? {#fe-topology}

@diagram architecture id=fe-arch source=frontend-architecture.architecture.json title="SCRIPE-Frontend 5-Layer MVVM & Provider Architecture"

@steps id=fe-mvvm-tour
| step_proxy |Edge & RouteGuard| \`src/proxy.ts\` verifies session cookies at the edge; \`RouteGuard\` enforces \`PAGE_PERMISSIONS\` and Edition feature entitlements. | fe-arch | route_guard |
| step_view |1. Feature View| Declarative React 19 UI built exclusively from \`@core/ui\` primitives, Nexus tokens, and \`t("...")\` locale keys. | fe-arch | feature_view |
| step_vm |2. ViewModel Hook| \`useBookingWorkspaceViewModel\` or \`useCrudViewModel\` manages local UI state and TanStack Query caches without touching HTTP. | fe-arch | viewmodel_hook |
| step_repo |3. Domain Repository| \`BookingRepository\` translates backend wire DTOs into clean frontend Domain Entities (\`Booking\`). | fe-arch | domain_repo |
| step_svc |4. Data Service| \`BookingService\` encapsulates versioned endpoint paths and delegates network calls to the injected \`IApiService\`. | fe-arch | data_service |
| step_api |5. ApiService Adapter| Attaches JWT, tenant, and idempotency headers, unwraps \`Result<T>\`, and coordinates single-flight 401 refreshes. | fe-arch | api_service |

## How does ApiService prevent 401 refresh storms during concurrent mutations? {#fe-sequence}

@sequence id=fe-mutex-seq title="5-Layer MVVM Mutation & Single-Flight 401 Refresh Mutex"
| actor view | BookingWorkspaceView | frontend | source:booking_view |
| actor vm | useBookingWorkspaceVM | frontend | source:booking_vm |
| actor repo | BookingRepo + Service | backend | source:booking_repo |
| actor api | ApiService (401 Mutex) | security | source:api_mutex |
| actor srv | SCRIPE-Backend API | external | source:api_headers |
| phase | 1. 5-Layer MVVM Dispatch & Expired Token Detection |
| view | vm | handleConfirmBooking(formValues) | emphasis |
| vm | repo | repository.create(payload) -> service.post() | emphasis |
| repo | api | apiService.post('/api/v1/venue/reservations') | emphasis |
| api | srv | POST (Expired 15m JWT + X-Idempotency-Key) | security |
| srv | api | 401 Unauthorized | return |
| phase | 2. Single-Flight Refresh Lock & Queue Replay |
| api | srv | Lock isRefreshing=true -> POST /api/v1/auth/refresh | security |
| srv | api | New 15m Access JWT + Rotated Cookie | return |
| api | srv | Drain failedQueue -> Replay POST (Same IdempotencyKey) | emphasis |
| srv | api | 200 OK Result<ReservationDto> | return |
| phase | 3. Domain Mapping & Optimistic Cache Invalidation |
| api | repo | Unwrap Result<T> Data | return |
| repo | vm | Map to Booking Domain Entity | return |
| vm | view | Invalidate TanStack Query + Toast Success | return |

@callout level=note title="Why is DTO-to-Entity mapping inside the Repository non-negotiable?"
Mapping DTOs inside \`BookingRepository\` ensures backend property renames or SecureId adjustments never leak into React components.[](source:booking_repo)

## When should a sub-module use GenericCrudView vs a Custom Domain Workspace? {#crud-matrix}

| Architectural Axis | Generic CRUD Engine (\`useCrudViewModel\`) | Custom Domain Workspace (\`useWorkspaceViewModel\`) |
| --- | --- | --- |
| Primary Use Case {#row-use} | Master-data tables, lookups, roles, pipeline configs {good:Rapid scaffolding} | Multi-pane resource calendars, pitch tactical boards, kanban pipelines |
| State & Query Hook {#row-hook} | \`useCrudViewModel(repository, options)\` with built-in debounce & pagination | Custom ViewModel hook composing \`useGenericQuery\` & \`useGenericMutations\` |
| UI Surface {#row-ui} | \`GenericCrudView\` composing \`@core/ui/table\`, \`dialog\`, \`button\`, \`badge\` | Custom views built 100% from \`@core/ui\` and Nexus CSS surface tokens |
| Real-Time Sync {#row-rt} | Automatic query invalidation on create/update/delete | Optimistic slot holds + live \`SignalRProvider\` event subscriptions |

## What do the Edge Proxy and generic CRUD ViewModel look like in code? {#fe-code}

@code source=edge_proxy language=typescript

@code source=crud_vm language=typescript
`
  },
  {
    id: "frontend-design-i18n-explainer",
    pillar: "frontend",
    mode: "explainer",
    title: "SCRIPE-Frontend Deep Dive: Nexus Token System, @core/ui/* Mandate & Bilingual EN/AR i18n",
    subtitle: "Surface Hierarchy (--nx-ground, --nx-surface, --nx-raised), Signal Lime Contrast Law, Flat Matte Card Anatomy & Zero Inline Ternaries",
    description: "Interactive Explainer Board detailing SCRIPE's Nexus Design System tokens, mandatory @core/ui/* component library, and strict bilingual English/Arabic localization rules.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend",
    content: `# How does SCRIPE-Frontend enforce the Nexus Design System and 100% bilingual EN/AR parity? {#frontend-design-i18n}

SCRIPE-Frontend mandates **100% \`@core/ui\` primitives**, the **3-tier Nexus surface hierarchy**, **flat matte hairline cards**, and **co-located EN/AR locale dictionaries**.[](source:ui_card)

- Every page canvas, card, and nested header maps to \`--nx-ground\`, \`--nx-surface\`, and \`--nx-raised\` so Light and Dark themes switch with zero hardcoded hexes.[](source:ui_card)
- Primary Signal Lime action fills (\`--nx-accent-fill\`) always pair with high-contrast dark ink text (\`text-nx-on-fill\`), never white text.[](source:ui_button)
- Native HTML form elements (\`<button>\`, \`<input>\`, \`<select>\`, \`<textarea>\`) are strictly prohibited across all 65+ feature sub-modules.[](source:ui_dialog)
- Static UI copy lives exclusively in \`locales/en.ts\` and \`locales/ar.ts\` and is validated for 100% key parity by \`scripe validate-locales\`.[](source:locale_en)

@answer scope="Nexus CSS Tokens · 100% @core/ui Primitives · Flat Matte Cards · 100% EN/AR RTL Parity"
@meta locale=en style=editorial quality_profile=showcase repo_url=${REPO_FRONTEND.url} repo_revision=${REPO_FRONTEND.revision}
@source ui_card title="Nexus Flat Matte Card Primitive" path=src/core/ui/card.tsx lines=28:90
@source ui_button title="Signal Lime & Semantic Button Primitive" path=src/core/ui/button.tsx lines=1:90
@source ui_dialog title="Accessible Modal Dialog Primitive" path=src/core/ui/dialog.tsx lines=1:90
@source i18n_prov title="I18nProvider & Document Direction Sync" path=src/core/providers/i18n-provider.tsx lines=1:95
@source locale_en title="Co-Located English Dictionary (booking.en.ts)" path=src/modules/venue/booking/locales/booking.en.ts lines=1:60
@source locale_ar title="Co-Located Arabic Dictionary (booking.ar.ts)" path=src/modules/venue/booking/locales/booking.ar.ts lines=1:60

## How do @core/ui primitives, I18nProvider, and Nexus tokens power every feature view? {#design-topology}

@diagram architecture id=design-arch source=frontend-architecture.architecture.json title="SCRIPE-Frontend UI Primitives & Localization Architecture"

@facts id=nexus-token-facts
| Surface Hierarchy | --nx-ground (page canvas) -> --nx-surface (cards) -> --nx-raised (nested headers/wells) |
| Ink Hierarchy | --nx-ink (primary headings) -> --nx-ink-2 (body copy) -> --nx-ink-3 (muted metadata) |
| Flat Matte Card Law | Bounded by 1px border-nx-line, brightening on hover (hover:border-nx-line-hi); zero resting box-shadow |
| Signal Lime Contrast Law | --nx-accent and --nx-accent-fill MUST use text-nx-on-fill (dark ink), never text-white |
| Semantic Status Tokens | success, warning, destructive, info, primary — raw Tailwind palette scales are prohibited |
| Bilingual Locale Ownership | Co-located locales/en.ts and ar.ts dictionaries rendered via t("..."); inline ternaries are forbidden |

## Which UI and localization patterns are mandatory vs blocked by the quality gate? {#design-matrix}

| Engineering Rule | Mandatory SCRIPE Pattern (\`PASS\`) | Prohibited Anti-Pattern (\`BLOCKED\`) |
| --- | --- | --- |
| Form & Action Controls {#row-ctrl} | \`@core/ui/button\`, \`@core/ui/input\`, \`@core/ui/select\`, \`@core/ui/dialog\` {good:100% Accessible} | Raw HTML \`<button>\`, \`<input>\`, \`<select>\`, \`<textarea>\` {caution:Fails arch-check} |
| Card Anatomy {#row-card} | Flat matte \`bg-nx-surface border border-nx-line hover:border-nx-line-hi\` {good:Light & Dark safe} | Hardcoded \`bg-[#0c101a] shadow-md border-t-4\` {caution:Breaks Light Theme} |
| Static UI Labels {#row-i18n} | \`t("actions.confirmBooking")\` from co-located \`locales\` dictionaries {good:Verified parity} | \`isAr ? "تأكيد" : "Confirm"\` inline in JSX or hooks {caution:Fails validate-locales} |
| Dynamic Entity Fields {#row-dyn} | \`isAr && item.nameAr ? item.nameAr : item.nameEn\` {good:Server data selection} | Rendering English-only server fields in Arabic RTL mode |

@callout level=warning title="Why are inline language ternaries strictly banned for static UI copy?"
Inline ternaries bypass \`scripe validate-locales\` and scatter strings across ViewModels. Only server-persisted fields (\`labelAr\` / \`labelEn\`) or \`dir\` may inspect \`isAr\`.[](source:i18n_prov)

## What do the Nexus Card primitive and co-located EN/AR dictionaries look like in code? {#design-code}

@code source=ui_card language=typescript

@code source=locale_en language=typescript
`
  },
  {
    id: "frontend-mvvm-sequence",
    pillar: "frontend",
    mode: "sequence",
    title: "5-Layer MVVM Mutation, Optimistic Cache & 401 Refresh Mutex Sequence",
    subtitle: "Component-to-API Call Trace: BookingWorkspaceView -> useBookingWorkspaceViewModel -> BookingRepository -> BookingService -> ApiService",
    description: "Native Archify Sequence diagram tracing the exact runtime execution of a frontend mutation across all 5 MVVM layers and the single-flight 401 refresh queue.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend",
    spec: {
      schema_version: 1,
      diagram_type: "sequence",
      meta: {
        title: "SCRIPE-Frontend 5-Layer MVVM & Single-Flight 401 Refresh Sequence",
        output: "public/archify-hub/frontend-mvvm-sequence.html",
        column_fit: "spread",
        animation: "trace",
        quality_profile: "showcase",
        repository: REPO_FRONTEND
      },
      participants: [
        { id: "view", type: "frontend", label: "BookingView", sublabel: "React 19 UI", sources: [{ path: "src/modules/venue/booking/src/presentation/views/BookingWorkspaceView.tsx", line: 1, end_line: 95, label: "BookingWorkspaceView.tsx" }] },
        { id: "vm", type: "frontend", label: "ViewModel", sublabel: "TanStack Hook", sources: [{ path: "src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts", line: 1, end_line: 95, label: "useBookingWorkspaceViewModel.ts" }] },
        { id: "repo", type: "backend", label: "BookingRepo", sublabel: "DTO -> Entity", sources: [{ path: "src/modules/venue/booking/src/data/repositories/BookingRepository.ts", line: 1, end_line: 90, label: "BookingRepository.ts" }] },
        { id: "svc", type: "backend", label: "BookingSvc", sublabel: "Endpoint API", sources: [{ path: "src/modules/venue/booking/src/data/services/BookingService.ts", line: 1, end_line: 90, label: "BookingService.ts" }] },
        { id: "api", type: "security", label: "ApiService", sublabel: "401 Mutex", sources: [{ path: "src/core/services/api.service.ts", line: 200, end_line: 310, label: "ApiService 401 Mutex" }] },
        { id: "srv", type: "external", label: "Backend API", sublabel: ".NET 10 Host", sources: [{ path: "src/core/interfaces/api.interface.ts", line: 1, end_line: 90, label: "IApiService Contract" }] }
      ],
      segments: [
        { from: 145, to: 315, label: "1. 5-Layer SOLID MVVM Forward Dispatch" },
        { from: 332, to: 500, label: "2. Single-Flight 401 Refresh Mutex & Replay" },
        { from: 518, to: 650, label: "3. DTO Unwrap, Domain Map & Query Invalidation" }
      ],
      messages: [
        { id: "fm1", from: "view", to: "vm", y: 160, label: "onConfirmBooking(formValues)", variant: "emphasis" },
        { id: "fm2", from: "vm", to: "repo", y: 194, label: "repository.create(domainInput)", variant: "emphasis" },
        { id: "fm3", from: "repo", to: "svc", y: 228, label: "service.createReservation(dto)", variant: "default" },
        { id: "fm4", from: "svc", to: "api", y: 264, label: "apiService.post('/api/v1/venue/reservations')", variant: "emphasis" },
        { id: "fm5", from: "api", to: "srv", y: 300, label: "POST + JWT + X-Tenant-Id + X-Idempotency-Key", variant: "security" },
        { id: "fm6", from: "srv", to: "api", y: 346, label: "401 Unauthorized (token expired)", variant: "return" },
        { id: "fm7", from: "api", to: "srv", y: 382, label: "lock isRefreshing -> POST /auth/refresh", variant: "security" },
        { id: "fm8", from: "srv", to: "api", y: 418, label: "new 15m JWT -> drain failedQueue", variant: "return" },
        { id: "fm9", from: "api", to: "srv", y: 452, label: "replay POST (same X-Idempotency-Key)", variant: "emphasis" },
        { id: "fm10", from: "srv", to: "api", y: 486, label: "200 OK Result<ReservationDto>", variant: "return" },
        { id: "fm11", from: "api", to: "svc", y: 532, label: "unwrapped ReservationDto", variant: "return" },
        { id: "fm12", from: "svc", to: "repo", y: 568, label: "return ReservationDto", variant: "return" },
        { id: "fm13", from: "repo", to: "vm", y: 602, label: "map to Booking domain entity", variant: "return" },
        { id: "fm14", from: "vm", to: "view", y: 636, label: "invalidate queries + localized toast", variant: "return" }
      ],
      activations: [
        { participant: "view", from: 155, to: 644, type: "frontend" },
        { participant: "vm", from: 160, to: 640, type: "frontend" },
        { participant: "repo", from: 190, to: 608, type: "backend" },
        { participant: "svc", from: 224, to: 574, type: "backend" },
        { participant: "api", from: 260, to: 538, type: "security" },
        { participant: "srv", from: 296, to: 492, type: "external" }
      ],
      cards: [
        {
          dot: "emerald",
          title: "Strict Layer Separation",
          items: [
            "Views and ViewModels never import IApiService or wire DTOs.",
            "BookingRepository isolates the presentation layer from backend wire schema changes."
          ]
        },
        {
          dot: "rose",
          title: "Single-Flight 401 Mutex",
          items: [
            "When an access token expires, only the first request calls /auth/refresh.",
            "Concurrent requests wait in failedQueue and replay automatically with their original X-Idempotency-Key."
          ]
        }
      ]
    }
  },
  {
    id: "frontend-routing-workflow",
    pillar: "frontend",
    mode: "workflow",
    title: "Next.js 16 Edge Proxy, PBAC RouteGuard, Feature Gate & RTL Hydration Workflow",
    subtitle: "Swimlane Security & Localization Pipeline: proxy.ts -> AppProvider -> RouteGuard -> PermissionGate -> UserFeatureGate -> I18nProvider",
    description: "Native Archify Workflow v2 diagram illustrating how SCRIPE-Frontend guards routes at the edge and client, enforces edition features, and hydrates LTR/RTL layouts.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend",
    spec: {
      schema_version: 2,
      diagram_type: "workflow",
      meta: {
        title: "SCRIPE-Frontend Edge Guard, PBAC Authorization & RTL Hydration Workflow",
        animation: "trace",
        visual_preset: "signal-flow",
        quality_profile: "showcase",
        output: "public/archify-hub/frontend-routing-workflow.html",
        repository: REPO_FRONTEND
      },
      lanes: [
        { id: "edge_lane", label: "1. Next.js 16 Edge (proxy.ts)" },
        { id: "pbac_lane", label: "2. PBAC & Feature Entitlements" },
        { id: "fallback_lane", label: "3. Redirect & Upgrade Fallbacks", variant: "exception" },
        { id: "render_lane", label: "4. EN/AR RTL & MVVM Hydration" }
      ],
      phases: [
        { id: "fp_edge", label: "Edge Cookie Gate", fromCol: 0, toCol: 1 },
        { id: "fp_pbac", label: "PBAC & Edition Gate", fromCol: 2, toCol: 3, variant: "emphasis" },
        { id: "fp_mount", label: "RTL & View Mount", fromCol: 4, toCol: 5, variant: "dashed" }
      ],
      groups: [
        { id: "fg_pbac", label: "Client Authorization & Entitlements", lane: "pbac_lane", fromCol: 2, toCol: 3, variant: "emphasis" },
        { id: "fg_stops", label: "Clean Security & Commercial Fallbacks", lane: "fallback_lane", fromCol: 1, toCol: 3, variant: "security" },
        { id: "fg_mount", label: "Bilingual Nexus UI Hydration", lane: "render_lane", fromCol: 4, toCol: 5, variant: "dashed" }
      ],
      mainPath: ["nav_req", "edge_check", "route_guard", "feature_gate", "i18n_rtl", "mount_view"],
      nodes: [
        { id: "nav_req", lane: "edge_lane", col: 0, type: "external", label: "Route Request", sublabel: "/venue/booking", width: 136, sources: [{ path: "src/proxy.ts", line: 21, end_line: 56, label: "src/proxy.ts" }] },
        { id: "edge_check", lane: "edge_lane", col: 1, type: "security", label: "Edge proxy.ts", sublabel: "Check auth cookies", tag: "Edge", width: 136, sources: [{ path: "src/proxy.ts", line: 21, end_line: 56, label: "Cookie Check" }] },
        { id: "login_redir", lane: "fallback_lane", col: 1, type: "security", label: "/login Redirect", sublabel: "?callbackUrl=...", width: 136, sources: [{ path: "src/proxy.ts", line: 40, end_line: 54, label: "Login Redirect" }] },
        { id: "route_guard", lane: "pbac_lane", col: 2, type: "security", label: "RouteGuard", sublabel: "PAGE_PERMISSIONS + 2FA", tag: "PBAC", width: 136, sources: [{ path: "src/core/providers/route-guard.tsx", line: 1, end_line: 100, label: "RouteGuard" }] },
        { id: "deny_403", lane: "fallback_lane", col: 2, type: "security", label: "403 Access Denied", sublabel: "or 2FA Challenge", width: 136, sources: [{ path: "src/core/providers/route-guard.tsx", line: 1, end_line: 100, label: "403 Fallback" }] },
        { id: "feature_gate", lane: "pbac_lane", col: 3, type: "backend", label: "UserFeatureGate", sublabel: "Edition entitlement", tag: "Edition", width: 136, sources: [{ path: "src/core/providers/permission-provider.tsx", line: 1, end_line: 95, label: "Permission & Feature Provider" }] },
        { id: "upgrade_banner", lane: "fallback_lane", col: 3, type: "messagebus", label: "Edition Upgrade UI", sublabel: "Clean commercial gate", width: 136, sources: [{ path: "src/core/providers/permission-provider.tsx", line: 1, end_line: 95, label: "Feature Fallback" }] },
        { id: "i18n_rtl", lane: "render_lane", col: 4, type: "cloud", label: "I18n & Theme Sync", sublabel: "EN/AR + dir=ltr|rtl", tag: "Nexus Tokens", width: 136, sources: [{ path: "src/core/providers/i18n-provider.tsx", line: 1, end_line: 95, label: "I18nProvider" }] },
        { id: "mount_view", lane: "render_lane", col: 5, type: "frontend", label: "Mount Sub-Module", sublabel: "@core/ui + SignalR", tag: "UAT Ready", width: 136, sources: [{ path: "src/modules/venue/booking/src/presentation/views/BookingWorkspaceView.tsx", line: 1, end_line: 95, label: "BookingWorkspaceView" }] }
      ],
      edges: [
        { id: "fwe1", from: "nav_req", to: "edge_check", variant: "default" },
        { id: "fwe2", from: "edge_check", to: "route_guard", label: "cookie valid", variant: "emphasis" },
        { id: "fwe3", from: "edge_check", to: "login_redir", label: "no session", variant: "security", role: "error" },
        { id: "fwe4", from: "route_guard", to: "feature_gate", label: "permission ok", variant: "emphasis" },
        { id: "fwe5", from: "route_guard", to: "deny_403", label: "missing PBAC", variant: "security", role: "error" },
        { id: "fwe6", from: "feature_gate", to: "i18n_rtl", label: "feature active", variant: "emphasis" },
        { id: "fwe7", from: "feature_gate", to: "upgrade_banner", label: "edition locked", variant: "dashed", role: "branch" },
        { id: "fwe8", from: "i18n_rtl", to: "mount_view", label: "hydrate view", variant: "emphasis" }
      ],
      cards: [
        {
          dot: "rose",
          title: "Defense-in-Depth Route Protection",
          items: [
            "Unauthenticated requests are stopped at the Next.js Edge (src/proxy.ts) before loading client bundles.",
            "RouteGuard verifies both PBAC permissions (PAGE_PERMISSIONS) and 2FA session status."
          ]
        },
        {
          dot: "emerald",
          title: "Entitlements & Bilingual Hydration",
          items: [
            "Disabled Edition features render a clean commercial upgrade fallback instead of broken pages.",
            "I18nProvider loads co-located EN/AR dictionaries and sets document direction (ltr/rtl) automatically."
          ]
        }
      ]
    }
  },
  {
    id: "frontend-class",
    pillar: "frontend",
    mode: "class",
    title: "SCRIPE-Frontend TypeScript SOLID MVVM & Inversify DI Class Model",
    subtitle: "Interface & Class Contracts: IApiService -> ApiService, ICrudRepository -> BookingRepository, BookingService & useCrudViewModel",
    description: "Native Archify Class diagram modeling the TypeScript interfaces, Inversify DI classes, generic CRUD contracts, and domain entities in SCRIPE-Frontend.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend",
    spec: {
      schema_version: 1,
      diagram_type: "class",
      meta: {
        title: "SCRIPE-Frontend SOLID MVVM, DI & Generic CRUD Class Hierarchy",
        subtitle: "ViewModels depend on ICrudRepository / Domain Repositories; Data Services depend on IApiService via Inversify DI.",
        output: "public/archify-hub/frontend-class.html",
        quality_profile: "showcase",
        repository: REPO_FRONTEND
      },
      layout: {
        mode: "grid"
      },
      types: [
        {
          id: "iapi_service",
          label: "IApiService",
          kind: "interface",
          sublabel: "Core HTTP contract in src/core/interfaces",
          row: 0,
          col: 0,
          sources: [{ path: "src/core/interfaces/api.interface.ts", line: 1, end_line: 90, label: "api.interface.ts" }],
          methods: [
            { name: "get", parameters: "url: string, cfg?: Config", returns: "Promise<T>", visibility: "public", abstract: true },
            { name: "post", parameters: "url: string, data?: unknown", returns: "Promise<T>", visibility: "public", abstract: true }
          ]
        },
        {
          id: "api_service_impl",
          label: "ApiService",
          kind: "class",
          sublabel: "Axios + 401 refresh mutex + IdempotencyKey",
          row: 1,
          col: 0,
          sources: [{ path: "src/core/services/api.service.ts", line: 58, end_line: 120, label: "api.service.ts" }],
          attributes: [
            { name: "isRefreshing", type: "boolean", visibility: "private" },
            { name: "failedQueue", type: "QueuedCall[]", visibility: "private" }
          ],
          methods: [
            { name: "processQueue", parameters: "err: unknown, token: string", returns: "void", visibility: "private" }
          ]
        },
        {
          id: "booking_service",
          label: "BookingService",
          kind: "class",
          sublabel: "4. Data Service (Inversify @injectable)",
          row: 0,
          col: 1,
          sources: [{ path: "src/modules/venue/booking/src/data/services/BookingService.ts", line: 1, end_line: 90, label: "BookingService.ts" }],
          attributes: [
            { name: "api", type: "IApiService", visibility: "private" }
          ],
          methods: [
            { name: "getReservations", parameters: "q: BookingFilterDto", returns: "Promise<BookingDto[]>", visibility: "public" },
            { name: "createReservation", parameters: "dto: CreateBookingDto", returns: "Promise<BookingDto>", visibility: "public" }
          ]
        },
        {
          id: "icrud_repo",
          label: "ICrudRepository<T>",
          kind: "interface",
          sublabel: "Generic CRUD contract in src/core/crud",
          row: 0,
          col: 2,
          sources: [{ path: "src/core/crud/hooks/useCrudViewModel.ts", line: 1, end_line: 60, label: "useCrudViewModel.ts" }],
          methods: [
            { name: "getAll", parameters: "params: QueryParams", returns: "Promise<Paged<T>>", visibility: "public", abstract: true },
            { name: "create", parameters: "dto: Partial<T>", returns: "Promise<T>", visibility: "public", abstract: true }
          ]
        },
        {
          id: "booking_repo",
          label: "BookingRepository",
          kind: "class",
          sublabel: "3. Domain Repository (DTO <-> Booking Entity)",
          row: 1,
          col: 1,
          sources: [{ path: "src/modules/venue/booking/src/data/repositories/BookingRepository.ts", line: 1, end_line: 90, label: "BookingRepository.ts" }],
          attributes: [
            { name: "service", type: "BookingService", visibility: "private" }
          ],
          methods: [
            { name: "toDomain", parameters: "dto: BookingDto", returns: "Booking", visibility: "private" },
            { name: "create", parameters: "input: CreateBooking", returns: "Promise<Booking>", visibility: "public" }
          ]
        },
        {
          id: "crud_viewmodel",
          label: "useCrudViewModel<T>",
          kind: "class",
          sublabel: "2. ViewModel Hook (TanStack Query + State)",
          row: 1,
          col: 2,
          sources: [{ path: "src/core/crud/hooks/useCrudViewModel.ts", line: 27, end_line: 86, label: "useCrudViewModel.ts" }],
          attributes: [
            { name: "items", type: "T[]", visibility: "public" },
            { name: "page", type: "number", visibility: "public" }
          ],
          methods: [
            { name: "handleCreate", parameters: "dto: Partial<T>", returns: "Promise<void>", visibility: "public" }
          ]
        }
      ],
      relationships: [
        { id: "api_realizes_iapi", from: "api_service_impl", to: "iapi_service", kind: "realization" },
        { id: "svc_uses_iapi", from: "booking_service", to: "iapi_service", kind: "dependency", label: "injects" },
        { id: "repo_uses_svc", from: "booking_repo", to: "booking_service", kind: "composition", label: "delegates HTTP" },
        { id: "repo_realizes_icrud", from: "booking_repo", to: "icrud_repo", kind: "realization" },
        { id: "vm_uses_icrud", from: "crud_viewmodel", to: "icrud_repo", kind: "dependency", label: "orchestrates" }
      ]
    }
  },
  {
    id: "frontend-lifecycle",
    pillar: "frontend",
    mode: "lifecycle",
    title: "Frontend Booking Workspace, Optimistic Mutation & Session State Machine",
    subtitle: "UI & Query State Lifecycle: CalendarSynced -> SlotHold -> QuotePreview -> OptimisticPending -> ConfirmedSynced / Rollback",
    description: "Native Archify Lifecycle v3 diagram modeling the client-side state transitions of the Booking Workspace, TanStack Query optimistic updates, and SignalR sync.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend",
    spec: {
      schema_version: 3,
      diagram_type: "lifecycle",
      meta: {
        title: "SCRIPE-Frontend Booking Workspace & Optimistic Query State Machine",
        output: "public/archify-hub/frontend-lifecycle.html",
        animation: "trace",
        quality_profile: "showcase",
        repository: REPO_FRONTEND
      },
      mainPath: ["calendar_synced", "slot_hold", "quote_preview", "optimistic_pending", "confirmed_synced"],
      states: [
        { id: "calendar_synced", type: "start", label: "Synced", sublabel: "Query + SignalR", tag: "entry", step: "01", sources: [{ path: "src/modules/venue/booking/src/presentation/viewmodels/useBookingWorkspaceViewModel.ts", line: 1, end_line: 95, label: "useBookingWorkspaceViewModel.ts" }] },
        { id: "slot_hold", type: "active", label: "SlotHold", sublabel: "TTL countdown", tag: "hold", step: "02", sources: [{ path: "src/modules/venue/booking/src/presentation/views/BookingWorkspaceView.tsx", line: 1, end_line: 95, label: "BookingWorkspaceView.tsx" }] },
        { id: "quote_preview", type: "active", label: "QuoteView", sublabel: "EN/AR breakdown", tag: "pricing", step: "03", sources: [{ path: "src/modules/venue/booking/src/data/repositories/BookingRepository.ts", line: 1, end_line: 90, label: "BookingRepository.ts" }] },
        { id: "optimistic_pending", type: "decision", label: "Optimistic", sublabel: "cache + POST", tag: "in-flight", step: "04", sources: [{ path: "src/core/crud/hooks/useGenericMutations.ts", line: 1, end_line: 90, label: "useGenericMutations.ts" }] },
        { id: "confirmed_synced", type: "success", label: "Confirmed", sublabel: "query + toast", tag: "done", step: "05", sources: [{ path: "src/core/providers/signalr-provider.tsx", line: 1, end_line: 90, label: "SignalRProvider.tsx" }] },
        { id: "token_refresh", type: "waiting", label: "401 Mutex", sublabel: "refresh lock", tag: "pause", sources: [{ path: "src/core/services/api.service.ts", line: 200, end_line: 310, label: "401 Refresh Queue" }] },
        { id: "rollback_error", type: "failure", label: "Rollback", sublabel: "restore cache", tag: "retryable" },
        { id: "conflict_wait", type: "waiting", label: "Conflict", sublabel: "alt pitch", tag: "wait" },
        { id: "user_discard", type: "failure", label: "Discarded", sublabel: "hold released", tag: "terminal" },
        { id: "hold_timeout", type: "failure", label: "Expired", sublabel: "TTL elapsed", tag: "terminal" }
      ],
      transitions: [
        { id: "ft1", from: "calendar_synced", to: "slot_hold", label: "hold" },
        { id: "ft2", from: "slot_hold", to: "quote_preview", label: "quote" },
        { id: "ft3", from: "quote_preview", to: "optimistic_pending", label: "confirm" },
        { id: "ft4", from: "optimistic_pending", to: "confirmed_synced", label: "200 OK" },
        { id: "ft5", from: "optimistic_pending", to: "token_refresh", label: "401 JWT", variant: "security" },
        { id: "ft6", from: "token_refresh", to: "optimistic_pending", label: "replay" },
        { id: "ft7", from: "token_refresh", to: "user_discard", label: "expired", variant: "security" },
        { id: "ft8", from: "optimistic_pending", to: "rollback_error", label: "409/422", variant: "security" },
        { id: "ft9", from: "rollback_error", to: "quote_preview", label: "retry", variant: "dashed" },
        { id: "ft10", from: "slot_hold", to: "conflict_wait", label: "peer hold" },
        { id: "ft11", from: "conflict_wait", to: "slot_hold", label: "alt slot" },
        { id: "ft12", from: "conflict_wait", to: "hold_timeout", label: "timeout", variant: "security" }
      ],
      cards: [
        {
          dot: "emerald",
          title: "Optimistic UI & Single-Flight Recovery",
          items: [
            "onMutate snapshots the TanStack Query cache so the booking appears immediately in the schedule.",
            "If a 15m JWT expires mid-flight, the 401 Mutex refreshes the token and replays the mutation seamlessly."
          ]
        },
        {
          dot: "rose",
          title: "Deterministic Rollback on Conflict",
          items: [
            "If the backend returns a 409 Conflict or 422 Validation Result, onError restores the exact cache snapshot.",
            "Live SignalR events notify the operator if a peer locks an overlapping slot."
          ]
        }
      ]
    }
  },
  {
    id: "frontend-tree",
    pillar: "frontend",
    mode: "tree",
    title: "SCRIPE-Frontend Workspace, Sub-Module & @core/ui/* Containment Tree",
    subtitle: "Hierarchical Decomposition of src/app, src/core (UI Primitives, CRUD Engine, Providers, Services) & 65+ Isolated Feature Sub-Modules",
    description: "Native Archify Tree diagram mapping the directory and architectural containment hierarchy of SCRIPE-Frontend.",
    repoDir: "d:\\01_PROJECTS\\SCRIPE\\SCRIPE-Frontend",
    spec: {
      schema_version: 1,
      diagram_type: "tree",
      meta: {
        title: "SCRIPE-Frontend Sub-Module & Core Foundation Hierarchy",
        subtitle: "Each sub-module belongs to one workspace and owns its presentation, data, domain, and bilingual locale folders.",
        output: "public/archify-hub/frontend-tree.html",
        quality_profile: "showcase",
        repository: REPO_FRONTEND
      },
      nodes: [
        { id: "fe_root", label: "SCRIPE-Frontend", sublabel: "Next.js 16 + React 19 MVVM Portal", sources: [{ path: "src/app/layout.tsx", line: 1, end_line: 95, label: "Root Layout" }] },
        { id: "app_router", label: "src/app & proxy.ts", parent: "fe_root", sublabel: "Edge guard & App Router", sources: [{ path: "src/proxy.ts", line: 21, end_line: 56, label: "src/proxy.ts" }] },
        { id: "core_foundation", label: "src/core", parent: "fe_root", sublabel: "Shared UI, CRUD, DI & Providers", sources: [{ path: "src/core/di.ts", line: 1, end_line: 55, label: "Core DI" }] },
        { id: "workspaces", label: "src/modules", parent: "fe_root", sublabel: "65+ Isolated Feature Sub-Modules" },
        { id: "edge_middleware", label: "Edge Auth Proxy", parent: "app_router", sublabel: "Cookie & public route check" },
        { id: "workspace_routes", label: "Workspace Route Groups", parent: "app_router", sublabel: "Thin page wrappers" },
        { id: "core_ui_lib", label: "@core/ui/* Primitives", parent: "core_foundation", sublabel: "Button, Card, Dialog, Table", sources: [{ path: "src/core/ui/card.tsx", line: 28, end_line: 90, label: "Card Primitive" }] },
        { id: "core_crud_eng", label: "Generic CRUD Engine", parent: "core_foundation", sublabel: "useCrudViewModel + GenericCrudView", sources: [{ path: "src/core/crud/hooks/useCrudViewModel.ts", line: 27, end_line: 86, label: "useCrudViewModel" }] },
        { id: "core_providers", label: "Global Providers", parent: "core_foundation", sublabel: "RouteGuard, PBAC, I18n, SignalR", sources: [{ path: "src/core/providers/route-guard.tsx", line: 1, end_line: 100, label: "RouteGuard" }] },
        { id: "core_api_svc", label: "ApiService & Inversify DI", parent: "core_foundation", sublabel: "401 Mutex + IdempotencyKey", sources: [{ path: "src/core/services/api.service.ts", line: 58, end_line: 120, label: "ApiService" }] },
        { id: "mod_venue", label: "venue/booking Sub-Module", parent: "workspaces", sublabel: "5-Layer MVVM + EN/AR Locales", sources: [{ path: "src/modules/venue/booking/src/presentation/views/BookingWorkspaceView.tsx", line: 1, end_line: 95, label: "BookingWorkspaceView" }] },
        { id: "mod_crm", label: "crm/* Sub-Modules", parent: "workspaces", sublabel: "Leads, Opportunities, Pipelines" },
        { id: "mod_sports", label: "academy & football/*", parent: "workspaces", sublabel: "Rosters, Tactical Pitch, Trials" },
        { id: "mod_enterprise", label: "identity & finance/*", parent: "workspaces", sublabel: "Tenants, RBAC, Invoices, Ledger" }
      ]
    }
  }
];
