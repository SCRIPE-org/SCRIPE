# Phase 15: Plugin Architecture — Detailed Design

> **Goal**: Build the foundational plugin system that enables Tier 1 (certified/internal) and Tier 2 (marketplace/third-party) plugins to be loaded, rendered, and managed within SCRIPE.
> **Dependency**: Foundation for ALL subsequent phases (16-22)
> **Size**: XL — Critical Path

---

## 1. Overview

The Plugin Architecture is the **single most important phase** because Phases 16-22 all build on it. A plugin is any extension that adds functionality to SCRIPE — from a simple widget to a full enterprise module.

### Plugin Tiers

| Aspect | Tier 1 (Certified/Internal) | Tier 2 (Marketplace/Third-Party) |
|---|---|---|
| **Trust Level** | High — reviewed, signed, deployed by platform team | Medium — reviewed, sandboxed, isolated |
| **Backend Loading** | NuGet package → DI registration → ScripeMediator pipeline | REST Plugin Gateway → OAuth2 scoped tokens |
| **Frontend Loading** | Module Federation → native React component | Sandboxed iframe → Plugin SDK (postMessage) |
| **Data Access** | Own DbContext, own migrations, full repository pattern | Isolated key-value/document store via Plugin Data API |
| **Event Access** | `INotificationHandler<T>` — subscribe to domain events | Webhook subscriptions (HTTP callbacks) |
| **Background Jobs** | `IAutoRegisteredJob` — full job scheduler access | Scheduled webhook triggers (cron-based HTTP calls) |
| **Performance** | In-process, zero IPC overhead | Cross-process/iframe, ~5-20ms latency per call |
| **Crash Impact** | Can affect host (mitigated by try/catch in pipeline) | Zero impact — sandboxed |
| **Promotion** | N/A — already Tier 1 | Can be promoted to Tier 1 after security audit |

---

## 2. Backend Architecture

### 2.1 New Module: Plugins

