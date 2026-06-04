# auth-methods.md — Deep Audit & Implementation Directive for Authentication Methods

**To the agent:** This is a work order, not a reference. You will **deep-dive the
entire codebase — backend AND frontend — and account for every authentication
method end to end.** Do not skim. Do not assume. Read the actual code, trace each
method from UI → API → service → data layer, and report what is real vs. what is
a stub. Then produce a prioritized implementation plan for anything missing or
substandard.

Treat security as non-negotiable: **enterprise-scale, industry standard, OWASP-
aligned, most-secure-by-default.** Follow the project's existing architecture
rules (see `rules.md`) — do not bypass the Branding Resolver, Customizer Studio,
Settings/Theme Provider, or the established module structure.

---

## 0. Methods in scope

The login UI currently surfaces these method chips. Every one must be audited:

| Method            | ID         | Status to determine |
| ----------------- | ---------- | ------------------- |
| Password          | `password` | ?                   |
| Passkey (WebAuthn)| `passkey`  | ?                   |
| Magic link        | `magic`    | ?                   |
| Phone OTP         | `phone`    | ?                   |
| QR code (device)  | `qr`       | ?                   |
| Enterprise SSO    | `sso`      | ?                   |

Also evaluate methods **not yet in the UI** that an enterprise platform is
expected to support (see §5).

---

## 1. How to deep-dive (do this for EVERY method)

For each method, trace the **full vertical slice** and write down what you find:

1. **Frontend**
   - Which component renders it? What state/props drive it?
   - Does the UI actually call an API, or is it a visual stub?
   - Validation, error states, loading states, rate-limit feedback, i18n/RTL.
2. **API / contract**
   - Endpoint(s), method, request/response shape, status codes.
   - Auth required to call it? CSRF protection? Versioning?
3. **Service / business logic**
   - Where is the actual verification done? Token issuance? Session creation?
   - Is logic duplicated or centralized?
4. **Data layer**
   - What's persisted (credentials, challenges, tokens, devices)? How? Encrypted?
   - Schema, indexes, TTLs/expiry, cleanup of expired artifacts.
5. **Security controls** (see §3 checklist).
6. **Verdict per method:** `Implemented` / `Partial (gaps: …)` / `Stub only` /
   `Missing`. Cite the files + line ranges you based this on.

> **Output a method-by-method matrix.** No hand-waving — every claim must point
> to real code you read.

---

## 2. Standards & references to hold every method against

- **OWASP ASVS** (Application Security Verification Standard) — auth chapter (V2).
- **OWASP Top 10** — esp. A01 Broken Access Control, A02 Cryptographic Failures,
  A07 Identification & Authentication Failures.
- **OWASP Authentication Cheat Sheet** + **Session Management Cheat Sheet**.
- **NIST SP 800-63B** — Digital Identity / authenticator assurance levels (AAL).
- **WebAuthn / FIDO2** (W3C) for passkeys.
- **OAuth 2.1 / OIDC** for SSO; **SAML 2.0** for enterprise IdPs.
- **RFC 6238 (TOTP)** / **RFC 4226 (HOTP)** for OTP.

For each method, note which of these apply and whether the code meets them.

---

## 3. Per-method security checklist (apply to all)

- [ ] **Rate limiting & throttling** (per-IP, per-account, per-method) + lockout/backoff.
- [ ] **Brute-force & credential-stuffing protection** (incl. breached-password checks).
- [ ] **Generic error messages** — never reveal whether an account/email exists.
- [ ] **Constant-time comparison** for secrets/tokens.
- [ ] **Secrets at rest**: passwords hashed with Argon2id/bcrypt (correct params);
      tokens/challenges hashed, not stored raw.
- [ ] **Short-lived, single-use** tokens/codes with strict TTL + replay protection.
- [ ] **Secure transport**: HTTPS only, HSTS, secure cookies (`HttpOnly`,
      `SameSite`, `Secure`).
