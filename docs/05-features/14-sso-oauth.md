# Enterprise SSO & Identity Federation

> **Source**: `OidcServerController.cs` (Protocol Endpoints), `OidcLoginController.cs` (UX Endpoints), `GetOidcIdentityQueryHandler`, `OpenIddict` Configuration
> **Depth**: Full OpenID Connect Authorization Server & Relying Party implementations, PKCE enforcement, Multi-Tenant Claim Mapping.

---

## Architecture Topology

NEXORA functions as a complete **Identity & Access Management (IAM) engine**, replacing external brokers like Keycloak or Auth0. It handles both inbound relying party federation (Azure AD, Google) and outbound identity serving (OAuth Apps).

### 1. Inbound Federation (Relying Party)

NEXORA can easilyfederate with any external OIDC-compliant Identity Provider (IdP).

- **Global & Per-Tenant Isolation**: IdPs can be configured globally for all tenants, or strictly isolated to a single Tenant ID.
- **Zero-Code Configuration**: Admin Panel (`/settings/identity-providers`) handles Discovery URL resolution, Client IDs, and Secret management dynamically.
- **Claim Mapping**: External JWT claims (`preferred_username`, `picture`, `email`) are bound to NEXORA profiles via Just-In-Time (JIT) provisioning.

### 2. Outbound Authorization Server

Using OpenIddict, NEXORA acts as the Authority for third-party systems.

- **Confidential Clients**: B2B backend integrations with Client Secret storage.
- **Public Clients**: SPAs and Mobile apps using implicit or PKCE flows without secrets.
- **Strict PKCE Enforcement**: All authentication enforces the Proof Key for Code Exchange (PKCE) validating state between the initial challenge and the callback.

---

## OIDC Decoupled Flow

NEXORA separates protocol negotiation from the Login UX, creating an Enterprise-grade pipeline.

```mermaid
sequenceDiagram
    participant SPA as External SPA
    participant OIDC as API: /connect/authorize
    participant LOGIN as Login Controller
    
    SPA->>OIDC: 1. GET /connect/authorize (Challenge)
    OIDC-->>SPA: 2. 302 Redirect to /login (If no session)
    SPA->>LOGIN: 3. User Authenticates (Local or External IdP)
    LOGIN->>OIDC: 4. POST /api/identity/oidc-login (Set OidcSession Cookie)
    OIDC-->>SPA: 5. 302 Redirect back to /connect/authorize
    SPA->>OIDC: 6. GET /connect/authorize (With valid cookie)
    OIDC-->>SPA: 7. 302 Redirect to App redirect_uri with ?code=XYZ
    SPA->>OIDC: 8. POST /connect/token
    OIDC-->>SPA: 9. Returns JWT Access Token
```

## Security Posture

1. `SameSite=None` + `Secure=Always`: Ensures OidcSession cookies survive cross-domain redirects during third-party authorization.
2. `consent_ticket`: Cryptographically secures state during the consent screen via ASP.NET Core `IDataProtectionProvider`.
3. **Tenant Partitions**: A tenant's OAuth Apps and IdPs are completely walled off via EF Core Global Query Filters.