```
src/Modules/Plugins/
├── Plugins.Domain/
│   ├── Entities/
│   │   ├── PluginDefinition.cs        # Plugin metadata (name, version, tier, manifest)
│   │   ├── PluginVersion.cs           # Versioned releases (semver)
│   │   ├── PluginInstallation.cs      # Per-tenant installation record
│   │   ├── PluginPermissionGrant.cs   # Scoped permissions granted to plugin
│   │   ├── PluginDataStore.cs         # Key-value data owned by Tier 2 plugins
│   │   ├── PluginApiKey.cs            # OAuth2 credentials for Tier 2 plugins
│   │   ├── PluginWebhookSubscription.cs # Tier 2 event subscriptions
│   │   └── PluginExecutionLog.cs      # Audit log of plugin API calls
│   ├── Enums/
│   │   ├── PluginTier.cs              # Tier1, Tier2
│   │   ├── PluginStatus.cs            # Draft, InReview, Approved, Published, Suspended, Deprecated
│   │   ├── InstallationStatus.cs      # Installing, Active, Disabled, Uninstalling, Failed
│   │   └── PluginScope.cs             # Tenant, Global
│   ├── Events/
│   │   ├── PluginInstalledEvent.cs
│   │   ├── PluginUninstalledEvent.cs
│   │   ├── PluginActivatedEvent.cs
│   │   ├── PluginDeactivatedEvent.cs
│   │   └── PluginVersionUpgradedEvent.cs
│   ├── Interfaces/
│   │   ├── IPluginDefinitionRepository.cs
│   │   ├── IPluginInstallationRepository.cs
│   │   ├── IPluginDataStoreRepository.cs
│   │   └── IPluginExecutionLogRepository.cs
│   └── Specifications/
│       ├── PluginByTenantSpec.cs
│       ├── PluginByTierSpec.cs
│       └── ActivePluginsSpec.cs
│
├── Plugins.Application/
│   ├── Commands/
│   │   ├── InstallPlugin/
│   │   │   ├── InstallPluginCommand.cs
│   │   │   ├── InstallPluginCommandHandler.cs
│   │   │   └── InstallPluginCommandValidator.cs
│   │   ├── UninstallPlugin/
│   │   │   ├── UninstallPluginCommand.cs
│   │   │   ├── UninstallPluginCommandHandler.cs
│   │   │   └── UninstallPluginCommandValidator.cs
│   │   ├── ActivatePlugin/
│   │   ├── DeactivatePlugin/
│   │   ├── UpgradePlugin/
│   │   ├── GrantPluginPermission/
│   │   ├── RevokePluginPermission/
│   │   ├── RegisterPluginDefinition/    # Admin registers a new plugin
│   │   └── PluginDataStore/
│   │       ├── SetPluginData/           # Tier 2: store key-value data
│   │       ├── GetPluginData/
│   │       └── DeletePluginData/
│   ├── Queries/
│   │   ├── GetInstalledPlugins/
│   │   ├── GetPluginDetails/
│   │   ├── GetPluginCatalog/            # Available plugins for a tenant
│   │   ├── GetPluginExecutionLogs/
│   │   └── GetPluginDataStore/
│   ├── DTOs/
│   │   ├── PluginDefinitionResponse.cs
│   │   ├── PluginInstallationResponse.cs
│   │   ├── PluginCatalogItemResponse.cs
│   │   ├── InstallPluginRequest.cs
│   │   └── PluginDataEntryResponse.cs
│   ├── Mapping/
│   │   └── PluginMappingProfile.cs
│   └── DependencyInjection.cs
│
└── Plugins.Infrastructure/
    ├── Persistence/
    │   ├── PluginsDbContext.cs
    │   ├── EntityConfigurations/
    │   │   ├── PluginDefinitionConfiguration.cs
    │   │   ├── PluginInstallationConfiguration.cs
    │   │   ├── PluginDataStoreConfiguration.cs
    │   │   └── PluginExecutionLogConfiguration.cs
    │   └── Repositories/
    │       ├── PluginDefinitionRepository.cs
    │       ├── PluginInstallationRepository.cs
    │       ├── PluginDataStoreRepository.cs
    │       └── PluginExecutionLogRepository.cs
    ├── PluginHost/
    │   ├── Tier1PluginHost.cs           # Loads Tier 1 NuGet assemblies, registers DI
    │   ├── Tier2PluginGateway.cs        # REST gateway for Tier 2 plugins
    │   ├── PluginSandbox.cs             # Rate limiter + metering for Tier 2
    │   └── PluginLifecycleManager.cs    # Install/uninstall/upgrade orchestration
    ├── BackgroundJobs/
    │   ├── PluginHealthCheckJob.cs      # Periodic health check on active plugins
    │   ├── PluginDataCleanupJob.cs      # Clean orphaned data after uninstall
    │   └── PluginsSoftDeleteCleanupJob.cs
    ├── Providers/
    │   ├── PluginsMenuProvider.cs       # IModuleMenuProvider
    │   └── PluginsPermissionProvider.cs # IModulePermissionProvider
    └── DependencyInjection.cs
```

### 2.2 Domain Entities (Key Details)

#### PluginDefinition
```csharp
public class PluginDefinition : AuditableEntity
{
    public string Key { get; set; }              // Unique identifier: "com.scripe.crm-dialer"
    public string Name { get; set; }             // Display name
    public string NameAr { get; set; }           // Arabic display name
    public string Description { get; set; }      // Markdown description
    public string DescriptionAr { get; set; }
    public PluginTier Tier { get; set; }          // Tier1 or Tier2
    public PluginStatus Status { get; set; }      // Draft → InReview → Approved → Published
    public PluginScope Scope { get; set; }        // Tenant or Global
    public string? DeveloperTenantId { get; set; } // Who developed this (for marketplace)
    public string ManifestJson { get; set; }      // Plugin manifest (entry points, permissions, etc.)
    public string? IconUrl { get; set; }
    public string? ScreenshotsJson { get; set; }  // JSON array of screenshot URLs
    public int? ColorHue { get; set; }            // OKLCH hue for workspace accent
    public double? ColorChroma { get; set; }      // OKLCH chroma
    public string? WorkspaceKey { get; set; }     // If this plugin creates its own workspace

    // Tier 1 specific
    public string? AssemblyName { get; set; }     // NuGet assembly for Tier 1
    public string? EntryPointType { get; set; }   // IPluginStartup implementation type

    // Tier 2 specific
    public string? BaseUrl { get; set; }          // Remote plugin server URL
    public string? FrontendUrl { get; set; }      // iframe URL for Tier 2 UI
    public string? WebhookUrl { get; set; }       // Plugin's webhook receiver

    // Navigation
    public virtual ICollection<PluginVersion> Versions { get; set; } = [];
    public virtual ICollection<PluginInstallation> Installations { get; set; } = [];
}
```

