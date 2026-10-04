# المصادقة والأمان

مصادقة متقدمة باستخدام JWT، حماية من هجمات القوة الغاشمة (Brute-force)، أمان متعدد العوامل، وسياسات كلمات مرور صارمة.

الأمان متأصل في حمض SCRIPE النووي. تستفيد بنية الهوية المبنية على مبدأ "انعدام الثقة" (Zero-Trust) من تشفير رائد في الصناعة، وسياسات كلمات مرور قابلة للتخصيص بشكل كبير، والتحقق الصارم من JWT لحماية تطبيقك من التهديدات الحديثة.

## بروتوكول JWT غير المتماثل

نستخدم رموز JSON Web Tokens (JWT) السريعة وعديمة الحالة والموقعة باستخدام مفاتيح RSA غير متماثلة. تمتلك رموز الوصول فترات صلاحية قصيرة، بينما تضمن رموز التحديث الآمنة والمقصورة على HTTP تجربة مستخدم سلسة دون المساس بالأمان.

| Feature | Implementation |
| --- | --- |
| Token Algorithm | RS256 (asymmetric) for production, HS256 for development |
| Access Token Lifetime | Configurable (default: 30 minutes) |
| Refresh Token Lifetime | Configurable (default: 7 days) |
| Token Storage | HTTP-only secure cookies + session storage |
| Claims | UserId, TenantId, Roles, Permissions (fine-grained) |
| Key Rotation | Automatic key rotation on schedule |

## المصادقة متعددة العوامل (MFA)

كلمات المرور وحدها غير كافية. تتطلب SCRIPE أصلياً حواجز تحقق ثانوية ديناميكية، مما يحمي المستخدمين حتى في حالة حشو بيانات الاعتماد أو التصيد الاحتيالي.

### Step 1: كلمة مرور لمرة واحدة مستندة إلى الوقت (TOTP)

دمج سلس لتطبيقات TOTP القياسية مثل Google Authenticator أو Authy باستخدام مسح رموز الاستجابة السريعة (QR) القياسية.

### Step 2: التحقق عبر الرسائل القصيرة (SMS)

اللجوء إلى التحقق الآمن عبر الرسائل القصيرة (SMS) الذي يتم التعامل معه من خلال مكاملين موثوقين من جهات خارجية (مثل Twilio و Nexmo).

### Step 3: كلمة مرور لمرة واحدة عبر البريد الإلكتروني

إرسال رموز التحدي لمرة واحدة عبر حلول البريد الإلكتروني (SMTP) المدمجة مع قوالب Scriban القابلة للتخصيص.

### Step 4: رموز الاسترداد الآمنة

توفير رموز استرداد قابلة للطباعة ومشفرة بشكل آمن لسيناريوهات التعافي من الكوارث.

## التحكم في الجلسات المتزامنة

| Feature | Description |
| --- | --- |
| Device tracking | Each login session identified by device fingerprint |
| Active sessions list | Users can view all active login sessions |
| Force logout | Admins can terminate any session remotely |
| Concurrent session limit | Configurable max sessions per user |
| Session expiry | Automatic cleanup of expired sessions |
| Geo-location tracking | IP-based location tracking for sessions |

## سياسات كلمات المرور التكيفية

فرض تعقيد كلمات المرور المتوافقة مع معايير NIST. إملاء الأطوال المطلوبة، وتركيبات الأحرف الخاصة، ومنع إعادة استخدام كلمات المرور السابقة خلال أطر زمنية قابلة للتكوين.

- Minimum length and complexity requirements (configurable)
- Password history prevention (last N passwords blocked)
- Account lockout after N failed attempts
- Automatic unlock after configurable timeout
- Password expiration policies (optional)
- Bcrypt hashing with configurable work factor

## إدارة مفاتيح واجهة برمجة التطبيقات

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

- [وضع أمان بانعدام الثقة (Zero-Trust Posture)](../../commercial-docs/23-security)
- [حماية البيانات والخصوصية](../../commercial-docs/23-security)

