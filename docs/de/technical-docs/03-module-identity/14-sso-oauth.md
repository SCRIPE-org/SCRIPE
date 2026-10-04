# SSO & OAuth Server (Keycloak-Alternative)

Authentifizierungsserver auf Enterprise-Niveau, der Keycloak, Okta und Auth0 ersetzen kann. Native OIDC-Identity-Provider, OAuth-App-Registrierung, PKCE-Durchsetzung und isolierte Mandantenföderationen.

SCRIPE ist nicht nur eine Anwendung; es ist ein Enterprise Identity and Access Management (IAM) Server, der auf OpenIddict basiert. Er funktioniert äquivalent zu Keycloak – als OIDC Relying Party (Client) und als aktiver OAuth2/OIDC-Autorisierungsserver. Mandanten können sich nach außen bei Azure AD/Google authentifizieren oder Systeme von Drittanbietern registrieren, die sich gegen SCRIPE authentifizieren.

## Enterprise IAM Funktionen

### Fingerprint Föderierte Identitätsanbieter (IdP)

Binden Sie externe OIDC/OAuth2-Identitätsanbieter sofort an bestimmte Mandanten. Zero-Code-Integration für Azure AD, Google, Okta, Auth0, AWS Cognito oder andere OIDC-kompatible Systeme.

### KeyRound SCRIPE als Server (OAuth-Apps)

Ersetzen Sie Keycloak. Registrieren Sie Business-Systeme von Drittanbietern direkt in SCRIPE. Erstellen Sie Client-IDs und Secrets, steuern Sie Scopes und stellen Sie Enterprise-Grade JWTs aus, die vom SCRIPE-Identitätsspeicher gestützt werden.

### Shield Strenge PKCE & Sicherheit

Der veraltete Implicit Flow wurde beseitigt. Die gesamte Authentifizierung – intern und extern – wird streng über Proof Key for Code Exchange (PKCE) über Authorization Code Flows durchgesetzt. Geheimnisse gelangen niemals in den Browser.

### Building2 Multi-Tenant IAM-Isolierung

Jeder Mandant ist sein eigener isolierter IAM-Realm. Mandanten verwalten ihre eigenen externen SSO-Anbieter und stellen Zugangsdaten für ihre eigenen OAuth-Anwendungen aus, ohne die globale Root-Infrastruktur zu berühren.

## IAM Setup-Handbuch

SCRIPE als primäres Authentifizierungs-Gateway konfigurieren:

### Step 1: 1. Externen Identity Provider binden

Navigieren Sie zu /settings/identity-providers. Geben Sie Discovery/Authority-URL, Client-ID und Secret aus Azure AD oder Google ein. SCRIPE verhandelt OIDC-Metadaten vollautomatisch.

### Step 2: 2. Automatisches Claim-Mapping

Konfigurieren Sie Scopes (openid, profile, email). SCRIPE mappt externe JWT-Claims (wie preferred_username, picture, given_name) automatisch auf interne Admin-/Nutzerprofile, ohne manuelle Dateneingabe.

### Step 3: 3. IAM-Richtlinien durchsetzen

Legen Sie fest, ob der Anbieter für Admins (Back-Office) oder Nutzer (Front-Office) ist. Identitätsbindungen sind strikt typisiert, was verhindert, dass sich ein externer Nutzer zu einer Admin-Sitzung hochstuft.

### Step 4: 4. Drittanbieter-Apps registrieren

Navigieren Sie zu /settings/oauth-apps, um SCRIPE zum SSO-Anbieter für externe Software (z. B. mobile App oder CRM) zu machen. Definieren Sie Public (SPA) oder Confidential (Backend) Profile.

### Step 5: 5. Jwks Uri & Discovery

Externe Anwendungen leiten ihre Authority einfach auf `https://ihre-scripe-instanz.com`. SCRIPE stellt automatisch die Endpunkte `/.well-known/openid-configuration` und `/.well-known/jwks` bereit.

## IAM Control Center

SCRIPE bietet ein dediziertes IAM-Kontrollzentrum in den Systemeinstellungen für die OIDC-Client-Aggregation und die Server-Emissionskonfiguration.

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## OIDC Architektur

Beim Login in SCRIPE über Azure AD agiert SCRIPE als Client. Nutzer werden zu Azure geleitet; SCRIPE akzeptiert den Callback, validiert das externe JWT und stellt dann EIN EIGENES internes JWT aus. Dies entkoppelt die interne Autorisierung vom externen Anbieter vollständig.

1. User navigates to /login — the login page automatically fetches available SSO providers
2. If providers exist, branded SSO buttons appear below the sign-in form with an 'or continue with' divider
3. User clicks a provider button → frontend calls POST /auth/oidc/challenge → gets authorization URL with PKCE parameters
4. PKCE state (code_verifier, state, providerId) is stored in sessionStorage — frontend redirects to the IdP
5. User authenticates at the external IdP (Azure AD, Google, etc.) and grants consent
6. IdP redirects back to /sso/callback?code=...&state=...
7. Callback page retrieves PKCE state from sessionStorage, validates state matches (CSRF protection)
8. Frontend calls POST /auth/oidc/callback with code + codeVerifier → backend exchanges code for user info
9. Backend finds the linked ExternalLogin record → returns the admin/user identity
10. Frontend completes login: stores auth tokens, loads navigation, redirects to dashboard

## Realm (Mandanten) Partitionierung

SCRIPE entspricht dem Realm-Konzept von Keycloak durch Mandantenpartitionen. Identity Provider und OAuth-Apps sind strikt an ihre TenantId gebunden. SuperAdmins verwalten alle Realms über 'Tenant-Welt betreten'.

> [!TIP]
> Im Gegensatz zu einfachen SaaS-Produkten mischt SCRIPE niemals Identitätskonfigurationen. Wenn Mandant A sein Azure AD anbindet, hat Mandant B absolut keinen Einblick in diese Infrastruktur.

## SAML 2.0 Enterprise-Authentifizierung

Enterprise-Single-Sign-On für Identitätsanbieter mit automatischer Benutzerbereitstellung.

## OpenID Connect Callback-Pipeline

Sicherer Abgleich von ID-Tokens und kryptografischer Austausch von Authorization-Codes.

## Profilsynchronisierung via OAuth

Automatische Aktualisierung von Benutzerstammdaten und Profilbildern beim externen Login.

---

## See Also

- [Single Sign-On (SSO)](../../technical-docs/03-module-identity)
- [Authentifizierung](../../technical-docs/03-module-identity)

