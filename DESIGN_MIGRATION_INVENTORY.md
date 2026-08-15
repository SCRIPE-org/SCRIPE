# DESIGN_MIGRATION_INVENTORY.md

> SCRIPE Relay vNext design migration — Phase 1 repository inventory.
> Produced before any implementation edit. Source handoff: `SCRIPE_RELAY_VNEXT_CLAUDE_HANDOFF_SOURCE_FIDELITY/`.
> Target project: `SCRIPE-Frontend/` (Next.js 16.2.5, React 19.2.4, Tailwind 3.4.17, pnpm).
> Date: 2026-08-13. Branch: `scaling/wave2` (frontend tree clean at inventory time).

---

## 1. Framework / tooling baseline

| Item | Reality |
|---|---|
| Framework | Next.js 16.2.5, App Router, React 19.2.4 |
| Styling | Tailwind **3.4.17** (JS config, NOT v4 `@theme`), `tailwindcss-animate`, shadcn-style primitives via CVA + Radix (27 pkgs) |
| Package manager | pnpm (`pnpm-lock.yaml` + `pnpm-workspace.yaml`; no `packageManager` field — CI uses `corepack prepare pnpm@latest`) |
| Theme | `next-themes ^0.4.6`, `darkMode: ["class"]`, `.dark` on `<html>`; dark values are the `:root` default, light via `:root:not(.dark)` |
| Motion libs | framer-motion ^12.40.0 (**devDependency — misplaced**; used at runtime in 9 signup files), canvas-confetti (1 use), rest pure CSS keyframes |
| Scripts | `dev/build/start/lint/format/test/test:coverage/storybook`. **No `typecheck` script**, **no e2e script**. CI = lint → build → test:coverage (Playwright never runs in CI) |
| Tests | 36 unit test files (~6 UI-related), 2 Playwright specs (`e2e/login.spec.ts`, `e2e/admin-management.spec.ts`), 1 Storybook story |

Verification commands for this migration: `pnpm lint`, `pnpm build` (only type gate), `pnpm test` / `test:coverage`. Per project preference: `scripe build`-level verification during sprints, full gates at package exit.

---

## 2. Token architecture — three generations coexist

All in `src/app/globals.css` (4,334 lines; 177 distinct custom properties, 1,031 declarations).

| Namespace | Status | Scope | Notes |
|---|---|---|---|
| `--nx-*` (36 tokens, L4142–4261) | **LIVE — the product design system ("Nexus")** | `:root` global | 9,512 `*-nx-*` Tailwind utility hits + 1,138 `var(--nx-*)` reads across **580 files**. Accent tokens derive from workspace hue (see §3). |
| `--sx-*` (40 tokens, L178–289) | **LIVE — auth "vault" surface (Aurora identity)** | signin / signup / password-reset / passkey | 546 hits in 43 files. Two leaks outside auth: `src/core/ui/otp-input-field.tsx` (10), admin identity `SSOButtonPreview.tsx` + `IdentityProviderFormSections.tsx` (65). |
| `--edge-*` | **DEAD (retired Wave I1)** | — | 0 definitions, 0 consumers. Residue: `tailwind.config.js:77-92` still maps a 14-key `edge` color family onto undefined vars; `SCRIPE-Frontend/DESIGN.md:107-256` still documents EDGE as live. Handoff assumed EDGE active — it is not. |
| `--login-*` (74 distinct) | LIVE — tenant login-branding runtime system | login layouts | Generated at runtime from tenant DB JSON via `auth/core/.../branding/buildTokenCss.ts` etc. **Product feature — values are data, not CSS to migrate.** Only code-side *defaults* may be re-based. |
| shadcn HSL (`--primary`, `--card`, …) | LIVE fallback layer | global | Used as `var(--nx-x, hsl(var(--y)))` fallbacks + theme-picker permutation blocks (L295–1265: 23 primary themes × 17 bg themes × dark variants). |
| `--success/--warning/--warning-strong/--info/--destructive` | LIVE semantic status | global | Measured contrast, aliased into `--nx-danger/warning/info/success`. Keep; maps 1:1 to Relay semantic duty. |
| `--ws-*` (6 tokens) | Dead (defined, 0 consumers) | — | Candidates for removal or reuse as Relay workspace-context tokens. |
| `--brand-*` (8 legacy hexes, L168–175) | Nearly dead | — | Only `--brand-gradient` read (by `--sx-cta-gradient`). |
| `--scripe-*` | **Does not exist yet** | — | Target namespace. |

