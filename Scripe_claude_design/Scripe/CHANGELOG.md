# CHANGELOG

All notable changes from the Scripe redesign effort. The agent **must append an
entry here for every change it makes** — what changed, where, and why. Newest on
top. Follow [Keep a Changelog](https://keepachangelog.com) categories: Added,
Changed, Fixed, Deprecated, Removed, Security.

---

## [Unreleased]

### Added

- **Implementation — Phase 2 (Full Auth Redesign) — `SCRIPE-Frontend` + `SCRIPE-Backend`:**

  *Frontend — Forms & Animations:* `globals.css` interaction keyframes (`sxShake`, `sxPop`,
  `sxRise`, `sxSpin1`, `sxCheck`) + `.sx-*` helper classes + `.vault-stage input` glass-field
  token overrides + reduced-motion guards. `CredentialsForm` Vault-native redesign (shake
  animation, Stay-signed-in checkbox, forgot-link inline, spinner CTA, `isPlatformMode` for
  Create-workspace link, `onMagicLinkRequest` callback, type="text"+inputMode="email").
  `TwoFactorForm` Vault token styling + spinner. `SsoProviderButtons` glass chip redesign.
  `ForgotPasswordView` + `ResetPasswordView` Vault surface (`--sx-*` tokens, VaultBackground,
  `sx-screen` entrance). `LoginFormRouter` threads `isPlatformMode`, wires `onMagicLinkRequest`,
  adds `magic-link-sent` step. `LoginView` passes `isPlatformMode={!tenantId}`.
  `MagicLinkSentScreen` (NEW) — check-email screen with 60s resend cooldown.
  `MagicLinkCallbackView` (NEW) — verification page (verifying/success/expired states).
  `useMagicLinkHandler` (NEW) — request + resend logic. `LoginStep` union extended to include
  `"magic-link-sent"`. Route `/auth/magic-link/page.tsx` (NEW).
  Locale keys added: `signInHeading`, `signInSubheading`, `signingIn`, `staySignedIn`,
  `createWorkspace`, `magicLink.*`, `twoFactor.autoSubmitHint` (EN + AR).

  *Frontend — Studio:* `LoginPreviewShell` vault case added (dark hero + glass card preview;
  replaces split-right fallthrough).

  *Backend:* `Admin.cs` + `AdminConfiguration.cs` — `MagicLinkTokenHash/Expiry` fields +
  index. `IAdminRepository` + `AdminRepository` — `GetByMagicLinkTokenHashAsync`. Commands
  `RequestMagicLinkLoginCommand` + `VerifyMagicLinkLoginCommand` + handlers. Controller
  `MagicLinkController` (`POST /auth/magic-link/request`, `POST /auth/magic-link/verify`).
  API endpoints + AuthService methods wired. EF migrations `AddMagicLinkToken` (SqlServer +
  Oracle + PostgreSql).

  *Verified:* `tsc --noEmit` zero errors; `dotnet build` zero errors; all 3 migrations OK.

  *Out of scope (later phases):* Phone OTP login, Passkey/WebAuthn, QR sign-in,
  self-service workspace signup wizard (Plan→Account→Verify→Workspace→Pay→Provision→Welcome).

- **Implementation — Phase 1 (Foundation) landed in `SCRIPE-Frontend`:**
  - **Scripe design tokens.** New `scripe` `colorTheme` (violet `#7C3AED` light /
    purple `#A855F7` dark) + `scripe` light/dark background themes, set as the app
    defaults in `src/core/settings/defaults.ts`. Added as **new** theme entries
    (`src/core/settings/types.ts`) so existing themes, the Branding Resolver, and
    Customizer Studio keep working — defaults, not hardcoded overrides (per
    `rules.md`). Brand tokens (`--brand-*`, `--brand-gradient`) + themed Vault
    surface tokens (`--sx-*`, dark default with `:root:not(.dark)` light override)
    and ambient keyframes (`sxDrift/sxScan/sxFloat/sxBreathe`) added to
    `src/app/globals.css`, all gated by `prefers-reduced-motion` /
    `[data-reduced-motion]`. Scripe swatch registered in the Customizer color
    pickers (`colors-subtab.tsx`, `DashboardBuilderTab.tsx`).
  - **Vault login layout.** New `vault` `LoginLayout` (cinematic split: ambient
    hero + glass card) — `VaultLayout.tsx` + `VaultBackground.tsx` (grid, drifting
    aurora orbs, scan beam, 28 seeded particles), registered in `LAYOUT_REGISTRY`
    and set as the default login layout (`LoginBrandingTypes.ts`). Reads only the
    `--sx-*`/`--login-*` token layer — no hardcoded hex in components. Studio
    branding panel + builder template + layout thumbnail wired for `vault`.
  - **Brand-gradient CTA.** Primary login button uses the brand gradient via a
    scoped `--sx-cta-gradient` rule (layered over `bg-primary`) — no change to the
    shared `CredentialsForm`.
  - **Assets / i18n.** `scripe-icon-3d.png` copied to `public/`; new EN+AR
    `auth.branding.vault.*` keys (secure badge + SOC2/HIPAA/ISO/GDPR compliance).
  - **Verified:** `tsc --noEmit` clean; `next build` succeeds (zero errors).
  - **Out of scope (later phases, backend-gated):** magic-link / phone-OTP / QR /
    passkey screens, the 7-step signup wizard, and `security-policy.md` controls —
    deferred because the audited backend endpoints don't exist yet (spec rule #6:
    no UI for missing backend). The Studio's `LoginPreviewShell` still renders the
    split-right preview for `vault` (falls through its default case) — full preview
    port is a follow-up. Pre-existing test `use-login-viewmodel.test.ts` fails due
    to an incomplete `@tanstack/react-query` mock (missing `useMutation`),
    unrelated to this change.
