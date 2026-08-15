# Stage 4 — Cross-Cutting Security Flow Traces

> **Status:** COMPLETE. Read-only investigation. No source files were edited.
> **Scope:** end-to-end trace of 6 auth-adjacent flows across `SCRIPE-Backend` (branch
> `scaling/wave2`) and `SCRIPE-Frontend` (branch `scaling/wave2`), tracing handoff points
> between frontend, controller, command/query handler, and downstream side effects.
> **Method:** every claim below is either a direct file:line citation from a fresh read of
> current source, or explicitly marked as re-verification of a fix already recorded in
> `reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md`. Nothing is taken from
> the per-module `.md` docs on trust — this pass re-derived everything from source.

---

## 1. Verdict table (P0s first)

| # | Sev | Flow | Finding | Status |
|---|---|---|---|---|
| SF-1 | **P0** | 2 (SSO) | **SAML and OIDC auto-link resolve the target account by IdP-asserted email with no binding to the tenant that registered the Identity Provider** — combined with OIDC ID-token signatures never being validated at all, any tenant on a plan with SSO enabled can impersonate another tenant's `User` (both protocols), another tenant's `Admin` (OIDC only), or a **platform admin** (both protocols) | **NEW — NOT FIXED** |
| SF-2 | P2 | 6 (MFA) | Magic-Link, Passkey, and QR-code login **never check `Admin.IsTwoFactorEnabled`** — an admin who enabled 2FA gets zero protection from it via these 3 methods (or via SSO — see SF-1). Magic-Link's own doc comment falsely claims parity with password login | **NEW — NOT FIXED** |
| SF-3 | P2 | 4 / 1 | `POST /api/v1/account-setup/resend` is gated only by `[Authorize]` (any authenticated admin, any tenant) — doc comment claims "only system admins or the tenant creator," but the handler has no tenant/ownership check at all. Lets any admin force-rotate (and thus silently invalidate) another tenant's pending admin's activation link | **NEW — NOT FIXED** |
| SF-4 | P2 | 3 | `ResetPasswordWithOtpCommandHandler` (regular **User** password reset) never revokes existing sessions after a successful reset, unlike its Admin sibling (`AdminResetPasswordWithOtpCommandHandler`, OWASP ASVS V3.3.3) — an attacker already holding a stolen User refresh token keeps it after the legitimate user "secures" their account | **NEW — NOT FIXED** |
| SF-5 | P2 | 2 (refresh) | `RefreshTokenCommandHandler`'s **User** branch never re-checks `IsActive`/`IsDeleted` on refresh, unlike its Admin branch a few lines above — a deactivated end-user's refresh token keeps minting new access tokens indefinitely | **NEW — NOT FIXED** |
| SF-6 | P2/P3 | 5 (revocation) | Session/device revocation (`RevokeSessionCommandHandler`, `RevokeAllSessionsCommandHandler`, `RevokeDeviceCommandHandler`) only revokes the **refresh token** (blocks future renewal). The already-issued **access token** for that device stays fully valid — bearer-checked by signature/expiry only — for up to its ~1h lifetime on any endpoint that isn't behind `[PermissionRequired]`, and even on `[PermissionRequired]` endpoints only after the 10-min-sliding permission cache expires. `DeviceRevokedEvent` has zero subscribers | **NEW — NOT FIXED, likely by design; documented, not previously stated this precisely** |
| SF-7 | P3 | 2 (SSO), contributing to SF-1 | `Identity.IdentityProviders.Enabled` (the plan feature flag meant to gate SSO-provider creation) is **never enforced server-side** — `CreateIdentityProviderCommand` has no `IRequireFeature`, and `CanCreateIdentityProviderAsync` only checks a numeric per-tenant quota, not the boolean. Widens SF-1's reachable population | **NEW — NOT FIXED** |
| SF-8 | P3 (observation) | 1 (signup) | Signup email-verification token (`VerifySignupOtpCommandHandler`) is a stateless HMAC token with no server-side consumption tracking — not literally single-use; replayable within its 15-minute TTL to create multiple tenants under the same verified email. Not a privilege/ownership violation (same verified owner each time) | Recorded, not a security boundary break |
| — | — | 2 (F-55/F-Identity-1 re-check) | SAML open-redirect (F-Identity-1) and token-in-URL leak (F-55) fixes **re-verified intact** in current source | PASS (re-confirmed) |
| — | — | 6 (password+2FA login) | 2FA verify step re-checks the password, is TOTP-replay-protected, backup codes are single-use, failed attempts lock the account | PASS |
| — | — | 3 (Admin reset) | Admin forgot/reset-password is enumeration-safe, OTP is single-use/time-limited/attempt-limited/constant-time-compared, and revokes all sessions per OWASP ASVS V3.3.3 | PASS |
| — | — | 4 (activation token) | Admin-invite activation token is random 256-bit, SHA-256-hashed at rest, single-use (cleared on success), time-limited (24h) | PASS |

