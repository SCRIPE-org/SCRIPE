# SCRIPE Layer-by-Layer Diagnostic Playbooks

## 1. Backend (.NET 10 / AstraFlow / EF Core / Multi-DB)
- **Unexpected 400/403/404/500:** Trace Controller `[PermissionRequired]` → `EncryptedGuidModelBinder` → AstraFlow validation/feature/idempotency pipeline behaviors → Handler `Result<T>` return.
- **Multi-Tenant / RLS Leaks or Empty Lists:** Verify `ApplyTenantFilters`, `IOperationalScopeAccessResolver`, and PostgreSQL `FORCE ROW LEVEL SECURITY` / session `app.tenant_id` GUC posture (`scripe db rls status`).
- **EF Migration / Snapshot Drift:** Run `scripe db diff --all-providers`; inspect `.Designer.cs` `[DbContext(typeof(...))]` and `IncludeOutboxInMigrations` (`BE-043`).
- **Cache Stale / Eviction Bugs:** Inspect `MemoryCacheService` prefix tracking, `CancellationTokenSource` disposal/race guards, and parent-to-descendant tenant invalidation.

## 2. Auth, Cookies & NAT Rate Limiting
- Inspect cookie vs bearer transport parity (`CookieAuthMiddleware`, `CookieRefreshRateLimiter`).
- Verify `Origin == null` handling for mobile clients (`SCRIPE-Coach-App`), anti-smuggling checks when dual tokens appear, and zero-grace refresh token rotation + `AccountRevocationCache`.

## 3. Frontend (Vite / TanStack Router / React 19 / TanStack Query / Nexus)
- **Spinner / Flash / Stale Data Traps:** Check `resolveQueryUiState` / `useQueryUiState` readiness (`!isContextReady` → `waiting-context`), `isDenied` before `isEmpty`, and `queryKey` tenant/scope prefix (`useCurrentTenantId()`).
- **Hydration / React 19 Compiler Warnings:** Check `useSyncExternalStore` usage and remove optional-chaining paths (`[x?.id]`) from hook dependency arrays.
- **UI Contrast / Tailwind v4.3.5:** Check `FE-037` (`nx-*` surfaces, no `text-white` on light/accent `--nx-accent-fill`).

## 4. Build, Lockfiles & Central Package Management
- Distinguish local PR issues from `origin/development` CPM drift (`Directory.Packages.props` vs `*.csproj` version mismatches like `CsvHelper`) or `pnpm-lock.yaml` breaks.
