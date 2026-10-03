# نظرة عامة على الأمان

استراتيجية دفاعية من 5 طبقات، ميزات الأمان، إعدادات CORS، وتقييد معدل الطلبات.

تنفذ SCRIPE استراتيجية دفاعية عميقة بخمس طبقات: حماية الشبكة، المصادقة، التفويض، عزل البيانات، وسجلات التدقيق.

## طبقات الدفاع الأمني

**Security Defense Layers**

```mermaid
graph TD
    l1["Layer 1: Network (CORS + HSTS + Rate Limiting)"]
    l2{{"Layer 2: Authentication (JWT + 2FA + Lockout)"}}
    l3(["Layer 3: Authorization (RBAC + Permissions)"])
    l4(["Layer 4: Data (Tenant Isolation + Encryption)"])
    l5(["Layer 5: Audit (Full Event Logging + Real-time)"])
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
```

## ميزات الأمان

### lock مصادقة JWT

رموز وصول قصيرة العمر مع تحديث تلقائي وتوقيع HMAC-SHA256.

### shield المصادقة الثنائية (2FA)

مصادقة باستخدام تطبيق مصادق TOTP. اختيارية للمستخدم أو إلزامية.

### key صلاحيات RBAC

محرك لتنفيذ قواعد الوصول يعتمد على الأدوار والمجموعات والخصائص.

### clock تقييد معدل الطلبات

4 مستويات: حماية DDoS العالمية، لكل IP، لكل نقطة نهاية، والمصادقة المحددة.

### eye سجلات التدقيق

يسجل كل إجراء (من، ماذا، متى، أين) مع البث اللحظي عبر SignalR.

### globe تكوين CORS

سياسة CORS صارمة ومقيدة للإنتاج ومفتوحة للتطوير المحلي.

## تكوين CORS

تختلف السياسات بناءً على البيئة.

#### Development

```csharp
// Development: Open CORS for local testing
policy.WithOrigins("http://localhost:3000", "https://localhost:3000")
      .AllowAnyMethod()
      .AllowAnyHeader()
      .AllowCredentials();
```

#### Production

```csharp
// Production: Strict CORS with specific origins
var allowedOrigins = configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>();

policy.WithOrigins(allowedOrigins)
      .WithMethods("GET", "POST", "PUT", "DELETE")
      .WithHeaders("Content-Type", "Authorization")
      .AllowCredentials();
```

## سياسات تقييد معدل الطلبات

| Policy | Limit | Window | Response | Applied To |
| --- | --- | --- | --- | --- |
| DDoS Protection | 1000 req/min | 1 minute | 429 Too Many | Global |
| Per-IP Throttle | 100 req/min | 1 minute | 429 Too Many | Per client IP |
| Login Brute Force | 5 attempts | 15 minutes | 429 + Lockout | /auth/login |
| Password Reset | 3 requests | 1 hour | 429 Too Many | /auth/forgot-password |
| API Write Operations | 30 req/min | 1 minute | 429 Too Many | POST/PUT/DELETE |

## سياسات كلمات المرور

| Requirement | Minimum | Details |
| --- | --- | --- |
| Length | 8 characters | Configurable via settings |
| Uppercase | 1 character | A-Z required |
| Lowercase | 1 character | a-z required |
| Digit | 1 digit | 0-9 required |
| Special Character | 1 character | !@#$%^&* required |
| Hashing | BCrypt | Cost factor 12 (default) |

> [!WARNING]
> راجع دائماً الإعدادات الأمنية قبل النشر للإنتاج.

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-module-identity)
- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-module-identity)

