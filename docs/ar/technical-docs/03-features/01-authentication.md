# المصادقة (Authentication)

مصادقة مزدوجة (إدارة + مستخدم)، توجيه تسجيل الدخول متعدد مساحات العمل، رموز JWT، 2FA مع رموز احتياطية، فرض انتهاء كلمة المرور، بوابة تعليق SSO، وسياسة كلمة مرور مخصصة للمستأجر.

توفر SCRIPE نظام مصادقة آمن مع رموز JWT قصيرة العمر، وتدوير رمز التحديث، ومصادقة ثنائية، واكتشاف مساحات العمل متعددة المستأجرين، وفرض انتهاء كلمة المرور، وتقييد معدل الطلبات.

## تدفق المصادقة

**Authentication Flow**

```mermaid
graph TD
    login["POST /auth/login"]
    route(["Route Decision"])
    %% route: Check tenantId & isPlatformAdmin flags
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId provided → strict domain isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin = true → direct platform auth
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → workspace discovery
    validate{{"Validate Credentials + BCrypt"}}
    lockout["Check Lockout (5 attempts / 15 min)"]
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    2fa(["2FA Required?"])
    no2fa(["Issue JWT + Refresh Token"])
    yes2fa(["Issue Temporary 2FA Token"])
    verify2fa["POST /auth/verify-2fa"]
    jwt(["Issue Full JWT + Refresh Token"])
    workspace(["Workspace Picker"])
    %% workspace: Frontend shows workspace list
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> validate
    caseAp --> validate
    caseB -->|"1 match"| validate
    caseB -->|"N matches"| workspace
    workspace -.->|"re-login with tenantId"| login
    validate --> lockout
    lockout --> pwExpiry
    pwExpiry --> 2fa
    2fa -->|"No"| no2fa
    2fa -->|"Yes"| yes2fa
    yes2fa --> verify2fa
    verify2fa --> jwt
```

## اكتشاف تسجيل الدخول متعدد مساحات العمل

عند تسجيل الدخول من نطاق المنصة بدون مستأجر محدد مسبقاً، ينفذ الخادم خوارزمية توجيه من 3 حالات. الحالة A تستخدم معرّف المستأجر المُقدَّم للعزل الصارم. الحالة A' تُفعَّل عند تعيين علامة isPlatformAdmin — تبحث مباشرة عن المشرف على مستوى المنصة (TenantId = null) وتتجاوز الاكتشاف تماماً لمنع حلقة لا نهائية. الحالة B تُنفّذ اكتشاف مساحات العمل: تبحث أولاً عن مشرف المنصة، ثم تبحث في جميع المستأجرين بالبريد — وتُعيد مُنتقي مساحات العمل إذا وُجدت تطابقات متعددة.

| Case | Condition | Behavior |
| --- | --- | --- |
| A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Only the admin within that exact tenant is matched. |
| A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Looks up admin with TenantId = null (platform-level). Prevents workspace picker infinite loop. |
| B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin (TenantId = null). Step 2: Search all tenants by email. 0 → invalid, 1 → direct login, N → return workspace list. |

> [!NOTE]
> تم إدخال علامة isPlatformAdmin لحل حلقة حرجة: عند اختيار مشرف المنصة 'إدارة المنصة' من المُنتقي، كان يُعيد تشغيل الاكتشاف (لعدم وجود معرّف مستأجر للمنصة). العلامة الآن تُشير للخادم لتخطي الاكتشاف والمصادقة مباشرة ضد سجل مشرف المنصة.

## فرض انتهاء صلاحية كلمة المرور

أثناء تسجيل الدخول، بعد التحقق من BCrypt وفحوصات القفل، يستدعي المعالج ITenantPasswordValidator للتحقق مما إذا كانت كلمة مرور المشرف قد تجاوزت إعداد PasswordExpiryDays للمستأجر. إذا انتهت الصلاحية، تتضمن الاستجابة MustChangePassword = true، مما يُجبر الواجهة الأمامية على إعادة التوجيه إلى صفحة تغيير كلمة المرور. يحصل المشرف على رمز JWT صالح لكن لا يمكنه الوصول للوحة التحكم حتى تحديث كلمة المرور.

## بوابة تعليق SSO للمستأجر

يتضمن معالج المصادقة الخارجية بوابة أمان لتعليق المستأجر. بعد التحقق من رمز SSO وربط الحساب، يتحقق المعالج من حالة مستأجر المشرف. إذا كان المستأجر مُعلَّقاً أو مُلغى، يُرفض تسجيل الدخول برسالة خطأ مُترجمة — مما يمنع المستخدمين المُعطَّلين من تجاوز فحوصات تسجيل الدخول القياسية عبر موفري SSO مثل Google أو Azure AD.

> [!WARNING]
> بدون هذه البوابة، كان بإمكان مستخدمي SSO المصادقة عبر موفر هوية خارجي والحصول على رمز JWT صالح من SCRIPE حتى لو كان مستأجرهم مُعلَّقاً. جميع مسارات تسجيل الدخول عبر SSO تفرض الآن نفس فحوصات حالة المستأجر كتسجيل الدخول القياسي بكلمة المرور.

