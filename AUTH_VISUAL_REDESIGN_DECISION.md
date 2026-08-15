# AUTH_VISUAL_REDESIGN_DECISION.md

> Required pre-implementation artifact per `AUTH_REDESIGN_DECISION_FRAMEWORK.md`.
> Classifies every auth/onboarding surface that ACTUALLY exists in `SCRIPE-Frontend`.
> Classifications: **RESKIN** (keep structure, migrate tokens/assets) · **RECOMPOSE** (targeted visual recomposition) · **MOTION** (motion reauthor) · **REPORT** (report-only, not authorized).
> A surface may carry more than one label (e.g. RECOMPOSE + MOTION).
> Universal behavior invariants (apply to every row): routes/route semantics, providers, fields + semantic order, validation, submission behavior, auth state machine (`use-login-viewmodel.ts` LoginStep union, `useSignupWizard.ts` PHASE_ORDER + branching, `useForgotPasswordViewModel.ts` states), workspace/onboarding business logic, plan/billing rules, APIs, permissions — all unchanged.

---

## Global decisions

1. **Canonical assets**: 3D mark = `/brand/auth/login-relay-grid-3d.png` (exact V3 PNG, 1254×1254, never upscaled, `object-fit: contain`, container-only animation). Flat mark = `/brand/app-logo.svg`. No CSS-rebuilt logos, no legacy `scripe-icon-3d.png`.
2. **Token strategy for auth**: `--sx-*` values re-based to Relay (Ink/Void stage, Lime signal, neutral fields) as a compatibility layer; recomposed surfaces move to `--scripe-*` directly. No new `--sx-*` consumers.
3. **Motion strategy**: consolidate the duplicated `sx*` keyframe blocks in `globals.css` first. Keep brand-neutral state motion (`sxScreenIn/sxRise/sxPop/sxShake/sxCheck/sxSpin1`, signup framer slides/staggers). Retire Aurora ambience (`sxDrift` orbs, `sxScan` beam, 28-particle field, `sxBreathe` rings) — replaced by one restrained Relay stage treatment. Reduced-motion dual guard preserved.
4. **Tenant login-branding system is product logic**: the 23-layout registry, builder canvas mode, `--login-*` runtime token pipeline, and studio previews keep working unchanged. We change *code defaults + the default vault presentation*, never the customization capability.

---

## Screen-by-screen decisions

### 1. `/login` — default Vault experience (`LoginView` → `LoginLayoutRouter` → `VaultLayout`)

| | |
|---|---|
| Current structure | Asymmetric split `lg:grid-cols-[1fr_min(500px,48%)]`: left hero (wordmark, 280×280 floating 3D "S" PNG in purple glass orb, gradient headline, feature chips, compliance footer), right glass form card with purple top accent line. `VaultBackground`: aurora orbs + scan beam + 28 particles + masked grid. |
| Identity coupling | **Maximal.** Aurora gradients, purple orb, violet glass, `--sx-cta-gradient`, old AI-render logo with blend/filter/mask hacks, aurora ambience animation. |
| Decision | **RECOMPOSE + MOTION** |
| Why | Structure visibly encodes Aurora; old logo asset itself is retired; ambience animation is built from retired colors — token swap cannot save it (framework §"Decision standard": brand-encoded structure + asset conflict + old-brand animation). |
| Presentation plan | Cinematic Relay brand stage ~52–58% (Ink/Void bg + restrained Lime environmental light per `.scripe-auth-stage` recipe), protected `login-relay-grid-3d.png` as single hero object (~650ms opacity/translate/scale intro, optional ±2° fine-pointer parallax, optional one-time light sweep), calm solid form panel 28–32rem, Lime/Ink primary submit, neutral providers. Mobile: form-first, compact top brand moment, `min-height:100dvh`. RTL: spatial mirror, logo artwork never mirrored. Reduced motion: static. |
| Behavior invariants | `LoginStep` machine (credentials/two-factor/workspace-selection/magic-link-request/magic-link-sent/phone-otp/passkey/qr-login) untouched; all forms keep fields/validation/submission; tenant layout selection + builder mode untouched; safe-mode banner, tenant suspended/not-found routing unchanged. |
| Assets | `login-relay-grid-3d.png` (primary), `app-logo.svg` (compact/mobile), optional `login-hero-stage-dark.png` if full-scene stage chosen. |

### 2. Login sub-forms (CredentialsForm, TwoFactorForm, PhoneOtpForm, PasskeyPrompt, MagicLinkRequestForm, MagicLinkSentScreen, SsoProviderButtons, WorkspaceSelection cards)

- Decision: **RESKIN** (inside the recomposed panel).
- Why: composition is sound, identity lives in `--sx-*` values + `.vault-cta` gradient. Keep `.sx-shake` error, `.sx-spin1` spinners, `sxPop` success (brand-neutral).
- Invariants: field sets, semantic order, OTP forced-LTR rules, error semantics, provider list rendering.

### 3. QR sign-in (`QrSignInView`, `useQrSignInViewModel`) + `/qr-approve` (`QrApprovalView`)

