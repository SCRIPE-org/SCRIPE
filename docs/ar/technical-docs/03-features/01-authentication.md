# المصادقة (Authentication)

مصادقة مزدوجة (إدارة + مستخدم)، توجيه تسجيل الدخول متعدد مساحات العمل، رموز JWT، 2FA مع رموز احتياطية، فرض انتهاء كلمة المرور، بوابة تعليق SSO، وسياسة كلمة مرور مخصصة للوحدة.

توفر SCRIPE نظام مصادقة آمن مع رموز JWT قصيرة العمر، وتدوير رمز التحديث، ومصادقة ثنائية، واكتشاف مساحات العمل متعددة الوحدات، وفرض انتهاء كلمة المرور، وتقييد معدل الطلبات.

## تدفق المصادقة

**Login & Workspace Routing Flow**

```mermaid
graph TD
    login_start["POST /api/v1/auth/admin/login"]
    check_lockout["Is Account Locked Out? (LockoutEnd > UtcNow)"]
    lockout_reject["Reject Login: auth.accountLocked"]
    check_tenant(["Is TenantId / isPlatformAdmin provided?"])
    tenant_scoped(["Case A: Decrypt TenantId & Query Candidate"])
    platform_scoped(["Case A': Query TenantId = null"])
    discovery{{"Case B: Cross-Tenant Email Discovery"}}
    verify_pw{{"Verify Password via BCrypt"}}
    pw_candidates{{"Verify Candidates (Password Verified?)"}}
    workspace_count(["Workspace Matches Count?"])
    picker(["Return: RequiresWorkspaceSelection"])
    direct_login(["Proceed to Post-Login Checks"])
    login_start --> check_lockout
    check_lockout -->|"Yes"| lockout_reject
    check_lockout -->|"No"| check_tenant
    check_tenant -->|"Has TenantId"| tenant_scoped
    check_tenant -->|"isPlatformAdmin"| platform_scoped
    check_tenant -->|"Neither"| discovery
    tenant_scoped --> verify_pw
    platform_scoped --> verify_pw
    discovery --> pw_candidates
    pw_candidates --> workspace_count
    workspace_count -->|"N > 1 workspaces"| picker
    workspace_count -->|"1 workspace"| direct_login
    verify_pw -->|"Success"| direct_login
```

## المصادقة الثنائية (العميقة)

**Post-Login Security Gates & 2FA Flow**

```mermaid
graph TD
    gate_start["Post-Login Security Gate"]
    tenant_status{{"Is Tenant Suspended / Deactivated?"}}
    tenant_blocked["Block login: tenantSuspended / tenantDeactivated"]
    pw_expiry{{"ITenantPasswordValidator: Password Expired?"}}
    mcp_active{{"Set MustChangePassword = true, JWT has mcp:true"}}
    check_2fa(["Is 2FA enabled on Admin?"])
    temp_token(["Issue Temporary 2FA Token"])
    verify_2fa["POST /api/v1/auth/admin/2fa/verify"]
    anti_replay["Check 60s Window & SHA256 Code Match"]
    replay_reject["Reject: 2FA Code Already Used"]
    backup_code{{"Backup Code Used? Consume One-Time Code"}}
    issue_jwt(["Issue Final JWT Access & Refresh Tokens"])
    gate_start --> tenant_status
    tenant_status -->|"Yes"| tenant_blocked
    tenant_status -->|"No"| pw_expiry
    pw_expiry -->|"Yes"| mcp_active
    mcp_active --> check_2fa
    pw_expiry -->|"No"| check_2fa
    check_2fa -->|"No"| issue_jwt
    check_2fa -->|"Yes"| temp_token
    temp_token --> verify_2fa
    verify_2fa --> anti_replay
    anti_replay -->|"Replayed"| replay_reject
    anti_replay -->|"Not Replayed"| backup_code
    backup_code -->|"Valid OTP/Backup"| issue_jwt
```

## اكتشاف تسجيل الدخول متعدد مساحات العمل

عند تسجيل الدخول من نطاق المنصة بدون وحدة محدد مسبقاً، ينفذ الخادم خوارزمية توجيه من 3 حالات. الحالة A تستخدم معرّف الوحدة المُقدَّم للعزل الصارم. الحالة A' تُفعَّل عند تعيين علامة isPlatformAdmin — تبحث مباشرة عن المستخدم على مستوى المنصة (TenantId = null) وتتجاوز الاكتشاف تماماً لمنع حلقة لا نهائية. الحالة B تُنفّذ اكتشاف مساحات العمل: تبحث أولاً عن مستخدم المنصة، ثم تبحث في جميع الوحدات بالبريد — وتُعيد مُنتقي مساحات العمل إذا وُجدت تطابقات متعددة.

