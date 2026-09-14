# نظرة عامة

مقدمة حول بنية منصة SCRIPE للمؤسسات، قدراتها، وحزمة التقنيات المستخدمة.

SCRIPE هي منصة مؤسسية جاهزة للإنتاج مبنية بهيكلية النظام المتجانس المعياري (Modular Monolith). توفر كل ما تحتاجه لبناء تطبيقات أعمال قابلة للتطوير: المصادقة، التفويض، تعدد الوحدات، سجلات التدقيق، الأحداث اللحظية، ولوحة تحكم شاملة للإدارة - كل ذلك جاهز للاستخدام. تعمل المنصة كملف تنفيذي واحد يمكن نشره كنظام متجانس أو تقسيمه إلى خدمات مصغرة دون تغيير في الكود.

### layers نظام متجانس معياري

وحدات معزولة بحدود واضحة؛ طوّر، اختبر، وانشر بشكل مستقل. نفس الملف التنفيذي، مع مرونة في النشر.

### zap CQRS + SCRIPE mediator

فصل الأوامر عن الاستعلامات عبر مسار بأربعة سلوكيات: التحقق، بوابة الميزات، التخزين المؤقت، ومراقبة الأداء.

### shield أمان بمستوى المؤسسات

محرك موحد للتحكم في الوصول المبني على السياسات (PBAC) يجمع بين (RBAC) و(GBAC) و(ABAC). يتضمن مصادقة ثنائية (2FA)، قيود على مستوى الحقول، تقييد الطلبات، إدارة الجلسات، وسجلات تدقيق غير قابلة للتغيير.

### users تعدد الوحدات (Multi-Tenancy)

عزل البيانات على مستوى الصفوف باستخدام فلاتر الاستعلام العامة في EF Core. إعدادات لكل وحدة، وتخصيص العلامة التجارية، ونطاق البيانات.

### database قاعدة بيانات مرنة

التبديل بين SQL Server أو PostgreSQL أو Oracle. تشغيل جميع الوحدات في قاعدة بيانات مشتركة واحدة (وضع Single) أو منح كل وحدة قاعدة بياناتها الخاصة (وضع Multi) — يتم التحكم بذلك عبر خيار تكوين واحد.

### rocket نشر مرن

انشر كنظام متجانس، أو خدمات مصغرة، أو هجين عبر متغير بيئة واحد MODULE_NAME.

### key تسجيل الدخول الموحد (SSO) ومزود الهوية

مزود هوية OIDC/OAuth2 أصلي يتيح تسجيل دخول موحد حقيقي عبر بيئتك بأكملها. العمل كمزود هوية أساسي (مثل Keycloak) لإدارة تطبيقات العملاء الخارجية بسلاسة.

## طبولوجيا البنية

تعمل SCRIPE بثلاثة أوضاع نشر يتم التحكم بها كلياً عبر متغير بيئة واحد. يمكن تشغيل نفس الملف التنفيذي المجمع كنظام متجانس (جميع الوحدات)، كخدمة مصغرة (وحدة واحدة)، أو كبوابة API (وكيل YARP).

**System Architecture**

```mermaid
graph TD
    client(["Client (Next.js 16)"])
    gateway(["API Gateway (YARP)"])
    host["Host Layer — Program.cs"]
    middleware{{"10 Middleware Pipeline"}}
    controllers["18 REST Controllers"]
    cqrs(["AstraFlow mediator CQRS + 3 Behaviors"])
    domain(["Domain Layer — 15 Entities"])
    infra["Infrastructure — Multi-DB + Cache"]
    client --> gateway
    gateway --> host
    host --> middleware
    middleware --> controllers
    controllers --> cqrs
    cqrs --> domain
    domain --> infra
```

## أوضاع النشر

يحدد متغير البيئة MODULE_NAME الوحدات التي يتم تحميلها عند بدء التشغيل. عند تركه فارغاً، يتم تسجيل جميع الوحدات (وضع المتجانس). عند تعيينه لاسم وحدة معينة، يتم تحميل تلك الوحدة فقط (وضع الخدمات المصغرة). عند تعيينه كـ 'Gateway'، يتم تفعيل الوكيل العكسي YARP.

| Environment Variable | Mode | What Loads | Use Case |
| --- | --- | --- | --- |
| (empty / unset) | Monolith | All modules register | Development, small deployments |
| MODULE_NAME=Gateway | Gateway role | YARP proxy only, no business controllers | Edge routing when ServiceDiscovery is configured |
| MODULE_NAME=Identity | Composite server role | Identity + Entitlements services, Auth/signup controllers | Auth and self-service signup host |
| MODULE_NAME=Entitlements | Server role | Entitlements services and controllers | Platform billing and feature control |
| MODULE_NAME=Compliance | Server role | Compliance services and controllers | Compliance API host |

