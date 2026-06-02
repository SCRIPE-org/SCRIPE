# 🚀 Scripe Auth — Agent Handoff Prompt

---

## Your mission

You are implementing the **complete authentication experience** for **Scripe**, a
multi-tenant enterprise SaaS platform. You have been handed a full design system,
a behavioral specification, and a **live, clickable reference prototype** that
shows exactly what every screen looks like and how every scenario behaves.

Your job is to take what is in the `SCRIPE-Frontend` and `SCRIPE-Backend`
codebases and make the auth experience match the design — **exactly**. Not
approximately. Exactly.

---

## Before you write a single line of code

**Read the docs in this order. All of them. Don't skip.**

1. `rules.md` — the non-negotiable architecture rules. Read this first.
2. `design.md` — the color system and token directive.
3. `typography-spacing.md` — type scale, spacing, radius, motion tokens.
4. `components.md` — component catalog and styling conventions.
5. `platform-vs-tenant.md` — the two login surfaces and how they differ.
6. `auth-flow.md` — the MASTER spec. Every screen, field, validation, state, transition.
7. `auth-states.md` — every UI state and screen.
8. `auth-methods.md` — deep audit of what's implemented vs. missing.
9. `tenant-signup.md` — the self-service "Create a workspace" flow.
10. `security-policy.md` — the security numbers (rate limits, TTLs, lockouts, hashing).
11. `accessibility.md` — WCAG AA, keyboard, screen reader, EN/AR RTL.
12. `responsive.md` — breakpoints, touch, orientation, mobile keyboard.
13. `motion.md` — animation system and reduced-motion contract.
14. `copy.md` — exact microcopy and error messages in EN and AR.
15. `CHANGELOG.md` — append an entry for every change you make.

---

## The reference prototype — use it constantly

There are two living HTML prototypes. Open them in a browser. Click through every
scenario. They are the behavioral source of truth for everything the docs describe.

| File | What it shows |
| --- | --- |
| `Scripe Login.html` | **Platform login** — username→direct, email→workspace picker, all methods, create-workspace signup |
| `Scripe Login - Tenant (acme).html` | **Tenant login** — scoped to one workspace, no picker, no create-workspace |

Open the **Test accounts panel** (bottom-left of each prototype) — it lists every
test credential and what scenario each one triggers. Use it to verify every case.

---

## The two surfaces you are building

### Platform login (`login.scripe.app`)
The root login page for the whole Scripe platform.

- **Username** → globally unique → resolves directly to one account → direct sign-in.
- **Email** → unique per tenant → may belong to multiple workspaces:
  - 1 workspace → direct sign-in
  - Multiple workspaces → **workspace picker** (the user picks which to enter)
  - 0 workspaces / wrong password → generic `InvalidCredentials` (enumeration-safe)
- Shows **"Create a workspace"** → the self-service signup wizard.
- Shows all alternate sign-in methods as chips.
- `window.SCRIPE_CONFIG = { mode: 'platform' }`

### Tenant login (`acme.scripe.app`)
A tenant-subdomain login page scoped to exactly one workspace.

- Validates **only** against that tenant's user directory (enforced server-side by
  `BaseDbContext` global query filter `TenantId == CurrentTenantId`).
- Same email that shows a picker on the platform page → **direct** into this tenant.
- Email/username belonging to another workspace → `InvalidCredentials` (generic).
- **No workspace picker** (scope is fixed).
- **No "Create a workspace"** link.
- Hero reads "Sign in to {TenantName}" and shows tenant branding.
- `window.SCRIPE_CONFIG = { mode: 'tenant', tenantId, tenantName, tenantSub }`

---

## What is already built (don't rebuild it)

From `auth-methods.md` §9 — grounded in the real codebase:

| Feature | Status |
| --- | --- |
| Password login | ✅ implemented |
| MFA — TOTP authenticator app | ✅ implemented (`use2FAHandler`, `TwoFactorForm`) |
| MFA — backup codes | ✅ implemented (`useBackupCode` toggle, `XXXX-XXXX` format) |
| Enterprise SSO (OIDC + SAML) | ✅ implemented |
| Multi-tenant workspace selection | ✅ implemented |
| Password reset (email link) | ✅ implemented |
| Account setup (invited user) | ✅ implemented |
| Admin impersonation | ✅ implemented |
| Must-change-password gate | ✅ implemented |
| Passkey / WebAuthn | ❌ missing |
| Magic link | ❌ missing |
| Phone / SMS OTP | ❌ missing |
| QR cross-device sign-in | ❌ missing |

**Do not ship UI chips for missing methods unless the backend exists.**

---

## What you must build / change

### 1. Design system — rewire the Settings/Theme Provider
- Replace ALL existing color tokens with the Scripe palette from `design.md`.
- Delete the old palette. No old colors left behind.
- Map both **dark (default)** and **light** themes to the new tokens.
- Every component reads from the token layer — no hardcoded hex anywhere.

### 2. Platform login page
Implement exactly as shown in `Scripe Login.html`:
- Identifier field must be `type="text"` + `inputmode="email"` (NOT `type="email"` — that blocks username submit via native browser validation).
- Email → workspace discovery (`discoverWorkspaces`). Username → direct.
- Workspace picker with staggered card animation, subdomain display, suspended state.
- All auth methods as chips: Password, Passkey, Magic link, Phone OTP, QR, SSO.
- SSO provider buttons: Google, Microsoft, Apple.
- "Create a workspace" → signup wizard.
- EN + AR (RTL), dark + light, responsive (320px → ultrawide).