- Decision: **RESKIN** + legacy-hex eradication (bare `#7C3AED`, `#22D3EE` in view + viewmodel QR styling).
- Motion: keep `sxPop`/`sxCheck` approve/reject states.
- Invariants: QR generation/polling/approval logic untouched (hex changes limited to presentation color values fed to the QR renderer).

### 4. `/magic-link` callback (`MagicLinkCallbackView`)

- Decision: **RESKIN**. Card → verifying spinner → success pop is sound and brand-neutral.

### 5. `/sso/callback` + `/sso/saml/callback` (15-line spinner views)

- Decision: **RESKIN** (trivial — spinner + surface tokens only).

### 6. Other 22 registry layouts (split-left/right, centered, glass-morphism, gradient-wave, …) + builder canvas renderer + `GradientTextBlockView`

- Decision: **RESKIN defaults only / REPORT for structure.**
- Why: these are tenant-configurable products; their colors/images come from tenant DB JSON via `--login-*`. We update code-side *default* values (fallback surfaces, default overlays) to Relay and leave the layouts' structural variety alone. Glassmorphism/gradient options chosen BY a tenant are tenant data, not SCRIPE brand identity; retiring those options is a product decision → `UI_UX_AUDIT_REPORT.md`.
- Verified line-level: default layout is `"vault"` (`LoginBrandingTypes.ts:525,534` — recomposed VaultLayout is what un-customized tenants see); alternate layouts consume `var(--login-x, hsl(var(--shadcn-x)))` fallback chains (e.g. `GlassMorphismLayout.tsx:30-52`), so the Relay re-base of shadcn/nx defaults reaches them automatically with zero per-layout edits; `buildTokenCss.ts` is a pure tenant-value mapper (nothing brand-coded); `buildBaseStylesheet.ts` fallbacks (`hsl(var(--primary))` CTA etc.) inherit Relay via the same re-base.
- Invariants: `LoginBrandingTypes.ts` TOKEN_TO_CSS_VAR contract, layout registry keys (23 verified in `layouts/index.ts:38-62`), builder schema — untouched.

### 7. `/signup` wizard shell (`SignupWizard` + `SignupShell` + `SignupProgressBar` + `ResumeSignupModal`)

| | |
|---|---|
| Current structure | Sticky 56px header (logo + theme toggle + sign-in link), animated sticky progress band, phase stage with framer direction-aware slides, footer. Styled from JS Aurora tokens (`gradientPage` backgrounds, violet accents) + `backdrop-blur` header, hard-coded `rgba` header surfaces in `isDark` branches. |
| Identity coupling | High in *values* (JS Aurora palette everywhere), moderate in *structure* (shell itself is a sane quiet wizard). |
| Decision | **RESKIN shell + targeted RECOMPOSE of progress treatment** |
| Why | Shell structure survives token re-base; progress band/step nodes carry Aurora step-gradient (`gradient.step`) and glow treatment → restyle to Lime current-step / structural completed-step per DESIGN.md §16. Header `isDark` rgba branches → tokens. |
| Motion | Keep framer slides/staggers (brand-neutral, RTL-mirrored, reduced-motion aware). No new orchestrated page-load animation on product form steps. |
| Invariants | `PHASE_ORDER` (welcome → discovery → plan → account → verification → workspace → review → provisioning → complete), `contact-sales` branch rule, resume persistence, subdomain/OTP/provisioning logic. |

### 8. Signup `welcome` (WelcomeScreen + TrustRow + LogoMarquee)

- Decision: **RECOMPOSE (quiet).** First/landing screen may carry the one small 3D brand moment allowed by DESIGN.md §16; hero copy scale per type ramp; Aurora gradient page bg → Relay canvas. Keep stagger reveal.
- Invariants: CTAs, loading/error/retry props, marquee data source.

### 9. Signup `discovery` (DiscoveryStage, OptionGrid, QuestionPanel, ProfilePreview, ProgressDots)

- Decision: **RESKIN.** Adaptive-question flow + spring slides are brand-neutral; only tile/dot/chip colors move to Relay (selected tile = one committed Lime treatment).
- Invariants: `onboardingFlow.ts` adaptive graph, question data, skip/branch eligibility.

### 10. Signup `plan` (PlansStage, PlanCard, PlanGrid, FeatureComparison, BillingCycleToggle, IndustrySwitch, RegionLine) + `contact-sales`

- Decision: **RESKIN.** Equal-height card grid + one-badge rule already match DESIGN.md. `planCard` violet gradient fill → matte surface + committed selected treatment; recommended badge → Lime/Ink. FeatureComparison legacy hexes → tokens. Keep `whileHover` lift (reduced-motion aware).
- Invariants: plan data, pricing/currency/geo logic, badge precedence rule, checkoutMode branching.

### 11. Signup `account` / `verification` / `workspace` / `review` steps

- Decision: **RESKIN.** Dense form steps; structure independent of identity. PasswordStrengthMeter → semantic ramp tokens.
- Invariants: fields, semantic order, validation (zod schemas), OTP behavior, subdomain checks, review edit-links.