#### PluginInstallation
```csharp
public class PluginInstallation : AuditableEntity
{
    public Guid PluginDefinitionId { get; set; }
    public Guid TenantId { get; set; }
    public Guid PluginVersionId { get; set; }       // Which version is installed
    public InstallationStatus Status { get; set; }   // Active, Disabled, etc.
    public string? SettingsJson { get; set; }        // Tenant-specific plugin config
    public DateTime InstalledAt { get; set; }
    public string InstalledByUserId { get; set; }
    public DateTime? LastHealthCheckAt { get; set; }
    public bool HealthCheckPassing { get; set; } = true;

    // Navigation
    public virtual PluginDefinition PluginDefinition { get; set; }
    public virtual PluginVersion PluginVersion { get; set; }
    public virtual ICollection<PluginPermissionGrant> PermissionGrants { get; set; } = [];
}
```

#### PluginDataStore (Tier 2 isolated storage)
```csharp
public class PluginDataStore : AuditableEntity
{
    public Guid PluginInstallationId { get; set; }
    public Guid TenantId { get; set; }
    public string Namespace { get; set; }   // Logical grouping: "contacts", "settings"
    public string Key { get; set; }         // Data key within namespace
    public string ValueJson { get; set; }   // JSON value (document store pattern)
    public long ValueSizeBytes { get; set; } // For quota enforcement

    public virtual PluginInstallation PluginInstallation { get; set; }
}
```

### 2.3 Core Abstractions (in Core.Application)

```csharp
// Core.Application/Abstractions/Plugins/IPluginHost.cs
public interface IPluginHost
{
    Task<Result<Guid>> InstallAsync(Guid pluginDefId, Guid tenantId, CancellationToken ct);
    Task<Result> UninstallAsync(Guid installationId, CancellationToken ct);
    Task<Result> ActivateAsync(Guid installationId, CancellationToken ct);
    Task<Result> DeactivateAsync(Guid installationId, CancellationToken ct);
    Task<Result> UpgradeAsync(Guid installationId, Guid newVersionId, CancellationToken ct);
    Task<IReadOnlyList<PluginHealthStatus>> HealthCheckAsync(CancellationToken ct);
}

// Core.Application/Abstractions/Plugins/IPluginGateway.cs
public interface IPluginGateway
{
    /// Dispatch a REST request to a Tier 2 plugin and return the response
    Task<PluginApiResponse> ForwardAsync(PluginApiRequest request, CancellationToken ct);
}

// Core.Application/Abstractions/Plugins/IPluginDataStore.cs
public interface IPluginDataStore
{
    Task<Result<string?>> GetAsync(Guid installationId, string ns, string key, CancellationToken ct);
    Task<Result> SetAsync(Guid installationId, string ns, string key, string valueJson, CancellationToken ct);
    Task<Result> DeleteAsync(Guid installationId, string ns, string key, CancellationToken ct);
    Task<Result<IReadOnlyList<PluginDataEntry>>> ListAsync(Guid installationId, string ns, CancellationToken ct);
}

// Core.Application/Abstractions/Plugins/IPluginStartup.cs  (Tier 1 contract)
public interface IPluginStartup
{
    string PluginKey { get; }
    void ConfigureServices(IServiceCollection services, IConfiguration config);
    IModuleMenuProvider? GetMenuProvider();
    IModulePermissionProvider? GetPermissionProvider();
}
```

### 2.4 Plugin Gateway Controller (Tier 2 REST API)

```
Host/API/Controllers/PluginGateway/
├── PluginGatewayController.cs        # Proxy: forwards /plugin-api/v1/** to Tier 2 plugins
├── PluginContextController.cs        # Provides: tenant info, user info, feature flags
├── PluginDataStoreController.cs      # CRUD for plugin key-value data
├── PluginWebhookController.cs        # Plugin subscribes/unsubscribes to events
└── PluginAuthController.cs           # OAuth2 token exchange for plugins
```

#### Plugin Gateway API Surface (for Tier 2 plugins)

