# SCRIPE Phases 15-22: Master Architecture Reference

> **Status**: Design Approved — Ready for Detailed Phase Planning
> **Scope**: Enterprise & Ecosystem Expansion
> **Created**: 2026-05-09

---

## 1. Vision Statement

Transform SCRIPE from a **core SaaS engine** (Identity + Entitlements + Compliance) into a **full enterprise ecosystem platform** — where internal teams ship modules at speed (Tier 1) and third-party developers build, publish, and monetize plugins through a marketplace (Tier 2). Every capability is feature-gated through the existing Entitlements system, supporting scales from 1 tenant to millions.

---

## 2. Phase Roadmap Overview

| Phase | Name | Focus | Dependencies |
|---|---|---|---|
| **15** | Plugin Architecture | Tier 1 + Tier 2 plugin loading, lifecycle, isolation | Core foundation for 16-22 |
| **16** | Module Marketplace | Developer portal, review pipeline, monetization, app store UI | Phase 15 |
| **17** | Workflow Engine | Visual builder canvas + business rules + approval workflows | Phase 15 (plugins can add triggers/actions) |
| **18** | BI & Analytics Suite | Report builder, dashboard builder, data explorer, export engine | Phase 15 (plugins can add data sources/widgets) |
| **19** | GraphQL Gateway | Dual-mode API (REST + GraphQL), subscriptions, auto-schema | Phase 15 (plugins extend schema) |
| **20** | Enterprise Security | PII encryption, IP allowlist, geo-blocking, API keys, audit trail, security dashboard | Independent (can parallel with 17-19) |
| **21** | Integration Hub | Webhook v2, connector framework, OAuth2 provider, event bus | Phase 15 + 19 |
| **22** | Platform Polish | Performance optimization, observability, Nexus UX refinements, documentation | All phases |

### Critical Path

```
Phase 15 (Plugin Architecture) ──┬──> Phase 16 (Marketplace)
                                 ├──> Phase 17 (Workflow Engine)
                                 ├──> Phase 18 (BI Suite)
                                 ├──> Phase 19 (GraphQL Gateway)
                                 └──> Phase 21 (Integration Hub)

Phase 20 (Enterprise Security) ──> Independent (can parallel)
Phase 22 (Platform Polish) ──> After all others
```

---

## 3. Architectural Decisions (Decision Log)

### D11: Hybrid Tiered Trust Model for Plugins
- **Decision**: Tier 1 (Certified/Internal) = shared runtime, full ScripeMediator pipeline access. Tier 2 (Marketplace/Third-Party) = sandboxed, REST Plugin Gateway only.
- **Alternatives**: (A) Shared-runtime only — too risky for untrusted code. (B) Sandbox-only — too slow for internal team extensions.
- **Rationale**: Best of both worlds. Internal team velocity + marketplace safety. Trust escalation path (Tier 2 → Tier 1 after audit).

### D12: Hybrid Frontend Rendering for Plugins
- **Decision**: Tier 1 = Module Federation (native React in same component tree). Tier 2 = Sandboxed iframe + SCRIPE Plugin SDK.
- **Alternatives**: (A) Module Federation only — XSS surface for untrusted plugins. (B) Iframes only — Tier 1 plugins lose native UX.
- **Rationale**: Certified plugins feel native. Marketplace plugins are crash-proof and DOM-isolated. Plugin SDK bridges theme/auth/navigation.

### D13: Tiered Backend API Surface
- **Decision**: Tier 1 = full ScripeMediator pipeline (ICommand/IQuery/INotification/IAutoRegisteredJob, own DbContext). Tier 2 = Plugin Gateway REST API with OAuth2 scoped tokens + isolated key-value data store.
- **Alternatives**: (A) Direct pipeline for all — security risk. (B) Gateway for all — Tier 1 loses performance.
- **Rationale**: Tier 1 is essentially a native module. Tier 2 has clean API boundaries, rate limiting, metering.

### D14: Custom ScripeMediator (Not AstraFlow)
- **Decision**: Continue using the custom `ScripeMediator` (`Core.Application.Messaging`) for all pipeline dispatch.
- **Context**: Already implemented with `IMediator`, `ISender`, `IPublisher`, `IRequest<T>`, `INotification`, `IPipelineBehavior<T,R>`, cached dispatch delegates.
- **Rationale**: Full ownership of the pipeline. No third-party dependency for the most critical infrastructure.

### D15: Full Workflow Engine (Visual + Rules + Approvals)
- **Decision**: Build both a drag-and-drop visual workflow builder AND a configurable business rules engine with approval workflows. Nothing deferred.
- **Alternatives**: Rules engine first, visual later. Rejected — user mandated full implementation.
- **Rationale**: Visual builder provides no-code automation for tenant admins. Rules engine covers structured business logic. Approval workflows handle enterprise governance.