JS token layer: `src/core/ui/tokens/brand.ts` (150 lines) — `BRAND_TOKENS`, `DARK_THEME`, `LIGHT_THEME`, all hard-coded Aurora hexes (`#A855F7`, `#7C3AED`, `#6366F1`, `#22D3EE`, `#0891B2`). Consumers: `signup-theme.tsx` provider → **entire signup wizard styles itself from these JS objects via inline `style={{}}`** (PlanCard 40 refs, SignupFinalizeScreen 50, ReviewStep 36, …). Docs prose also references it.

Tailwind mapping: two contracts — HSL triplets wrapped `hsl(var(--x))` (shadcn/semantic families) and complete-color tokens used raw (`nx.*`, `edge.*` dead, `ws.*` dead, `scrim`). Custom `zIndex` ladder, `--nx-t-*` durations, `--nx-ease-*`, `shadow-nx-*`.

---

## 3. Workspace color system — currently GLOBAL, must become context-only

- Written by `src/core/providers/workspace-provider.tsx:112-152` → `--workspace-hue` / `--workspace-chroma` on `<html>` (chroma clamped 0–0.18), `@property`-registered so accent **interpolates** on workspace switch (globals.css L41–61).
- Consumed: `--nx-accent` = `oklch(0.68 c h)` dark / `0.46` light, `--nx-accent-fill` = `oklch(0.50 c h)`, `--nx-accent-wash`, and transitively `--nx-glow`, `--nx-focus`.
- Effect today: **switching workspace re-tints every primary button fill, nav active state, focus ring, badge, progress, tab, table selection, and the hub logo glyph.** This is exactly the "EDGE workspace global recolor" behavior Relay vNext retires (workspace = tenant context only).
- JS mirror: `WorkspaceGroup.ts:150-157` `accentColor` getter duplicates the oklch ladder (`isDark ? 0.68 : 0.46`) — renders *other* workspaces' tiles/pills. That duty is legitimate **context** under Relay and stays.
- Legitimate context consumers to preserve: pinned rail workspace pills (`nexus-primary-rail.tsx:340`), topbar workspace chips, app-launcher tiles, hub cards, workspace transition loader.

---

## 4. Legacy Aurora / EDGE identity — active locations

### 4.1 Hard-coded legacy hexes in `src/` (105 total, 30 files)

Genuinely active un-tokenized brand color (~14 hits — MUST migrate):
- `auth/signin/.../QrSignInView.tsx:114,121,123` — bare `#7C3AED` stroke/fill/color
- `auth/signin/.../useQrSignInViewModel.tsx:191,197,201` — bare `#22D3EE`
- `auth/signin/.../FormOptions.tsx:49` — `linear-gradient(135deg,#A855F7,#3B82F6)`
- `auth/signup/.../provisioning/CompleteStep.tsx:48` — confetti palette (Aurora colors)
- `admin/identity/.../SSOButtonPreview.tsx:47`, `WellKnownProviderGallery.tsx:431`
- `(auth)/privacy/page.tsx:46`, `(auth)/terms/page.tsx:46` — `text-purple-300/60` + inline aurora page gradients (L66 gradient text)

Token sources (migrate by re-basing values): `src/core/ui/tokens/brand.ts` (14 hits), `globals.css` `--sx-*` + `--brand-*` definitions (15).

**Brand-labeled theme preset (verified line-level):** the theme picker's `"scripe"` ColorTheme preset is Aurora violet — swatch `bg-violet-600` (`appearance-group.tsx:50`) and `:root[data-theme="scripe"] { --primary: 262 83% 58% }` / `.dark[data-theme="scripe"] { --primary: 271 91% 65% }` (`globals.css:299-305, 766-772`). A preset NAMED "scripe" claims brand identity → its values migrate to Lime/Ink. The other 22 color presets (purple, cyan, …) are user-choice data and stay. Also verified: `FormOptions.tsx:48-52` "stay signed in" checkbox = inline `linear-gradient(135deg,#A855F7,#3B82F6)` when checked (active hex, on the eradication list).