## تكوين رموز JWT

يستخدم النظام رموز وصول قصيرة العمر (15 دقيقة) مع رموز تحديث طويلة العمر (7 أيام). يتم تدوير رموز التحديث (Rotated) لمنع هجمات إعادة الاستخدام.

| Token Type | Lifetime | Storage | Rotation |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

<!-- JWT Generation -->
<!-- highlight lines: 3, 4, 5 -->
```csharp
var claims = new[]
{
    new Claim(ClaimTypes.NameIdentifier, admin.Id.ToString()),
    new Claim("TenantId", admin.TenantId.ToString()),
    new Claim("IsSuperAdmin", admin.IsSuperAdmin.ToString()),
    new Claim(ClaimTypes.Role, string.Join(",", roleNames)),
};

var token = new JwtSecurityToken(
    issuer: _config["Jwt:Issuer"],
    audience: _config["Jwt:Audience"],
    claims: claims,
    expires: DateTime.UtcNow.AddMinutes(15),
    signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
);
```

## المصادقة المزدوجة (المشرف والمستخدم)

تمتلك SCRIPE مسارين منفصلين للمصادقة: مسار الإدارة يصدر JWT بصلاحيات الإدارة، ومسار المستخدم يصدر JWT بصلاحيات تخص المستخدم النهائي.

| Feature | Admin Auth | User Auth |
| --- | --- | --- |
| Controller | AdminAuthController | UserAuthController |
| JWT Claims | TenantId, IsSuperAdmin, Roles | NationalId, Gender, Country |
| 2FA Support | Yes (TOTP + backup codes) | No |
| Register | Created by another admin | Self-registration (POST /user-auth/register) |
| Refresh Token | 7-day rotation | 7-day rotation |
| Rate Limiting | 5 attempts / 15 min lockout | 5 attempts / 15 min lockout |
| Session Management | Revoke individual/all sessions | Basic logout |

## كيان المشرف (ميزات الأمان)

يمتلك كيان المشرف عدة حقول حاسمة للأمان تتحكم في سلوك الحساب وحمايته.

| Field | Type | Purpose |
| --- | --- | --- |
| IsSuperAdmin | bool | System-level access, bypasses tenant scoping |
| IsProtected | bool | Cannot be deleted, deactivated, or demoted (Guardian enforced) |
| IsLastSuperAdminInTenant | bool (cached) | Safety flag  blocks deletion/deactivation if true |
| PasswordLastChanged | DateTime? | Checked against TenantSettings.PasswordExpiryDays for rotation enforcement |
| UsernameLastChanged | DateTime? | 30-day cooldown on username changes |
| TwoFactorEnabled | bool | Whether 2FA is active for this admin |
| TwoFactorSecret | string? | Secret key for TOTP generation |
| BackupCodesJson | string? | JSON array of hashed backup codes |
| LastTwoFactorCodeUsed | string? | Anti-replay: last OTP code used |
| LastTwoFactorCodeUsedAt | DateTime? | Anti-replay: timestamp of last OTP use |
| FailedLoginAttempts | int | Counter for lockout threshold |
| LockoutEnd | DateTime? | When lockout expires |

## المصادقة الثنائية (العميقة)

يتم تطبيق 2FA باستخدام TOTP. الرموز الاحتياطية يتم تشفيرها وتخزينها، مع حماية ضد الهجمات المتكررة (Anti-replay protection).

<!-- 2FA Anti-Replay Protection -->
<!-- highlight lines: 2, 3, 17, 25, 26 -->
```csharp
// In Verify2FA handler:
if (admin.LastTwoFactorCodeUsed == code &&
    admin.LastTwoFactorCodeUsedAt?.AddMinutes(1) > DateTime.UtcNow)
{
    // Same code used within 1 minute  replay attack!
    return Result.Failure("2FA code already used");
}

// Verify TOTP
var totp = new Totp(Base32Encoding.ToBytes(admin.TwoFactorSecret));
bool isValid = totp.VerifyTotp(code, out _);

// If backup code
if (!isValid && admin.BackupCodesJson != null)
{
    var backupCodes = JsonSerializer.Deserialize<List<string>>(admin.BackupCodesJson);
    var hashedCode = HashHelper.Sha256(code);
    if (backupCodes.Remove(hashedCode))  // One-time use
    {
        admin.BackupCodesJson = JsonSerializer.Serialize(backupCodes);
        isValid = true;
    }
}

// Record for anti-replay
admin.LastTwoFactorCodeUsed = code;
admin.LastTwoFactorCodeUsedAt = DateTime.UtcNow;
```

## سياسة كلمة المرور الخاصة بالمستأجر

متطلبات كلمة المرور قابلة للتكوين لكل مستأجر عبر TenantSettings.

