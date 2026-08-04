# Stage 4 — API Base URL / Environment Configuration Correctness Audit

> **Governance:** Subordinate to `AGENTS.md` / `CLAUDE.md`. Part of Stage 4 (cross-cutting passes) of
> the SCRIPE System Recovery effort. See `reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md`
> for prior-stage context. This pass is scoped exclusively to **API base-URL / environment-configuration
> correctness** — a dimension the Stage 3 per-module 7-dimension audits did not specifically target.
>
> **Mode:** Read-only investigation. No source files were modified. Findings below are evidence-based
> (file:line cited); nothing is fixed here.
>
> **Date:** 2026-08-04 · **Repos audited:** `SCRIPE-Frontend` (scaling/wave2), `SCRIPE-Backend`
> (scaling/wave2), `SCRIPE-Dev-Tools` (scaling/wave2, separate git repo at `SCRIPE-Dev-Tools/`).

---

## P0 — READ FIRST

**CFG-01 — Real, non-placeholder production secrets (DB password, JWT signing secret, CSRF secret,
ID-encryption key, Cloudflare R2 access/secret keys, Gmail SMTP app password, Stripe test secret key)
sit in plaintext in `SCRIPE-Backend/src/Host/API/appsettings.Production.json`.**
Confirmed **not committed to git** (file is untracked; backend `.gitignore:31-38` excludes all
`appsettings.*.json` except `*.example.json`; `git status --short` and `git ls-files --error-unmatch`
both confirm it is absent from the repo and from history). That is the one material mitigating fact.
It is still a P0 under CLAUDE.md §10 ("raw secret storage") and §18 ("no environment secrets in code
… assume code could be public or audited") because a full set of live-looking production credentials
exists in plaintext in a working-tree file at all, rather than being sourced exclusively from the
hosting platform's secret store. Raw values are **not reproduced anywhere in this report** (the
`reports/` tree is git-tracked, so pasting them here would itself create the exposure). See §1 for
exact key paths/line numbers and recommended follow-up. This is the only P0; everything else below is
Important/Medium/Minor.

---

## Verdict

## **NOT YET PASS**

| # | ID | Severity | One-line finding | Area |
|---|-----|----------|-------------------|------|
| 1 | CFG-01 | **P0** | Real prod secrets (DB password, JWT/CSRF/IdEncryption keys, R2 keys, SMTP app password) in plaintext in `appsettings.Production.json` (gitignored, not committed, but present on disk) | Backend secrets hygiene |
| 2 | CFG-02 | **High** | `SamlServerController.cs` reads a `FRONTEND_URL` env var that is defined nowhere in the codebase → unauthenticated-user SAML-IdP login redirect silently targets `http://localhost:3000` in every environment, including production | Backend / SAML |
| 3 | CFG-03 | **High** | `IdpMetadataSection.tsx` doubles the `/api` segment (`/api` + hardcoded `/api/v1/...`) in the SAML SSO URL / Metadata URL / Entity ID shown to admins — broken URLs whenever `NEXT_PUBLIC_API_URL` is set (always, in every env observed) | Frontend / SAML IdP config UI |
| 4 | CFG-04 | **High** | `Customization` is a real, named `ServiceDiscovery` backend service (own port, own doc-commented "separate microservice" frontend module) but is missing from **every** frontend env-var mapping table: `api-factory.ts` `ENV_MAP`, the CLI's `generateFrontendEnvFromFile`, and Studio's independent duplicate of the same logic | Cross-repo / module wiring |
| 5 | CFG-05 | **High** | Canonical committed dev backend port is **5035** (`launchSettings.json`, matches the real working `.env*` files) but **5001** is hardcoded across ~20 example/template/doc/tool files — a fresh developer following onboarding docs configures the wrong port | Cross-repo / docs-vs-reality drift |
| 6 | CFG-06 | Medium | Two independent, hand-copied implementations of "flatten appsettings → .env" / "build `NEXT_PUBLIC_*` from `ServiceDiscovery.Services`" exist (`scripe-cli/src/commands/env.ts` and `scripe-studio/engine/.../environment.controller.ts`) — same bug (CFG-04) in both, no shared module | Dev-Tools maintenance risk |
| 7 | CFG-07 | Medium | Inconsistent stale hardcoded fallback ports scattered through frontend runtime code: `3001` (4 call sites), `5000` (2 call sites), `5001` (1 call site) — none match the real dev port 5035 | Frontend fallback defaults |
| 8 | CFG-08 | Medium | `core/config/env.ts`'s Zod-validated `env` export is dead code (zero imports anywhere) with its own stale, conflicting default (`http://localhost:3001/api`) | Frontend dead code / config drift |
| 9 | CFG-09 | Medium | `.env.example` (the only git-tracked frontend template) is missing `NEXT_PUBLIC_File_URL` (actively consumed) and `NEXT_PUBLIC_CUSTOMIZATION_API_URL` (ties to CFG-04) | Frontend env template completeness |
| 10 | CFG-10 | Minor | `CallbackUrlCard.tsx` hardcodes `.com` placeholder domains as pre-hydration React state; real domain is `.org` | Frontend cosmetic |
| 11 | CFG-11 | Minor | Dev `appsettings.json` CORS `AllowedOrigins` array has one literal duplicate entry (`http://192.168.1.33:3000` twice) | Backend config hygiene |
| 12 | CFG-12 | Minor | `appsettings.example.json`'s `ServiceDiscovery.Services.Customization: "http://localhost:5003"` contradicts the Gateway's own routing table and `ServerRoles` (which bundle Customization into Identity/Auth, not a standalone role) | Backend config consistency |
| 13 | CFG-13 | Minor | `.env`/`.env.local` carry stale commented `NEXT_PUBLIC_HOTEL_API_URL` references matching no current `ENV_MAP` key | Frontend env template staleness |
| 14 | CFG-14 | Minor | `ApiKeyQuickStart.tsx` hardcodes `https://api.scripe.org` in a copy-paste curl example regardless of the actual environment the viewer is in | Frontend docs content |
| 15 | CFG-15 | Minor | Backend `Core.Infrastructure/DependencyInjection.cs` inter-service HTTP fallback URLs also use the stale `5001`/`5004` convention (dormant under default Monolith mode) | Backend fallback defaults |

