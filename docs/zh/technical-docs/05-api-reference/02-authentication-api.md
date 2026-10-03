# 管理端认证 API

运营面板专属：登录请求、令牌置换、注销退出、2FA 两步验证及账户审计信息获取。

支撑 SCRIPE 平台内部人员日常运作的核心大门。所有请求前缀为 /api/v1/auth。

## 请求基础信息

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/admin | All admin auth endpoints base path |
| Profile Base URL | /api/v1/Admins | Admin self-service profile and password endpoints |
| Auth Required | Partial | Login, refresh, 2FA verify, discover-workspaces, and password reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), token-refresh, password-reset | Protects authentication flows from brute force |
| Content-Type | application/json (multipart/form-data for avatar) | All request and response payloads |

## 管理员登录

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/login` | 使用邮箱与密码核验。校验无误即签发访问令牌和加密的刷新令牌。 | None | -- |
| `POST` | `/api/v1/auth/admin/refresh` | 交换合法的长效刷新令牌，获取新一套令牌。采用一次性置换 (Single-use rotation) 设计。 | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/admin/discover-workspaces` | [apiReference.authApi.discoverWorkspacesDesc] | None | -- |
| `POST` | `/api/v1/auth/admin/logout` | 作废服务器数据库内当前账户对应的所有 Refresh Token。 | None (revokes refresh token) | -- |

#### POST /login Request

<!-- POST /api/v1/auth/admin/login — Request Body -->
```json
{
  "identifier": "admin@example.com",
  "password": "P@ssw0rd123!",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321", // Optional
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0", // Optional
  "isPlatformAdmin": false
}
```

#### Success Response (200)

<!-- Login Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 3600,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "admin@example.com",
    "username": "admin",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SuperAdmin",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantCode": "ACME",
    "permissions": ["admins.view", "tenants.view", "roles.manage"]
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Challenge -->
```json
{
  "requiresTwoFactor": true,
  "twoFactorSessionToken": "temp_session_abc123...",
  "message": "Two-factor authentication is required for this account."
}
```

#### Discover Workspaces Response

<!-- POST /discover-workspaces — Response -->
```json
{
  "workspaces": [
    {
      "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
      "name": "Acme Corp",
      "code": "ACME",
      "logoUrl": "/uploads/tenants/acme-logo.png"
    }
  ],
  "requires2Fa": false
}
```

## 列出当前仍具有签发效力的各大在线会话与设备记录。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/sessions` | 列出当前仍具有签发效力的各大在线会话与设备记录。 | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/sessions/{tokenId}` | 定点抹杀指定设备的连接请求（如丢失手机或异地登录）。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/sessions/revoke-all` | [apiReference.authApi.revokeAllSessionsDesc] | Bearer Token | -- |

#### GET /sessions Response

<!-- GET /api/v1/auth/admin/sessions — Response -->
```json
[
  {
    "tokenId": "session-token-uuid-1",
    "deviceInfo": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0",
    "ipAddress": "192.168.1.50",
    "isCurrent": true,
    "lastActiveAt": "2026-06-28T11:30:00Z",
    "createdAt": "2026-06-28T09:00:00Z"
  },
  {
    "tokenId": "session-token-uuid-2",
    "deviceInfo": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2) Safari/604.1",
    "ipAddress": "172.56.21.9",
    "isCurrent": false,
    "lastActiveAt": "2026-06-27T18:45:00Z",
    "createdAt": "2026-06-25T14:20:00Z"
  }
]
```

#### POST /sessions/revoke-all

<!-- POST /api/v1/auth/admin/sessions/revoke-all — Request & Response -->
```json
// Request Body
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}

// Response (200 OK)
{
  "revokedCount": 1
}
```

## 2FA 双因素强制认证

利用 TOTP (兼容 Google/Microsoft 验证器) 进行安全加固。在激活的情况下，系统将先签发临时的 2FA Session 而非最终访问权限。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/2fa/enable` | 分配新的 TOTP 根秘钥并生成绑定的二维码 URI 供扫描。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/confirm` | 要求提交第一次动态验证码，作为二次确认。同时发还一组救急备用码。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/verify` | 持有 Session 配合最新 TOTP 动态码换取实际权限令牌。 | None | -- |
| `POST` | `/api/v1/auth/admin/2fa/disable` | 解除双因素绑定的操作 (需令牌授权)。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/backup-codes/regenerate` | 废弃历史备用码，并生成全新的备用码列表。 | Bearer Token | -- |

#### Enable 2FA Response

<!-- POST /2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:admin@example.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBORw0KGgoAAAANSU..."
}
```

#### Confirm 2FA Setup

<!-- POST /2fa/confirm — Request -->
```json
// Request
{
  "code": "123456"
}

// Response (200 OK)
{
  "message": "2FA enabled successfully"
}
```

#### Verify 2FA (Login)

<!-- POST /2fa/verify — Request -->
```json
// Request
{
  "identifier": "admin@example.com",
  "password": "P@ssw0rd123!",
  "code": "654321",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321" // Optional
}

// Response (200 OK) — Same as TokenResponse
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 3600
}
```

#### Disable 2FA

<!-- POST /2fa/disable — Request -->
```json
// Request
{
  "password": "P@ssw0rd123!",
  "twoFactorCode": "123456"
}