- `platform-vs-tenant.md`: explains the two login surfaces (platform vs tenant
  subdomain), the username→direct / email→workspace-picker / tenant→scoped-direct
  resolution (Codespaces-style), and which design to use per scenario.
- `motion.md`: motion & animation system (tokens, per-interaction catalog,
  reduced-motion contract).
- `copy.md`: microcopy + enumeration-safe error catalog (EN + AR).
- `Scripe Login - Tenant (acme).html`: tenant-scoped login surface (no
  create-workspace, tenant hero, scoped resolution) via `window.SCRIPE_CONFIG`.
- Prototype motion: animated screen transitions, card/list staggered entrances,
  error shake, success check-draw, OTP digit pop, button loading spinner.
- Engine: username (global) vs email (per-tenant, multi-workspace) resolution +
  tenant-scope mode, matching the real `discoverWorkspaces` / `WorkspaceInfo` shape.
- Design & handoff docs: `README.md`, `design.md`, `rules.md`, `auth-methods.md`,
  `auth-flow.md`, `auth-states.md`, `tenant-signup.md`, `security-policy.md`,
  `components.md`, `typography-spacing.md`, `accessibility.md`, this `CHANGELOG.md`.
- `auth-methods.md` §9: code-grounded audit of the real `SCRIPE-Frontend` auth
  module (implemented methods, missing methods, prototype↔backend mismatch).
- `auth-flow.md`: master spec — every screen, field, validation, state, scenario.
- `tenant-signup.md`: self-service "Create a workspace" onboarding blueprint +
  plan selection, grounded in the editions/entitlements model (net-new flow —
  tenants are currently admin-created only).
- `auth-methods.md` §10: full catalog of every enterprise auth method (knowledge,
  OTP, passkeys/WebAuthn, federated/SSO, recovery, adaptive/risk) with status.
- `responsive.md`: responsiveness & adaptiveness spec (breakpoints, per-screen
  behavior, touch, orientation, mobile keyboard, `prefers-*`).
- Prototype: all alternate sign-in methods now have working sub-flows — magic link
  ("check your email" + resend), passkey (simulated prompt → success), phone OTP
  (code entry → verify), QR (simulate scan → success), SSO (workspace identifier
  → continue) — all on the Vault design.
- `Scripe Auth.html` + `scripe-auth-engine/forms/screens/signup/app.jsx`: a live,
  testable interactive prototype of the full auth flow against an in-memory mock
  backend (login, validation, generic errors, rate-limit lockout, 2FA TOTP +
  backup codes, workspace selection, forgot/reset/change password, signup wizard
  with plan picker). Includes a dev Test-accounts panel.
  *(Superseded: the live prototype now lives directly in `Scripe Login.html` on
  the real Vault design; the separate `Scripe Auth.html` was removed.)*

### Fixed
- **Login identifier field was `type="email"`** — the browser blocked form submit
  whenever a user typed a *username* (fails native email constraint). Changed to
  `type="text"` + `inputmode="email"`. This was a real, shippable bug.
- Scripe login: password show/hide appeared broken — the seed password value was
  literal bullet characters, so "show" revealed identical-looking bullets. Seed
  values for email/password are now empty; show/hide reveals real text.
- Scripe login (prototype): Arabic/RTL auth fields overflowed off the left edge —
  inputs were missing `box-sizing: border-box`, so `width:100%` + padding exceeded
  the container. Added `box-sizing` and switched trailing padding to logical
  `padding-inline-end`.

### Notes
- Confirmed: **MFA (TOTP authenticator app + backup codes)** already exists in the
  backend/frontend (`use2FAHandler`, `TwoFactorForm`, `verify2FA`). No new method
  needed for that request — extend with enrollment/management UI if desired.

---

<!--
Template for new entries:

## [x.y.z] - YYYY-MM-DD
### Added / Changed / Fixed / Security
- <what> — <where: file/module> — <why>
-->
