# Phase 15 — Plugin System: Complete Super Guide

> **Branch:** `SaaS` | **Completed:** 2026-05-10 | **Author:** Seif Moustafa

---

## Overview

Phase 15 implements NEXORA's enterprise Two-Tier Plugin System across all 5 sub-phases (15A–15E). This guide is the single source of truth for architecture, file inventory, database setup, testing, and security for the entire plugin platform.

---

## Two-Tier Architecture

| | **Tier 1** | **Tier 2** |
|---|---|---|
| Who | Certified / Internal plugins | Marketplace / Third-Party |
| Runtime | In-process (shared .NET runtime) | Sandboxed REST gateway |
| Frontend | Module Federation (shared React) | iframe + postMessage |
| Data Access | Full DI access | Isolated key-value store only |
| Auth | Host JWT | Scoped plugin token via exchange |
| Quotas | None (trusted) | 60 API calls/min per installation |
| Startup contract | `IPluginStartup` | None — pure HTTP |

---

## Sub-Phase Inventory

### Phase 15A — Domain + Application + Infrastructure Core

**Backend files:**

```
Plugins.Domain/
  Enums/
    PluginTier.cs            (Tier1=1, Tier2=2)
    PluginStatus.cs          (Draft=1..Deprecated=6)
    InstallationStatus.cs    (Installing=1..Failed=5)
    PluginScope.cs           (Tenant=1, Global=2)
  Entities/
    PluginDefinition.cs      (AuditableEntity<Guid> — plugin catalog entry)
    PluginVersion.cs         (AuditableEntity<Guid>)
    PluginInstallation.cs    (AuditableEntity<Guid> — per-tenant install)
    PluginPermissionGrant.cs (AuditableEntity<Guid> — consent record)
    PluginDataStore.cs       (AuditableEntity<Guid> — Tier 2 key-value sandbox)
    PluginApiKey.cs          (AuditableEntity<Guid> — hashed API key)
    PluginWebhookSubscription.cs (AuditableEntity<Guid>)
    PluginExecutionLog.cs    (Entity<Guid> — append-only, NOT AuditableEntity)
  Events/
    PluginEvents.cs          (5 events: Installed, Uninstalled, Activated, Deactivated, VersionUpgraded)
  Interfaces/
    IPluginRepositories.cs   (7 repository contracts in one file)
  Specifications/
    PluginSpecifications.cs  (ByTenant, Active, Published, ByTier)
  GlobalUsings.cs

Plugins.Application/
  Abstractions/
    IPluginsUnitOfWork.cs    (interface : IUnitOfWork)
  Commands/
    InstallPlugin/           InstallPluginCommand + Handler
    UninstallPlugin/         UninstallPluginCommand + Handler
    ActivatePlugin/          ActivatePluginCommand + Handler
    DeactivatePlugin/        DeactivatePluginCommand + Handler
    UpgradePlugin/           UpgradePluginCommand + Handler
    RegisterPluginDefinition/RegisterPluginDefinitionCommand + Handler
    UpdatePluginSettings/    UpdatePluginSettingsCommand + Handler
    PluginDataStore/         SetPluginDataCommand + Handler
                             DeletePluginDataCommand + Handler
    GrantPluginPermission/   GrantPluginPermissionCommand + Handler
    RevokePluginPermission/  RevokePluginPermissionCommand + Handler
    WebhookSubscription/     SubscribePluginWebhookCommand + Handler
                             UnsubscribePluginWebhookCommand + Handler
  Queries/
    PluginQueries.cs         (5 query records)
    PluginQueryHandlers.cs   (5 handlers)
  DTOs/
    PluginDTOs.cs            (PluginDefinitionResponse, PluginInstallationResponse,
                              PluginCatalogItemResponse, InstallPluginRequest,
                              PluginDataEntryResponse)
  Validators/
    PluginValidators.cs      (9 validators — all in one file)
  PluginsWebhookEventCatalog.cs (7 webhook events)
  DependencyInjection.cs
  GlobalUsings.cs

Plugins.Infrastructure/
  Persistence/
    PluginsDbContext.cs      (abstract base, 8 DbSets)
    ProviderDbContexts.cs    (SqlServer, Oracle, PostgreSQL sealed subclasses)
    PluginsUnitOfWork.cs     (class : UnitOfWork, IPluginsUnitOfWork)
    PluginsStartupSeeder.cs  (IHostedService — applies migrations on startup)
    EntityConfigurations/    8 files, one per entity
    Repositories/
      PluginRepositories.cs  (7 repository implementations in one file)
  BackgroundJobs/
    PluginsSoftDeleteCleanupJob.cs (daily 03:00)
    PluginHealthCheckJob.cs        (every 5 min)
    PluginDataCleanupJob.cs        (daily 02:00)
  PluginHost/
    Tier1PluginHost.cs       (IPluginHost — in-process plugin activation)
    Tier2PluginGateway.cs    (IPluginGateway — HTTP forwarding + execution logging)
    PluginSandbox.cs         (rate limiter: 60 req/min per tenant+installation)
    PluginLifecycleManager.cs(post-uninstall cleanup, upgrade validation)
  Providers/
    PluginsMenuProvider.cs   (IModuleMenuProvider)
    PluginsPermissionProvider.cs (IModulePermissionProvider)
  PluginsDbContextFactory.cs (3 design-time factories for dotnet ef migrations)
  DependencyInjection.cs
```

