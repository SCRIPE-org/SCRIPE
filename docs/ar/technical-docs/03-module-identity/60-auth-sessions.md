# جلسات المصادقة وإدارة الرموز

تعمق في كيانات الجلسة والمصادقة الستة: RefreshToken وOtpCode وQrLoginSession وWebAuthnChallenge وAdminPasskey وExternalLogin — بما في ذلك جميع الحقول والدلالات الأمنية وتدفق تسجيل الدخول عبر QR.

يدعم SCRIPE آليات مصادقة متزامنة متعددة. لكل آلية كيان مخصص في وحدة Identity. يدير RefreshToken نوافذ الجلسة المتجددة. يتعامل OtpCode مع الرموز ذات الاستخدام الواحد محدودة الوقت. يتيح QrLoginSession تسجيل الدخول عبر الأجهزة بمسح QR. يشغّل WebAuthnChallenge مراسم passkey بـ FIDO2. يخزن AdminPasskey بيانات اعتماد FIDO2 المسجلة. يربط ExternalLogin مزودي الهوية الخارجيين بحسابات Admin والمستخدم.

## كيان RefreshToken

يخزن RefreshToken رمزًا مبهمًا طويل الأمد صادرًا مع رمز JWT. تُدار الرموز بالتناوب عند كل استخدام — يُلغى الرمز القديم مع مؤشر ReplacedByToken ويُصدر رمز جديد. تُتتبع جلسات الانتحال عبر ImpersonatorAdminId لتمكين تدفق StopImpersonation لاستعادة جلسة المسؤول الأصلية.

| Field | Type | Notes |
| --- | --- | --- |
| UserId | Guid? | FK → User. Mutually exclusive with AdminId |
| AdminId | Guid? | FK → Admin. Mutually exclusive with UserId |
| ImpersonatorAdminId | Guid? | Set when this token represents an impersonation session; points to the admin who initiated it |
| Token | string (max 500) | Opaque refresh token value — cryptographically random |
| ExpiresAt | DateTime | Hard expiry timestamp |
| RevokedAt | DateTime? | Set when the token is explicitly revoked |
| ReplacedByToken | string? (max 500) | New token value that replaced this one on rotation |
| RevokedReason | string? (max 200) | Human-readable reason for revocation |
| DeviceInfo | string? (max 500) | User-agent / device string for the session |
| IpAddress | string? (max 50) | IP address at token issuance |
| StaySignedIn | bool | Whether the user opted into extended session duration |
| IsActive | bool (computed) | true when RevokedAt == null && ExpiresAt > UtcNow |

<!-- Identity.Domain/Entities/RefreshToken.cs -->
```csharp
public class RefreshToken : AuditableEntity<Guid>
{
    public Guid? UserId { get; set; }
    public Guid? AdminId { get; set; }

    /// If set, this token represents an impersonation session.
    /// Points to the admin who initiated the impersonation.
    public Guid? ImpersonatorAdminId { get; set; }

    [MaxLength(500)]
    public string Token { get; set; } = null!;

    public DateTime ExpiresAt { get; set; }
    public DateTime? RevokedAt { get; set; }

    [MaxLength(500)]
    public string? ReplacedByToken { get; set; }

    [MaxLength(200)]
    public string? RevokedReason { get; set; }

    public bool StaySignedIn { get; set; }

    public new bool IsActive => RevokedAt == null && ExpiresAt > DateTime.UtcNow;

    public void Revoke(string reason, string? ipAddress = null, string? replacedByToken = null)
    {
        RevokedAt = DateTime.UtcNow;
        RevokedReason = reason;
        IpAddress = ipAddress;
        ReplacedByToken = replacedByToken;
    }
}
```

## كيان OtpCode

OtpCode هو رمز ذو استخدام واحد متعدد الأشكال يخدم المستخدمين والمسؤولين معًا. تعيين Purpose يشير إلى enum (التحقق من البريد الإلكتروني، إعادة تعيين كلمة المرور، 2FA، إلخ). تُلغى الرموز عبر Invalidate() بعد الاستخدام الناجح. يُنفذ الزوج Attempts/MaxAttempts الحماية من القوة الغاشمة.