**Overall verdict: NOT-YET-PASS.** SF-1 is a P0 (auth bypass / cross-tenant access — exactly
the class CLAUDE.md §10 requires be fixed or contained before dependent work continues).

---

## 2. Flow 1 — Signup → email verification → first login

**Trace:** `SCRIPE-Frontend/src/modules/shared/auth/signup/...` (wizard) → `POST /api/v1/auth/signup/send-otp` / `verify-otp` → `POST /api/v1/auth/signup/register` → `RegisterSelfServiceSagaCommandHandler` → `RegisterTenantSelfServiceCommandHandler`.

- `SCRIPE-Backend/src/Host/API/Controllers/Auth/SelfServiceSignupController.cs:154-190` — `send-otp`/`verify-otp` are the email-verification step, both `[AllowAnonymous]`, rate-limited (`Login` policy).
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Signup/VerifySignupOtpCommandHandler.cs:36-81` — verifies the 6-digit OTP via `IOtpService` (single-use, time-limited, attempt-limited — see §4 below), then mints a **stateless** `base64url(email|timestamp|nonce).base64url(hmac)` verification token (`:88-103`), valid 15 minutes, bound to the email via HMAC-SHA256 over `Jwt:Secret`.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Signup/VerifySignupOtpCommandHandler.cs:111-168` (`ValidateVerificationToken`) — verifies HMAC (`CryptographicOperations.FixedTimeEquals`), checks email match and 15-minute expiry. **No database/consumption tracking** — the same token string validates repeatedly until it expires (SF-8).
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Signup/RegisterTenantSelfServiceCommandHandler.cs:114-132` — **Step 1 of registration re-validates the token server-side** (calls `ValidateVerificationToken` again, does not trust a client-supplied "verified" flag). Good: an attacker cannot skip verification by forging a request without ever calling `verify-otp`, since `register` independently re-checks the HMAC.
- `RegisterTenantSelfServiceCommandHandler.cs:246-262` — the admin row is created with `IsAccountActivated = true` immediately ("email already verified via OTP"). There is **no window where an unverified account has any access** — verification is a hard precondition of account creation itself, not a post-creation gate. **PASS.**

**Admin-invite variant** (tenant admin invites a teammate — the closest thing to "signup" for a
second admin in an existing tenant; see also §5 Flow 4):
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Admin/CreateAdminCommandHandler.cs:275-288` — `SendSetupEmail=true` mode sets `IsAccountActivated = false` and hashes a **64-byte random, never-transmitted** password — so even without the `IsAccountActivated` check, the password-based login path cannot succeed for a not-yet-activated invited admin.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/AdminLoginCommandHandler.cs:392-396` — `AuthenticateSingleAdminAsync` (the shared core for password login, all 3 login cases) rejects `!admin.IsAccountActivated` before password verification.
- **Gap found, not part of this specific handler but a real handoff-point gap**: SAML/OIDC auto-link (`AuthenticateExternalSamlUserCommandHandler.cs`, `ProcessOidcCallbackCommandHandler.cs`) **never checks `IsAccountActivated` at all** (only `IsActive`/tenant-suspension). In isolation this is low-severity (a not-yet-activated invited admin could skip "set your password" and log in straight via SSO if their tenant has SSO configured and their email matches) — but it becomes part of SF-1's blast radius once cross-tenant matching is in play. Not filed as its own finding; folded into SF-1.

**Verdict: PASS** for the self-service tenant-signup path (verification is a hard precondition,
not a bypassable gate); the invite-activation gate is fine on its own but is one more
attribute SF-1 lets an attacker skip.

---

## 3. Flow 2 — Login → SSO/SAML/OAuth → session → refresh → logout

This is where the P0 lives. Traced hop-by-hop for both protocols.

### 3.1 SAML

`SCRIPE-Frontend` `SsoProviderButtons.tsx` → `GET /api/v1/auth/saml/login?providerId=...` →
`SamlClientController.Login` → IdP → `POST /api/v1/auth/saml/acs/{providerId}` →
`SamlClientController.AssertionConsumerService` → `AuthenticateExternalSamlUserCommandHandler`
→ `POST /api/v1/auth/saml/callback` → `SamlClientController.Callback` → frontend
`handleSamlCallback` (`useSsoCallbackHandlers.ts:253-341`).

**Re-verified fixes (F-55 / F-Identity-1), both intact:**
- `SCRIPE-Backend/src/Host/API/Controllers/Auth/SamlClientController.cs:67-83` — the `redirectUri`
  passed to `login` is validated by `IsSafeRelativeRedirectTarget` (`:193-199`, same-app-relative-path-only)
  before being used as SAML `RelayState`.
- `SamlClientController.cs:140,172,181` — every place `relayState` is echoed back into a
  `Redirect()` (success, `no_linked_account` error, and the generic exception handler) is
  re-validated through the same `IsSafeRelativeRedirectTarget` guard. F-Identity-1 (open
  redirect via unvalidated `RelayState`) is fixed on all 3 paths, not just one.
- `SamlClientController.cs:150-176` — the ACS endpoint mints an opaque single-use `code`+`state`
  cached server-side (`SamlLoginCodeLifetime = 2 min`) instead of embedding
  `AccessToken`/`RefreshToken` in the redirect URL; `POST /callback` (`:206-226`) redeems it and
  returns JWTs in the response body only. F-55 (token-in-URL leak) is fixed.

**New finding (SF-1), SAML side:**
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/AuthenticateExternalSamlUserCommandHandler.cs:56-107` — on first login from a given `(providerName, subject)` pair (no `ExternalLogin` row yet), auto-link resolves the account **purely by the IdP-asserted `request.Email`**, with no reference anywhere in this file to `provider.TenantId` (the provider *is* tenant-scoped — see `IdentityProvider.cs:8,39`, doc comment: "Each tenant can configure their own IdPs").
  - `:82` — `var existingAdmin = await _adminRepository.GetByEmailAsync(request.Email);` (1-arg call — `tenantId` defaults to `null`).
  - `:83` — `var existingUser = await _userRepository.GetByEmailAsync(request.Email);` (only overload that exists — see `IUserRepository.cs:12`).
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:52-69` — `GetByEmailAsync(email, tenantId=null)`: "No tenant specified: return platform admin first (`TenantId == null`), then **any match**." This runs through the *filtered* `AsQueryable()` (`Repository.cs:171`, not `AsQueryableIgnoreFilters()` at `:181`).
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/UserRepository.cs:33-38` — `GetByEmailAsync(email)` explicitly calls `.IgnoreQueryFilters()` — **fully cross-tenant, unfiltered.** `User.TenantId` (`User.cs:60`) is a non-nullable `Guid`, so every real end-user is reachable this way.
- **Whether the Admin half is exploitable across arbitrary tenants depends on the EF global tenant filter**, which I traced precisely rather than assuming:
  - `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:277-327` (`ApplyTenantFilters`) — the reflection-based global filter's predicate is `e.TenantId == null || e.TenantId == CurrentTenantId`.
  - `BaseDbContext.cs:262` — `CurrentTenantId => _currentUser?.TenantId`.
  - `SCRIPE-Backend/src/Core/Core.Infrastructure/Services/CurrentUserService.cs:68-81` — `TenantId` reads the `tenantId` JWT claim (or `ContextTenantId`, `:134-149`, which itself requires `HasPermission("tenants.drill_down")`, i.e. an authenticated caller). The SAML ACS endpoint is `[AllowAnonymous]` (`SamlClientController.cs:91`) — there is no bearer token on this request, so `CurrentUserService.TenantId` resolves to `null`.
  - **Net effect for SAML→Admin specifically:** the filter reduces to `e.TenantId == null`, so `AdminRepository.GetByEmailAsync`'s "any match" fallback can in practice only resolve to **platform admins** (`TenantId == null`) during an anonymous SAML callback — not an arbitrary *other* tenant's Admin. This still means: **any tenant that can register a SAML IdentityProvider can impersonate a platform admin by email**, which is already P0 (full unrestricted system access), just narrower than "any tenant→any tenant" for the Admin principal type specifically.
  - **For the User principal type, there is no such narrowing** — `UserRepository.GetByEmailAsync` bypasses the filter outright, so SAML→User impersonation *is* fully cross-tenant.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/SamlClientService.cs:70-98` (`ValidateAssertionAsync`) validates only the assertion's XML signature, against `provider.SamlCertificate` (`:122-127`) — **the certificate the registering tenant itself uploaded** (`CreateIdentityProviderCommandHandler.cs:83`, `request.SamlCertificate` is a plain client-supplied field). No issuer/audience/tenant-binding check anywhere in this path. A tenant that registers its own SAML IdP (holding the private key for the cert it uploaded) can therefore self-sign a `NameID`/email claim of its choosing.
- `AuthenticateExternalSamlUserCommandHandler.cs:110-137` (Admin branch) and `:201-212` (User branch) — **neither checks `IsTwoFactorEnabled`** before issuing tokens (see also SF-2 / §7).

### 3.2 OIDC — the fuller, more severe variant

`OidcLoginController` → `InitiateOidcChallengeCommand` → IdP → `OidcClientController.Callback` →
`ProcessOidcCallbackCommandHandler` (workspace picker if >1 match) →
`CompleteOidcWorkspaceSelectionCommandHandler`.

- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/OidcClientService.cs:180-181` — comment: *"Decode ID token claims (**without validation** — the provider already validated)"*. `DecodeIdTokenClaims` (`:236-269`) **base64-decodes the JWT payload with zero signature/issuer/audience verification** — no JWKS fetch, no `iss`/`aud`/`exp` check of any kind. For a *custom* OIDC provider, `idp.Authority`/`ClientId`/`ClientSecret` are all client-supplied at creation time (`CreateIdentityProviderCommandHandler.cs:71-78`), so "the provider already validated" is not a safe assumption — for a tenant-registered custom IdP, the registering tenant **is** "the provider."
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/ProcessOidcCallbackCommand.cs:147-148` — `var allMatchingAdmins = await _adminRepository.FindByEmailAcrossTenantsAsync(userInfo.Email, ct);` then filters to `IsActive && IsAccountActivated` only.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:682-694` — `FindByEmailAcrossTenantsAsync` explicitly calls `.IgnoreQueryFilters()` ("Bypass TenantId global filter to search globally") and orders **platform admins first**. This is a deliberate bypass, not an accident of ambient context like the SAML path — **it is fully cross-tenant *and* platform-admin reachable, by design, regardless of caller authentication state.**
- `ProcessOidcCallbackCommand.cs:150-171` — for every matching active admin (could be several, across several tenants, including platform), an `ExternalLogin` row is auto-created **before** any workspace selection happens.
- `ProcessOidcCallbackCommand.cs:152` (`activeAdmins.Count > 1` → picker) vs the `else` fallthrough for `count == 1`: **if the asserted email matches exactly one active admin anywhere in the system** (e.g. a specific platform-admin or specific target-tenant-admin email the attacker already knows), tokens are issued **directly, with no picker, no further check** (`:211-213` → `:255-345`).
- `ProcessOidcCallbackCommand.cs:218` — the User fallback (`_userRepository.GetByEmailAsync`) reuses the same `.IgnoreQueryFilters()` method described above — fully cross-tenant.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/CompleteOidcWorkspaceSelectionCommand.cs:90-94` — the picker-completion step re-derives the email from the **server-side cache** (`loginData.Email`, populated at the original callback), not from client input, and re-filters `FindByEmailAcrossTenantsAsync(...).FirstOrDefault(a => a.IsActive && a.IsAccountActivated && a.TenantId == targetTenantId)`. This part is internally consistent (a client can only ever pick among the tenants that legitimately share the asserted email) — but that email was never cryptographically verified in the first place (see `OidcClientService.cs:180-181` above), so the picker is picking among victims, not confirming attacker identity.
- `ProcessOidcCallbackCommandHandler.cs:255-345` (Admin branch) / `:346-386` (User branch) — **neither checks `IsTwoFactorEnabled`.**

### 3.3 Exploit chain (both protocols share the shape)

1. Attacker signs up for their own tenant via self-service (§2) — a completely ordinary,
   legitimate account.
2. Attacker's tenant has (or trials into) a plan with `Identity.IdentityProviders.Enabled`
   — confirmed `true` for at least the **"Standard"** tier
   (`Entitlements.Infrastructure/Persistence/Seeding/EditionSeeder.cs:1653`, inside
   `GetStandardFeatureOverrides`, not an exclusive top/Enterprise-only tier — also `true`
   for two other tier blocks at `:1046` and `:1269`, `false` for `:823` and `:1482`) — and per SF-7,
   this flag isn't even backend-enforced, so the real population may be wider still.
3. Attacker registers their own SAML or custom-OIDC Identity Provider for their own tenant
   (`POST /api/v1/identity-providers`, gated only by the ordinary `[AdminOnly]` +
   `[PermissionRequired("identity_providers.create")]` — `IdentityProvidersController.cs:20,75`),
   supplying their own self-generated certificate (SAML) or their own self-hosted
   Authorization Server (OIDC).
4. Attacker completes a real login through their own IdP/Authorization Server, asserting
   the **target's** email (a platform admin's email, or — for OIDC, or for SAML+User — any
   other tenant's account email) as the authenticated subject.
5. Backend auto-links and issues a fully valid access+refresh token pair **as the target**,
   with the target's real roles/permissions/tenant — no interaction from the target required,
   and (per §7 below) the target's own 2FA provides zero protection against this specific
   vector.

### 3.4 Token refresh

`SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/RefreshTokenCommandHandler.cs`:
- `:57-68` — looks up by opaque token, checks `RevokedAt`/`ExpiresAt`.
- `:70-97` — rotates the refresh token (old one revoked+replaced — single-use rotation, correct).
- `:99-133` (**Admin branch**) — re-validates tenant `IsActive`/`IsSuspended` (`:106-126`) and
  `admin.IsActive || admin.IsDeleted || !admin.IsAccountActivated` (`:129-133`) **on every
  refresh**. This is exactly what the task asked to verify, and it's correct.
- `:173-180` (**User branch**) — only checks `user == null`. **No `IsActive`/`IsDeleted` check
  at all** (SF-5) — asymmetric with the Admin branch 40 lines above it.

### 3.5 Logout

`SCRIPE-Backend/src/Host/API/Controllers/Auth/AdminAuthController.cs:104-115` →
`RevokeRefreshTokenCommand` → `RevokeRefreshTokenCommandHandler.cs:30-54`: revokes the
refresh token row server-side (not just a client-side clear) **and** calls
`_permissionCache.InvalidateAdmin(...)` (defense-in-depth: a stolen still-valid access token
loses its permissions from the server-side cache once evicted). The currently-issued access
token itself remains bearer-valid until its own ~1h expiry (`AdminLoginCommandHandler.cs:585`,
`ExpiresAt: DateTime.UtcNow.AddHours(1)`) since JWT validation
(`Core.Infrastructure/DependencyInjection.cs:470-499`) is pure signature/issuer/audience/lifetime
— this is a standard, acceptable JWT trade-off given the short lifetime and is not filed as a
separate finding beyond noting it as the underlying mechanism behind SF-6.

**Verdict: NOT-YET-PASS — SF-1 (P0) blocks this flow.** Refresh/logout mechanics are otherwise
solid for Admins; SF-5 is the one asymmetric gap on the User side.

---

## 4. Flow 3 — Forgot-password → reset-password

**Admin path** (`AdminAuthController.cs:515-576` → `AdminRequestPasswordResetCommandHandler` /
`AdminResetPasswordWithOtpCommandHandler`):
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/AdminRequestPasswordResetCommandHandler.cs:66-73` — looks up the admin, but **always returns `OtpSendResponse(true, ...)` whether or not one was found** (`:69-73`) — enumeration-safe.
- `AdminRequestPasswordResetCommandHandler.cs:76-80` — rate-limited via `IOtpService.CanSendOtpAsync`.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Services/OtpService.cs:70-116` (`VerifyOtpAsync`) — single-use (`IsUsed`/`Invalidate()`, `:84-86,112`), time-limited (`ExpiresAt`, `:89-92`), attempt-limited (`MaxAttempts`, `:94-97,99-109`), **constant-time compare** (`CryptographicOperations.FixedTimeEquals`, `:104`). Solid.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/AdminResetPasswordWithOtpCommandHandler.cs:59-72` — OTP verify/consume before any mutation.
- `AdminResetPasswordWithOtpCommandHandler.cs:74-124` — tenant-scoping: reset targets only the OTP-authenticated caller's own admin record(s) across workspaces sharing that email; a malformed `TenantIds[]` entry is dropped, never widens scope (documented in-line, matches the encrypted-id contract's "case D" reasoning).
- `AdminResetPasswordWithOtpCommandHandler.cs:138-154` — **explicitly implements OWASP ASVS V3.3.3**: revokes *all* refresh tokens for every reset admin record after a successful reset. Strong.
- `AdminRequestPasswordResetCommandHandler.cs:84-100` — the "magic-link" delivery variant embeds the same OTP code as a URL query param (`?otp=CODE&email=...`); this is a minor increase in exposure surface (browser history / referrer / access logs) versus a long random token, but the code remains single-use/short-lived/attempt-limited regardless of delivery channel — not filed as a separate finding.

