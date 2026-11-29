# SCRIPE HRMS — Security & Next.js Remediation Verification

- **Branch:** `HRMS`
- **Verification Date:** `2026-11-27`

---

## 1. Next.js Security Remediation (`SCRIPE-Frontend`)

### 1.1 Advisory Audit Before Remediation
- **Installed Version Before Fix:** `next@16.4.2` (pinned in `SCRIPE-Frontend/package.json`)
- **`pnpm --dir SCRIPE-Frontend audit --json` Findings:** Identified **7 moderate** advisories affecting `next >=16.0.0 <=16.4.4`, all patched in `next >=16.4.5`:
  1. `GHSA-mfr8-8qww-v76h` (1247486)
  2. `GHSA-vc7v-qv4w-wrv8` (1247712)
  3. `GHSA-7qx7-33qx-rqx2` (1248078)
  4. `GHSA-f3mh-rxg3-f5g2` (1248080)
  5. `GHSA-pc58-hwjq-p385` (1248083)
  6. `GHSA-rhh4-g77r-r9qj` (1248084)
  7. `GHSA-vvgp-ww4w-46vf` (1248085)

### 1.2 Minimal Compatible Upgrade Applied
- **Command Run:** `pnpm up next@16.4.6 --save-exact` inside `SCRIPE-Frontend`
- **`SCRIPE-Frontend/package.json` Diff:** Only `"next": "16.4.2"` -> `"next": "16.4.6"`, plus consistent lockfile update in `SCRIPE-Frontend/pnpm-lock.yaml`. Zero unrelated packages upgraded.
- **Post-Upgrade Audit (`pnpm --dir SCRIPE-Frontend audit --json`):**
  - `node_modules/next/package.json`: **`16.4.6`**
  - **Next.js Advisories:** **`0`** (all 7 advisories resolved)

---

## 3. Gate 3B — Remaining Non-Next Dependency Advisory Closure (`2026-11-28`)

Following Next.js `16.4.6` remediation, the 6 remaining non-Next advisories were audited with `pnpm --dir SCRIPE-Frontend why` and `pnpm audit --json`:

| Package | Advisory | Severity | Scope & Reachability | Action Taken | Post-Patch Status |
|---|---|---|---|---|---|
| `follow-redirects` (`1.16.1`) | `GHSA-mrwp-f3q8-3g9p` | **High** | Transitive runtime dep via `axios` | Added `"follow-redirects": ">=1.16.2"` override in `SCRIPE-Frontend/pnpm-workspace.yaml` | **RESOLVED** (`0 High` in audit) |
| `@vitest/mocker` (`4.1.2`) | `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8` | Moderate | Dev/test-only (`@vitest/browser-playwright`, `@vitest/coverage-v8`) | Bumped devDeps `4.1.2` -> `4.1.12` in `SCRIPE-Frontend/package.json` | **RESOLVED** |
| `i18next` (`25.10.10`) | `GHSA-6jcc-5g8w-32mx` (`>=26.3.4`) | Moderate | `I18N_PKG_IMPORTS=0` across `SCRIPE-Frontend/src` (app uses custom `@core/providers/i18n-provider`) | Retained `25.10.10` to avoid breaking major upgrade (`v26`) on an unused package | **Non-reachable** (documented) |
| `glob` (`13.0.6`) | `GHSA-3g3m-2fjr-6pw4` (`>=14.0.2`) | Moderate | Dev-only via `@storybook/nextjs-vite` -> `@joshwooding/vite-plugin-react-docgen-typescript` | Retained `devDependency` without forcing incompatible Storybook major bumps | **Dev-only** (no prod runtime exposure) |
| `minimatch` (`10.2.6`) | `GHSA-g3hv-75wg-m249` (`>=11.0.1`) | Moderate | Dev-only under same Storybook docgen tree | Same as `glob` above | **Dev-only** (no prod runtime exposure) |

### Post-Patch Audit Result (`pnpm --dir SCRIPE-Frontend audit --json`)
- **Total Dependencies Inspected:** `924` (`441` production, `427` dev, `175` optional)
- **Vulnerabilities Remaining:** **`0 Critical`, `0 High`, `3 Moderate` (`glob`, `minimatch`, `i18next`), `0 Low`, `0 Info`**

### 1.3 Monorepo Next.js Manifests Left Untouched (Outside `SCRIPE-Frontend`)
Per the strict instruction to perform the smallest safe fix without unrelated upgrades, other monorepo apps remain at their pinned versions and should be tracked separately before their own deployments:
- `SCRIPE-Docs-Portal/package.json` -> `next: 16.2.5`
- `SCRIPE-Website/package.json` -> `next: ^16.2.12`
- `SCRIPE-Dev-Tools/scripe-studio/ui/package.json` -> `next: 16.2.2`

---

## 2. Multi-Tenant & Security Regression Verification on `next@16.4.6`

| Control / Surface | Verification Method | Result | Evidence / Notes |
|---|---|---|---|
| **Proxy / Middleware Auth Guard (`src/proxy.ts`)** | `RR-1` unauthenticated `GET /profile`, `/overview`, `/hrms/employees` | **PASS** | Redirects to `/login?redirect=%2Fprofile` (`307`/redirect to login); verified `ƒ Proxy (Middleware)` in `next build` (`BUILD_EXIT=0`) |
| **React Query & Browser Tenant Cache Isolation** | `RR-1`: Login as `falcon.admin@scripe-dev.local`, view Desert Falcons data, logout/login as `ahly.admin@scripe-dev.local` in same browser context | **PASS** | Zero Desert Falcons / `Karim Bennani` / `Sarah Jenkins` data leaked into Al-Ahly views (`QueryClient` + storage clean) |
| **RSC / Next.js Cache Scope** | Inspected `SCRIPE-Frontend/next.config.ts` | **PASS** | `cacheComponents` / `"use cache"` not enabled; protected app routes (`160/160`) are dynamic shell with client-authenticated tenant-scoped API fetches (`Authorization` + `X-Tenant-Id`) |
| **Backend Cross-Tenant Isolation** | `Gate 4` (`falcon.admin` -> Al-Ahly employee/personal/comp/dept/delete endpoints) | **PASS** | All cross-tenant GET/DELETE requests refused with `403` / `404` |
| **Static Authorization Surface Gates** | `AuthorizationGates.Tests.csproj` | **PASS** | `224 passed, 0 failed, 0 skipped` (includes `[AuthorizationRefusal]` for `CalculateLeaveWorkingDaysQueryHandler`) |
| **Restricted Role PBAC** | `Gate 4` (`ahly.pitch_mgr@scripe-dev.local` `POST /payroll-periods`) & `Check 5` (Auditor department mutation) | **PASS** | Refused with `403` |
| **ID Encryption & PII Redaction** | Backend controllers + `UpsertStaffPersonalRecordCommand` + `Gate 2` | **PASS** | Entity IDs encrypted via `IIdEncryptionService`; National ID / Passport carry `[AuditRedacted]` and return last-4 masked format (`**********1234`) |
| **Production Subdomain / Custom-Domain Routing** | Localhost `next@16.4.6` verified; custom-domain TLS/host-header edge routing requires deployed DNS/reverse-proxy environment | **LOCAL PASS / PROD-ENV NOTE** | Cannot verify live DNS custom-domain TLS certificates on `localhost`; flagged in handover limitations |
