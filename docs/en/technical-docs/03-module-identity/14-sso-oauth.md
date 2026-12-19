# Enterprise SSO Architecture (Federation & Keycloak Alternative)

Enterprise-grade Authentication Server capable of replacing Keycloak, Okta, and Auth0. Native OIDC Identity Providers, OAuth Application registration, PKCE enforcement, and isolated tenant federations.

SCRIPE is built as a complete Enterprise Identity and Access Management (IAM) Server relying on OpenIddict. It handles both sides of the SSO equation: First, as a federated Identity Provider (Client) connecting to Google/Azure AD, and Second, as an OAuth2/OIDC Authorization Server replacing Keycloak.

## Massive IAM Capabilities

### Fingerprint Global & Per-Tenant External Identity Providers

Federate instantly with external OIDC/OAuth2 providers (Google, Azure AD, Okta, AWS Cognito). SuperAdmins can configure Global providers for all users, while Tenant Admins can bind their own isolated Corporate Azure AD or Workspace directly from the Admin Panel, enabling zero-code B2B SSO setups.

### KeyRound SCRIPE as the Identity Server

Replace Keycloak entirely. Register third-party business systems, mobile apps, and external dashboards directly into SCRIPE via the Admin Panel. Issue Client IDs and Secrets, control scopes, and generate enterprise-grade JWTs backed by SCRIPE's identity store.

### Shield Strict PKCE & Zero-Code Config

The deprecated Implicit Flow is eradicated. All authentication is strictly enforced via Proof Key for Code Exchange (PKCE). Easily toggle integrations on or off, define claim mapping rules, and manage secrets without touching a single line of backend code.

### Building2 Multi-Tenant Realm Isolation

Every tenant is an isolated IAM realm. If Tenant A connects to their Corporate Azure AD, Tenant B has absolutely no visibility. Tenant A issues credentials to its own OAuth apps without polluting the global root infrastructure.

## IAM Setup Guide (Admin Panel)

Configuring SCRIPE as your primary authentication gateway via the Admin UI:

### Step 1: 1. Bind an External Identity Provider (Client Mode)

Navigate to `/settings/identity-providers`. Enter the Discovery/Authority URL, Client ID, and Secret from Azure AD or Google. You can mark this provider as 'Global' (all tenants) or bind it to your specific Tenant.

### Step 2: 2. Automatic Claim Mapping

Configure requested scopes (openid, profile, email). SCRIPE automatically maps external JWT claims (like `preferred_username`, `picture`, `given_name`) to internal Admin/User profiles, enabling Just-In-Time (JIT) provisioning instantly.

### Step 3: 3. Enforce IAM Policies

Decide whether the provider is for Admins (back-office) or Users (front-office). Identity bindings are strictly typed—preventing an external User from escalating into an Admin session.

### Step 4: 4. Register Third-Party Apps (Server Mode)

Navigate to `/settings/oauth-apps` to make SCRIPE the SSO provider for external software (e.g., your custom mobile app). Define Public (SPA) or Confidential (Backend) profiles entirely via the UI.

### Step 5: 5. Jwks Uri & Discovery

External applications simply point their Authority to `https://your-scripe-instance.com`. SCRIPE automatically serves the `/.well-known/openid-configuration` and `/.well-known/jwks` discovery endpoints.

## IAM Control Center Settings

The Admin Panel provides two dedicated control centers for IAM: Identity Providers (for inbound federation) and OAuth Applications (for outbound authorization server capabilities).

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## The Decoupled OIDC Architecture

SCRIPE cleanly separates the protocol handshake from the UI login form. When acting as a Relying Party to Azure AD, SCRIPE redirects the user, accepts the callback, validates the external JWT, and then issues its OWN internal JWT, completely decoupling internal authorization from the external provider.

1. User visits https://auth.scripe.org (or tenant login origin) — OriginRouting and Tenancy:AuthBaseUrl discover enabled SSO providers via GET /api/v1/auth/oidc/providers/admin
2. User clicks a provider button → frontend calls POST /api/v1/auth/oidc/challenge → backend stores code_verifier, nonce, state, and validated returnOrigin in server-side ExternalAuthStateTicket (never sessionStorage)
3. Browser redirects to the external IdP (Azure AD, Google, Okta, etc.) with redirect_uri pinned to central https://api.scripe.org/api/v1/auth/oidc/callback (or /api/v1/auth/saml/acs/{providerId})
4. IdP returns authorization code / SAML assertion centrally to api.scripe.org; backend exchanges code server-side using the stored code_verifier and validates tenant status + HybridMfaPolicy
5. Backend mints a 120s single-use SHA-256 ExternalAuthHandoffTicket (auth:ext-handoff:{sha256}) and 302-redirects to https://auth.scripe.org/sso/continue (workspace picker / 2FA) or verified {ReturnOrigin}/sso/callback?code=&state=
6. Destination callback calls POST /api/v1/auth/sso/handoff (or the Node host’s /api/auth/session/establish HMAC micro-relay on verified custom domains) to atomically claim auth:ext-handoff-used:{sha256}
7. Custom domains receive a first-party __Host-scripe_refresh_token (HttpOnly, Secure, SameSite=Lax) cookie, while platform origins use {CookiePrefix}_refresh_token + memory JWT
8. Frontend keeps bearer tokens in memory (useAppStore), validates tab principal scope via BroadcastChannel + ActivePrincipal, and routes cleanly while preserving scr.oidc.session across app-scoped logouts