| Field | Type | Notes |
| --- | --- | --- |
| UserId | Guid? | FK → User. Set for user-facing OTP flows |
| AdminId | Guid? | FK → Admin. Set for admin-facing OTP flows |
| Code | string (max 10) | The numeric OTP value (e.g., '483921') |
| Purpose | int | Enum integer: identifies the OTP purpose (email verify, password reset, etc.) |
| ExpiresAt | DateTime | OTP validity window end |
| Attempts | int | Number of failed validation attempts so far |
| MaxAttempts | int (default 5) | Maximum allowed failed attempts before lock-out |
| IsUsed | bool | Set to true by Invalidate() after successful use |
| Email | string (max 200) | Email address the OTP was sent to |

> [!NOTE]
> يُخزَّن OtpCode.Purpose كعدد صحيح لكفاءة قاعدة البيانات. الـ enum على مستوى التطبيق معرَّف في Identity.Application. تحقق دائمًا من IsUsed وExpiresAt قبل الوثوق برمز — لا تعتمد فقط على قيمة الرمز.

## كيان QrLoginSession

ينسق QrLoginSession تسجيل الدخول عبر الأجهزة: ينشئ متصفح سطح المكتب جلسة (الحالة = Pending) ويعرض رمز QR يحتوي على SessionToken. يمسح جهاز محمول مُصادق QR (Scanned)، يوافق المستخدم (Approved)، تُنشئ الخلفية الرموز، ويستلمها متصفح سطح المكتب الذي يستطلع (Consumed). تُنظف الجلسات بواسطة QrSessionCleanupJob بعد مهلة 5 دقائق.

| Field | Type | Notes |
| --- | --- | --- |
| SessionToken | string (max 200) | 64-byte cryptographically random token embedded in the QR code (base64url) |
| Status | QrSessionStatus | Pending → Scanned → Approved → Consumed (or Rejected / Expired) |
| InitiatorIp | string? (max 50) | IP address of the desktop browser that generated the QR |
| InitiatorUserAgent | string? (max 500) | User-Agent of the initiating browser (shown to approver for verification) |
| ApprovedByAdminId | Guid? | Admin who approved the session from their authenticated mobile device |
| ApprovedAt | DateTime? | Timestamp of mobile approval |
| AccessToken | string? (max 2000) | JWT access token generated for the desktop after approval; consumed once |
| RefreshTokenValue | string? (max 500) | Refresh token value issued for the new desktop session |
| TokenExpiresAt | DateTime? | Expiry of the issued JWT access token |
| ExpiresAt | DateTime | Session TTL — 5 minutes from creation |
| TenantId | Guid? | Optional tenant scope for the login session |
| CreatedAt | DateTime | Session creation timestamp (UTC) |

```mermaid
graph LR
    A(["Desktop: create session
(Pending)"])
    B["Display QR code"]
    C["Mobile: scan QR
(Scanned)"]
    D(["Mobile: user approves
(Approved)"])
    E(["Desktop: poll & receive tokens
(Consumed)"])
    F["Rejected / Expired"]
    A --> B
    B --> C
    C --> D
    C -->|"deny / timeout"| F
    D --> E
```

> [!WARNING]
> رموز جلسة QR ذات استخدام واحد. بمجرد Consumed أو Rejected، لا يمكن إعادة استخدام الجلسة. يجب على متصفح سطح المكتب إنشاء جلسة جديدة. لا تخزن مؤقتًا أو تُعيد عرض رمز QR بعد أن تجاوزت جلسته Pending — لا تقدم أي قيمة أمنية وقد تُشوش المستخدمين.

## كيان WebAuthnChallenge

WebAuthnChallenge هو nonce قصير العمر (5 دقائق) يُنشأ من طرف الخادم في بداية كل مراسم WebAuthn (تسجيل أو مصادقة). يُرسل التحدي إلى المتصفح، يوقعه المُصادق ويُتحقق منه عند العودة. IsUsed = true يمنع هجمات الإعادة. ربط Origin يمنع اختطاف المراسم عبر الأصول.

| Field | Type | Notes |
| --- | --- | --- |
| Challenge | string (max 200) | Cryptographically random bytes (base64url) sent to the authenticator |
| AdminId | Guid? | Admin performing the ceremony. Null during discoverable (usernameless) authentication |
| CeremonyType | string (max 20) | "registration" or "authentication" — used to match the challenge at verification |
| ExpiresAt | DateTime | 5-minute TTL from creation |
| IsUsed | bool | Marked true after ceremony completion to prevent replay |
| Origin | string? (max 200) | Origin (scheme + host) that initiated the ceremony; verified to prevent cross-origin attacks |

