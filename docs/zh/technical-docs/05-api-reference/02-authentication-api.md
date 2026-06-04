# 管理端认证 API

运营面板专属：登录请求、令牌置换、注销退出、2FA 两步验证及账户审计信息获取。

支撑 SCRIPE 平台内部人员日常运作的核心大门。所有请求前缀为 /api/v1/auth。

## 请求基础信息

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth | All admin auth endpoints |
| Auth Required | Partial | Login/Refresh are public; others require Bearer token |
| Rate Limit | auth policy (10 req / 5 min) | Applied to login and refresh |
| Content-Type | application/json | All request/response bodies |

## 管理员登录

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/login` | 使用邮箱与密码核验。校验无误即签发访问令牌和加密的刷新令牌。 | None | -- |

#### Request

<!-- POST /api/v1/auth/login — Request Body -->
```json
{
  "email": "admin@company.com",
  "password": "P@ssw0rd123!"
}
```

#### Success Response (200)

<!-- Login Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "admin@company.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SuperAdmin",
    "avatarUrl": "/uploads/avatars/a1b2c3d4.jpg",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantName": "Acme Corp"
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Required Response -->
```json
{
  "requiresTwoFactor": true,
  "twoFactorSessionToken": "temp_session_abc123...",
  "message": "Two-factor authentication required"
}
// Client must call POST /auth/2fa/verify with session token + TOTP code
```

#### Error Responses

<!-- Login Error Responses -->
```json
// 401 - Invalid credentials
{ "error": "Invalid email or password" }

// 423 - Account locked
{
  "error": "Account is locked",
  "lockoutEnd": "2026-02-20T18:00:00Z",
  "attemptsRemaining": 0
}

// 403 - Account disabled
{ "error": "Account has been deactivated" }

// 429 - Rate limited
{
  "error": "Too many login attempts",
  "retryAfter": 300
}
```

## 刷新访问令牌

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/refresh` | 交换合法的长效刷新令牌，获取新一套令牌。采用一次性置换 (Single-use rotation) 设计。 | None (uses refresh token) | -- |

#### Request

<!-- POST /api/v1/auth/refresh -->
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
// Note: Refresh token can also be sent via HttpOnly cookie
```

#### Response (200)

<!-- Refresh — New Token Pair -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.new_token...",
  "refreshToken": "bmV3IHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900
}
// Old refresh token is revoked (single-use rotation)
```

## 安全注销

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/logout` | 作废服务器数据库内当前账户对应的所有 Refresh Token。 | Bearer Token | -- |

<!-- POST /api/v1/auth/logout — Response (200) -->
```json
{
  "message": "Logged out successfully"
}
// All refresh tokens for this user are revoked
// Access token remains valid until expiry (15 min max)
```

## 2FA 双因素强制认证

利用 TOTP (兼容 Google/Microsoft 验证器) 进行安全加固。在激活的情况下，系统将先签发临时的 2FA Session 而非最终访问权限。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/2fa/enable` | 分配新的 TOTP 根秘钥并生成绑定的二维码 URI 供扫描。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/confirm` | 要求提交第一次动态验证码，作为二次确认。同时发还一组救急备用码。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/verify` | 持有 Session 配合最新 TOTP 动态码换取实际权限令牌。 | 2FA Session Token | -- |
| `POST` | `/api/v1/auth/2fa/disable` | 解除双因素绑定的操作 (需令牌授权)。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/backup-codes` | 废弃历史备用码，并生成全新的备用码列表。 | Bearer Token | -- |

#### Enable 2FA

<!-- POST /auth/2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:admin@company.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBOR..."
}
```

#### Confirm 2FA

<!-- POST /auth/2fa/confirm — Request & Response -->
```json
// Request
{ "code": "123456" }

// Response (200)
{
  "backupCodes": [
    "12345678", "23456789", "34567890",
    "45678901", "56789012", "67890123",
    "78901234", "89012345", "90123456", "01234567"
  ],
  "message": "2FA enabled successfully. Save your backup codes!"
}
```

#### Verify 2FA

<!-- POST /auth/2fa/verify — Login Completion -->
```json
// Request
{
  "sessionToken": "temp_session_abc123...",
  "code": "654321"
}

// Response (200) — Same as login success
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "user": { ... }
}
```

## 操作员自身信息管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/me` | 取得目前持有 JWT 管理员的全量资料（名称、归属、当前被授予的详细权限）。 | Bearer Token | -- |
| `PUT` | `/api/v1/auth/profile` | 自我修改名字或关联手机。 | Bearer Token | -- |
| `PUT` | `/api/v1/auth/change-password` | 内网修改密码操作（强制校验旧密码）。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/avatar` | 异步传输自定义头像。格式限制为 jpg/png/webp 且 < 2MB。 | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/avatar` | 移除头像并使用生成的首字母图像。 | Bearer Token | -- |

#### Get Profile (GET /me)

<!-- GET /auth/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "role": {
    "id": "role-uuid",
    "name": "SuperAdmin"
  },
  "permissions": ["admins.view", "users.view", "roles.manage"],
  "tenant": {
    "id": "tenant-uuid",
    "name": "Acme Corp",
    "logoUrl": "/uploads/tenants/acme-logo.png"
  },
  "avatarUrl": "/uploads/avatars/john.jpg",
  "twoFactorEnabled": true,
  "emailVerified": true,
  "createdAt": "2026-01-15T10:30:00Z",
  "lastLoginAt": "2026-02-20T14:00:00Z"
}
```

#### Update Profile

<!-- PUT /auth/profile — Request -->
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phoneNumber": "+9876543210"
}
```

#### Change Password

<!-- PUT /auth/change-password — Request -->
```json
{
  "currentPassword": "OldP@ss123!",
  "newPassword": "NewP@ss456!",
  "confirmPassword": "NewP@ss456!"
}
```

## 安防监控探针端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/security-log` | 提供自身操作历史（登录时间、IP及关键修改）以便自查。 | Bearer Token | -- |
| `GET` | `/api/v1/auth/sessions` | 列出当前仍具有签发效力的各大在线会话与设备记录。 | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/sessions/{id}` | 定点抹杀指定设备的连接请求（如丢失手机或异地登录）。 | Bearer Token | -- |

> [!TIP]
> 安全日志保留策略默认为 90 天。此类端点仅限操作自身数据；总审计日志在另一个模块内供审查。

---

## See Also

- [客户端认证 API](../../technical-docs/05-api-reference)
- [深入身份验证](../../technical-docs/04-security)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)