## Central Identity Federation & Custom-Domain Relay

Under Authentication:CentralFederation (Tenancy:AuthBaseUrl & OpenIddict:FrontendBaseUrl -> https://auth.scripe.org), verified custom tenant domains authenticate seamlessly through HMAC-signed session relay routes on the Node host (/api/auth/session/establish, /refresh, /logout -> __Host-scripe_refresh_token with X-Scripe-Session-Relay-Client-Ip rate-limit partitioning and X-Scripe-Relay-Refresh-MaxAge: 0 staySignedIn=false parity), PostMfaHandoffHelper + ssoTwoFactorBridge.ts post-MFA custom-domain bridging, and IVerifiedOriginEvaluator dynamic CORS/CSRF. Native admin login and Dual-RP WebAuthn passkeys remain locked on admin.scripe.org (EnableCentralNativeAndPasskeyMigration: false, WebAuthn:UserVerification = 'required', PasskeyAuthLimit = 12) with 0-error --idempotent migrations across PostgreSQL 18, SQL Server 2025, and live Oracle 21c XE.

| Setting / Route | Role | Security Invariant |
| --- | --- | --- |
| Authentication:CentralFederation | Master feature-flag block in CentralFederationOptions.cs | Enables central callbacks, SHA-256 handoff, dynamic CORS/CSRF, custom-domain relay, and keeps EnableCentralNativeAndPasskeyMigration = false |
| Tenancy:AuthBaseUrl & OpenIddict:FrontendBaseUrl | Decoupled interactive UI origin (https://auth.scripe.org) | Separates central Auth/Consent UI from https://api.scripe.org external callbacks and workspace dashboards |
| /api/auth/session/{establish,refresh,logout} | First-party Node session host HMAC micro-relay for custom domains | Enforces Sec-Fetch-Site/Origin + HMAC-SHA256 (30s skew, 60s atomic nonce, X-Scripe-Session-Relay-Client-Ip rate-limit partitioning, X-Scripe-Relay-Refresh-MaxAge: 0 staySignedIn=false parity); issues __Host-scripe_refresh_token |
| PostMfaHandoffHelper & ssoTwoFactorBridge.ts | Custom-domain + Hybrid-2FA post-MFA handoff bridge (#227/#228) | When SSO login on auth.scripe.org/sso/continue requires SCRIPE 2FA, Verify2FA / VerifyUser2FA validates TenantOriginOwnershipValidator and mints a post-MFA ExternalAuthHandoffTicket back to {ReturnOrigin}/sso/callback |
| IVerifiedOriginEvaluator | 60s generation-cached custom-domain verifier | Authorizes active non-suspended verified tenant origins dynamically in DynamicVerifiedCorsPolicyProvider and CSRF guards |
| WebAuthn:UserVerification & Multi-DB Parity | Dual-RP Passkey & 3-Engine Identity Schema | Enforces UserVerification = 'required' and PasskeyAuthLimit = 12 (15m) with 0-error --idempotent migrations across PostgreSQL 18, SQL Server 2025 & live Oracle 21c XE (IDENTITY schema) |
| Cloudflare Edge & External IdP Setup | api.scripe.org (Orange Cloud) & auth.scripe.org (Vercel Grey Cloud) | Requires X-Scripe-Origin-Verify Transform Rule, ForwardedHeaders ForwardLimit=2 + KnownNetworks, Saml:SpBaseUrl=https://api.scripe.org, Entra email+xms_edov claims, GitHub user:email read:user scopes, and 2-step SAML ACS setup |

## Realm (Tenant) Partitioning

SCRIPE matches Keycloak's Realm concept perfectly through Tenant Partitions. Identity Providers and OAuth Applications are strictly bound to their TenantId. SuperAdmins manage all realms via the 'Enter Tenant World' capability.

> [!TIP]
> A B2B SaaS super-power: Your customers can bring their own Identity Provider. A tenant admin can log into the SCRIPE Admin Panel, configure their corporate Azure AD, and immediately their employees can SSO into their tenant. Zero code required.

## SAML 2.0 & Cryptographic Assertion Security

In addition to OIDC, the platform integrates SAML 2.0 authentication using the ITfoxtec.Identity.Saml2 library. For inbound SSO, public X.509 certificates are loaded from base64 string configurations to validate SAML response signatures while ignoring certificate chain validations. Outbound client connections use platform-wide signing certificates to issue secure SAML assertions.

## Central OIDC/SAML Callback & Single-Use Handoff

External IdP callbacks terminate centrally at https://api.scripe.org (GET /api/v1/auth/oidc/callback and POST /api/v1/auth/saml/acs/{providerId}), consuming the server-held ExternalAuthStateTicket (never browser sessionStorage), gating suspended tenants and HybridMfaPolicy, and issuing a 120s SHA-256 ExternalAuthHandoffTicket for https://auth.scripe.org/sso/continue or verified {ReturnOrigin}/sso/callback?code=&state= (redeemed once via POST /api/v1/auth/sso/handoff).

## OAuth Application Mirroring & Subscription Quotas

Administrators can register custom client applications to use SCRIPE as their primary OIDC server. New application creations are gated by tenant-scoped quotas. Once validated, client details are registered in OpenIddict and mirrored locally in the platform's OAuthApplication database table for fast performance, masking confidential client secrets.

---

## See Also

- [SSO & Identity Providers](../../technical-docs/03-module-identity)
- [Authentication](../../technical-docs/03-module-identity)