Acceptable / not brand duty: `var(--sx-accent,#hex)` fallbacks (6, PasskeyManagementView/VaultLayout/PasskeyPrompt), theme-editor demo data + color swatch palettes (~50: appearance-group swatches account for 57 of 59 Tailwind `violet/purple/indigo/cyan-*` hits), docs prose (9).

### 4.2 Gradient text / glows / glass

- `bg-clip-text text-transparent`: 1 Tailwind hit — `GradientTextBlockView.tsx:28` (tenant-configurable login block; colors from props = data).
- Inline gradient text: `privacy:66`, `terms:66`, `VaultLayout.tsx:182-183`, `LoginPreviewShell.tsx:1777-1778`, docs `LandingHeroBlock.tsx:100,103`.
- Colored shadow utilities `shadow-purple/violet/cyan-*`: **0 hits**. Only glow = tokenised workspace-hued `--nx-glow` (5 `shadow-nx-glow` uses; rule "one per screen"). Under Relay, glow becomes neutral/Lime-committed — value change, not consumer change.
- `backdrop-blur`: 41 hits, 29 in TSX. Includes shared primitives: `dialog.tsx:89`, `card.tsx:68`, `badge.tsx:9`, `tree-view.tsx:41`, `generic-modal.tsx:104`; auth layouts (GlassMorphism/Overlay/BrandedFull/SignupShell/FinalizeScreen); globals.css (5), docs `commercial.css` (7).
- `isDark ?` JS color branching: 3 real sites — `WorkspaceGroup.ts:150-157` (context duty, keep), `signup-theme.tsx:19-25` (whole-palette swap — replaced by token migration), `SignupShell.tsx:77-84,152` (hard-coded rgba per branch — migrate).

### 4.3 Aurora motion system (auth)

- `sx*` keyframes in globals.css are **defined twice** (≈L2890–3140 and L3144–3320 "Source: motion.md"); second block wins; `sxPop`/`sxCheck` differ semantically between copies. Must consolidate before/while editing or edits silently no-op.
- Brand-coupled ambience: `VaultBackground.tsx` — aurora orbs (`sxDrift`), scan beam (`sxScan`), 28 seeded particles (`sxFloat`), masked grid. **Exists twice, byte-identical**: `auth/signin/.../layouts/VaultBackground.tsx` (used by VaultLayout) and `auth/core/.../views/VaultBackground.tsx` (used by password-reset).
- `VaultLogoBlock` (VaultLayout.tsx:28-91): 280×280 stage on `sxFloat`, two `sxBreathe` rings, radial aurora glow, purple glass orb (`#1a0f3d→#06060e`), `/scripe-icon-3d.png` with blend/filter/radial mask.
- Brand-neutral motion worth keeping: `sxScreenIn/sxRise/sxPop/sxShake/sxCheck/sxSpin1` state transitions, signup framer-motion slides/staggers (RTL-aware, reduced-motion-guarded), OTP caret blink.
- Reduced motion: dual guard (`prefers-reduced-motion` + `html[data-reduced-motion="true"]`) already in place.

---

## 5. Brand assets / metadata / favicon / PWA — current state