**What passed cleanly** (see §5): the frontend's shared Axios client architecture (single `ApiService`
class, single `axios.create()` call site, module-aware factory, zero raw `fetch()` calls to hardcoded
hosts anywhere in `src/`); the backend's CORS implementation (fail-closed in production, HTTPS-only +
label-boundary-safe wildcard matcher, properly wired into the pipeline, no `AllowAnyOrigin()`/`"*"`
anywhere); `appsettings.Production.json`'s CORS *allowlist values* themselves (distinct from the
secrets question above) are a clean, non-wildcard, documented allowlist.

---

## 1. P0 detail — CFG-01: real secrets in `appsettings.Production.json`

File: `SCRIPE-Backend/src/Host/API/appsettings.Production.json` (confirmed untracked/gitignored;
`git status --short` clean; `git ls-files --error-unmatch <path>` fails = not in the index or history).

Real-looking (non-placeholder, non-`CHANGE-ME`) values found at these keys — **values themselves are
intentionally not reproduced here**:

| Key path | Line | What it is |
|---|---|---|
| `Database.ConnectionString` (and 5 identical per-module copies under `Database.Modules.*`) | 286, 294, 299, 304, 309, 314 | SQL Server connection string with plaintext password, real hostname (`SQL9001.site4now.net`) and a `site4now.net`-style provisioned DB/user name |
| `IdEncryption.Key` | 361 | Production ID-encryption key |
| `Jwt.Secret` | 367 | Production JWT signing secret — if leaked, tokens are forgeable |
| `Csrf.Secret` | 54 | Production CSRF HMAC secret |
| `SignupSecurity.HmacKey` | 87 | Signup-flow HMAC key |
| `Email.Pass` | 388 | Gmail SMTP relay app-password (16-char Google App Password shape) for `admin-seif@scripe.org` |
| `Stripe.SecretKey` / `Stripe.WebhookSecret` | 651, 653 | Stripe **test-mode** (`sk_test_…`) secret key + webhook secret — lower blast radius (no real money) but still a live, usable credential |
| `BlobStorage.AwsAccessKey` / `BlobStorage.AwsSecretKey` | 489–490 | Cloudflare R2 (S3-compatible) read/write credential pair for the production media bucket `scripe-prod-media` |

Cross-checked: the *other* untracked appsettings files on this machine do **not** carry equivalent live
secrets — `appsettings.json` (the "Default" file) has an empty `Database.ConnectionString` (`""`, line
290 in the version read), and `appsettings.local.json`/`appsettings.Development.json` use a local
`Trusted_Connection=True` SQL Server instance (no embedded password) or are effectively empty (80
bytes, just an `Email.Pass` placeholder pointing at env/user-secrets). **The exposure is confined to
this one file.**

Also note (lower severity, same file, informational): the file has a plain `// comment` on line 41
(`// Verified active tenant custom domains: add each as its own "https://customer.com" line.`) inside
the `Cors.AllowedOrigins` array — this parses fine today only because .NET's `appsettings.json` loader
and the repo's own Node-based comment-stripping parsers both tolerate `//`-prefixed lines; flagging only
because at first glance (via a plain `grep`, without the leading `//`) it looked like it might be
malformed JSON. On direct read it is a valid, if unusually placed, comment — not a parse bug.

**Recommended follow-up (not performed — out of scope for this read-only pass):** confirm the actual
Render.com production deployment sources these values from its own secret store / dashboard env vars
rather than ever deploying this literal file; if this file has ever been zipped, emailed, or synced
anywhere outside this one machine, rotate the JWT secret, CSRF secret, DB password, and R2 keys as a
precaution; consider whether `IdEncryption.Key` rotation is safe (rotating it can invalidate previously
encrypted IDs — needs its own careful migration, do not rotate blind).

---

## 2. Frontend shared API client / base-URL architecture (scope item 1)

**Architecture is sound.** Confirmed via full reads of:
- `SCRIPE-Frontend/src/core/services/api.service.ts` — the only class that calls `axios.create()`
  (lines 143, 154; verified via `grep -rn "axios.create("` across all of `src/` — **zero other hits**).
- `SCRIPE-Frontend/src/core/services/api-factory.ts` — `getModuleApiService(moduleKey)` resolves each
  module's base URL as `NEXT_PUBLIC_{MODULE}_API_URL` → `NEXT_PUBLIC_API_URL` → `/api`, caches one
  `ApiService` instance per resolved URL.