**User path** (`ResetPasswordWithOtpCommandHandler.cs` / `RequestPasswordResetCommandHandler.cs`):
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/RequestPasswordResetCommandHandler.cs:41-47` — enumeration-safe (same pattern as Admin).
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/ResetPasswordWithOtpCommandHandler.cs:38-76` — verifies/consumes OTP (`:41-53`), updates password (`:63`), invalidates remaining OTPs (`:66`) — **but never calls anything equivalent to `RevokeAllForAdminAsync`.** SF-4: the OWASP ASVS V3.3.3 fix that exists on the Admin sibling was never ported to the User sibling. A stolen User refresh token survives a "security" password reset.

**Verdict: NOT-YET-PASS for the User sub-flow (SF-4); PASS for the Admin sub-flow.** Both
sub-flows are enumeration-safe and the OTP primitive itself (single-use/time-limited/
attempt-limited/constant-time) is correctly implemented and shared by both.

---

## 5. Flow 4 — Invite-user → accept-invite → account activation

This codebase's only email-token "invite" flow is a tenant admin inviting another **Admin**
into their own tenant (`CreateAdminCommandHandler` with `SendSetupEmail=true`). There is no
separate token-based invite flow for regular `User` entities — Users are created via
self-registration (`RegisterUserCommandHandler`), which is a different flow (not an
invite/accept handoff) and out of this flow's scope as defined.

