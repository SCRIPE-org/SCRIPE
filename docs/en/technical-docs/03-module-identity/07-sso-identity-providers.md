# SSO & Identity Providers

OIDC/OAuth2 SSO architecture, PKCE flow, identity provider model, external login linking, OAuth applications, claim mapping, and full API reference.

SCRIPE supports Single Sign-On (SSO) via external OIDC identity providers. This page covers the complete SSO architecture: PKCE authorization code flow, the identity provider entity model, external login linking, OAuth application registration, claim mapping, tenant scoping, and all API endpoints.

## How SSO Works

SCRIPE uses the Authorization Code Flow with PKCE (Proof Key for Code Exchange) for SSO. This is the most secure OAuth2 flow, recommended by the OAuth 2.1 specification for all client types.

### Step 1: 1. Provider Discovery

The login surface at https://auth.scripe.org (or tenant origin) fetches enabled external providers via GET /api/v1/auth/oidc/providers/admin (or user discovery), honoring Tenancy:AuthBaseUrl and OriginRouting.

### Step 2: 2. Server-Side PKCE & State Ticket

When the user clicks an SSO provider, the frontend calls POST /api/v1/auth/oidc/challenge. The backend generates the cryptographic code_verifier, nonce, state, and validated returnOrigin inside a server-side ExternalAuthStateTicket (never browser sessionStorage) and returns the IdP authorization URL.

### Step 3: 3. External IdP Redirect (Central Callback)

The browser redirects directly to the external IdP with redirect_uri pinned to central https://api.scripe.org/api/v1/auth/oidc/callback (or /api/v1/auth/saml/acs/{providerId}). No secrets or PKCE verifiers reside in client storage.

### Step 4: 4. Central Callback & Handoff Ticket

The user authenticates at the external IdP (Azure AD, Google, Okta, etc.) and returns to api.scripe.org. The backend consumes ExternalAuthStateTicket, exchanges the code server-side, evaluates tenant suspension and MFA gates, mints a 120s SHA-256 ExternalAuthHandoffTicket, and 302-redirects to auth.scripe.org/sso/continue or verified {ReturnOrigin}/sso/callback.

### Step 5: 5. Single-Use Handoff & Origin Session Establish

The destination /sso/callback or /sso/continue page calls POST /api/v1/auth/sso/handoff (or /api/auth/session/establish HMAC relay on custom domains) to atomically consume the 120s ExternalAuthHandoffTicket and hydrate memory JWT + HttpOnly Lax refresh cookie state.

## PKCE & Central Handoff Security Model

Server-side ExternalAuthStateTicket persistence eliminates browser sessionStorage PKCE/state exposure. Central callbacks mint single-use 120s SHA-256 ExternalAuthHandoffTicket payloads claimed atomically via auth:ext-handoff-used:{sha256}, binding returnOrigin against IVerifiedOriginEvaluator to block open redirects and authorization-code interception.

| Component | Purpose |
| --- | --- |
| code_verifier | Cryptographically random string held server-side inside ExternalAuthStateTicket (never browser sessionStorage) |
| handoffCode / handoffState | 120s single-use ExternalAuthHandoffTicket indexed by SHA-256 hex digest (auth:ext-handoff:{sha256}) with atomic Replay Guard (auth:ext-handoff-used:{sha256}) |
| code_challenge | SHA-256 hash of the code_verifier sent to the IdP |
| state | CSRF protection — verified on callback |
| Authorization Code | One-time code from IdP, exchanged server-side |

## Identity Provider Entity

The IdentityProvider entity stores all OIDC configuration for an external IdP. Each provider is optionally scoped to a tenant (TenantId = null means system-wide).

| Field | Type | Description |
| --- | --- | --- |
| Name | string(100) | Human-readable provider name (e.g., 'Corporate Azure AD') |
| Slug | string(50) | URL-safe identifier, unique per tenant |
| Protocol | string(30) | Authentication protocol: oidc, oauth2, saml (future) |
| TenantId | Guid? | Null = system-wide; set = tenant-specific provider |
| Authority | string(500) | OIDC issuer URL for discovery document |
| ClientId | string(200) | OAuth2 client_id registered with the provider |
| ClientSecretEncrypted | string(500) | AES-encrypted secret, never returned to frontend |
| Scopes | string(1000) | OAuth2 scopes (default: openid profile email) |
| ClaimMappingJson | string(2000) | JSON mapping external claims to SCRIPE claims |
| EnabledForAdmins | bool | Show on admin login page |
| EnabledForUsers | bool | Show on user login page |
| ButtonColor | string(50) | CSS color for branded login button |
| ButtonLabel | string(200) | Custom button text |
| DisplayOrder | int | Sort order on the login page |

## External Login Linking

Authenticated account linking requires Sudo elevation (X-Sudo-Token) via POST /api/v1/auth/admin/external-logins/initiate-link (direct /external-logins/link is removed with 410 Gone). The IdP returns to the central callback on api.scripe.org, mints a link-purpose ExternalAuthHandoffTicket, and completes linking before returning to /account/security?ssoLinked=success.