**AstraFlow packages (Core.Application.csproj):**
```xml
<PackageReference Include="AstraFlow.Mediator" Version="1.0.1" />
<PackageReference Include="AstraFlow.Mapper" Version="1.0.1" />
```

**appsettings.json additions:**
```json
"Database": {
  "Modules": {
    "Plugins": {
      "Provider": "SqlServer",
      "ConnectionString": "Server=localhost;Database=NEXORA_PLUGINS;Trusted_Connection=True;TrustServerCertificate=True"
    }
  }
},
"BackgroundJobs": {
  "Jobs": [
    { "Id": "plugins-soft-delete-cleanup", "CronExpression": "0 3 * * *" },
    { "Id": "plugins-health-check",        "CronExpression": "*/5 * * * *" },
    { "Id": "plugins-data-cleanup",        "CronExpression": "0 2 * * *" }
  ]
},
"ServiceDiscovery": {
  "Services": {
    "Plugins": "http://localhost:5006"
  }
}
```

**Solution wiring (ModuleRegistration.cs):**
```csharp
if (isMonolith || moduleName.Equals("Plugins", StringComparison.OrdinalIgnoreCase))
{
    mediatorAssemblies.Add(typeof(Plugins.Application.DependencyInjection));
    builder.Services.AddPluginsModule(builder.Configuration);
}
```

---

### Phase 15B — Gateway Controllers

```
API/Controllers/Plugins/
  PluginCatalogController.cs
    GET    /api/v1/plugins/catalog                         — browse catalog
    GET    /api/v1/plugins/catalog/{id}                    — plugin details
    GET    /api/v1/plugins/installed                       — tenant installations
    POST   /api/v1/plugins/install                         — install plugin
    DELETE /api/v1/plugins/installed/{id}                  — uninstall
    POST   /api/v1/plugins/installed/{id}/activate         — activate
    POST   /api/v1/plugins/installed/{id}/deactivate       — deactivate
    POST   /api/v1/plugins/installed/{id}/upgrade          — upgrade version
    PUT    /api/v1/plugins/installed/{id}/settings         — update settings JSON
    GET    /api/v1/plugins/installed/{id}/logs             — execution logs (paged)
    POST   /api/v1/plugins/definitions                     — register plugin definition

  PluginContextController.cs
    GET    /api/v1/plugins/context/tenant                  — tenant profile + features
    GET    /api/v1/plugins/context/user                    — current user info
    GET    /api/v1/plugins/context/features                — enabled feature list

  PluginWebhookController.cs
    POST   /api/v1/plugins/webhooks/subscribe              — subscribe to event
    DELETE /api/v1/plugins/webhooks/{id}                   — unsubscribe

  PluginAuthController.cs
    POST   /api/v1/plugin-api/v1/auth/tokens/exchange      — exchange API key for scoped token

  PluginDataStoreController.cs
    GET    /api/v1/plugin-api/v1/data/{installId}/{ns}     — list namespace entries
    PUT    /api/v1/plugin-api/v1/data/{installId}/{ns}/{key}— upsert key
    DELETE /api/v1/plugin-api/v1/data/{installId}/{ns}/{key}— delete key
```