- Every module's `di.ts` constructs its container via `getModuleApiService("<KEY>")` — confirmed for
  all 16 module docs already tracked in `reports/system-recovery/modules/` plus `Customization`:
  `MARKETPLACE`, `MEDIA`, `CUSTOMFIELDS`, `IDENTITY` (×6 call sites), `WORKMANAGEMENT`, `PLUGINS`,
  `PARTYKERNEL`, `FACILITYOPERATIONS`, `RESOURCESCHEDULINGBOOKING`, `ORGANIZATIONCORE`, `HRMS`,
  `ANALYTICS`, `INTEGRATIONS`, `ENTITLEMENTS`, `COMPLIANCE`, `COMMUNICATION`, `CUSTOMIZATION`.
- `grep -rn "new ApiService("` — only ever called from `api-factory.ts` and its own test file; no
  module bypasses the factory to construct its own client.
- `grep -rn 'fetch(\s*[`"'"'"']https?://'` across `src/` — **zero matches**. No raw `fetch()` calls to
  a hardcoded host exist anywhere in the frontend.

**The one real gap** is CFG-04 (Customization's module key resolves but its override is a silent no-op
— see §3). This is an architecture-conformance pass, not a bypass: `Customization` still routes through
`getModuleApiService()`, it just never receives its own URL because nothing populates
`NEXT_PUBLIC_CUSTOMIZATION_API_URL`.

---

## 3. CFG-04 — the Customization service base-URL gap (cross-repo, 4 independent points of evidence)

1. **Backend declares it as a first-class, ported `ServiceDiscovery` entry:**
   `SCRIPE-Backend/src/Host/API/appsettings.example.json:556` —
   `"Customization": "http://localhost:5003"` (alongside `Identity`, `Entitlements`, `Compliance`,
   `Plugins`, `Marketplace` — 6 total). Also present in the backend's own
   `SCRIPE-Backend/src/Host/API/.env.example:154` — `ServiceDiscovery__Services__Customization=http://localhost:5003`.

2. **Frontend's own Customization module explicitly documents and expects it as "a separate
   microservice":** `SCRIPE-Frontend/src/modules/admin/customization/di.ts:7-8` ("Aligns with the
   Customization microservice backend. Backend API: CUSTOMIZATION") and `:51-52,72` ("Uses
   CUSTOMIZATION API service — separate microservice" / `getModuleApiService("CUSTOMIZATION")`).

3. **`api-factory.ts`'s `ENV_MAP` (`SCRIPE-Frontend/src/core/services/api-factory.ts:30-49`) has no
   `CUSTOMIZATION` key** — of the 17 modules that call `getModuleApiService(KEY)`, `CUSTOMIZATION` is
   the only one absent from this static lookup table. The file's own comment (lines 24-29) explains
   *why* this matters: "Next.js only inlines `NEXT_PUBLIC_*` env vars when accessed as static string
   literals … That's why we use a static `ENV_MAP` below … When adding a new module, add its entry to
   `ENV_MAP` below." Customization never got that entry.

4. **Root cause, confirmed via the scaffolding tool itself:**
   `SCRIPE-Dev-Tools/scripe-cli/src/generators/backend/module-wirers.ts:394-407`'s `wireFrontendEnv()`
   is the automation that auto-inserts a new module's `ENV_MAP` entry (it text-inserts
   `${naming.name.toUpperCase()}: process.env.${envVarName}` immediately before the exact
   `// ── Add new modules below this line ──` marker that's still present in `api-factory.ts` today).
   This confirms the other 16 modules were correctly wired by this tool; `Customization` predates it or
   was scaffolded through a different path that bypassed it.

5. **Both frontend env-generator tools independently omit it too** (see CFG-06 for the duplication
   angle): `SCRIPE-Dev-Tools/scripe-cli/src/commands/env.ts`'s `generateFrontendEnvFromFile()`
   `mappings` array (lines 400-406) and `SCRIPE-Dev-Tools/scripe-studio/engine/src/controllers/environment.controller.ts`'s
   `frontMappings` array (lines 252-258) both list exactly the same 5 services (Identity, Entitlements,
   Compliance, Plugins, Marketplace) — Customization excluded from both, so even `scripe env generate
   --all` would never populate `NEXT_PUBLIC_CUSTOMIZATION_API_URL` for a developer to then wire in.

**Practical impact today:** none — `getModuleApiService("CUSTOMIZATION")` silently falls back to
`BASE_URL` (`NEXT_PUBLIC_API_URL`), which is correct *because* `Architecture.Mode` is `"Monolith"` and
`ServerRoles` bundles Customization's controllers into the `Identity`/`Auth` role (same process, so
same URL is correct by coincidence). **Latent risk:** the moment Customization is split into its own
deployable service (the backend's own `ServiceDiscovery` config already reserves port 5003 for exactly
this), setting `NEXT_PUBLIC_CUSTOMIZATION_API_URL` would have **zero effect** — every Customization
call (Branding, Tenant Settings, Menus, Theme Marketplace, Theme Bundles — 5 services per
`admin/customization/di.ts:13-17`) would silently keep hitting the old base URL with no error. Also
note CFG-12: the Gateway's *actual* YARP routing table (`appsettings.Gateway.example.json`, 5 services,
no Customization) already disagrees with `appsettings.example.json`'s 6-service list — the backend's
own declared topology for Customization is internally inconsistent, independent of the frontend gap.

---

## 4. CFG-05 — systemic 5001-vs-5035 dev-port drift

