# 身份验证与安全

高级 JWT 身份验证、防暴力破解保护、多因素安全和强化的密码策略。

安全性深深植根于 SCRIPE 的 DNA 中。我们的零信任身份架构利用行业领先的加密技术、高度可配置的密码策略和严格的 JWT 验证，来保护您的应用程序免受现代攻击向量的侵害。

## 非对称 JWT 协议

我们使用由非对称 RSA 密钥签名的快速、无状态 JSON Web Tokens (JWT)。访问令牌的生命周期较短，而安全的、仅限 HTTP 的刷新令牌则在不牺牲安全性的情况下确保了无缝的用户体验。

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## 多因素身份验证 (MFA)

仅靠密码是不够的。SCRIPE 原生要求动态的二次验证屏障，即使在发生凭据撞库或网络钓鱼的情况下也能保护您的用户。

### Step 1: 基于时间的一次性密码 (TOTP)

使用标准 QR 码配置，无缝集成标准的 TOTP 应用程序（如 Google Authenticator 或 Authy）。

### Step 2: SMS 验证

回退到通过强大的第三方集成商（Twilio、Nexmo）处理的安全 SMS 验证。

### Step 3: 电子邮件 OTP

通过集成了可定制 Scriban 模板的 SMTP 电子邮件解决方案发送一次性挑战码。

### Step 4: 安全恢复代码

提供可打印的、加密安全的恢复代码，以应对灾难恢复场景。

## 并发会话控制

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## 自适应密码策略

强制执行符合 NIST 标准的密码复杂性。指定所需的长度、特殊字符组合，并防止在可配置的时间段内重复使用历史密码。

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## API 密钥管理

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/auth/login` | [Authenticate user] | Public | -- |
| `POST` | `/api/auth/refresh` | [Refresh access token] | Required | -- |
| `POST` | `/api/auth/logout` | [Invalidate session] | Required | -- |
| `POST` | `/api/auth/2fa/enable` | [Enable 2FA] | Required | -- |
| `POST` | `/api/auth/2fa/verify` | [Verify 2FA code] | Required | -- |
| `POST` | `/api/auth/forgot-password` | [Request password reset] | Public | -- |
| `POST` | `/api/auth/reset-password` | [Complete password reset] | Public | -- |
| `GET` | `/api/auth/sessions` | [List active sessions] | Required | -- |

---

## See Also

- [零信任安全态势](../../commercial-docs/23-security)
- [数据保护与隐私](../../commercial-docs/23-security)