1. Admin signs in with username/password (native credentials on admin.scripe.org / *.admin.scripe.org)
2. Navigates to Account → Security (/account/security) → External Logins
3. Satisfies Sudo elevation (<SudoVerificationModal /> / X-Sudo-Token) when clicking 'Link External Account'
4. Frontend calls POST /api/v1/auth/admin/external-logins/initiate-link (direct /external-logins/link returns 410 Gone); server persists ExternalAuthStateTicket
5. IdP returns centrally to https://api.scripe.org/api/v1/auth/oidc/callback (or /api/v1/auth/saml/acs/{providerId}), creating the ExternalLogin record and minting a link-purpose ExternalAuthHandoffTicket
6. Browser completes handoff via POST /api/v1/auth/sso/handoff and redirects to /account/security?ssoLinked=success

## OAuth Applications

OAuth Applications are third-party apps that authenticate against SCRIPE as an OIDC server. Each app gets a Client ID and Client Secret, with configurable redirect URIs, scopes, and PKCE enforcement.

| Field | Description |
| --- | --- |
| Application Name | Display name for the third-party app |
| Client ID | Auto-generated unique identifier |
| Client Secret | Auto-generated secret (shown only once on creation) |
| Client Type | Confidential (server-side) or Public (SPA/mobile) |
| Redirect URIs | Allowed callback URLs |
| Allowed Scopes | openid, profile, email, roles (configurable) |
| PKCE Required | Enforce Proof Key for Code Exchange |

## Claim Mapping

When an external IdP uses non-standard claim names, the ClaimMappingJson field maps them to SCRIPE's expected claims. If null, standard OIDC claim names (sub, email, name) are used.

```json
{
  "sub": "oid",
  "email": "preferred_username",
  "name": "display_name",
  "given_name": "first_name",
  "family_name": "last_name"
}
```

## Tenant Scoping

Identity Providers are tenant-scoped via the TenantId column. Providers with null TenantId are system-wide (available to all tenants). The backend automatically filters providers by the current admin's tenant context.

> [!NOTE]
> Host admins can manage any tenant's SSO providers by using the 'Enter Tenant World' feature from the Tenants page. This scopes all API calls to the target tenant without needing to log in as that tenant's admin.

## Custom-Domain First-Party Session Micro-Relay & Dynamic CORS

Verified custom tenant domains cannot share cross-site cookies with api.scripe.org, so Node session host exposes three fail-closed routes (/api/auth/session/establish, /api/auth/session/refresh, /api/auth/session/logout) gated by same-origin Sec-Fetch-Site/Origin checks and signed with HMAC-SHA256 (X-Scripe-Session-Relay-Ts/Nonce/Client-Ip/Sig, 30s skew, 60s atomic nonce in SessionRelayAuthenticator, rate-limited by X-Scripe-Session-Relay-Client-Ip, and honoring X-Scripe-Relay-Refresh-MaxAge: 0 ephemeral staySignedIn=false cookies). When SSO on auth.scripe.org/sso/continue requires SCRIPE 2FA, PostMfaHandoffHelper, TenantOriginOwnershipValidator, and ssoTwoFactorBridge.ts mint a post-MFA ExternalAuthHandoffTicket back to {ReturnOrigin}/sso/callback. Production Cloudflare edge requires X-Scripe-Origin-Verify on api.scripe.org, ForwardedHeaders ForwardLimit=2, Saml:SpBaseUrl=https://api.scripe.org, Entra email+xms_edov claims, GitHub user:email read:user scopes, and 2-step SAML ACS setup.

## Split App vs. Central SSO Logout (scr.oidc.session)

Logout accepts logoutScope ('app' default or 'central'). CookieAuthMiddleware and AuthLogoutScopeHelper preserve the central OpenIddict server cookie (scr.oidc.session) during silent /refresh, /sso/handoff, /complete-workspace-selection, and app-scoped logouts so signing out of one workspace tab clears local bearer and refresh cookies without destroying the user's central SSO session; passing logoutScope: 'central' clears scr.oidc.session across the identity plane.