**Trace:** `AdminsController` → `CreateAdminCommand` → `CreateAdminCommandHandler` → email →
`SCRIPE-Frontend` `SetupAccountView.tsx` (`useAccountSetupViewModel.ts`) →
`GET /api/v1/account-setup/validate` → `POST /api/v1/account-setup/activate` →
`ActivateAccountCommandHandler`.

- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Admin/CreateAdminCommandHandler.cs:108-153` — tenant-scope check (`_dataScopeService.GetAccessibleTenantIdsAsync("admins.create", ...)`) **including the `else` branch for `TenantId == null`** (global-admin creation) — this is F-41's fix, confirmed still in place on direct read.
- `CreateAdminCommandHandler.cs:172-210` — role/group assignment goes through `RoleAssignabilityGuard.ValidateRoleIdsAsync` / `.ValidateUserGroupIdsAsync` (existence + `SYSTEM_SUPER_ADMIN` exclusivity + tenant-compatibility + priority/permission-subset escalation check) — this is F-33/F-40/F-52's fix, confirmed still wired into both list-validators on direct read.
- `CreateAdminCommandHandler.cs:275-288` — invited admin gets `IsAccountActivated = false` and an unguessable 64-random-byte password hash; a 32-random-byte setup token is generated and SHA-256-hashed for storage (`:283-287`, `GenerateSecureToken`/`HashToken` at `:416-429`).
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/ActivateAccountCommandHandler.cs:54-71` — token looked up **by hash** (`GetBySetupTokenHashAsync`), checked for `IsAccountActivated` (already-used) and `AccountSetupTokenExpiry` (24h). `:84-92` — single-use: `AccountSetupTokenHash`/`AccountSetupTokenExpiry` are cleared on success.
- **"Can it be accepted by someone other than the intended recipient?"** — the raw token is never echoed in any API response and is delivered only to `admin.Email` (`CreateAdminCommandHandler.cs:387-398`); it is 256 bits of entropy, so brute-forcing `/validate` or `/activate` is infeasible regardless of the controller-level `[EnableRateLimiting("Login")]` (`AccountSetupController.cs:22`). No weakness found here.
- **"Is the token validated against tenant/role scope at acceptance time, not just creation time?"** — tenant and roles are immutable foreign keys fixed at `CreateAdminCommandHandler` time (validated then, per above); `ActivateAccountCommandHandler` only ever sets the password and flips `IsAccountActivated`. There is nothing to re-validate at acceptance because nothing about scope is re-derived there — this is correct by construction, not a gap.
- **Gap found:** `SCRIPE-Backend/src/Host/API/Controllers/Auth/AccountSetupController.cs:81-100` (`POST /resend`) — doc comment: *"Requires authentication — only system admins can trigger this"* / handler doc comment: *"only a system admin or the tenant creator can trigger this"* — but the actual attribute is just `[Authorize]` (`:87`), and `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/ResendAccountSetupEmailCommandHandler.cs:19-60` has **no `ICurrentUser` dependency at all** — no tenant check, no permission check beyond "any authenticated admin." SF-3: any admin in any tenant can force-regenerate (and thereby silently invalidate) another tenant's pending admin's setup link, given only the target's encrypted `AdminId`. The new token is still only ever emailed to the real target (`ResendAccountSetupEmailCommandHandler.cs:110-133`), so this is a cross-tenant IDOR / nuisance-invalidation primitive, not a direct account-takeover — but it is a genuine, unenforced access-control claim (matches this recovery's established "doc comment claims a restriction the code doesn't implement" pattern, e.g. F-Identity-3).

