# SSO 与 OAuth 服务器 (Keycloak 的企业级替代方案)

企业级身份验证服务器，能够完全取代 Keycloak、Okta 和 Auth0。具备原生 OIDC 身份提供商 (IdP)、OAuth 应用程序注册、强制 PKCE 和完全隔离的租户联邦功能。

SCRIPE 不仅仅是一个应用程序系统，它是一个基于 OpenIddict 构建的“企业身份与访问管理 (IAM) 服务器”。其运作方式等同于 Keycloak —— 既可作为 OIDC 的依赖方 (Client)，也可作为主动式的 OAuth2/OIDC 授权服务器。租户可以向外部 (如 Azure AD/Google) 验证，也可以允许第三方系统向 SCRIPE 内部验证。

## 企业级 IAM 功能

### Fingerprint 联邦身份提供商 (IdP)

将外部 OIDC/OAuth2 身份提供商立即绑定到特定租户。针对 Azure AD、Google、Okta、Auth0、AWS Cognito 或任何兼容 OIDC 的系统实现零代码集成。

### KeyRound SCRIPE 作为服务器 (OAuth Apps)

取代 Keycloak。将第三方业务系统直接注册到 SCRIPE。生成客户端 ID 与密钥，控制访问权限范围，颁发由 SCRIPE 身份存储支持的企业级 JWT。

### Shield 严格的 PKCE 与安全性

彻底消除隐式流 (Implicit Flow)。无论是内部还是外部，所有验证均严格通过授权码流上的安全交换秘钥原像 (PKCE) 强制执行，防止机密泄露到浏览器。

### Building2 多租户 IAM 隔离

每个租户都是其自身隔离的 IAM 领域 (Realm)。租户自主管理其外部 SSO 身份提供商，并向自己的 OAuth 应用程序颁发凭据，完全不影响全局根系统架构。

## IAM 配置指南

将 SCRIPE 配置为您的主要验证网关：

### Step 1: 1. 绑定外部身份提供商

导航到 /settings/identity-providers。输入从 Azure AD 或 Google 获取的 Discovery/Authority URL、客户端 ID 和密钥。SCRIPE 会自动协商 OIDC 配置和元数据。

### Step 2: 2. 自动声明映射

配置请求的作用域 (openid, profile, email)。SCRIPE 自动将外部 JWT 声明映射到内部的管理员 / 用户配置文件，无需手动数据输入。

### Step 3: 3. 实施 IAM 策略

决定身份提供商仅适用于后台管理员还是前台用户。外部身份的类型被严格控制，可从物理层面防止普通外部用户越权获得后台管理员会话。

### Step 4: 4. 注册第三方应用程序

导航到 /settings/oauth-apps，使 SCRIPE 充当外部软件 (如移动 APP 或独立 CRM) 的 SSO 提供商。支持公共 (SPA) 与机密 (后端) 配置文件。

### Step 5: 5. Jwks Uri 与 Discovery

外部应用程序只需要将其验证权威来源 (Authority) 指向 `https://your-scripe-instance.com`。SCRIPE 会自动支持 `/.well-known/openid-configuration` API。

## IAM 控制中心

SCRIPE 在系统设置中提供专门的 IAM 控制中心模块，用于统一配置您的外部 OIDC 客户端聚合以及 OAuth 授权服务器。

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## OIDC 架构深度解析

当您通过 Azure AD 登录时：SCRIPE 充当客户端。它将用户重定向到 Azure 验证，并接受回调验证外部 JWT，然后【颁发其自己内部生成的 JWT】，彻底将内部授权与外部依赖解耦。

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

## 领域 (租户) 分区

SCRIPE 通过强大的租户系统对标 Keycloak 的 Realm 概念。无论是 Identity Providers 还是注册的应用都和 TenantId 严格绑定。主平台超级管理员可以通过“进入租户世界”无缝管理所有 Realm。

> [!TIP]
> 不像基础的 SaaS 产品，SCRIPE 决不会将多租户身份设置进行杂糅。如果 A 租户绑定了跨国公司的 Azure AD 节点，B 租户是完全看不见该底层架构的。

## SAML 2.0 企业级联合身份认证

无缝对接主流企业 IdP 身份提供商，支持基于 SCIM 协议的组织账户自动同步。

## OpenID Connect 标准回调管线

严格核验 ID Token 签名与 Claims 有效性，安全完成授权码密码学置换。

## OAuth 社交账户档案镜像同步

在用户通过第三方登录时，自动平滑同步头像、昵称及认证邮箱至系统档案。

---

## See Also

- [单点登录 (SSO)](../../technical-docs/03-module-identity)
- [身份验证 (Authentication)](../../technical-docs/03-module-identity)

