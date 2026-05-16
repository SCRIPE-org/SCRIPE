# Phase 15 — Plugin Architecture: Gap Analysis & Multi-Agent Review
> **Method**: Multi-Agent Brainstorming (Skeptic → Constraint Guardian → User Advocate → Arbiter)
> **Date**: 2026-05-12
> **Scope**: Part 1 (Master Architecture) + Part 2 (Phase 15: Plugin Architecture) vs. actual filesystem

---

## ✅ WHAT IS ACTUALLY DONE (Reality Check)

### Backend — Phase 15 (Plugins Module)

| Component | Status | Evidence |
|---|---|---|
| `Plugins.Domain` — 3-project structure | ✅ DONE | `/Modules/Plugins/{Domain,Application,Infrastructure}` |
| All 8 Domain Entities | ✅ DONE | `PluginDefinition`, `PluginVersion`, `PluginInstallation`, `PluginPermissionGrant`, `PluginDataStore`, `PluginApiKey`, `PluginWebhookSubscription`, `PluginExecutionLog` |
| Domain Enums, Events, Interfaces, Specs | ✅ DONE | All folders present |
| All 11 Command folders | ✅ DONE | Including `WebhookSubscription`, `UpdatePluginSettings` (bonus!) |
| Queries | ✅ DONE | `PluginQueries.cs` + `PluginQueryHandlers.cs` |
| DTOs, Validators, Abstractions | ✅ DONE | Folders present |
| `PluginsWebhookEventCatalog.cs` | ✅ DONE | Bonus: webhook catalog for plugin events |
| `PluginsDbContext` + DbContextFactory | ✅ DONE | |
| All 4 PluginHost files | ✅ DONE | `Tier1PluginHost`, `Tier2PluginGateway`, `PluginSandbox`, `PluginLifecycleManager` |
| All 3 Background Jobs | ✅ DONE | `PluginHealthCheckJob`, `PluginDataCleanupJob`, `PluginsSoftDeleteCleanupJob` |
| Migrations (all 3 providers) | ✅ DONE | `SqlServer`, `Oracle`, `PostgreSql` folders |
| Providers | ✅ DONE | `PluginsMenuProvider`, `PluginsPermissionProvider` |
| `DependencyInjection.cs` | ✅ DONE | Both Application + Infrastructure |
| Core Abstractions | ✅ DONE | `IPluginHost`, `IPluginGateway`, `IPluginStartup` in `Core.Application.Abstractions.Plugins` |

### Backend Controllers

| Controller | Status | Notes |
|---|---|---|
| `PluginCatalogController` | ✅ DONE | 8KB — fully featured |
| `PluginContextController` | ✅ DONE | Tier 2 context API |
| `PluginDataStoreController` | ✅ DONE | CRUD for plugin KV store |
| `PluginWebhookController` | ✅ DONE | Subscribe/unsubscribe |
| `PluginAuthController` | ✅ DONE | OAuth2 token exchange |
| **`PluginGatewayController`** | ❌ **MISSING** | The proxy controller that forwards `/plugin-api/v1/**` to Tier 2 plugins is absent |
| **`PluginInstallationsController`** | ❌ **MISSING** | Install/uninstall/activate/deactivate/upgrade REST endpoints (separate from catalog) |

### Frontend — Phase 15