```
GET    /plugin-api/v1/context/tenant       → Current tenant info
GET    /plugin-api/v1/context/user          → Current user info
GET    /plugin-api/v1/context/features      → Tenant's enabled features
POST   /plugin-api/v1/data/{namespace}      → Create/update data entry
GET    /plugin-api/v1/data/{namespace}      → List data entries
GET    /plugin-api/v1/data/{namespace}/{key} → Get specific entry
DELETE /plugin-api/v1/data/{namespace}/{key} → Delete entry
POST   /plugin-api/v1/events/subscribe      → Subscribe to platform events
DELETE /plugin-api/v1/events/{subscriptionId} → Unsubscribe
POST   /plugin-api/v1/notifications/toast   → Show a toast in the host UI
POST   /plugin-api/v1/navigation/navigate   → Request host navigation
POST   /plugin-api/v1/tokens/exchange       → Exchange plugin API key for short-lived JWT
```

### 2.5 Plugin Manifest Schema

Every plugin (Tier 1 and Tier 2) has a `scripe-plugin.json` manifest:

```json
{
  "key": "com.acme.crm-dialer",
  "name": "CRM Auto-Dialer",
  "nameAr": "اتصال تلقائي CRM",
  "version": "1.2.0",
  "tier": "tier2",
  "description": "Automated phone dialer integrated with CRM contacts",
  "descriptionAr": "اتصال هاتفي تلقائي متكامل مع جهات اتصال CRM",
  "icon": "Phone",
  "colorHue": 200,
  "author": {
    "name": "Acme Corp",
    "email": "dev@acme.com",
    "website": "https://acme.com"
  },
  "permissions": [
    "read:contacts",
    "write:call-logs",
    "read:tenant-info"
  ],
  "requiredFeatures": ["Plugins.MarketplaceInstall"],
  "workspace": {
    "key": null,
    "menuItems": [
      {
        "slug": "acme-dialer",
        "nameEn": "Auto Dialer",
        "nameAr": "الاتصال التلقائي",
        "icon": "Phone",
        "parentSlug": "crm-root",
        "sortOrder": 50
      }
    ]
  },
  "entryPoints": {
    "settings": "/settings",
    "main": "/",
    "admin": "/admin"
  },
  "webhooks": {
    "install": "https://acme.com/scripe/hooks/install",
    "uninstall": "https://acme.com/scripe/hooks/uninstall",
    "events": ["contact.created", "contact.updated"]
  },
  "pricing": {
    "model": "free",
    "monthlyPrice": null,
    "yearlyPrice": null,
    "trialDays": 0
  }
}
```

---

## 3. Frontend Architecture

### 3.1 New Frontend Module: Plugins Management

```
src/modules/plugins/
├── index.ts
├── di.ts
└── src/
    ├── domain/
    │   ├── entities/
    │   │   ├── PluginDefinition.ts
    │   │   ├── PluginInstallation.ts
    │   │   ├── PluginCatalogItem.ts
    │   │   └── PluginManifest.ts
    │   └── interfaces/
    │       ├── IPluginService.ts
    │       └── IPluginRepository.ts
    ├── data/
    │   ├── models/
    │   │   ├── PluginDefinitionDto.ts
    │   │   └── PluginInstallationDto.ts
    │   ├── services/
    │   │   └── PluginService.ts
    │   ├── repositories/
    │   │   └── PluginRepository.ts
    │   └── mappers/
    │       └── PluginMapper.ts
    └── presentation/
        ├── viewmodels/
        │   ├── usePluginCatalogViewModel.ts    # Browse available plugins
        │   ├── useInstalledPluginsViewModel.ts  # Manage installed plugins
        │   └── usePluginSettingsViewModel.ts    # Configure a specific plugin
        ├── views/
        │   ├── PluginCatalogView.tsx            # App store browsing UI
        │   ├── InstalledPluginsView.tsx          # Installed plugins management
        │   └── PluginSettingsView.tsx            # Plugin configuration
        └── components/
            ├── PluginCard.tsx                    # Catalog card with icon, name, rating
            ├── PluginFrame.tsx                   # Sandboxed iframe wrapper for Tier 2
            ├── PluginInstallDialog.tsx           # Permission consent + install
            └── PluginHealthBadge.tsx             # Health status indicator
```

### 3.2 Plugin SDK (for Tier 2 iframe communication)