| Setting | Default | Description |
| --- | --- | --- |
| MinPasswordLength | 8 | Minimum characters |
| RequireUppercase | true | Must contain A-Z |
| RequireNumber | true | Must contain 0-9 |
| RequireSpecialCharacter | true | Must contain !@#$%... |
| PasswordExpiryDays | 90 | 0 = never expire |
| LockoutThreshold | 5 | Failed attempts before lockout |
| LockoutDurationMinutes | 30 | Lockout duration |
| Require2FA | false | Force 2FA for all admins in tenant |

## نقاط نهاية مصادقة المشرف

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admin-auth/login` | [Username + password login] | Public | -- |
| `POST` | `/api/v1/admin-auth/refresh` | [Rotate refresh token] | Refresh Token | -- |
| `POST` | `/api/v1/admin-auth/verify-2fa` | [Verify TOTP code or backup code] | 2FA Token | -- |
| `POST` | `/api/v1/admin-auth/logout` | [Revoke current refresh token] | JWT | -- |
| `GET` | `/api/v1/admin-auth/me` | [Current admin profile + roles] | JWT | -- |
| `POST` | `/api/v1/admin-auth/enable-2fa` | [Generate TOTP secret + QR code] | JWT | -- |
| `POST` | `/api/v1/admin-auth/disable-2fa` | [Disable 2FA (requires current code)] | JWT | -- |
| `POST` | `/api/v1/admin-auth/regenerate-backup-codes` | [Generate new set of backup codes] | JWT | -- |
| `POST` | `/api/v1/passkeys/register-challenge` | [Generate challenge for WebAuthn credential registration] | JWT | -- |
| `POST` | `/api/v1/passkeys/register` | [Verify WebAuthn response and save passkey credentials] | JWT | -- |
| `POST` | `/api/v1/passkeys/login-challenge` | [Generate login challenge for WebAuthn assertion] | Public | -- |
| `POST` | `/api/v1/passkeys/login` | [Verify WebAuthn assertion response and login] | Public | -- |
| `POST` | `/api/v1/qr-login/session` | [Create new QR login session] | Public | -- |
| `GET` | `/api/v1/qr-login/poll/{sessionId}` | [Poll QR session status] | Public | -- |
| `POST` | `/api/v1/magic-link/send` | [Send login magic link email] | Public | -- |
| `POST` | `/api/v1/magic-link/login` | [Authenticate using magic link token] | Public | -- |
| `POST` | `/api/v1/phone-otp/send` | [Send login/verification OTP SMS] | Public | -- |
| `POST` | `/api/v1/phone-otp/login` | [Authenticate using phone OTP] | Public | -- |
| `POST` | `/api/v1/self-service-signup/tenant` | [Initiate self-service tenant signup wizard] | Public | -- |
| `POST` | `/api/v1/account-setup/setup` | [First-time administrator password setup] | Public | -- |
| `GET` | `/api/v1/auth/saml/login` | [Initiate SAML SP-initiated login] | Public | -- |
| `POST` | `/api/v1/auth/saml/acs/{providerId}` | [Assertion Consumer Service (SAML callback)] | Public | -- |
| `GET` | `/api/v1/auth/saml/metadata` | [Export SAML IdP metadata] | Public | -- |

## نقاط نهاية مصادقة المستخدم

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | [Self-registration] | Public | -- |
| `POST` | `/api/v1/user-auth/login` | [Email/phone + password login] | Public | -- |
| `POST` | `/api/v1/user-auth/refresh` | [Rotate refresh token] | Refresh Token | -- |
| `POST` | `/api/v1/user-auth/logout` | [Revoke current session] | JWT | -- |
| `GET` | `/api/v1/user-auth/me` | [Current user profile] | JWT | -- |
| `POST` | `/api/v1/user-auth/verify-email` | [Verify email via OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | [Verify phone via OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/forgot-password` | [Send password reset OTP] | Public | -- |
| `POST` | `/api/v1/user-auth/reset-password` | [Reset password with OTP] | Public | -- |

## تقييد معدل الطلبات (Rate Limiting)

محمية بسياسات متعددة لتقييد المعدل لمنع الهجمات العنيفة (Brute-force) وسوء الاستخدام.

| Endpoint | Policy | Limit | Window |
| --- | --- | --- | --- |
| /admin-auth/login | Login | 5 requests | 15 minutes |
| /admin-auth/refresh | Refresh | 10 requests | 1 minute |
| /admin-auth/verify-2fa | 2FA | 5 requests | 5 minutes |
| /user-auth/login | Login | 5 requests | 15 minutes |
| /user-auth/register | Register | 3 requests | 1 hour |
| /user-auth/forgot-password | ForgotPwd | 3 requests | 1 hour |

> [!WARNING]
> بعد 5 محاولات تسجيل دخول فاشلة، يتم قفل الحساب لمدة 15 دقيقة.

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)
- [نظام التدقيق (Audit System)](../../technical-docs/03-features)
- [التعمق في المصادقة](../../technical-docs/04-security)