<!-- Program.cs — Deployment Detection -->
<!-- highlight lines: 1, 2, 3 -->
```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// MODULE_NAME is resolved as a server role.
// Identity/Auth roles intentionally load Identity + Entitlements for signup.
// Gateway loads no business modules and only maps YARP when ServiceDiscovery exists.
```

## حزمة التقنيات

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Backend Framework | .NET | 10 | Core runtime and SDK |
| API Style | ASP.NET Core Web API | 10 | REST controllers with Swagger |
| CQRS | AstraFlow mediator | 12+ | Command/Query separation |
| Validation | FluentValidation | 11+ | Request validation pipeline |
| ORM | Entity Framework Core | 10 | Multi-database O/R mapping |
| Caching | IMemoryCache + Redis | — | L1/L2 cache layers |
| Real-time | SignalR | 10 | WebSocket hubs for live data |
| Background Jobs | Hangfire | 1.8+ | Recurring and fire-and-forget jobs |
| Frontend Framework | Next.js | 16 (App Router) | Server/Client hybrid rendering |
| UI Library | Shadcn/ui + Radix | — | Accessible component primitives |
| State Management | TanStack Query + Zustand | v5 / v5 | Server state + client state |
| Styling | Tailwind CSS + CSS Modules | 4 | Utility-first with scoped styles |
| Localization | Custom LanguageProvider | — | 7-language RTL/LTR support |

## ترتيب تسجيل الخدمات

ترتيب تسجيل الخدمات في ملف Program.cs له أهمية هيكلية كبيرة. تغيير الترتيب قد يتسبب في أعطال أثناء التشغيل. يجب تسجيل البنية التحتية الأساسية قبل الوحدات، ويحتاج SCRIPE mediator إلى تجميع علامات التجميع الخاصة بالوحدات أولاً.

| Order | Registration | Size | Purpose |
| --- | --- | --- | --- |
| 1 | AddInfrastructureServices | 11KB | Serilog, API versioning, controllers, JSON options |
| 2 | AddCorsConfiguration | 5KB | Dev vs Production CORS policies |
| 3 | AddRateLimitingConfiguration | 13KB | DDoS prevention, per-IP, login rate limits |
| 4 | AddSwaggerConfiguration | 8KB | OpenAPI documentation |
| 5 | AddScripeObservability | 8KB | OpenTelemetry tracing + metrics |
| 6 | AddCoreInfrastructure | 11KB | ICurrentUser, Audit, Cache, DI container |
| 7 | AddBlobStorage | 2KB | Local / Azure / S3 / MinIO storage |
| 8 | AddIdentityModule | Module | Identity-specific services |
| 9 | AddCoreApplication | 2KB | AstraFlow mediator + Behaviors + Domain Events |
| 10 | AddHealthCheckConfiguration | 2KB | Health endpoints |
| 11 | AddBackgroundJobsConfiguration | 9KB | Hangfire + recurring jobs |
| 12 | AddSignalRConfiguration | 2KB | Real-time WebSocket hubs |
| 13 | AddGatewayConfiguration | 4KB | YARP reverse proxy (Gateway mode only) |

> [!WARNING]
> لا تقم بإعادة ترتيب تسجيلات الخدمات في Program.cs. يجب أن يأتي AddCoreInfrastructure قبل الوحدات (لأنها تعتمد على ICurrentUser)، ويجب أن يأتي AddCoreApplication بعد الوحدات (لأن SCRIPE mediator يحتاج إلى تجميعاتها).

## ملفات البيئة

| Environment | Config File | Features |
| --- | --- | --- |
| Development | [appsettings.Development.json] | Swagger enabled, verbose logging, UserSecrets |
| Production | appsettings.json | HSTS, minimal logging, no Swagger |
| Oracle | [appsettings.Oracle.example.json] | Oracle provider configuration |
| PostgreSQL | [appsettings.PostgreSQL.example.json] | PostgreSQL provider configuration |

<!-- Secrets Provider Chain (highest wins) -->
```text
Priority (highest wins):
  1. UserSecrets          (Development only)
  2. Environment Variables (prefix: SCRIPE_)
  3. appsettings.Secrets.json (optional)
  4. appsettings.json         (base)
```

> [!TIP]
> يتم تحميل متغيرات البيئة التي تبدأ بـ SCRIPE_ فقط. على سبيل المثال، يقوم SCRIPE_ConnectionStrings__DefaultConnection بتجاوز سلسلة الاتصال. تمثل الشرطتان السفليتان (__) التداخل في إعدادات JSON.

---

## See Also

- [المتطلبات الأساسية](../../technical-docs/01-get-started)
- [البدء السريع](../../technical-docs/01-get-started)
- [نظرة عامة على البنية](../../technical-docs/02-architecture)