**Ground truth:** `SCRIPE-Backend/src/Host/API/Properties/launchSettings.json:9` —
`"applicationUrl": "http://0.0.0.0:5035;http://0.0.0.0:59211"`. Confirmed git-tracked
(`git ls-files` includes it) with **zero uncommitted diff** (`git diff HEAD` empty) — this is the
real, shared, canonical local dev port for the whole team, not a personal override. It matches the
real, working frontend env files: `.env`, `.env.development`, `.env.local` all set
`NEXT_PUBLIC_API_URL=http://localhost:5035/api` (confirmed by direct read of all three).

**Port 5001 (stale) appears instead in:**
| File | Line(s) | Context |
|---|---|---|
| `SCRIPE-Backend/src/Host/API/appsettings.example.json` | 554 | `ServiceDiscovery.Services.Identity` |
| `SCRIPE-Backend/src/Host/API/appsettings.Gateway.example.json` | 18 | Gateway's YARP routing table |
| `SCRIPE-Backend/src/Host/API/.env.example` | 156 | `ServiceDiscovery__Services__Identity` |
| `SCRIPE-Backend/src/Core/Core.Infrastructure/DependencyInjection.cs` | 116 | inter-service HTTP client fallback (see CFG-15) |
| `SCRIPE-Dev-Tools/scripe-cli/src/generators/backend/module-wirers.ts` | 371 | scaffolding tool's own bootstrap default — **also wrong protocol** (`https://localhost:5001/api`, should be `http`) |
| `SCRIPE-Dev-Tools/scripe-studio/engine/src/controllers/config.controller.ts` | 82 | health-check port fallback (`config.backendPort \|\| 5001`) — low impact, only used if live port-scan config parsing fails |
| `SCRIPE-Frontend/src/modules/admin/identity/oauth-apps/src/presentation/components/IdpMetadataSection.tsx` | 23 | runtime SSR/no-env fallback (see CFG-03/CFG-07) |
| `SCRIPE-Frontend/src/modules/shared/docs/...` (in-app "Getting Started" docs + api-reference + infra docs) | many | see below |

**In-app documentation content** (all under `SCRIPE-Frontend/src/modules/shared/docs/src/`) teaches
`https://localhost:5001` as *the* backend dev port, in `data/content/get-started/quick-start.ts:65,114,121,128,163`
and its **8 locale translations** (`locales/pages/get-started/{en,ar,de,es,fr,ru,zh}.ts` — every
language shows the same stale port), plus `data/content/api-reference/overview.ts:17,22`,
`data/content/infrastructure/{gateway-deployment,health-checks,load-testing,observability,scripe-cli}.ts`,
and the fake terminal output in `presentation/components/content/CliSimulator.tsx:39,45`. A developer
who follows the shipped in-app "Getting Started" guide, or copies `appsettings.example.json` /
`.env.example` verbatim, configures **5001** — which does not match what `launchSettings.json` actually
binds (**5035**) and will not receive a response.

**Note on protocol too:** the docs consistently say `https://localhost:5001` (HTTPS); the real
`launchSettings.json` profile is plain `http://0.0.0.0:5035` (no HTTPS binding configured at all in
that profile) — a second, compounding mismatch for anyone following the docs literally.

---

## 5. CORS configuration (scope item 3) — PASS, well-engineered

Read in full: `SCRIPE-Backend/src/Host/API/Extensions/CorsConfiguration.cs` and
`SCRIPE-Backend/src/Host/API/Security/CorsOriginValidator.cs`, plus their wiring:
`CoreServiceRegistration.cs:32` (`AddCorsConfiguration`) and `MiddlewarePipeline.cs:180`
(`UseCorsConfiguration`) — both confirmed actually called (not orphaned config classes).

- **No wildcard `AllowAnyOrigin()` exists anywhere** in the backend (checked; the S0.14 hardening pass
  referenced in the code comments already removed an "AllowAll" policy that used to exist).
- **Production fails closed at startup**: `UseCorsConfiguration` throws `InvalidOperationException` if
  `Cors:AllowedOrigins` is empty/missing in a non-Development environment (`CorsConfiguration.cs:125-137`).
- **Production origin matching is hardened** (`CorsOriginValidator.cs`): HTTPS-only, rejects embedded
  userinfo/credentials in the origin, label-boundary-safe wildcard subdomain matching (accepts
  `https://x.admin.scripe.org`, rejects lookalikes like `https://admin.scripe.org.evil.com` and
  `https://evil-admin.scripe.org`), rejects non-default ports on wildcard matches. Has its own doc
  comment referencing unit tests.
- **Environment-appropriate values, by file:**
  - `appsettings.Production.json:34-42` (real prod, gitignored) — `https://scripe.org`,
    `https://www.scripe.org`, `https://admin.scripe.org`, `https://*.admin.scripe.org`, plus one
    explicitly-flagged transitional Vercel preview origin with an inline `// REMOVE after cutover`
    comment. **No wildcard `"*"`, HTTPS-only, non-broad.** Clean.
  - `appsettings.example.json:29-34` (tracked template) — same shape, slightly smaller list, also
    clean (includes `http://localhost:3000`/`https://localhost:3000` for local testing against the
    example config, appropriate for a template).
  - `appsettings.json:24-33` (real dev, gitignored) — broader as expected for dev (includes
    `scripe-backend-y215.onrender.com` — the backend's own domain, unusual to CORS-allow one's own
    origin but harmless/inert since same-origin calls never hit CORS; and a personal LAN IP,
    `http://192.168.1.33:3000`, **duplicated verbatim on lines 32 and 33** — CFG-11, cosmetic only).
  - `appsettings.Development.json` has no `Cors` section at all — inherits from `appsettings.json` via
    ASP.NET Core's standard config-layering; not a bug.
