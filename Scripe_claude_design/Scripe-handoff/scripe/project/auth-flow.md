# auth-flow.md — Master Auth Flow Spec (every screen, state, validation, scenario)

**To the agent:** This is the **authoritative blueprint** for the entire auth
experience. If something about a screen, field, validation, error, or transition
isn't here, treat it as a gap to fill — **nothing should be left to guess.** Pair
with: `auth-states.md` (state catalog), `tenant-signup.md` (signup), `components.md`
(how to build), `design.md` + `typography-spacing.md` (look), `security-policy.md`
(numbers), `accessibility.md` (a11y/RTL).

**Color contract (applies to every screen):** background = theme `bg/bgGrad`;
card = `cardBg` + `cardBorder`; primary CTA = **brand gradient**; focus ring =
brand violet; error = `destructive`; success dot = green; muted text = `textMute`.
All values come from the token layer — see `design.md`. **No hardcoded color.**

---

## 0. The whole map

```
                         ┌─────────────────┐
   /login  ───────────►  │  CREDENTIALS    │
                         └──────┬──────────┘
            invalid ◄──── validate (client) ──── submit
                                │  POST /login
        ┌───────────────────────┼─────────────────────────┐
        ▼                       ▼                          ▼
  WorkspaceSelection      TwoFactorRequired           Success
  (multi-tenant)          (TOTP / backup)             (session)
        │                       │                          │
        └────────► re-login w/ tenantId ──► 2FA ──► Success ┘
                                                          │
                                              mustChangePassword?
                                              ├ yes → /change-password
                                              └ no  → redirectPath

   /login "Create a workspace" ───► tenant-signup wizard (tenant-signup.md)
   /login "Forgot password?"   ───► /forgot-password ─► email ─► /reset-password
   SSO button                  ───► IdP ─► /sso/callback ─► Success
   first-time invite           ───► /account-setup
```

---

## 1. Screens & exact field/behavior spec

### 1.1 Sign in — credentials
- **Fields:** `identifier` (email or username), `password` (show/hide), "Stay
  signed in" checkbox, "Forgot password?" link, SSO buttons, "Create a workspace".
- **Identifier field MUST be `type="text"`** (with `inputmode="email"`), NOT
  `type="email"` — it accepts usernames too, and `type="email"` makes the browser
  block submit on a valid username. (This was a real bug; see CHANGELOG.)
- **Identity resolution (see `platform-vs-tenant.md`):**
  - **Username** (globally unique) → resolve directly → one account.
  - **Email** (unique per tenant) → `discoverWorkspaces(email)`: 0 → generic error,
    1 → direct, >1 → **workspace picker** (Codespaces-style).
  - **Tenant surface** (`acme.scripe.app`): identifier resolved *within that tenant*
    only → always direct, no picker, no "Create a workspace".
- **Validation (live, matches `VALIDATION_SETS.LOGIN_FORM`):**
  - identifier: `required` + `emailOrUsername`.
  - password: `required`.
  - CTA disabled until form valid (`isFormValid`).
- **On submit:** disable inputs, CTA spinner. Call login.
- **Outcomes:**
  - 200 → set session → `mustChangePassword ? /change-password : redirectPath`.
  - `TwoFactorRequiredError` → go to 2FA step.
  - `WorkspaceSelectionRequiredError` → go to workspace selection.
  - 401/invalid → **generic** error: "Incorrect email or password." (never reveal
    which). Clear password, keep identifier, focus password.
  - Locked/rate-limited → "Too many attempts. Try again in N min." (no counts).
  - Tenant suspended/cancelled/not-found → `TenantStatusView` with reason.
  - Network/500 → "Something went wrong. Please try again." + retry.

### 1.2 Two-factor (TOTP) — exists
- **Input:** 6-digit OTP (`InputOTP`, 3+3, `dir="ltr"`), auto-submit on complete.
- **Toggle:** "Use a backup code" → `XXXX-XXXX` mono input; "Use authenticator" to
  switch back.
- **Back:** "Back to login" (resets step).
- **Outcomes:** valid → success/redirect; invalid → generic "Invalid code,"
  inputs cleared; too many → lock factor, force re-login; expired session → restart.

### 1.3 Workspace selection (multi-tenant) — exists
- **Only on the platform surface, only when an EMAIL maps to >1 workspace.**
- Cards: logo, tenant name, subdomain, disabled/suspended reason. Keyboard-selectable.
- Select → re-call login with `tenantId` (may then require 2FA).
- States: loading, empty (no workspaces), all-disabled, back to credentials.
- A **username** or a **single-workspace email** skips this screen entirely.

### 1.4 Forgot password — exists
- Field: email. Always respond enumeration-safe: "If an account exists, we've sent
  reset instructions." Resend cooldown. Note self-service-unavailable fallback
  (contact admin) already in copy.

### 1.5 Reset password — exists
- From email link (`?otp=` / legacy `?token=`). Fields: new password (strength
  meter) + confirm. Validate token validity (expired/used → error + restart).
  Rules from `PASSWORD_CHANGE_FORM` / `passwordStrength` + `security-policy.md`.

### 1.6 Change password (forced) — exists
- When `mustChangePassword`. currentPassword + newPassword + confirm. Block reuse.

### 1.7 SSO / SAML callback — exists
- Loading → success (session) or error (denied, mismatch, expired). Per-tenant IdP.

### 1.8 Account setup (first-time invite) — exists
- Activate invited account: set password / accept, then sign in.