### D16: Full BI Suite
- **Decision**: Report Builder + Dashboard Builder + Data Explorer + Export Engine. All fully implemented.
- **Alternatives**: Reports only, dashboards later. Rejected.
- **Rationale**: Enterprise tenants expect self-service analytics. Plugin ecosystem benefits from extensible data sources and widget types.

### D17: GraphQL + REST Dual-Mode
- **Decision**: REST remains primary for existing APIs. GraphQL added as first-class alongside. Frontend can use either. Both exposed to plugins.
- **Alternatives**: (A) Replace REST — too risky. (B) GraphQL as gateway only — limits internal use.
- **Rationale**: No migration risk. GraphQL excels for complex dashboard queries and real-time subscriptions. REST stays proven for CRUD.

### D18: Full Enterprise Security Suite
- **Decision**: PII field-level encryption, IP allowlisting, geo-blocking, session management, API key management, enhanced audit trail, security dashboard, compliance exports.
- **Alternatives**: PII only, network security later. Rejected.
- **Rationale**: Enterprise customers require comprehensive security posture. SOC 2 / ISO 27001 compliance evidence.

### D19: Full Marketplace (Shopify Model)
- **Decision**: Developer Portal, app review pipeline, listing pages, monetization (SCRIPE commission), billing integration, install/uninstall lifecycle, versioning, developer analytics, sandbox testing.
- **Alternatives**: Internal catalog only. Rejected.
- **Rationale**: Third-party ecosystem creates network effects and exponential value growth.

### D20: Nexus Layout Modifications Approved
- **Decision**: The Nexus dual-rail layout CAN be modified as needed to accommodate plugins, marketplace, and new features — provided the UX quality remains premium.
- **Rationale**: User explicitly approved modifications for better UX.

---

## 4. Feature Gating Matrix (Entitlements Integration)

All new capabilities are registered as Features in the existing Entitlements system:
`Edition → EditionFeature → TenantFeatureOverride`

### Plugin Features
| Feature Key | ValueType | Free | Standard | Enterprise |
|---|---|---|---|---|
| `Plugins.MaxInstalled` | Numeric | 3 | 15 | -1 (∞) |
| `Plugins.Tier1Access` | Boolean | ❌ | ❌ | ✅ |
| `Plugins.MarketplaceBrowse` | Boolean | ✅ | ✅ | ✅ |
| `Plugins.MarketplaceInstall` | Boolean | ❌ | ✅ | ✅ |
| `Plugins.CustomDevelop` | Boolean | ❌ | ❌ | ✅ |

### Workflow Features
| Feature Key | ValueType | Free | Standard | Enterprise |
|---|---|---|---|---|
| `Workflows.MaxActive` | Numeric | 5 | 50 | -1 (∞) |
| `Workflows.VisualBuilder` | Boolean | ❌ | ✅ | ✅ |
| `Workflows.RulesEngine` | Boolean | ✅ | ✅ | ✅ |
| `Workflows.ApprovalWorkflows` | Boolean | ❌ | ✅ | ✅ |
| `Workflows.MaxExecutionsPerHour` | Numeric | 100 | 5,000 | -1 (∞) |
| `Workflows.MaxStepsPerWorkflow` | Numeric | 10 | 50 | -1 (∞) |

### BI & Analytics Features
| Feature Key | ValueType | Free | Standard | Enterprise |
|---|---|---|---|---|
| `Reports.MaxSaved` | Numeric | 5 | 50 | -1 (∞) |
| `Reports.Export` | Boolean | ❌ | ✅ | ✅ |
| `Reports.ScheduledDelivery` | Boolean | ❌ | ❌ | ✅ |
| `Reports.MaxExportRows` | Numeric | 1,000 | 50,000 | -1 (∞) |
| `Dashboards.MaxDashboards` | Numeric | 1 | 10 | -1 (∞) |
| `Dashboards.RealTimeRefresh` | Boolean | ❌ | ✅ | ✅ |
| `Dashboards.CustomWidgets` | Boolean | ❌ | ❌ | ✅ |
| `DataExplorer.Access` | Boolean | ❌ | ✅ | ✅ |
| `DataExplorer.MaxQueryRows` | Numeric | 0 | 10,000 | -1 (∞) |

### GraphQL Features
| Feature Key | ValueType | Free | Standard | Enterprise |
|---|---|---|---|---|
| `GraphQL.Access` | Boolean | ❌ | ✅ | ✅ |
| `GraphQL.Subscriptions` | Boolean | ❌ | ❌ | ✅ |
| `GraphQL.MaxQueryDepth` | Numeric | 0 | 5 | 15 |
| `GraphQL.MaxQueryComplexity` | Numeric | 0 | 100 | -1 (∞) |