### 12. Signup `provisioning` + `complete` (ProvisioningStep, CompleteStep) and `/signup/complete|finalize` (SignupFinalizeScreen)

- Decision: **RESKIN + MOTION (values).** Staged checklist/progressbar semantics keep; confetti palette (Aurora array) → Relay palette (Lime/Mineral/Graphite), `sxCompletePulse` halo → Lime at low alpha; FinalizeScreen glass/gradient hits → matte Relay; success/error branches keep.
- Invariants: provisioning polling, finalize phases (`success`/`direct_success`/errors), redirects.

### 13. `/forgot-password` (6-state) + `/reset-password` (5-state) (password-reset module + core `VaultBackground` copy)

- Decision: **RESKIN + MOTION.** State-machine screens with sound composition; Aurora ambience comes from the duplicated `VaultBackground` → replace with the same Relay stage treatment as login (both copies together). Keep step counter, `sx-caret-blink`, success pop.
- Invariants: method selection, OTP, workspace check cards, password validation, all 6/5 states.

### 14. `/setup-account` (SetupAccountView + SetupAccountStateViews)

- Decision: **RESKIN.** Loading/invalid/success/error state views keep structure; tokens + `/app-logo.png` → flat Relay mark.
- Invariants: invite-token validation, password rules, state routing.

### 15. `/change-password` (forced) — nx layer

- Decision: **RESKIN via app-skin phase** (inherits Relay automatically once nx tokens re-based). Verify only.

### 16. `/authorize` (OAuth consent) + `/not-authorized` — nx layer

- Decision: **RESKIN via app-skin phase.** Verify Lime primary + neutral surfaces.

### 17. `/hub` (workspace picker) + `/activate-workspace` — nx layer

- Decision: **RESKIN via app-skin phase.** Workspace tiles keep per-workspace `accentColor` — that is tenant CONTEXT, explicitly allowed. HubTopBar inline SVG glyph → canonical flat mark. Global chrome (search, buttons, header) stops following workspace hue.
- Invariants: workspace listing/selection/activation logic, pin ordering.

### 18. Tenant status views (`TenantSuspendedView`, `TenantNotFoundView`)

- Decision: **RESKIN.** Replace `/app-logo.png`, re-token surfaces.

### 19. `/terms` + `/privacy`

- Decision: **RESKIN.** Inline Aurora page gradients, `text-purple-300/60`, inline gradient text at L66 → Relay tokens, solid headings. Content/copy untouched.

### 20. `/studio-preview` (`LoginPreviewShell`, 1,951 lines) + `/dashboard-preview` (`DashboardPreviewShell`)

- Decision: **RESKIN (mirror maintenance).** Not a user-facing auth screen; it must faithfully mirror whatever login/dashboard defaults become, or the Customizer Studio lies. Update its default-preview rendering (incl. `scripe-icon-3d.png` reference and purple glow blocks) to the new defaults after login/app skin land.
- Invariants: postMessage contract with Studio, preview schema.

### 21. Passkey management (`PasskeyManagementView`, auth core; 22 `--sx-*` refs)

- Decision: **RESKIN.** Also normalize its `var(--sx-accent,#hex)` fallbacks to Relay values.

### 22. Auth-adjacent shared primitive: `core/ui/otp-input-field.tsx` (10 `--sx-*` refs)

- Decision: **RESKIN** — re-point to `--scripe-*` (or nx alias) so a shared primitive stops depending on the auth vault namespace.

### 23. Admin identity module using vault tokens (`SSOButtonPreview.tsx` 54 refs, `IdentityProviderFormSections.tsx` 11, `WellKnownProviderGallery.tsx`)

- Decision: **RESKIN via app-skin phase** (these are authenticated-product admin screens, not auth; they just borrowed `--sx-*`). Migrate to product tokens; legacy hexes eradicated.

---

## REPORT-ONLY findings routed to UI_UX_AUDIT_REPORT.md

(Discovered during audit; require product/UX/logic decisions — NOT implemented in this migration.)

1. Whether tenant-selectable login layout options that structurally embody retired identity styles (e.g. `glass-morphism`, `gradient-wave`) should be redesigned/retired from the registry — product catalog decision.
2. Dead `PUBLIC_PATHS` entries (`/register`, `/verify-email`) in `src/proxy.ts` and missing `(auth)` route-level `loading.tsx`/`error.tsx` — flow/infra decisions.
3. Signup progress bar renders for 4 phases but the stepper defines 5 nodes (plan node never shows the bar) — flow-presentation logic question.
4. `LogoImg` `onError` hides the element leaving a layout hole — error-handling behavior.
5. Login page LCP = 1.2 MB unoptimized PNG (will improve incidentally via new assets, but a formal image-optimization pass — `next/image` sizes, priority strategy — is product perf work).
6. `framer-motion` misplacement in devDependencies; duplicate `useIsMobile`; Playwright `npm run dev`; stale vitest coverage exclude — tooling hygiene.
7. 18.5 MB TTF font payload (Inter ×54) — perf initiative.
8. Docs/commercial module (`--com-*`, `--docs-*` islands) full reskin — separate migration package.