## كيان AdminPasskey

يخزن AdminPasskey بيانات اعتماد FIDO2/WebAuthn مسجلة للمسؤول. يمكن لكل مسؤول امتلاك passkeys متعددة (Touch ID، YubiKey، Windows Hello، إلخ). تزداد SignatureCounter بالمُصادق عند كل استخدام — العداد المتراجع يشير إلى بيانات اعتماد مستنسخة. IsDiscoverable = true يتيح تسجيل الدخول بلا كلمة مرور حقيقية (لا حاجة لإدخال اسم المستخدم).

| Field | Type | Notes |
| --- | --- | --- |
| AdminId | Guid | FK → Admin who owns this passkey |
| CredentialId | string (max 1024) | Unique credential ID from the authenticator (base64url). Used to look up the credential during authentication |
| PublicKey | string (max 2048) | COSE public key (base64url). Used to verify assertion signatures |
| SignatureCounter | uint | Incremented by the authenticator on each use. Backwards counter = cloned credential |
| Aaguid | string? (max 36) | Authenticator model identifier (e.g., YubiKey 5, iCloud Keychain). All-zeros for privacy-preserving devices |
| DeviceName | string (max 100) | User-assigned friendly name (e.g., 'MacBook Touch ID', 'YubiKey 5C NFC') |
| AttestationType | string (max 20) | Attestation type used at registration: none / indirect / direct / enterprise |
| Transports | string? (max 100) | Comma-separated transport hints: usb, nfc, ble, internal |
| LastUsedAt | DateTime? | When this passkey was last successfully used |
| IsDiscoverable | bool | true = resident credential enabling passwordless login without a username |

> [!NOTE]
> يخزن حقل PublicKey المفتاح العام بترميز COSE (وليس شهادة PEM). لا تخلط بينه وبين شهادة TLS. المُصادقون ذوو Aaguid كلها أصفار يحافظون على الخصوصية — نموذج المُصادق لا يُكشف عمدًا.

## كيان ExternalLogin

ينشئ ExternalLogin رابطًا متعدد الأشكال بين هوية خارجية (أي مزود OAuth/OIDC/SAML) وAdmin أو User. AdminId وUserId حصريان متبادلان — تسجيل الدخول الخارجي المرتبط بـ Admin لا يمكنه مصادقة User. IdentityProviderId فارغ لمزودي الشبكات الاجتماعية المدمجين ومُعيَّن لمزودي OIDC/SAML المخصصين لكل مستأجر.

| Field | Type | Notes |
| --- | --- | --- |
| AdminId | Guid? | FK → Admin. Mutually exclusive with UserId |
| UserId | Guid? | FK → User. Mutually exclusive with AdminId |
| ProviderName | string (max 50) | Provider identifier: 'google', 'facebook', 'apple', 'microsoft', 'azure-ad', or an IdentityProvider.Slug for custom OIDC |
| ProviderKey | string (max 500) | The user's unique ID in the external system (the 'sub' claim in OIDC) |
| Email | string? (max 200) | Email from the external provider — used for initial account matching |
| DisplayName | string? (max 200) | Display name from the provider (for UI purposes) |
| IdentityProviderId | Guid? | FK → IdentityProvider config. Null for built-in social providers (Google, Facebook, Apple, Microsoft) |
| LinkedAt | DateTime | When this external identity was linked to the Admin/User |
| LastUsedAt | DateTime? | When this external identity was last used to authenticate |

> [!NOTE]
> يُشكّل ProviderKey (المطالبة 'sub' في OIDC) مع ProviderName هوية خارجية فريدة عالميًا. لا تعتمد على حقل Email وحده للمطابقة — يمكن أن تتغير رسائل البريد الإلكتروني لدى المزودين الخارجيين. استخدم دائمًا ProviderName + ProviderKey كهوية مستقرة.

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-module-identity)
- [بنية تسجيل الدخول الموحد (SSO) (اتحاد وبديل Keycloak)](../../technical-docs/03-module-identity)
- [التعمق في المصادقة](../../technical-docs/03-module-identity)