| Provider / Edge Layer | Protocol & Canonical Callback | Mandatory Production Setup & Invariants |
| --- | --- | --- |
| Cloudflare & Railway Edge (api.scripe.org / auth.scripe.org) | Orange Cloud on api.scripe.org · Grey Cloud DNS-only on auth/admin.scripe.org | Inject X-Scripe-Origin-Verify via Cloudflare Transform Rule (/health/ready probe bypass); set ForwardedHeaders__ForwardLimit=2 + KnownNetworks__0 on Railway (fixes OpenIddict ID2083); set Saml__SpBaseUrl=https://api.scripe.org and SCRIPE_API_INTERNAL_URL=https://api.scripe.org/api |
| Google Workspace | oidc · GET https://api.scripe.org/api/v1/auth/oidc/callback | Authority https://accounts.google.com; scopes 'openid email profile'; PKCE S256; keep TrustIdpMfa = false so HybridMfaPolicy enforces SCRIPE 2FA/Passkey when required |
| Microsoft Entra ID (Azure AD) | oidc · GET https://api.scripe.org/api/v1/auth/oidc/callback | Authority https://login.microsoftonline.com/<Tenant-GUID|organizations|common>/v2.0 (replace literal {tenant-id} before Test Connection); enable optional ID token claims 'email' and 'xms_edov' for verified-email auto-linking |
| GitHub OAuth2 | oauth2 + PKCE S256 · GET https://api.scripe.org/api/v1/auth/oidc/callback | Authorize https://github.com/login/oauth/authorize, Token https://github.com/login/oauth/access_token, UserInfo https://api.github.com/user (User-Agent: SCRIPE-SSO/1.0); mandatory scopes 'user:email read:user' (queries /user/emails for verified address); TrustIdpMfa = false |
| Enterprise SAML 2.0 (Okta / Entra SAML / ADFS / Ping) | saml · POST https://api.scripe.org/api/v1/auth/saml/acs/{encryptedProviderId} | Two-step setup: create provider in SCRIPE first with SamlIdpEntityId, SamlSsoUrl & X.509 SamlCertificate to obtain encrypted ACS URL; register SP Entity ID https://api.scripe.org at IdP; rejects unsolicited IdP-initiated assertions (RelayState + InResponseTo) and enforces verified TenantDomain on Global SAML (SEC-SAML-01) |
| Custom-Domain + Hybrid-2FA Post-MFA Bridge (#227/#228) | POST /api/v1/auth/admin|user/2fa/verify -> POST /api/v1/auth/sso/handoff | PostMfaHandoffHelper + TenantOriginOwnershipValidator + ssoTwoFactorBridge.ts mint a post-MFA 120s ExternalAuthHandoffTicket on auth.scripe.org/sso/continue and return cleanly to verified {ReturnOrigin}/sso/callback |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/oidc/providers/admin` | [List SSO providers for admin login] | Public | -- |
| `GET` | `/api/v1/auth/oidc/providers/user` | [List SSO providers for user login] | Public | -- |
| `POST` | `/api/v1/auth/oidc/challenge` | [Create server-side ExternalAuthStateTicket + PKCE challenge & IdP URL] | Public | -- |
| `GET` | `/api/v1/auth/oidc/callback` | [Central OIDC callback on api.scripe.org consuming ExternalAuthStateTicket and minting 120s ExternalAuthHandoffTicket] | Public ([AllowAnonymous]) | -- |
| `POST` | `/api/v1/auth/saml/acs/{providerId}` | [Central SAML 2.0 ACS handler validating XML signatures and minting 120s ExternalAuthHandoffTicket] | Public ([AllowAnonymous]) | -- |
| `POST` | `/api/v1/auth/sso/handoff` | [Atomically redeem 120s SHA-256 ExternalAuthHandoffTicket (auth:ext-handoff-used:{sha256})] | Public ([AllowAnonymous]) | -- |
| `POST` | `/api/v1/auth/oidc/callback` | [Direct OIDC POST callback exchange (single-origin / continuation flows)] | Public | -- |
| `POST` | `/api/auth/session/establish` | [Node session host custom-domain HMAC micro-relay setting first-party __Host-scripe_refresh_token] | Same-Origin + HMAC-SHA256 Relay | -- |
| `POST` | `/api/auth/session/refresh` | [Node session host custom-domain HMAC micro-relay rotating __Host-scripe_refresh_token] | __Host-scripe_refresh_token + HMAC Relay | -- |
| `POST` | `/api/auth/session/logout` | [Node session host custom-domain HMAC micro-relay forwarding logoutScope ('app' or 'central') and clearing local cookie] | __Host-scripe_refresh_token + HMAC Relay | -- |
| `GET` | `/api/v1/IdentityProviders` | [List identity providers (CRUD)] | Required | `identity_providers.view` |
| `POST` | `/api/v1/IdentityProviders` | [Create identity provider] | Required | `identity_providers.create` |
| `PUT` | `/api/v1/IdentityProviders/{id}` | [Update identity provider] | Required | `identity_providers.update` |
| `DELETE` | `/api/v1/IdentityProviders/{id}` | [Delete identity provider] | Required | `identity_providers.delete` |
| `POST` | `/api/v1/IdentityProviders/{id}/test` | [Test OIDC connection] | Required | `identity_providers.update` |
| `GET` | `/api/v1/OAuthApplications` | [List OAuth applications (CRUD)] | Required | `oauth_apps.view` |
| `POST` | `/api/v1/OAuthApplications` | [Create OAuth application] | Required | `oauth_apps.create` |
| `POST` | `/api/v1/OAuthApplications/{id}/regenerate-secret` | [Regenerate client secret] | Required | `oauth_apps.update` |

---

## See Also

- [Authentication Deep Dive](../../technical-docs/03-module-identity)
- [API Security](../../technical-docs/22-security)
- [Enterprise SSO Architecture (Federation & Keycloak Alternative)](../../technical-docs/03-module-identity)