**Verdict: NOT-YET-PASS (SF-3).** Core invite/accept/activate mechanics (token generation,
hashing, single-use, expiry, tenant/role binding at creation) are solid; the `resend`
side-door is the one real gap.

---

## 6. Flow 5 — Device/session revocation

Two distinct sub-systems exist under this name; both traced.

**A. "Sessions" = `RefreshToken` rows** (`AdminAuthController.cs:122-182`, `GET /sessions`,
`DELETE /sessions/{tokenId}`, `POST /sessions/revoke-all`):
- `AdminAuthController.cs:152-158` / `:172-176` — `adminId` is read from the caller's own JWT
  claim, never from the request body/route — `RevokeSessionCommandHandler.cs:52` additionally
  checks `token.AdminId != request.AdminId` server-side. No IDOR: an admin can only revoke
  their own sessions. Good.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/RevokeSessionCommandHandler.cs:39-79` and `RevokeAllSessionsCommandHandler.cs:33-69` — both **only** call `token.Revoke(...)` / `RevokeAllExceptAsync(...)` on the `RefreshToken` row(s). Neither touches `IAdminPermissionCache` nor anything that would affect an already-issued access token's validity.
- Per §3.4/§3.5's JWT-validation trace (pure signature/expiry, `Core.Infrastructure/DependencyInjection.cs:470-499`) and the fact that `[Authorize]`/`[AdminOnly]`-only endpoints never touch `IAdminPermissionCache` at all (only `[PermissionRequired]` ones do, via `PermissionAuthorizationHandler.cs:66-71`, which itself only forces a DB reload on a cache **miss** — and a miss only checks `IsActive`/`IsDeleted` on the *account*, `AdminPermissionCache.cs:278-288`, not "is this specific token/session still live"): **revoking one session/device does not invalidate that device's currently-issued access token.** It remains fully usable, indistinguishable from any other of that admin's valid tokens, for up to its own ~1h remaining lifetime — on `[Authorize]`/`[AdminOnly]`-only endpoints, for the full duration with zero re-check at all. SF-6.

**B. "Devices" = `DeviceRegistration` rows** (`RevokeDeviceCommand`/`RevokeDeviceCommandHandler.cs`):
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/IdentityContext/RevokeDeviceCommandHandler.cs:37-64` — owner check is correct (`device.AdminId/UserId == _currentUser.Id`, or `IsSystemProtectedAdmin`).
- `:66-76` — sets `IsRevoked`/`RevokedAt` on the device row and publishes `DeviceRevokedEvent`.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Domain/Events/IdentityContextEvents.cs` defines `DeviceRevokedEvent`; a repo-wide search found **zero event handlers subscribing to it** — the publish is a no-op today with respect to any live session. This looks like a separate bookkeeping concept (e.g. trusted-device/push-notification registration) from the `RefreshToken`-based "sessions," not a currently-wired kill-switch.

**Verdict: NOT-YET-PASS (SF-6).** "Once revoked, is access cut off on the very next request?"
— **No** for the device/session's already-issued access token; revocation only blocks
*future* token refreshes. This is a common, defensible trade-off in short-lived-JWT
architectures (and 1h is a reasonably short window), but it does not match the plain-language
expectation of "revoke this device" and was not previously stated this precisely anywhere in
the ledger, so it's recorded here rather than assumed.

---

## 7. Flow 6 — MFA (2FA)

MFA **is built** (TOTP + backup codes) for Admin accounts. Traced both the enforcement point
and every login method that could route around it.

**Enforcement (password login):**
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/AdminLoginCommandHandler.cs:449-458` — when `admin.IsTwoFactorEnabled`, `AuthenticateSingleAdminAsync` returns `Requires2FA: true` with `AccessToken: null!`/`RefreshToken: null!` — **no tokens are issued at step 1.** A client that simply "doesn't call" the verify step gets nothing; there is no way to skip straight to authenticated access via this path.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/Verify2FACommandHandler.cs:114-124` — **re-verifies the password** in the same request as the 2FA code (not just "identifier + code") — an attacker who doesn't have the password cannot use this endpoint to brute-force just the TOTP code.
- `Verify2FACommandHandler.cs:132-149` — TOTP tried first, backup code as fallback (`VerifyAndConsumeBackupCode` — single-use).
- `Verify2FACommandHandler.cs:152-162` — `CheckAndTrackTotpReplay` blocks re-use of the same TOTP code within 60s.
- `Verify2FACommandHandler.cs:115-124` — failed attempts increment `FailedLoginAttempts` and can trigger the same lockout as password login.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/VerifyPhoneOtpLoginCommandHandler.cs:216` — the Phone-OTP passwordless login path **correctly** branches into the same 2FA challenge for admins who have it enabled.