```
src/core/plugins/
├── plugin-sdk/
│   ├── PluginBridge.ts          # Host-side postMessage handler
│   ├── PluginFrame.tsx          # <iframe> wrapper with sandbox attrs
│   ├── PluginThemeSync.ts       # Pushes theme (dark/light/accent/rtl) to iframe
│   ├── PluginAuthRelay.ts       # Provides scoped auth tokens to iframe
│   ├── PluginNavigationBridge.ts # Iframe requests route changes in host
│   ├── PluginToastBridge.ts     # Iframe triggers host toast notifications
│   └── types.ts                 # Shared message types (PluginMessage, PluginEvent)
├── plugin-host/
│   ├── usePluginHost.ts         # Hook that manages active plugin frames
│   ├── PluginHostProvider.tsx   # Context provider for plugin communication
│   └── PluginEventBus.ts       # Event dispatcher for plugin-to-host events
└── federation/
    ├── ModuleFederationLoader.tsx  # Dynamic import for Tier 1 federated modules
    └── federation-config.ts        # Module Federation shared dependency config
```

### 3.3 Plugin SDK Protocol (postMessage)

```typescript
// Messages from HOST → PLUGIN
type HostToPluginMessage =
  | { type: "THEME_UPDATE"; payload: { mode: "dark" | "light"; accent: string; direction: "ltr" | "rtl" } }
  | { type: "AUTH_TOKEN"; payload: { accessToken: string; expiresAt: number } }
  | { type: "LANGUAGE_CHANGE"; payload: { language: "en" | "ar"; direction: "ltr" | "rtl" } }
  | { type: "TENANT_CONTEXT"; payload: { tenantId: string; tenantName: string; features: string[] } }
  | { type: "NAVIGATE_CONFIRMED"; payload: { path: string } }
  | { type: "PLUGIN_EVENT"; payload: { eventType: string; data: unknown } };

// Messages from PLUGIN → HOST
type PluginToHostMessage =
  | { type: "READY" }
  | { type: "NAVIGATE_REQUEST"; payload: { path: string } }
  | { type: "TOAST"; payload: { variant: "success" | "error" | "warning" | "info"; title: string; message?: string } }
  | { type: "RESIZE"; payload: { height: number } }
  | { type: "AUTH_TOKEN_REQUEST" }
  | { type: "OPEN_DIALOG"; payload: { title: string; content: string } }
  | { type: "CLOSE"; payload: { reason?: string } };
```

### 3.4 PluginFrame Component

```typescript
// Sandboxed iframe wrapper for Tier 2 plugins
export function PluginFrame({ plugin, installation }: PluginFrameProps) {
  // Renders an iframe with:
  // - sandbox="allow-scripts allow-forms allow-same-origin"
  // - CSP headers restricting network access
  // - postMessage bridge for theme/auth/navigation
  // - Auto-resize based on plugin content height
  // - Loading skeleton while plugin initializes
  // - Error boundary for plugin crashes
  // - Health check monitoring
}
```

### 3.5 Nexus Layout Integration

#### Where Plugins Appear
1. **Installed plugins as menu items**: Plugin manifest defines menu items → seeded via `IModuleMenuProvider` → appear in Nexus secondary rail under their parent workspace
2. **Plugin workspace**: Plugins that create their own workspace → appear as colored pills in primary rail (Module type)
3. **Plugin settings**: Accessible from the admin "Plugins" page
4. **Embedded plugins**: Render inside a `PluginFrame` when the user navigates to the plugin's route

#### Workspace Registration Flow
```
1. Tenant admin installs plugin from catalog
2. Backend creates PluginInstallation record
3. If plugin has menu items → MenuItemSeeder sync adds them
4. Frontend refetches workspace data (JIT fetch)
5. New menu items appear in Nexus secondary rail
6. Clicking menu item → renders PluginFrame (Tier 2) or federated module (Tier 1)
```

---

## 4. Entitlements Integration

All plugin operations are feature-gated:

```csharp
// InstallPluginCommand
public record InstallPluginCommand(Guid PluginId) : ICommand<Guid>, IRequireFeature
{
    public string FeatureName => "Plugins.MaxInstalled";
    public FeatureCheckType CheckType => FeatureCheckType.QuotaCheck;
}
```