| Case | Condition | Behavior |
| --- | --- | --- |
| Case A — Tenant-Scoped | tenantId is provided | Strict domain isolation. Decrypts TenantId and queries exclusively for the admin in that tenant. |
| Case A' — Platform Admin | isPlatformAdmin = true | Bypasses workspace discovery. Queries for TenantId = null (platform level) to prevent workspace picker infinite loop. |
| Case B — Discovery | No tenantId, not isPlatformAdmin | Step 1: Check for platform admin. Step 2: Search all tenants by email. 0 matches -> invalid, 1 match -> direct login, N matches -> return workspace selection list. |

> [!NOTE]
> تم إدخال علامة isPlatformAdmin لحل حلقة حرجة: عند اختيار مستخدم المنصة 'إدارة المنصة' من المُنتقي، كان يُعيد تشغيل الاكتشاف (لعدم وجود معرّف وحدة للمنصة). العلامة الآن تُشير للخادم لتخطي الاكتشاف والمصادقة مباشرة ضد سجل مستخدم المنصة.

## استدعاء OIDC/SSO واختيار مساحة العمل

في استدعاءات تسجيل الدخول الموحد (OIDC/SAML)، يقوم النظام بحل البريد الإلكتروني والتحقق مما إذا كانت هناك مساحات عمل متعددة مرتبطة به. إذا كانت هناك مساحات عمل مرشحة متعددة، يتم إنشاء رمز اختيار مساحة عمل مؤقت وتخزينه في ذاكرة التخزين المؤقت تحت المفتاح `sso-login-selection:{token}`. يتم إعادة توجيه المستخدم لاختيار مساحة عمل، والتي ترسل بعد ذلك الأمر `CompleteOidcWorkspaceSelectionCommand` لفك تشفير معرف المستأجر المحدد وإصدار رموز JWT النهائية.

<!-- SSO Callback & Selection Cache -->
```csharp
// Temporary selection cache setup in OIDC Callback:
var token = Guid.NewGuid().ToString("N");
await _cache.SetAsync($"sso-login-selection:{token}", new SsoTempLoginData
{
    Email = email,
    Provider = provider
}, TimeSpan.FromMinutes(10));

// Complete Workspace Selection command handler:
var loginData = await _cache.GetAsync<SsoTempLoginData>($"sso-login-selection:{request.Token}");
var targetTenantId = _idEncryption.Decrypt(request.TenantId);
var admin = allMatchingAdmins.FirstOrDefault(a => a.IsActive && a.TenantId == targetTenantId);
```

## فرض انتهاء صلاحية كلمة المرور

أثناء تسجيل الدخول، بعد التحقق من BCrypt وفحوصات القفل، يستدعي المعالج ITenantPasswordValidator للتحقق مما إذا كانت كلمة مرور المستخدم قد تجاوزت إعداد PasswordExpiryDays للوحدة. إذا انتهت الصلاحية، تتضمن الاستجابة MustChangePassword = true، مما يُجبر الواجهة الأمامية على إعادة التوجيه إلى صفحة تغيير كلمة المرور. يحصل المستخدم على رمز JWT صالح لكن لا يمكنه الوصول للوحة التحكم حتى تحديث كلمة المرور.

## برمجية MustChangePassword الوسيطة والقائمة البيضاء

عندما تنتهي صلاحية كلمة المرور، يحصل رمز JWT الخاص بالمستخدم على مطالبة `mcp: true`. تمنع برمجية `MustChangePasswordMiddleware` جميع الطلبات الواردة باستجابة 403 Forbidden ما لم يطابق الطلب القائمة البيضاء: نقطة نهاية تغيير كلمة المرور `/api/v1/admins/{adminId}/change-password`، وتفاصيل الملف الشخصي `/api/v1/auth/admin/me`، وتحديث الرمز `/api/v1/auth/admin/refresh`، وتسجيلات الخروج للجلسة `/api/v1/auth/admin/logout` أو `/api/v1/auth/admin/revoke`، ونقطة نهاية تشخيص النظام `/health`.

