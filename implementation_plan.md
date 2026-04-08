# Phase 4: Ecosystem & Scale — MAXIMUM Implementation Plan

> **Mode**: EVERYTHING. No skips. No deferrals. The greatest.
> **Result**: NEXORA becomes an extensible platform ecosystem with a moat no competitor can cross.

---

## Logical Dependency Sequence

```
4A: Core Extensibility         (Gaps 4.1, 4.3, 4.4)    ← Foundation — everything builds on this
4B: Platform Intelligence      (Gaps 4.5, 4.6, 4.7)    ← Uses plugins + integrations
4C: API & Scale Infrastructure (Gaps 4.8, 4.9, 4.10)   ← Wraps everything for deployment
4D: Ecosystem UI & Marketplace (Gap 4.2 + frontend)    ← LAST — needs all backend APIs ready
```

**Why this order:**
1. **4A first**: Plugins and integrations are the foundation — workflows trigger integrations, marketplace lists plugins
2. **4B second**: Workflow engine hooks into plugins + integrations. Report engine queries all entities. Bulk ops use the same patterns.
3. **4C third**: GraphQL wraps all existing + new APIs. Helm charts package everything. Multi-region docs reference the full system.
4. **4D last**: Marketplace UI and workflow visual builder need ALL backend APIs to be stable first.

---

## Sub-Phase 4A: Core Extensibility

> **Gaps**: 4.1 (Plugin Architecture), 4.3 (Integration Framework), 4.4 (Template Gallery)
> **~18 new backend files**

---

### Gap 4.1 — Plugin Architecture

Hook-based plugin system with lifecycle management, sandboxed execution, and tenant isolation.

#### Core.Application — Plugin Abstractions

| File | Purpose |
|---|---|
| [NEW] `Abstractions/Plugins/IPluginManifest.cs` | Plugin metadata contract: name, version, author, permissions, extension points |
| [NEW] `Abstractions/Plugins/IPluginLifecycle.cs` | `OnInstallAsync`, `OnEnableAsync`, `OnDisableAsync`, `OnUninstallAsync` |
| [NEW] `Abstractions/Plugins/IPluginRegistry.cs` | Register, unregister, list installed plugins |
| [NEW] `Abstractions/Plugins/IPluginSandbox.cs` | Scoped DI context ensuring tenant isolation |

#### Core.Domain — Plugin Entities

| File | Purpose |
|---|---|
| [NEW] `Entities/InstalledPlugin.cs` | `AuditableEntity<Guid>` — Name, Version, Author, ManifestJson, IsEnabled, TenantId, ExtensionPoints |
| [NEW] `Entities/PluginConfiguration.cs` | Per-tenant plugin config key-value store |
| [NEW] `Enums/PluginEnums.cs` | `PluginStatus` (Installing, Active, Disabled, Failed), `PluginExtensionPoint` enum |

#### Core.Infrastructure — Plugin Runtime

| File | Purpose |
|---|---|
| [NEW] `Services/PluginRegistryService.cs` | In-memory plugin catalog with manifest validation, lifecycle orchestration |
| [NEW] `Services/PluginSandboxService.cs` | Creates scoped DI per plugin — can't access other tenants, can't bypass auth |
| [NEW] `Services/PluginEventDispatcher.cs` | Hooks into `IEventBus` to forward domain events to subscribed plugins |

#### Host.API — Plugin Controller

| File | Endpoints |
|---|---|
| [NEW] `Controllers/Identity/PluginsController.cs` | 8 endpoints: CRUD + install/enable/disable/config |

#### Permissions (4 new)
`plugins.view`, `plugins.install`, `plugins.manage`, `plugins.configure`

---

### Gap 4.3 — Integration Framework

Pre-built connectors with standard `IIntegrationConnector` interface.

#### Core.Application — Integration Abstractions

| File | Purpose |
|---|---|
| [NEW] `Abstractions/Integrations/IIntegrationConnector.cs` | `ConnectAsync`, `DisconnectAsync`, `SendAsync`, `GetStatusAsync` |
| [NEW] `Abstractions/Integrations/IIntegrationRegistry.cs` | Register, list, resolve connectors by type |
| [NEW] `Abstractions/Integrations/IntegrationEvent.cs` | Standardized payload wrapper record |

#### Core.Domain — Integration Entities