- [ ] **Session management**: rotation on login, idle + absolute timeouts,
      server-side revocation, device/session list.
- [ ] **CSRF protection** on state-changing endpoints.
- [ ] **MFA / step-up auth** support and enforcement policy.
- [ ] **Audit logging** of auth events (success, failure, lockout, method used) —
      privacy-safe, no secrets in logs.
- [ ] **Account recovery** path that isn't weaker than the primary method.
- [ ] **Enumeration-safe** timing across all methods.

---

## 4. Method-specific requirements

### Password
- Argon2id (preferred) or bcrypt; per-user salt; sane cost params.
- Length-first policy (min 8–12, allow long passphrases), no forced composition,
  no truncation; block breached/common passwords.
- Optional pepper in a secret store; never log or echo passwords.

### Passkey (WebAuthn / FIDO2)
- Proper registration + authentication ceremonies; verify `origin`, `rpId`,
  challenge, and signature counter (clone detection).
- Store credential ID + public key only; support multiple authenticators per user;
  allow naming/removing devices.
- Prefer as the primary phishing-resistant method (AAL2/AAL3).

### Magic link
- Cryptographically random, single-use, short TTL (≈10 min) token; store a **hash**.
- Invalidate on use and on new request; bind to the requesting context where
  possible; consider device/browser confirmation to resist link-forwarding.
- Enumeration-safe: always respond "if an account exists, we sent a link."

### Phone OTP
- TOTP/HOTP or SMS code; 6 digits; short TTL; max attempts + lockout.
- Rate-limit sends (cost + abuse). Note SMS is weaker (SIM-swap) — document the
  risk and prefer app-based TOTP / passkeys for high-assurance.

### QR code (sign-in from another device)
- Server-generated, single-use, short-lived session-pairing token; poll/websocket
  for approval; require the already-authenticated device to confirm.
- Bind QR session to the initiating browser; expire aggressively; show device info
  on the approving side.

### Enterprise SSO
- OIDC (OAuth 2.1, PKCE) and/or SAML 2.0; validate signatures, audience, issuer,
  `nonce`, and clock skew; protect against replay.
- Per-tenant IdP config (resolve via the existing tenant/branding layer).
- Support JIT provisioning + SCIM for user lifecycle if enterprise requires it.

---

## 5. Methods to evaluate for addition (gap analysis)

Determine whether the platform should add (and whether the architecture already
allows for) the following — propose a plan if missing:

- **TOTP authenticator app** (Google/Microsoft Authenticator) as a first-class MFA.
- **Recovery / backup codes** (one-time, hashed).
- **Email OTP** (alternative to magic link).
- **Step-up / re-authentication** for sensitive actions.
- **Trusted-device / "remember this device"** with secure device binding.
- **Account linking** (multiple methods → one identity) and a clear primary.
- **Social login** only if enterprise policy permits (often disabled for B2B).

For each: is it worth adding? Does the current architecture support it cleanly?
What's the effort?

---

## 6. Architecture & integration rules (must follow)

1. **Centralize auth logic.** One auth service/module owns verification, token
   issuance, and session creation. Methods plug into it — no copy-pasted logic.
2. **Respect existing module boundaries** and the patterns already in the codebase
   (auth module, locales, providers). Match conventions; don't reinvent.
3. **Multi-tenant aware.** Method availability and policy can vary per tenant —
   resolve through the existing tenant/branding/settings layer (`rules.md`).
4. **Config-driven, not hardcoded.** Which methods are enabled, TTLs, rate limits,
   and policies live in config, not scattered literals.
5. **Backward compatible.** Don't break existing sessions, saved credentials, or
   tenant configs. Provide migrations where schema changes.
6. **i18n + RTL.** Every new auth UI must support EN + AR and `dir` switching.

---

## 7. Deliverables (what to produce after the deep-dive)

1. **Method matrix** — each method × {frontend, API, service, data, security} with
   status + file/line citations.
2. **Gap list** — missing methods, missing security controls, standards violations,
   ranked by severity (Critical → High → Medium → Low).