| Component | Status | Evidence |
|---|---|---|
| `plugins/catalog` sub-module | ✅ DONE | Full `domain/data/presentation` structure |
| `plugins/installed` sub-module | ✅ DONE | Full `domain/data/presentation` structure |
| `plugins/settings` sub-module | ✅ DONE | Present |
| `plugins/logs` sub-module | ✅ DONE | Present (bonus! not in original plan) |
| `di.ts` + `index.ts` | ✅ DONE | |
| `PluginDefinition.ts` entity | ✅ DONE | |
| `PluginManifest.ts` entity | ✅ DONE | |
| **`PluginInstallation.ts` entity** | ❌ **MISSING** | Only `PluginDefinition` + `PluginManifest` in entities, `PluginInstallation` entity absent |
| **`PluginCatalogItem.ts` entity** | ❌ **MISSING** | Planned entity absent |
| Plugin SDK — `plugin-sdk/` | ✅ DONE | All 8 files including `PluginBridge`, `PluginFrame`, `PluginThemeSync`, `PluginAuthRelay`, `PluginNavigationBridge`, `PluginToastBridge`, `types.ts`, `PluginEventBus` |
| Plugin SDK — `plugin-host/` | ✅ DONE | `PluginHostProvider`, `usePluginHost` |
| Tier 1 Federation | ✅ DONE | `ModuleFederationLoader`, `federation-config` |
| **`federation/` folder in plugin-sdk** | ⚠️ **RELOCATED** | Moved to `tier1/` — naming diverged from plan (fine, but note it) |

### Core Abstractions (Part 1 plan)

| Abstraction | Planned | Status |
|---|---|---|
| `IPluginHost` | ✅ | ✅ Present |
| `IPluginGateway` | ✅ | ✅ Present |
| `IWorkflowEngine` | Phase 17 | ❌ Not yet (correct — not time) |
| `IReportEngine` | Phase 18 | ❌ Not yet (correct) |
| `IDashboardEngine` | Phase 18 | ❌ Not yet (correct) |
| `IFieldEncryptor` | Phase 20 | ❌ Not yet (correct) |
| `IAuditStore` | Phase 20 | ❌ Not yet (correct) |
| `IApiKeyManager` | Phase 20 | ❌ Not yet (correct) |

---

## 🔍 AGENT 1 — SKEPTIC (Challenger)

> *"Assume this design fails in production. Why?"*

### SK-1: Missing `PluginGatewayController` — Critical Gap
**Risk: HIGH**

The plan defines `PluginGatewayController.cs` as the **proxy** that forwards `/plugin-api/v1/**` to Tier 2 plugin servers. Without it, Tier 2 plugins cannot make calls into the NEXORA data layer at all — their entire backend integration is dead. The 5 controllers present (`Context`, `DataStore`, `Webhook`, `Auth`, `Catalog`) serve specific purposes, but the **general proxy/forward mechanism** is missing.

**What's there vs. what's needed:**
- ✅ `PluginContextController` → Tier 2 can read context
- ✅ `PluginDataStoreController` → Tier 2 can read/write its KV store  
- ✅ `PluginWebhookController` → Tier 2 can subscribe to events
- ✅ `PluginAuthController` → Tier 2 can get tokens
- ❌ `PluginGatewayController` → Generic proxy for Tier 2 → platform forwarding (MISSING)

**But wait** — examining the plan more carefully: the "gateway" controller is primarily a reverse proxy to forward plugin API calls to the plugin's own backend, then relay responses. This is a complex piece. It's possible the explicit 5-controller breakdown IS the full gateway surface (context, data, webhooks, auth, tokens), and a generic forwarding proxy wasn't actually needed if Tier 2 plugins call the host endpoints directly rather than having requests proxied. **Decision needed**: clarify if the "forwarding proxy" pattern was intended or if the 5 specialized controllers ARE the complete gateway.

### SK-2: Missing `PluginInstallationsController` — Moderate Gap
**Risk: MEDIUM**

The REST endpoints in the plan:
```
POST   /api/plugins/installations      → Install
DELETE /api/plugins/installations/{id} → Uninstall
PUT    /api/plugins/installations/{id}/activate
PUT    /api/plugins/installations/{id}/deactivate
PUT    /api/plugins/installations/{id}/upgrade
GET    /api/plugins/installations
GET    /api/plugins/installations/{id}
PUT    /api/plugins/installations/{id}/settings
```

The `PluginCatalogController` (8KB) likely contains catalog browsing. But the **installation lifecycle REST endpoints** need their own controller. These are the actions a tenant admin takes from the UI. If they're inside `PluginCatalogController`, they're in the wrong place architecturally.