| File | Purpose |
|---|---|
| [NEW] `Entities/TenantIntegration.cs` | `AuditableEntity<Guid>` — TenantId, ConnectorType, ConfigJson (encrypted), IsActive, LastSyncAt, LastErrorAt |
| [NEW] `Entities/IntegrationLog.cs` | Sync history per integration (timestamp, direction, status, payload hash) |
| [NEW] `Enums/IntegrationEnums.cs` | `ConnectorType`, `ConnectorCapability`, `SyncDirection`, `SyncStatus` |

#### Core.Infrastructure — Connector Implementations

| File | Connector | Method |
|---|---|---|
| [NEW] `Integrations/SlackConnector.cs` | Slack | Webhook outbound |
| [NEW] `Integrations/TeamsConnector.cs` | Microsoft Teams | Webhook outbound |
| [NEW] `Integrations/ZapierConnector.cs` | Zapier | Webhook triggers + actions |
| [NEW] `Integrations/GoogleWorkspaceConnector.cs` | Google Workspace | OAuth2 directory sync |
| [NEW] `Integrations/AzureAdConnector.cs` | Azure AD / Entra ID | SCIM user provisioning |
| [NEW] `Integrations/GenericWebhookConnector.cs` | Any URL | Universal webhook relay |
| [NEW] `Integrations/IntegrationRegistryService.cs` | Registry | Auto-discovers all `IIntegrationConnector` implementations |

#### Host.API — Integrations Controller

| File | Endpoints |
|---|---|
| [NEW] `Controllers/Identity/IntegrationsController.cs` | 7 endpoints: list connectors, CRUD tenant integrations, test, logs |

#### Permissions (3 new)
`integrations.view`, `integrations.manage`, `integrations.test`

---

### Gap 4.4 — Template Gallery

Community-contributed starter templates for module scaffolding.

#### Core.Domain — Template Entity

| File | Purpose |
|---|---|
| [NEW] `Entities/ProjectTemplate.cs` | `AuditableEntity<Guid>` — Name, Description, Category, ManifestJson, SourceUrl, IsOfficial, Tags, Downloads |

#### Host.API — Templates Controller

| File | Endpoints |
|---|---|
| [NEW] `Controllers/Identity/TemplatesController.cs` | 5 endpoints: browse, details, scaffold, submit, categories |

#### Permissions (2 new)
`templates.view`, `templates.manage`

---

## Sub-Phase 4B: Platform Intelligence

> **Gaps**: 4.5 (Workflow Engine), 4.6 (Report/BI Engine), 4.7 (Bulk Operations)
> **~20 new backend files**

---

### Gap 4.5 — Workflow / Approval Engine

JSON-based workflow definitions with conditional logic, approval chains, delays, and parallel execution.

#### Core.Domain — Workflow Entities

| File | Purpose |
|---|---|
| [NEW] `Entities/Workflows/WorkflowDefinition.cs` | Name, TriggerEvent, StepsJson, IsActive, Version, TenantId |
| [NEW] `Entities/Workflows/WorkflowStep.cs` | StepType, Config, NextStepOnApprove, NextStepOnReject, TimeoutMinutes |
| [NEW] `Entities/Workflows/WorkflowInstance.cs` | DefinitionId, TriggeredBy, CurrentStepIndex, Status, ContextJson, StartedAt |
| [NEW] `Entities/Workflows/WorkflowApproval.cs` | InstanceId, StepIndex, ApproverId, Decision, Comment, DecidedAt |
| [NEW] `Enums/WorkflowEnums.cs` | `WorkflowStepType` (Approval, Condition, Action, Notification, Delay, Parallel, Fork, Join), `WorkflowStatus`, `ApprovalDecision` |

#### Core.Application — Workflow Abstractions

| File | Purpose |
|---|---|
| [NEW] `Abstractions/Workflows/IWorkflowEngine.cs` | `StartAsync`, `AdvanceAsync`, `ApproveStepAsync`, `RejectStepAsync` |
| [NEW] `Abstractions/Workflows/IConditionEvaluator.cs` | Evaluate JSON conditions against domain entity properties |
| [NEW] `Abstractions/Workflows/IWorkflowActionExecutor.cs` | Execute workflow actions (send email, call integration, update entity) |

#### Core.Infrastructure — Workflow Runtime

