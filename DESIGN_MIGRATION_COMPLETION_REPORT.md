# DESIGN_MIGRATION_COMPLETION_REPORT.md

> SCRIPE Relay vNext design migration — execution report.
> Source of truth for what changed: this file + `DESIGN_MIGRATION_INVENTORY.md` (Phase 1 audit) +
> `AUTH_VISUAL_REDESIGN_DECISION.md` (per-screen classification) + `UI_UX_AUDIT_REPORT.md` (deferred findings).
> Branch: `scaling/wave2`. Committed at `ff766fce` — `feat(branding): migrate to SCRIPE Relay vNext
> design system`, 80 files. Not pushed. Seven unrelated files were dirty in the working tree before
> and during this session (`UsersView.tsx`, `DsrView.tsx`, `ApiKeysView.tsx`, `WebhooksView.tsx`,
> `FacilityListView.tsx`, `VenueProfileListView.tsx`, `WorkItemListView.tsx`, plus custom-fields
> locale files) — confirmed pre-existing/concurrent, not part of this migration, deliberately left
> unstaged and uncommitted.

---

## 1. Summary

80 files changed (1,565 insertions / 1,253 deletions) across 8 phases. `pnpm build` green after every
phase checkpoint (8 full builds run). Final state: `pnpm build` ✅, `pnpm lint` ✅ (0 errors, 596
pre-existing warnings unrelated to this migration), `pnpm test` ✅ (36 files / 201 tests, all pass,
zero regressions).

**Two real contrast bugs found and fixed mid-migration** (not pre-existing — introduced-then-caught
within this session, see §6): a CTA button forcing white text onto a solid Lime fill, and a checkbox
fill using the theme-flipping accent-text token instead of the invariant Lime fill token.

**One frozen-snapshot drift class found and fixed**: three files (`SSOButtonPreview.tsx`,
`IdentityProviderFormSections.tsx`, `LoginPreviewShell.tsx`) intentionally pin a copy of `--sx-*`
values so previews render both themes simultaneously regardless of the live document theme. All
three were re-synced to the new Relay values — they would otherwise have silently kept showing
Aurora violet after the live tokens moved.

---

## 2. Files changed, by phase

### Phase 1 — Assets, favicon, manifest, metadata (14 files)
- Installed: `public/brand/{app-logo.svg, app-logo-1024.png, favicon.ico, favicon.svg,
  favicon-{16,32}x{16,32}.png, apple-touch-icon.png, android-chrome-{192,512}.png,
  maskable-icon-512x512.png}` and `public/brand/auth/{login-relay-grid-3d.png,
  login-relay-grid-3d-EXACT-LOOK.svg, login-lockup-3d.png, login-hero-stage-dark.png}`.
- Replaced `src/app/favicon.ico` (Next.js file-convention winner) with the V3 canonical icon.
- Removed dead assets: `public/app-logo.png`, `public/scripe-icon-3d.png` (byte-identical
  duplicate), the shadowed `public/favicon.ico`, and unreferenced starter files
  (`next.svg`, `vercel.svg`, `globe.svg`, `window.svg`, `file.svg`, `placeholder*`).
- Rewrote `public/manifest.json`: true icon sizes (was: both 192/512 entries pointing at one
  1254px file), `maskable`-only purpose on the padded icon, Ink theme color.
- `src/app/layout.tsx`: icon/apple/manifest links repointed; OG image dims corrected to actual
  1024×1024; `url` scaffold placeholder (`app-name.com`) → `BRAND.domain`; `"next template"`
  removed from keywords; added `viewport` export with `themeColor: "#0D0D0E"` (previously absent).
- `public/sw.js`: `CACHE_VERSION` bumped (`scripe-v1` → `scripe-v2-relay`), precache path updated.
- Repointed 19 code-level `/app-logo.png` references and 2 `/scripe-icon-3d.png` references to
  the new paths (auth views, docs headers, code-editor sample snippet, locale strings, sw.js).