---

### Phase 15C — Plugin Runtime

- **`Tier1PluginHost`** — Discovers all `IPluginStartup` implementations via DI, calls `ConfigureServices` and `Configure` at startup
- **`Tier2PluginGateway`** — Validates API key hash → checks `PluginSandbox` quota → forwards HTTP request to plugin's `BaseUrl` → logs result in `PluginExecutionLog`
- **`PluginSandbox`** — Sliding-window rate limiter using `Dictionary<string, (Count, Window)>` with `Lock`. Production: swap for Redis sliding window
- **`PluginLifecycleManager`** — Orchestrates `CleanupAfterUninstallAsync` (deletes all data store entries) and `ValidateUpgradeCompatibilityAsync`

---

### Phase 15D — Frontend Module

```
src/modules/plugins/
  index.ts                              — public API (all exports)
  di.ts                                 — DI container (PluginService → PluginRepository)

  src/domain/
    entities/
      PluginCatalogItem.ts              — catalog item entity class
      PluginInstallation.ts             — installation entity class
      PluginDefinition.ts               — full definition entity (isTier1/isTier2/isPublished)
      PluginManifest.ts                 — nexora-plugin.json TypeScript types + parsePluginManifest()
    interfaces/
      IPluginRepository.ts              — repository contract (includes getLogs)
      IPluginService.ts                 — service contract

  src/data/
    models/
      PluginModels.ts                   — API DTOs + PluginExecutionLogModel + PagedResult<T>
    mappers/
      PluginMapper.ts                   — toCatalogEntity, toInstallationEntity
    repositories/
      PluginRepository.ts               — implements IPluginRepository
    services/
      PluginService.ts                  — implements IPluginService (Axios via IApiService)

  src/presentation/
    viewmodels/
      usePluginCatalogViewModel.ts      — catalog query + install mutation
      useInstalledPluginsViewModel.ts   — installations + activate/deactivate/uninstall
      usePluginSettingsViewModel.ts     — single installation by ID
      usePluginLogsViewModel.ts         — paged execution logs
    views/
      PluginCatalogView.tsx             — grid of PluginCard + PluginInstallDialog
      InstalledPluginsView.tsx          — list with PluginHealthBadge + nav to logs/settings
      PluginSettingsView.tsx            — renders PluginFrame for Tier 2 settings UI
      PluginLogsView.tsx                — paginated execution log table
    components/
      PluginCard.tsx                    — card with color, tier badge, install button
      PluginInstallDialog.tsx           — consent dialog (Tier 2 permission checklist)
      PluginHealthBadge.tsx             — checkmark/x with tooltip showing last-checked time

src/app/(modules)/(plugins)/plugins/
  catalog/page.tsx                      → /plugins/catalog
  installed/page.tsx                    → /plugins/installed
  [installationId]/settings/page.tsx   → /plugins/{id}/settings
  [installationId]/logs/page.tsx       → /plugins/{id}/logs
```

---

### Phase 15E — Plugin SDK

