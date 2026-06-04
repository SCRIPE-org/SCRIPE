# تدفق البيانات

مخططات تدفق البيانات من البداية للنهاية: الاستعلام، التعديل (Mutation)، مسار الواجهة الخلفية، معالجة الأخطاء، واستراتيجية التخزين المؤقت.

فهم كيفية تدفق البيانات عبر SCRIPE ضروري لتصحيح الأخطاء وتوسيع النظام. تتتبع هذه الصفحة البيانات من نقرة زر في واجهة المستخدم وصولاً إلى قاعدة البيانات والعودة.

## تدفق الاستعلام (القراءة)

عندما يعرض المستخدم البيانات، يبدأ التدفق عند المشهد (View)، يمر عبر ViewModel، TanStack Query، المستودع، خدمة API، وأخيراً API الواجهة الخلفية.

**Full Query Flow — Frontend to Database**

```mermaid
graph LR
    view(["View (UI)"])
    vm(["ViewModel"])
    tq(["TanStack Query"])
    repo{{"Repository"}}
    api["API Service"]
    backend["Backend API"]
    view -->|"uses hook"| vm
    vm -->|"useQuery"| tq
    tq -->|"queryFn"| repo
    repo -->|"GET"| api
    api -->|"HTTP"| backend
```

## تدفق التعديل (الكتابة)

**Full Mutation Flow — User Action to Cache Invalidation**

```mermaid
graph LR
    action["User Action"]
    vm2(["ViewModel"])
    mutation(["useMutation"])
    repo2{{"Repository"}}
    api2["POST/PUT/DELETE"]
    invalidate(["Invalidate Queries"])
    action -->|"onClick"| vm2
    vm2 -->|"mutate()"| mutation
    mutation -->|"mutationFn"| repo2
    repo2 -->|"HTTP"| api2
    api2 -->|"onSuccess"| invalidate
```

## مسار طلبات الواجهة الخلفية

يمر كل طلب واجهة خلفية عبر المكونات الوسيطة ثم سلوكيات وسيط SCRIPE قبل الوصول إلى المعالج. يضمن هذا التسجيل الموحد والمصادقة والتفويض والتحقق وبوابة الميزات وإرسال Webhook بعد النجاح.

**Backend Request Lifecycle**

```mermaid
graph TD
    http["HTTP Request"]
    cors2(["CORS Middleware"])
    rate{{"Rate Limiter"}}
    auth2(["JWT Authentication"])
    authz2(["Authorization"])
    reqlog(["Request Logger"])
    ctrl(["Controller → AstraFlow mediator.Send()"])
    val{{"ValidationBehavior"}}
    featcheck["FeatureCheckBehavior"]
    cache(["CachingBehavior"])
    handler2(["Handler → Repository → DbContext"])
    resp(["Result<T> → JSON Response"])
    http --> cors2
    cors2 --> rate
    rate --> auth2
    auth2 --> authz2
    authz2 --> reqlog
    reqlog --> ctrl
    ctrl --> val
    val --> featcheck
    featcheck --> cache
    cache --> handler2
    handler2 --> resp
```

## معالجة الأخطاء

يتم التعامل مع الأخطاء على عدة مستويات. لكل مصدر خطأ معالج محدد، ورمز استجابة، واستراتيجية معالجة في الواجهة الأمامية.

| Error Source | Handler | Response Code | Frontend Handling |
| --- | --- | --- | --- |
| Validation failure | ValidationBehavior throws ValidationException | 400 Bad Request | Form field errors via Result.errors[] |
| Auth failure (no token) | JWT Middleware rejects | 401 Unauthorized | Redirect to /login |
| Auth failure (forbidden) | Authorization policy rejects | 403 Forbidden | Show permission error |
| Entity not found | Handler returns Result.Failure() | 404 Not Found | Show 404 page |
| Rate limit exceeded | Rate Limiter middleware | 429 Too Many Requests | Show retry message |
| Unhandled exception | Global exception handler | 500 Internal Server Error | Show generic error |
| Concurrency conflict | EF Core throws DbUpdateConcurrencyException | 409 Conflict | Retry with refresh |

## استراتيجية التخزين المؤقت (Caching)

تستخدم الواجهة الخلفية استراتيجية تخزين مؤقت بمستويين: L1 (داخل الذاكرة) و L2 (Redis موزع). تستخدم الواجهة الأمامية ذاكرة التخزين المؤقت المدمجة في TanStack Query.

**Two-Level Caching Strategy**

```mermaid
graph TD
    req2["Query Request"]
    l1(["L1: IMemoryCache (in-process)"])
    l2(["L2: Redis (distributed)"])
    db["Database Query"]
    store(["Store in L1 + L2"])
    req2 -->|"Check L1"| l1
    l1 -->|"Miss → Check L2"| l2
    l2 -->|"Miss → Query DB"| db
    db -->|"Cache result"| store
```

> [!TIP]
> قم بتعيين staleTime إلى 5 دقائق للبيانات التي تتغير بشكل غير متكرر. استخدم 0 للبيانات التي تتغير غالباً. قم دائماً بإبطال الاستعلامات ذات الصلة بعد التعديلات الناجحة.

---

## See Also

- [نمط CQRS](../../technical-docs/02-architecture)
- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)

