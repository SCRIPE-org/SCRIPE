# API аутентификации пользователей

Самостоятельная регистрация, подтверждение почты/телефона, OAuth, сброс пароля и 2FA для конечных пользователей.

Пайплайн авторизации для конечных пользователей (клиентов тенанта), полностью изолированный от администраторов.

## Базовая конфигурация

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/user-auth |
| Auth Required | Partial (Login, Register, Verify are public) |
| Rate Limit | auth policy (10 req / 5 min) |
| Total Endpoints | 19 |

## Регистрация

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | Создание новой учетной записи клиента. Инициирует отправку письма с подтверждением. | None | -- |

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

## Вход

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/login` | Возвращает JWT токены с правами пользователя. | None | -- |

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

## Внешняя аутентификация (OAuth)

Вход через Google, Facebook, Apple или Microsoft (Social Login).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/external-login` | Связывает внешний социальный профиль с учетной записью в системе. | None | -- |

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

## Верификация Email и телефона

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/verify-email` | Подтверждение почты через 6-значный OTP-код. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | Подтверждение номера телефона через OTP (SMS). | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/send-verification` | Отправка кода подтверждения (защищено Rate Limiting). | None | -- |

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

## Сброс пароля

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/forgot-password` | Запрос кода сброса пароля. Всегда возвращает 200 OK (предотвращение перебора email-ов). | None | -- |
| `POST` | `/api/v1/user-auth/reset-password` | Установка нового пароля на основе OTP-кода. | None (uses OTP) | -- |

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

## Управление токенами

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/refresh` | Бесшовное обновление access-токенов (Refresh). | None (uses refresh token) | -- |
| `POST` | `/api/v1/user-auth/logout` | Завершение сессии. | Bearer Token | -- |

## 2FA для пользователей

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/2fa/enable` | Генерация TOTP-секрета. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/confirm` | Подтверждение 2FA и выдача резервных кодов. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/verify` | Проверка TOTP-кода при входе. | 2FA Session Token | -- |
| `POST` | `/api/v1/user-auth/2fa/disable` | Отключение 2FA. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/backup-codes` | Генерация новых резервных кодов. | Bearer Token | -- |

## Профиль пользователя

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-auth/me` | Получение данных пользователя. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/profile` | Обновление телефона и имени. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/change-password` | Смена пароля. | Bearer Token | -- |

## Резюме по эндпоинтам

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
> API пользователей (/user-auth) и админов (/auth) строго разделены на уровне базы данных. Взаимозаменяемость токенов невозможна (вызовет ошибку 401).

---

## See Also

- [API аутентификации (Админ)](../../technical-docs/05-api-reference)
- [Углубленная аутентификация](../../technical-docs/04-security)
- [API управления администраторами](../../technical-docs/05-api-reference)

