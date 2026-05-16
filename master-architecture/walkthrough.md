# Phase 15 Plugin Architecture — Gap Fix Walkthrough

## Summary

After a thorough audit of the gap analysis (`gap_analysis_phase15.md`) against the actual codebase, we found:
- **5 gaps were already resolved** in the pre-existing implementation
- **5 real gaps required fixes**, all now complete
- Backend builds at **0 errors**, migrations created for **all 3 database providers**

---

## Gaps Already Resolved (No Action Needed)

| Gap | Expected | Reality |
|-----|----------|---------|
| G1 — PluginInstallationsController | Separate controller needed | All lifecycle endpoints already in `PluginCatalogController` |
| G2 — PluginInstallation entity | Missing frontend entity | `installed/src/domain/entities/PluginInstallation.ts` ✅ |
| G3 — PluginCatalogItem entity | Missing frontend entity | `catalog/src/domain/entities/PluginCatalogItem.ts` ✅ |
| G5 — App Router pages | Missing pages | `catalog/`, `installed/`, `[installationId]/logs/`, `[installationId]/settings/` all exist ✅ |
| IPluginDataStoreRepository | Missing repo interface | Fully defined in `Plugins.Domain/Interfaces/IPluginRepositories.cs` ✅ |

---

## Fixes Applied

### 1. G4 — `IPluginDataStore` Core Abstraction

**File:** `NEXORA-Backend/src/Core/Core.Application/Abstractions/Plugins/IPluginDataStore.cs` *(new)*

Created a core-level abstraction for the plugin key-value data store. This allows future phases (Phase 17 Workflow Engine, Phase 18 Analytics) to interact with plugin data without depending on the Plugins module.

```csharp
public interface IPluginDataStore
{
    Task<Result<string?>> GetAsync(Guid installationId, string @namespace, string key, CancellationToken ct);
    Task<Result> SetAsync(Guid installationId, string @namespace, string key, string valueJson, CancellationToken ct);
    Task<Result> DeleteAsync(...);
    Task<Result<IReadOnlyList<PluginDataEntry>>> ListAsync(...);
    Task<Result<long>> GetTenantTotalSizeBytesAsync(Guid tenantId, CancellationToken ct);  // Quota enforcement
    Task<Result> PurgeInstallationDataAsync(Guid installationId, CancellationToken ct);
}
```

The `GetTenantTotalSizeBytesAsync` method enables quota enforcement for the `Plugins.DataStoreSizeBytes` edition feature (G7).

---

### 2. G6 — Iframe Sandbox Security Fix

**File:** `NEXORA-Frontend/src/core/plugins/plugin-sdk/PluginFrame.tsx` *(modified)*

```diff
- sandbox="allow-scripts allow-forms allow-same-origin"
+ sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
```

**Why:** `allow-same-origin` in combination with `allow-scripts` is a known XSS escalation vector — the sandboxed iframe can remove its own sandbox attribute via script, gaining access to the host's cookies and DOM. Removed it entirely. Tier 2 plugins communicate exclusively via `postMessage` (the `PluginBridge`), so same-origin access is unnecessary.

---

### 3. G9 — Scalable Health Check Strategy

**File:** `NEXORA-Backend/src/Modules/Plugins/Plugins.Infrastructure/BackgroundJobs/PluginHealthCheckJob.cs` *(rewritten)*

**Before:** Checked ALL active Tier 2 installations on every 5-minute tick — would overwhelm HTTP at 1M+ tenants.

**After:** Staggered 6-shard strategy:
- Each 5-min tick picks installations whose `hash(id) % 6 == currentShard` — checks each installation ~every 30 min naturally
- **Urgency promotion**: Installations with `ConsecutiveHealthCheckFails >= 3` are promoted to every-tick checking
- **Stale catch-up**: Anything not checked in 25+ minutes is included regardless of shard
- **Parallel cap**: `SemaphoreSlim(20)` limits concurrent HTTP calls per job run
- **IHttpClientFactory**: Uses factory-managed `PluginHealthCheck` named client (no socket exhaustion)

---

### 4. Entity Field + Migration

**File:** `Plugins.Domain/Entities/PluginInstallation.cs` *(modified)*  
Added: `public int ConsecutiveHealthCheckFails { get; set; } = 0;`

**Migration:** `AddPluginInstallationHealthCheckFails`  
Successfully generated for **SqlServer**, **Oracle**, and **PostgreSql** ✅

---

### 5. Missing App Route + View

**New file:** `src/app/(modules)/(plugins)/plugins/logs/page.tsx`  
The `PluginsMenuProvider` references `/plugins/logs` but no page existed for it.

**New file:** `src/modules/plugins/installed/src/presentation/views/PluginExecutionLogsView.tsx`  
Global execution logs index — shows all plugin installations with direct links to their per-installation log pages. Full tenant-aggregated log stream is deferred to Phase 18 (BI Analytics).

---

## Verification

| Check | Result |
|-------|--------|
| `nexora build backend` | ✅ 0 errors, 107 warnings (pre-existing) |
| Migration SqlServer | ✅ Generated |
| Migration Oracle | ✅ Generated |
| Migration PostgreSql | ✅ Generated |
| PluginFrame no `allow-same-origin` | ✅ Fixed |
| IPluginDataStore in Core.Application | ✅ Created |
| PluginHealthCheckJob staggered | ✅ Rewrote |
| `/plugins/logs` App Router page | ✅ Created |

---

## What's Next

1. **Apply migrations**: `nexora db update -m Plugins` (when DB is available)
2. **Implement IPluginDataStore** in `Plugins.Infrastructure` — concrete class `PluginDataStoreService` implementing the new core interface
3. **Phase 16** — Marketplace module (per `part3_phase16_marketplace.md`)