- **Development policy fallback** (`CorsConfiguration.cs:56-61`, only used if `Cors:AllowedOrigins` is
  completely unset) hardcodes `localhost:3000`/`localhost:3001` — dormant today since the real
  `appsettings.json` always sets `AllowedOrigins`, but shares the same stale "3001" residue as CFG-07.

**Verdict for item 3: PASS.** Dev is appropriately permissive, production is a real non-wildcard
allowlist with defense-in-depth matching and a fail-closed startup guard.

---

## 6. Dev-Tools reverse proxy / routing (scope item 4)

`SCRIPE-Dev-Tools/` is a separate git repo containing two tools:

- **`scripe-cli`** — the command-line generator/scaffolding tool (`scripe module create`,
  `scripe env generate`, etc.). Not a runtime proxy; a dev-time code generator. Its `env generate`
  command is the producer of the frontend's `.env*` files (see CFG-04, CFG-06).
- **`scripe-studio`** — an Express + Socket.IO **dashboard/control-plane** for local development
  (`scripe-studio/engine/src/server.ts`). It is **not a reverse proxy to the module APIs** — it never
  forwards application traffic to Identity/Entitlements/etc. Its controllers (`config.controller.ts`,
  `environment.controller.ts`, `modules.controller.ts`, `docs.controller.ts`, …) read local files, run
  whitelisted CLI commands, and TCP-probe ports for a health score
  (`config.controller.ts:82-86`, `checkPort(backendPort)`). Confirmed no `axios`/`fetch`/`http-proxy`
  call anywhere in `scripe-studio/engine/src/controllers/` that forwards to a module's real API port.
- **Its own CORS is scoped correctly for a localhost-only dev tool**: `server.ts:34-44` hardcodes an
  `ALLOWED_ORIGINS` allowlist of `localhost`/`127.0.0.1` on ports 3000/3100/4200/`UI_PORT` only, plus a
  bearer-token auth gate on every `/api/*` route (`server.ts:87-99`) and a per-IP rate limiter
  (`server.ts:54-83`). Appropriate for a tool that only ever runs on a developer's own machine — not a
  production concern.
- **Consistency with the main API's base-URL conventions:** partially. `environment.controller.ts`
  re-derives the exact same `NEXT_PUBLIC_*` mapping the CLI already computes (see CFG-06) instead of
  importing/calling the CLI's logic, so the two tools' idea of "which services get a
  `NEXT_PUBLIC_{X}_API_URL`" can silently drift apart (already has: both currently agree, both are
  wrong the same way re: Customization, but nothing enforces they stay in sync).

**Verdict for item 4:** no reverse-proxy routing-consistency bug (there's no real routing to be
inconsistent), but the **duplicated env-generation logic** (CFG-06) is a genuine maintenance risk
squarely inside this tool's job description.

---

## 7. Hardcoded URL / port grep sweep — full classification

Ran `http://localhost|https://localhost` and a broader `https?://[a-zA-Z0-9.-]+` sweep across all of
`SCRIPE-Frontend/src/`. Every hit was individually triaged:

**Real bugs / real findings** — already covered above as CFG-02, CFG-03, CFG-07, CFG-08, CFG-10, CFG-14.

**Legitimate, not bugs:**
- `layout.tsx:16` — `NEXT_PUBLIC_APP_URL || "http://localhost:3000"` — correct fallback, matches the
  real frontend dev port (3000). No issue.