**Bypass found (SF-2) — 3 alternate login methods never check the flag at all:**
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Auth/VerifyMagicLinkLoginCommandHandler.cs` — whole file greped and read; `AuthenticateAdminAsync` (`:200-266`) issues a full JWT unconditionally. **No reference to `IsTwoFactorEnabled` anywhere.** The file's own doc comment (`:20-25`) explicitly claims *"All account-health checks are identical to password login — no weaker path"* — this claim is false with respect to 2FA specifically; password login has a hard `Requires2FA` branch and magic-link has none.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/Passkey/PasskeyHandlers.cs` (`VerifyPasskeyAuthenticationHandler`, `:364-...`) — no `IsTwoFactorEnabled` reference (grep-confirmed repo-wide for this file). Arguably lower-severity in isolation since WebAuthn/passkey is itself a strong, phishing-resistant factor — but it is still a silent, undocumented divergence from the password+2FA policy an admin explicitly opted into.
- `SCRIPE-Backend/src/Modules/Identity/Identity.Application/Commands/QrLogin/QrLoginHandlers.cs` — no `IsTwoFactorEnabled` reference (grep-confirmed).
- **Both SSO paths** (§3.1–3.2) — `AuthenticateExternalSamlUserCommandHandler.cs:110-137,201-212` and `ProcessOidcCallbackCommandHandler.cs:255-345,346-386` — neither checks the flag. This is the same compounding point noted under SF-1: an admin's 2FA provides **zero** protection against the SF-1 cross-tenant SSO impersonation vector specifically, since that vector never reaches a 2FA check at all.