3. **Threat notes** — key risks per method and how the current code does/doesn't
   mitigate them.
4. **Implementation plan** — phased, prioritized; security-critical fixes first.
   For each item: scope, files touched, schema/config changes, test plan, rollout.
5. **Test & verification plan** — unit, integration, and abuse/security tests
   (rate-limit, replay, enumeration, expiry, CSRF, session rotation).

---

## 8. Hard rules

- **Read the real code before claiming anything.** Cite sources.
- **Secure by default.** If a choice is ambiguous, pick the more secure option.
- **Never weaken an existing control** to add a feature.
- **No secrets in code, logs, or client.** Use the secret store.
- **Flag, don't silently fix, anything that changes security posture** — surface
  it in the plan for review.

---

## 9. Current implementation snapshot (audited from `SCRIPE-Frontend`)

> This is what actually exists today, traced through the real code. Verify and
> deepen it — but start here, don't re-derive from scratch.

**Architecture:** Clean Architecture + MVVM. Per-feature modules under
`src/modules/auth/{signin, core, password-reset, account-setup}`. Layers:
`domain` (entities, interfaces, errors) → `data` (models, mappers, repositories,
services) → `presentation` (viewmodels, components, views). DI via `di.ts`.
State: Zustand (`useAppStore`); data fetching: React Query; i18n: `i18n-provider`
with `auth.en.ts` / `auth.ar.ts`. Tokens via `secure-token-service`; **refresh
tokens are httpOnly cookies** (stripped from API responses by backend).

**Login flow (state machine)** — `use-login-viewmodel.ts`:
`credentials` → *(optional)* `workspace-selection` → *(optional)* `two-factor`.
`login()` throws `TwoFactorRequiredError` or `WorkspaceSelectionRequiredError`,
which the viewmodel catches to advance the step.

| Method | Status | Where |
| --- | --- | --- |
| **Password** | ✅ Implemented | `CredentialsForm.tsx`, `useAuthLogin`, `IAuthRepository.login` |
| **MFA — TOTP authenticator app** | ✅ Implemented | `use2FAHandler.ts`, `TwoFactorForm.tsx` (6-digit `InputOTP`), `verify2FA` |
| **MFA — backup codes** | ✅ Implemented | `TwoFactorForm.tsx` `useBackupCode` toggle (`XXXX-XXXX`) |
| **Enterprise SSO (OIDC + SAML)** | ✅ Implemented | `SsoProviderButtons`, `SsoCallbackView`, `SamlAcsCallbackView`, `buildOidcConsentForm`, `linkExternalLogin`, `identity/identity-providers`, `identity/oauth-apps` |
| **Multi-tenant workspace selection** | ✅ Implemented | `WorkspaceSelectionRequiredError`, `PostCredentialWorkspaceSelector`, `discoverWorkspaces` |
| **Password reset (email OTP link)** | ✅ Implemented | `password-reset` module, `resetPassword({ email, otp, newPassword })` |
| **Account setup (first-time)** | ✅ Implemented | `auth/account-setup` |
| **Admin impersonation** | ✅ Implemented | `impersonate` / `stopImpersonation` |
| **Must-change-password gate** | ✅ Implemented | `mustChangePassword` → `/change-password` |
| **Passkey / WebAuthn** | ❌ Missing | no `passkey`/`webauthn` refs anywhere |
| **Magic link (passwordless)** | ❌ Missing | none |
| **Phone / SMS OTP** | ❌ Missing | 2FA is **TOTP-only**; no SMS |
| **QR device sign-in** | ❌ Missing | none |

### ⚠️ Prototype ↔ backend mismatch (resolve this)

The redesigned login prototype surfaces method chips for **passkey, magic link,
phone OTP, and QR** — none of which exist in the backend. Before shipping, either
(a) implement them per §4–§5, or (b) hide those chips until their backend exists.
**Do not ship UI that points at non-existent endpoints.**

### On the user's MFA request

