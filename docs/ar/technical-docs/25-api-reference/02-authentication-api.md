# واجهة المصادقة (للمستخدمين)

تسجيل الدخول، التحديث، الخروج، المصادقة الثنائية (2FA)، وإدارة الملف الشخصي للمستخدم.

تتعامل مع مصادقة المستخدمين وتتضمن إدارة الجلسات والأمان.

## التكوين الأساسي

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth/admin | All admin auth endpoints base path |
| Profile Base URL | /api/v1/Admins | Admin self-service profile and password endpoints |
| Auth Required | Partial | Login, refresh, 2FA verify, discover-workspaces, and password reset are public; others require Bearer token |
| Rate Limits | Login (10 req/5 min), token-refresh, password-reset | Protects authentication flows from brute force |
| Content-Type | application/json (multipart/form-data for avatar) | All request and response payloads |

## تسجيل الدخول

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/login` | تُرجع رموز الوصول والتحديث للمستخدمين. | None | -- |
| `POST` | `/api/v1/auth/admin/refresh` | استبدال الرمز المنتهي بآخر جديد للاستمرار. | None (uses refresh token) | -- |
| `POST` | `/api/v1/auth/admin/discover-workspaces` | اكتشاف جميع مساحات العمل والمؤسسات المتاحة للمستخدم بناءً على بيانات اعتماده. | None | -- |
| `POST` | `/api/v1/auth/admin/logout` | إبطال جميع الجلسات الفعالة للمستخدم. | None (revokes refresh token) | -- |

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

## عرض الجلسات النشطة لمعرفة الأجهزة المتصلة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/sessions` | عرض الجلسات النشطة لمعرفة الأجهزة المتصلة. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/sessions/{tokenId}` | إبطال جلسة جهاز معين لإجباره على تسجيل الخروج. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/sessions/revoke-all` | إلغاء جميع الجلسات النشطة ورموز التحديث عبر كافة الأجهزة في آن واحد. | Bearer Token | -- |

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

## المصادقة الثنائية

دعم لـ TOTP لحماية إضافية من الهجمات والاختراقات.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/2fa/enable` | توليد كود QR ورمز التأسيس للتفعيل. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/confirm` | تأكيد الرمز الأولي والاحتفاظ بالرموز الاحتياطية. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/verify` | تسجيل الدخول بخطوة المصادقة الثنائية. | None | -- |
| `POST` | `/api/v1/auth/admin/2fa/disable` | إلغاء التفعيل للـ 2FA. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/2fa/backup-codes/regenerate` | توليد رموز احتياطية جديدة وإبطال القديمة. | Bearer Token | -- |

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

## انتحال الشخصية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/impersonate/{id}` | الدخول نيابة عن المستخدم بهوية متتبعة أمنياً. | Bearer Token | `admins.impersonate` |
| `POST` | `/api/v1/auth/admin/stop-impersonation` | العودة لحسابك الأصلي. | Bearer Token | -- |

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

## المصادقة الخارجية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/external-logins` | سرد وسائل الدخول الموحد SSO ومزودي الهوية الخارجية المرتبطة بهذا الحساب. | Bearer Token | -- |
| `POST` | `/api/v1/auth/admin/external-logins/link` | ربط بيانات اعتماد OAuth/OIDC خارجية بحساب المسؤول المصادق عليه. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/admin/external-logins/{externalLoginId}` | إلغاء ربط مزود مصادقة خارجي من الحساب. | Bearer Token | -- |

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

## إعادة تعيين كلمة المرور

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/request-password-reset` | بدء إجراءات استعادة كلمة المرور الإدارية برمز تحقق ذي صلاحية محددة. | None | -- |
| `POST` | `/api/v1/auth/admin/verify-reset-otp` | التحقق من رمز المرور لمرة واحدة OTP الخاص بمسار استعادة كلمة المرور. | None | -- |
| `POST` | `/api/v1/auth/admin/reset-password` | إتمام إعادة تعيين كلمة المرور الإدارية باستخدام رمز التحدي المؤكد. | None | -- |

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

## إدارة الملف الشخصي

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Admins/me` | الحصول على بيانات المستخدم الكاملة. | Bearer Token | -- |
| `PUT` | `/api/v1/Admins/me` | تحديث الاسم والهاتف للمستخدم. | Bearer Token | -- |
| `POST` | `/api/v1/Admins/{id}/change-password` | تغيير كلمة المرور باشتراط مطابقة الحالية. | Bearer Token | -- |
| `POST` | `/api/v1/Admins/me/avatar` | رفع الصورة الشخصية (الحد الأقصى 2 ميجابايت). | Bearer Token | -- |
| `DELETE` | `/api/v1/Admins/me/avatar` | إزالة الصورة والعودة للحالة الافتراضية. | Bearer Token | -- |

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

## نقاط نهاية الأمان

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/admin/security-log` | عرض الأحداث الأمنية الخاصة بالمستخدم. | Bearer Token | -- |

> [!TIP]
> يمكن للمستخدمين العامين رؤية الأحداث الأمنية لجميع الإداريين عبر /api/v1/audit.

---

## See Also

- [واجهة مصادقة المستخدمين](../../technical-docs/25-api-reference)
- [التعمق في المصادقة](../../technical-docs/03-module-identity)
- [واجهة إدارة المستخدمين](../../technical-docs/25-api-reference)