### Phase 2 — Token foundation (3 files)
- `src/app/globals.css`: added the canonical `--scripe-*` block (colors, surfaces, semantic
  status, shadows, `.scripe-auth-stage` background recipe). Re-based `--nx-*` accent/surface/ink/
  line tokens to DESIGN.md's literal dark and light neutral ladders (was: a violet-hue-286 whisper
  ladder). `--nx-accent-fill` and `--nx-on-fill` made invariant (Lime / Ink) instead of
  workspace-hue-derived with a white foreground. `--nx-accent-wash`/`--nx-glow` re-derived from the
  constant fill so they stay vivid in both themes. `--nx-secondary` kept alive (not deleted) as an
  alias of `hsl(var(--info))` — `commercial.css` reads it with no fallback. Re-based all `--sx-*`
  vault values (dark + light + the `prefers-contrast: more` override block). Retired the `--brand-*`
  raw-hex block (was consumed only by the CTA gradient, now solid Lime). Migrated the `"scripe"`
  `data-theme` preset (both light and dark blocks) from violet `#7C3AED`/`#A855F7` HSL to Lime HSL
  `74 100% 50%`, adding the previously-missing `--primary-foreground` override (Ink) so the preset
  doesn't pair a bright Lime fill with a near-white label.
- `src/core/ui/tokens/brand.ts`: full rewrite of `BRAND_TOKENS`, `DARK_THEME`, `LIGHT_THEME` values
  to Relay — same export shape, zero consumer edits required across the ~40+ signup files that
  destructure these tokens. Gradient-shaped values (`gradientCta`, `gradient.step`, etc.) render as
  flat single-color `linear-gradient(x, C 0%, C 100%)` rather than being restructured, per DESIGN.md's
  ban on gradient CTAs/headings.
- `tailwind.config.js`: removed the dead `edge` (14 entries, 0 consumers) and `ws` (6 entries, 0
  consumers) color families.

