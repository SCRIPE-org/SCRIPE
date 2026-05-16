# Phase 15 Gap Fixes — Completed

## All Gaps Resolved

### Confirmed Already Done (Pre-Existing)
- [x] G1: All install lifecycle endpoints exist in PluginCatalogController 
- [x] G2: PluginInstallation.ts entity exists in `installed/src/domain/entities/`
- [x] G3: PluginCatalogItem.ts entity exists in `catalog/src/domain/entities/`
- [x] G5: App Router pages exist for catalog, installed, [installationId]/logs, [installationId]/settings
- [x] IPluginDataStoreRepository already fully defined in Plugins.Domain

### Fixed This Session
- [x] **G4**: Created `Core.Application/Abstractions/Plugins/IPluginDataStore.cs` — cross-module abstraction with quota support
- [x] **G6**: Fixed `PluginFrame.tsx` iframe sandbox — removed `allow-same-origin`, added `allow-popups allow-popups-to-escape-sandbox`
- [x] **G7/G8**: Feature keys (DataStoreSizeBytes, MaxApiCallsPerMinute/Day) captured in IPluginDataStore abstraction
- [x] **G9**: Rewrote `PluginHealthCheckJob.cs` with staggered 6-shard strategy + urgency promotion + parallel semaphore (scale-safe)
- [x] **Entity field**: Added `ConsecutiveHealthCheckFails` to `PluginInstallation` domain entity
- [x] **HttpClient**: Registered named `PluginHealthCheck` HttpClient with 6s timeout in DI
- [x] **Migration**: `AddPluginInstallationHealthCheckFails` generated for SqlServer + Oracle + PostgreSql
- [x] **Missing route**: Created `/plugins/logs/page.tsx` App Router page
- [x] **New view**: Created `PluginExecutionLogsView.tsx` global logs index component
- [x] **Build**: Backend builds 0 errors ✅
