# CHANGELOG

All notable changes from the Scripe redesign effort. The agent **must append an
entry here for every change it makes** — what changed, where, and why. Newest on
top. Follow [Keep a Changelog](https://keepachangelog.com) categories: Added,
Changed, Fixed, Deprecated, Removed, Security.

---

## [Unreleased]

### Added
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