The "authenticator app **or** backup codes" MFA flow (Codespaces-style) is the
`two-factor` step that **already exists**. If the goal is to *extend* it, the
realistic next steps are: a **2FA enrollment/management UI** (show QR + secret for
TOTP setup, generate/regenerate/download backup codes) — check whether that lives
in the `profile` module — plus optional WebAuthn as an additional factor (§4).

---

## 10. Full method catalog — "are there more methods?"

Yes. Below is the **complete universe** of authentication methods an enterprise
platform like Scripe can offer, with current status. Use this to decide scope —
don't build all of them, but know they exist. `✅ have · 🟡 candidate · ⛔ avoid`.

### Knowledge factors
| Method | Status | Notes |
| --- | --- | --- |
| Password | ✅ | Argon2id, breached-check (`security-policy.md`) |
| PIN (device-local) | 🟡 | Only as a WebAuthn user-verification gesture, never server-side |
| Security questions | ⛔ | Weak, phishable — do not add |

### Possession / one-time codes
| Method | Status | Standard |
| --- | --- | --- |
| TOTP authenticator app | ✅ | RFC 6238 |
| Backup / recovery codes | ✅ | single-use, hashed |
| Magic link (passwordless email) | 🟡 | single-use token, 10-min TTL |
| Email OTP | 🟡 | alt to magic link |
| SMS OTP | 🟡 | RFC 4226-ish; weak (SIM-swap) — low-assurance only |
| Voice-call OTP | 🟡 | accessibility fallback |
| Push-to-approve (mobile app) | 🟡 | number-matching to resist fatigue |
| QR cross-device sign-in | 🟡 | approve from an authenticated device |
| Hardware OTP token | 🟡 | e.g. classic OTP fobs |

### Cryptographic / biometric (phishing-resistant — prefer these)
| Method | Status | Standard |
| --- | --- | --- |
| Passkey — platform (Touch/Face ID) | 🟡 | WebAuthn/FIDO2, AAL2 |
| Passkey — roaming security key (YubiKey) | 🟡 | WebAuthn/FIDO2, AAL3 |
| Client certificate / mTLS | 🟡 | enterprise/regulated |
| Smart card (PIV/CAC) | 🟡 | gov/defense |

### Federated / enterprise
| Method | Status | Standard |
| --- | --- | --- |
| Enterprise SSO — SAML 2.0 | ✅ | per-tenant IdP |
| Enterprise SSO — OIDC / OAuth 2.1 | ✅ | PKCE |
| Social login (Google / Microsoft / Apple) | ✅ (buttons) | confirm backend per tenant |
| Social — GitHub / LinkedIn / others | 🟡 | B2B usually disables |
| Enterprise directory (LDAP / Active Directory) | 🟡 | on-prem bridge |
| Kerberos / Integrated Windows Auth | 🟡 | intranet SSO |
| SCIM provisioning | 🟡 | lifecycle, not a login method itself |

### Recovery & lifecycle
| Method | Status |
| --- | --- |
| Backup codes | ✅ |
| Verified-channel recovery (email/SMS) | 🟡 |
| Admin-assisted reset | ✅ (implied) |
| Multi-factor enrollment & management UI | 🟡 |

### Adaptive / risk-based (orchestration, not a "login button")
| Capability | Status |
| --- | --- |
| Step-up / re-auth for sensitive actions | 🟡 |
| Device trust / "remember this device" | 🟡 |
| Risk-based / adaptive auth (geo, impossible-travel, new device) | 🟡 |
| IP allowlist / network policy | 🟡 |
| Continuous / session-risk evaluation | 🟡 |
| Per-role / per-tenant MFA policy | 🟡 |

> **Assurance ladder (NIST 800-63B):** password = AAL1; password + TOTP/SMS =
> AAL2; passkey / security key = AAL2–AAL3. Drive high-value tenants toward
> phishing-resistant methods (passkeys, security keys) and reserve SMS for
> low-assurance fallback only.
