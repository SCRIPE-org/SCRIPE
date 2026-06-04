# Comprehensive SSO & OAuth Apps Tutorial

SCRIPE serves as both a powerful **Identity Broker** (allowing your users to sign in via external providers like Google or Okta) and an **Identity Provider** (allowing external applications to authenticate users via SCRIPE).

This tutorial provides real-world, step-by-step examples of configuring these features using the newly implemented capabilities.

---

## Part 1: Inbound SSO - Allowing Users to Sign In via External Providers

> **Multi-Tenant Architecture Note**: 
> In SCRIPE, **Identity Providers** are strictly scoped to the `TenantId`. This means:
> - If you configure Google for Tenant A, and a different Google Workspace for Tenant B, they are completely isolated. 
> - When users visit the login page, SCRIPE determines their Tenant (usually via subdomain or email domain) and *only* shows the SSO buttons configured for that specific Tenant. 
> - A `null` TenantId means the provider is "System-Wide" (e.g., a global Google or Microsoft button available to everyone, like on the main Admin portal).

### Scenario A: OpenID Connect (OIDC) with Google Workspace
*This allows users to click "Sign in with Google" on your login page.*

1. **Get Credentials**: 
   - Go to Google Cloud Console > APIs & Services > Credentials.
   - Create an OAuth 2.0 Client ID (Web application).
   - Set Authorized Redirect URI to `https://your-scripe-domain.com/sso/callback`.
   - Copy the **Client ID** and **Client Secret**.
2. **Configure SCRIPE**:
   - Go to **Settings > Identity Providers** > **Add**.
   - **Name**: `Google Workspace`
   - **Protocol**: `OIDC`
   - **Authority URL**: `https://accounts.google.com`
   - Paste **Client ID** and **Client Secret** into their fields.
   - **Scopes**: `openid profile email`
   - **Button Color**: `#4285F4`, **Icon**: *(Upload Google logo)*.
3. **Test**: Log out and click the new Google button on the login page!

### Scenario B: SAML 2.0 with Okta or Microsoft Entra ID (Azure AD)
*For enterprise clients requiring SAML authentication.*

1. **Okta/Entra Setup**:
   - Create a new SAML App Integration in your enterprise portal.
   - Single Sign-On URL (ACS): `https://your-scripe-domain.com/sso/saml2`
   - Audience URI (Entity ID): `https://your-scripe-domain.com`
   - Obtain the **IdP Entity ID**, **SSO Server URL**, and the **X.509 Certificate**.
2. **Configure SCRIPE**:
   - Go to **Settings > Identity Providers** > **Add**.
   - **Name**: `Corporate Okta`
   - **Protocol**: `SAML`
   - **SAML Configuration**:
     - **IdP Entity ID**: `http://www.okta.com/exk...`
     - **Single Sign-On Service URL**: `https://company.okta.com/app/.../sso/saml`
     - **IdP Public Certificate**: Paste the base64 `-----BEGIN CERTIFICATE-----...` block.
3. **Claim Mapping**:
   - SAML providers often use different claim namespaces. Use the Claim Mappings section to normalize them:
     ```json
     {
       "email": "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress",
       "name": "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
     }
     ```

### Scenario C: Custom OAuth2 with Explicit Endpoints
*Some internal or custom OAuth2 providers lack an OIDC discovery document (`.well-known/openid-configuration`). You can configure them manually.*

1. **Configure SCRIPE**:
   - Select **OAuth 2.0** as the protocol.
2. **Explicit Endpoints**:
   - Scroll down to the **Explicit Endpoints** section.
   - Provide the exact URLs, overriding automatic discovery:
     - **Authorization Endpoint**: `https://custom-auth.company.internal/oauth/authorize`
     - **Token Endpoint**: `https://custom-auth.company.internal/oauth/token`
     - **User Info Endpoint**: `https://custom-auth.company.internal/userinfo`

---

## Part 2: Outbound SSO - Allowing External Apps to Log In via SCRIPE

SCRIPE acts as an OAuth 2.0 / OIDC Authorization Server, issuing JWTs to third-party apps, effectively acting as your universal login portal.

> **Multi-Tenant Architecture Note**: 
> Just like Identity Providers, **OAuth Applications** are scoped to the `TenantId`. 
> - Tenant A can register "App X" and Tenant B can register "App Y". 
> - If a user from Tenant A tries to log into App Y, they will be denied because App Y belongs to Tenant B.
> - This allows your enterprise clients (Tenants) to build their own custom integrations and OAuth apps against *their* slice of your SCRIPE instance, without seeing or accessing other tenants' apps.

### Scenario A: Securing a React Single-Page App (SPA)
*You are building a separate React dashboard that needs to authenticate using SCRIPE.*

1. **Create OAuth App in SCRIPE**:
   - Go to **Settings > OAuth Apps** > **Add**.
   - **Name**: `React Analytics Dashboard`
   - **Client Type**: `Public` *(since the browser cannot securely hold a secret).*
   - **Redirect URIs**: `https://analytics.your-domain.com/callback`
   - **Scopes**: `openid profile email api.read`
   - **Security**: Enable **Require PKCE** (mandatory for public clients) and **Require Consent Screen**.
2. **Implementation Example (Frontend)**:
   - In your React app, use an SDK like `oidc-client-ts`.
   - Your configuration will use SCRIPE as the authority:
     ```javascript
     const oidcConfig = {
       authority: "https://your-scripe-backend.com",
       client_id: "your-generated-client-id",
       redirect_uri: "https://analytics.your-domain.com/callback",
       response_type: "code",
       scope: "openid profile email api.read" // Uses PKCE automatically
     };
     ```

### Scenario B: Securing a Backend Microservice (Machine-to-Machine)
*A background cron job or external API needs to call the SCRIPE API without user intervention.*

1. **Create OAuth App in SCRIPE**:
   - **Name**: `Billing Sync Service`
   - **Client Type**: `Confidential` *(server-side, can securely hold a secret).*
   - **Allowed Grant Types**: Add `client_credentials`.
2. **Implementation Example (Backend)**:
   - Your service retrieves an access token directly using the secret:
     ```bash
     curl -X POST https://your-scripe-backend.com/connect/token \
       -d "grant_type=client_credentials" \
       -d "client_id=YOUR_CLIENT_ID" \
       -d "client_secret=YOUR_CLIENT_SECRET" \
       -d "scope=api.billing"
     ```

### Scenario C: Supporting a SAML Service Provider (SP)
*A legacy 3rd-party SaaS vendor only supports SAML and wants to authenticate against your SCRIPE user base.*

1. **Create OAuth App in SCRIPE**:
   - **Name**: `Legacy Vendor Portal`
   - **Client Type**: `Confidential`
2. **SAML Configuration**:
   - Scroll down to the **SAML Configuration** section.
   - **Assertion Consumer Service (ACS) URL**: `https://vendor.com/saml/consume` *(Where SCRIPE will POST the SAML assertion payload).*
   - **SP Entity ID**: `https://vendor.com/metadata` *(The unique identifier of the Service Provider).*
3. **Result**: 
   - When users try to log into the Vendor Portal, they will be redirected to SCRIPE. They log in safely, and SCRIPE will generate a cryptographically signed SAML response and post it back to the Vendor's ACS URL.