| File | Purpose |
|---|---|
| [NEW] `Services/WorkflowEngine.cs` | State machine: parse JSON steps, advance through graph, handle timeouts |
| [NEW] `Services/ConditionEvaluator.cs` | Property comparisons, value checks, AND/OR combinators |
| [NEW] `Services/WorkflowActionExecutor.cs` | Dispatches actions: integrations, notifications, entity updates |
| [NEW] `BackgroundJobs/WorkflowTimeoutJob.cs` | Checks for timed-out approval steps, auto-escalates or rejects |

#### Host.API — Workflow Controller

| File | Endpoints |
|---|---|
| [NEW] `Controllers/Identity/WorkflowsController.cs` | 10 endpoints: CRUD definitions + trigger + approve/reject + instances + history |

#### Permissions (3 new)
`workflows.view`, `workflows.manage`, `workflows.approve`

---

### Gap 4.6 — Report / BI Engine

Tenant-configurable report builder with multiple data sources, field picker, filters, chart types, scheduling, and export.

#### Core.Application — Report Abstractions

| File | Purpose |
|---|---|
| [NEW] `Abstractions/Reports/IReportEngine.cs` | `ExecuteAsync`, `GetDataSourcesAsync`, `GetFieldsAsync`, `ExportAsync` |
| [NEW] `Abstractions/Reports/ReportDefinition.cs` | DataSource, SelectedFields, Filters, GroupBy, OrderBy, ChartType, ScheduleCron |

#### Core.Domain — Report Entities

| File | Purpose |
|---|---|
| [NEW] `Entities/Reports/SavedReport.cs` | `AuditableEntity<Guid>` — Name, DefinitionJson, TenantId, IsShared, ScheduleCron, LastRunAt |
| [NEW] `Entities/Reports/ReportExecution.cs` | ReportId, ExecutedBy, RowCount, Duration, OutputFormat, ResultUrl |
| [NEW] `Enums/ReportEnums.cs` | `ChartType`, `AggregateFunction`, `ReportOutputFormat` |

#### Core.Infrastructure — Report Runtime

| File | Purpose |
|---|---|
| [NEW] `Services/ReportEngine.cs` | Dynamic LINQ query builder from ReportDefinition JSON |
| [NEW] `Services/ReportDataSourceRegistry.cs` | Auto-discovers DbSet entities as queryable data sources |
| [NEW] `Services/ReportExportService.cs` | CSV, XLSX (ClosedXML), PDF (QuestPDF) — reuses existing export patterns from subscriptions |
| [NEW] `BackgroundJobs/ScheduledReportJob.cs` | Runs CRON-scheduled reports, stores results, sends notifications |

#### Host.API — Reports Controller

| File | Endpoints |
|---|---|
| [NEW] `Controllers/Identity/ReportsController.cs` | 8 endpoints: CRUD + execute + export + datasources + fields |

#### Permissions (3 new)
`reports.view`, `reports.manage`, `reports.export`

---

### Gap 4.7 — Bulk Operations API

Async import/export with chunked processing, real-time progress via SignalR, and error reporting.

#### Core.Application — Bulk Abstractions

| File | Purpose |
|---|---|
| [NEW] `Abstractions/IBulkOperationService.cs` | `StartImportAsync`, `StartExportAsync`, `GetProgressAsync`, `CancelAsync` |

#### Core.Domain — Bulk Entity

| File | Purpose |
|---|---|
| [NEW] `Entities/BulkOperation.cs` | `AuditableEntity<Guid>` — Type, EntityType, TenantId, TotalRows, ProcessedRows, FailedRows, Status, ErrorLogUrl, ResultFileUrl |
| [NEW] `Enums/BulkEnums.cs` | `BulkOperationType` (Import, Export), `BulkOperationStatus` |

#### Core.Infrastructure — Bulk Runtime

| File | Purpose |
|---|---|
| [NEW] `Services/BulkOperationService.cs` | Background processing with `IServiceScopeFactory`, chunked CSV/XLSX parsing |
| [NEW] `Services/BulkProgressHub.cs` | SignalR hub for real-time progress broadcasting |

#### Host.API — Bulk Operations Controller

| File | Endpoints |
|---|---|
| [NEW] `Controllers/Identity/BulkOperationsController.cs` | 6 endpoints: start import/export, status, cancel, list, download result |

#### Permissions (2 new)
`bulk_operations.import`, `bulk_operations.export`

---

## Sub-Phase 4C: API & Scale Infrastructure

> **Gaps**: 4.8 (GraphQL Gateway), 4.9 (Helm Charts), 4.10 (Multi-Region)
> **~15 new files**

---

### Gap 4.8 — GraphQL Gateway (Hot Chocolate)

