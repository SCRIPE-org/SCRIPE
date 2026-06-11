# Scripe Auth — Design Handoff

This folder contains the complete design specification and reference prototypes
for the **Scripe authentication experience redesign**.

Your job: make the auth experience in `SCRIPE-Frontend` and `SCRIPE-Backend`
match these designs **exactly** — not approximately, exactly.

---

## Read these docs first — in this order

| # | File | What it covers |
|---|------|----------------|
| 1 | `rules.md` | Non-negotiable constraints. Read before touching a single token. |
| 2 | `design.md` | Full color palette + dark/light token maps. |
| 3 | `typography-spacing.md` | Type scale, spacing, radius, motion tokens. |
| 4 | `components.md` | Component catalog + styling conventions. |
| 5 | `platform-vs-tenant.md` | The two login surfaces and how they differ. |
| 6 | `auth-flow.md` | **Master spec.** Every screen, field, validation, state, transition. |
| 7 | `auth-states.md` | Complete UI state catalog. |
| 8 | `auth-methods.md` | What is implemented vs. what is missing — audit before building. |
| 9 | `tenant-signup.md` | Self-service "Create a workspace" wizard (7 steps). |
| 10 | `security-policy.md` | Rate limits, TTLs, lockouts, hashing requirements. |
| 11 | `accessibility.md` | WCAG AA, keyboard, screen reader, EN/AR RTL. |
| 12 | `responsive.md` | Breakpoints, touch, orientation, mobile keyboard. |
| 13 | `motion.md` | Animation system + `prefers-reduced-motion` contract. |
| 14 | `copy.md` | Exact microcopy and error strings in EN and AR. |
| 15 | `CHANGELOG.md` | Append an entry for every change you make. |
| 16 | `HANDOFF_PROMPT.md` | Full implementation checklist. Read after the above. |

---

## The reference prototypes — open these in a browser

There are two living, clickable HTML prototypes. Open them. Click through every
scenario. They are the **behavioral source of truth** — everything the docs
describe is shown here in action.

| File | What it shows |
|------|---------------|
| `Scripe Login.html` | **Platform login** — `login.scripe.app`. Username → direct; email → workspace picker; all auth method chips; signup wizard. |
| `Scripe Login - Tenant (acme).html` | **Tenant login** — `acme.scripe.app`. Scoped to one workspace; no picker; no create-workspace link; hero shows tenant name. |

Open the **Test accounts panel** (bottom-left of each prototype) to see every
test credential and the scenario it triggers. Use it to verify every case in
your implementation.

**Standalone offline copies** — if you need to share or run these without a
server, use the `(Standalone).html` variants (already bundled, no external
dependencies).

---

## Prototype → real codebase map

### Where the auth UI lives

```
SCRIPE-Frontend/src/modules/auth/signin/src/presentation/
├── views/
│   ├── LoginView.tsx                  ← Top-level view (orchestrator)
│   ├── TenantStatusView.tsx           ← Suspended / not-found tenant screens
│   ├── SsoCallbackView.tsx            ← OAuth OIDC callback
│   └── SamlAcsCallbackView.tsx        ← SAML ACS callback
├── components/
│   ├── CredentialsForm.tsx            ← Password login form (Step 1)
│   ├── TwoFactorForm.tsx              ← TOTP + backup codes (Step 2)
│   ├── WorkspacePicker.tsx            ← Multi-tenant picker (Step 2 alt)
│   ├── WorkspaceCard.tsx              ← Individual workspace row card
│   ├── PostCredentialWorkspaceSelector.tsx
│   ├── SsoProviderButtons.tsx         ← Google / Microsoft / Apple buttons
│   ├── LoginBranding.tsx              ← Logo, company name, hero block
│   ├── LoginFormRouter.tsx            ← Routes between login steps
│   ├── LoginLayoutRouter.tsx          ← Routes between the 22 layout variants
│   ├── LoginTopActions.tsx            ← Theme toggle + language toggle
│   ├── SlotRenderer.tsx               ← Renders custom branding slots
│   ├── ContentBlockRenderer.tsx       ← Slot content blocks
│   └── ProductionCanvasRenderer.tsx   ← Studio preview canvas
└── viewmodels/
    ├── use-login-viewmodel.ts         ← Primary login state machine
    ├── use2FAHandler.ts               ← TOTP / backup-code flow
    ├── useWorkspaceSelector.ts        ← Post-credential workspace selection
    ├── useWorkspaceDiscovery.ts       ← Email → workspace lookup
    ├── useTenantResolution.ts         ← Pre-auth domain → tenant branding
    ├── useLoginBrandingTokens.ts      ← CSS token injection from loginBrandingJson
    ├── useSsoProviders.ts             ← SSO provider list from tenant config
    └── usePreviewMode.ts              ← Studio live preview mode
```