```
src/core/plugins/
  plugin-sdk/
    types.ts
      HostToPluginMessage:  THEME_UPDATE | AUTH_TOKEN | LANGUAGE_CHANGE |
                            TENANT_CONTEXT | NAVIGATE_CONFIRMED | PLUGIN_EVENT
      PluginToHostMessage:  READY | NAVIGATE_REQUEST | TOAST | RESIZE |
                            AUTH_TOKEN_REQUEST | OPEN_DIALOG | CLOSE

    PluginBridge.ts         — postMessage channel (validates event.origin)
    PluginFrame.tsx         — iframe host component (lifecycle, error boundary, resize)
    PluginThemeSync.ts      — pushes dark/light/accent/RTL to iframe via THEME_UPDATE
    PluginAuthRelay.ts      — serves scoped tokens on AUTH_TOKEN_REQUEST
    PluginNavigationBridge.ts — iframe NAVIGATE_REQUEST → router.push() (internal paths only)
    PluginToastBridge.ts    — iframe TOAST → host useEnhancedToast
    PluginEventBus.ts       — in-process event bus + pluginEventBus singleton

  plugin-host/
    usePluginHost.ts        — manages Map<installationId, ActivePlugin> + broadcast/sendTo
    PluginHostProvider.tsx  — React context: createBridgeFor, syncTheme, mountRelays

  tier1/
    federation-config.ts    — FEDERATION_SHARED manifest (react, react-dom singletons)
    ModuleFederationLoader.tsx — runtime script loader + dynamic container.get()
```

---

## Database Setup

### 1. Run Migrations

```bash
# Create migration (all 3 providers)
nexora db add-migration Initial -m Plugins

# Apply to connected database
nexora db update -m Plugins

# Verify status
nexora db status --all
```

### 2. Tables Created

| Table | Entity | Key Notes |
|-------|--------|-----------|
| `PluginDefinitions` | PluginDefinition | Global catalog — not tenant-scoped |
| `PluginVersions` | PluginVersion | Version history per definition |
| `PluginInstallations` | PluginInstallation | Tenant-scoped, has SettingsJson |
| `PluginPermissionGrants` | PluginPermissionGrant | Consent records, per-installation |
| `PluginDataStores` | PluginDataStore | Tier 2 sandbox (Namespace + Key + ValueJson) |
| `PluginApiKeys` | PluginApiKey | KeyHash (SHA-256), never stores raw key |
| `PluginWebhookSubscriptions` | PluginWebhookSubscription | Per-installation webhook config |
| `PluginExecutionLogs` | PluginExecutionLog | Append-only, no soft-delete |

---

## Testing Guide

### Backend — Swagger Sequence

```
1. Authenticate
   POST /api/v1/auth/admin/signin
   Body: { "username": "superadmin", "password": "Admin@123" }
   → Copy Bearer token

2. Register plugin definition
   POST /api/v1/plugins/definitions
   Body:
   {
     "key": "my-test-plugin",
     "name": "My Test Plugin",
     "nameAr": "مكون تجريبي",
     "description": "Phase 15 test plugin",
     "descriptionAr": "وصف",
     "tier": 2,
     "scope": 1,
     "baseUrl": "https://plugin.example.com",
     "frontendUrl": "https://plugin.example.com/ui",
     "manifestJson": "{\"key\":\"my-test-plugin\",\"name\":\"My Test Plugin\",\"version\":\"1.0.0\",\"tier\":\"tier2\"}"
   }
   → Save: definitionId

3. Install the plugin
   POST /api/v1/plugins/install
   Body:
   {
     "pluginDefinitionId": "<definitionId>",
     "tenantId": "<tenantId>",
     "installedByUserId": "<userId>"
   }
   → Save: installationId

4. Activate it
   POST /api/v1/plugins/installed/<installationId>/activate?tenantId=<tenantId>
   → Expect 204

5. Update settings
   PUT /api/v1/plugins/installed/<installationId>/settings
   Body:
   {
     "installationId": "<installationId>",
     "tenantId": "<tenantId>",
     "settingsJson": "{\"language\":\"en\",\"theme\":\"dark\"}"
   }
   → Expect 204

6. Subscribe to webhook
   POST /api/v1/plugins/webhooks/subscribe
   Body:
   {
     "installationId": "<installationId>",
     "tenantId": "<tenantId>",
     "eventType": "plugin.activated",
     "callbackUrl": "https://webhook.site/your-test-url"
   }
   → Save: subscriptionId

7. View execution logs
   GET /api/v1/plugins/installed/<installationId>/logs?tenantId=<tenantId>&page=1&pageSize=20
   → Expect 200 with paged result

8. Deactivate
   POST /api/v1/plugins/installed/<installationId>/deactivate?tenantId=<tenantId>

9. Unsubscribe webhook
   DELETE /api/v1/plugins/webhooks/<subscriptionId>?tenantId=<tenantId>

10. Uninstall
    DELETE /api/v1/plugins/installed/<installationId>?tenantId=<tenantId>
    → Expect 204 (triggers PluginLifecycleManager cleanup)
```