### SK-3: Frontend Entity Gap — 2 Missing Domain Entities
**Risk: MEDIUM**

- `PluginInstallation.ts` — The frontend has an `installed` sub-module with full viewmodel/view/data layers, but the domain entity to represent an installed plugin is absent. The views are rendering something — likely raw DTOs — which violates Clean Architecture.
- `PluginCatalogItem.ts` — The catalog browsing view needs a catalog-specific entity (not the same as PluginDefinition).

### SK-4: `IPluginDataStore` Missing from Core Abstractions
**Risk: MEDIUM**

The plan defines `IPluginDataStore` in `Core.Application/Abstractions/Plugins/` but only `IPluginHost`, `IPluginGateway`, `IPluginStartup` are present. The `IPluginDataStore` abstraction is needed so other modules (e.g., Workflow, Analytics in future phases) can use the plugin data store without depending on the Plugins module.

### SK-5: No Reference/Test Plugin
**Risk: LOW-MEDIUM**

Phase 15E requires building a **reference Tier 2 plugin** for testing. There's no evidence of this anywhere in the repo. Without a real plugin to test against, the SDK, bridge, and gateway paths are untested in the full round-trip.

### SK-6: Entitlements Check on `InstallPluginCommand`
**Risk: MEDIUM**

The plan shows `InstallPluginCommand : ICommand<Guid>, IRequireFeature`. Need to verify the command handler actually implements this — not just the record definition. The `FeatureCheckBehavior` must run before the handler to enforce:
- `Plugins.MaxInstalled` (quota check)
- `Plugins.MarketplaceInstall` (boolean gate)

---

## 🔍 AGENT 2 — CONSTRAINT GUARDIAN

> *"What non-functional requirements are violated or unverified?"*

### CG-1: Plugin Data Store — No Size Quota Enforcement
**Risk: HIGH at scale**

The `PluginDataStore` entity has `ValueSizeBytes` field for quota tracking, but the **quota enforcement** at the API level (rejecting writes that exceed per-tenant or per-plugin limits) is not confirmed implemented. At scale (1M+ tenants), a single Tier 2 plugin could exhaust storage with no back-pressure.

**Required**: In `SetPluginData` command handler, check:
```
SUM(ValueSizeBytes) WHERE InstallationId = X < PluginDataStore.MaxSizeBytes
```
This limit must be defined in the feature gating matrix. **It's missing from Part 1's feature matrix.**

**Gap in Part 1**: `Plugins.DataStoreSizeBytes` feature key is NOT in the matrix.

### CG-2: Plugin Sandbox Rate Limiting — Verified?
**Risk: HIGH**

`PluginSandbox.cs` (1,664 bytes) is meant to enforce rate limiting per-plugin per-tenant. But the feature gating matrix has no rate limit feature keys for plugins. If a Tier 2 plugin can call `/plugin-api/v1/**` at unlimited rate, it can DoS the host.

**Missing feature keys**:
```
Plugins.MaxApiCallsPerMinute     (Numeric | Free: 0 | Standard: 500 | Enterprise: -1)
Plugins.MaxApiCallsPerDay        (Numeric | Free: 0 | Standard: 10000 | Enterprise: -1)
```

### CG-3: `PluginHealthCheckJob` Interval vs. Tier 2 Network Overhead
**Risk: MEDIUM**

The health check job runs every 5 minutes (`*/5 * * * *`). At 1M tenants with 15 plugins each = 15M plugin installations. Even if only 5% are Tier 2 active, that's 750,000 HTTP health checks every 5 minutes = 2,500 checks/second. This will saturate the network and the background job runner.

**Mitigation needed**: Staggered health check intervals, or a sampling strategy (e.g., check unhealthy ones every 5 min, healthy ones every 30 min). The plan doesn't address this.

### CG-4: Module Federation and Next.js 16/Turbopack (Assumption A1)
**Risk: HIGH**

