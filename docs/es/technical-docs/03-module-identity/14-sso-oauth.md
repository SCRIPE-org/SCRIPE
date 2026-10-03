# Servidor SSO y OAuth (Alternativa a Keycloak)

Servidor de autenticación de nivel empresarial capaz de reemplazar a Keycloak, Okta y Auth0. Proveedores de identidad OIDC nativos, registro de aplicaciones OAuth, aplicación de PKCE y federaciones de inquilinos aisladas.

SCRIPE no es solo una aplicación; es un servidor de administración de identidad y acceso (IAM) empresarial basado en OpenIddict. Opera de manera equivalente a Keycloak, actuando tanto como parte usuaria (cliente) OIDC y como servidor de autorización activo OAuth2/OIDC. Los inquilinos pueden autenticarse hacia el exterior con Azure AD/Google, o hacia el interior registrando sistemas de terceros que se autentican contra SCRIPE.

## Características Empresariales IAM

### Fingerprint Proveedores de Identidad Federados (IdP)

Vincule de inmediato proveedores de identidad OIDC/OAuth2 externos a inquilinos específicos. Integración sin código para Azure AD, Google, Okta, Auth0, AWS Cognito o cualquier sistema compatible con OIDC personalizado.

### KeyRound SCRIPE como Servidor (Apps OAuth)

Reemplace Keycloak. Registre sistemas de negocio de terceros directamente en SCRIPE. Genere identificadores de cliente y secretos, controle los alcances y emita JWT de nivel empresarial respaldados por el almacén de identidades de SCRIPE.

### Shield Seguridad y PKCE Estrictos

El Flujo Implícito ha sido erradicado. Toda la autenticación, tanto interna como externa, se aplica estrictamente mediante Proof Key for Code Exchange (PKCE) en Flujos de Código de Autorización. Los secretos nunca se exponen al navegador.

### Building2 Aislamiento IAM Multi-Inquilino

Cada inquilino es su propio reino IAM aislado. Los inquilinos administran sus propios proveedores SSO externos y emiten credenciales para sus propias aplicaciones OAuth sin tocar la infraestructura raíz global.

## Guía de Configuración IAM

Configurando SCRIPE como su puerta de enlace principal de autenticación:

### Step 1: 1. Vincular un Proveedor de Identidad Externo

Vaya a /settings/identity-providers. Ingrese la URL de Authority, Client ID y Client Secret de Azure AD o Google. SCRIPE negocia automáticamente la configuración y los metadatos de OIDC.

### Step 2: 2. Mapeo Automático de Claims

Configure los alcances solicitados (openid, profile, email). SCRIPE mapea automáticamente los claims del JWT externo (como preferred_username, picture, given_name) a perfiles de Administrador/Usuario internos sin ingreso manual de datos.

### Step 3: 3. Aplicar Políticas IAM

Decida si el proveedor es para Administradores (back-office) o Usuarios (front-office). Las vinculaciones de identidad están estrictamente tipadas, evitando que un usuario externo escale a una sesión de administrador.

### Step 4: 4. Registrar Apps de Terceros

Vaya a /settings/oauth-apps para convertir a SCRIPE en el proveedor SSO para software externo (ej. su aplicación móvil o CRM). Defina perfiles Públicos (SPA) o Confidentiel (Backend).

### Step 5: 5. Descubrimiento y Jwks Uri

Las aplicaciones externas simplemente apuntan su URL Authority a `https://su-instancia-scripe.com`. SCRIPE expone automáticamente los puntos finales `/.well-known/openid-configuration` y `/.well-known/jwks`.

## Centro de Control IAM

SCRIPE proporciona un Centro de Control IAM dedicado dentro de la Configuración del Sistema para la agregación de clientes OIDC y configuración de emisión del Servidor.

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## Arquitectura OIDC

Al iniciar sesión en SCRIPE a través de Azure AD: SCRIPE actúa como cliente. Redirige al usuario a Azure, acepta la devolución de llamada, valida el JWT externo y luego emite SU PROPIO JWT interno, desvinculando completamente la autorización interna del proveedor externo.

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

## Partición de Reinos (Inquilinos)

SCRIPE iguala el concepto de Reino de Keycloak a través de las Particiones de Inquilinos. Los proveedores de identidad y las aplicaciones OAuth están estrictamente vinculados a su TenantId. Los SuperAdministradores manejan todos los reinos mediante la capacidad de 'Ingresar al Mundo del Inquilino'.

> [!TIP]
> A diferencia de los productos SaaS básicos, SCRIPE no mezcla configuraciones de identidad. Si el Inquilino A se conecta a su Azure AD corporativo, el Inquilino B no tiene visibilidad alguna de esa infraestructura.

## Autenticación Empresarial SAML 2.0

Acceso único empresarial (SSO) compatible con proveedores de identidad corporativos.

## Gestión de Respuestas OpenID Connect

Validación segura de tokens de identidad e intercambio criptográfico de códigos de autorización.

## Sincronización de Perfiles OAuth

Actualización automática de nombres y avatares del usuario desde el proveedor externo al iniciar sesión.

---

## See Also

- [Single Sign-On (SSO)](../../technical-docs/03-module-identity)
- [Autenticación](../../technical-docs/03-module-identity)