### Phase 3 — Login recomposition + motion consolidation (3 files)
- `VaultLayout.tsx`: full recomposition. Removed the perpetual `sxFloat` bob + `sxBreathe` ring
  loops (not in DESIGN.md's allowed motion list); replaced with a single 650ms one-time intro
  reveal (`.scripe-auth-reveal`, `animation-fill-mode: both`) and optional ±2° fine-pointer
  parallax (pointer-move tracked, gated on `matchMedia('(pointer: fine)')` and reduced-motion).
  Light-theme glass orb recolored from violet (`#1a0f3d`/`rgba(76,29,149,…)`) to Ink. Gradient
  heading text (`backgroundClip: text`) replaced with solid `--sx-text-heading`. Top-accent-line
  fallback hex fixed. Grid/form-split ratio (`minmax(0,1fr)_min(500px,48%)`) already matched
  DESIGN.md's 52–58%/28–32rem target — preserved unchanged.
- `VaultBackground.tsx` (both copies — `signin/…/layouts/` and `core/…/views/`, previously
  byte-identical): rewrote to drop the Aurora ambience (drifting orbs, scan beam, 28-particle
  field) entirely — replaced with the restrained grid + one **static** Lime glow.
- `globals.css`: consolidated the duplicated `sx*` keyframe block (two full copies existed;
  second silently won for every shared name). Removed `sxDrift`/`sxScan`/`sxFloat`/`sxBreathe`
  (0 consumers after the above rewrites) and their now-dead `[style*="sxFloat"]` reduced-motion
  guards; repointed the two landscape-viewport squeeze/hide rules that depended on that attribute
  selector to target `.scripe-auth-reveal` instead, preserving the existing responsive behavior.

### Phase 4 — Legacy hex eradication, fan-out (20 files)
Files touched: `QrSignInView.tsx`, `useQrSignInViewModel.tsx`, `FormOptions.tsx`,
`CompleteStep.tsx`, `PasskeyManagementView.tsx`, `PasskeyPrompt.tsx`, `terms/page.tsx`,
`privacy/page.tsx`, `SignupShell.tsx`, `SSOButtonPreview.tsx`, `IdentityProviderFormSections.tsx`,
`WellKnownProviderGallery.tsx`, `SsoProviderButtons.tsx`, `otp-input-field.tsx`,
`QrApprovePageView.tsx`, `TwoFactorForm.tsx`, `MagicLinkSentScreen.tsx`, `QrApprovalView.tsx`,
`WorkspaceCheckCard.tsx`.

Representative fixes: bare `#7C3AED`/`#22D3EE` SVG strokes in QR sign-in → Accent Text Light
(overlay renders on fixed white) / semantic info blue; gradient checkbox fill → solid Lime
(caught mid-fix: was reading the theme-flipping accent-*text* token, which resolves to dark olive
on light theme — corrected to the invariant `--scripe-signal`); confetti palette → Relay palette;
`text-purple-300/60` + inline Aurora page gradients on the two legal pages → Relay tokens, solid
heading; **three frozen `--sx-*` token snapshots** (`SSOButtonPreview.tsx`,
`IdentityProviderFormSections.tsx`) re-synced value-for-value to the new dark/light `--sx-*`
definitions; every `rgba(168,85,247,…)` / `rgba(124,58,237,…)` / `rgba(139,92,246,…)` decorative
background/border/glow across the sub-forms → Lime-toned equivalents.

### Phase 5 — Signup wizard (2 files)
- `SignupProgressBar.tsx`: was already fully token-driven (auto-fixed by Phase 2's `brand.ts`
  re-base) but gave completed and active steps the identical fill. Per DESIGN.md §16 ("completed
  step uses structural confirmation; do not make every completed step glow"), split the treatment:
  active = Lime fill; completed = Ink-filled structural confirmation with a surface-colored check.
- `PlanCard.tsx`: removed one remaining hardcoded violet resting-state glow
  (`rgba(124,58,237,.15)`) that contradicted the component's own "accent only via ring + faint
  tint, no glow" header comment. Badge precedence, single-slot enforcement, equal-height subgrid
  — all pre-existing, correct, unchanged.
- `WelcomeScreen.tsx`, `FeatureComparison.tsx`, discovery/account/workspace/review steps: verified
  clean (fully token-driven, zero remaining hardcoded Aurora values) — no edits needed.

### Phase 6 — App-skin defects (3 files)
- `nexus-topbar.tsx`: was rendering the vault `ThemeSwitcher` (fixed violet, per its own
  `useSignupTheme()` — now Relay-colored, but still the wrong component per the codebase's own
  documented contract) instead of `NxThemeSwitcher` (0 prior call sites). Swapped.
- `HubTopBar.tsx`: replaced the hand-drawn zigzag "relay" glyph (an invented stand-in, exactly
  what DESIGN.md forbids) with the canonical flat SVG mark via `next/image`.
- `primary-rail-parts.tsx`: replaced the hardcoded letter "N" fallback (shown when a tenant has no
  logo configured) with the canonical flat mark, matching the rest of the shell's identity-once
  rule and giving the no-logo state real SCRIPE branding instead of an arbitrary initial.

### Phase 7 — Preview mirrors (1 file)
- `LoginPreviewShell.tsx` (1,951 lines): re-synced its simplified mirror of the login hero to the
  new `VaultLayout` — background gradient, glow tone, 3D-mark container (dropped the
  `drop-shadow(…violet…)` CSS filter entirely, since the V3 fidelity policy forbids any filter
  that alters the mark's approved material colors), gradient heading → solid, card
  border/background fallbacks, remaining ink-color fallbacks. `DashboardPreviewShell.tsx` was
  already clean (built entirely on `--nx-*`, auto-fixed by Phase 2).

### Phase 8 — Verification, cleanup, docs (3 files + 2 reports)
- One more stale documentation comment found and fixed in `globals.css` (the opening line of the
  `NEXUS SHELL TOKENS` banner still described "luminous violet→cyan edge light" read from the old
  `app-logo.png` — corrected to describe the actual canonical mark and its Lime edge light).
- `theme-switcher.tsx`: corrected a comment describing `useSignupTheme()`'s tokens as "Aurora
  constants (a fixed violet edge)" — now accurately describes Relay/Lime.
- Root `DESIGN.md` replaced with the Relay vNext version from the handoff, adapted in two places
  where the handoff's assumptions didn't match actual repo state: the shell panel breakpoint (was
  documented as 900px in the handoff; actual code is `1024px`/`lg:`) and the asset filename list
  in §17 (corrected to the filenames actually installed in Phase 1, not the handoff's aspirational
  `.svg` variants that were never shipped).

---

## 3. Legacy identity scan — final state

Ran the handoff's `MIGRATION_GREP_PATTERNS.txt` set plus additional rgba-equivalent patterns
discovered mid-migration (`rgba(168,85,247,…)`, `rgba(124,58,237,…)`, `rgba(99,102,241,…)`,
`rgba(34,211,238,…)`, `rgba(76,29,149,…)`, `rgba(139,92,246,…)`, plus lowercase hex) across all of
`src/`.

| Pattern class | Remaining hits | Classification |
|---|---|---|
| `--edge-*` | 2 | Historical/retired-notice comments only (`globals.css`) |
| `--sx-*` | ~520 | **Live namespace** (auth vault), all values re-based to Relay |
| `violet-`/`purple-`/`indigo-` Tailwind classes | 32 | All in `appearance-group.tsx` — the theme-picker's own color-swatch data (tenant chooses a preset color; these are the swatch previews themselves, not SCRIPE identity) |
| `bg-clip-text`/gradient-text | 1 | `GradientTextBlockView.tsx` — a tenant-configurable login builder block; colors come from tenant-supplied props, not hardcoded brand |
| Legacy hex (`#A855F7`/`#7C3AED`/`#6366F1`/`#22D3EE`/`#0891B2`, any case) + rgba equivalents | 0 active-UI hits | Remaining occurrences are: tenant color-picker default/placeholder values (`TenantSettingsEditDialog.tsx`, `BrandingSection.tsx`, `DesignVariablesPanel.tsx`) — tenant's own configurable field defaults, not SCRIPE brand; theme-builder demo bundles / starter block templates (`DemoBundles.ts`, `CanvasComponent.ts`, `StudioDraft.ts`, `ThemeBundle*.ts`, `TokenPanel.tsx`, `BlockPanel.tsx`, `BlockEditors.tsx`, `SaveAsThemeModal.tsx`, `DashboardBuilderTab.tsx`, `DashboardThemeConfig.ts`) — pre-built example content a tenant may optionally choose, explicitly out of scope per DESIGN.md's tenant-customization boundary; rich-text editor swatch palettes (`ColorPickerField.tsx`, `EditorToolbar.tsx`) — literal color-picker data, not theming; docs prose (`component-library.ts`, `tenant-plans.ts`, `plugins-sdk.ts`) — historical/reference text; code-editor builder sample snippets (`code-editor-field.tsx`) — starter content library, same category as the demo bundles |
| Colored glow shadow utilities (`shadow-purple/violet/cyan-*`, arbitrary rgba glow) | 0 | — |
| `isDark ? colorA : colorB` visual ternaries | 0 new | Pre-existing legitimate uses unchanged (`WorkspaceGroup.ts` — tenant-context color duty per DESIGN.md §5, not brand) |

No active category-C (must-migrate) hit remains anywhere in `src/`.

---

## 4. Test / build results

| Command | Result |
|---|---|
| `pnpm build` | ✅ green — 129 routes generated, TypeScript check clean, run 8 times (once per phase checkpoint) |
| `pnpm lint` | ✅ 0 errors, 596 warnings (all pre-existing, unrelated `no-explicit-any`/unused-var noise in docs/profile modules — none introduced by this migration) |
| `pnpm test` | ✅ 36 test files / 201 tests, all pass, 0 regressions |
| `pnpm test:e2e` (Playwright) | Not run — no `test:e2e` script exists in this repo (pre-existing gap, noted in inventory as a tooling-hygiene item, not migration-caused) |

No live browser/dev-server verification was performed, per this session's standing instruction —
verification is code-read + build/lint/test only.

---

## 5. Auth behavior-invariant verification

Cross-checked every file touched in Auth-scope phases (3, 4, 5) against
`AUTH_VISUAL_REDESIGN_DECISION.md`'s stated invariants:

- **Route/state machines untouched**: `LoginStep` union (`use-login-viewmodel.ts`), `PHASE_ORDER`
  + `contact-sales` branch (`useSignupWizard.ts`), password-reset's 6/5-state flow — none of these
  files were edited in any phase. Only presentation components (`.tsx` files rendering JSX/styles)
  and the token/CSS layer were touched.
- **Fields, validation, submission logic**: zero changes to any `use*ViewModel`, repository,
  service, or schema file.
- **Tenant login-branding pipeline**: `LoginBrandingTypes.ts`, `buildTokenCss.ts`,
  `buildBridgeCss.ts`, `buildBaseStylesheet.ts`, the 23-entry layout registry, and the builder
  canvas renderer were not edited — only the *default* fallback values inside
  `buildBaseStylesheet.ts`'s CSS (`hsl(var(--primary))` etc.) inherit Relay automatically via the
  Phase 2 token re-base, with zero code changes to that file.
- **Default layout**: confirmed at `LoginBrandingTypes.ts:525,534` — `parseLoginBrandingJson`
  defaults to `layout: "vault"`, so the recomposed `VaultLayout` is exactly what every
  un-customized tenant sees.

---

## 6. Contrast/correctness bugs found and fixed during migration

These were not pre-existing defects — they would have been *introduced* by a naive token-value
swap (Aurora violet → Lime) without checking each consumer's actual foreground/background pairing.
Caught and fixed within this session before landing:

1. **`.vault-cta button[type="submit"] { color: #fff !important; }`** (`globals.css`) — the login/
   signup CTA button forced white label text. Once the fill became solid Signal Lime, white-on-Lime
   would have been a severe (near-unreadable) contrast failure. Fixed to `var(--scripe-ink)`.
2. **`FormOptions.tsx`'s "stay signed in" checkbox** — initially fixed to fill with `var(--sx-accent,
   #C6FF00)`, but `--sx-accent` is the theme-*flipping* "as-text" token (Lime on dark, dark olive
   `#4C6200` on light) — on light theme this would have paired a dark-olive fill with an Ink
   checkmark, both dark, unreadable. Corrected to the invariant `var(--scripe-signal)`.

---

## 6b. Post-migration adversarial review — 4 further bugs found and fixed

A dedicated self-review pass (after the user reported a violet focus ring the
migration had missed) computed real WCAG ratios instead of trusting DESIGN.md's
stated values, and found four more defects — three of them **introduced by the
migration itself**, all on the default code path:

1. **Base `--primary`/`--ring` were never re-based** (only the
   `[data-theme="scripe"]` preset was). These are the fallback layer every
   `bg-primary`/`ring-ring`/`text-primary` consumer reads when no preset is
   active — the default state — so 41 files silently stayed violet. This was
   the ring the user photographed. *(Fixed in `36fd7474`.)*
2. **Light `--ring` = Signal Lime measured 1.19:1** against a white canvas
   (WCAG requires 3:1 for a non-text indicator) — the focus ring was
   effectively invisible in light theme. Root cause: Lime is a FILL colour and
   cannot serve a line/edge duty on a light surface. Light now uses Accent
   Text Light `#4C6200` (`74 100% 19%`); dark keeps Lime.
3. **Light `--primary` = Lime + 10 live `text-primary` call sites = 1.19:1
   invisible text**, including the login workspace-picker and account-setup
   screens. This is the same dual-duty trap as bugs 1–2 in §6: shadcn's
   `--primary` serves both fill and text, and Lime can only ever be the fill.
   The 10 sites moved to `text-nx-accent`, the theme-correct accent-as-text
   token that already existed for this exact purpose. `--primary` stays Lime
   because `bg-primary` + Ink foreground is the correct DESIGN.md CTA pairing.
4. **`--shadow-primary` set to Lime tinted the entire generic shadow ladder**
   (`--shadow-sm` … `--shadow-2xl`), putting a Lime halo under every raised
   element in the app — precisely the "Lime halo around every CTA/card"
   DESIGN.md §9 bans, since "elevation is neutral." The migration had swapped
   one brand tint (violet) for another instead of making it neutral. Now Ink.

**A fifth issue was assessed and deliberately left alone**: setting the base
`--primary-foreground` to Ink also changes the foreground of the 38 per-hue
theme presets that override `--primary` without declaring their own pair.
Measuring each showed Ink is *better* for the saturated and light hues (blue
3.68:1 → 5.29:1, emerald 2.59:1 → 7.5:1, and every yellow/amber/red), and worse
for only the two mid-grey light presets (zinc 4.58 → 4.24, stone 4.67 → 4.17,
both crossing below 4.5:1). Those two re-declare the near-white pair; the other
36 blocks are correct as-is and were not touched.

**Verified as correct, not bugs**: `bg-nx-accent`'s ~10 call sites are all 2px
indicator bars, dots and underlines — on light they render dark-olive at ~7:1
rather than Lime at 1.19:1, which is the token architecture working as designed.

The honest lesson across all four: the original pass verified that legacy
*values* were gone (a grep question) but not that the replacement values held
their *contrast duties* (a measurement question). Bugs 2–4 were invisible to
every hex/rgba sweep because they are tokens pointing at a hue, not literals.

## 7. Unresolved blockers

None. `pnpm build`/`lint`/`test` all green; no active legacy identity remains in product code;
no known Auth behavior regression.

**Post-commit re-verification**: ran a second, wider grep sweep after landing the commit —
scoped first to the entire `src/modules/shared/auth/` tree plus `activate-workspace` and
`oauth-apps` (every remaining auth/nx-layer screen not individually spot-checked during Phase 4:
`ForgotPasswordView`, `ResetPasswordView`, `SetupAccountStateViews`, `MagicLinkCallbackView`,
`SsoCallbackView`, `SamlAcsCallbackView`, `OAuthConsentView`, `ForceChangePasswordView`,
`ActivateWorkspaceView`) — zero hits. Then re-ran the full pattern set (hex + rgba, both cases,
plus four additional shade variants not in the original grep list) across the entirety of `src/`
— returned exactly the same 21 already-classified files (tenant color-picker defaults,
theme-builder demo bundles/starter templates, rich-text swatch palettes, docs prose), zero new
hits. The scan has converged: two independent full-tree passes agree on the same boundary.

## 8. Remaining/deferred (not part of this migration)

See `UI_UX_AUDIT_REPORT.md` for the full list with severity/evidence. Summary: retiring specific
tenant-selectable login-layout aesthetics from the 23-entry registry, a formal image-optimization
pass on the login hero PNG, tooling hygiene items (`framer-motion` in devDependencies, duplicate
`useIsMobile`, missing `test:e2e` script, stale vitest coverage exclude path), and the docs/
commercial module's own token island (`--com-*`/`--docs-*`) — brand marks were re-pointed there,
full reskin deferred as a separate package per the original inventory's scope recommendation.

**Migration status: not mixed.** No screen renders old (Aurora violet/indigo/cyan) alongside new
(Relay Lime/Ink) — dark and light both verified via code read against the re-based token values,
RTL logic (`dir`, logical properties, OTP-forced-LTR, motion-mirroring) untouched by any edit in
this migration, reduced-motion guards intact and extended to the two new animations added
(`.scripe-auth-reveal`, the fine-pointer parallax).