### Prototype component → codebase file

| Prototype element | Real file |
|-------------------|-----------|
| VaultStage (full page shell) | `LoginView.tsx` + `LoginLayoutRouter.tsx` |
| VaultBackground (particles / aurora / scan beam) | Style additions inside the layout shell |
| VaultHero (left column: logo, headline, features, compliance) | `LoginBranding.tsx` (extend) |
| VaultCard (right column: the glass card) | `CredentialsForm.tsx` + `LoginFormRouter.tsx` |
| VaultLogoBlock (3D spinning S + rings) | `LoginBranding.tsx` (logo section) |
| SxToolbar (theme + lang toggles) | `LoginTopActions.tsx` |
| LoginScreen (credentials form) | `CredentialsForm.tsx` |
| TwoFactorScreen | `TwoFactorForm.tsx` |
| WorkspaceScreen | `WorkspacePicker.tsx` + `WorkspaceCard.tsx` |
| ForgotScreen | `SCRIPE-Frontend/src/modules/auth/password-reset/` |
| NewPasswordScreen (reset / change) | `password-reset/` + `change-password/` |
| DoneScreen | Redirect handled by `use-login-viewmodel.ts` |
| MagicSentScreen | ❌ Not yet implemented — see `auth-methods.md` |
| PhoneOtpScreen | ❌ Not yet implemented — see `auth-methods.md` |
| QR screen | ❌ Not yet implemented — see `auth-methods.md` |
| SignupWizard (7 steps) | ❌ Not yet implemented — see `tenant-signup.md` |
| VaultTestPanel (dev credentials) | Dev-only; do not ship in production |

### Auth pages in the Next.js router

```
SCRIPE-Frontend/src/app/(auth)/
├── login/page.tsx           ← Platform login  (mode=platform)
├── change-password/page.tsx ← Forced password change gate
├── forgot-password/page.tsx ← Request reset link
├── reset-password/page.tsx  ← Consume reset link, set new password
├── setup-account/page.tsx   ← First-time invite activation
├── sso/callback/            ← OIDC callback
└── sso/saml/                ← SAML ACS
```

Platform vs. tenant surface is resolved at runtime by `useTenantResolution()`
reading the subdomain/domain — **there is no separate tenant route file**. The
same `login/page.tsx` renders both surfaces; `window.SCRIPE_CONFIG` in the
prototype maps to the `branding` object returned by `useTenantResolution()`.

---

## The design system — where to make changes

### 1. Color tokens (Settings / Theme Provider)

The app's color system is driven by `src/core/settings/`. The Scripe palette
(defined in `design.md`) must become the **default values** in these files:

| File | What to change |
|------|----------------|
| `src/core/settings/defaults.ts` | Change `colorTheme: "blue"` → `"violet"` (or introduce a custom `"scripe"` palette entry). Change `darkBackgroundTheme: "slate"` → the deep-coffee dark background. |
| `src/core/settings/dom-applicator.ts` | Confirm `--custom-primary` and `--custom-secondary` CSS vars are wired. The `data-theme="violet"` attribute drives the primary color via Tailwind / shadcn tokens. |
| `src/app/globals.css` | Ensure the `[data-theme="violet"]` (or equivalent) CSS block sets `--primary` to `#7C3AED` and wires the full Scripe gradient for CTAs. |