**Verdict: NOT-YET-PASS (SF-2).** The core TOTP mechanism (password+2FA, and Phone-OTP+2FA) is
well-built and cannot be skipped by a client that omits the verify call. But three other
built-in login methods, plus both SSO protocols, route around the 2FA flag entirely, so an
admin who believes "I have 2FA on" is only actually protected on 2 of the ~7 login methods
this system exposes.

---

## 8. Overall verdict

**NOT-YET-PASS.**

### Blocking findings (must fix or explicitly contain before this recovery can call
cross-cutting auth flows closed)

1. **SF-1 (P0)** — SSO auto-link (SAML + OIDC) resolves accounts by unverified/unscoped
   email, enabling cross-tenant and platform-admin impersonation. Root cause is two
   independent defects that compound each other:
   - `AdminRepository.GetByEmailAsync` (unscoped default arg) / `UserRepository.GetByEmailAsync`
     (explicit `.IgnoreQueryFilters()`) / `AdminRepository.FindByEmailAcrossTenantsAsync`
     (explicit `.IgnoreQueryFilters()`) are used for **first-contact identity resolution**
     with no requirement that the matched account's tenant relate to the registering
     Identity Provider's tenant.
   - `OidcClientService.DecodeIdTokenClaims` never validates the ID token's signature,
     issuer, or audience at all — it trusts the token-endpoint response verbatim, which for
     a tenant-registered custom OIDC provider is attacker-controlled.
   - Recommended fix shape (not applied — read-only investigation): bind the auto-link
     account search to `provider.TenantId` (reject/require manual linking for a
     platform-provider match unless explicitly designed for that), and add real ID-token
     signature verification (JWKS-based) plus `iss`/`aud` checks before trusting any claim.
