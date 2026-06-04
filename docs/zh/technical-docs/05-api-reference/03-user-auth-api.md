# 客户端认证 API

针对终端消费者：注册分发、OAuth 集成、邮件手机挂钩、密码重置及身份令牌。

支撑外部 C 端和 B 端用户自服务系统的鉴权大门。与内部运营人员严格分割管控。

## 请求基础信息

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/user-auth |
| Auth Required | Partial (Login, Register, Verify are public) |
| Rate Limit | auth policy (10 req / 5 min) |
| Total Endpoints | 19 |

## 账户注册

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | 创建新的租户外部用户。成功则触发自动验证邮件流程。 | None | -- |

#### Request

<!-- POST /user-auth/register -->
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss1!",
  "confirmPassword": "SecureP@ss1!",
  "firstName": "Alice",
  "lastName": "Johnson",
  "phoneNumber": "+1234567890",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321"
}
```

#### Response (201)

<!-- Register — Success Response -->
```json
{
  "id": "new-user-uuid",
  "email": "user@example.com",
  "message": "Registration successful. Please verify your email.",
  "requiresEmailVerification": true
}
```

## 普通登录

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/login` | 对下属应用人员提供的密码鉴定服务，分发带有其属性的身份 JWT。 | None | -- |

<!-- POST /user-auth/login — Same structure as admin auth -->
```json
// Request
{ "email": "user@example.com", "password": "SecureP@ss1!" }

// Response (200)
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "requiresTwoFactor": false,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "firstName": "Alice",
    "role": "User",
    "tenantId": "tenant-uuid",
    "emailVerified": true,
    "phoneVerified": false
  }
}
```

## 社交网络鉴权 (OAuth 协议)

无缝接受来自 Apple, Google, Microsoft 等生态体系签发的 Identity Token 以免除繁琐流程。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/external-login` | 提取第三方 Token 内的鉴权并自动绑定、建档或直登系统。 | None | -- |

#### Google Login

<!-- External Login — Google -->
```json
// Request
{
  "provider": "google",
  "token": "ya29.a0AfH6SMC...",
  "tenantId": "tenant-uuid"
}

// Response (200) — New or existing user
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "isNewUser": true,
  "user": {
    "id": "user-uuid",
    "email": "alice@gmail.com",
    "firstName": "Alice",
    "lastName": "Johnson",
    "avatarUrl": "https://lh3.googleusercontent.com/...",
    "provider": "google"
  }
}
```

#### Facebook Login

<!-- External Login — Facebook -->
```json
{
  "provider": "facebook",
  "token": "EAAGm0PX4ZCps...",
  "tenantId": "tenant-uuid"
}
```

#### Apple Login

<!-- External Login — Apple -->
```json
{
  "provider": "apple",
  "token": "eyJraWQiOiI4NkQ4OT...",
  "tenantId": "tenant-uuid"
}
```

## 电话与信箱 OTP 认证

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/verify-email` | 消耗发送至用户邮箱内的 6 位随机加密码完成激活。 | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | 消耗手机接收到的短讯码完成记录校验。 | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/send-verification` | 触发重发流程（限流极度严苛，限制频繁骚扰发信）。 | None | -- |

#### Verify Email

<!-- POST /user-auth/verify-email -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456"
}

// Response (200)
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```

#### Send Verification

<!-- POST /user-auth/send-verification -->
```json
// Request
{
  "email": "user@example.com",
  "type": "email"  // "email" | "phone"
}

// Response (200)
{
  "message": "Verification code sent",
  "expiresIn": 900
}

// Rate limited: max 5 requests per hour per email/phone
```

## 找回与重设密码

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/forgot-password` | 无论账号存不存在都会响应“成功”，防止被不法分子探查注册信息；成功会派发重置口令。 | None | -- |
| `POST` | `/api/v1/user-auth/reset-password` | 以 OTP 口令为引，重置成新密码以恢复权限。 | None (uses OTP) | -- |

#### Forgot Password

<!-- POST /user-auth/forgot-password -->
```json
// Request
{ "email": "user@example.com" }

// Response (200) — Always returns success (prevent email enumeration)
{ "message": "If an account exists, a reset code has been sent" }
```

#### Reset Password

<!-- POST /user-auth/reset-password -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456",
  "newPassword": "NewSecureP@ss2!",
  "confirmPassword": "NewSecureP@ss2!"
}

// Response (200)
{ "message": "Password reset successfully" }
```

## 令牌控制

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/refresh` | 用刷新令牌延长会话活性。 | None (uses refresh token) | -- |
| `POST` | `/api/v1/user-auth/logout` | 终止客户端凭证的使用权。 | Bearer Token | -- |

## 消费者 2FA 功能

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/2fa/enable` | 生成客户端专用的动态口令密钥和 QR 二维码图。 | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/confirm` | 第一组验证及打印备用应急码。 | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/verify` | 解锁被 2FA 挡住的常规登录口。 | 2FA Session Token | -- |
| `POST` | `/api/v1/user-auth/2fa/disable` | 撤销客户端安全保护。 | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/backup-codes` | 更新客户端安全恢复手段。 | Bearer Token | -- |

## 消费者用户中心

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-auth/me` | 获取终端用户信息档案与验证标杆信息。 | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/profile` | 常规档案信息的更新。 | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/change-password` | 修改自己的当前密码。 | Bearer Token | -- |

## 接口分割要点

| # | Endpoint | Method | Auth | Rate Limit |
| --- | --- | --- | --- | --- |
| 1 | /user-auth/register | POST | None | global |
| 2 | /user-auth/login | POST | None | auth |
| 3 | /user-auth/external-login | POST | None | auth |
| 4 | /user-auth/refresh | POST | Refresh Token | auth |
| 5 | /user-auth/logout | POST | Bearer | global |
| 6 | /user-auth/verify-email | POST | None | otp |
| 7 | /user-auth/verify-phone | POST | None | otp |
| 8 | /user-auth/send-verification | POST | None | otp |
| 9 | /user-auth/forgot-password | POST | None | otp |
| 10 | /user-auth/reset-password | POST | None | otp |
| 11 | /user-auth/2fa/enable | POST | Bearer | global |
| 12 | /user-auth/2fa/confirm | POST | Bearer | global |
| 13 | /user-auth/2fa/verify | POST | 2FA Session | auth |
| 14 | /user-auth/2fa/disable | POST | Bearer | global |
| 15 | /user-auth/2fa/backup-codes | POST | Bearer | global |
| 16 | /user-auth/me | GET | Bearer | global |
| 17 | /user-auth/profile | PUT | Bearer | global |
| 18 | /user-auth/change-password | PUT | Bearer | global |
| 19 | /user-auth/sessions | GET | Bearer | global |

> [!NOTE]
> SCRIPE 前后管接口 (/user-auth vs /auth) 从数据库底层就是绝缘的，互相调用的 Token 会被立即阻截返回 401。

---

## See Also

- [管理端认证 API](../../technical-docs/05-api-reference)
- [深入身份验证](../../technical-docs/04-security)
- [操作员管理 API (Admin Management)](../../technical-docs/05-api-reference)