**Rule (from `rules.md`):** These are the **defaults**, not hardcoded overrides.
The Customizer Studio and Branding Resolver must still be able to override them.
Never hardcode hex values in components — everything reads from the token layer.

### 2. Login-specific CSS tokens

The login page injects additional CSS variables via `useLoginBrandingTokens()`.
These control layout-specific measurements and are separate from the global theme:

```
--login-element-gap       gap between form elements
--login-input-height      height of all inputs and CTA button
--login-radius-button     border-radius for inputs and buttons
```

These are already consumed by `CredentialsForm.tsx`. The Vault layout will need
additional tokens for split-panel dimensions, background, and card glass
effect — add them here following the same pattern.

### 3. Fonts

The prototype uses **Geist** (body + UI) and **Geist Mono** (labels, codes,
eyebrows). Check `SCRIPE-Frontend/public/fonts/` and `src/app/fonts.css` —
if Geist is not already loaded locally, add it. **Do not substitute Inter or
any other typeface.**

For Arabic (`lang="ar"` / `dir="rtl"`), use **Cairo** — the prototype already
applies this and the codebase's `useI18n()` switches the `lang` attribute
automatically.

---

## What is already built — do not rebuild

| Feature | Files |
|---------|-------|
| Password login + validation | `CredentialsForm.tsx`, `use-login-viewmodel.ts`, `VALIDATION_SETS.LOGIN_FORM` in `validation.ts` |
| MFA — TOTP 6-digit auto-submit | `TwoFactorForm.tsx`, `use2FAHandler.ts` |
| MFA — backup codes (`XXXX-XXXX`) | `TwoFactorForm.tsx` `useBackupCode` toggle |
| Enterprise SSO (OIDC + SAML) | `SsoProviderButtons.tsx`, `SsoCallbackView.tsx`, `SamlAcsCallbackView.tsx` |
| Multi-tenant workspace picker | `WorkspacePicker.tsx`, `WorkspaceCard.tsx`, `useWorkspaceSelector.ts` |
| Forgot / reset password | `src/modules/auth/password-reset/` |
| Forced change-password gate | `src/app/(auth)/change-password/` |
| Account setup (invite activation) | `src/modules/auth/account-setup/` |
| Pre-auth tenant branding resolution | `useTenantResolution.ts` |
| CSS token injection from branding JSON | `useLoginBrandingTokens.ts` |
| 22 login layout variants | `LoginLayoutRouter.tsx`, `blocks/`, `layouts/` |
| Studio live preview | `usePreviewMode.ts`, `ProductionCanvasRenderer.tsx` |
| EN ↔ AR RTL, language toggle | `useI18n()`, `LoginTopActions.tsx` |
| Dark ↔ light theme toggle | `LoginTopActions.tsx`, `src/core/providers/theme-provider.tsx` |
| Tenant suspended / not-found views | `TenantStatusView.tsx` |
| Dynamic favicon + page title | `LoginView.tsx` (useEffect blocks) |

---

## What you must build

See `HANDOFF_PROMPT.md` §"What you must build / change" for the full list.
The critical gaps in brief:

1. **Design tokens end-to-end** — swap `colorTheme: "blue"` → Scripe violet/purple
   palette in `defaults.ts`; propagate through `globals.css`; verify both themes.
2. **"Vault" login layout** — the cinematic split layout shown in the prototype.
   Add it as a new layout variant in `LoginLayoutRouter.tsx` and wire it as the
   default. The prototype's `scripe-vault.jsx` is the visual reference.
3. **Ambient background** — particle canvas, aurora orbs, scan beam, grid overlay.
   Add as a sub-component of the Vault layout (not a global route wrapper).