### Backend — Rate Limit Test

```bash
# PluginSandbox enforces 60 req/min per installationId+tenantId
# Hit the gateway 65 times to trigger rate limiting:
for i in $(seq 1 65); do
  curl -s -o /dev/null -w "%{http_code}\n" \
    -H "Authorization: Bearer <token>" \
    "https://localhost:5001/api/v1/plugin-api/v1/data/<installId>/config"
done
# First 60: 200, calls 61+: rejected by PluginSandbox
```

### Frontend — Page Walkthrough

| URL | What to verify |
|-----|---------------|
| `/plugins/catalog` | Grid of plugin cards; Tier 1/2 badge; install button disabled if installed |
| `/plugins/catalog` (click Install on Tier 2) | Dialog opens with permission list + consent checkbox; Install disabled until checked |
| `/plugins/catalog` (click Install on Tier 1) | Dialog opens with Tier 1 warning; no checkbox required |
| `/plugins/installed` | List with PluginHealthBadge (green/red); settings and logs icon buttons |
| `/plugins/<id>/settings` | PluginFrame iframe or "no settings UI" empty state |
| `/plugins/<id>/logs` | Paginated log table with OK/FAIL badges, status codes, duration, timestamp |

### Frontend — PluginFrame postMessage Test

Open browser DevTools on `/plugins/<id>/settings`, then in console:

```javascript
// Simulate plugin announcing readiness (host should hide skeleton)
frames[0].postMessage({ type: "READY" }, "*");

// Trigger a host toast from inside the iframe
frames[0].postMessage({
  type: "TOAST",
  payload: { variant: "success", title: "Saved!", message: "Settings updated." }
}, "*");

// Request navigation from within the plugin
frames[0].postMessage({
  type: "NAVIGATE_REQUEST",
  payload: { path: "/plugins/installed" }
}, "*");

// Request resize
frames[0].postMessage({ type: "RESIZE", payload: { height: 900 } }, "*");

// Request auth token
frames[0].postMessage({ type: "AUTH_TOKEN_REQUEST" }, "*");
// → Host should postMessage back AUTH_TOKEN with accessToken + expiresAt
```

### Frontend — Plugin Event Bus Test

```typescript
import { pluginEventBus } from "@core/plugins/plugin-sdk/PluginEventBus";

// Subscribe to an event
const unsub = pluginEventBus.on<{ installationId: string }>("plugin.activated", (data) => {
  console.log("Plugin activated:", data.installationId);
});

// Emit from anywhere
pluginEventBus.emit("plugin.activated", { installationId: "abc-123" });

// Cleanup
unsub();
```

---

## Tier 1 Plugin Development Guide

### Contract

Your Tier 1 plugin must implement `IPluginStartup` (defined in `Core.Application`):

```csharp
// In your plugin project
public class MyPluginStartup : IPluginStartup
{
    public void ConfigureServices(IServiceCollection services, IConfiguration configuration)
    {
        services.AddScoped<IMyService, MyService>();
    }

    public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
    {
        // optional middleware registration
    }
}
```

### Frontend (Module Federation)

```javascript
// webpack.config.js
new ModuleFederationPlugin({
  name: "my_plugin",        // workspaceKey with underscores
  filename: "remoteEntry.js",
  exposes: {
    "./Plugin": "./src/Plugin",  // must expose ./Plugin
  },
  shared: {
    react:     { singleton: true, requiredVersion: "^19.0.0" },
    "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
  },
})
```

```tsx
// Your exposed Plugin component
export default function MyPlugin({ installationId }: { installationId: string }) {
  return <div>Tier 1 Plugin — {installationId}</div>;
}
```