<!-- MustChangePasswordMiddleware.cs Whitelist Enforcement -->
```csharp
public async Task InvokeAsync(HttpContext context)
{
    if (context.User.Identity?.IsAuthenticated == true)
    {
        var mcpClaim = context.User.FindFirst("mcp")?.Value;
        if (mcpClaim == "true")
        {
            var path = context.Request.Path.Value ?? "";
            var isAllowed = AllowedPatterns.Any(pattern => pattern.IsMatch(path));

            if (!isAllowed)
            {
                context.Response.StatusCode = (int)HttpStatusCode.Forbidden;
                context.Response.ContentType = "application/json";
                await context.Response.WriteAsync("{\"error\":\"Password change required.\",\"code\":\"MustChangePassword\"}");
                return;
            }
        }
    }
    await _next(context);
}
```

## بوابة تعليق SSO للوحدة

يتضمن معالج المصادقة الخارجية بوابة أمان لتعليق الوحدة. بعد التحقق من رمز SSO وربط الحساب، يتحقق المعالج من حالة وحدة المستخدم. إذا كان الوحدة مُعلَّقاً أو مُلغى، يُرفض تسجيل الدخول برسالة خطأ مُترجمة — مما يمنع المستخدمين المُعطَّلين من تجاوز فحوصات تسجيل الدخول القياسية عبر موفري SSO مثل Google أو Azure AD.

> [!WARNING]
> بدون هذه البوابة، كان بإمكان مستخدمي SSO المصادقة عبر موفر هوية خارجي والحصول على رمز JWT صالح من SCRIPE حتى لو كان وحدةهم مُعلَّقاً. جميع مسارات تسجيل الدخول عبر SSO تفرض الآن نفس فحوصات حالة الوحدة كتسجيل الدخول القياسي بكلمة المرور.

## تكوين رموز JWT

يستخدم النظام رموز وصول قصيرة العمر (15 دقيقة) مع رموز تحديث طويلة العمر (7 أيام). يتم تدوير رموز التحديث (Rotated) لمنع هجمات إعادة الاستخدام.

| Token Type | Lifetime | Storage | Rotation / Purpose |
| --- | --- | --- | --- |
| Access Token (JWT) | 15 minutes | Memory / Cookie | Refreshed automatically |
| Refresh Token | 7 days | HttpOnly Cookie | Rotated on each use (one-time use) |
| 2FA Temporary Token | 5 minutes | Memory | Discarded after 2FA verification |

### التحقق من صحة الرمز وفحص المطالبات (Claims)

تتشارك كلا خطي المصادقة في نفس عملية التحقق من صحة رمز JWT. تتحقق البرمجية الوسيطة من مطالبات معرف الاسم، وتفحص علامة 'admin'، وتستعلم قاعدة البيانات مع تجاوز فلاتر الاستعلام العامة باستخدام `IgnoreQueryFilters()` للتحقق من أن حساب المسؤول أو المستخدم لا يزال نشطاً ولم يتم حذفه برفق.

<!-- JwtBearerEvents.OnTokenValidated Pipeline Enforcement -->
```csharp
OnTokenValidated = async context =>
{
    var idClaim = context.Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    var isAdmin = context.Principal?.FindFirst("admin")?.Value == "true";

    if (string.IsNullOrEmpty(idClaim) || !Guid.TryParse(idClaim, out var id))
    {
        context.Fail("Invalid token: missing or invalid ID claim");
        return;
    }

    using var scope = context.HttpContext.RequestServices.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<IdentityDbContext>();

    if (isAdmin)
    {
        var admin = await dbContext.Admins
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(a => a.Id == id && !a.IsDeleted, context.HttpContext.RequestAborted);

        if (admin == null || !admin.IsActive)
        {
            context.Fail("Admin no longer exists or is inactive");
        }
    }
    else
    {
        var user = await dbContext.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted, context.HttpContext.RequestAborted);

        if (user == null || !user.IsActive)
        {
            context.Fail("User no longer exists or is inactive");
        }
    }
}
```

## المصادقة المزدوجة (المستخدم والمستخدم)

تمتلك SCRIPE مسارين منفصلين للمصادقة: مسار الإدارة يصدر JWT بصلاحيات الإدارة، ومسار المستخدم يصدر JWT بصلاحيات تخص المستخدم النهائي.