- **No vector SCRIPE mark exists anywhere.** Shipping mark = `public/app-logo.png` (1254×1254, 1.2 MB) — provenance: AI concept render `scripe_logos/neon-glow-ribbon-emblem.png` (md5-identical). Shipped TWICE: `public/scripe-icon-3d.png` is byte-identical.
- Code fallback identity = lucide `Sparkles` icon (`src/core/ui/logo.tsx`); rail logo fallback = hardcoded letter **"N"** on accent gradient (`primary-rail-parts.tsx:245`).
- Favicon conflict: `src/app/favicon.ico` **shadows** `public/favicon.ico` (different files; public one dead).
- `public/manifest.json`: both icon entries point at the same 1254px PNG while declaring 192/512 (fabricated sizes); `purpose: "any maskable"` will clip an unpadded mark; theme `#09090b`.
- `src/app/layout.tsx` metadata: OG `url: "https://app-name.com"` (scaffold placeholder), keywords contain `"next template"`, OG image declared 512×512 vs actual 1254×1254, `locale: "ar_SA"` hardcoded, **no `themeColor`/viewport export**.
- `public/sw.js` precaches `/app-logo.png`.
- Tenant favicon/logo runtime override: `tenant-branding-provider.tsx:166-176` + `LoginView.tsx:94-110` mutate `link[rel=icon]` — product feature, preserve.
- `/app-logo.png` referenced in **20 code sites** (layout metadata, auth views, docs headers, sw.js, locale strings); `/scripe-icon-3d.png` in 2 (VaultLayout hero, LoginPreviewShell).
- Dead starter assets in `public/`: next/vercel/globe/window/file/placeholder* (~2.5 MB, 0 references).
- Referenced-but-missing: `/logo.png` (`core/config/logo.ts` — dead config), `/branding/scripe-logo.png` (VariablePicker sample), `/default-avatar.png` (docs content).
- Legacy folders at repo root: `scripe_logos/` (23 AI-render PNGs, ~24 MB — historical), `branding_and_marketing/` (10 MD files; `scripe_branding.md` specifies a **navy `#02080f` + lime `#C1FF3C`** identity — closer to Relay vNext than to the shipping Aurora product).

---

## 6. Auth / onboarding architecture (what actually exists)

Route group `(auth)` — layout is a 3-line passthrough; every view owns its own stage. Full table in `AUTH_VISUAL_REDESIGN_DECISION.md`. Highlights:

- `/login` → `LoginView` → `LoginLayoutRouter` → **23-entry layout registry** (`vault` default hero + 22 alternates) + drag-drop builder canvas mode. Tenant-configurable via `--login-*` runtime tokens (DB JSON). VaultLayout = Aurora-coupled hero.
- `/signup` → 9-phase wizard (`welcome → discovery → plan → account → verification → workspace → review → provisioning → complete`, `contact-sales` branch) — orchestrator `useSignupWizard.ts` (805 lines). Styled from JS Aurora tokens.
- `/forgot-password` (6 internal states), `/reset-password` (5 states), `/setup-account`, `/magic-link`, `/qr-approve`, `/sso/callback`, `/sso/saml/callback`, `/authorize` (OAuth consent, nx layer), `/change-password` (nx), `/not-authorized` (nx), `/terms`, `/privacy`, `/studio-preview` (LoginPreviewShell, 1,951 lines), `/dashboard-preview`.
- Workspace entry lives in `(hub)`: `/hub` (workspace picker) + `/activate-workspace` — nx token layer.
- **No** `/register`, `/verify(-email)`, `/invite`, `/onboarding`, `/plan`, `/workspace/create` routes. `src/proxy.ts` `PUBLIC_PATHS` still lists dead `/register` + `/verify-email` entries.
- Auth logic layer (DO NOT TOUCH): viewmodels/hooks/repositories per module (`use-login-viewmodel.ts` 8-step LoginStep machine, `useSignupWizard.ts`, `onboardingFlow.ts`, `AuthRepository.ts` 429 lines, etc). No server actions; client-side MVVM.
- i18n/RTL: server-side `<html lang dir>` from cookie (layout.tsx:62-72); `useI18n().direction`; logical properties + explicit `isRTL` props; OTP inputs forced LTR; framer slide direction RTL-mirrored.

---

## 7. Authenticated shell (Nexus) — affected surfaces