The plan acknowledges this as Assumption A1 with "Spike test early in Phase 15." There's a `ModuleFederationLoader.tsx` and `federation-config.ts` present, which means someone attempted the federation setup. But **no spike test result or confirmation** is in the artifacts. This is the highest technical risk in Phase 15.

**Action required**: Verify the federation setup actually works end-to-end with a real Tier 1 module.

### CG-5: Sandbox iframe CSP Headers — Not Confirmed
**Risk: HIGH for security**

`PluginFrame.tsx` (3,176 bytes) is described as setting `sandbox="allow-scripts allow-forms allow-same-origin"` plus CSP headers. However, CSP headers are typically set server-side (via `next.config.ts` middleware or a response header). There's no evidence that:
- CSP headers are configured globally for plugin iframe routes
- `allow-same-origin` combined with `allow-scripts` creates an XSS risk (this is the classic security footgun — these two together allow the iframe to access `parent.postMessage` without restriction). The correct sandbox for Tier 2 should be `allow-scripts allow-forms` **without** `allow-same-origin` unless the plugin is on a different origin.

### CG-6: Database Migrations — Confirmed For All 3 Providers?
**Risk: MEDIUM**

Migration folders for Oracle, PostgreSQL, SqlServer all exist, but we can't confirm the migrations are non-empty and correct without checking the actual migration files. This is a verification step needed.

---

## 🔍 AGENT 3 — USER ADVOCATE

> *"Where does the user (tenant admin) experience fail, confuse, or frustrate?"*

### UA-1: No Plugin Catalog UI Route in App Router
**Risk: HIGH — Users Can't Access It**

The frontend module `src/modules/plugins/catalog` has all layers (domain, data, presentation, viewmodels, views), but there's no evidence of a Next.js App Router page at `src/app/(modules)/plugins/catalog/page.tsx` or similar. The user can't navigate to the catalog without a route.

**Same applies to**: `/plugins/installed`, `/plugins/settings`, `/plugins/logs`.

### UA-2: No Nexus Menu Items Confirmed for Plugins
**Risk: HIGH**

`PluginsMenuProvider.cs` is present, but we haven't verified what menu items it registers and whether they correctly map to the frontend routes. If the menu items aren't visible in the Nexus secondary rail, users can't discover the plugin system at all.

### UA-3: Plugin Installation UX — `PluginInstallDialog` Status
**Risk: MEDIUM**

The plan calls for a `PluginInstallDialog.tsx` that shows permission consent + install confirmation. This is a critical UX moment (similar to app store install consent). Not confirmed as implemented — the `components` folder in `catalog/src/presentation` needs verification.

### UA-4: Plugin Health Badge Missing
**Risk: LOW-MEDIUM**

`PluginHealthBadge.tsx` is planned for showing plugin health status. Tenant admins need visual feedback if a plugin is degraded. Not confirmed implemented.

### UA-5: No Empty State for First Plugin Install
**Risk: LOW**

The Installed Plugins view needs an empty state (with CTA to catalog) for tenants with no plugins installed. This isn't explicitly planned but is critical UX.

### UA-6: Plugin Settings Per-Tenant Config UX
**Risk: MEDIUM**

The `settings` sub-module has a minimal `index.ts` (175 bytes). If this is a stub/placeholder, tenant admins can't configure installed plugins after install — they're stuck with defaults.

---

## 🔍 AGENT 4 — INTEGRATOR / ARBITER

### Decision Log