// Response (200 OK)
{
  "message": "2FA disabled successfully"
}
```

## 跨维模拟登录 (Impersonation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/impersonate/{id}` | 使用 SuperAdmin 的名义获取另一级管理者的等效权限去查看和定位他们界面的 BUG。 | Bearer Token | `admins.impersonate` |
| `POST` | `/api/v1/auth/admin/stop-impersonation` | 强制结束这场高维干涉还原最初的令牌权限。 | Bearer Token | -- |

#### Impersonate Response

<!-- POST /impersonate/{id} — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", // Impersonated Admin JWT
  "refreshToken": "impersonation_refresh_token_here...",
  "expiresIn": 3600,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "target-admin-uuid",
    "email": "target@example.com",
    "role": "TenantAdmin",
    "tenantId": "target-tenant-uuid",
    "impersonatorAdminId": "superadmin-uuid" // Auditing trail marker
  }
}
```

#### Stop Impersonation

<!-- POST /stop-impersonation — Request -->
```json
// Request
{
  "refreshToken": "impersonation_refresh_token_here..."
}

// Response (200 OK) — Restored Original Session TokenResponse
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...", // Original Admin JWT
  "refreshToken": "original_restored_refresh_token...",
  "expiresIn": 3600
}
```

## 社交网络鉴权 (OAuth 协议)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/external-logins` | [apiReference.authApi.getExternalLoginsDesc] | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/external-logins/link` | [apiReference.authApi.linkExternalLoginDesc] | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/external-logins/{externalLoginId}` | [apiReference.authApi.unlinkExternalLoginDesc] | Bearer Token | -- |

#### GET /external-logins Response

<!-- GET /external-logins — Response -->
```json
[
  {
    "id": "external-login-uuid-1",
    "providerName": "Google",
    "providerKey": "1048596048593028",
    "email": "admin@gmail.com",
    "displayName": "John Google",
    "linkedAt": "2026-06-20T10:00:00Z",
    "lastUsedAt": "2026-06-28T08:30:00Z"
  }
]
```

#### POST /link Request

<!-- POST /external-logins/link — Request -->
```json
{
  "identityProviderId": "idp-config-uuid",
  "providerName": "Google",
  "providerKey": "1048596048593028",
  "email": "admin@gmail.com",
  "displayName": "John Google"
}
```

#### Link Success (201)

<!-- POST /external-logins/link — Response -->
```json
{
  "id": "external-login-uuid-1",
  "providerName": "Google",
  "email": "admin@gmail.com"
}
```

## 找回与重设密码

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/request-password-reset` | [apiReference.authApi.requestPasswordResetDesc] | None | -- |
| `POST` | `/api/v1/auth/admin/verify-reset-otp` | [apiReference.authApi.verifyResetOtpDesc] | None | -- |
| `POST` | `/api/v1/auth/admin/reset-password` | [apiReference.authApi.resetPasswordDesc] | None | -- |

#### Step 1: Request Reset

<!-- POST /request-password-reset — Request & Response -->
```json
// Request
{
  "email": "admin@example.com",
  "tenantId": "optional-tenant-uuid",
  "method": "otp" // "otp" or "magic-link"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Step 2: Verify OTP

<!-- POST /verify-reset-otp — Request & Response -->
```json
// Request
{
  "email": "admin@example.com",
  "code": "123456"
}

// Response (200 OK)
{
  "email": "admin@example.com",
  "workspaces": [
    {
      "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
      "name": "Acme Corp",
      "code": "ACME"
    }
  ]
}
```

#### Step 3: Reset Password

<!-- POST /reset-password — Request -->
```json
// Request
{
  "email": "admin@example.com",
  "code": "123456", // Or "otp" field
  "newPassword": "NewSecureP@ssword1!",
  "tenantIds": ["f8e7d6c5-b4a3-2190-fedc-ba0987654321"] // Decryptable/Encrypted list or null (null resets all)
}
```

## 操作员自身信息管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Admins/me` | 取得目前持有 JWT 管理员的全量资料（名称、归属、当前被授予的详细权限）。 | Bearer Token | -- |
| `PUT` | `/api/v1/Admins/me` | 自我修改名字或关联手机。 | Bearer Token | -- |
| `POST` | `/api/v1/Admins/{id}/change-password` | 内网修改密码操作（强制校验旧密码）。 | Bearer Token | -- |
| `POST` | `/api/v1/Admins/me/avatar` | 异步传输自定义头像。格式限制为 jpg/png/webp 且 < 2MB。 | Bearer Token | -- |
| `DELETE` | `/api/v1/Admins/me/avatar` | 移除头像并使用生成的首字母图像。 | Bearer Token | -- |

#### GET /me Response

<!-- GET /api/v1/Admins/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@example.com",
  "username": "admin",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "avatarUrl": "/uploads/avatars/admin.png",
  "isActive": true,
  "twoFactorEnabled": true,
  "roleId": "superadmin-role-uuid",
  "roleName": "SuperAdmin",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### PUT /me Request

<!-- PUT /api/v1/Admins/me — Request -->
```json
{
  "firstName": "Johnny",
  "lastName": "Doel",
  "phoneNumber": "+1098765432"
}
```

## 安防监控探针端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/security-log` | 提供自身操作历史（登录时间、IP及关键修改）以便自查。 | Bearer Token | -- |

> [!TIP]
> 安全日志保留策略默认为 90 天。此类端点仅限操作自身数据；总审计日志在另一个模块内供审查。

---

## See Also

- [客户端认证 API](../../technical-docs/05-api-reference)
- [深入身份验证](../../technical-docs/04-security)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)