| Dimension | Admin Authentication | User (Client) Authentication |
| --- | --- | --- |
| API Route Prefix | /api/v1/auth/admin | /api/v1/auth/user |
| Controller File | AdminAuthController.cs | UserAuthController.cs |
| Primary Command | AdminLoginCommand | UserLoginCommand |
| Domain Entity | Admin | User |
| Token Claims | Sub (Id), Username, TenantId, HierarchyPath, MCP | Sub (Id), Username, TenantId |
| Permission Scheme | Server-side cache IAdminPermissionCache | Lean JWT (implied tenant scopes, no cache) |
| 2FA Support | Yes (TOTP + Backup Codes) | Yes (TOTP + Backup Codes) |
| Lockout Policy | 5 attempts / 15 min lockout | 5 attempts / 15 min lockout |

## كيان المستخدم (ميزات الأمان)

يمتلك كيان المستخدم عدة حقول حاسمة للأمان تتحكم في سلوك الحساب وحمايته.

| Field | Type | Purpose |
| --- | --- | --- |
| IsSuperAdmin | bool | System-level access, bypasses tenant scoping |
| IsProtected | bool | Cannot be deleted, deactivated, or demoted (Guardian enforced) |
| IsLastSuperAdminInTenant | bool | Safety flag; blocks deletion/deactivation if true |
| PasswordLastChanged | DateTime? | Checked against TenantSettings.PasswordExpiryDays for rotation |
| UsernameLastChanged | DateTime? | 30-day cooldown on username changes |
| IsTwoFactorEnabled | bool | Whether 2FA is active for this admin |
| TwoFactorSecret | string? | Secret key for TOTP generation |
| BackupCodesJson | string? | JSON array of hashed backup codes |
| LastTwoFactorCodeUsed | string? | Anti-replay: hash of last OTP code used |
| LastTwoFactorCodeUsedAt | DateTime? | Anti-replay: timestamp of last OTP use |
| FailedLoginAttempts | int | Counter for lockout threshold |
| LockoutEnd | DateTime? | When lockout expires |

## نافذة منع إعادة الإرسال وأمن TOTP

لمنع هجمات إعادة استخدام الرموز، ينفذ معالج `Verify2FACommandHandler` نافذة صارمة لمنع إعادة الإرسال مدتها 60 ثانية. يقوم بحساب تشفير SHA256 لرمز التحقق ومطابقته ضد `LastTwoFactorCodeUsed` والتحقق من الطابع الزمني لـ `LastTwoFactorCodeUsedAt`. إذا تم استخدام نفس الرمز مرة أخرى في غضون 60 ثانية، يتم رفضه.

<!-- CheckAndTrackTotpReplay Implementation -->
```csharp
public bool CheckAndTrackTotpReplay(string code, Func<string, string> hashCode)
{
    var hashedCode = hashCode(code);
    if (LastTwoFactorCodeUsedAt.HasValue)
    {
        var timeSinceLastUse = DateTime.UtcNow - LastTwoFactorCodeUsedAt.Value;
        if (timeSinceLastUse.TotalSeconds < 60 && LastTwoFactorCodeUsed == hashedCode)
        {
            return false; // Code replayed within the 60-second window
        }
    }

    LastTwoFactorCodeUsed = hashedCode;
    LastTwoFactorCodeUsedAt = DateTime.UtcNow;
    return true;
}
```

## سياسة كلمة المرور الخاصة بالوحدة

متطلبات كلمة المرور قابلة للتكوين لكل وحدة عبر TenantSettings.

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