### 3. Tenant login page
Same Vault design, driven by `SCRIPE_CONFIG`:
- Tenant name + subdomain in hero.
- Scoped credential validation (one tenant only).
- No workspace picker, no create-workspace.
- All methods (minus create-workspace).

### 4. All auth screens
For every screen — implement all states: idle, focus, loading, error, success, empty, locked, rate-limited. No dead ends. Generic, enumeration-safe error messages always.

Screens to implement (see `auth-flow.md` §1 for the full spec of each):
- Sign in (credentials)
- Two-factor — TOTP (6-digit, auto-submit)
- Two-factor — backup codes (XXXX-XXXX, toggle)
- Workspace picker
- Forgot password
- Reset password (from link)
- Change password (forced)
- SSO/SAML callback
- Account setup (first-time invite)
- Magic-link sent ("check your email")
- Phone OTP entry
- QR sign-in (display + approve)
- Success / redirecting
- Tenant status (suspended/cancelled)

### 5. Signup wizard ("Create a workspace")
Seven steps (see `tenant-signup.md`):
Plan → Account → Verify email → Workspace (subdomain) → Payment/Trial → Provisioning → Welcome.
- Pull plan data from the live editions API (not hardcoded).
- Monthly/annual toggle with "save X%" on annual.
- Email availability check (debounced).
- Subdomain live availability + reserved-word validation.
- Promo code validation.
- Stripe self-service checkout for paid plans; Free skips payment.
- Enterprise → contact-sales route, not checkout.
- Provisioning with progress steps.
- Welcome with first-run onboarding checklist.

### 6. Security (non-negotiable)
See `security-policy.md` for the numbers. Every item below is required:
- Rate limiting per account + per IP (5 attempts → lockout, exponential backoff).
- Argon2id (or bcrypt ≥ cost 12) for passwords.
- Single-use, short-TTL tokens/codes (≤ 10 min) — stored as hashes.
- Constant-time comparison for all secrets.
- Generic errors everywhere — never reveal account existence.
- Session rotation on login, server-side revocable, idle + absolute timeout.
- HttpOnly + Secure + SameSite cookies for refresh tokens.
- 2FA: 5 verify attempts before factor lockout.

### 7. Accessibility + Responsive
- WCAG 2.1 AA. Keyboard-only operable. Screen-reader labels on everything.
- EN + AR RTL: logical CSS properties everywhere, code/OTP inputs stay LTR.
- Inputs: `box-sizing: border-box` — the RTL overflow bug class (see CHANGELOG).
- `prefers-reduced-motion` honored.
- Hit targets ≥ 44px. No horizontal scroll at 320px.

### 8. Animation
- Animated screen transitions (fade + rise, keyed on screen id).
- Staggered card/list entrances.
- Error shake on invalid submit.
- OTP digit pop on entry.
- Success check-draw on completion.
- Proper loading spinner (spinning ring, not static character).
- All with `prefers-reduced-motion` off-switch.

---

## Rules you must never break

1. **Read the real code first.** Cite files + line ranges before claiming anything.
2. **Tenant isolation is server-side.** The `BaseDbContext` query filter enforces it. The client never decides who belongs to which tenant.
3. **The Customizer Studio and Branding Resolver must keep working.** The redesign replaces defaults, not the mechanism. See `rules.md`.
4. **No hardcoded colors.** Everything from the token layer. No literal hex in components.
5. **Generic errors everywhere.** Wrong password, unknown user, other-tenant — all return the same message.
6. **No UI for missing backend.** Don't ship a passkey button if there's no passkey endpoint.
7. **Backward compatible.** Existing tenant customizations, sessions, and saved data must not break.
8. **i18n everything.** `t('key')` for all strings. No hardcoded English or Arabic in components.
9. **Append to `CHANGELOG.md`** for every change you make.
10. **When in doubt, flag it** — don't silently change security or architecture posture.

---

## Definition of done

Before calling anything done, confirm:

- [ ] Every auth screen implemented with all states (idle / focus / loading / error / success / empty / locked / rate-limited).
- [ ] Platform login: username→direct, email→workspace-picker working.
- [ ] Tenant login: validates only that tenant's users; no picker; no create-workspace.
- [ ] Design system tokens applied end-to-end; old palette deleted.
- [ ] Signup wizard (Plan → … → Welcome) functional.
- [ ] All security controls from `security-policy.md` implemented.
- [ ] Generic, enumeration-safe errors on every surface.
- [ ] EN + AR RTL verified on every screen; OTP/codes LTR; arrows mirrored.
- [ ] Keyboard-only pass on every screen (including RTL).
- [ ] Responsive at 320 / 375 / 768 / 1024 / 1440px, portrait + landscape.
- [ ] `prefers-reduced-motion` honored.
- [ ] Branding Resolver + Customizer Studio still functional.
- [ ] `CHANGELOG.md` updated.

---

## How to verify your work

Use the reference prototypes:
- `Scripe Login.html` + `Scripe Login - Tenant (acme).html`
- Open **Test accounts** panel for credentials.
- Every scenario in the panel must produce the same outcome in your implementation.
- See `platform-vs-tenant.md` §3 for the full 17-scenario matrix.

If something in the prototype doesn't match what the real codebase supports, **flag
it and surface the decision** — don't silently pick one.
