---
name: scripe-security-crypto
description: Manages PBAC authorization, tenant isolation, AES-GCM encryption, key rotation, and cryptographic operations.
---

# SCRIPE Security & Cryptographic Lifecycle Skill

> **PURPOSE:** Enforces SCRIPE's 5-layer defense architecture, manages declarative PBAC permissions, and automates cryptographic key rotation, rewrapping, and verification.

---

## 1. Quick Command Dispatch

```bash
# 1. Cryptographic Key Status
scripe crypto status

# 2. Test Encryption & Decryption Roundtrip
scripe crypto verify

# 3. Rotate Encryption Keys
scripe crypto rotate

# 4. Re-encrypt Records Under New Key
scripe crypto rewrap -m <ModuleName> <EntityName>

# 5. Full Cryptographic Verification Audit
scripe crypto all

# 6. Discover Provisioned Permissions
scripe list permissions
```

For key lifecycle states and envelope encryption design, see [crypto-lifecycle.md](references/crypto-lifecycle.md).

---

## 2. 5-Layer Security Defense Model

1. **Layer 1: Network & Edge**
   - TLS 1.3 only.
   - Rate limiting: `per-user` (100 req/min), `login` (10 req/5min), `global` (1000 req/min).
   - Strict CORS: Only authorized origin domains (dev: `localhost:3000`).
2. **Layer 2 (Authentication & Sessions)**
   - Policy-driven JWT access tokens (`Jwt:ExpiryMinutes` 30 min default; overridden per tenant/edition via `SessionTimeoutMinutes` and `Identity.Session.TimeoutMinutes`), `scripe_refresh_token` httpOnly rotating cookies (`Secure`, `SameSite=None` cross-origin / `SameSite=Lax` localhost dev; configurable `RefreshTokenExpiryDays` with non-extending `AbsoluteExpiresAt` ceiling and `AccountRevocationCache`), and TOTP 2FA / FIDO2 Passkeys (`Require2FA` enforced via `mfa_enroll`).
3. **Layer 3: Policy-Based Access Control (PBAC)**
   - Permission format: `<Module>.<Resource>.<Action>` (e.g. `Venue.Court.Create`).
   - Declarative `[Authorize(Permissions.Venue.Court.Create)]` on controllers.
4. **Layer 4: Tenant Data Isolation**
   - Global EF Core query filters: `.HasQueryFilter(e => e.TenantId == _currentTenant.Id)`.
   - Sensitive columns encrypted via AES-256-GCM.
5. **Layer 5: Immutable Audit Logging**
   - All mutations logged with `UserId`, `TenantId`, `Timestamp` (UTC), `Action`, and JSON state diffs.

---

## 3. Destructive Cryptographic Operations (Safety Law)

- `scripe crypto revoke <KeyId> --confirm`: Permanently revokes an encryption key.

> ⚠️ **STRICT ENFORCEMENT:**  
> Revoking an active key renders encrypted historical records unreadable if they have not been re-wrapped.  
> Agents MUST NEVER run `crypto revoke` without explicit user instruction.

---

## 4. Multi-Tenant Auth, Pre-Auth Query Filters, Encrypted ID & Federated SSO Invariants

1. **Pre-Auth & Cross-Tenant `.IgnoreQueryFilters()` Law:** Anonymous auth, SSO callbacks, passwordless verification, PAT/`X-API-Key` auth, and Platform-Admin cross-tenant handlers run with `_currentTenant.Id == null`. Always apply `.IgnoreQueryFilters()` with explicit `!e.IsDeleted` and tenant/active/lockout predicates; persist login timestamps via atomic `ExecuteUpdateAsync` (`UpdateLastLoginAtAsync`) rather than `_adminRepository.Update(admin)`.
2. **Encrypted ID `EncryptedGuidModelBinder` / `_idEncryption.TryDecrypt` Law:** Zero `Guid.TryParse` on external encrypted IDs (`tenantId`, `providerId`, `sessionId`, `id`). Always bind via `EncryptedGuidModelBinder` or `_idEncryption.TryDecrypt`. Fail closed (`422 ENTITY_INVALID_ID` or `404`) on undecryptable non-empty `tenantId` — never fall back to `null` (Platform Admin scope).
3. **Federated Cryptographic Proof Law:**
   - Cryptographically verify Apple/Microsoft/Google/OIDC tokens via `JsonWebTokenHandler` + JWKS (`MapInboundClaims = false`, `ValidIssuer`, `ValidAudience`, lifetime, signing key; per-request `HttpRequestMessage` only) and SAML assertions via mandatory IdP X.509 cert (`SamlCertificateHelper`, `AllowedAudienceUris`, `AllowedIssuer`, `InResponseTo`).
   - Look up `ExternalLogin` by `(IdentityProviderId, ProviderKey == sub)` first; block subject-swap (`sso.subjectMismatch`); auto-link by email only when `EmailVerified == true`.
   - Enforce server-side single-use `IExternalAuthStateStore` tickets (`state`, `nonce`, `purpose`, `linkAdminId`, allowlisted `redirectUri`). Legacy direct-link endpoints return `410 Gone`; linking requires Sudo-gated `/api/v1/auth/admin/external-logins/initiate-link` and unlinking blocks removing the sole auth method.
   - Enforce `HybridMfaPolicy.RequiresSecondFactor` across OIDC/OAuth2/SAML/Magic Link/Phone OTP, issuing single-use `TwoFactorPendingToken` (`ITwoFactorPendingTicketService`) with empty tokens until `POST /api/v1/auth/{admin|user}/2fa/verify`.
4. **Zero Mock Security Catalogs & Zero Dead Security Tables Law:**
   - Never serve mock/hardcoded SSO catalogs; query active DB `IdentityProvider` rows (`IsActive == true`) honoring `inherit`/`custom` mode and slug shadowing.
   - Enforce every persisted security table live at runtime: PAT `scr_pat_...` (`PersonalAccessTokenAuthenticationHandler` + `pat_scope` intersection without `SystemProtected` bypass), `X-API-Key` (`ApiKeyUsageMiddleware`), `AdminDelegation` (live permission resolution + revoke invalidation), Global CIDR (`TrustedCidrEnforcementMiddleware` across all modules), and `IdentityProvider.IsActive` / `TrustIdpMfa`.