## نقاط نهاية مصادقة المستخدم

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/admin/login` | [Username + password login with discovery option] | Public | -- |
| `POST` | `/api/v1/auth/admin/refresh` | [Rotate refresh token and issue new JWT] | Refresh Token | -- |
| `POST` | `/api/v1/auth/admin/discover-workspaces` | [Discover all workspaces associated with email] | Public | -- |
| `POST` | `/api/v1/auth/admin/logout` | [Revoke current refresh token and clear session] | Public | -- |
| `GET` | `/api/v1/auth/admin/sessions` | [List all active sessions for current admin] | JWT | -- |
| `DELETE` | `/api/v1/auth/admin/sessions/{tokenId}` | [Revoke specific active session by ID] | JWT | -- |
| `POST` | `/api/v1/auth/admin/sessions/revoke-all` | [Revoke all sessions except the current one] | JWT | -- |
| `POST` | `/api/v1/auth/admin/2fa/enable` | [Generate TOTP secret and QR code for activation] | JWT | -- |
| `POST` | `/api/v1/auth/admin/2fa/confirm` | [Confirm 2FA setup by verifying code from authenticator] | JWT | -- |
| `POST` | `/api/v1/auth/admin/2fa/verify` | [Verify 2FA code during login process] | Public | -- |
| `POST` | `/api/v1/auth/admin/2fa/disable` | [Disable 2FA for the account] | JWT | -- |
| `POST` | `/api/v1/auth/admin/2fa/backup-codes/regenerate` | [Regenerate a new set of backup codes] | JWT | -- |
| `GET` | `/api/v1/auth/admin/security-log` | [Get security activity log for the current admin] | JWT | -- |

## نقاط نهاية مصادقة المستخدم

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/user/login` | [Email/phone + password login] | Public | -- |
| `POST` | `/api/v1/auth/user/login/{provider}` | [External provider login (Google, Facebook, Apple, Microsoft)] | Public | -- |
| `POST` | `/api/v1/auth/user/register` | [Self-registration using TenantCode] | Public | -- |
| `POST` | `/api/v1/auth/user/verify-email` | [Verify email address with OTP code] | Public | -- |
| `POST` | `/api/v1/auth/user/verify-phone` | [Verify phone number with OTP code] | Public | -- |
| `POST` | `/api/v1/auth/user/send-email-verification` | [Send or resend email verification OTP] | Public | -- |
| `POST` | `/api/v1/auth/user/send-phone-verification` | [Send or resend phone verification OTP] | Public | -- |
| `POST` | `/api/v1/auth/user/request-password-reset` | [Request password reset via email OTP] | Public | -- |
| `POST` | `/api/v1/auth/user/reset-password` | [Reset password using OTP code] | Public | -- |
| `POST` | `/api/v1/auth/user/refresh` | [Rotate refresh token and issue new JWT] | Public | -- |
| `POST` | `/api/v1/auth/user/logout` | [Revoke current refresh token and log out] | JWT | -- |

## تقييد معدل الطلبات (Rate Limiting)

محمية بسياسات متعددة لتقييد المعدل لمنع الهجمات العنيفة (Brute-force) وسوء الاستخدام.

| Policy Name | Window Type | Limit Threshold | Scope / Partition Key |
| --- | --- | --- | --- |
| Global | Fixed Window | 1000 requests per minute | Server-wide global DDoS ceiling |
| PerIp | Fixed Window | 200 requests per minute | Client IP Address |
| Login | Fixed Window | 10 requests per 5 minutes | Brute-force protection: login:{IP} |
| read-api | Sliding Window | 200 requests per minute | Infinite loop/scraping protection: read:{UserId/IP} |
| mutation-api | Sliding Window | 30 requests per minute | Automated modification abuse: mutation:{UserId/IP} |
| per-user | Sliding Window | 100 requests per minute | User-session activity ceiling: user:{UserId/IP} |
| export-heavy | Fixed Window | 5 requests per minute | High CPU reports/exports: export:{UserId/IP} |
| webhook | Sliding Window | 500 requests per minute | Webhook delivery burster: webhook:{IP} |
| signup | Fixed Window | 3 requests per hour | Registration/Tenant creation spam: signup:{IP} |
| phone-otp-send | Fixed Window | 3 requests per 15 minutes | SMS billing bombing prevention: phone-otp:{IP} |
| passkey-auth | Fixed Window | 5 requests per 15 minutes | WebAuthn brute-force protection: passkey:{IP} |
| qr-poll | Sliding Window | 60 requests per minute | Session polling limits: qr-poll:{IP} |
| password-reset | Fixed Window | 5 requests per 15 minutes | Recovery enumeration protection: password-reset:{IP} |
| token-refresh | Sliding Window | 20 requests per minute | Refresh farming prevention: token-refresh:{IP} |

## سياسات القفل وحدود المحاولات العنيفة

تحدد الحماية من المحاولات العنيفة حد `MaxFailedAttempts = 5` ومدة قفل `LockoutMinutes = 15`. أثناء القفل، يتم تخطي التحقق من كلمة المرور بالكامل لتجنب هجمات التوقيت واستنفاد المعالج، مع إرجاع خطأ فوري بقفل الحساب.

> [!WARNING]
> بعد 5 محاولات تسجيل دخول فاشلة، يتم قفل الحساب لمدة 15 دقيقة.

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)
- [نظام التدقيق (Audit System)](../../technical-docs/03-features)
- [التعمق في المصادقة](../../technical-docs/04-security)