### 1.9 Create a workspace (signup) — NEW
- Full flow in `tenant-signup.md` (plan → account → verify → workspace → pay/trial
  → provision → welcome). Every step gets the same state/validation rigor below.

---

## 2. Validation rules (grounded in `core/common/validation.ts`)

Reuse the existing validators; don't write new regexes ad hoc.

| Field | Rules |
| --- | --- |
| identifier (login) | `required`, `emailOrUsername` |
| email (signup/reset) | `required`, `email`; block disposable if policy |
| username | `required`, `username` |
| firstName / lastName | `required`, `name`, `minLength(2)`, `maxLength(50)` |
| password (new) | `required`, `passwordStrength` (min 12 default — `security-policy.md`); strength meter; block breached |
| confirmPassword | `required`, must equal password |
| phone | `required`, `phone` (only if SMS factor exists) |
| termsAccepted | must be `true` |
| OTP / 2FA code | 6 digits, numeric |
| backup code | `XXXX-XXXX` format |
| subdomain (signup) | format + reserved-word + **live availability** check |
| promo code (signup) | validate via promotions (valid/expired/limit/first-time) |

**Validation behavior:** validate on blur + on submit; show inline message under
the field tied via `aria-describedby`; clear on edit; never block typing; never
leak which identifier exists. Submit is disabled while invalid or in-flight.

---

## 3. Per-state visual spec (what each state looks like)

For **every** screen, define all of these (see `auth-states.md` for the catalog):

- **Idle:** clean, first field autofocused (RTL-aware).
- **Focus:** brand focus ring + brand border on the field.
- **Invalid (field):** destructive border + icon + message below.
- **Loading:** inputs disabled, CTA shows spinner + label ("Signing in…"),
  no double-submit.
- **Form error:** banner at top of form, `role="alert"`, destructive tint, generic
  copy, dismissible-on-edit.
- **Success:** brief success toast, then transition/redirect.
- **Disabled CTA:** reduced opacity, not focusable as active.
- **Empty/not-found:** explanatory state with a way forward.
- **Locked / rate-limited:** friendly countdown, no attempt counts.

---

## 4. Scenario matrix (handle ALL — per method)

**Password:** wrong password; unknown user (generic); unverified email; locked
account; rate-limited; expired/temp password (`mustChangePassword`); caps-lock
hint; paste allowed.

**2FA TOTP:** valid; invalid; expired code; clock drift; too many attempts;
lost device → backup codes; out of backup codes → admin reset; session expired
mid-2FA.

**Backup codes:** valid single-use; reused (rejected); none left; near-exhaustion
warning.

**SSO/OIDC/SAML:** success; user cancels at IdP; email not provisioned (JIT or
deny); domain mismatch; assertion expired/invalid signature; IdP down;
account-linking conflict.

**Magic link (passwordless):** link sent (enumeration-safe "if an account
exists"); link valid → signed in; expired/used link; link opened on a different
device/browser; resend with cooldown.

**Passkey / WebAuthn:** prompt → success; user cancels the OS prompt; no credential
registered on this device; browser/device unsupported (fall back to password);
signer-counter/clone anomaly.

**Phone / SMS OTP:** code sent; valid; invalid; expired; resend cooldown; too many
attempts → lock; carrier/delivery failure (offer alternate factor).

**QR cross-device sign-in:** QR shown; waiting for approval; approved on the other
device → signed in; QR expired → regenerate; approval denied.

**Workspace selection:** one workspace (auto); many; suspended/cancelled tenant;
deactivated admin; none found.

**Forgot/Reset:** unknown email (generic success); valid link; expired/used link;
password fails policy; mismatch confirm.

**Signup (see `tenant-signup.md`):** email already in use → sign-in; subdomain
taken/reserved/invalid; promo invalid/expired/limit; payment declined / 3DS /
webhook delay; trial already used; abandoned/resume; region/sanctions blocked;
bot/abuse.

**Cross-cutting:** offline/network error; 500; slow backend (skeleton/spinner);
already-authenticated visiting `/login` (auto-redirect); deep-link `?redirect=`;
back/forward navigation preserves step; multi-tab session; logout everywhere.

---

## 5. Methods — current vs. candidate (confirm scope)

**Implemented:** Password, MFA (TOTP + backup codes), SSO (OIDC+SAML), workspace
selection, password reset, account setup, impersonation, must-change-password.
**Missing / candidates** (see `auth-methods.md` §4–§5 before designing UI):
Passkey/WebAuthn, magic link, phone/SMS OTP, QR device sign-in, TOTP enrollment
UI, authenticator-app step-up. **Do not surface a method chip with no backend.**

---

## 6. Definition of done (per screen)
- [ ] Every field has validation + inline error wired (`aria-describedby`).
- [ ] All states in §3 designed (idle/focus/invalid/loading/error/success/disabled/empty/locked).
- [ ] Every scenario in §4 for the relevant method has a defined outcome + copy.
- [ ] Generic, enumeration-safe errors; no attempt counts leaked.
- [ ] EN + AR / RTL; codes & secrets stay LTR; arrows mirrored.
- [ ] Colors/spacing/type pulled from tokens; matches `design.md`.
- [ ] Keyboard + screen-reader pass (`accessibility.md`).
- [ ] Responsive at 320 → 1440px, portrait + landscape (`responsive.md`).
- [ ] Works under tenant branding + safe-mode fallback (`rules.md`).