- Third-party IdP/OAuth authority URLs in `WellKnownProviderGallery.tsx` (Google, Microsoft, GitHub,
  PingOne, AWS Cognito, JumpCloud, Duo, Salesforce) — real, stable, external endpoints; correctly
  hardcoded (these are not SCRIPE's own API).
- Placeholder text (`placeholder="https://app.example.com/callback"` etc.) in `EndpointsSection.tsx`,
  `SamlSection.tsx`, `useOAuthAppsViewModel.tsx`, `useIdentityProvidersViewModel.tsx`,
  `core/locales/{en,ar}.ts` — all use the IANA-reserved `example.com` documentation domain. Fine.
- `useWebhookFormViewModel.ts:170,173` + `webhooks.{en,ar}.ts` — validates a *user-supplied* webhook
  URL, explicitly allowing `http://localhost` for dev-time webhook testing. Business logic, not a
  config bug.
- `redirect-safety.ts:6` — a comment illustrating an open-redirect attack example
  (`/login?redirect=https://evil.com`) inside an actual open-redirect *guard*. Correct defensive code.
- All hits under `src/modules/shared/docs/src/**` not separately listed as CFG findings — in-app
  documentation content (code samples, CLI simulator transcripts, architecture diagrams-as-text).
  Legitimate as content; the port-number drift specifically (5001 vs 5035) is captured under CFG-05.
- `ApiKeyQuickStart.tsx` — see CFG-14 (minor, not blocking).
- `TenantPaymentGatewaysView.tsx:600` — `https://docs.${gatewayType}.com` — dynamic per-gateway docs
  link (Stripe/PayPal/Paymob). Product content choice, not an env-config bug.

**No raw `fetch()` to a hardcoded host anywhere in `src/`** (see §2).

---

## 8. Environment file consistency matrix (scope item 2)

Frontend files compared in full: `.env`, `.env.development`, `.env.production`, `.env.example`
(git-tracked), `.env.local`. All are auto-generated by `scripe env generate` from the corresponding
backend `appsettings*.json` (per each file's own header comment) — except `.env.example`, which is
maintained by hand as the canonical, git-tracked developer template.

| Variable | `.env` | `.env.development` | `.env.production` | `.env.example` (tracked) | `.env.local` |
|---|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | `:5035/api` | `:5035/api` | `:5035/api` (!) + commented `api.scripe.org` | `:5035/api` | `:5035/api` |
| `NEXT_PUBLIC_File_URL` | present | **absent** | **absent** (commented only) | **absent** | present |
| `NEXT_PUBLIC_APP_URL` | absent | absent | commented only | present (`:3000`) | absent |
| `NEXT_PUBLIC_{ENTITLEMENTS,COMPLIANCE,PLUGINS,MARKETPLACE}_API_URL` | commented | commented | commented | **uncommented/active** | commented |
| `NEXT_PUBLIC_FACILITYOPERATIONS_API_URL` | active (`:5018`) | absent | absent | commented | absent |
| `NEXT_PUBLIC_RESOURCESCHEDULINGBOOKING_API_URL` | active (`:5019`) | absent | absent | commented | absent |
| `NEXT_PUBLIC_{COMMUNICATION,INTEGRATIONS,MEDIA,ORGANIZATIONCORE,PARTYKERNEL,HRMS,CUSTOMFIELDS,WORKMANAGEMENT,ANALYTICS}_API_URL` | absent | absent | absent | commented | absent |
| `NEXT_PUBLIC_CUSTOMIZATION_API_URL` | **absent** | **absent** | **absent** | **absent** | **absent** |
| `Jwt__Secret`, `Jwt__RefreshSecret`, `IdEncryption__Key`, `Csrf__Secret` | absent | **present** (see below) | absent | absent | absent |

Notable rows:
- **`NEXT_PUBLIC_API_URL` is *active* (not commented) in `.env.production`** pointing at
  `localhost:5035` — the actual production value (`https://api.scripe.org/api`) is present only as a
  commented-out line below it (`.env.production:8`). Low risk in practice (this file is presumably
  never deployed as-is to the real production build, which instead gets its env vars from the hosting
  platform), but it is a template/generator inconsistency worth knowing: `scripe env generate
  --production` regenerated *from* `appsettings.Production.json`'s `ServiceDiscovery.Services` (all
  `https://scripe-backend.onrender.com` per that file's line 631-639) yet the frontend
  `.env.production` on disk still shows `localhost:5035` — meaning this specific file predates the last
  time `ServiceDiscovery` was updated, or was hand-edited afterward. Regenerate-and-diff before ever
  trusting this file for a real deploy.
- **`.env.development` (gitignored, not committed) contains what look like real backend secrets**
  (`Jwt__Secret`, `Jwt__RefreshSecret`, `IdEncryption__Key`, `Csrf__Secret`) — architecturally wrong for
  a *frontend* env file to contain backend signing secrets at all (frontend never signs/verifies JWTs).
  Investigated the shape mismatch: the **current** `generateFrontendEnvFromFile()` code
  (`SCRIPE-Dev-Tools/scripe-cli/src/commands/env.ts:379-427`) only ever emits `NEXT_PUBLIC_*` keys
  from `ServiceDiscovery.Services` — it structurally cannot produce `Jwt__Secret`-shaped output. Cross
  checked the values against the backend's *current* `appsettings.Development.json` (80 bytes, just an
  `Email.Pass` placeholder) — **no match**. Conclusion: this is a **stale artifact**, most likely
  written by an earlier/different version of the tooling (or a manual copy) before the current
  frontend/backend generator split existed, not reproducible with the current generator, and not a
  currently-valid secret. Still real plaintext sitting in a working-tree file; recommend deleting it
  and regenerating via `scripe env generate --development --frontend`.

**Backend side:** `SCRIPE-Backend/src/Host/API/.env.example` (277 lines, fully placeholder-ized —
`change-this-to-a-secure-…`, `YOUR_TWILIO_ACCOUNT_SID`, `sk_test_YOUR_SECRET_KEY`, etc. — good hygiene,
no real values) is internally consistent with `appsettings.example.json` variable-for-variable,
including the same 6-service `ServiceDiscovery` list (Identity, Entitlements, **Customization**,
Compliance, Plugins, Marketplace — confirming CFG-04's Customization omission is strictly a
*frontend/Dev-Tools*-side gap, not a backend one).

---

## 9. Duplicated / multi-copy URL construction (scope item 5) — consolidated

| Pattern | Copies | Risk if base URL/path ever changes |
|---|---|---|
| SAML SSO/ACS/metadata URL construction from `NEXT_PUBLIC_API_URL` | `CallbackUrlCard.tsx` (correct: `${apiOrigin}/v1/...`) vs `IdpMetadataSection.tsx` (wrong: `${apiOrigin}/api/v1/...`, doubles `/api`) | Already diverged — CFG-03 |
| `ServiceDiscovery.Services` → `NEXT_PUBLIC_*` mapping list | `scripe-cli/src/commands/env.ts` `mappings` array vs `scripe-studio/.../environment.controller.ts` `frontMappings` array — near-identical, hand-copied | Already diverged in effect (both miss Customization identically, but nothing keeps them in sync going forward) — CFG-06 |
| `essentialKeywords` filter list for `--essential` env generation | Same two files, byte-for-byte-identical ~22-item array, copy-pasted | Same risk class as above |
| "backend dev port" fallback constant | `3001` × 4 sites, `5000` × 2 sites, `5001` × 1 site (frontend) + `5001` × 3 sites (Dev-Tools) + ~15 docs-content sites — see CFG-05/CFG-07 | Already diverged from reality (5035) |
| "frontend base URL" resolution for redirect construction (backend) | `OidcServerController.cs`/`OidcLoginController.cs` correctly use `_configuration["OpenIddict:FrontendBaseUrl"]`; `SamlServerController.cs` instead reads a raw, undefined `Environment.GetEnvironmentVariable("FRONTEND_URL")` | Already broken — CFG-02 |

---

## 10. Full finding detail (Medium/Minor not already fully detailed above)

**CFG-06** — `SCRIPE-Dev-Tools/scripe-cli/src/commands/env.ts:301-427` vs
`SCRIPE-Dev-Tools/scripe-studio/engine/src/controllers/environment.controller.ts:156-287`. Two
hand-maintained copies of: JSON-with-comments parsing (near-identical regex), object-flattening into
`Key__Subkey` env lines, the `essentialKeywords` allowlist (`env.ts:332-339` vs
`environment.controller.ts:209-216` — same ~22 keywords, same order in most places), and the
5-service `NEXT_PUBLIC_*` mapping (`env.ts:400-406` vs `environment.controller.ts:252-258`). No shared
module between the CLI and Studio engine for this logic. A fix to one (e.g., adding Customization) will
not propagate to the other without someone remembering both exist.

**CFG-07** — Stale fallback constants, by file:line:
- `SCRIPE-Frontend/src/app/layout.tsx:76,80` — `NEXT_PUBLIC_API_URL || "http://localhost:3001/api"`
  (used for `<link rel="dns-prefetch">`/`<link rel="preconnect">`).
- `SCRIPE-Frontend/src/core/providers/notification-provider.tsx:70` — same `3001` fallback.
- `SCRIPE-Frontend/src/core/providers/signalr-provider.tsx:55` — same `3001` fallback, used to derive
  the SignalR hub origin (`apiUrl.replace(/\/api\/?$/, "")`) — if ever hit, the live-update WebSocket
  would try to connect to the wrong port.
- `SCRIPE-Frontend/src/modules/shared/auth/core/data/services/AuthService.ts:104` — `NEXT_PUBLIC_API_URL
  || "http://localhost:5000"` — builds the OIDC-consent form POST target.
- `SCRIPE-Frontend/src/modules/shared/auth/core/data/services/SsoService.ts:50` — same `5000` fallback,
  builds the SAML login redirect URL.
- `SCRIPE-Frontend/src/modules/admin/identity/oauth-apps/src/presentation/components/IdpMetadataSection.tsx:23`
  — `${protocol}//${hostname}:5001` fallback (only reached if `NEXT_PUBLIC_API_URL` is unset).

All of these only activate if `NEXT_PUBLIC_API_URL` is genuinely unset at runtime (normally prevented
by Next.js inlining `NEXT_PUBLIC_*` at build time from a populated `.env*`), so day-to-day risk is low —
but three different, mutually-inconsistent stale values (3001/5000/5001), none matching the real 5035,
show there is no single source of truth for "what's the fallback" and a broken/misconfigured production
build would silently preconnect/redirect/connect-websocket to whichever of these happened to be copied
into that particular file.

**CFG-08** — `SCRIPE-Frontend/src/core/config/env.ts` — Zod schema (`envSchema`, lines 14-36) declares
`NEXT_PUBLIC_API_URL` defaulting to `"http://localhost:3001/api"` and exports a validated `env` singleton
(line 70). `grep -rn` for any import of this module (`core/config/env`, or `import { env }`) across all
of `src/` returns **zero matches** — nothing in the app actually uses this validated config object; every
real call site reads `process.env.NEXT_PUBLIC_API_URL` directly with its own ad hoc fallback instead
(see CFG-07). Dead code with a misleading, stale default that could confuse whoever finds it next.

**CFG-09** — `SCRIPE-Frontend/.env.example` is missing two variables that matter:
`NEXT_PUBLIC_File_URL` (actively read at `core/common/utils.ts:191`, used to resolve relative file
paths returned by the API into absolute URLs for `<img>`/file rendering; present in the real `.env` and
`.env.local` but absent from the one template new developers are expected to copy via `scripe env init`,
which literally does `copyFileSync(envExample, envFile)` — `SCRIPE-Dev-Tools/scripe-cli/src/commands/env.ts:57`),
and `NEXT_PUBLIC_CUSTOMIZATION_API_URL` (ties to CFG-04).

**CFG-10** — `SCRIPE-Frontend/src/modules/admin/identity/identity-providers/src/presentation/components/CallbackUrlCard.tsx:30-31`
— `useState("https://app.scripe.com")` / `useState("https://api.scripe.com/api")` as SSR-safe initial
state (replaced by `window.location.origin` / the real env var in a `useEffect`, lines 34-45 — a
legitimate hydration-safety pattern). The domain typo is real, though: the project's actual domain is
`.org` throughout (`admin.scripe.org`, `api.scripe.org` — confirmed in `.env.production`, backend CORS
config, `Tenancy.PlatformDomain`, WebAuthn `RpId`, etc.), never `.com`. Only visible for the fraction of
a second before client JS hydrates, but a copy-before-hydrate race would hand an admin a wrong-TLD
callback URL to register with an external IdP.

**CFG-11** — `SCRIPE-Backend/src/Host/API/appsettings.json:32-33` (gitignored, dev, real local file) —
`"http://192.168.1.33:3000"` listed twice, verbatim, in `Cors.AllowedOrigins`. Harmless (redundant
array entry, no functional effect on matching), just uncleaned copy-paste.

**CFG-12** — `appsettings.example.json:552-560`'s `ServiceDiscovery.Services` lists 6 services
including `"Customization": "http://localhost:5003"`, but `appsettings.Gateway.example.json:17-23`
(the actual YARP routing table used when `Architecture.Mode = "Gateway"`) lists only 5 — no
Customization — consistent instead with `ServerRoles.Identity.Controllers` /
`ServerRoles.Auth.Controllers` (both list `"Customization"` as bundled into those roles, not a
standalone one — `appsettings.ServerRole.Identity.example.json:16-17`). The stray port-5003 entry in
the "default" `ServiceDiscovery` map looks like a vestige of an earlier plan to run Customization
standalone; nothing currently binds port 5003 for it. Worth a deliberate decision (finalize Customization
as bundled-into-Identity, and delete the orphaned entry everywhere; or actually split it out and wire
CFG-04's gap end-to-end) rather than leaving the declared topology self-contradictory.

**CFG-13** — `SCRIPE-Frontend/.env:15-16` and `.env.local` carry a commented block:
`# # Hotel Module (leave empty to use NEXT_PUBLIC_API_URL as fallback)` /
`# NEXT_PUBLIC_HOTEL_API_URL=http://localhost:5008/api` — no `HOTEL` key exists anywhere in
`api-factory.ts`'s `ENV_MAP`, and no module named Hotel exists in the current module set. Harmless
(commented out) but stale relative to the current product framing (consistent with CLAUDE.md §1's own
note that historical framing docs sometimes lag the current Sports-Operations-OS/Venue framing) —
worth cleaning up alongside the `.env.example` fixes in CFG-09.

**CFG-14** — `SCRIPE-Frontend/src/modules/admin/integrations/apikeys/src/presentation/components/ApiKeyQuickStart.tsx:19`
— `curl -X GET "https://api.scripe.org/api/v1/overview"` is a fully static example shown to every admin
after generating an API key, regardless of which environment (dev/staging/prod, or a future
self-hosted/white-label deploy) they're actually working in. Not a functional bug (it's copy-paste
example text with a redacted fake key), just an accuracy gap if this is ever used outside the single
canonical `api.scripe.org` deployment.

**CFG-15** — `SCRIPE-Backend/src/Core/Core.Infrastructure/DependencyInjection.cs:116,165` —
`configuration["ServiceDiscovery:Services:Identity"] ?? "http://localhost:5001"` and
`...Entitlements"] ?? "http://localhost:5004"` — inter-service HTTP client base-URL fallbacks, part of
the same stale-5001 family as CFG-05. Dormant under the default `Architecture.Mode = "Monolith"` (no
inter-service HTTP calls happen in-process), would only matter if switched to Microservice/Gateway mode
without `ServiceDiscovery` properly configured.

---

## 11. Blocking findings (why this is NOT YET PASS)

1. **CFG-01 (P0)** — real production secrets in plaintext on disk (gitignored, not committed, but
   present) — must be triaged (confirm Render.com is the actual source of truth, consider rotation)
   before this can be called clean, per CLAUDE.md §10's P0 stop rule.
2. **CFG-02 (High)** — production SAML-IdP login redirect is concretely broken today (undefined env
   var → always `localhost:3000`) for any unauthenticated user hitting the SSO endpoint.
3. **CFG-03 (High)** — SAML SSO/Metadata/Entity-ID URLs shown to admins in the OAuth Apps IdP-metadata
   screen are broken (doubled `/api/api/`) whenever `NEXT_PUBLIC_API_URL` is set, i.e. always.
4. **CFG-04 (High)** — Customization module's per-service base-URL override is a confirmed dead path
   across 2 repos / 4 files; safe only by coincidence of the current Monolith deployment mode.
5. **CFG-05 (High)** — the port taught by onboarding docs/templates/tooling (5001) does not match the
   port the committed `launchSettings.json` actually binds (5035) — a first-run correctness failure for
   new contributors.

Items 6-15 (Medium/Minor) are real but not individually blocking; they compound the case that
environment/base-URL configuration in this codebase has drifted in several independent places and would
benefit from a consolidation pass (single source of truth for the dev port; delete `core/config/env.ts`
or wire it up for real; reconcile the CLI/Studio env-generator duplication; fix `.env.example`'s gaps;
decide Customization's real deployment topology and make every file agree).

---

## 12. What to re-check after fixes land

- Re-run this same grep sweep (`http://localhost`, `https://`, raw ports) after any fix to confirm no
  new stale copy was introduced.
- After fixing CFG-02, add a regression test asserting `SamlServerController`'s unauthenticated redirect
  uses the same configuration key as the OIDC controllers (or a shared helper), not a bespoke env var.
- After fixing CFG-04, verify with a build+manual check that `NEXT_PUBLIC_CUSTOMIZATION_API_URL` set to
  a distinct value actually changes where Customization calls land (proves the wiring, not just the
  presence of the key).
- If `appsettings.Production.json`'s secrets are rotated (CFG-01), coordinate `IdEncryption.Key`
  rotation carefully — it is not a drop-in replacement, previously encrypted IDs depend on it.
