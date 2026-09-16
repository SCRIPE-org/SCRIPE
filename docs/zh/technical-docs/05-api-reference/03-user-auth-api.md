# 客户端认证 API

针对终端消费者：注册分发、OAuth 集成、邮件手机挂钩、密码重置及身份令牌。

支撑外部 C 端和 B 端用户自服务系统的鉴权大门。与内部运营人员严格分割管控。

## 请求基础信息

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/user | All regular user (client) auth endpoints base path |
| Profile Base URL | /api/v1/Users | User profile management endpoints |
| Auth Required | Partial | Login, register, external-login, verification, refresh, and password-reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), password-reset, otp-verification | Protects client-facing auth endpoints |
| Content-Type | application/json | All requests and responses use JSON format |

## 账户注册

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/register` | 创建新的租户外部用户。成功则触发自动验证邮件流程。 | None | -- |

#### Registration Request

<!-- POST /api/v1/auth/user/register — Request Body -->
```json
{
  "username": "alicejohnson",
  "password": "SecureP@ssword1!",
  "email": "alice@example.com",
  "phoneNumber": "+1234567890",
  "tenantCode": "ACME" // Public tenant workspace code
}
```

#### Registration Response (201)

<!-- Registration Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 3600,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "user-uuid-12345",
    "email": "alice@example.com",
    "username": "alicejohnson",
    "firstName": null,
    "lastName": null,
    "role": "User",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantCode": "ACME",
    "emailVerified": false,
    "phoneVerified": false
  }
}
```

## 普通登录

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/login` | 对下属应用人员提供的密码鉴定服务，分发带有其属性的身份 JWT。 | None | -- |
| `POST` | `/api/v1/auth/user/login/{provider}` | [apiReference.userAuthApi.loginProviderDesc] | None | -- |

#### Password Login

<!-- POST /api/v1/auth/user/login — Request -->
```json
{
  "username": "alicejohnson", // Can be email or username
  "password": "SecureP@ssword1!",
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0" // Optional
}
```

#### OAuth Login (Google/etc.)

<!-- POST /api/v1/auth/user/login/google — Request -->
```json
{
  "token": "oauth-provider-id-token-here...",
  "deviceInfo": "Mozilla/5.0 Chrome/120.0.0"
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
    "id": "user-uuid-12345",
    "email": "alice@example.com",
    "username": "alicejohnson",
    "role": "User",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "emailVerified": true,
    "phoneVerified": false
  }
}
```

## 电话与信箱 OTP 认证

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/verify-email` | 消耗发送至用户邮箱内的 6 位随机加密码完成激活。 | None | -- |
| `POST` | `/api/v1/auth/user/verify-phone` | 消耗手机接收到的短讯码完成记录校验。 | None | -- |
| `POST` | `/api/v1/auth/user/send-email-verification` | [apiReference.userAuthApi.sendEmailVerificationDesc] | None | -- |
| `POST` | `/api/v1/auth/user/send-phone-verification` | [apiReference.userAuthApi.sendPhoneVerificationDesc] | None | -- |

#### Verify Email

<!-- POST /api/v1/auth/user/verify-email — Request & Response -->
```json
// Request Body
{
  "email": "alice@example.com",
  "code": "654321"
}

// Response (200 OK)
{
  "message": "Email verified successfully"
}
```

#### Send Email OTP

<!-- POST /api/v1/auth/user/send-email-verification — Request & Response -->
```json
// Request Body
{
  "email": "alice@example.com"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Verify Phone

<!-- POST /api/v1/auth/user/verify-phone — Request & Response -->
```json
// Request Body
{
  "phoneNumber": "+1234567890",
  "code": "123456"
}

// Response (200 OK)
{
  "message": "Phone verified successfully"
}
```

## 找回与重设密码

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/request-password-reset` | 无论账号存不存在都会响应“成功”，防止被不法分子探查注册信息；成功会派发重置口令。 | None | -- |
| `POST` | `/api/v1/auth/user/reset-password` | 以 OTP 口令为引，重置成新密码以恢复权限。 | None | -- |

#### Request Reset OTP