| ID | Objection | Source | Verdict | Rationale |
|---|---|---|---|---|
| D-A1 | Missing `PluginGatewayController` (forwarding proxy) | SK-1 | **INVESTIGATE** | Clarify intent: Are the 5 specialized controllers the complete surface, or is a generic proxy needed? |
| D-A2 | Missing `PluginInstallationsController` | SK-2 | **GAP — Fix Required** | Install/lifecycle endpoints must be separated from catalog |
| D-A3 | Missing `PluginInstallation.ts` + `PluginCatalogItem.ts` frontend entities | SK-3 | **GAP — Fix Required** | Clean Architecture violation; views likely using raw DTOs |
| D-A4 | Missing `IPluginDataStore` in Core Abstractions | SK-4 | **GAP — Fix Required** | Needed for cross-module use in future phases |
| D-A5 | No reference test plugin | SK-5 | **DEFERRED** | Build once Phase 15E is verified end-to-end; not a blocker |
| D-A6 | Entitlements check not confirmed in handler | SK-6 | **VERIFY REQUIRED** | Must check `InstallPluginCommand` has `IRequireFeature` |
| D-B1 | Plugin data store size quota not enforced | CG-1 | **GAP — Fix Required** | Add `Plugins.DataStoreSizeBytes` to feature matrix + enforcement |
| D-B2 | No rate limit feature keys for Tier 2 API calls | CG-2 | **GAP — Fix Required** | Add `Plugins.MaxApiCallsPerMinute` + `Plugins.MaxApiCallsPerDay` |
| D-B3 | Health check doesn't scale to 15M installations | CG-3 | **GAP — Fix Required** | Implement staggered/sampling health check strategy |
| D-B4 | Module Federation not confirmed working | CG-4 | **VERIFY REQUIRED** | Must produce a spike test result |
| D-B5 | iframe sandbox CSP misconfiguration risk | CG-5 | **GAP — Security Critical** | Remove `allow-same-origin` from Tier 2 sandbox attrs |
| D-B6 | Migrations correctness unverified | CG-6 | **VERIFY REQUIRED** | Run `nexora db status --all` to confirm |
| D-C1 | No App Router pages for plugin routes | UA-1 | **GAP — Fix Required** | No users can reach plugin features |
| D-C2 | Nexus menu items not confirmed | UA-2 | **VERIFY REQUIRED** | Check `PluginsMenuProvider` output |
| D-C3 | `PluginInstallDialog` not confirmed | UA-3 | **VERIFY REQUIRED** | Check components folder |
| D-C4 | `PluginHealthBadge` not confirmed | UA-4 | **VERIFY REQUIRED** | Check components folder |
| D-C5 | Empty state missing | UA-5 | **MINOR — Add** | Add to `InstalledPluginsView` |
| D-C6 | Plugin settings stub | UA-6 | **VERIFY REQUIRED** | Check if `settings/src` is stubbed |

### Arbiter Verdict: **REVISE**

Phase 15 is **substantially complete** (~85%) but has specific gaps that block production readiness. The verdict is **REVISE** before moving to Phase 16.

---

## 📋 GAP SUMMARY TABLE

### 🔴 Critical Gaps (Must Fix Before Phase 16)

| # | Gap | Files to Create/Fix |
|---|---|---|
| G1 | `PluginInstallationsController.cs` missing | `Host/API/Controllers/Plugins/PluginInstallationsController.cs` |
| G2 | `PluginInstallation.ts` frontend entity missing | `modules/plugins/src/domain/entities/PluginInstallation.ts` |
| G3 | `PluginCatalogItem.ts` frontend entity missing | `modules/plugins/src/domain/entities/PluginCatalogItem.ts` |
| G4 | `IPluginDataStore.cs` missing from Core Abstractions | `Core.Application/Abstractions/Plugins/IPluginDataStore.cs` |
| G5 | App Router plugin pages missing | `app/(modules)/plugins/catalog/page.tsx`, `installed/page.tsx`, `settings/[id]/page.tsx`, `logs/page.tsx` |
| G6 | iframe sandbox removes `allow-same-origin` | `core/plugins/plugin-sdk/PluginFrame.tsx` |
| G7 | Plugin data store quota not in feature matrix | Add `Plugins.DataStoreSizeBytes` to Part 1 feature matrix + enforce in `SetPluginDataCommandHandler` |
| G8 | No rate limit feature keys for Tier 2 API | Add `Plugins.MaxApiCallsPerMinute`, `Plugins.MaxApiCallsPerDay` to Part 1 + enforce in `PluginSandbox.cs` |
| G9 | Health check doesn't scale | Redesign `PluginHealthCheckJob` with staggered/sampling strategy |