- Shell chain: `(modules)/layout.tsx` → `DashboardLayout` → `NexusLayout` (+ 14 files under `core/ui/layout/nexus/`). `data-layout="nexus"` written unconditionally.
- Geometry: rail 64, panel 240, topbar 56 (`nexus-layout-constants.ts`) — matches Relay spec. **Panel overlay breakpoint is 1024px (`lg:`), not the 900px named in the handoff** — existing code architecture wins; preserve 1024.
- Active nav styling: rail `ActiveIndicator` 4×44 bar `--nx-accent` + `--nx-glow`; secondary rail leaf accent wash + dot + 3px inline-start bar (no glow); one-glow-per-screen rule already enforced.
- Shell logo: `PrimaryRailLogo` (tenant logo or "N" fallback), `HubTopBar` inline SVG glyph + wordmark, `core/ui/logo.tsx` (settings preview only).
- Identity cluster: bottom of rail (NotificationBell + UserProfileDropdown) — matches Relay "identity once".
- Primitives: `src/core/ui/` (114 tsx; 106 consume `nx-`). Button = CVA 6 variants on nx tokens; primary = `bg-nx-accent-fill text-nx-on-fill` (currently workspace-hued → becomes Lime/Ink). Toast = custom Radix (severity via hairline+icon only — already Relay-compatible). Dialog/popover share scrim + surface recipes.
- Known shell defect (pre-existing): `nexus-topbar.tsx:243` renders vault `ThemeSwitcher` (violet `useSignupTheme`) instead of `NxThemeSwitcher` (0 call sites) — its own header comment forbids this. Fixing = migration-relevant (removes Aurora from product chrome).

---

## 8. Handoff-vs-reality corrections

| Handoff assumption | Reality |
|---|---|
| `--edge-*` is the live app namespace | Dead since Wave I1; live namespace is `--nx-*` (brand-neutral structural naming, workspace-hued accent) |
| Shell panel breakpoint 900px | 1024px (`lg:`); `useIsMobile` = 768px. Preserve reality |
| `src/core/ui/tokens/brand.ts` feeds the app | It feeds only the signup wizard (via signup-theme provider) + docs |
| Simple favicon/manifest consumers | Favicon shadowing conflict, tenant runtime favicon override, sw.js precache, fabricated manifest sizes |
| One login page to recompose | 23-layout tenant-customizable login system + builder canvas + 1,951-line studio preview mirror |
| `ASSET_MANIFEST.json` paths (`01_FLAT_MASTER/…`) | Stale V1/V2 paths; `SOURCE_ORIGINALS_MANIFEST.csv` + `V3_SOURCE_FIDELITY_VERIFICATION.txt` are current. **All V3 runtime asset SHA256s verified byte-identical at inventory time** (login-relay-grid-3d.png = `d922d7…` = source `app-logo.png`; canonical flat SVG `03aa34b7…` identical across all 3 copies) |

---

## 9. Asset / metadata target strategy

Install to `public/brand/` + `public/brand/auth/` (per handoff; Next serves from `public/`):

| Role | Source (handoff) | Destination |
|---|---|---|
| App logo SVG | `02_RUNTIME_APP/app-logo-flat.svg` | `public/brand/app-logo.svg` |
| App logo PNG fallback | `02_RUNTIME_APP/app-logo-flat-1024.png` | `public/brand/app-logo-1024.png` |
| Favicon ICO/SVG/PNGs | `04_RUNTIME_FAVICON_PWA/*` | `public/brand/…` + replace `src/app/favicon.ico` (Next convention wins; delete dead `public/favicon.ico`) |
| Apple / PWA 192/512 / maskable | `04_RUNTIME_FAVICON_PWA/*` | `public/brand/…` + rewrite `public/manifest.json` (true sizes, maskable-only purpose on padded icon, Relay theme colors) |
| Login 3D mark (PRIMARY) | `03_RUNTIME_AUTH/login-relay-grid-3d.png` (1254×1254, do not upscale) | `public/brand/auth/login-relay-grid-3d.png` |
| Login full lockup / hero stage / EXACT-LOOK wrapper | `03_RUNTIME_AUTH/*` | `public/brand/auth/…` |
| Old actives to retire | `public/app-logo.png`, `public/scripe-icon-3d.png`, dead `public/favicon.ico`, starter SVG/placeholder junk | Remove after all 20+2 consumers re-pointed (incl. `sw.js` — bump `CACHE_VERSION`) |

Metadata: fix layout.tsx (icons → brand paths, real OG data, add `viewport` `themeColor`, remove scaffold placeholders — placeholder domain/keywords fixes are brand-label corrections, allowed by DESIGN.md §0 "legacy brand name/visual label" rule).

---

## 10. Migration risks