2. **SF-2 (P2)** — extend the `IsTwoFactorEnabled` challenge to Magic-Link, Passkey, and
   QR login (or make the product decision explicit and update the false doc-comment claim
   in `VerifyMagicLinkLoginCommandHandler.cs`), and decide whether SSO should also honor it.
3. **SF-3 (P2)** — add a tenant/ownership check (or a dedicated permission) to
   `ResendAccountSetupEmailCommandHandler`.
4. **SF-4 (P2)** — port the OWASP ASVS V3.3.3 "revoke all sessions on reset" fix from
   `AdminResetPasswordWithOtpCommandHandler` to `ResetPasswordWithOtpCommandHandler`.
5. **SF-5 (P2)** — add an `IsActive`/`IsDeleted` check to `RefreshTokenCommandHandler`'s
   User branch, matching its Admin branch.
6. **SF-6 (P2/P3)** — decide and document whether device/session revocation is expected to
   be same-request-immediate; if so, this needs either a short access-token lifetime plus a
   per-request revocation check, or a real design (e.g., a `jti` blocklist checked at the
   authorization layer). If the current "blocks future refresh only" behavior is the
   intended trade-off, say so in the session-management UI copy so it doesn't silently
   under-deliver on user expectation.
7. **SF-7 (P3)** — enforce `Identity.IdentityProviders.Enabled` server-side (either via
   `IRequireFeature` on `CreateIdentityProviderCommand` or inside
   `CanCreateIdentityProviderAsync`), independent of fixing SF-1 itself.

### Confirmed clean (re-verified this pass, not just carried forward)

- SAML open-redirect (F-Identity-1) and token-in-URL leak (F-55) fixes are intact.
- Signup email verification is a hard precondition of account creation (no unverified-account
  access window).
- Admin-invite activation token: single-use, hashed, time-limited, correctly bound.
- Admin forgot/reset-password: enumeration-safe, OTP is single-use/time-limited/
  attempt-limited/constant-time, revokes all sessions on reset.
- Admin 2FA (password+TOTP and Phone-OTP+TOTP paths): cannot be skipped by omitting the
  verify call; verify step re-checks the password; TOTP replay-protected; backup codes
  single-use.
- `RoleAssignabilityGuard` wiring in `CreateAdminCommandHandler` (F-33/F-40/F-41/F-52) is
  still correctly in place.
- Logout revokes the refresh token server-side and evicts the permission cache (not merely a
  client-side clear).
- Session-revocation self-scoping (`RevokeSessionCommandHandler`'s `AdminId` ownership check)
  has no IDOR.
