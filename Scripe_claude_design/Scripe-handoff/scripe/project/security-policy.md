# security-policy.md — Concrete Security Parameters

**To the agent:** `auth-methods.md` says *what* to enforce; this file says *with
what numbers*. These are sane, enterprise-grade, OWASP/NIST-aligned defaults.
Treat them as the baseline — make them **config-driven and tenant-overridable**
(within safe min/max bounds), never scattered literals. Where the backend already
enforces a value, align to it and document the source.

> All values below are **defaults**. A tenant may tighten them; the platform
> defines hard floors that a tenant cannot weaken below.

---

## 1. Passwords

| Parameter | Default | Hard floor |
| --- | --- | --- |
| Min length | 12 | 8 |
| Max length | 128 | — (never truncate) |
| Composition rules | none forced (length-first) | — |
| Breached-password check | required (k-anonymity / HIBP-style) | required |
| Hashing | Argon2id (m=19 MiB, t=2, p=1) or bcrypt cost ≥ 12 | bcrypt ≥ 10 |
| Pepper | yes, in secret store | — |
| Reuse history | last 5 blocked | — |
| Reset token TTL | 30 min, single-use, hashed at rest | ≤ 60 min |

- Never echo, log, or store plaintext. Constant-time compare. No truncation.

## 2. MFA / 2FA (TOTP + backup codes — already implemented)

| Parameter | Default |
| --- | --- |
| TOTP digits | 6 |
| TOTP period | 30 s |
| TOTP algorithm | SHA-1 (RFC 6238 compat) — SHA-256 if authenticators support |
| Accepted drift | ±1 step (±30 s) |
| Verify attempts before lockout | 5 |
| Backup codes | 10 codes, single-use, hashed, `XXXX-XXXX` |
| Backup code regen | invalidates all previous |
| Enrollment | verify one live code before enabling |
| Enforcement | required for admin/privileged roles; tenant policy for rest |

## 3. Rate limiting & lockout

| Surface | Limit | Action on exceed |
| --- | --- | --- |
| Login (per account) | 5 / 15 min | exponential backoff → temp lock |
| Login (per IP) | 20 / 15 min | throttle + CAPTCHA/step-up |
| 2FA verify | 5 / attempt window | lock factor, require re-login |
| Magic link / OTP send | 3 / 15 min, 30–60 s between sends | block, generic message |
| Password reset request | 3 / hour per email | generic "if exists" response |
| Account lockout duration | 15 min (auto-unlock) | escalate on repeat |

- All limits are per-method **and** aggregate. Log to audit (no secrets).

## 4. Sessions & tokens

| Parameter | Default |
| --- | --- |
| Access token | short-lived JWT, ~15 min |
| Refresh token | httpOnly + Secure + SameSite cookie (already the pattern) |
| Refresh rotation | rotate on use; detect reuse → revoke family |
| Idle timeout | 30 min |
| Absolute session lifetime | 12 h (then re-auth) |
| Concurrent sessions | tracked, server-side revocable, device list |
| Session fixation | new session id on login; invalidate on logout |
| Logout | server-side revoke + clear cookies |

## 5. Cookies & transport

- `Secure`, `HttpOnly` (for refresh), `SameSite=Lax` (or `Strict` where viable).
- HTTPS only; HSTS with `includeSubDomains; preload`.
- CSRF protection on all state-changing endpoints (token or double-submit).
- Strict CORS allowlist; no wildcard with credentials.

## 6. Headers / CSP (baseline)

- `Content-Security-Policy` (no inline where avoidable; nonce/hash for scripts).
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `X-Frame-Options: DENY` (or CSP `frame-ancestors`), `Permissions-Policy` minimal.

## 7. SSO / OIDC / SAML

- OIDC: OAuth 2.1 + PKCE; validate `iss`, `aud`, `nonce`, `exp`, signature; clock
  skew ≤ 2 min. SAML: validate signature, audience, `NotBefore`/`NotOnOrAfter`,
  replay cache for assertion IDs.
- Per-tenant IdP config resolved via the tenant/branding layer (`rules.md`).

## 8. Audit & logging

- Log: login success/failure, 2FA result, lockout, password change, SSO link,
  impersonation start/stop, session revoke. Include who/when/method/IP/device.
- **Never log** passwords, tokens, codes, secrets. Redact. Retain per compliance.

## 9. Recovery

- Recovery path must not be weaker than the primary factor. MFA reset requires
  identity re-verification. Backup codes are the supported self-service 2FA
  recovery; document what happens when they run out (admin-assisted reset).

---

### Hard rules

- These are **floors, not ceilings** — never weaken below the hard floor.
- Everything tenant-tunable lives in config with validated bounds.
- If the backend already enforces a stricter value, the stricter one wins.