Auto-generated GraphQL from existing CQRS queries with filtering, sorting, and paging.

#### NuGet Packages
- `HotChocolate.AspNetCore`
- `HotChocolate.Data`
- `HotChocolate.Data.EntityFramework`
- `HotChocolate.Authorization`

#### Host.API — GraphQL Setup

| File | Purpose |
|---|---|
| [NEW] `GraphQL/GraphQLConfiguration.cs` | Registers types, configures auth, filtering, sorting, paging |
| [NEW] `GraphQL/QueryType.cs` | Root query type aggregating all module queries |
| [NEW] `GraphQL/MutationType.cs` | Root mutation type for write operations |
| [NEW] `GraphQL/Types/AdminType.cs` | Admin GraphQL type with field resolvers |
| [NEW] `GraphQL/Types/TenantType.cs` | Tenant GraphQL type |
| [NEW] `GraphQL/Types/SubscriptionType.cs` | Subscription/Edition GraphQL types |
| [NEW] `GraphQL/Types/WorkflowType.cs` | Workflow definition + instance types |

#### [MODIFY] Program.cs
- Add `builder.Services.AddGraphQLServer()...` chain
- Add `app.MapGraphQL("/graphql")` 
- Add `app.MapBananaCakePop("/graphql-ui")` (built-in IDE)

#### [MODIFY] appsettings.json
```json
"GraphQL": {
  "Enabled": true,
  "IntrospectionEnabled": true,
  "MaxPageSize": 100
}
```

---

### Gap 4.9 — Kubernetes Helm Charts

Production-ready Helm charts with enterprise defaults.

| File | Purpose |
|---|---|
| [NEW] `helm/nexora/Chart.yaml` | Chart metadata |
| [NEW] `helm/nexora/values.yaml` | All configurable values with sane defaults |
| [NEW] `helm/nexora/templates/deployment.yaml` | API deployment with liveness/readiness probes |
| [NEW] `helm/nexora/templates/frontend-deployment.yaml` | Next.js deployment |
| [NEW] `helm/nexora/templates/service.yaml` | ClusterIP services |
| [NEW] `helm/nexora/templates/ingress.yaml` | NGINX ingress with TLS termination |
| [NEW] `helm/nexora/templates/configmap.yaml` | appsettings overrides |
| [NEW] `helm/nexora/templates/secrets.yaml` | JWT, DB, Redis, encryption keys |
| [NEW] `helm/nexora/templates/hpa.yaml` | Horizontal Pod Autoscaler (CPU/memory targets) |
| [NEW] `helm/nexora/templates/pdb.yaml` | Pod Disruption Budget (minAvailable: 1) |
| [NEW] `helm/nexora/templates/redis.yaml` | Optional Redis StatefulSet |
| [NEW] `helm/nexora/templates/_helpers.tpl` | Template helpers |
| [NEW] `helm/nexora/.helmignore` | Ignore patterns |

---

### Gap 4.10 — Multi-Region Architecture

Active-passive architecture documentation + configuration patterns.

| File | Purpose |
|---|---|
| [NEW] `docs/multi-region-blueprint.md` | Complete multi-region architecture guide |
| [NEW] `helm/nexora/values-multiregion.yaml` | Multi-region Helm values overlay |

**Blueprint covers:**
- DNS-based geo-routing (Azure Traffic Manager / AWS Route 53 / Cloudflare)
- Database replication (SQL Server Always On / PostgreSQL streaming replication)
- Redis cluster with geo-replication (active-passive per region)
- CDN for static assets (Cloudflare / Azure CDN)
- Failover procedures with automated health checks
- RTO target: < 5 minutes | RPO target: < 1 minute

---

## Sub-Phase 4D: Ecosystem UI & Marketplace

> **Gap**: 4.2 (Marketplace) + Visual Workflow Builder + Frontend for all Phase 4 APIs
> **~25 new frontend files**

---

### Gap 4.2 — Full Marketplace UI

#### Frontend Module Structure
```
src/modules/system/marketplace/
├── index.ts
└── src/
    ├── domain/entities/MarketplaceModule.ts, MarketplaceReview.ts
    ├── domain/interfaces/IMarketplaceService.ts, IMarketplaceRepository.ts
    ├── data/models/, services/, repositories/, mappers/
    └── presentation/
        ├── viewmodels/useMarketplaceViewModel.ts
        ├── views/MarketplaceView.tsx         ← Browse grid with categories, search, ratings
        ├── components/ModuleCard.tsx          ← Rich card with install button + stats
        ├── components/ModuleDetailDrawer.tsx  ← Full details + reviews + install
        ├── components/ReviewForm.tsx          ← Star rating + text review
        └── components/CategoryFilter.tsx     ← Sidebar category navigation
```