```tsx
// Usage in NEXORA host
import { ModuleFederationLoader } from "@core/plugins/tier1/ModuleFederationLoader";

<ModuleFederationLoader
  pluginKey="my-plugin"
  baseUrl="https://my-plugin.internal"
  installationId={installationId}
/>
```

---

## Tier 2 Plugin Development Guide

### Backend Contract

Your plugin exposes a standard HTTP server at `BaseUrl`. NEXORA will:
- Call `GET {baseUrl}/health` every 5 minutes
- Forward authenticated API calls from NEXORA users via the gateway

### Frontend Contract (iframe)

```typescript
// Announce readiness (required — host shows skeleton until READY received)
window.parent.postMessage({ type: "READY" }, "*");

// Request a scoped auth token to call NEXORA APIs
window.parent.postMessage({ type: "AUTH_TOKEN_REQUEST" }, "*");

// Listen for host messages
window.addEventListener("message", (event) => {
  if (event.origin !== "https://your-nexora-host.com") return; // always validate origin

  const msg = event.data;
  switch (msg.type) {
    case "AUTH_TOKEN":
      // msg.payload.accessToken — use in Authorization header
      // msg.payload.expiresAt  — Unix timestamp
      myApiClient.setToken(msg.payload.accessToken);
      break;

    case "THEME_UPDATE":
      // msg.payload.mode      — "dark" | "light"
      // msg.payload.accent    — CSS color string
      // msg.payload.direction — "ltr" | "rtl"
      applyTheme(msg.payload);
      break;

    case "LANGUAGE_CHANGE":
      i18n.changeLanguage(msg.payload.language);
      document.dir = msg.payload.direction;
      break;
  }
});

// Trigger host toast
window.parent.postMessage({
  type: "TOAST",
  payload: { variant: "success", title: "Settings saved!" }
}, "*");

// Request host navigation (must be internal path starting with /)
window.parent.postMessage({
  type: "NAVIGATE_REQUEST",
  payload: { path: "/dashboard" }
}, "*");

// Resize the iframe container
window.parent.postMessage({ type: "RESIZE", payload: { height: 750 } }, "*");
```

### Data Store API

Tier 2 plugins get an isolated key-value store. Max value size: 64KB.

```bash
# Upsert a key
PUT /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
X-Plugin-Api-Key: {your-api-key}
Content-Type: application/json
Body: { "value": "{\"setting\":\"dark\"}" }

# Get all keys in namespace
GET /api/v1/plugin-api/v1/data/{installationId}/{namespace}

# Delete a key
DELETE /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
```

---

## Background Jobs Reference

| Job ID | Schedule | What it does |
|--------|----------|--------------|
| `plugins-soft-delete-cleanup` | Daily 03:00 | Hard-deletes soft-deleted plugin entities older than 30 days via `SoftDeleteCleanupJob<PluginsDbContext>` |
| `plugins-health-check` | Every 5 min | Calls `GET {baseUrl}/health` for every Active Tier 2 installation; updates `HealthCheckPassing` + `LastHealthCheckAt` |
| `plugins-data-cleanup` | Daily 02:00 | Removes `PluginDataStore` entries whose installation no longer exists (orphan cleanup) |

**Watch logs for:**
```
[INFO] Running health check for plugin {Key}...
[INFO] Plugin {Key} health check passed
[WARN] Plugin {Key} health check failed: {StatusCode}
[INFO] Running post-uninstall cleanup for installation {Id}
[INFO] Running soft-delete cleanup for Plugins
```

---

## Permissions Reference

| Permission Key | What it grants |
|----------------|---------------|
| `plugins_catalog.view` | Browse published plugin catalog |
| `plugins_catalog.install` | Install plugins for a tenant |
| `plugins_catalog.uninstall` | Uninstall plugins from a tenant |
| `plugins_installed.view` | View tenant's installed plugins list |
| `plugins_installed.manage` | Activate, deactivate, upgrade, update settings |
| `plugins_execution_logs.view` | View execution log for an installation |
| `plugins_definition.create` | Register new plugin definitions (platform admin only) |
| `plugins_permissions.manage` | Grant/revoke plugin permissions |
| `plugins_webhooks.manage` | Subscribe/unsubscribe to webhook events |

