# بنية تسجيل الدخول الموحد (SSO) (اتحاد وبديل Keycloak)

خادم مصادقة على مستوى المؤسسات قادر على استبدال Keycloak و Okta و Auth0. موفرو هوية OIDC مدمجون، تسجيل تطبيقات OAuth، فرض PKCE، وعزل اتحادات المستأجرين.

تم بناء NEXORA كخادم إدارة هوية ووصول (IAM) كامل يعتمد على OpenIddict. يتعامل مع كلا جانبي معادلة SSO: الأول كموفر هوية متحد (عميل) يتصل بـ Google/Azure AD، والثاني كخادم تفويض OAuth2/OIDC يحل محل Keycloak.

## قدرات IAM هائلة

### Fingerprint موفرو الهوية الخارجيون العالميون والمخصصون للمستأجر

اتحد فوراً مع موفري OIDC/OAuth2 الخارجيين (Google، Azure AD، Okta، AWS Cognito). يمكن للمسؤولين المتميزين تكوين موفرين عالميين لجميع المستخدمين، بينما يمكن لمسؤولي المستأجرين ربط Azure AD أو مساحة العمل الخاصة بشركتهم المعزولة مباشرة من لوحة الإدارة، مما يتيح إعدادات SSO B2B بدون كود.

### KeyRound NEXORA كخادم هوية

استبدل Keycloak بالكامل. سجل أنظمة أعمال الطرف الثالث وتطبيقات الهاتف المحمول واللوحات الخارجية مباشرة في NEXORA عبر لوحة الإدارة. أصدر معرفات العملاء والأسرار، وتحكم في النطاقات، وقم بإنشاء رموز JWT على مستوى المؤسسة مدعومة بمخزن هويات NEXORA.

### Shield فرض PKCE الصارم وإعداد بدون كود

تم القضاء على التدفق الضمني (Implicit Flow) القديم. يتم فرض جميع عمليات المصادقة بدقة عبر مفتاح إثبات تبادل التعليمات البرمجية (PKCE). قم بتبديل التكاملات بسهولة، وحدد قواعد تعيين المطالبات، وقم بإدارة الأسرار دون لمس سطر واحد من التعليمات البرمجية الخلفية.

### Building2 عزل مناطق المستأجرين المتعددين

كل مستأجر هو منطقة IAM معزولة. إذا اتصل المستأجر A بـ Corporate Azure AD الخاص به، فلن يكون لدى المستأجر B أي رؤية مطلقًا. يصدر المستأجر A بيانات اعتماد لتطبيقات OAuth الخاصة به دون تلويث البنية التحتية الجذرية العالمية.

## دليل إعداد IAM (لوحة الإدارة)

تكوين NEXORA كبوابة المصادقة الأساسية الخاصة بك عبر واجهة الإدارة:

### Step 1: 1. ربط موفر هوية خارجي (وضع العميل)

انتقل إلى `/settings/identity-providers`. أدخل عنوان URL للاكتشاف/المرجع ومعرف العميل والسر من Azure AD أو Google. يمكنك وضع علامة على هذا الموفر كـ 'عالمي' (لجميع المستأجرين) أو ربطه بمستأجر معين.

### Step 2: 2. التعيين التلقائي للمطالبات

قم بتهيئة النطاقات المطلوبة (openid، profile، email). تقوم NEXORA تلقائيًا بتعيين مطالبات JWT الخارجية (مثل `preferred_username`, `picture`, `given_name`) لملفات تعريف المسؤولين/المستخدمين الداخلية، مما يتيح توفير الوصول في الوقت المناسب (JIT) على الفور.

### Step 3: 3. فرض سياسات IAM

حدد ما إذا كان الموفر مخصصًا للمسؤولين (المكتب الخلفي) أو المستخدمين (المكتب الأمامي). روابط الهوية مكتوبة بصرامة - مما يمنع المستخدم الخارجي من التصعيد إلى جلسة مسؤول.

### Step 4: 4. تسجيل تطبيقات الطرف الثالث (وضع الخادم)

انتقل إلى `/settings/oauth-apps` لجعل NEXORA مزود SSO للبرامج الخارجية (مثل تطبيق الهاتف المحمول المخصص الخاص بك). حدد ملفات التعريف العامة (SPA) أو السرية (الخلفية) بالكامل عبر واجهة المستخدم.

### Step 5: 5. Jwks Uri والاكتشاف

تشير التطبيقات الخارجية ببساطة بسلطتها إلى `https://your-nexora-instance.com`. تقدم NEXORA تلقائيًا نقاط النهاية لتكوين `/.well-known/openid-configuration` والاكتشاف `/.well-known/jwks`.

## إعدادات مركز تحكم IAM

توفر لوحة الإدارة مركزي تحكم مخصصين لـ IAM: موفرو الهوية (للاتحاد الوارد) وتطبيقات OAuth (لقدرات خادم التفويض الصادر).

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via NEXORA as OIDC server |

## بنية OIDC المنفصلة

تفصل NEXORA بوضوح بروتوكول المصافحة عن نموذج واجهة مستخدم تسجيل الدخول. عند العمل كطرف يعتمد على Azure AD، تعيد NEXORA توجيه المستخدم، وتقبل إعادة الاتصال، وتتحقق من صحة JWT الخارجي، ثم تصدر JWT داخليًا خاصًا بها، مما يفصل بشكل كامل التفويض الداخلي عن الموفر الخارجي.

1. User navigates to /login — the login page automatically fetches available SSO providers
2. If providers exist, branded SSO buttons appear below the sign-in form with an 'or continue with' divider
3. User clicks a provider button → frontend calls POST /auth/oidc/challenge → gets authorization URL with PKCE parameters
4. PKCE state (code_verifier, state, providerId) is stored in sessionStorage — frontend redirects to the IdP
5. User authenticates at the external IdP (Azure AD, Google, etc.) and grants consent
6. IdP redirects back to /sso/callback?code=...&state=...
7. Callback page retrieves PKCE state from sessionStorage, validates state matches (CSRF protection)
8. Frontend calls POST /auth/oidc/callback with code + codeVerifier → backend exchanges code for user info
9. Backend finds the linked ExternalLogin record → returns the admin/user identity
10. Frontend completes login: stores auth tokens, loads navigation, redirects to dashboard

## تقسيم المنطقة (المستأجر)

يطابق NEXORA مفهوم Keycloak Realm بشكل مثالي من خلال أقسام المستأجرين. يرتبط موفرو الهوية وتطبيقات OAuth بشكل صارم بـ TenantId الخاص بهم. يدير SuperAdmins جميع المناطق عبر إمكانية 'دخول عالم المستأجرين'.

> [!TIP]
> قدرة B2B فائقة لـ SaaS: يمكن لعملائك إحضار موفر الهوية الخاص بهم. يمكن لمسؤول المستأجر تسجيل الدخول إلى لوحة إدارة NEXORA، وتكوين Azure AD للشركات الخاصة بهم، ويمكن لموظفيهم على الفور تسجيل الدخول إلى مستأجرهم باستخدام SSO. صفر كود مطلوب.

---

## See Also

- [تسجيل الدخول الموحد (SSO)](../../technical-docs/04-security)
- [المصادقة (Authentication)](../../technical-docs/03-features)

