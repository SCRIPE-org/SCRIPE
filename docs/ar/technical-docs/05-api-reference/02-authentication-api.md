# واجهة المصادقة (للمشرفين)

تسجيل الدخول، التحديث، الخروج، المصادقة الثنائية (2FA)، وإدارة الملف الشخصي للمشرف.

تتعامل مع مصادقة المشرفين وتتضمن إدارة الجلسات والأمان.

## التكوين الأساسي

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth | All admin auth endpoints |
| Auth Required | Partial | Login/Refresh are public; others require Bearer token |
| Rate Limit | auth policy (10 req / 5 min) | Applied to login and refresh |
| Content-Type | application/json | All request/response bodies |

## تسجيل الدخول

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/login` | تُرجع رموز الوصول والتحديث للمشرفين. | None | -- |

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

## تحديث الرمز (Refresh)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/refresh` | استبدال الرمز المنتهي بآخر جديد للاستمرار. | None (uses refresh token) | -- |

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

## تسجيل الخروج

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/logout` | إبطال جميع الجلسات الفعالة للمشرف. | Bearer Token | -- |

<!-- POST /api/v1/auth/logout — Response (200) -->
```json
{
  "message": "Logged out successfully"
}
// All refresh tokens for this user are revoked
// Access token remains valid until expiry (15 min max)
```

## المصادقة الثنائية

دعم لـ TOTP لحماية إضافية من الهجمات والاختراقات.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/2fa/enable` | توليد كود QR ورمز التأسيس للتفعيل. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/confirm` | تأكيد الرمز الأولي والاحتفاظ بالرموز الاحتياطية. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/verify` | تسجيل الدخول بخطوة المصادقة الثنائية. | 2FA Session Token | -- |
| `POST` | `/api/v1/auth/2fa/disable` | إلغاء التفعيل للـ 2FA. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/backup-codes` | توليد رموز احتياطية جديدة وإبطال القديمة. | Bearer Token | -- |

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

## إدارة الملف الشخصي

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/me` | الحصول على بيانات المشرف الكاملة. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/profile` | تحديث الاسم والهاتف للمشرف. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/change-password` | تغيير كلمة المرور باشتراط مطابقة الحالية. | Bearer Token | -- |
| `POST` | `/api/v1/auth/avatar` | رفع الصورة الشخصية (الحد الأقصى 2 ميجابايت). | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/avatar` | إزالة الصورة والعودة للحالة الافتراضية. | Bearer Token | -- |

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

## نقاط نهاية الأمان

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/security-log` | عرض الأحداث الأمنية الخاصة بالمشرف. | Bearer Token | -- |
| `GET` | `/api/v1/auth/sessions` | عرض الجلسات النشطة لمعرفة الأجهزة المتصلة. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/sessions/{id}` | إبطال جلسة جهاز معين لإجباره على تسجيل الخروج. | Bearer Token | -- |

> [!TIP]
> يمكن للمشرفين العامين رؤية الأحداث الأمنية لجميع الإداريين عبر /api/v1/audit.

---

## See Also

- [واجهة مصادقة المستخدمين](../../technical-docs/05-api-reference)
- [التعمق في المصادقة](../../technical-docs/04-security)
- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)