---

## Webhook Events Catalog

| Event | Trigger |
|-------|---------|
| `plugin.installed` | After `InstallPluginCommandHandler` completes successfully |
| `plugin.uninstalled` | After `UninstallPluginCommandHandler` + cleanup |
| `plugin.activated` | `ActivatePluginCommand` succeeds |
| `plugin.deactivated` | `DeactivatePluginCommand` succeeds |
| `plugin.upgraded` | `UpgradePluginCommand` succeeds |
| `plugin.health_failed` | `PluginHealthCheckJob` detects non-2xx response |
| `plugin.rate_limit_exceeded` | `PluginSandbox.IsAllowed()` returns false |

**Webhook payload format:**
```json
{
  "eventType": "plugin.activated",
  "installationId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "pluginKey": "my-plugin",
  "tenantId": "...",
  "occurredAt": "2026-05-10T12:00:00Z"
}
```

---

## Security Checklist

| Concern | Mitigation |
|---------|-----------|
| Origin spoofing (iframe) | `PluginBridge` validates `event.origin === pluginOrigin` on every message |
| External redirects from plugins | `PluginNavigationBridge` only allows paths starting with `/` |
| API key exposure | `PluginApiKey.KeyHash` stores SHA-256 — raw key never persists |
| Cross-tenant access | All commands verify `installation.TenantId === request.TenantId` |
| Rate abuse (Tier 2) | `PluginSandbox` enforces 60 req/min per `{tenantId}:{installationId}` |
| Tier 1 supply chain | Only super admins can call `POST /plugins/definitions` (`plugins_definition.create`) |
| Frontend permission bypass | Backend enforces `[PermissionRequired]` on every endpoint — frontend is UX only |
| Execution log tampering | `PluginExecutionLog` extends `Entity<Guid>` not `AuditableEntity` — no soft-delete, append-only |

---

## Module Federation Production Notes

Before deploying Tier 1 plugins to production:

1. **Install the package:**
   ```bash
   cd NEXORA-Frontend
   pnpm add @module-federation/nextjs-mf
   ```

2. **Register remotes in `next.config.ts`:**
   ```typescript
   const { NextFederationPlugin } = require("@module-federation/nextjs-mf");

   new NextFederationPlugin({
     name: "nexora_host",
     remotes: {
       my_plugin: "my_plugin@https://my-plugin.internal/remoteEntry.js",
     },
     shared: { react: { singleton: true }, "react-dom": { singleton: true } },
   })
   ```

3. **PluginSandbox** — swap the in-memory dictionary for Redis:
   ```csharp
   // Replace _callCounts with IConnectionMultiplexer + sliding window script
   // Key: "plugin:ratelimit:{tenantId}:{installationId}"
   ```

---

## What Comes in Phase 16+

| Phase | Feature |
|-------|---------|
| 16 | Plugin Marketplace billing (Stripe integration, subscription tiers) |
| 17 | Plugin version management UI + auto-upgrade notifications |
| 18 | Plugin analytics dashboard (usage metrics, error rate charts) |
| 19 | Plugin review + rating system |
| Future | Full OAuth2 scoped token flow in `PluginAuthController` (currently returns stub token) |
| Future | Redis-backed `PluginSandbox` for multi-instance deployments |
| Future | Plugin dependency graph (Tier 1 plugins declaring dependencies on other plugins) |

---

## Quick Command Reference

```bash
# Database
nexora db add-migration Initial -m Plugins
nexora db update -m Plugins
nexora db status --all

# Build
cd NEXORA-Backend && dotnet build
cd NEXORA-Frontend && pnpm build

# Type check frontend only
cd NEXORA-Frontend && npx tsc --noEmit

# Run backend
nexora dev backend

# Run frontend
nexora dev frontend

# Run both
nexora dev all
```

---

*Generated for NEXORA Phase 15 completion — branch `SaaS` — 2026-05-10*