### Security Features
| Feature Key | ValueType | Free | Standard | Enterprise |
|---|---|---|---|---|
| `Security.IpAllowlist` | Boolean | ❌ | ❌ | ✅ |
| `Security.MaxIpRules` | Numeric | 0 | 0 | 100 |
| `Security.GeoBlocking` | Boolean | ❌ | ❌ | ✅ |
| `Security.PiiEncryption` | Boolean | ❌ | ❌ | ✅ |
| `Security.MaxApiKeys` | Numeric | 0 | 5 | -1 (∞) |
| `Security.AuditRetentionDays` | Numeric | 30 | 180 | 730 |
| `Security.SessionManagement` | Boolean | ❌ | ✅ | ✅ |
| `Security.MaxConcurrentSessions` | Numeric | 1 | 5 | -1 (∞) |
| `Security.ComplianceExports` | Boolean | ❌ | ❌ | ✅ |
| `Security.SecurityDashboard` | Boolean | ❌ | ❌ | ✅ |

### Marketplace Features (for Developer Tenants)
| Feature Key | ValueType | Free | Standard | Enterprise |
|---|---|---|---|---|
| `Marketplace.DeveloperPortal` | Boolean | ❌ | ❌ | ✅ |
| `Marketplace.MaxPublishedApps` | Numeric | 0 | 0 | 10 |
| `Marketplace.RevenueShare` | Numeric | 0 | 0 | 80 (%) |

---

## 5. Module Registration Pattern

Every new phase produces **backend modules** and/or **frontend modules** that integrate via existing patterns:

### Backend Module Registration
```csharp
// In {Module}.Infrastructure/DependencyInjection.cs:
services.AddSingleton<IModuleMenuProvider, {Module}MenuProvider>();
services.AddSingleton<IModulePermissionProvider, {Module}PermissionProvider>();

// In Program.cs conditional block:
if (shouldLoad("{Module}")) {
    builder.Services.Add{Module}Application();
    builder.Services.Add{Module}Infrastructure(config);
}
```

### Frontend Module Registration
```
src/modules/{module-name}/
├── index.ts              # Barrel exports
├── di.ts                 # DI container
└── src/
    ├── domain/           # Entities, interfaces
    ├── data/             # Services, repositories, mappers, models
    └── presentation/     # ViewModels, views, components, schemas
```

### Nexus Workspace Integration
- New modules register their workspace via `IModuleMenuProvider.Workspace`
- WorkspaceType: `Admin` (control-plane features) or `Module` (enterprise workspace)
- Menu items seeded via smart-sync (upsert by Slug)
- Frontend receives workspaces via the existing JIT-fetch + `WorkspaceGroup` entity

---

## 6. New Backend Modules (Phases 15-22)

| Module | Projects | Workspace Type | Workspace Key |
|---|---|---|---|
| **Plugins** | Plugins.Domain / .Application / .Infrastructure | Admin | `admin` |
| **Marketplace** | Marketplace.Domain / .Application / .Infrastructure | Admin | `admin` |
| **Workflows** | Workflows.Domain / .Application / .Infrastructure | Admin | `admin` |
| **Analytics** | Analytics.Domain / .Application / .Infrastructure | Admin | `admin` |
| **Gateway** | Gateway.GraphQL (project, not full module) | N/A | N/A |
| **Security** | Security.Domain / .Application / .Infrastructure | Admin | `admin` |
| **Integrations** | Integrations.Domain / .Application / .Infrastructure | Admin | `admin` |

### New Core Abstractions (shared by all modules)

| Abstraction | Location | Purpose |
|---|---|---|
| `IPluginHost` | Core.Application | Plugin lifecycle management |
| `IPluginGateway` | Core.Application | Tier 2 REST API dispatch |
| `IWorkflowEngine` | Core.Application | Workflow execution contract |
| `IReportEngine` | Core.Application | Report generation contract |
| `IDashboardEngine` | Core.Application | Dashboard data aggregation |
| `IFieldEncryptor` | Core.Application | PII field-level encryption |
| `IAuditStore` | Core.Application | Immutable audit log with hash chain |
| `IApiKeyManager` | Core.Application | API key CRUD + validation |

---

## 7. Assumptions

| # | Assumption | Impact if Wrong | Mitigation |
|---|---|---|---|
| A1 | Module Federation works with Next.js 16 / Turbopack | Need Rspack or custom webpack | Spike test early in Phase 15 |
| A2 | Iframe Plugin SDK achieves near-native UX | More SDK investment needed | Build reference plugin early |
| A3 | React Flow suitable for workflow canvas | Need custom canvas engine | Evaluate alternatives in Phase 17 spike |
| A4 | GraphQL schema auto-generation from EF metadata | Manual schema definitions | Start with manual, automate later |
| A5 | AES-256-GCM field encryption <5ms overhead | Need selective encryption | Benchmark in Phase 20 spike |
| A6 | Entitlements scales to 50+ feature keys/edition | Already proven, should be fine | Monitor query performance |
| A7 | React Flow handles 100+ node workflows | Need virtualization/pagination | Test with large workflows |
| A8 | Chart.js/Recharts handles real-time dashboard data | May need D3.js for complex viz | Evaluate in Phase 18 spike |