The `FeatureCheckBehavior` in the ScripeMediator pipeline automatically:
1. Resolves the tenant from JWT claims
2. Checks the feature value for the tenant's edition
3. For quota checks: counts current installations vs. limit
4. Returns `Result.Fail("Quota exceeded")` if the limit is reached

---

## 5. Sub-Phases

### Phase 15A: Core Plugin Domain & Infrastructure
- Domain entities, enums, events, interfaces
- PluginsDbContext, configurations, repositories
- Migrations (SqlServer, Oracle, PostgreSQL)
- **Verify**: `scripe build backend` — 0 errors

### Phase 15B: Plugin Lifecycle Commands & Queries
- Install/Uninstall/Activate/Deactivate/Upgrade commands
- Catalog/Details/InstalledList queries
- Validators, DTOs, mapping profiles
- Feature gating with `IRequireFeature`
- **Verify**: `scripe build backend` — 0 errors

### Phase 15C: Plugin Gateway (Tier 2 API)
- Plugin Gateway controllers (context, data store, webhooks, auth)
- OAuth2 token exchange for plugin API keys
- Rate limiting per plugin per tenant
- Execution logging
- **Verify**: `scripe build backend` — 0 errors, Swagger shows plugin-api endpoints

### Phase 15D: Frontend Plugin Module
- Domain entities, services, repositories, mappers (clean arch)
- Plugin Catalog view (browse, search, filter)
- Installed Plugins view (manage, enable/disable)
- Plugin Settings view (configure per plugin)
- DI container registration
- Nexus menu integration
- **Verify**: `scripe build frontend` — 0 errors

### Phase 15E: Plugin SDK & Rendering
- Plugin SDK (postMessage bridge, theme sync, auth relay, navigation, toast)
- PluginFrame component (sandboxed iframe)
- Module Federation setup for Tier 1
- Plugin Host Provider (manages active plugin frames)
- Reference Tier 2 plugin for testing
- **Verify**: End-to-end plugin install → render → interact test

---

## 6. Permissions

```
Plugins.Catalog.View
Plugins.Catalog.Install
Plugins.Catalog.Uninstall
Plugins.Installed.View
Plugins.Installed.Manage
Plugins.Installed.Configure
Plugins.Definition.Create        # Admin: register new plugin
Plugins.Definition.Update
Plugins.Definition.Delete
Plugins.DataStore.View           # Admin: view plugin data
Plugins.DataStore.Manage
Plugins.ExecutionLogs.View
```

---

## 7. API Endpoints

```
GET    /api/plugins/catalog                  # Browse available plugins
GET    /api/plugins/catalog/{id}             # Plugin details
POST   /api/plugins/installations            # Install a plugin
DELETE /api/plugins/installations/{id}        # Uninstall
PUT    /api/plugins/installations/{id}/activate
PUT    /api/plugins/installations/{id}/deactivate
PUT    /api/plugins/installations/{id}/upgrade
GET    /api/plugins/installations             # List installed plugins
GET    /api/plugins/installations/{id}        # Installation details
PUT    /api/plugins/installations/{id}/settings # Update plugin settings
GET    /api/plugins/execution-logs            # Plugin API call audit log

# Plugin Gateway (Tier 2 plugins call these)
GET    /plugin-api/v1/context/tenant
GET    /plugin-api/v1/context/user
POST   /plugin-api/v1/data/{namespace}
GET    /plugin-api/v1/data/{namespace}
GET    /plugin-api/v1/data/{namespace}/{key}
DELETE /plugin-api/v1/data/{namespace}/{key}
POST   /plugin-api/v1/events/subscribe
DELETE /plugin-api/v1/events/{subscriptionId}
POST   /plugin-api/v1/tokens/exchange
```

---

## 8. Background Jobs

| Job | Cron | Purpose |
|---|---|---|
| `PluginHealthCheckJob` | `*/5 * * * *` (every 5 min) | Ping Tier 2 plugin health endpoints |
| `PluginDataCleanupJob` | `0 4 * * *` (daily 4 AM) | Remove orphaned data from uninstalled plugins |
| `PluginsSoftDeleteCleanupJob` | `0 3 * * *` (daily 3 AM) | Standard soft-delete cleanup |

---

> **This is Part 2 of 8. Proceed to Part 3 (Phase 16: Marketplace) next.**
