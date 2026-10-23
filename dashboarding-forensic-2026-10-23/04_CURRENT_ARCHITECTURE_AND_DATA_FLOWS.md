# Current Architecture and Data Flows

Diagrams reflect static source inspection, not runtime success, browser-storage availability, proxy behavior, or cross-device conflict handling.

## Tenant overview loading

```mermaid
sequenceDiagram
  actor User
  participant Route as /overview page
  participant Home as HomeView
  participant VM as useTenantOverviewViewModel
  participant Local as LocalStorage
  participant Repo as overview repositories
  participant API as Identity/tenant APIs
  participant Grid as TenantDashboardGrid
  User->>Route: open /overview
  Route->>Home: render HomeView
  Home->>VM: select tenant experience
  VM->>Local: read tenant-keyed layout
  alt missing or invalid
    VM->>Local: read global preference overviewLayout
  end
  VM->>Repo: query tenant summary/stats/details/activity
  Repo->>API: requests with authenticated context
  API-->>Repo: authorized data
  VM->>Local: re-read global layout when details resolve
  VM->>Grid: layout + widget data
  Grid-->>User: render registry-resolved widgets
```

## Layout edit and save

```mermaid
sequenceDiagram
  actor User
  participant VM as useTenantOverviewViewModel
  participant Local as LocalStorage
  participant Bridge as saveTenantDisplayPrefs
  participant Svc as CustomizationService
  participant API as PUT customization/settings
  participant Handler as UpdateMyTenantSettings handler
  participant DB as TenantSettings
  User->>VM: edit/add/remove/reorder/resize
  VM->>VM: update draft layout
  User->>VM: save
  VM->>Local: merge JSON + overviewLayout
  VM->>Bridge: saveTenantDisplayPrefs(JSON)
  Bridge->>Svc: forward JSON
  Svc->>API: PUT { dashboardThemeJson }
  API->>Handler: command after permission check
  Handler->>DB: validate and persist tenant DashboardThemeJson
  DB-->>VM: success
  VM->>Local: write global + tenant-keyed copies
  VM->>VM: invalidate tenant queries; promote draft
```

## System fallback and preset snapshot

```mermaid
flowchart LR
  Tenant[tenant DashboardThemeJson] -->|if present| Effective[effective settings]
  System[SystemSettings DashboardThemeJson] -->|fallback| Effective
  Effective --> UI[branding/theme provider and overview]
  Effective --> SavePreset[DashboardPreset saves JSON snapshot]
  SavePreset --> Presets[(DashboardPresets table)]
  Presets --> Apply[apply preset handler]
  Apply --> Tenant
  Apply --> System
```

## Widget rendering and data loading

```mermaid
flowchart LR
  Layout[layout widgetId] --> Registry[tenantWidgetRegistry metadata]
  Layout --> Switch[TenantWidgetRenderer switch]
  Switch --> Widget[widget component]
  Widget --> VM[shared home VM / module hook]
  VM --> Repo[identity, monitoring, or domain repository]
  Repo --> Service[API service]
  Service --> API[backend endpoint/handler]
```

The registry and switch are fixed frontend code. Data is not fetched by one generic central engine; the home view model and composed module hooks own query behavior.

## Authorization and cache

```mermaid
flowchart LR
  User[authenticated user and tenant context] --> FE[frontend overview VM]
  FE -->|dashboard.view endpoints| API[DashboardController]
  API --> Perm[permission policy]
  Perm --> Scope[DataScopeService accessible tenant IDs]
  Scope --> Handler[query handler]
  Handler --> Repo[dashboard repository]
  Repo --> Data[(identity data)]
  FE -. query keys include tenant context .-> Cache[TanStack Query cache]
  API -. response cache varies by auth and tenant context where configured .-> Cache2[HTTP response cache]
```

## Cross-module composition

```mermaid
flowchart TB
  Home[shared/home] --> Identity[identity repositories / tenant APIs]
  Home --> Monitoring[analytics/monitoring dashboard and platform health]
  Home --> SignalR[shared SignalR provider]
  Venue[venue/venue-overview] --> VenueAPI[venue-owned APIs]
  Billing[billing/entitlements pages] --> BillingAPI[entitlements queries]
  Compliance[admin/compliance dashboard] --> ComplianceAPI[compliance queries]
  Monitoring --> Audit[audit workspace]
  Monitoring --> Security[security workspace]
  Monitoring --> Analytics[tenant analytics]
```

## Limits

No live browser/network-failure simulation, proxy cache test or DB inspection was run. Dynamic routing beyond App Router files was not fully ruled out. Widget-to-handler paths differ by widget; diagrams show the shared path without claiming one universal backend handler.