---

### Visual Workflow Builder (React Flow)

#### Frontend Module Structure
```
src/modules/system/workflows/
├── index.ts
└── src/
    ├── domain/entities/WorkflowDefinition.ts, WorkflowInstance.ts
    ├── domain/interfaces/IWorkflowService.ts, IWorkflowRepository.ts
    ├── data/models/, services/, repositories/, mappers/
    └── presentation/
        ├── viewmodels/useWorkflowViewModel.ts, useWorkflowBuilderViewModel.ts
        ├── views/WorkflowListView.tsx        ← List definitions + instances
        ├── views/WorkflowBuilderView.tsx     ← React Flow canvas
        ├── components/nodes/ApprovalNode.tsx  ← Custom workflow step nodes
        ├── components/nodes/ConditionNode.tsx
        ├── components/nodes/ActionNode.tsx
        ├── components/nodes/NotificationNode.tsx
        ├── components/nodes/DelayNode.tsx
        ├── components/WorkflowToolbar.tsx     ← Drag-and-drop step palette
        ├── components/StepConfigPanel.tsx     ← Right panel for step config
        └── components/InstanceTimeline.tsx    ← Visual execution history
```

#### NPM Dependencies
- `@xyflow/react` (React Flow v12) — drag-and-drop workflow canvas
- `@xyflow/react` already supports custom nodes, edge labels, minimap

---

### Frontend Pages for All Phase 4 Features

| Route | Permission | Component |
|---|---|---|
| `/plugins` | `plugins.view` | PluginListView |
| `/marketplace` | `plugins.view` | MarketplaceView |
| `/integrations` | `integrations.view` | IntegrationListView |
| `/templates` | `templates.view` | TemplateGalleryView |
| `/workflows` | `workflows.view` | WorkflowListView |
| `/workflows/builder` | `workflows.manage` | WorkflowBuilderView |
| `/reports` | `reports.view` | ReportListView |
| `/reports/builder` | `reports.manage` | ReportBuilderView |
| `/bulk-operations` | `bulk_operations.import` | BulkOperationsView |

---

### Locale Keys (EN + AR)

All new features need full EN + AR locale parity:
- `plugins.en.ts` / `plugins.ar.ts` — plugin management UI keys
- `marketplace.en.ts` / `marketplace.ar.ts` — marketplace browsing keys
- `integrations.en.ts` / `integrations.ar.ts` — connector config keys
- `workflows.en.ts` / `workflows.ar.ts` — workflow builder + instance keys
- `reports.en.ts` / `reports.ar.ts` — report builder keys
- `bulk.en.ts` / `bulk.ar.ts` — bulk operations keys

---

## Summary — Total New Files

| Sub-Phase | Backend Files | Frontend Files | Total |
|---|---|---|---|
| 4A: Core Extensibility | ~25 | 0 | ~25 |
| 4B: Platform Intelligence | ~22 | 0 | ~22 |
| 4C: API & Scale | ~15 | 0 | ~15 |
| 4D: Ecosystem UI | 0 | ~50 | ~50 |
| **Total** | **~62** | **~50** | **~112** |

**New Permissions**: 17 total
**New Config Sections**: GraphQL
**New NuGet Packages**: Hot Chocolate (4 packages), @xyflow/react (1 npm package)

---

## Verification Plan

### After Each Sub-Phase
1. `dotnet build` — 0 errors
2. `npx next build` — 0 errors (after 4D)
3. All permissions seeded in `PermissionSeeder.cs`
4. All permissions mapped in frontend `permissions.ts`
5. All services registered in DI
6. All config sections in `appsettings.json`
7. EN ↔ AR locale key parity

### Final Verification
- `helm lint helm/nexora/` — passes
- `helm template nexora helm/nexora/` — renders valid YAML
- Plugin install → enable → event subscription → disable cycle
- Integration connector test (Slack webhook)
- Workflow: create definition → trigger → approve → complete
- Report: create → execute → export CSV
- Bulk import: 100-row CSV → progress updates → completion
- GraphQL: query admins with filtering/paging at `/graphql`