---

## 8. Scale Targets

| Metric | Small | Medium | Large | Massive |
|---|---|---|---|---|
| Tenants | 1-10 | 100-1,000 | 10,000-100,000 | 1,000,000+ |
| Users per tenant | 1-5 | 10-100 | 100-10,000 | 10,000+ |
| Plugins per tenant | 1-3 | 5-15 | 15-50 | 50+ |
| Workflows per tenant | 1-5 | 10-50 | 50-500 | 500+ |
| Workflow executions/hr | 10 | 1,000 | 10,000 | 100,000+ |
| Dashboards per tenant | 1 | 5-10 | 10-50 | 50+ |
| Report rows exported | 100 | 10,000 | 100,000 | 1,000,000+ |
| GraphQL queries/min | 10 | 100 | 1,000 | 10,000+ |
| Audit log entries/day | 100 | 10,000 | 100,000 | 1,000,000+ |

All quotas are **per-tenant** and controlled by Edition features. `-1` = unlimited.

---

## 9. Cross-Cutting Concerns

### Localization (EN/AR)
- All new UI: bilingual with RTL/LTR support
- All new API error messages: localized via `IScripeLocalizer`
- Workflow builder: node labels, condition text in both languages
- Dashboard widgets: axis labels, legends in both languages

### Multi-Tenancy
- All new entities scoped by `TenantId`
- Plugin data stores isolated per tenant
- Workflow definitions tenant-scoped
- Dashboard/report access tenant-scoped

### Observability
- OpenTelemetry traces for plugin API calls, workflow executions, report generation
- Structured logging throughout
- Health check endpoints for each new subsystem

### Testing Strategy
- Unit tests for domain logic (entities, value objects)
- Integration tests for ScripeMediator pipeline handlers
- E2E tests for critical workflows (plugin install, workflow execution, report export)
- Performance benchmarks for encryption, GraphQL queries, large report exports

---

> **This is Part 1 of 8. Proceed to Part 2 (Phase 15: Plugin Architecture) next.**


## 10. Editions & Massive Scale Strategy

### Edition Management for Super Scale
SCRIPE's architecture is fundamentally driven by the **EditionFeature** system, which allows the platform to seamlessly transition from 1 tenant to 1,000,000+ tenants.
- **Dynamic Editions**: Platform admins can dynamically create new Editions (e.g., 'Custom Enterprise', 'Black Friday Special') and assign customized limits to them via the UI or API.
- **Feature Override Gates**: The defaults mentioned in the Feature Gating Matrix (Section 4) are strictly baseline assumptions. Any numeric limit (e.g., MaxInstalled, MaxActive) or boolean flag can be overridden at the **Edition** level or explicitly at the **Tenant** level via TenantFeatureOverride.
- **Scale Adaptability**: By assigning ValueType = Numeric, you can specify -1 for unlimited. Whether a tenant operates as a mom-and-pop shop (1 plugin) or an enterprise behemoth (100,000 workflows), the execution layer scales horizontally based on the limits assigned to their Edition, guaranteeing resource isolation.
- **Tiered Multi-Tenancy Engine**: Redis distributed caching and SQL Partitioning ensures massive scalability without bottlenecking DB performance.

---

## 11. Nexus Dual-Rail UI/UX Adaptations

### Evolution of the Nexus Layout
The introduction of the Marketplace, Plugin Sandboxes, and Visual Workflows demands adaptations to the Nexus Dual-Rail Layout. We are prioritizing world-class UI/UX:
- **Dynamic Menu Injection**: The secondary rail will dynamically inject installed plugins' navigation trees using the IModuleMenuProvider synchronizer without reloading the application state.
- **Deep App Linking**: The primary rail will gain a new top-level icon for 'Marketplace' (Workspace) and another for 'Apps' (Installed Plugins), giving users rapid switching capability while preserving their context in the core SaaS features.
- **Context Preservation**: Iframe-based Tier 2 plugins will seamlessly integrate with the Nexus layout. The Plugin SDK will automatically synchronize the active Nexus theme (dark/light/ccent) and direction (RTL/LTR) with the iframe, making third-party plugins look perfectly native.
- **Responsive Collapse**: For massive scale monitoring (Analytics/Workflows), the Dual-Rail layout will offer a 'focus mode' that collapses the rails to maximize the canvas workspace while retaining floating quick-actions.