1. **`--nx-*` scale**: 9,512 utility hits / 580 files. Mass-renaming to `--scripe-*` = unacceptable churn. Strategy: `--scripe-*` becomes the authoritative *definition* layer; `--nx-*` re-based as thin aliases consuming `--scripe-*` values (accent → Lime, surfaces → Ink/Carbon ladder). Consumers untouched in this pass. `--nx-*` was never a retired *identity* namespace (that's `--sx-`/`--edge-`), so the handoff's alias allowance covers it.
2. **Workspace accent demotion is behavior-adjacent**: making `--nx-accent` constant Lime removes the animated workspace re-tint. Tenant "workspace color" feature survives as context (pills/chips/avatars/hub tiles). The `@property` hue transition machinery becomes unused for global accent — remove carefully.
3. **Tenant login-branding system (`--login-*`, 23 layouts, builder, studio preview)** is a product feature. Only *defaults* and the vault layout's own presentation may change. `LoginPreviewShell.tsx` (1,951 lines) must be re-mirrored or previews lie. **Verified line-level:** `parseLoginBrandingJson(null/invalid)` defaults `layout: "vault"` (`LoginBrandingTypes.ts:525,534`) — so the recomposed VaultLayout IS the default login for every tenant without custom branding. The 22 alternate layouts + `buildBaseStylesheet()` fall back through `var(--login-x, hsl(var(--shadcn-x)))` chains — re-basing the shadcn/nx default values to Relay flows into un-customized alternate layouts automatically; no per-layout edits needed beyond default-value hygiene. `buildTokenCss` emits only tenant-provided values (pure mapper — nothing to migrate there).
4. **Duplicated `sx*` keyframe blocks** in globals.css — consolidate first or motion edits silently no-op.
5. **Duplicated `VaultBackground.tsx`** (signin + core copies) — must change together or forgot/reset-password keeps Aurora.
6. **Signup styles are JS-object driven** (inline styles from `brand.ts`) — token migration means re-basing `BRAND_TOKENS/DARK_THEME/LIGHT_THEME` values while keeping the exported shape, or the wizard visually forks from the rest of auth.
7. **`globals.css` theme-permutation blocks** (23×17×… `data-theme` variants, L295–1265) — theme-picker product feature. Out of scope to redesign; only ensure Relay defaults are coherent when no custom theme is selected. Swatch previews are data, not brand leakage.
8. **No typecheck script + thin test coverage + no CI e2e** — visual regressions won't be caught mechanically; verification is grep + build + targeted reads (per project preference: code-read verification, no live preview).
9. **sw.js cache**: stale `/app-logo.png` precache will 404 after asset removal unless `CACHE_VERSION` bumped and precache list updated.
10. **OTP field leak**: `core/ui/otp-input-field.tsx` consumes `--sx-*` but is a shared primitive — needs token re-pointing without breaking non-auth callers.
11. **Docs module islands** (`--docs-*`, `--com-*`, commercial.css 3,184 lines) — separate token islands with their own gradients/blur; classify as active product surfaces (docs portal). Scope decision needed: include commercial/docs shell in this migration or defer to follow-up (recommend: re-point brand marks + obvious Aurora hits, defer full docs reskin).

---

## 11. Pre-existing defects found (report-only candidates)

Recorded for `UI_UX_AUDIT_REPORT.md` at completion; not migration work unless migration touches them anyway:

- Topbar renders vault ThemeSwitcher (violation of its own contract) — will fix as part of Aurora eradication.
- `framer-motion` in devDependencies while imported at runtime.
- Duplicate `useIsMobile` (hooks + ui copies, 768px) vs shell 1024px branching.
- Dead Tailwind `edge`/`ws`/`sidebar` families; stale vitest coverage exclude (`src/core/ui/components/**` doesn't exist); Playwright `webServer` uses `npm run dev` in a pnpm repo; `proxy.ts` dead PUBLIC_PATHS.
- 18.5 MB Inter TTFs (54 files) served as TTF not WOFF2.
- OG/Twitter metadata scaffold placeholders (fixed in this migration as brand-label corrections).
- No route-level `loading.tsx`/`error.tsx` in `(auth)`.
