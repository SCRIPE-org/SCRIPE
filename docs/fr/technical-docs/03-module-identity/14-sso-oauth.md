# Serveur SSO et OAuth (Alternative à Keycloak)

Serveur d'authentification de niveau entreprise capable de remplacer Keycloak, Okta et Auth0. Fournisseurs d'identité OIDC natifs, enregistrement d'applications OAuth, application de PKCE et fédérations de locataires isolées.

SCRIPE n'est pas seulement une application ; c'est un serveur de gestion des identités et des accès (IAM) d'entreprise basé sur OpenIddict. Il fonctionne de manière équivalente à Keycloak, agissant à la fois comme client OIDC et comme serveur d'autorisation actif OAuth2/OIDC. Les locataires peuvent s'authentifier vers l'extérieur avec Azure AD/Google, ou vers l'intérieur en enregistrant des systèmes tiers qui s'authentifient auprès de SCRIPE.

## Fonctionnalités IAM d'Entreprise

### Fingerprint Fournisseurs d'Identité Fédérés (IdP)

Associez instantanément des fournisseurs d'identité OIDC/OAuth2 externes à des locataires spécifiques. Intégration sans code pour Azure AD, Google, Okta, Auth0, AWS Cognito ou tout système compatible OIDC.

### KeyRound SCRIPE en tant que Serveur (Apps OAuth)

Remplacez Keycloak. Enregistrez des systèmes métiers tiers directement dans SCRIPE. Générez des identifiants et des secrets clients, contrôlez les scopes et émettez des JWT d'entreprise adossés au stockage d'identité de SCRIPE.

### Shield PKCE et Sécurité Stricts

Le Flux Implicite est éradiqué. Toute l'authentification (interne et externe) est strictement appliquée via Proof Key for Code Exchange (PKCE) sur des flux de code d'autorisation. Les secrets ne fuient jamais vers le navigateur.

### Building2 Isolement IAM Multi-Locataires

Chaque locataire est son propre royaume IAM isolé. Les locataires gèrent leurs propres fournisseurs SSO externes et émettent des informations d'identification pour leurs propres applications OAuth sans toucher à l'infrastructure racine mondiale.

## Guide de Configuration IAM

Configuration de SCRIPE comme passerelle d'authentification principale :

### Step 1: 1. Associer un Fournisseur d'Identité Externe

Accédez à /settings/identity-providers. Entrez l'URL d'autorité, le Client ID et le Secret Azure AD ou Google. SCRIPE négocie automatiquement la configuration OIDC.

### Step 2: 2. Mappage Automatique des Claims

Configurez les scopes demandés (openid, profile, email). SCRIPE mappe automatiquement les claims JWT externes vers les profils internes sans saisie manuelle.

### Step 3: 3. Appliquer les Politiques IAM

Décidez si le fournisseur est pour les Administrateurs (back-office) ou Les Utilisateurs (front-office). Les liaisons d'identité empêchent une élévation de privilèges externe.

### Step 4: 4. Enregistrer des Applications Tiers

Accédez à /settings/oauth-apps pour faire de SCRIPE le fournisseur SSO de logiciels externes. Définissez des profils Public (SPA) ou Confidentiel (Backend).

### Step 5: 5. Découverte et Uri Jwks

Les applications externes pointent simplement leur Autorité sur `https://votre-instance-scripe.com`. SCRIPE expose automatiquement les terminaux `/.well-known/openid-configuration` et `/.well-known/jwks`.

## Centre de Contrôle IAM

SCRIPE propose un Centre de Contrôle IAM dédié au sein des Paramètres Système pour l'agrégation OIDC et la configuration de l'émission des serveurs.

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## Architecture OIDC

Lors de la connexion via Azure AD: SCRIPE agit en tant que Client. Il redirige l'utilisateur vers Azure, accepte le retour, valide le JWT externe puis émet SON PROPRE JWT interne, déconnectant l'autorisation interne du fournisseur externe.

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

## Partitionnement du Royaume (Locataires)

SCRIPE reproduit le concept de Realm de Keycloak via les Partitions de Locataires. Les fournisseurs d'identité et applications OAuth sont formellement liés à leur TenantId. Les SuperAdmins gèrent tous les royaumes via 'Entrer dans le monde du Locataire'.

> [!TIP]
> Contrairement aux produits SaaS classiques, SCRIPE ne mélange pas les configurations. Si le Locataire A se connecte à son Azure AD corporatif, le Locataire B n'a aucune visibilité sur cette infrastructure.

## Authentification d'Entreprise SAML 2.0

Interconnexion Single Sign-On avec les fournisseurs d'identité des grandes organisations.

## Gestionnaire de Callback OpenID Connect

Contrôle d'intégrité des jetons ID Token et échange sécurisé de codes d'autorisation.

## Synchronisation de Profil OAuth

Mise à jour en continu des données d'identité et avatars à chaque authentification externe.

---

## See Also

- [Authentification Unique (SSO)](../../technical-docs/03-module-identity)
- [Authentification](../../technical-docs/03-module-identity)

