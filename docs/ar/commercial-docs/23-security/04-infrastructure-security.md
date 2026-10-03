# أمان المحيط والبنية التحتية

نظرة متعمقة على المحيط الدفاعي الخارجي: تحديد المعدل (Rate limiting)، CORS، التحقق من صحة المدخلات، وتقوية البنية التحتية المادية.

لا يمكن أن يكون الأمان فكرة لاحقة تُربط بطبقة التطبيق (Application layer). تقوم SCRIPE بتقوية المحيط عند مستوى البنية التحتية، وإنشاء درع هائل ضد هجمات DDoS الحجمية، والبرمجة عبر المواقع (XSS)، وعبور الشبكة (Network traversal) غير المصرح به.

## سياسات صارمة للمصادر المشتركة (CORS)

إيقاف نزيف استدعاءات المصادر المختلفة (Cross-origin) تماماً. يتم إقفال سياسات CORS الافتراضية في SCRIPE بنموذج قائمة بيضاء (Whitelist) صارم، مما يرفض فوراً أي طلبات ما قبل التحليق (Pre-flight) غير المصرح بها للمتصفح من النطاقات (Domains) الاحتيالية.

| Setting | Configuration |
| --- | --- |
| Allowed Origins | Configurable per environment (no wildcards in production) |
| Allowed Methods | GET, POST, PUT, DELETE, PATCH (configurable) |
| Allowed Headers | Authorization, Content-Type, X-CSRF-Token, X-Request-Id |
| Credentials | Enabled (for cookie-based authentication) |
| Max Age | 86400 seconds (24 hours preflight cache) |

## الخنق (Throttling) الموزع

تحمل الارتفاعات المفاجئة في حركة المرور وعمليات المسح العنيف (Brute-force). تتضمن SCRIPE نظام تحديد معدل موزع مدعوم بـ Redis يقوم ديناميكياً بخنق (Throttling) عناوين IP المسيئة أو رموز JWT المحددة قبل أن تتمكن من استنفاد تجمعات اتصالات قاعدة البيانات (Connection pools).

| Endpoint Category | Limit | Window | Strategy |
| --- | --- | --- | --- |
| Authentication | 5 requests | Per minute | Sliding window per IP |
| Password Reset | 3 requests | Per hour | Sliding window per email |
| General API | 100 requests | Per minute | Sliding window per user |
| File Upload | 10 requests | Per minute | Fixed window per user |
| Export/Download | 5 requests | Per minute | Token bucket per user |
| Webhook outbound | 50 requests | Per minute | Per destination URL |

## ترويسات CSP لا يمكن اختراقها

تزيل ترويسات سياسة أمان المحتوى (CSP) المُكوَّنة مسبقاً لدينا فئات ضخمة من ثغرات XSS برمجياً عن طريق إملاء النصوص البرمجية الخارجية والخطوط وأنماط التنسيق التي يُسمح للمتصفح قانونياً بتنفيذها.

| Header | Value | Purpose |
| --- | --- | --- |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Prevent XSS and code injection |
| X-Content-Type-Options | nosniff | Prevent MIME type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Enforce HTTPS |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer information |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Restrict browser features |

## التدريع الطبولوجي

### shield فرض بروتوكول TLS 1.3

فرض أطقم التشفير (Cipher suites) التشفيرية الأعلى مع الرفض القاطع للبروتوكولات المهملة وغير الآمنة مثل TLS 1.1 أو SSLv3.

### server التحقق من ترويسة الوكيل (Proxy Header Validation)

حل عناوين IP الأصلية للعميل بشكل آمن خلف موازنات الحمل (Load balancers) باستخدام ترويسات (X-Forwarded-For) التي تم التحقق من صحتها بصرامة، مما يمنع انتحال IP.

### zap تصفية عناوين IP في الطبقة 4

تقييد نقاط النهاية الإدارية شديدة الحساسية لحركة المرور التي تنشأ حصرياً من شبكة VPN الخاصة بالشركة أو الشبكات الفرعية للمكتب الفعلي.

### building التقسيم الدقيق (Micro-Segmentation)

عزل قواعد البيانات وعمال الخلفية (Background workers) في شبكات فرعية خاصة غير قابلة للتوجيه ومنفصلة تماماً عن الإنترنت العام.

## إدارة أسرار بمنهجية (Zero-Trust)

كلمات المرور المشفرة (Hardcoded) في الكود هي نقطة ضعف كارثية. يعترض مسار تكوين SCRIPE السلاسل الآمنة ويحقنها ديناميكياً في وقت التمهيد مباشرة من مديري أسرار المؤسسة (Secret managers).

- Azure Key Vault integration for production secrets
- Environment variable injection via Docker/Kubernetes
- User Secrets for local development (dotnet user-secrets)
- Automatic secret rotation with zero-downtime key rollover
- No secrets in source code — all externalized configuration

> [!WARNING]
> تحذير: إن تعطيل هذه الآليات الدفاعية الافتراضية دون استشارة مدير أمن المعلومات (CISO) يزيد بشكل كبير من سطح الهجوم التنظيمي الخاص بك.

---

## See Also

- [حماية البيانات والخصوصية](../../commercial-docs/23-security)
- [جاهزية الامتثال](../../commercial-docs/23-security)

