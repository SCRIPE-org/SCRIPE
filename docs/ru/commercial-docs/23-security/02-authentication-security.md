# Аутентификация и безопасность

Продвинутая JWT-аутентификация, защита от брутфорса, многофакторная безопасность и строгие политики паролей.

Безопасность заложена в ДНК SCRIPE. Наша архитектура идентичности Zero-Trust использует передовую криптографию, гибко настраиваемые политики паролей и строгую валидацию JWT для защиты вашего приложения от современных векторов атак.

## Асимметричный протокол JWT

Мы используем быстрые JSON Web Tokens (JWT) без состояния, подписанные асимметричными ключами RSA. Access-токены имеют короткий срок жизни, в то время как безопасные HTTP-only Refresh-токены обеспечивают комфортный пользовательский опыт без ущерба для безопасности.

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## Многофакторная аутентификация (MFA)

Одни лишь пароли недостаточны. SCRIPE нативно требует динамических барьеров вторичной верификации, защищая ваших пользователей даже в случае подстановки учетных данных (credential stuffing) или фишинга.

### Step 1: Одноразовые пароли по времени (TOTP)

Бесшовная интеграция стандартных TOTP-приложений, таких как Google Authenticator или Authy, с использованием стандартного сканирования QR-кодов.

### Step 2: SMS-верификация

Используйте в качестве резервного варианта безопасную SMS-верификацию через надежных сторонних интеграторов (Twilio, Nexmo).

### Step 3: Email OTP

Отправляйте одноразовые коды подтверждения через интегрированные решения SMTP электронной почты с настраиваемыми шаблонами Scriban.

### Step 4: Безопасные коды восстановления

Предоставляйте распечатываемые, криптографически безопасные коды восстановления для сценариев аварийного восстановления.

## Контроль одновременных сессий

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## Адаптивные политики паролей

Внедрите сложность паролей, соответствующую стандартам NIST. Задавайте требуемую длину, специальные комбинации символов и предотвращайте повторное использование старых паролей в течение настраиваемых периодов времени.

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## Управление API-ключами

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

- [Позиция безопасности (Posture) Zero-Trust](../../commercial-docs/23-security)
- [Защита данных и конфиденциальность](../../commercial-docs/23-security)