<!-- POST /api/v1/auth/user/request-password-reset — Request & Response -->
```json
// Request
{
  "email": "alice@example.com"
}

// Response (202 Accepted)
{
  "sent": true,
  "retryAfterSeconds": null
}
```

#### Reset Password with OTP

<!-- POST /api/v1/auth/user/reset-password — Request -->
```json
// Request
{
  "email": "alice@example.com",
  "code": "123456",
  "newPassword": "NewSecurePassword2!"
}
```

## 令牌控制

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/refresh` | 用刷新令牌延长会话活性。 | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/user/logout` | 终止客户端凭证的使用权。 | Bearer Token | -- |

## 消费者 2FA 功能

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/2fa/enable` | 生成客户端专用的动态口令密钥和 QR 二维码图。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/2fa/confirm` | 第一组验证及打印备用应急码。 | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/2fa/verify` | 解锁被 2FA 挡住的常规登录口。 | None | -- |
| `POST` | `/api/v1/auth/user/2fa/disable` | 撤销客户端安全保护。 | Bearer Token | -- |

#### Enable 2FA Response

<!-- POST /2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:alice@example.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBORw..."
}
```

#### Confirm 2FA Setup

<!-- POST /2fa/confirm — Request & Response -->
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

## 社交网络鉴权 (OAuth 协议)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/user/external-logins` | [apiReference.userAuthApi.getExternalLoginsDesc] | Bearer Token | -- |
| `POST` | `/api/v1/auth/user/external-logins/link` | [apiReference.userAuthApi.linkExternalLoginDesc] | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/user/external-logins/{externalLoginId}` | [apiReference.userAuthApi.unlinkExternalLoginDesc] | Bearer Token | -- |

## 消费者用户中心

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Users/me` | 获取终端用户信息档案与验证标杆信息。 | Bearer Token | -- |

<!-- GET /api/v1/Users/me — Response -->
```json
{
  "id": "user-uuid-12345",
  "username": "alicejohnson",
  "email": "alice@example.com",
  "firstName": "Alice",
  "lastName": "Johnson",
  "phoneNumber": "+1234567890",
  "avatarUrl": "/uploads/avatars/user1.png",
  "isActive": true,
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "emailVerified": true,
  "phoneVerified": false,
  "createdAt": "2026-06-25T14:20:00Z"
}
```

## 接口分割要点

| Endpoint | Method | Auth | Rate Limit |
| --- | --- | --- | --- |
| /api/v1/auth/user/register | POST | None | global |
| /api/v1/auth/user/login | POST | None | auth |
| /api/v1/auth/user/login/{provider} | POST | None | auth |
| /api/v1/auth/user/verify-email | POST | None | otp |
| /api/v1/auth/user/verify-phone | POST | None | otp |
| /api/v1/auth/user/send-email-verification | POST | None | otp |
| /api/v1/auth/user/send-phone-verification | POST | None | otp |
| /api/v1/auth/user/request-password-reset | POST | None | password-reset |
| /api/v1/auth/user/reset-password | POST | None | global |
| /api/v1/auth/user/refresh | POST | None | token-refresh |
| /api/v1/auth/user/logout | POST | Bearer | global |
| /api/v1/auth/user/2fa/enable | POST | Bearer | global |
| /api/v1/auth/user/2fa/confirm | POST | Bearer | global |
| /api/v1/auth/user/2fa/verify | POST | None | auth |
| /api/v1/auth/user/2fa/disable | POST | Bearer | global |
| /api/v1/auth/user/external-logins | GET | Bearer | global |
| /api/v1/auth/user/external-logins/link | POST | Bearer | global |
| /api/v1/auth/user/external-logins/{externalLoginId} | DELETE | Bearer | global |
| /api/v1/Users/me | GET | Bearer | global |

> [!NOTE]
> SCRIPE 前后管接口 (/user-auth vs /auth) 从数据库底层就是绝缘的，互相调用的 Token 会被立即阻截返回 401。

---

## See Also

- [管理端认证 API](../../technical-docs/05-api-reference)
- [深入身份验证](../../technical-docs/04-security)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)

