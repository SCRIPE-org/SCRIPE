# Сервер SSO и OAuth (Альтернатива Keycloak)

Сервер аутентификации корпоративного уровня, способный заменить Keycloak, Okta и Auth0. Встроенные OIDC Провайдеры, регистрация OAuth-приложений, принудительный PKCE и изолированные федерации тенантов.

SCRIPE — это не просто приложение; это сервер IAM (Идентификации и управления доступом) корпоративного уровня на базе OpenIddict. Он работает эквивалентно Keycloak — выступая одновременно как OIDC клиент (Relying Party) и активный OAuth2/OIDC сервер авторизации. Тенанты могут аутентифицироваться наружу через Azure AD/Google или внутрь путем регистрации сторонних систем.

## Возможности IAM

### Fingerprint Объединенные провайдеры (IdP)

Мгновенно подключайте внешних OIDC/OAuth2 провайдеров к конкретным тенантам. Интеграция без кода для Azure AD, Google, Okta, Auth0, AWS Cognito или любого OIDC-провайдера.

### KeyRound SCRIPE как Сервер (OAuth Приложения)

Замените Keycloak. Регистрируйте сторонние системы напрямую в SCRIPE. Генерируйте Client ID и Secrets, управляйте Scope и выпускайте корпоративные JWT, подкрепленные хранилищем идентификационных данных SCRIPE.

### Shield Строгий PKCE и Безопасность

Устаревший Implicit Flow удален. Вся аутентификация — как внутренняя, так и внешняя — строго осуществляется через Proof Key for Code Exchange (PKCE) в Authorization Code Flow. Секреты никогда не попадают в браузер.

### Building2 Мультитенантная IAM-изоляция

Каждый тенант — это свой изолированный IAM Realm. Тенанты управляют своими внешними SSO-провайдерами и выпускают учетные данные для своих собственных OAuth-приложений автономно.

## Руководство по настройке IAM

Настройка SCRIPE в качестве вашего основного шлюза аутентификации:

### Step 1: 1. Привязать внешнего провайдера

Перейдите в /settings/identity-providers. Введите Discovery/Authority URL, Client ID и Secret от Azure AD или Google. SCRIPE автоматически настраивает метаданные OIDC.

### Step 2: 2. Автоматический маппинг Claims

Настройте нужные scopes (openid, profile, email). SCRIPE автоматически преобразует внешние JWT claims (такие как preferred_username, picture, given_name) во внутренние профили Администратора/Пользователя.

### Step 3: 3. Политики IAM

Укажите, предназначен ли провайдер для Администраторов (back-office) или Пользователей (front-office). Привязки строго типизированы, что предотвращает эскалацию пользователя в сеанс администратора.

### Step 4: 4. Регистрация сторонних приложений

Перейдите в /settings/oauth-apps, чтобы SCRIPE выступала как SSO для стороннего софта (например, вашей CRM или мобильного приложения). Выберите тип: Public (SPA) или Confidential (Backend).

### Step 5: 5. Jwks Uri & Discovery

Внешние приложения просто указывают Authority на `https://ваш-домен-scripe.com`. SCRIPE автоматически обрабатывает эндпоинты `/.well-known/openid-configuration` и `/.well-known/jwks`.

## Центр управления IAM

SCRIPE предлагает Центр Управления IAM в настройках системы как для агрегации OIDC-клиентов, так и для конфигурации выдачи на стороне сервера.

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## Архитектура OIDC

При логине через Azure AD: SCRIPE выступает как Клиент. Перенаправляет пользователя в Azure, принимает ответ, валидирует внешний JWT, и затем выпускает СВОЙ внутренний JWT, полностью отвязывая авторизацию от внешнего провайдера.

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

## Партиционирование Realm (Тенанты)

Концепция Realm из Keycloak реализована через партиционирование тенантов. Identity Провайдеры и OAuth Приложения строго связаны с TenantId. СуперАдмины управляют всеми Realms через функцию «Вход в мир тенанта».

> [!TIP]
> В отличие от базовых SaaS, SCRIPE не смешивает настройки Идентификации. Если Тенант А использует свой Azure AD, Тенант Б не имеет никакого доступа к этой инфраструктуре.

## Интеграция SAML 2.0 и криптографическая валидация

Платформа поддерживает SAML 2.0 Single Sign-On с использованием библиотеки ITfoxtec.Identity.Saml2. В режиме сервис-провайдера (SP) запросы AuthnRequest генерируются и отправляются через редирект. Для ACS-колбеков XML-подписи проверяются с помощью публичных сертификатов X.509, сохраненных в формате base64 (через X509CertificateLoader). Проверка цепочки сертификатов и отзывов пропускается (None/NoCheck) для поддержки самоподписанных корпоративных сертификатов. В режиме провайдера удостоверений (IdP) третьим приложениям выдаются подписанные XML-утверждения SAML.

## OIDC-колбек и кэширование выбора рабочей области

Обработчик ProcessOidcCallbackCommandHandler обрабатывает входящие OIDC-колбеки, дешифруя ID провайдера с помощью AES-256 и обменивая код авторизации на клеймы. Если email пользователя соответствует нескольким активным рабочим областям администратора, состояние выбора входа SSO (SsoTempLoginData) кэшируется в Redis под ключом 'sso-login-selection:{tempToken}' со сроком действия 15 минут для предотвращения подмены параметров. Одиночные совпадения пропускают этот шаг и сразу выпускают финальные JWT токены на 7 дней.

## Зеркалирование клиентов OAuth и проверка квот

Регистрация исходящих приложений OAuth проверяет квоты подписки клиента через QuotaService. Идентификаторы клиентов начинаются с префикса настроек брендинга клиента, а секреты конфиденциальных приложений генерируются безопасным образом (256-битные случайные числа) и показываются только один раз. Регистрации приложений синхронизируются с хранилищем OpenIddict и зеркалируются в локальной таблице базы данных OAuthApplication с маскированием секретов для производительности.

---

## See Also

- [Единый вход (SSO)](../../technical-docs/04-security)
- [Аутентификация](../../technical-docs/03-features)