4. **Brand gradient CTA** — primary button must use the
   `linear-gradient(180deg, #A855F7 0%, #7C3AED 40%, #4F46E5 75%, #3B82F6 100%)`
   gradient. Wire via the token layer, not hardcoded on the component.
5. **Missing auth method screens** — Magic link sent, Phone OTP entry, QR
   cross-device sign-in, Passkey/WebAuthn prompt. Only build UI for methods with
   a working backend endpoint. See `auth-methods.md` for the audit.
6. **Self-service signup wizard** — 7 steps: Plan → Account → Verify → Workspace
   → Payment/Trial → Provisioning → Welcome. Full spec in `tenant-signup.md`.
7. **All security controls** from `security-policy.md`.
8. **Accessibility + responsive pass** per `accessibility.md` + `responsive.md`.

---

## Critical rules — never break these

1. **Branding Resolver and Customizer Studio must keep working.** New palette =
   new defaults, not hardcoded overrides. See `rules.md`.
2. **Tenant isolation is server-side.** `BaseDbContext` global query filter
   enforces it. The client never decides which tenant a user belongs to.
3. **No hardcoded hex anywhere in components.** Every color reads from the token
   layer (`var(--primary)`, `tokens.accent`, etc.).
4. **Generic enumeration-safe errors everywhere.** Wrong password, unknown user,
   other-tenant user — all return the same message.
5. **`identifier` field must be `type="text"` with `inputmode="email"`.** Never
   `type="email"` — the browser blocks username submission on native validation.
   Already correct in `CredentialsForm.tsx`; do not regress it.
6. **`CHANGELOG.md` — append an entry for every change you make.**
7. **Build must be clean after every change.** Run `scripe build frontend` and
   `scripe build backend`. Zero errors before calling anything done.
8. **i18n for every string.** `t('key')` via `useI18n()` — no hardcoded English
   or Arabic in components. All new keys need both EN and AR entries and must
   pass `scripe validate-locales`.

---

## Verification

Use the reference prototypes as your ground truth:
- Open `Scripe Login.html` — step through every test account in the panel.
- Open `Scripe Login - Tenant (acme).html` — verify tenant-scoped behavior.
- Every scenario in the test panel must produce the same result in your
  implementation.
- See `platform-vs-tenant.md` §3 for the full 17-scenario matrix.

**Test credentials (password for all: `password`)**

| Identifier | What it tests |
|------------|---------------|
| `amir` (username) | Direct login (globally unique username) |
| `amir@acme.com` (email) | Direct login (email, 1 workspace) |
| `sam@example.com` (email) | Workspace picker (email, 3 workspaces) |
| `dana` (username) | 2FA required — TOTP: `123456`, backup: `ABCD-1234` |
| `pat` (username) | Account locked |
| `robin` (username) | Must change password |
| `nope@x.com` (email) | Unknown user → generic error; 5 attempts → rate-limited |

2FA code: `123456` · backup: `ABCD-1234` · phone OTP: `123456` · promo: `LAUNCH50`

---

## Assets

| File | What it is |
|------|-----------|
| `assets/scripe-icon-3d.png` | 3D render of the Scripe "S" mark — hero logo block |
| `assets/scripe-icon-app.png` | Flat app icon |
| `assets/scripe-lockup-dark.png` | Full wordmark lockup (dark background) |
| `assets/scripe-lockup-light.png` | Full wordmark lockup (light background) |
| `assets/scripe-lockup-tagline.png` | Wordmark with tagline |

Copy these into `SCRIPE-Frontend/public/` as needed. The 3D icon is the primary
hero visual; reference it via `/scripe-icon-3d.png`. Apply `mix-blend-mode: screen`
on the dark theme (the PNG's black background vanishes) and use a dark glass-orb
container behind it on the light theme — both techniques are shown in the
`VaultLogoBlock` component inside `scripe-vault.jsx`.
