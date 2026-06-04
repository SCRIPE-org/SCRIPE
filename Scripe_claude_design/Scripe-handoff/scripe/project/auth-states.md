# auth-states.md — Authentication UI States & Screens

**To the agent:** The redesign must cover **every auth state**, not just the happy
path. Below are the states that exist (or must exist) in the login flow. Each must
be designed, themed with the Scripe system (`design.md`), localized (EN + AR /
RTL), accessible (`accessibility.md`), and wired to the real flow.

The login is a **state machine** (see `use-login-viewmodel.ts`):

```
credentials ──► [WorkspaceSelectionRequiredError] ──► workspace-selection ──┐
     │                                                                       │
     └──► [TwoFactorRequiredError] ──► two-factor ──► authenticated ◄────────┘
```

---

## 1. States that already exist (design them all)

| State | Trigger | Component | Must show |
| --- | --- | --- | --- |
| **Credentials (idle)** | initial | `CredentialsForm` | identifier + password, show/hide, forgot link, SSO buttons |
| **Credentials — validating** | submit | viewmodel | inline field validation messages |
| **Credentials — loading** | submit ok | `isLoading` | spinner on CTA, inputs disabled |
| **Credentials — error** | bad creds | `error` | generic, enumeration-safe error banner |
| **Workspace selection** | multi-tenant email | `PostCredentialWorkspaceSelector` | workspace cards: logo, name, disabled/suspended reason, back |
| **Two-factor — TOTP** | `TwoFactorRequiredError` | `TwoFactorForm` | 6-digit OTP, verify, "use backup code", back |
| **Two-factor — backup code** | toggle | `TwoFactorForm` | `XXXX-XXXX` input, "use authenticator", back |
| **Two-factor — verifying** | submit | `isVerifying2FA` | spinner, inputs disabled |
| **Two-factor — error** | bad code | `error` | generic error, attempts not leaked |
| **Redirecting** | success | `isRedirecting` | brief success toast → redirect |
| **Must-change-password** | flag | redirect `/change-password` | forced password change screen |
| **Tenant status** | suspended/cancelled/not-found | `TenantStatusView` | reason + contact support / visit platform |
| **SSO callback** | OIDC/SAML return | `SsoCallbackView` / `SamlAcsCallbackView` | loading → success/error |
| **Forgot password** | link | `ForgotPasswordView` | email entry, enumeration-safe "if exists, we sent it" |
| **Reset password** | email link | `ResetPasswordView` | new password + confirm, token validity |
| **Account setup** | first-time | `account-setup` | first-time activation |
| **Safe mode** | branding fallback | `LoginFormRouter` | amber "safe mode active" alert |

---

## 2. Universal state coverage (every form needs these)

For **each** form/screen, design all of:

- **Idle / default** — clean, focused first field (autofocus, RTL-aware).
- **Focused** — field focus ring (Scripe primary).
- **Filled / valid** — positive affordance where useful.
- **Invalid (inline)** — per-field message under the field, `aria-describedby`.
- **Submitting / loading** — disabled inputs, CTA spinner, no double-submit.
- **Error (form-level)** — banner, `role="alert"`, **generic & enumeration-safe**.
- **Success** — toast + transition.
- **Disabled** — clearly non-interactive (e.g. invalid form, suspended workspace).
- **Empty / not-found** — e.g. no workspaces, tenant not found.

---

## 3. Missing states to add (if the methods get built — see `auth-methods.md`)

Only when their backend exists; otherwise hide the entry point.

- **2FA enrollment** — show TOTP QR + manual secret, verify a first code,
  then **reveal backup codes** with copy/download + "I saved these" confirm.
- **Backup codes management** — regenerate (invalidates old), show remaining count.
- **Passkey** — register ceremony, "use passkey" prompt, device list, errors
  (cancelled, unsupported, no credential).
- **Magic link** — "check your email" screen, link-sent confirmation, expiry,
  resend-with-cooldown.
- **Phone/Email OTP** — code entry, resend timer, attempts-remaining (generic),
  lockout.
- **QR device sign-in** — QR display, "waiting for approval", approved, expired
  (regenerate), and the approving-device confirmation screen.
- **Rate-limited / locked-out** — friendly "too many attempts, try again in N".
- **Session expired** — re-auth prompt without losing context.
- **Step-up auth** — re-verify before sensitive action.

---

## 4. Rules

1. **Never leak existence.** Wrong-password, no-such-user, and unverified all read
   the same. Forgot-password and magic-link always say "if an account exists…".
2. **Never leak attempt counts or which factor failed** in a way that aids attack.
3. **No dead ends.** Every error state has a way forward (retry, back, support).
4. **Loading is explicit and double-submit-proof.**
5. **RTL + EN/AR** for every state; OTP/code inputs stay LTR even in RTL layouts
   (see how `TwoFactorForm` sets `dir="ltr"` on the code field).
6. **Respect branding/safe-mode** — states render correctly under tenant branding
   and when branding falls back (`rules.md`).