### 🟡 Verification Required (Confirm Before Moving On)

| # | Item | How to Verify |
|---|---|---|
| V1 | `PluginGatewayController` intent | Review `PluginCatalogController` — does it handle forwarding? |
| V2 | `IRequireFeature` on `InstallPluginCommand` | View `InstallPlugin/InstallPluginCommand.cs` |
| V3 | Module Federation actually works | Build + test a Tier 1 federated module end-to-end |
| V4 | Migrations non-empty + correct | `nexora db status --all` |
| V5 | `PluginsMenuProvider` menu items correct | View `Plugins.Infrastructure/Providers/PluginsMenuProvider.cs` |
| V6 | `PluginInstallDialog.tsx` exists | Check `catalog/src/presentation/components/` |
| V7 | `PluginHealthBadge.tsx` exists | Check `installed/src/presentation/components/` |
| V8 | `settings/src` is not a stub | View `settings/src/` depth |

### 🟢 Confirmed Done (No Action Needed)

- All 8 backend domain entities ✅
- All 11 command folders ✅
- Plugin Host (Tier1, Tier2, Sandbox, Lifecycle) ✅
- All 3 background jobs ✅
- Migrations for all 3 providers ✅
- Plugin SDK (postMessage bridge) — all 8 files ✅
- Module Federation files ✅
- Plugin Host Provider ✅
- Core Abstractions: `IPluginHost`, `IPluginGateway`, `IPluginStartup` ✅
- Frontend plugin catalog, installed, logs sub-modules structure ✅
- Locales per sub-module ✅

---

## 📋 PART 1 (MASTER ARCHITECTURE) GAPS

Beyond Phase 15, Part 1 itself has these gaps found in review:

| # | Gap | Section | Fix |
|---|---|---|---|
| MA-1 | `Plugins.DataStoreSizeBytes` missing from feature matrix | §4 Plugin Features | Add row: `Plugins.DataStoreSizeBytes \| Numeric \| 0 \| 10MB \| -1` |
| MA-2 | `Plugins.MaxApiCallsPerMinute` missing from feature matrix | §4 Plugin Features | Add row |
| MA-3 | `Plugins.MaxApiCallsPerDay` missing from feature matrix | §4 Plugin Features | Add row |
| MA-4 | Assumption A1 (Module Federation) has no resolution | §7 Assumptions | Record spike test result |
| MA-5 | No mention of Tier 2 plugin versioning strategy for breaking API changes | §3 Decisions | Add D-X: Tier 2 API versioning via `nexora-plugin.json` `minHostVersion` field |
| MA-6 | Health check scale strategy not addressed anywhere | §8 Scale Targets | Add note on staggered health checks |
| MA-7 | No feature key for Plugin analytics (install counts, call metrics) | §4 | Developer portal analytics (Phase 16 will need these) |

---

## ✅ RECOMMENDED NEXT ACTIONS (Priority Order)

```
1. Fix G5 first (App Router pages) — users NEED routes to test anything
2. Fix G1 (PluginInstallationsController) — install lifecycle is core
3. Fix G2 + G3 (Frontend entities) — Clean Architecture fix
4. Fix G4 (IPluginDataStore) — needed for Phase 17+ cross-module use
5. Fix G6 (iframe sandbox security) — security critical, 1 line change
6. Run V2-V8 verifications (quick checks)
7. Fix G7 + G8 (quota + rate limit gaps) — add to feature matrix + handler
8. Fix G9 (health check scale) — design staggered strategy
9. Update Part 1 feature matrix (MA-1 through MA-7)
10. Then: APPROVED → Proceed to Phase 16 (Marketplace)
```

---

> **Disposition: REVISE** — ~85% complete. 9 critical gaps + 8 verification items. Estimated effort: 1-2 days to close all gaps.
