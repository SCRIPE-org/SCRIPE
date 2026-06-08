# SCRIPE Documentation

---

## Part I -- Technical

---

# نظرة عامة

مقدمة حول بنية منصة SCRIPE للمؤسسات، قدراتها، وحزمة التقنيات المستخدمة.

SCRIPE هي منصة مؤسسية جاهزة للإنتاج مبنية بهيكلية النظام المتجانس المعياري (Modular Monolith). توفر كل ما تحتاجه لبناء تطبيقات أعمال قابلة للتطوير: المصادقة، التفويض، تعدد المستأجرين، سجلات التدقيق، الأحداث اللحظية، ولوحة تحكم شاملة للإدارة - كل ذلك جاهز للاستخدام. تعمل المنصة كملف تنفيذي واحد يمكن نشره كنظام متجانس أو تقسيمه إلى خدمات مصغرة دون تغيير في الكود.

### layers نظام متجانس معياري

وحدات معزولة بحدود واضحة؛ طوّر، اختبر، وانشر بشكل مستقل. نفس الملف التنفيذي، مع مرونة في النشر.

### zap CQRS + AstraFlow mediator

فصل الأوامر عن الاستعلامات عبر مسار بستة سلوكيات: تسجيل العمليات، تسجيل تدفق البيانات، التحقق، بوابة الميزات، إرسال خطافات الويب، والتخزين المؤقت.

### shield أمان بمستوى المؤسسات

محرك موحد للتحكم في الوصول المبني على السياسات (PBAC) يجمع بين (RBAC) و(GBAC) و(ABAC). يتضمن مصادقة ثنائية (2FA)، قيود على مستوى الحقول، تقييد الطلبات، إدارة الجلسات، وسجلات تدقيق غير قابلة للتغيير.

### users تعدد المستأجرين (Multi-Tenancy)

عزل البيانات على مستوى الصفوف باستخدام فلاتر الاستعلام العامة في EF Core. إعدادات لكل مستأجر، وتخصيص العلامة التجارية، ونطاق البيانات.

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
    middleware{{"29 Middleware Pipeline"}}
    controllers["18 REST Controllers"]
    cqrs(["AstraFlow mediator CQRS + 6 Behaviors"])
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
| MODULE_NAME=Gateway | Gateway | YARP proxy only, no modules | Microservice router |
| MODULE_NAME=Identity | Microservice | Identity module only | Independent scaling |
| MODULE_NAME=Inventory | Microservice | Inventory module only | Independent scaling |
| MODULE_NAME=Orders | Microservice | Orders module only | Independent scaling |

<!-- Program.cs — Deployment Detection -->
<!-- highlight lines: 1, 2, 3 -->
```csharp
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// Gate each module behind a simple check:
if (isMonolith || moduleName.Equals("Identity", StringComparison.OrdinalIgnoreCase))
{
    handlerAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}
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

ترتيب تسجيل الخدمات في ملف Program.cs له أهمية هيكلية كبيرة. تغيير الترتيب قد يتسبب في أعطال أثناء التشغيل. يجب تسجيل البنية التحتية الأساسية قبل الوحدات، ويحتاج AstraFlow mediator إلى تجميع علامات التجميع الخاصة بالوحدات أولاً.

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
> لا تقم بإعادة ترتيب تسجيلات الخدمات في Program.cs. يجب أن يأتي AddCoreInfrastructure قبل الوحدات (لأنها تعتمد على ICurrentUser)، ويجب أن يأتي AddCoreApplication بعد الوحدات (لأن AstraFlow mediator يحتاج إلى تجميعاتها).

## ملفات البيئة

| Environment | Config File | Features |
| --- | --- | --- |
| Development |  | Swagger enabled, verbose logging, UserSecrets |
| Production | appsettings.json | HSTS, minimal logging, no Swagger |
| Oracle |  | Oracle provider configuration |
| PostgreSQL |  | PostgreSQL provider configuration |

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



---

# المتطلبات الأساسية

الأدوات المطلوبة، إعداد قاعدة البيانات، وتهيئة البيئة للتطوير.

قبل البدء بالتطوير باستخدام SCRIPE، تأكد من تثبيت الأدوات المطلوبة على جهازك. تغطي هذه الصفحة المتطلبات الدقيقة للإصدارات، دعم قواعد البيانات، الإعداد خطوة بخطوة، والبدء السريع باستخدام Docker.

## الأدوات المطلوبة

| Tool | Minimum Version | Recommended | Purpose |
| --- | --- | --- | --- |
| .NET SDK | 10.0 | 10.0.x (latest) | Backend compilation and runtime |
| Node.js | 20 LTS | 22 LTS | Frontend build tooling |
| pnpm | 9.0 | 9.x (latest) | Fast, disk-efficient package manager |
| Git | 2.40 | 2.45+ | Version control |
| Docker | 24.0 | 27.x | Containerized development (optional) |
| Visual Studio / Rider | 2025 | Latest | Backend IDE |
| VS Code | 1.90+ | Latest | Frontend IDE |

## دعم قواعد البيانات

تدعم SCRIPE ثلاث مزودات لقواعد البيانات بشكل افتراضي: SQL Server و PostgreSQL و Oracle. يتم تكوين المزود عبر إعداد Database.Provider في ملف appsettings.json. بالإضافة إلى ذلك، يتحكم إعداد Database.Mode في عزل قاعدة البيانات: القيمة 'Single' تضع جميع جداول الوحدات في قاعدة بيانات مشتركة واحدة، بينما القيمة 'Multi' (الافتراضية) تسمح لكل وحدة بامتلاك قاعدة بياناتها الخاصة مع سلاسل اتصال منفصلة.

| Database | Version | Connection String Key | EF Provider |
| --- | --- | --- | --- |
| SQL Server | 2019+ | DefaultConnection |  |
| PostgreSQL | 14+ | DefaultConnection |  |
| Oracle | 19c+ | DefaultConnection | Oracle.EntityFrameworkCore |
| SQLite | 3.x | DefaultConnection |  |

> [!TIP]
> للتطوير المحلي، استخدام SQL Server مع Docker هو الإعداد الأسرع. استخدم ملف Docker Compose أدناه لتشغيل SQL Server و Redis في ثوانٍ.

## إعداد البيئة

### Step 1: التحقق من إصدارات الأدوات

تأكد من تثبيت جميع الأدوات المطلوبة وتلبيتها للحد الأدنى من المتطلبات.

<!-- Verify installations -->
```bash
dotnet --version
node --version
pnpm --version
```

### Step 2: استنساخ المستودع

قم باستنساخ المستودع الموحد مع وحدات Git الفرعية لكل من الواجهة الخلفية والأمامية.

<!-- Clone with submodules -->
```bash
git clone https://github.com/seifmoustafa/SCRIPE.git
cd SCRIPE
git submodule update --init --recursive
```

### Step 3: تكوين سلسلة الاتصال

قم بتحديث سلسلة الاتصال بقاعدة البيانات لربطها بنسختك المحلية.

<!-- appsettings.Development.json -->
```json
// appsettings.Development.json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=SCRIPE;Trusted_Connection=true;TrustServerCertificate=true;"
  },
  "DatabaseProvider": "SqlServer"
}
```

### Step 4: إعداد الواجهة الخلفية

استعد حزم NuGet وقم بتطبيق عمليات ترحيل Entity Framework (Migrations) لإنشاء مخطط قاعدة البيانات.

<!-- Backend setup -->
```bash
cd SCRIPE-Backend
dotnet restore
dotnet ef database update -p src/Modules/Identity/Identity.Infrastructure -s src/Host/API
```

### Step 5: إعداد الواجهة الأمامية

ثبّت تبعيات npm وقم بإنشاء ملف تكوين البيئة المحلي الخاص بك.

<!-- Frontend setup -->
```bash
cd SCRIPE-Frontend
pnpm install
cp .env.example .env.local
```

## البدء السريع مع Docker

<!-- docker-compose.yml (development) -->
```yaml
version: '3.8'
services:
  scripe-db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      ACCEPT_EULA: "Y"
      SA_PASSWORD: "YourStrong@Passw0rd"
    ports:
      - "1433:1433"
    volumes:
      - scripe-data:/var/opt/mssql

  scripe-redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  scripe-api:
    build:
      context: ./SCRIPE-Backend
      dockerfile: Dockerfile
    environment:
      ConnectionStrings__DefaultConnection: "Server=scripe-db;Database=SCRIPE;User=sa;Password=YourStrong@Passw0rd;TrustServerCertificate=true"
      DatabaseProvider: "SqlServer"
    ports:
      - "5000:5000"
    depends_on:
      - scripe-db
      - scripe-redis

volumes:
  scripe-data:
```

> [!NOTE]
> يقوم ملف Docker Compose أعلاه بإعداد SQL Server 2022 و Redis 7 للتطوير المحلي. تبنى خدمة scripe-api من ملف Dockerfile للواجهة الخلفية وتتصل بكلتا الخدمتين تلقائياً.

---

## See Also

- [نظرة عامة](../../technical-docs/01-get-started)
- [البدء السريع](../../technical-docs/01-get-started)



---

# البدء السريع

قم بتشغيل SCRIPE محلياً في أقل من 5 دقائق مع خطوات الواجهة الخلفية والأمامية والتحقق.

يرشدك هذا الدليل خلال تشغيل كل من خادم API للواجهة الخلفية وخادم التطوير للواجهة الأمامية، ثم التحقق من أن كل شيء يعمل بسلاسة.

## تشغيل الواجهة الخلفية

### Step 1: استعادة التبعيات

استعد جميع حزم NuGet للحل البرمجي.

```bash
cd SCRIPE-Backend
dotnet restore
```

### Step 2: تطبيق الترحيلات (Migrations)

قم بتشغيل ترحيلات Entity Framework لإنشاء أو تحديث مخطط قاعدة البيانات.

<!-- Apply migrations -->
```bash
dotnet ef database update \
  -p src/Modules/Identity/Identity.Infrastructure \
  -s src/Host/API
```

### Step 3: تشغيل خادم API

قم بتشغيل خادم الواجهة الخلفية على https://localhost:5001.

```bash
dotnet run --project src/Host/API
```

> [!TIP]
> سيبدأ خادم API على https://localhost:5001 افتراضياً. واجهة Swagger متاحة على /swagger في وضع التطوير.

## تشغيل الواجهة الأمامية

### Step 1: تثبيت التبعيات

ثبّت جميع تبعيات npm باستخدام pnpm لعملية تثبيت أسرع وأكثر كفاءة للمساحة.

```bash
cd SCRIPE-Frontend
pnpm install
```

### Step 2: تكوين البيئة

أنشئ ملف .env.local يحتوي على رابط API واسم التطبيق.

<!-- .env.local -->
```bash
# .env.local
NEXT_PUBLIC_API_URL=https://localhost:5001
NEXT_PUBLIC_APP_NAME=SCRIPE
```

### Step 3: تشغيل خادم التطوير

قم بتشغيل خادم التطوير لـ Next.js على http://localhost:3000.

```bash
pnpm dev
```

## بيانات الاعتماد الافتراضية

| Role | Email | Password | Permissions |
| --- | --- | --- | --- |
| Super Admin | admin@scripe.org | P@ssw0rd | Full system access, all modules |
| Tenant Admin | tenant@scripe.org | Tenant@123 | Scoped to tenant, manage users |
| Regular User | user@scripe.org | User@123 | Read-only, limited actions |

> [!CAUTION]
> قم بتغيير هذه الكلمات المرورية فوراً في بيئة الإنتاج! يتم زرع بيانات الاعتماد الافتراضية عبر ترحيل قاعدة البيانات ويجب استخدامها فقط للتطوير المحلي.

## التحقق من التثبيت

بمجرد تشغيل كلا الخادمين، تحقق من التثبيت باستخدام هذه الفحوصات.

#### Health Check

```bash
curl https://localhost:5001/health
# Expected: {"status":"Healthy","results":{...}}
```

#### Swagger

```bash
# Open in browser:
# https://localhost:5001/swagger

# All 18 controllers should appear with documented endpoints
```

#### Login Test

```bash
curl -X POST https://localhost:5001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@scripe.org","password":"P@ssw0rd"}'

# Expected: { "accessToken": "...", "refreshToken": "..." }
```

## أداة سطر الأوامر (SCRIPE CLI)

توفر أداة سطر الأوامر (scripe-cli) أوامر لإنشاء الهياكل مثل الوحدات، الكيانات، الأوامر، والاستعلامات والمزيد. وتتبع معايير بنية المشروع تلقائياً.

<!-- SCRIPE CLI Commands -->
```bash
# Automatically create a 3-project backend module and frontend route
scripe new-module Inventory

# Scaffold 26 full-stack files (Controllers, Handlers, ViewModels, Zod schemas, Views)
scripe new-feature Inventory Product -p "Name:string:required:max(100),Price:decimal:required,CategoryId:FK:Category:required"

# Generate EF migrations across 3 Databases (SqlServer, Oracle, PostgreSql) simultaneously
scripe db add-migration Initial -m Inventory

# Auto-detect your configured Database provider and update it
scripe db update -m Inventory

# Auto-generate TypeScript models and API clients from Swagger
scripe sync-api https://localhost:5001/swagger/v1/swagger.json -m inventory

# Build the entire platform
scripe build all
```

---

## See Also

- [المتطلبات الأساسية](../../technical-docs/01-get-started)
- [هيكل المشروع](../../technical-docs/01-get-started)



---

# هيكل المشروع

تخطيط الدليل الكامل لمستودع SCRIPE الموحد: الجذر، الواجهة الخلفية، الواجهة الأمامية، وتشريح الوحدات.

يتم تنظيم SCRIPE كمستودع موحد لوحدات Git الفرعية يتكون من ثلاثة أجزاء رئيسية: المستودع الجذري، الوحدة الفرعية للواجهة الخلفية، والوحدة الفرعية للواجهة الأمامية. فهم هذا الهيكل ضروري للتنقل في الكود البرمجي.

## المستودع الموحد الجذري (Root Monorepo)

<!-- SCRIPE/ (Root Monorepo) -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 Backend (Git Submodule)
├── SCRIPE-Frontend/         # Next.js 16 Frontend (Git Submodule)
├── tools/scripe-cli/        # CLI scaffolding tool
├── docs/                    # Technical documentation (67 files)
├── docs-commercial/         # Commercial documentation (25 files)
├── .gitmodules              # Submodule configuration
└── README.md                # Root README
```

## هيكل الواجهة الخلفية

<!-- SCRIPE-Backend/ Structure -->
```text
SCRIPE-Backend/
├── src/
│   ├── Host/
│   │   └── API/
│   │       ├── Program.cs              # 30 lines — Entry point & extension wiring
│   │       ├── Controllers/            # 18 REST controllers
│   │       ├── Extensions/             # Middleware, CORS, YARP
│   │       └── Middleware/             # Request logging, audit
│   │
│   ├── Core/
│   │   ├── Core.Application/           # AstraFlow mediator, Behaviors, CQRS
│   │   ├── Core.Domain/                # Base entities, Result<T>
│   │   └── Core.Infrastructure/        # DI, Caching, Events, Blob
│   │
│   └── Modules/
│       └── Identity/
│           ├── Identity.Domain/         # 15 entities, Zod-like specs
│           ├── Identity.Application/    # Commands, Queries, DTOs
│           └── Identity.Infrastructure/ # EF DbContext, Repos
│
├── tests/
│   ├── Unit/                           # xUnit unit tests
│   ├── Integration/                    # API integration tests
│   └── Architecture/                   # ArchTest conventions
│
└── docs/                               # Backend-specific docs
```

## هيكل الواجهة الأمامية

<!-- SCRIPE-Frontend/ Structure -->
```text
SCRIPE-Frontend/
├── src/
│   ├── app/                            # Next.js App Router (connectors only)
│   │   ├── (auth)/                     # Auth pages (login, register)
│   │   ├── (modules)/                  # Module pages (admin, docs, etc.)
│   │   └── layout.tsx                  # Root layout with providers
│   │
│   ├── core/                           # Shared infrastructure
│   │   ├── ui/                         # Shadcn components (Button, Input, etc.)
│   │   ├── providers/                  # LanguageProvider, MainProvider
│   │   ├── store/                      # Zustand stores (Auth, UI, Toast)
│   │   ├── network/                    # API client, interceptors
│   │   ├── locales/                    # i18n dictionaries (7 languages)
│   │   └── common/                     # Result<T>, errors, constants
│   │
│   └── modules/                        # Feature modules (isolated)
│       ├── auth/                       # Authentication module
│       ├── admin/                      # Admin panel + sub-modules
│       │   ├── dashboard/              # Dashboard stats
│       │   ├── user-management/        # User CRUD
│       │   ├── role-management/        # Role + permissions
│       │   └── tenant-management/      # Multi-tenant admin
│       ├── home/                       # Home/landing page
│       └── docs/                       # Documentation portal (this)
│
└── public/                             # Static assets
```

## تشريح الوحدة

تتبع كل وحدة في الواجهة الأمامية هيكلاً متطابقاً. هذا التناسق يسهل التنقل في أي وحدة بمجرد فهمك لإحداها. كل طبقة لها مسؤوليات صارمة وقواعد استيراد محددة.

| Directory | Layer | Contents | Imports Allowed |
| --- | --- | --- | --- |
| domain/entities/ | Domain | Zod schemas, business rules | External packages only |
| domain/interfaces/ | Domain | Repository contracts | Domain entities |
| data/models/ | Data | API DTOs (raw API shapes) | @core/network |
| data/mappers/ | Data | DTO ↔ Entity mapping | Domain + Data models |
| data/repositories/ | Data | Interface implementations | @core/network, mappers |
| presentation/viewmodels/ | Presentation | React hooks with logic | Domain interfaces, TanStack Query |
| presentation/views/ | Presentation | Pure UI (<60 lines) | ViewModels, components |
| presentation/components/ | Presentation | Reusable section UI | @core/ui, own module only |
| di.ts | Root | DI container for module | Repositories, services |
| index.ts | Root | Public API exports | Views, entities |

| الواردات المسموح بها | الواردات الممنوعة |
| --- | --- |
| ✅ @core/* — Shared infrastructure | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files | ❌ ../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages | ❌ Embedding other module entities directly |

> [!WARNING]
> حدود الوحدة هي قانون مطلق. لا يمكن للوحدات الاستيراد من بعضها البعض. إذا كانت هناك حاجة لمشاركة الكود، يجب نقله إلى @core/. يتم تمرير البيانات عبر الوحدات فقط عبر مسارات الـ URL أو المعرفات المشتركة.

---

## See Also

- [نظرة عامة](../../technical-docs/01-get-started)
- [نظام الوحدات](../../technical-docs/02-architecture)



---

# نظرة عامة على البنية

طبقات Clean Architecture ومسار الخلفية وتدفق SOLID في الواجهة وقواعد حدود الوحدات.

تتبع SCRIPE بنية Clean Architecture صارمة بأربع طبقات: العرض، التطبيق، المجال، والبنية التحتية. تضمن قاعدة الاعتماد ألا تعتمد الطبقات الداخلية على الطبقات الخارجية، ويطبق ذلك في الخلفية والواجهة.

## طبقات البنية النظيفة

**Clean Architecture Layers**

```mermaid
graph TD
    presentation(["Presentation Layer — Next.js Views + ViewModels"])
    application(["Application Layer — CQRS Commands/Queries + Behaviors"])
    domain{{"Domain Layer — Entities + Interfaces + Specifications"}}
    infrastructure["Infrastructure Layer — EF Core + Repos + External Services"]
    presentation -->|"Depends on"| application
    application -->|"Depends on"| domain
    infrastructure -->|"Implements"| domain
```

| Layer | Responsibility | Key Technologies | Dependency Rule |
| --- | --- | --- | --- |
| Presentation | UI rendering, user interaction, routing | Next.js 16, React, Shadcn/ui | → Application only |
| Application | Use cases, orchestration, validation | AstraFlow mediator, FluentValidation, explicit DTO mapping | → Domain only |
| Domain | Business rules, entities, interfaces | Pure C# / TypeScript, no dependencies | → Nothing (innermost) |
| Infrastructure | Data access, external APIs, caching | EF Core, Redis, SignalR, Hangfire | → Domain (implements interfaces) |

## بنية الواجهة الخلفية

تتبع الواجهة الخلفية بنية مسار الطلبات حيث يتدفق كل طلب HTTP عبر البرمجيات الوسيطة (Middleware)، وحدات التحكم (Controllers)، سلوكيات AstraFlow mediator، وأخيراً معالج CQRS. يضمن هذا التحقق المتسق والتدقيق والتعامل مع الأخطاء.

**Backend Request Pipeline**

```mermaid
graph LR
    request["HTTP Request"]
    middleware(["Middleware Stack"])
    controller(["Controller"])
    astraflow(["AstraFlow mediator Send"])
    validation{{"Validation"}}
    audit(["Audit Behavior"])
    handler(["CQRS Handler"])
    response(["Result<T>"])
    request --> middleware
    middleware --> controller
    controller --> astraflow
    astraflow --> validation
    validation --> audit
    audit --> handler
    handler --> response
```

## بنية الواجهة الأمامية

تستخدم الواجهة الأمامية نمط (View/ViewModel) المتوافق مع مبادئ SOLID حيث تكون المشاهد (Views) مجرد واجهة مستخدم نقية (بدون حالة أو منطق) وتحتوي ViewModels على جميع منطق الأعمال. يفصل نمط الموصل (Connector) توجيه Next.js (مكونات الخادم) عن منطق التطبيق (مكونات العميل).

**Frontend SOLID Architecture**

```mermaid
graph LR
    page["page.tsx (Connector)"]
    view(["View (Pure UI)"])
    vm(["ViewModel (Logic)"])
    repo{{"Repository"}}
    api["API Service"]
    page -->|"renders"| view
    view -->|"uses hook"| vm
    vm -->|"calls"| repo
    repo -->|"fetches"| api
```

## حدود الوحدات

الوحدات عبارة عن جزر معزولة. لا يمكنها الاستيراد من بعضها البعض. هذا يتيح التطوير المستقل، وحصر الأعطال، والقدرة على استخراج الوحدات إلى مستودعات منفصلة.

| مع حدود الوحدات | بدون حدود الوحدات |
| --- | --- |
| ✅ Clear dependency graph | ❌ Spaghetti imports across modules |
| ✅ Isolated failures — one module crash doesn't affect others | ❌ Breaking one module breaks all |
| ✅ Easy extraction to separate repository or microservice | ❌ Cannot extract to separate repo |
| ✅ Team autonomy — parallel development | ❌ Merge conflicts everywhere |
| ✅ Incremental builds and tests | ❌ Full rebuild on any change |

## التواصل عبر الوحدات

| Pattern | When to Use | Example |
| --- | --- | --- |
| URL Navigation | Module A links to Module B's page | Link href={`/vendor/${vendorId}`} |
| Shared IDs Only | Store reference ID without embedding entity | assignedVendorId: z.string().uuid() |
| Core Event Bus | React to events across modules (future) | eventBus.emit('employee:created', data) |
| Core Shared Kernel | Reusable utilities needed by many modules | Move to @core/ namespace |

> [!NOTE]
> نمط ناقل الأحداث (Event Bus) مخطط للإصدارات المستقبلية. حالياً، تتواصل الوحدات حصرياً عبر التنقل بالـ URL والمعرفات المشتركة.

---

## See Also

- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [نظام الوحدات](../../technical-docs/02-architecture)



---

# بنية الواجهة الخلفية

تشريح Program.cs، مسار البرمجيات الوسيطة، خريطة خدمات حقن التبعيات (DI)، نمط تسجيل الوحدات، وقائمة وحدات التحكم.

واجهة SCRIPE الخلفية هي نظام متجانس معياري مبني بـ .NET 10، ويحتوي ملف Program.cs الخاص به على 30 سطراً تفوض إعدادات بدء التشغيل لفئات توسيع مخصصة. تفكك هذه الصفحة كل طبقة من طبقات بنية الواجهة الخلفية.

## تشريح Program.cs

ملف Program.cs هو نقطة الدخول للتطبيق ومركز الربط. يكتشف وضع النشر، يسجل الخدمات بترتيب معين، ويبني مسار البرمجيات الوسيطة. يتبع الملف هيكلاً واضحاً مكوناً من 5 أقسام.

<!-- Program.cs — Simplified Architecture (30 lines) -->
<!-- highlight lines: 4, 5, 6, 17, 18, 19, 20 -->
```csharp
var builder = WebApplication.CreateBuilder(args);

// ─── 1. Environment Detection ───────────────────────────
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// ─── 2. Core Infrastructure (must come first) ───────────
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddCorsConfiguration(builder.Configuration);
builder.Services.AddRateLimitingConfiguration();
builder.Services.AddCoreInfrastructure(builder.Configuration);

// ─── 3. Module Registration (guarded by mode) ───────────
var handlerAssemblies = new List<Assembly>();
if (isMonolith || moduleName == "Identity")
{
    handlerAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// ─── 4. Application Layer (needs module assemblies) ─────
builder.Services.AddCoreApplication(handlerAssemblies);

// ─── 5. Build & Configure Pipeline ─────────────────────
var app = builder.Build();
app.UseMiddleware<RequestLoggingMiddleware>();
app.UseMiddleware<AuditableMiddleware>();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
```

## مسار البرمجيات الوسيطة (Middleware Pipeline)

يعالج مسار البرمجيات الوسيطة كل طلب HTTP بترتيب محدد. يمكن لكل وسيط إنهاء المسار مبكراً (مثلاً، مقيّد الطلبات يُرجع 429، التحقق يُرجع 401). الترتيب مهم - تغييره قد يكسر الأمان.

**Middleware Pipeline (Order Matters)**

```mermaid
graph TD
    cors["1. CORS"]
    hsts["2. HSTS (Production)"]
    exception["3. Exception Handler"]
    ratelimit{{"4. Rate Limiter"}}
    reqlog(["5. Request Logging"])
    static["6. Static Files"]
    auth(["7. Authentication"])
    authz(["8. Authorization"])
    caching(["9. Response Caching"])
    compress(["10. Compression (Brotli+Gzip)"])
    cors --> hsts
    hsts --> exception
    exception --> ratelimit
    ratelimit --> reqlog
    reqlog --> static
    static --> auth
    auth --> authz
    authz --> caching
    caching --> compress
```

## خريطة خدمات حقن التبعيات (DI)

يوضح الجدول التالي جميع واجهات الخدمات الرئيسية، تطبيقاتها، فترات حياتها (Lifetimes)، وأين يتم تسجيلها. فهم هذه الخريطة ضروري لتصحيح أخطاء النظام وتوسيعه.

| Service Interface | Implementation | Lifetime | Registered In |
| --- | --- | --- | --- |
| ICurrentUser | CurrentUser | Scoped | CoreInfrastructure |
| IApiService | ApiService | Scoped | CoreInfrastructure |
| IAuditService | AuditService | Scoped | CoreInfrastructure |
| ICacheService | MemoryCacheService / RedisCacheService | Singleton | CoreInfrastructure |
| IEmailService | SmtpEmailService | Scoped | CoreInfrastructure |
| IBlobStorageService | LocalBlobStorage / AzureBlobStorage | Singleton | BlobStorage |
| IAdminRepository | AdminRepository | Scoped | IdentityModule |
| IUserRepository | UserRepository | Scoped | IdentityModule |
| IRoleRepository | RoleRepository | Scoped | IdentityModule |
| ITenantRepository | TenantRepository | Scoped | IdentityModule |
| IMenuRepository | MenuRepository | Scoped | IdentityModule |

## نمط تسجيل الوحدات

تتبع كل وحدة جديدة نفس نمط تسجيل الـ DI. تقوم طريقة الامتداد AddXxxModule() بتسجيل الـ DbContext الخاص بالوحدة، والمستودعات، والخدمات، وعلامة تسجيل الوحدة.

<!-- Identity Module — DependencyInjection.cs Pattern -->
<!-- highlight lines: 8, 27, 28, 29, 37 -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddIdentityModule(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // 1. DbContext registration (multi-provider)
        services.AddDbContext<IdentityDbContext>(options =>
        {
            var provider = configuration["DatabaseProvider"];
            switch (provider)
            {
                case "SqlServer":
                    options.UseSqlServer(connectionString);
                    break;
                case "PostgreSQL":
                    options.UseNpgsql(connectionString);
                    break;
                case "Oracle":
                    options.UseOracle(connectionString);
                    break;
            }
        });

        // 2. Repository registrations
        services.AddScoped<IAdminRepository, AdminRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();

        // 3. Module-specific services
        services.AddScoped<IPermissionService, PermissionService>();
        services.AddScoped<IJwtService, JwtService>();

        // 4. Module registration (for runtime introspection)
        services.AddSingleton<IModuleRegistration, IdentityModuleRegistration>();

        return services;
    }
}
```

## وحدات التحكم (Controllers)

| Controller | Base Route | Endpoints | Auth Required |
| --- | --- | --- | --- |
| AuthController | /api/v1/auth | Login, Refresh, Logout, Verify2FA | Partial |
| AdminController | /api/v1/admin | CRUD + Block + Impersonate | Yes |
| UserController | /api/v1/users | CRUD + Profile + Avatar | Yes |
| RoleController | /api/v1/roles | CRUD + Assign Permissions | Yes |
| TenantController | /api/v1/tenants | CRUD + Settings + Logo | Yes |
| PermissionController | /api/v1/permissions | List + Categories + Assign | Yes |
| MenuController | /api/v1/menus | CRUD + Reorder + Tree | Yes |
| AuditController | /api/v1/audit | Search + Export + Stream | Yes |
| DashboardController | /api/v1/dashboard | Stats + Charts + Feed | Yes |
| FileController | /api/v1/files | Upload + Download + Delete | Yes |
| RecycleBinController | /api/v1/recycle-bin | List + Restore + Purge | Yes |
| NotificationController | /api/v1/notifications | List + Read + Settings | Yes |
| SettingsController | /api/v1/settings | Get + Update + Reset | Yes |
| HealthController | /health | Liveness + Readiness | No |

> [!TIP]
> ترث جميع وحدات التحكم من وحدة تحكم أساسية (ApiController) توفر تخطيط استجابة موحد باستخدام Result<T>. يجب أن تكون وحدات التحكم نحيفة - حيث تكتفي بالتحقق من نموذج الطلب وتفويض العمل إلى AstraFlow mediator.

---

## See Also

- [نظرة عامة على البنية](../../technical-docs/02-architecture)
- [نمط CQRS](../../technical-docs/02-architecture)
- [تدفق البيانات](../../technical-docs/02-architecture)



---

# بنية الواجهة الأمامية

نمط View/ViewModel متوافق مع مبادئ SOLID، هيكل الوحدة، ونمط الموصل لتكامل Next.js.

تم بناء واجهة SCRIPE الأمامية باستخدام Next.js 16 باتباع نمط View/ViewModel الصارم والمتوافق مع مبادئ SOLID. تتكون كل صفحة من واجهة مستخدم نقية (View) تفوض جميع المنطق إلى خطافات (Hooks) الـ ViewModel. يضمن هذا الفصل قابلية الاختبار، وإعادة الاستخدام، وقابلية الصيانة.

## نمط View/ViewModel المتوافق مع مبادئ SOLID

يضمن نمط SOLID أن يكون لكل جزء من واجهة المستخدم مسؤولية واحدة. تقوم الـ Views بتصيير (Render) أكواد JSX، وتدير الـ ViewModels الحالة والمنطق، بينما توفر المكونات (Components) أقسام واجهة مستخدم قابلة لإعادة الاستخدام.

| Principle | Application in SCRIPE |
| --- | --- |
| S — Single Responsibility | Each ViewModel handles ONE concern (filter, stats, table) |
| O — Open/Closed | Base hooks extended via composition, not modification |
| L — Liskov Substitution | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | Components receive only the props they need |
| D — Dependency Inversion | Views depend on ViewModel interfaces, not implementations |

## قواعد المشهد (View)

| ما يجب على المشهد فعله | ما لا يجب على المشهد فعله |
| --- | --- |
| ✅ Max ~60 lines of JSX | ❌ No business logic in views |
| ✅ Zero useState, zero useEffect | ❌ No API calls or data transformations |
| ✅ Only destructures props from ViewModel | ❌ No direct state management |
| ✅ Returns JSX with component composition | ❌ No inline styles with logic |
| ✅ Imports section components for layout | ❌ No conditional data fetching |

### مثال على المشهد

<!-- UserManagementView.tsx — Pure UI View -->
<!-- highlight lines: 4, 8, 9, 10 -->
```typescript
'use client';

export function UserManagementView() {
  const vm = useUserManagementViewModel();

  return (
    <div>
      <h1>{vm.title}</h1>
      <FilterSection {...vm.filters} />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView {...vm.table} columns={vm.columns} />
    </div>
  );
}
// ~15 lines. Views are this short. Always.
```

## قواعد الـ ViewModel

الـ ViewModels عبارة عن خطافات React تحتوي على جميع منطق الأعمال. إنها تجمع ViewModels الخاصة بأقسام محددة (الإحصائيات، الفلاتر، الجدول) وتُرجع واجهات محددة النوع تستهلكها الـ Views.

<!-- useUserManagementViewModel.ts — Orchestrator -->
<!-- highlight lines: 3, 4, 5, 6, 9 -->
```typescript
export function useUserManagementViewModel() {
  // Compose section ViewModels (Single Responsibility)
  const statistics = useStatisticsViewModel();
  const filters = useFilterViewModel();
  const table = useCrudViewModel(crudConfig);
  const blockAction = useBlockUserAction();

  // Columns defined HERE, not in View or Component
  const columns = useMemo(() => [
    column.index("No"),
    column.text("name", "Name"),
    column.text("email", "Email"),
    column.status("status", "Status", statusMap),
    column.switch("block", "Block", blockAction),
    column.date("createdAt", "Created", { locale: "en-GB" }),
  ], [blockAction]);

  return {
    title: t("userManagement.title"),
    statistics,
    filters,
    table,
    columns,
  };
}
```

## هيكل ملف الوحدة

<!-- Standard Frontend Module Structure -->
```text
module/
├── di.ts                     # Module DI Container
├── index.ts                  # Public API exports
└── src/
    ├── domain/               # Business Logic (Pure TypeScript)
    │   ├── entities/         # Zod schemas + business rules
    │   └── interfaces/       # Repository contracts
    │
    ├── data/                 # Data Access Layer
    │   ├── models/           # API DTOs (raw response shapes)
    │   ├── mappers/          # DTO ↔ Entity transformations
    │   └── repositories/     # Interface implementations
    │
    └── presentation/         # UI Layer (SOLID Pattern)
        ├── viewmodels/       # Section ViewModels + Orchestrator
        ├── views/            # Pure UI Pages (~60 lines max)
        └── components/       # Section Components
```

## نمط الموصل (Connector)

يفصل نمط الموصل صفحات موجه تطبيق Next.js (مكونات الخادم) عن Views الوحدة (مكونات العميل). الصفحات في src/app/ عبارة عن موصلات نحيفة تقوم باستيراد وتصيير الـ Views الخاصة بالوحدة. وهي تتعامل فقط مع التوجيه، والبيانات الوصفية، ومعلمات URL.

#### page.tsx (Server Connector)

```typescript
// src/app/(modules)/admin/user-management/page.tsx
import { Metadata } from 'next';
import { UserManagementView } from '@modules/admin/user-management';

export const metadata: Metadata = {
  title: 'User Management | SCRIPE',
};

export default function Page() {
  return <UserManagementView />;
}
// That's it. Server component. No logic. Just connects.
```

#### View.tsx (Client Component)

```typescript
// src/modules/admin/user-management/src/presentation/views/UserManagementView.tsx
'use client';

export function UserManagementView() {
  const vm = useUserManagementViewModel();
  // ... pure JSX composition
}
```

> [!WARNING]
> لا تضع أبداً منطق الأعمال، أو جلب البيانات، أو النماذج، أو إدارة الحالة في ملفات src/app/. هذه مكونات خادم تقوم فقط بربط المسارات بـ Views الوحدة.

---

## See Also

- [نظرة عامة على البنية](../../technical-docs/02-architecture)
- [مبدأ SOLID: الـ View والـ ViewModel](../../technical-docs/02-architecture)
- [إدارة الحالة (State Management)](../../technical-docs/02-architecture)



---

# نمط CQRS

فصل مسؤولية الأوامر والاستعلامات عبر مسار AstraFlow mediator، السلوكيات، التحقق، والتخزين المؤقت (Caching).

تستخدم SCRIPE نمط CQRS (فصل مسؤولية الأوامر والاستعلامات) لفصل عمليات القراءة عن عمليات الكتابة. تقوم الأوامر بتغيير الحالة وتمر عبر سلوكيات التحقق والتدقيق. بينما تقرأ الاستعلامات الحالة ويمكنها الاستفادة من التخزين المؤقت. يعمل AstraFlow mediator كوسيط بين وحدات التحكم والمعالجات.

## ما هو CQRS؟

يقسم CQRS تطبيقك إلى جانبين: الأوامر (الكتابة) والاستعلامات (القراءة). يمكن تحسين كل جانب بشكل مستقل - تركز الأوامر على سلامة البيانات والتحقق منها، بينما تركز الاستعلامات على الأداء والتخزين المؤقت.

| جانب الأوامر (الكتابة) | جانب الاستعلامات (القراءة) |
| --- | --- |
|  Commands CHANGE state (Create, Update, Delete) |  Queries READ state (Get, List, Search) |
|  Always return Result<T> or Result<Unit> |  Return domain entities or DTOs |
|  Go through validation + audit behaviors |  Skip audit behavior (read-only) |
|  Invalidate related caches on success |  Can leverage caching |
|  Named: CreateXxxCommand, UpdateXxxCommand |  Named: GetXxxQuery, ListXxxQuery |

## مسار AstraFlow mediator

**AstraFlow mediator Pipeline (5 Behaviors)**

```mermaid
graph TD
    send(["ISender.Send(command)"])
    logging(["1. LoggingBehavior"])
    validation{{"2. ValidationBehavior"}}
    feature{{"3. FeatureCheckBehavior"}}
    webhook(["4. WebhookDispatchBehavior"])
    cache(["5. CachingBehavior"])
    handler(["CommandHandler.Handle()"])
    result(["Result<T>"])
    send --> logging
    logging --> validation
    validation -->|"Valid"| feature
    feature -->|"Allowed"| webhook
    webhook --> cache
    cache -->|"Cache miss / mutation"| handler
    handler --> result
```

### سلوك التحقق

<!-- ValidationBehavior.cs -->
<!-- highlight lines: 11, 22, 23 -->
```csharp
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public async Task<TResponse> Handle(TRequest request,
        RequestHandlerDelegate<TResponse> next, CancellationToken ct)
    {
        if (!_validators.Any()) return await next();

        var context = new ValidationContext<TRequest>(request);
        var results = await Task.WhenAll(
            _validators.Select(v => v.ValidateAsync(context, ct)));

        var failures = results
            .SelectMany(r => r.Errors)
            .Where(f => f != null)
            .ToList();

        if (failures.Count != 0)
            throw new ValidationException(failures);

        return await next();
    }
}
```

## مثال على أمر (Command)

#### Command

```csharp
public record CreateAdminCommand(
    string Name,
    string Email,
    string Password,
    Guid? TenantId
) : ICommand<AdminResponse>;
```

#### Validator

```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required")
            .MaximumLength(100);

        RuleFor(x => x.Email)
            .NotEmpty()
            .EmailAddress()
            .WithMessage("Valid email is required");

        RuleFor(x => x.Password)
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Must contain uppercase")
            .Matches("[0-9]").WithMessage("Must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Must contain special char");
    }
}
```

#### Handler

```csharp
public class CreateAdminCommandHandler
    : ICommandHandler<CreateAdminCommand, AdminResponse>
{
    private readonly IAdminRepository _repo;
    private readonly IPasswordHasher _hasher;
    private readonly AstraFlow.Mapper.IMapper _mapper;

    public async Task<Result<AdminResponse>> Handle(
        CreateAdminCommand request, CancellationToken ct)
    {
        // 1. Check for duplicates
        var existing = await _repo.GetByEmailAsync(request.Email);
        if (existing != null)
            return Result<AdminResponse>.Failure("Email already exists");

        // 2. Create domain entity
        var admin = Admin.Create(
            request.Name,
            request.Email,
            _hasher.Hash(request.Password),
            request.TenantId);

        // 3. Persist
        await _repo.AddAsync(admin, ct);

        // 4. Map & return
        return Result<AdminResponse>.Success(
            _mapper.Map<AdminResponse>(admin));
    }
}
```

## مثال على استعلام (Query)

<!-- GetAdminByIdQuery + Handler -->
<!-- highlight lines: 15, 16, 17, 24 -->
```csharp
// Query
public record GetAdminByIdQuery(Guid Id) : IQuery<AdminDetailResponse>;

// Handler
public class GetAdminByIdQueryHandler
    : IQueryHandler<GetAdminByIdQuery, AdminDetailResponse>
{
    private readonly IAdminRepository _repo;
    private readonly AstraFlow.Mapper.IMapper _mapper;
    private readonly ICacheService _cache;

    public async Task<Result<AdminDetailResponse>> Handle(
        GetAdminByIdQuery request, CancellationToken ct)
    {
        var cacheKey = $"admin:{request.Id}";
        var cached = await _cache.GetAsync<AdminDetailResponse>(cacheKey);
        if (cached != null) return Result.Success(cached);

        var admin = await _repo.GetByIdWithDetailsAsync(request.Id, ct);
        if (admin == null)
            return Result<AdminDetailResponse>.Failure("Admin not found");

        var response = _mapper.Map<AdminDetailResponse>(admin);
        await _cache.SetAsync(cacheKey, response, TimeSpan.FromMinutes(5));

        return Result<AdminDetailResponse>.Success(response);
    }
}
```

> [!TIP]
> يمكن للاستعلامات استخدام التخزين المؤقت من جانب الخادم لتجنب ضرب قاعدة البيانات في كل طلب. يجب أن يتضمن مفتاح التخزين المؤقت جميع معلمات الاستعلام لضمان التفرد. يتم إبطال ذاكرة التخزين المؤقت تلقائياً عندما تنجح الأوامر ذات الصلة.

---

## See Also

- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [تدفق البيانات](../../technical-docs/02-architecture)



---

# نظام الوحدات

قواعد عزل الوحدات، قوالب الواجهة الخلفية/الأمامية، سجل الوحدات، والتواصل بين الوحدات.

تستخدم SCRIPE نظام وحدات صارم حيث تكون كل وحدة عبارة عن جزيرة معزولة بحدود واضحة. لا يمكن للوحدات الاستيراد من بعضها البعض - فهي تتواصل فقط من خلال عناوين URL، أو المعرفات المشتركة، أو ناقل أحداث النواة (Core Event Bus). وهذا يضمن الاستقلالية، وقابلية الاختبار، والقدرة على استخراج الوحدات.

## قواعد عزل الوحدات

| الواردات المسموح بها | الواردات الممنوعة |
| --- | --- |
| ✅ @core/* — Shared infrastructure (Result, API client, UI) | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files only | ❌ ../../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages (React, TanStack Query, etc.) | ❌ Embedding another module's entity or component |

## قالب وحدة الواجهة الخلفية

تتبع كل وحدة في الواجهة الخلفية التصميم الموجه للمجال (DDD) بثلاثة مشاريع: النطاق (Domain)، التطبيق (Application)، والبنية التحتية (Infrastructure). النطاق هو كود C# نقي بدون تبعيات خارجية.

<!-- Backend Module Template -->
```text
src/Modules/{ModuleName}/
├── {Module}.Domain/
│   ├── Entities/              # Domain entities (DDD)
│   ├── Interfaces/            # Repository contracts
│   ├── Specifications/        # Query specifications
│   ├── Events/                # Domain events
│   └── Enums/                 # Module-specific enums
│
├── {Module}.Application/
│   ├── Commands/              # CQRS write operations
│   │   ├── Create{Entity}/
│   │   │   ├── Create{Entity}Command.cs
│   │   │   ├── Create{Entity}CommandValidator.cs
│   │   │   └── Create{Entity}CommandHandler.cs
│   │   └── Update{Entity}/
│   ├── Queries/               # CQRS read operations
│   │   ├── Get{Entity}ById/
│   │   └── List{Entities}/
│   ├── DTOs/                  # Data transfer objects
│   ├── Mappings/              # Explicit DTO mapping rules
│   └── DependencyInjection.cs # Assembly marker
│
└── {Module}.Infrastructure/
    ├── Persistence/
    │   ├── {Module}DbContext.cs
    │   ├── Configurations/     # EF entity configs
    │   ├── Repositories/       # Interface implementations
    │   └── Migrations/         # EF migrations
    ├── Services/               # External service adapters
    └── DependencyInjection.cs  # Service registration
```

## قالب وحدة الواجهة الأمامية

<!-- Frontend Module Template -->
```text
src/modules/{module-name}/
├── di.ts                     # Module DI Container
├── index.ts                  # Public API (Views, entities)
└── src/
    ├── domain/
    │   ├── entities/         # Zod schemas + domain logic
    │   └── interfaces/       # Repository contracts
    ├── data/
    │   ├── models/           # API DTOs (raw shapes)
    │   ├── mappers/          # DTO ↔ Entity transforms
    │   └── repositories/     # API implementations
    └── presentation/
        ├── viewmodels/       # React hooks (all logic)
        ├── views/            # Pure UI (<60 lines)
        └── components/       # Section UI components
```

## سجل الوحدات

يتتبع سجل الوحدات جميع الوحدات النشطة في وقت التشغيل. تتم تعبئته أثناء بدء تشغيل التطبيق عندما يتم حل وتسجيل تطبيق IModuleRegistration الخاص بكل وحدة.

| Module | Type | Backend | Frontend | Description |
| --- | --- | --- | --- | --- |
| Identity | Core | ✅ | ✅ | Authentication, users, roles, tenants |
| Admin | Feature | — | ✅ | Admin panel with dashboard |
| Dashboard | Sub-module | ✅ (via Identity) | ✅ | KPIs, charts, activity feed |
| User Management | Sub-module | ✅ (via Identity) | ✅ | User CRUD operations |
| Role Management | Sub-module | ✅ (via Identity) | ✅ | Role + permission assignment |
| Tenant Management | Sub-module | ✅ (via Identity) | ✅ | Multi-tenant administration |
| Docs | Feature | — | ✅ | Documentation portal |
| Home | Feature | — | ✅ | Landing page |
| Inventory (Planned) | Core | ✅ | ✅ | Product and stock management |
| Orders (Planned) | Core | ✅ | ✅ | Order processing pipeline |

## أنماط التواصل عبر الوحدات

### Step 1: النمط 1: التنقل عبر URL

انتقل إلى صفحة وحدة أخرى عبر روابط URL القياسية. لا حاجة للاستيراد.

```typescript
// In HR module — link to Vendor details via URL
import Link from 'next/link';

<Link href={`/vendor/${employee.assignedVendorId}`}>
  View Assigned Vendor
</Link>
```

### Step 2: النمط 2: المعرفات المشتركة فقط

قم بتخزين معرف (ID) كيان الوحدة الخارجية فقط. لا تقم أبداً بتضمين الكيان بالكامل.

```typescript
// ✅ Store ONLY the vendor ID, not the whole entity
const EmployeeSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  assignedVendorId: z.string().uuid().optional(), // Just the ID
});

// ❌ DON'T embed the entire Vendor entity
// vendor: VendorSchema  ← This creates coupling!
```

### Step 3: النمط 3: ناقل الأحداث الأساسي (Core Event Bus)

نشر الأحداث والاشتراك فيها من خلال ناقل أحداث مشترك في @core/. نمط مستقبلي - لم يتم تنفيذه بعد.

```typescript
// Core Event Bus (future pattern)
eventBus.emit("employee:created", { id: "123", name: "John" });

// Subscribing in another module
eventBus.on("employee:created", (data) => {
  // React to employee creation without importing HR module
});
```

> [!WARNING]
> حدود الوحدة هي قانون مطلق. إذا كنت بحاجة إلى مشاركة الكود بين الوحدات، يجب وضعه في @core/. أي استيراد من @modules/{other}/ هو انتهاك وسيتم اكتشافه أثناء مراجعة الكود.

---

## See Also

- [نظرة عامة على البنية](../../technical-docs/02-architecture)
- [هيكل المشروع](../../technical-docs/01-get-started)



---

# مبدأ SOLID: الـ View والـ ViewModel

سيناريوهات أنواع الصفحات: قوائم CRUD، لوحات التحكم، الملفات الشخصية، الإعدادات، النماذج المتعددة الخطوات، وبناة التقارير.

يعد نمط SOLID للـ View/ViewModel إلزامياً لجميع الصفحات في src/modules/. يغطي هذا الدليل 7 سيناريوهات لأنواع الصفحات بهياكل الدلائل الدقيقة، وأنماط ViewModel، وأمثلة على التعليمات البرمجية.

## تطبيق مبادئ SOLID

| Principle | Meaning | Application |
| --- | --- | --- |
| S — Single Responsibility | One reason to change | Each ViewModel handles ONE concern (stats, filters, table) |
| O — Open/Closed | Open for extension, closed for modification | Base hooks extended via composition, never modified |
| L — Liskov Substitution | Subtypes must be substitutable | All ViewModels return consistent typed interfaces |
| I — Interface Segregation | No client forced to depend on unused interfaces | Components receive only the props they need |
| D — Dependency Inversion | Depend on abstractions | Views depend on ViewModel hook interfaces, not implementations |

## سيناريوهات أنواع الصفحات

اختر السيناريو الذي يتوافق مع نوع صفحتك. يوفر كل منها هيكلاً مجرباً ومختبراً يضمن التناسق عبر التطبيق بأكمله.

### السيناريو 1: صفحة قائمة CRUD

تُستخدم لإدارة مجموعات الكيانات (المستخدمين، المنتجات، الطلبات). يقوم المنسق (Orchestrator) بتجميع ViewModels الخاصة بالإحصائيات، الفلاتر، والجدول.

<!-- CRUD List Page Structure -->
```text
user-management/src/presentation/
├── views/
│   └── UserManagementView.tsx      # ~60 lines, pure composition
├── viewmodels/
│   ├── useUserManagementViewModel.ts    # Orchestrator
│   ├── useStatisticsViewModel.ts        # Stats logic
│   ├── useFilterViewModel.ts            # Filter state
│   └── useBlockUserAction.ts            # Row action
└── components/
    ├── StatisticsSection.tsx       # Stats UI
    └── FilterSection.tsx           # Filter UI
```

### السيناريو 2: لوحة التحكم / التحليلات

تُستخدم لمؤشرات الأداء الرئيسية، الرسوم البيانية، والمقاييس. يحصل كل قسم أو رسم بياني على ViewModel الخاص به مع اختيار الفترة وتحويل البيانات.

<!-- Dashboard Page Structure -->
```text
dashboard/src/presentation/
├── views/
│   └── DashboardView.tsx           # ~60 lines
├── viewmodels/
│   ├── useDashboardViewModel.ts    # Orchestrator
│   ├── useKPIViewModel.ts          # KPI cards
│   ├── useChartViewModel.ts        # Chart data + period
│   └── useRecentActivityViewModel.ts
└── components/
    ├── KPICards.tsx
    ├── SalesChart.tsx
    └── RecentActivityTable.tsx
```

### السيناريو 3: صفحة التفاصيل / الملف الشخصي

تُستخدم لعرض كيان واحد بعلامات تبويب وأقسام. يقوم المنسق بجلب الكيان الرئيسي وتجميع ViewModels لعلامات التبويب.

<!-- Profile Orchestrator ViewModel -->
<!-- highlight lines: 9, 10, 11 -->
```typescript
export function useUserProfileViewModel(userId: string) {
  const [activeTab, setActiveTab] = useState("activity");

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => userRepository.getById(userId),
  });

  const header = useProfileHeaderViewModel(user);
  const activity = useActivityTabViewModel(userId);
  const settings = useSettingsTabViewModel(userId);

  return {
    user, isLoading, error,
    activeTab, setActiveTab,
    tabs: [
      { id: "activity", label: t("profile.tabs.activity") },
      { id: "settings", label: t("profile.tabs.settings") },
    ],
    header, activity, settings,
  };
}
```

### السيناريو 4: صفحة الإعدادات

تُستخدم لعدة أقسام نماذج يمكن حفظها بشكل مستقل. يحصل كل قسم على ViewModel الخاص به لإدارة حالة النموذج وعملية الحفظ.

### السيناريو 5: النموذج المتعدد الخطوات (Wizard)

يُستخدم للتدفقات المعقدة متعددة الخطوات. ينسق الـ ViewModel للـ Wizard التنقل بين الخطوات، بوابات التحقق، والتقديم المدمج.

<!-- Wizard ViewModel Pattern -->
<!-- highlight lines: 5, 6, 7, 9 -->
```typescript
export function useOnboardingViewModel() {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const step1 = useStep1ViewModel();
  const step2 = useStep2ViewModel();
  const step3 = useStep3ViewModel();

  const canGoNext = useMemo(() => {
    if (currentStep === 1) return step1.form.formState.isValid;
    if (currentStep === 2) return step2.form.formState.isValid;
    return true;
  }, [currentStep, step1, step2]);

  const { mutate: submitAll, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      const combined = {
        ...step1.form.getValues(),
        ...step2.form.getValues(),
        ...step3.form.getValues(),
      };
      return onboardingRepository.complete(combined);
    },
  });

  return {
    currentStep, totalSteps,
    canGoNext, canGoPrev: currentStep > 1,
    goNext: () => setCurrentStep(s => Math.min(s + 1, totalSteps)),
    goPrev: () => setCurrentStep(s => Math.max(s - 1, 1)),
    step1, step2, step3,
    isSubmitting, submitAll,
  };
}
```

## القواعد الذهبية

1. Views are pure UI — No state, no logic, no mutations
2. ViewModels handle ALL logic — State, mutations, computed values
3. One ViewModel per concern — Statistics, Filters, Table = separate hooks
4. Orchestrator composes — Main ViewModel composes section ViewModels
5. Columns defined in ViewModel — Not in View or Component
6. Max ~60 lines per View — If longer, extract section components
7. No JSX in ViewModels — ViewModels return data, not UI

> [!WARNING]
> نمط سيء (Anti-pattern): وضع useState أو useEffect أو useQuery مباشرة داخل مكون View. يجب أن تعيش جميع الحالات والمنطق في ViewModels. مكونات المشهد (Views) مخصصة فقط لتكوين واجهة المستخدم.

---

## See Also

- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [إدارة الحالة (State Management)](../../technical-docs/02-architecture)



---

# إدارة الحالة (State Management)

TanStack Query لحالة الخادم، Zustand لحالة واجهة المستخدم العامة، و LanguageProvider للترجمة.

تستخدم SCRIPE ثلاث أدوات لإدارة الحالة، كل منها لفئة محددة: TanStack Query لبيانات الخادم (نتائج API)، Zustand لحالة واجهة المستخدم العامة (المصادقة، الشريط الجانبي، السمة)، و useState للحالة المحلية للمكونات.

## مصفوفة اتخاذ القرار

| Question | Answer: YES → Use | Example |
| --- | --- | --- |
| Does it come from an API? | TanStack Query v5 | Employee list, audit logs, dashboard stats |
| Does the whole app need it? | Zustand | Auth state, sidebar, theme, toasts |
| Is it for this component only? | useState | Form inputs, modal open/close, toggles |
| Does it need persistence? | Zustand with persist middleware | Auth token, language preference |
| Does it need caching/refetch? | TanStack Query | Any server data with stale-while-revalidate |

## TanStack Query (حالة الخادم)

استخدم TanStack Query لأي بيانات تأتي من الـ API. يتعامل مع التخزين المؤقت، جلب البيانات في الخلفية، الترحيل، التحديثات المتفائلة، وإلغاء تكرار الطلبات تلقائياً.

<!-- TanStack Query — ViewModel Pattern -->
<!-- highlight lines: 2, 15, 36 -->
```typescript
// Key factory for consistent cache keys
export const employeeKeys = {
  all: ["employees"] as const,
  list: (filters: { page: number; search: string }) =>
    [...employeeKeys.all, "list", filters] as const,
  detail: (id: string) =>
    [...employeeKeys.all, "detail", id] as const,
};

// Query hook
export function useEmployees(filters: { page: number; search: string }) {
  const repo = container.employeeRepository;

  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: async () => {
      const result = await repo.getAll(filters);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Mutation hook (auto-invalidates cache)
export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEmployeeInput) => {
      const result = await container.employeeRepository.create(data);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}
```

## Zustand (حالة واجهة المستخدم العامة)

استخدم Zustand لحالة واجهة المستخدم العامة التي يجب مشاركتها عبر المكونات ولكنها لا تأتي من الخادم. هناك 3 مخازن (Stores) معتمدة فقط.

| Store | Purpose | Persistence | Location |
| --- | --- | --- | --- |
| useAuthStore | User session, tokens, permissions | localStorage (persist) | @core/store/useAuthStore |
| useUIStore | Sidebar, theme, mobile menu | None | @core/store/useUIStore |
| useToastStore | Toast notification queue | None | @core/store/useToastStore |

<!-- Auth Store — Zustand with persist -->
<!-- highlight lines: 2, 17, 18, 19, 20 -->
```typescript
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (user, token) => set({
        user, token, isAuthenticated: true,
      }),

      logout: () => set({
        user: null, token: null, isAuthenticated: false,
      }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
    }
  )
);
```

## الأنماط السيئة (Anti-Patterns)

| افعل | لا تفعل |
| --- | --- |
| ✅ Use TanStack Query for ALL server data | ❌ DON'T put server data in Zustand |
| ✅ Access Zustand stores directly where needed | ❌ DON'T prop-drill global state through 5+ components |
| ✅ Use useState for component-local state | ❌ DON'T use useEffect+fetch for API calls |
| ✅ Let TanStack Query handle caching & refetching | ❌ DON'T create manual cache invalidation |
| ✅ Use key factories for consistent cache keys | ❌ DON'T mix concerns in a single hook |

## الترجمة (LanguageProvider + ترجمات الوحدات)

تستخدم الترجمة LanguageProvider مخصصاً مع حفظ التفضيلات في localStorage بالإضافة إلى نظام ترجمة على مستوى الوحدات. المفاتيح المشتركة (~1,156) موجودة في core/locales/. المفاتيح الخاصة بكل وحدة تُسجل مسبقاً في ملف module-registry.ts لضمان تحميل الصفحات دون أي وميض للترجمة.

| Feature | Implementation | Details |
| --- | --- | --- |
| Language Switching | LanguageProvider context | Cookie/localStorage, NOT URL-based |
| RTL/LTR Support | Auto-set dir + lang on <html> | Arabic: RTL, all others: LTR |
| Font Classes | font-arabic / font-english on <body> | Auto-applied on switch |
| Dot-Notation Keys | t('common.save') | Nested dictionary access |
| Interpolation | t('errors.minLength', { min: 5 }) | {{min}} placeholder replacement |
| SSR Fallback | Returns key itself during SSR | Graceful degradation |

> [!WARNING]
> لا تستخدم مجلدات [locale] في src/app/! يتم التعامل مع الترجمة عبر سياق LanguageProvider، وليس توجيه الملفات.

---

## See Also

- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [مبدأ SOLID: الـ View والـ ViewModel](../../technical-docs/02-architecture)



---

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



---

# نموذج النطاق (Domain Model)

التسلسل الهرمي للكيانات، AuditableEntity، ITenantAwareEntity، دورة حياة الحذف المؤقت، والمستودعات.

يتبع نموذج نطاق SCRIPE تسلسلاً هرمياً صارماً للوراثة حيث ترث جميع كيانات الأعمال من AuditableEntity، مما يوفر حقول التدقيق ودعم الحذف المؤقت. تطبق الكيانات المرتبطة بمستأجر معين واجهة ITenantAwareEntity.

## التسلسل الهرمي لوراثة الكيانات

تتبع جميع كيانات النطاق سلسلة وراثة من ثلاثة مستويات: IEntity -> Entity<TId> -> AuditableEntity. الكيانات التي تنتمي لمستأجر تطبق أيضاً ITenantAwareEntity.

**Entity Inheritance Hierarchy**

```mermaid
graph TD
    ientity(["IEntity"])
    %% ientity: Marker interface — Id property
    entity(["Entity<TId>"])
    %% entity: Base class — Id, Equals, GetHashCode
    auditable(["AuditableEntity"])
    %% auditable: Adds CreatedBy, CreatedAt, ModifiedBy, ModifiedAt, IsDeleted, DeletedAt, DeletedBy
    tenant{{"ITenantAwareEntity"}}
    %% tenant: Interface — TenantId for multi-tenancy
    ientity -->|"implements"| entity
    entity -->|"extends"| auditable
    auditable -.->|"may implement"| tenant
```

### واجهة IEntity

<!-- Core.Domain/Primitives/IEntity.cs -->
```csharp
/// <summary>
/// Marker interface for all domain entities.
/// Used for generic constraints in repositories and services.
/// </summary>
public interface IEntity
{
    /// <summary>
    /// Unique identifier for the entity.
    /// </summary>
    Guid Id { get; }
}
```

### الفئة الأساسية Entity<TId>

توفر الفئة الأساسية Entity مساواة الهوية وإنشاء رمز التجزئة ودعم أحداث النطاق. يمكن لكل كيان إثارة أحداث تلتقط وتُنشر بشكل غير متزامن.

<!-- Core.Domain/Primitives/Entity.cs -->
```csharp
/// <summary>
/// Base class for all domain entities.
/// Provides identity, equality, and domain event support.
/// </summary>
public abstract class Entity<TId> : IEntity where TId : notnull
{
    public TId Id { get; protected init; }

    // ─── Domain Events ──────────────────────────────
    private readonly List<IDomainEvent> _domainEvents = new();
    public IReadOnlyList<IDomainEvent> DomainEvents => _domainEvents.AsReadOnly();

    public void RaiseDomainEvent(IDomainEvent domainEvent)
        => _domainEvents.Add(domainEvent);

    public void ClearDomainEvents()
        => _domainEvents.Clear();

    // ─── Equality ───────────────────────────────────
    public override bool Equals(object? obj)
    {
        if (obj is not Entity<TId> other) return false;
        if (ReferenceEquals(this, other)) return true;
        return Id.Equals(other.Id);
    }

    public override int GetHashCode() => Id.GetHashCode();

    public static bool operator ==(Entity<TId>? left, Entity<TId>? right)
        => Equals(left, right);

    public static bool operator !=(Entity<TId>? left, Entity<TId>? right)
        => !Equals(left, right);

    // Implicit IEntity.Id
    Guid IEntity.Id => Id is Guid guid ? guid : throw new InvalidOperationException();
}
```

> [!NOTE]
> يتم جمع أحداث النطاق المثارة عبر RaiseDomainEvent() بواسطة OutboxInterceptor أثناء عملية SaveChanges ويتم حفظها في نفس المعاملة.

## AuditableEntity (الكيان القابل للتدقيق)

تضيف AuditableEntity 7 حقول تدقيق وحذف مؤقت إلى الكيان الأساسي. تتم تعبئتها تلقائياً؛ ولا يتم تعيينها يدوياً أبداً.

<!-- Core.Domain/Primitives/AuditableEntity.cs -->
```csharp
/// <summary>
/// Base class for entities that need audit tracking and soft-delete.
/// All CRUD entities should inherit from this class.
/// </summary>
public abstract class AuditableEntity : Entity<Guid>
{
    // ─── Audit Fields ───────────────────────────────
    public string? CreatedBy { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? ModifiedBy { get; set; }
    public DateTime? ModifiedAt { get; set; }

    // ─── Soft Delete ────────────────────────────────
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
}
```

| Field | Type | Set By | Purpose |
| --- | --- | --- | --- |
| CreatedBy | string? | AuditableEntityInterceptor | User ID who created the entity |
| CreatedAt | DateTime | AuditableEntityInterceptor | Timestamp of creation (UTC) |
| ModifiedBy | string? | AuditableEntityInterceptor | User ID who last modified |
| ModifiedAt | DateTime? | AuditableEntityInterceptor | Timestamp of last modification (UTC) |
| IsDeleted | bool | SoftDeleteBehavior | Soft-delete flag (entity hidden from queries) |
| DeletedAt | DateTime? | SoftDeleteBehavior | Timestamp of soft deletion (UTC) |
| DeletedBy | string? | SoftDeleteBehavior | User ID who soft-deleted the entity |

## ITenantAwareEntity

الكيانات التي تطبق ITenantAwareEntity يتم نطاقها تلقائياً للمستأجر الحالي عبر فلاتر استعلام EF Core العامة.

<!-- Core.Domain/Abstractions/ITenantAwareEntity.cs -->
```csharp
/// <summary>
/// Interface for entities that belong to a specific tenant.
/// EF Core global query filter automatically scopes queries:
///   modelBuilder.Entity<T>().HasQueryFilter(e => e.TenantId == currentTenantId);
/// </summary>
public interface ITenantAwareEntity
{
    /// <summary>
    /// Foreign key to the Tenant that owns this entity.
    /// Automatically set by TenantContextMiddleware on creation.
    /// </summary>
    Guid TenantId { get; set; }
}
```

> [!WARNING]
> لا تتجاوز عزل المستأجر دون تصريح صريح. استخدام IgnoreQueryFilters() يزيل كافة الفلاتر بما فيها تصفية المستأجر.

## دورة حياة الحذف المؤقت

تستخدم جميع الكيانات الحذف المؤقت عبر علامة IsDeleted. تظل الكيانات في قاعدة البيانات ولكن يتم إخفاؤها عن الاستعلامات العادية.

**Soft-Delete Lifecycle**

```mermaid
graph LR
    active(["Active Entity"])
    softdel{{"Soft Deleted"}}
    %% softdel: IsDeleted=true, hidden from queries
    bin(["Recycle Bin"])
    %% bin: Visible via IgnoreQueryFilters()
    restore(["Restored"])
    %% restore: IsDeleted=false, cascade restore
    purge["Purged"]
    %% purge: Permanently deleted from DB
    active -->|"DELETE endpoint"| softdel
    softdel -->|"appears in"| bin
    bin -->|"Restore action"| restore
    bin -->|"Purge action"| purge
    restore -->|"back to normal"| active
```

<!-- AuditableEntityInterceptor — Soft Delete Handling -->
<!-- highlight lines: 22, 23, 24, 25, 26 -->
```csharp
// In SaveChangesInterceptor — automatically set audit fields
public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
    DbContextEventData eventData,
    InterceptionResult<int> result,
    CancellationToken ct = default)
{
    var context = eventData.Context!;
    foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
    {
        switch (entry.State)
        {
            case EntityState.Added:
                entry.Entity.CreatedBy = _currentUser.GetUserId();
                entry.Entity.CreatedAt = DateTime.UtcNow;
                break;

            case EntityState.Modified:
                entry.Entity.ModifiedBy = _currentUser.GetUserId();
                entry.Entity.ModifiedAt = DateTime.UtcNow;
                break;

            case EntityState.Deleted:
                // Convert hard delete → soft delete
                entry.State = EntityState.Modified;
                entry.Entity.IsDeleted = true;
                entry.Entity.DeletedAt = DateTime.UtcNow;
                entry.Entity.DeletedBy = _currentUser.GetUserId();
                break;
        }
    }
    return base.SavingChangesAsync(eventData, result, ct);
}
```

## تجريدات المستودع (Repository Abstractions)

تُعرّف SCRIPE ثلاث واجهات للمستودعات: IReadRepository للقراءة، IWriteRepository للكتابة، و IRepository الذي يجمع بينهما.

#### IReadRepository

<!-- Core.Domain/Abstractions/IReadRepository.cs -->
```csharp
public interface IReadRepository<TEntity> where TEntity : class, IEntity
{
    Task<TEntity?> GetByIdAsync(Guid id, CancellationToken ct = default);
    Task<IReadOnlyList<TEntity>> GetAllAsync(CancellationToken ct = default);
    Task<PagedResult<TEntity>> GetPagedAsync(
        int page, int pageSize,
        Expression<Func<TEntity, bool>>? filter = null,
        CancellationToken ct = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken ct = default);
    Task<int> CountAsync(
        Expression<Func<TEntity, bool>>? filter = null,
        CancellationToken ct = default);
}
```

#### IWriteRepository

<!-- Core.Domain/Abstractions/IWriteRepository.cs -->
```csharp
public interface IWriteRepository<TEntity> where TEntity : class, IEntity
{
    Task<TEntity> AddAsync(TEntity entity, CancellationToken ct = default);
    Task AddRangeAsync(IEnumerable<TEntity> entities, CancellationToken ct = default);
    void Update(TEntity entity);
    void Remove(TEntity entity);
    void RemoveRange(IEnumerable<TEntity> entities);
}
```

#### IRepository (Combined)

<!-- Core.Domain/Abstractions/IRepository.cs -->
```csharp
/// <summary>
/// Combined read/write repository with Unit of Work.
/// Most modules use this interface directly.
/// </summary>
public interface IRepository<TEntity> :
    IReadRepository<TEntity>,
    IWriteRepository<TEntity>
    where TEntity : class, IEntity
{
    /// <summary>
    /// Save all tracked changes to the database.
    /// </summary>
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
```

## سجل الكيانات الملموسة

| Entity | Inherits | Tenant-Scoped | Module | Repository |
| --- | --- | --- | --- | --- |
| Admin | AuditableEntity | ✅ Yes | Identity | IAdminRepository |
| User | AuditableEntity | ✅ Yes | Identity | IUserRepository |
| Role | AuditableEntity | ✅ Yes | Identity | IRoleRepository |
| Permission | AuditableEntity | ❌ No | Identity | IPermissionRepository |
| Tenant | AuditableEntity | ❌ No (self-ref) | Identity | ITenantRepository |
| TenantSettings | Entity<Guid> | ✅ Yes | Identity | — |
| MenuItem | AuditableEntity | ❌ No | Identity | IMenuItemRepository |
| AuditLog | Entity<Guid> | ✅ Yes | Core | IAuditLogRepository |
| Notification | AuditableEntity | ✅ Yes | Core | INotificationRepository |
| SentEmailLog | Entity<Guid> | ✅ Yes | Core | ISentEmailLogRepository |
| MessageTemplate | AuditableEntity | ❌ No | Core | IMessageTemplateRepository |
| WebhookSubscription | AuditableEntity | ✅ Yes | Core | IWebhookRepository |
| RefreshToken | Entity<Guid> | ❌ No | Identity | IRefreshTokenRepository |
| OtpCode | Entity<Guid> | ❌ No | Identity | IOtpCodeRepository |
| RolePermission | AuditableEntity | ❌ No | Identity | IRolePermissionRepository |
| RoleMenuItem | Entity<Guid> | ❌ No | Identity | IRoleMenuItemRepository |
| TenantPermission | AuditableEntity | ✅ Yes | Identity | ITenantPermissionRepository |
| TenantMenuOverride | Entity<Guid> | ✅ Yes | Identity | ITenantMenuOverrideRepository |

## فلاتر الاستعلام العامة

تُطبق فلاتر الاستعلام العامة (Global Query Filters) الخاصة بـ EF Core على كل كيان يرث من AuditableEntity (فلتر الحذف المؤقت) ويطبق ITenantAwareEntity (فلتر عزل المستأجر).

<!-- DbContext — Global Query Filters -->
<!-- highlight lines: 7, 8, 9, 10, 11, 12, 17, 18 -->
```csharp
protected override void OnModelCreating(ModelBuilder modelBuilder)
{
    // Apply to ALL entities inheriting AuditableEntity
    foreach (var entityType in modelBuilder.Model.GetEntityTypes())
    {
        // 1. Soft-delete filter — hides IsDeleted=true entities
        if (typeof(AuditableEntity).IsAssignableFrom(entityType.ClrType))
        {
            var parameter = Expression.Parameter(entityType.ClrType, "e");
            var prop = Expression.Property(parameter, nameof(AuditableEntity.IsDeleted));
            var filter = Expression.Lambda(Expression.Not(prop), parameter);
            modelBuilder.Entity(entityType.ClrType).HasQueryFilter(filter);
        }

        // 2. Tenant isolation filter — scopes to current tenant
        if (typeof(ITenantAwareEntity).IsAssignableFrom(entityType.ClrType))
        {
            // Adds: WHERE TenantId = @currentTenantId
            // Applied automatically via IDataScopeService
        }
    }
}
```

> [!TIP]
> استخدم IgnoreQueryFilters() فقط في عمليات سلة المحذوفات (RecycleBin) واستعلامات الإدارة العليا (SuperAdmin) العابرة للمستأجرين.

## أفضل الممارسات

| ✅ افعل | ❌ لا تفعل |
| --- | --- |
| ✅ Inherit from AuditableEntity for all business entities | ❌ Never hard-delete entities — always soft-delete via AuditableEntity |
| ✅ Use Guid IDs for all entities | ❌ Never inject DbContext into domain entities |
| ✅ Implement ITenantAwareEntity for tenant-scoped data | ❌ Never skip ITenantAwareEntity for tenant-specific data |
| ✅ Keep entities pure — no infrastructure dependencies | ❌ Never put business logic in repositories |
| ✅ Use domain events instead of calling services directly | ❌ Never call external services from entity methods |
| ✅ Define repositories as interfaces in Domain layer | ❌ Never use auto-increment IDs (Guid only) |

---

## See Also

- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [نمط CQRS](../../technical-docs/02-architecture)
- [تدفق البيانات](../../technical-docs/02-architecture)



---

# أحداث النطاق (Domain Events)

واجهة IDomainEvent، نمط Outbox، OutboxInterceptor، OutboxProcessor، والتسليم الموثوق.

تمثل أحداث النطاق وقوع أحداث مهمة في نطاق الأعمال. تستخدم SCRIPE نمط الـ Outbox لضمان تسليم الأحداث بشكل موثوق.

## واجهة IDomainEvent

تنفذ جميع أحداث النطاق واجهة IDomainEvent، والتي ترث من INotification الخاصة بـ AstraFlow mediator. يمكّن هذا اشتراكات متعددة لنفس الحدث.

<!-- Core.Domain/Events/IDomainEvent.cs -->
```csharp
/// <summary>
/// Marker interface for domain events. Enables event-driven architecture.
/// Domain events stay domain-pure; the Application layer wraps them for dispatch.
/// </summary>
public interface IDomainEvent
{
    DateTime OccurredOn { get; }
    Guid EventId { get; }
}

public abstract record DomainEvent : IDomainEvent
{
    public DateTime OccurredOn { get; } = DateTime.UtcNow;
    public Guid EventId { get; } = Guid.NewGuid();
}
```

## تدفق النشر والمعالجة

تتبع أحداث النطاق دورة حياة من 6 خطوات: إثارة الحدث، التقاطه بواسطة OutboxInterceptor، حفظه في قاعدة البيانات كـ OutboxMessage، استطلاعه بواسطة OutboxProcessor، ثم نشره.

**Domain Event Flow**

```mermaid
graph LR
    entity(["Entity.RaiseDomainEvent()"])
    interceptor{{"OutboxInterceptor"}}
    %% interceptor: Captures events before SaveChanges
    outbox(["OutboxMessage Table"])
    %% outbox: Persisted in same transaction
    processor(["OutboxProcessor"])
    %% processor: Background job, polls every 5s
    mediator(["AstraFlow mediator Publish"])
    handler(["IDomainEventHandler<T>"])
    %% handler: One or more handlers
    entity -->|"SaveChanges"| interceptor
    interceptor -->|"same DB transaction"| outbox
    outbox -->|"polls unprocessed"| processor
    processor -->|"deserialize & publish"| mediator
    mediator -->|"fan-out"| handler
```

### IDomainEventPublisher

#### Interface

<!-- IDomainEventPublisher.cs -->
```csharp
/// <summary>
/// Abstraction for publishing domain events.
/// Default implementation uses AstraFlow mediator for in-process pub/sub.
/// </summary>
public interface IDomainEventPublisher
{
    Task PublishAsync<TEvent>(TEvent domainEvent, CancellationToken ct = default)
        where TEvent : IDomainEvent;
    Task PublishAllAsync(IEnumerable<IDomainEvent> events, CancellationToken ct = default);
}
```

#### AstraFlow mediator Implementation

<!-- ScripeDomainEventPublisher.cs -->
```csharp
public class ScripeDomainEventPublisher : IDomainEventPublisher
{
    private readonly IPublisher _publisher;

    public ScripeDomainEventPublisher(IPublisher publisher)
        => _publisher = publisher;

    public async Task PublishAsync<TEvent>(TEvent domainEvent, CancellationToken ct)
        where TEvent : IDomainEvent
    {
        var notification = new DomainEventNotification<TEvent>(domainEvent);
        await _publisher.Publish(notification, ct);
    }

    public async Task PublishAllAsync(IEnumerable<IDomainEvent> events, CancellationToken ct)
    {
        foreach (var domainEvent in events)
        {
            var notificationType = typeof(DomainEventNotification<>)
                .MakeGenericType(domainEvent.GetType());
            var notification = Activator.CreateInstance(notificationType, domainEvent);
            if (notification != null)
                await _publisher.Publish(notification, ct);
        }
    }
}
```

#### Handler Interface

<!-- IDomainEventHandler.cs -->
```csharp
/// <summary>
/// Handler for domain events. Implement this to react to domain events.
/// Multiple handlers can subscribe to the same event type.
/// </summary>
public interface IDomainEventHandler<TEvent> :
    INotificationHandler<DomainEventNotification<TEvent>>
    where TEvent : IDomainEvent
{ }
```

## نمط صندوق الصادر (Outbox Pattern)

يحل نمط الـ Outbox مشكلة الكتابة المزدوجة (Dual-write problem): كيفية تحديث قاعدة البيانات ونشر حدث بشكل متزامن وبشكل ذري.

> [!WARNING]
> يوفر نمط الـ Outbox تسليماً بمعدل (مرة واحدة على الأقل). يجب أن تكون معالجات الأحداث غير متأثرة بالتكرار (Idempotent).

### كيان OutboxMessage

<!-- Core.Infrastructure/Outbox/OutboxMessage.cs -->
```csharp
/// <summary>
/// Represents a domain event persisted in the outbox table.
/// Ensures reliable event delivery even if the app crashes after SaveChanges.
/// </summary>
public class OutboxMessage
{
    public Guid Id { get; set; }
    public string Type { get; set; } = string.Empty;     // Full type name
    public string Content { get; set; } = string.Empty;  // JSON-serialized event
    public DateTime OccurredOnUtc { get; set; }
    public DateTime? ProcessedOnUtc { get; set; }         // null = unprocessed
    public string? Error { get; set; }                    // Error message if failed
    public int RetryCount { get; set; }                   // Number of processing attempts
}
```

### OutboxInterceptor

OutboxInterceptor هو معترض عمليات (Interceptor) يعمل قبل اعتماد المعاملة (Commit). يجمع جميع أحداث النطاق ويسجلها كـ OutboxMessage.

<!-- Core.Infrastructure/Outbox/OutboxInterceptor.cs -->
<!-- highlight lines: 16, 17, 18, 19, 29, 30, 31, 32, 33, 34, 37 -->
```csharp
/// <summary>
/// EF Core SaveChanges interceptor that captures domain events
/// and persists them to the Outbox table in the SAME transaction.
/// This guarantees atomicity: entity changes + events are committed together.
/// </summary>
public class OutboxInterceptor : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken ct = default)
    {
        var context = eventData.Context!;

        // 1. Collect all domain events from tracked entities
        var entities = context.ChangeTracker
            .Entries<Entity<Guid>>()
            .Where(e => e.Entity.DomainEvents.Any())
            .ToList();

        var domainEvents = entities
            .SelectMany(e => e.Entity.DomainEvents)
            .ToList();

        // 2. Clear events from entities (prevent re-processing)
        entities.ForEach(e => e.Entity.ClearDomainEvents());

        // 3. Convert domain events → OutboxMessages
        var outboxMessages = domainEvents.Select(evt => new OutboxMessage
        {
            Id = Guid.NewGuid(),
            Type = evt.GetType().AssemblyQualifiedName!,
            Content = JsonSerializer.Serialize(evt, evt.GetType()),
            OccurredOnUtc = DateTime.UtcNow,
        });

        // 4. Add to outbox table (same transaction as entity changes)
        await context.Set<OutboxMessage>().AddRangeAsync(outboxMessages, ct);

        return await base.SavingChangesAsync(eventData, result, ct);
    }
}
```

### OutboxProcessor

OutboxProcessor عبارة عن خدمة خلفية (BackgroundService) تستطلع جدول OutboxMessage كل 5 ثوانٍ للرسائل غير المعالجة.

<!-- Core.Infrastructure/Outbox/OutboxProcessor.cs — Simplified -->
<!-- highlight lines: 16, 17, 18, 19, 20, 31, 34 -->
```csharp
/// <summary>
/// Background service that polls the Outbox table for unprocessed messages
/// and publishes them via AstraFlow mediator. Runs every 5 seconds.
/// </summary>
public class OutboxProcessor : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            using var scope = _serviceScopeFactory.CreateScope();
            var dbContext = scope.ServiceProvider.GetRequiredService<OutboxDbContext>();
            var publisher = scope.ServiceProvider.GetRequiredService<IDomainEventPublisher>();

            // 1. Get unprocessed messages (batch of 20)
            var messages = await dbContext.OutboxMessages
                .Where(m => m.ProcessedOnUtc == null)
                .OrderBy(m => m.OccurredOnUtc)
                .Take(20)
                .ToListAsync(ct);

            foreach (var message in messages)
            {
                try
                {
                    // 2. Deserialize event
                    var type = Type.GetType(message.Type)!;
                    var domainEvent = (IDomainEvent)JsonSerializer
                        .Deserialize(message.Content, type)!;

                    // 3. Publish via AstraFlow mediator
                    await publisher.PublishAsync(domainEvent, ct);

                    // 4. Mark as processed
                    message.ProcessedOnUtc = DateTime.UtcNow;
                }
                catch (Exception ex)
                {
                    message.Error = ex.Message;
                    message.RetryCount++;
                }
            }

            await dbContext.SaveChangesAsync(ct);
            await Task.Delay(TimeSpan.FromSeconds(5), ct);
        }
    }
}
```

### وظيفة تنظيف الـ Outbox

تعمل وظيفة خلفية متكررة يومياً (عبر Hangfire مثلاً) لحذف رسائل الـ Outbox المعالجة الأقدم من 7 أيام.

<!-- OutboxCleanupJob.cs -->
```csharp
/// <summary>
/// Recurring job that deletes processed outbox messages older than 7 days.
/// Runs daily at 2:00 AM UTC via Hangfire.
/// </summary>
public class OutboxCleanupJob : RecurringJobBase
{
    public override string JobId => "outbox-cleanup";
    public override string CronExpression => "0 2 * * *"; // Daily at 2 AM

    public override async Task ExecuteAsync(CancellationToken ct)
    {
        var cutoff = DateTime.UtcNow.AddDays(-7);
        var deleted = await _dbContext.OutboxMessages
            .Where(m => m.ProcessedOnUtc != null && m.ProcessedOnUtc < cutoff)
            .ExecuteDeleteAsync(ct);

        _logger.LogInformation("Cleaned up {Count} outbox messages", deleted);
    }
}
```

## ملخص بنية Outbox

| Component | File | Responsibility |
| --- | --- | --- |
| OutboxMessage | Outbox/OutboxMessage.cs | Entity representing a persisted domain event |
| OutboxInterceptor | Outbox/OutboxInterceptor.cs | EF interceptor — captures events in same transaction |
| OutboxDbContext | Outbox/OutboxDbContext.cs | Dedicated DbContext for the outbox table |
| OutboxProcessor | Outbox/OutboxProcessor.cs | Background service — polls and publishes events |
| OutboxCleanupJob | Outbox/OutboxCleanupJob.cs | Hangfire recurring job — cleans processed messages |
| IDomainEventPublisher | Events/IDomainEventPublisher.cs | Abstraction for publishing domain events |
| ScripeDomainEventPublisher | Events/ScripeDomainEventPublisher.cs | In-process pub/sub via AstraFlow mediator |
| DomainEventNotification | Events/DomainEventNotification.cs | Wrapper to bridge IDomainEvent → INotification |

## إنشاء أحداث نطاق مخصصة

اتبع هذه الخطوات الـ 3 لإضافة حدث نطاق جديد في SCRIPE.

### Step 1: 1. تعريف الحدث

قم بإنشاء كائن ينفذ IDomainEvent في مجلد Domain/Events/ الخاص بالوحدة.

<!-- Identity.Domain/Events/AdminCreatedEvent.cs -->
```csharp
// 1. Define the event
public record AdminCreatedEvent(
    Guid AdminId,
    string Email,
    string TenantId
) : IDomainEvent;
```

### Step 2: 2. الإثارة من معالج الأوامر

استدعِ entity.RaiseDomainEvent() في معالج الأمر، ثم استدعِ SaveChangesAsync.

<!-- CreateAdminCommandHandler.cs -->
```csharp
// 2. Raise the event from entity/command handler
public class CreateAdminCommandHandler : ICommandHandler<CreateAdminCommand, Guid>
{
    public async Task<Result<Guid>> Handle(CreateAdminCommand command, CancellationToken ct)
    {
        var admin = new Admin { /* ... */ };
        await _repository.AddAsync(admin, ct);

        // Raise domain event
        admin.RaiseDomainEvent(new AdminCreatedEvent(
            admin.Id, admin.Email, admin.TenantId.ToString()
        ));

        await _repository.SaveChangesAsync(ct);
        // OutboxInterceptor captures the event automatically!
        return Result.Success(admin.Id);
    }
}
```

### Step 3: 3. إنشاء معالجات الحدث

نفّذ INotificationHandler<DomainEventNotification> للتفاعل مع الحدث.

<!-- SendWelcomeEmailOnAdminCreated.cs -->
```csharp
// 3. Handle the event (one or more handlers)
public class SendWelcomeEmailOnAdminCreated
    : INotificationHandler<DomainEventNotification>
{
    public async Task Handle(DomainEventNotification notification, CancellationToken ct)
    {
        if (notification.DomainEvent is not AdminCreatedEvent evt) return;

        await _emailService.SendAsync(new EmailMessage
        {
            To = evt.Email,
            Template = "welcome-admin",
            Variables = new { Name = evt.Email }
        });
    }
}
```

## ضمانات الموثوقية

| ✅ مع نمط الـ Outbox | ❌ بدون نمط الـ Outbox |
| --- | --- |
| ✅ Events persisted in same DB transaction as entity changes | ❌ Events published in-memory — lost if app crashes |
| ✅ Survives application crashes — events are in the database | ❌ No guarantee of delivery after SaveChanges |
| ✅ At-least-once delivery guaranteed | ❌ Race condition: DB saved but event publish fails |
| ✅ Automatic retry with configurable retry count | ❌ No retry mechanism for failed handlers |
| ✅ Cleanup job removes old processed messages | ❌ No auditing of which events were processed |
| ✅ Events processed in order (by OccurredOnUtc) | ❌ Order not guaranteed in async scenarios |

---

## See Also

- [نموذج النطاق (Domain Model)](../../technical-docs/02-architecture)
- [مسار CQRS](../../technical-docs/02-architecture)
- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)



---

# مسار CQRS

سلوكيات مسار وسيط SCRIPE: LoggingBehavior و ValidationBehavior و FeatureCheckBehavior و WebhookDispatchBehavior و CachingBehavior ونمط Result وخريطة الأوامر والاستعلامات.

يمر كل أمر واستعلام في SCRIPE عبر مسار وسيط قابل للضبط يضم خمسة سلوكيات مدمجة: LoggingBehavior و ValidationBehavior و FeatureCheckBehavior و WebhookDispatchBehavior و CachingBehavior. تتم إدارة الترتيب من appsettings أو متغيرات البيئة ويتم التحقق منه عند بدء التشغيل.

## نظرة عامة على المسار

الترتيب الافتراضي هو Logging -> Validation -> FeatureCheck -> WebhookDispatch -> Caching -> Handler. يعمل التحقق وبوابة الميزات قبل قراءة التخزين المؤقت، بينما يحدث إبطال التخزين المؤقت قبل إرسال الويبهوك بعد نجاح أوامر التعديل.

**AstraFlow mediator Pipeline — Request Lifecycle**

```mermaid
graph LR
    controller["Controller"]
    %% controller: API endpoint entry
    mediator(["ISender.Send()"])
    logging(["LoggingBehavior"])
    %% logging: Structured request logging
    validation{{"ValidationBehavior"}}
    %% validation: FluentValidation rules
    feature{{"FeatureCheckBehavior"}}
    %% feature: Edition feature gates
    webhook(["WebhookDispatchBehavior"])
    %% webhook: Post-handler webhook dispatch
    caching(["CachingBehavior"])
    %% caching: Cache hit/miss and post-handler invalidation
    handler(["Command/Query Handler"])
    %% handler: Business logic
    result(["Result<T>"])
    %% result: Success or error
    controller --> mediator
    mediator -->|"1st behavior"| logging
    logging -->|"2nd behavior"| validation
    validation -->|"if valid"| feature
    feature -->|"if enabled"| webhook
    webhook -->|"pre-handler pass"| caching
    caching -->|"cache miss / mutation"| handler
    handler --> result
```

## فصل الأوامر عن الاستعلامات

يقسم CQRS التطبيق إلى مسارين مميزين: الأوامر (تغيير الحالة وتمر بتحقق كامل) والاستعلامات (للقراءة وتُحسن بالأداء مع التخزين المؤقت).

| الأوامر (الكتابة) | الاستعلامات (القراءة) |
| --- | --- |
| ✅ Modify state (Create, Update, Delete) |  Read-only — never modify state |
| ✅ Return Result<T> with success value or error |  Return Result<T> with data or error |
| ✅ Validated by FluentValidation |  May use caching (CachingBehavior) |
| ✅ Trigger domain events |  No side effects |
| ✅ Invalidate caches |  May use IDataScopeService for tenant filtering |
| ✅ Logged with full request body |  Optimized with AsNoTracking() |
| ✅ Example: CreateAdminCommand, DeleteUserCommand |  Example: GetAdminsQuery, GetTenantByIdQuery |

## نمط النتيجة (Result Pattern)

تُرجع جميع المعالجات Result<T> بدلاً من رمي الاستثناءات للفشل المتوقع.

<!-- Core.Application/Common/Result.cs -->
```csharp
/// <summary>
/// Discriminated union for operation results.
/// Eliminates exceptions for expected failure cases.
/// </summary>
public class Result<T>
{
    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;
    public T Value { get; }           // Only valid when IsSuccess
    public AppError Error { get; }     // Only valid when IsFailure

    // Factory methods
    public static Result<T> Success(T value) => new(value);
    public static Result<T> Failure(AppError error) => new(error);

    // Implicit conversions
    public static implicit operator Result<T>(T value) => Success(value);
    public static implicit operator Result<T>(AppError error) => Failure(error);
}

/// <summary>
/// Structured error with code, message, and optional details.
/// </summary>
public record AppError(
    string Code,           // e.g., "Admin.NotFound"
    string Message,        // e.g., "Admin with ID {id} was not found"
    object? Details = null  // Optional additional context
);
```

<!-- Controller — Pattern matching on Result -->
```csharp
[HttpGet("{id}")]
public async Task<IActionResult> GetAdmin(string id)
{
    var result = await _sender.Send(new GetAdminByIdQuery(id));

    return result.IsSuccess
        ? Ok(result.Value)         // 200 with data
        : NotFound(new {            // 404 with error
            error = result.Error.Message
        });
}
```

## سلوك التحقق (ValidationBehavior)

يعمل ValidationBehavior مباشرة بعد التسجيل. يجمع كل مدققي IValidator<TRequest>، ويرجع أخطاء Result منظمة للطلبات غير الصالحة، ويمنعها من الوصول إلى المعالجات أو التخزين المؤقت.

<!-- Core.Application/Behaviors/ValidationBehavior.cs -->
<!-- highlight lines: 20, 21, 25, 26, 27, 28, 29, 32, 33, 34, 35, 38 -->
```csharp
/// <summary>
/// AstraFlow mediator pipeline behavior that runs FluentValidation validators
/// BEFORE the request handler executes.
/// If validation fails, returns Result.Failure without hitting the handler.
/// </summary>
public class ValidationBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly IEnumerable<IValidator<TRequest>> _validators;

    public ValidationBehavior(IEnumerable<IValidator<TRequest>> validators)
        => _validators = validators;

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        if (!_validators.Any())
            return await next(); // No validators registered

        var context = new ValidationContext<TRequest>(request);

        var failures = _validators
            .Select(v => v.Validate(context))
            .SelectMany(result => result.Errors)
            .Where(failure => failure != null)
            .ToList();

        if (failures.Any())
        {
            // Return validation error without executing handler
            var errors = failures.Select(f => new {
                Field = f.PropertyName,
                Message = f.ErrorMessage
            });
            throw new ValidationException(failures);
        }

        return await next(); // All valid — proceed to handler
    }
}
```

### أمثلة على أدوات التحقق

#### CreateAdminValidator

<!-- CreateAdminCommandValidator.cs -->
```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator(IAdminRepository repo)
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MustAsync(async (email, ct) =>
                !await repo.EmailExistsAsync(email, ct))
            .WithMessage("Email already in use");

        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("First name is required")
            .MaximumLength(100);

        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Must contain uppercase")
            .Matches("[a-z]").WithMessage("Must contain lowercase")
            .Matches("[0-9]").WithMessage("Must contain digit")
            .Matches("[^a-zA-Z0-9]").WithMessage("Must contain special char");
    }
}
```

#### AdminLoginValidator

<!-- AdminLoginCommandValidator.cs -->
```csharp
public class AdminLoginCommandValidator
    : AbstractValidator<AdminLoginCommand>
{
    public AdminLoginCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress();

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required");
    }
}
```

#### CreateTenantValidator

<!-- CreateTenantCommandValidator.cs -->
```csharp
public class CreateTenantCommandValidator
    : AbstractValidator<CreateTenantCommand>
{
    public CreateTenantCommandValidator(ITenantRepository repo)
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(200)
            .MustAsync(async (name, ct) =>
                !await repo.NameExistsAsync(name, ct))
            .WithMessage("Tenant name already exists");

        RuleFor(x => x.Slug)
            .NotEmpty()
            .Matches("^[a-z0-9-]+$")
            .WithMessage("Slug must be lowercase alphanumeric with dashes");
    }
}
```

## سلوك التسجيل (LoggingBehavior)

يسجل كل طلب AstraFlow mediator معرّف المستخدم، معرّف المستأجر، نوع الطلب، ووقت التنفيذ.

<!-- Core.Application/Behaviors/LoggingBehavior.cs -->
<!-- highlight lines: 28, 29, 30, 31, 32 -->
```csharp
/// <summary>
/// Pipeline behavior that logs every AstraFlow mediator request with timing.
/// Logs: request type, user ID, tenant ID, execution time, and outcome.
/// Warns if execution exceeds 500ms threshold.
/// </summary>
public class LoggingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        var userId = _currentUser.GetUserId();
        var tenantId = _currentUser.GetTenantId();

        _logger.LogInformation(
            "Handling {RequestName} | User: {UserId} | Tenant: {TenantId}",
            requestName, userId, tenantId);

        var stopwatch = Stopwatch.StartNew();
        var response = await next();
        stopwatch.Stop();

        var elapsed = stopwatch.ElapsedMilliseconds;

        if (elapsed > 500) // Slow request warning
        {
            _logger.LogWarning(
                "SLOW: {RequestName} took {ElapsedMs}ms | User: {UserId}",
                requestName, elapsed, userId);
        }
        else
        {
            _logger.LogInformation(
                "Completed {RequestName} in {ElapsedMs}ms",
                requestName, elapsed);
        }

        return response;
    }
}
```

## سلوك التخزين المؤقت (CachingBehavior)

يعترض CachingBehavior الاستعلامات التي تنفذ واجهة ICacheable ويفحص ذاكرة التخزين المؤقت أولاً.

<!-- Core.Application/Behaviors/CachingBehavior.cs -->
<!-- highlight lines: 18, 19, 22, 23, 33, 34, 35, 36 -->
```csharp
/// <summary>
/// Pipeline behavior that caches query results.
/// Queries opt-in by implementing ICacheable interface.
/// Supports both MemoryCache and Redis via ICacheService.
/// </summary>
public class CachingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : AstraFlow.Mediator.IRequest<TResponse>
{
    private readonly ICacheService _cache;

    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        // Only cache requests that implement ICacheable
        if (request is not ICacheable cacheable)
            return await next();

        var cacheKey = cacheable.CacheKey;
        var cached = await _cache.GetAsync<TResponse>(cacheKey, ct);

        if (cached is not null)
        {
            _logger.LogDebug("Cache HIT: {CacheKey}", cacheKey);
            return cached;
        }

        _logger.LogDebug("Cache MISS: {CacheKey}", cacheKey);
        var response = await next();

        await _cache.SetAsync(
            cacheKey,
            response,
            cacheable.CacheDuration ?? TimeSpan.FromMinutes(5),
            ct);

        return response;
    }
}

/// <summary>
/// Implement this interface on queries to enable caching.
/// </summary>
public interface ICacheable
{
    string CacheKey { get; }
    TimeSpan? CacheDuration => null; // Default: 5 minutes
}
```

## كتالوج الأوامر والاستعلامات

يدرج الجدول التالي كل أمر واستعلام ومُدقق مسجل في النظام.

| Category | Commands | Queries | Validators |
| --- | --- | --- | --- |
| Admin Management | Create, Update, Delete, SetActive, BulkActivate, BulkDeactivate, BulkDelete, ChangePassword, ResetPassword | GetAdmins, GetAdminById, GetCurrentAdmin, GetAdminRoles, MySecurityLog, MySessions | CreateAdminValidator, AssignRoleValidator |
| Admin Auth | Login, RefreshToken, Logout, UpdateProfile, ChangePassword, UploadAvatar, RemoveAvatar | GetCurrentAdmin | AdminLoginValidator |
| User Management | Update, Delete, SetActive, Unlock, BulkActivate, BulkDeactivate, BulkDelete, BulkAll variants | GetUsers, GetUserById, GetCurrentUser | RegisterUserValidator, UserLoginValidator |
| User Auth | Login, Register, ExternalLogin, RefreshToken, Logout, VerifyEmail, VerifyPhone, SendVerification, RequestPasswordReset, ResetPassword | GetCurrentUser | — |
| 2FA (Admin & User) | Enable2FA, Confirm2FA, Disable2FA, RegenerateBackupCodes | — (part of auth flow) | — |
| Roles | Create, Update, Delete, AssignPermissions, Clone, SyncScopes | GetRoles, GetRoleById, GetRolePermissions, MyTenantRoles, MyTenantAvailablePermissions | CreateRoleValidator |
| Tenants | Create, Update, Delete, UpdateSettings, UpdateMySettings | GetTenants, GetById, Hierarchy, Children, MyChildren, Settings, Stats, Admins, Roles, Permissions | CreateTenantValidator |
| Permissions | — (seeded at startup) | GetAll, GetMyPermissions, GetById, GetCategories, AvailableForTenantCreation | — |
| Menus | Create, Update, Delete, Reorder, SetRoleVisibility, SetTenantOverride | GetAllMenuItems, GetMyMenu, GetMyOverrides | — |
| Impersonation | Impersonate, StopImpersonation, TransferAdmin, TransferProtection | — | — |
| Emails | SendManual, SendBulk, Cancel, Resend | EmailQueries (list, stats), SearchRecipients | SendManualEmailValidator |
| Webhooks | Subscribe, Update, Delete, Test | GetSubscriptions | — |
| Notifications | Send (via service), MarkAsRead, MarkAllAsRead, Delete | GetNotifications, GetUnreadCount, SearchTargets | — |
| Message Templates | Create, Update, Delete | GetAll, GetById, Preview, Render | CreateValidator, UpdateValidator |
| Dashboard | — (read-only) | Summary, LoginActivity, RecentChanges, EventDistribution, SecurityEvents, TopBlockedIPs | — |
| Dashboard Export | ExportOverview, ExportAnalytics, ExportSecurity | — | — |
| RecycleBin | Restore, Purge | GetDeletedItems | — |
| Audit | — (auto-captured) | Search, Export | — |

## تسجيل المسار

يتم تسجيل سلوكيات المسار في AddCoreApplication() بترتيب التنفيذ.

<!-- Core.Application/DependencyInjection.cs -->
<!-- highlight lines: 4, 5, 8, 9, 12, 15, 16 -->
```csharp
public static IServiceCollection AddCoreApplication(
    this IServiceCollection services,
    IConfiguration? configuration = null,
    params Type[] handlerAssemblyMarkerTypes)
{
    var mediatorOptions = configuration?
        .GetSection(MediatorOptions.SectionName)
        .Get<MediatorOptions>() ?? new MediatorOptions();

    services.AddScripeMediator(
        validateRequestCoverage: mediatorOptions.ValidateRequestHandlerCoverage,
        assemblyMarkerTypes: handlerAssemblyMarkerTypes);

    RegisterConfiguredPipelineBehaviors(services, mediatorOptions);

    foreach (var markerType in handlerAssemblyMarkerTypes)
        services.AddValidatorsFromAssemblyContaining(markerType);

    return services;
}
```

> [!TIP]
> يرفض التحقق الآمن الافتراضي أي ترتيب يجعل Caching يعمل قبل Validation أو FeatureCheck. لا تعطل Mediator__EnforceSecurityPipelineOrder إلا إذا كنت تتحمل المخاطر بالكامل.

---

## See Also

- [نمط CQRS](../../technical-docs/02-architecture)
- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)
- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)



---

# حقن التبعيات (Dependency Injection)

تدفق تسجيل Program.cs، نمط DI للوحدة، اكتشاف الخدمة، خرائط الخدمة الأساسية، وقواعد فترة الحياة.

تستخدم SCRIPE حاوية DI المدمجة في .NET بنمط تسجيل مهيكل. ينسق Program.cs جميع التسجيلات.

## بنية تسجيل الـ DI

يتبع Program.cs ترتيب تسجيل صارم من 4 مراحل: (1) البنية التحتية الأساسية. (2) CORS وقيود الطلبات. (3) الوحدات. (4) طبقة التطبيق مع AstraFlow mediator.

**Dependency Injection Registration Flow**

```mermaid
graph TD
    program(["Program.cs"])
    %% program: Entry point — orchestrates all registrations
    core-infra(["AddCoreInfrastructure()"])
    %% core-infra: Core services: cache, blob, audit, etc.
    core-app(["AddCoreApplication()"])
    %% core-app: AstraFlow mediator, behaviors, validators
    identity(["AddIdentityModule()"])
    %% identity: Repositories, services, DbContext
    cors["AddCorsConfiguration()"]
    rate["AddRateLimitingConfiguration()"]
    bg{{"AddBackgroundJobsConfiguration()"}}
    signalr["AddSignalRConfiguration()"]
    program -->|"1st"| core-infra
    program --> cors
    program --> rate
    program -->|"Module"| identity
    program -->|"after modules"| core-app
    program --> bg
    program --> signalr
```

## نمط تسجيل الوحدات

تعرض كل وحدة طريقة امتداد AddXxxModule() لتسجيل كافة خدماتها. يتحكم متغير البيئة MODULE_NAME في الوحدات التي يتم تحميلها.

<!-- Program.cs — Module Registration Pattern -->
<!-- highlight lines: 4, 5, 6, 17, 18, 19, 20 -->
```csharp
var builder = WebApplication.CreateBuilder(args);

// ─── Environment Detection ─────────────────────────────
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "";
var isMonolith = string.IsNullOrEmpty(moduleName);
var isGateway = moduleName.Equals("Gateway", StringComparison.OrdinalIgnoreCase);

// ─── Core Infrastructure (always registered) ───────────
builder.Services.AddInfrastructureServices(builder.Configuration);
builder.Services.AddCorsConfiguration(builder.Configuration);
builder.Services.AddRateLimitingConfiguration();
builder.Services.AddCoreInfrastructure(builder.Configuration);

// ─── Module Registration (conditional) ──────────────────
var mediatorAssemblies = new List<Type>();

if (isMonolith || moduleName == "Identity")
{
    mediatorAssemblies.Add(typeof(Identity.Application.DependencyInjection));
    builder.Services.AddIdentityModule(builder.Configuration);
}

// Future modules follow same pattern:
// if (isMonolith || moduleName == "Inventory")
// {
//     mediatorAssemblies.Add(typeof(Inventory.Application.DependencyInjection));
//     builder.Services.AddInventoryModule(builder.Configuration);
// }

// ─── Application Layer (needs all module assemblies) ────
builder.Services.AddCoreApplication(mediatorAssemblies.ToArray());
```

> [!NOTE]
> في وضع (Monolith)، يتم تحميل جميع الوحدات. في وضع (Microservice)، تعمل كل وحدة كعملية مستقلة.

## مزود ميزات وحدات التحكم

يصفي ModuleControllerFeatureProvider وحدات التحكم المحملة عند بدء التشغيل بناءً على وضع النشر.

<!-- ModuleControllerFeatureProvider.cs -->
<!-- highlight lines: 16, 17, 19, 20 -->
```csharp
/// <summary>
/// Custom controller feature provider that filters controllers
/// based on the MODULE_NAME environment variable.
/// In monolith mode: all controllers are loaded.
/// In microservice mode: only controllers with matching [BelongsToModule] are loaded.
/// </summary>
public class ModuleControllerFeatureProvider : ControllerFeatureProvider
{
    private readonly string? _moduleName;

    protected override bool IsController(TypeInfo typeInfo)
    {
        if (!base.IsController(typeInfo))
            return false;

        if (string.IsNullOrEmpty(_moduleName))
            return true; // Monolith: load all

        var attr = typeInfo.GetCustomAttribute<BelongsToModuleAttribute>();
        return attr?.ModuleName == _moduleName;
    }
}

/// <summary>
/// Attribute to tag controllers with their owning module.
/// </summary>
[AttributeUsage(AttributeTargets.Class)]
public class BelongsToModuleAttribute : Attribute
{
    public string ModuleName { get; }
    public BelongsToModuleAttribute(string moduleName)
        => ModuleName = moduleName;
}

// Usage on controllers:
// [BelongsToModule("Identity")]
// public class AdminsController : ControllerBase { }
```

## اكتشاف الخدمات

في وضع الخدمات المصغرة، تحتاج الخدمات إلى اكتشاف عناوين الـ URL لبعضها البعض. تستخدم SCRIPE الاكتشاف القائم على التكوين.

<!-- ConfigServiceDiscovery.cs -->
```csharp
/// <summary>
/// Discovers service URLs from appsettings.json configuration.
/// Used in microservice mode to route requests between services.
/// </summary>
public class ConfigServiceDiscovery : IServiceDiscovery
{
    private readonly ServiceDiscoveryOptions _options;

    public Task<string> GetServiceUrlAsync(string serviceName)
    {
        if (_options.Services.TryGetValue(serviceName, out var url))
            return Task.FromResult(url);

        throw new InvalidOperationException(
            $"Service '{serviceName}' not registered in ServiceDiscovery config");
    }
}

/// <summary>
/// Configuration for service discovery.
/// </summary>
public class ServiceDiscoveryOptions
{
    public const string SectionName = "ServiceDiscovery";
    public Dictionary<string, string> Services { get; set; } = new();
}
```

<!-- appsettings.json — Service Discovery -->
```json
{
  "ServiceDiscovery": {
    "Services": {
      "Identity": "https://identity-service:5001",
      "Inventory": "https://inventory-service:5002",
      "Gateway": "https://gateway:5000"
    }
  }
}
```

## خدمات البنية التحتية الأساسية

يتم تسجيل الخدمات التالية عبر AddCoreInfrastructure() وهي متاحة لجميع الوحدات.

| Interface | Implementation | Lifetime | Purpose |
| --- | --- | --- | --- |
| ICacheService | MemoryCacheService | Singleton | In-memory caching (default) |
| ICacheService | RedisCacheService | Singleton | Distributed caching (production) |
| IBlobStorage | LocalBlobStorage | Singleton | Local file system storage |
| IBlobStorage | AzureBlobStorage | Singleton | Azure Blob Storage |
| IBlobStorage | AwsS3BlobStorage | Singleton | AWS S3 storage |
| IBlobStorage | MinIOBlobStorage | Singleton | MinIO self-hosted storage |
| IAuditService | AuditService | Scoped | Audit log creation and streaming |
| INotificationService | NotificationService | Scoped | Real-time notifications via SignalR |
| IEmailSender | SmtpEmailSender | Scoped | SMTP email sending |
| IEmailSender | DevEmailSender | Scoped | Development: logs emails to console |
| IEmailQueue | EmailQueue | Singleton | In-memory Channel<T> queue |
| IEmailQueue | HangfireEmailQueue | Singleton | Persistent Hangfire queue |
| IFileService | FileService | Scoped | General file management |
| IImageService | ImageService | Scoped | Image resize, validate, process |
| IDownloadService | DownloadService | Scoped | Resumable downloads with Range/ETag |
| IUploadService | UploadService | Scoped | File upload with validation |
| IExportService | CsvExportService | Scoped | CSV data export |
| IExportService | ExcelExportService | Scoped | Excel data export |
| IExportService | PdfExportService | Scoped | PDF data export |
| IWebhookService | WebhookService | Scoped | Webhook event delivery |
| IBackgroundJobService | HangfireBackgroundJobService | Scoped | Enqueue/schedule background jobs |
| IFeatureFlagService | FeatureFlagService | Scoped | Feature flag evaluation |
| IIdEncryptionService | IdEncryptionService | Singleton | External ID obfuscation |
| IDataScopeService | DataScopeService | Scoped | Tenant data scoping |
| ICurrentUser | CurrentUserService | Scoped | JWT claims extraction |

## خدمات وحدة الهوية (Identity Module)

تقوم وحدة الهوية بتسجيل 24 واجهة مستودع و10 واجهات خدمات.

| Interface | Implementation | Purpose |
| --- | --- | --- |
| IAdminRepository | AdminRepository | Admin CRUD operations |
| IUserRepository | UserRepository | User CRUD operations |
| IRoleRepository | RoleRepository | Role management |
| IPermissionRepository | PermissionRepository | Permission queries |
| ITenantRepository | TenantRepository | Tenant CRUD + hierarchy |
| IMenuItemRepository | MenuItemRepository | Menu tree operations |
| IRefreshTokenRepository | RefreshTokenRepository | JWT refresh token storage |
| IOtpCodeRepository | OtpCodeRepository | One-time password codes |
| IRolePermissionRepository | RolePermissionRepository | Role-permission mappings |
| IRoleMenuItemRepository | RoleMenuItemRepository | Role-menu visibility |
| ITenantPermissionRepository | TenantPermissionRepository | Tenant permission overrides |
| ITenantMenuOverrideRepository | TenantMenuOverrideRepository | Tenant menu overrides |
| IRecycleBinRepository | RecycleBinRepository | Soft-deleted entity operations |
| IMessageTemplateRepository | MessageTemplateRepository | Email/notification templates |
| ISentEmailLogRepository | SentEmailLogRepository | Email delivery logs |
| IWebhookRepository | WebhookRepository | Webhook subscriptions |
| IJwtService | JwtService | JWT token generation & validation |
| IOtpService | OtpService | OTP code generation & verification |
| ITfaService | TfaService | Two-factor authentication |
| IExternalAuthService | ExternalAuthService | Google/Facebook/Apple/MS auth |
| IAdminSecurityService | AdminSecurityService | Admin protection & transfer |
| ITenantGuardianService | TenantGuardianService | Tenant hierarchy validation |
| ITenantQuotaService | TenantQuotaService | Tenant resource quotas |
| ITenantPasswordValidator | TenantPasswordValidator | Tenant-level password policies |

## قواعد فترة حياة الخدمة (Service Lifetimes)

| فترة حياة Singleton | فترة حياة Scoped |
| --- | --- |
| ✅ One instance for entire application lifetime |  One instance per HTTP request |
| ✅ Use for: cache, blob storage, encryption, queues |  Use for: repositories, DbContext, current user |
| ✅ Must be thread-safe |  Automatically disposed at end of request |
| ✅ Cannot inject Scoped services |  Can inject other Scoped and Singleton services |
| ✅ Example: ICacheService, IBlobStorage, IIdEncryptionService |  Example: IAdminRepository, ICurrentUser, IAuditService |

## تكوين بوابة YARP

عند تعيين MODULE_NAME=Gateway، يعمل التطبيق كبوابة عكسية (YARP).

<!-- GatewayConfiguration.cs — YARP Reverse Proxy -->
```csharp
/// <summary>
/// Configures YARP (Yet Another Reverse Proxy) for the API Gateway.
/// Routes requests to appropriate microservices based on path prefix.
/// Only active when MODULE_NAME=Gateway.
/// </summary>
public static class GatewayConfiguration
{
    public static IServiceCollection AddGatewayConfiguration(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddReverseProxy()
            .LoadFromConfig(configuration.GetSection("ReverseProxy"));

        return services;
    }

    public static WebApplication UseGatewayConfiguration(
        this WebApplication app)
    {
        app.MapReverseProxy();
        return app;
    }
}
```

<!-- appsettings.json — YARP Route Configuration -->
```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/v1/auth/{**catch-all}" }
      },
      "admin-route": {
        "ClusterId": "identity-cluster",
        "Match": { "Path": "/api/v1/admins/{**catch-all}" }
      }
    },
    "Clusters": {
      "identity-cluster": {
        "Destinations": {
          "destination1": {
            "Address": "https://identity-service:5001"
          }
        }
      }
    }
  }
}
```

## أفضل الممارسات في حقن التبعيات

1. Register interfaces in Domain/Application layers, implementations in Infrastructure
2. Use Scoped lifetime for anything that accesses DbContext or HttpContext
3. Use Singleton lifetime for stateless or thread-safe services only
4. Never inject Scoped services into Singleton services (captive dependency)
5. Use IServiceScopeFactory in Singleton services that need Scoped dependencies
6. Keep DependencyInjection.cs in each module as the single registration point
7. Use MODULE_NAME environment variable to control which modules are loaded
8. Register AstraFlow mediator assemblies from each active module for handler discovery
9. Use [BelongsToModule] on every controller for microservice compatibility
10. Test DI registration at startup to catch missing dependencies early

> [!TIP]
> تحدث التبعية المقيدة (Captive Dependency) عندما تقوم خدمة Singleton بحقن خدمة Scoped. استخدم IServiceScopeFactory لتجنب ذلك.

---

## See Also

- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [مسار CQRS](../../technical-docs/02-architecture)
- [نموذج النطاق (Domain Model)](../../technical-docs/02-architecture)



---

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



---

# تعدد المستأجرين (Multi-Tenancy)

عزل البيانات على مستوى الصفوف، المستأجرون الهرميون، إعدادات خاصة بكل مستأجر، وبنية النطاق.

تدعم SCRIPE تعدد المستأجرين بالكامل مع عزل البيانات على مستوى الصفوف باستخدام فلاتر استعلام EF Core العامة.

## البنية التحتية

**Multi-Tenant Data Isolation**

```mermaid
graph TD
    req["Incoming Request"]
    jwt(["Extract TenantId from JWT"])
    filter{{"EF Core Global Query Filter"}}
    db(["SELECT * WHERE TenantId = @tid"])
    req --> jwt
    jwt --> filter
    filter --> db
```

| Isolation Level | Implementation | Use Case |
| --- | --- | --- |
| Row-Level (Current) | EF Core Global Query Filters on TenantId | Single database, all tenants share tables |
| Schema-Level (Planned) | Separate schema per tenant | Higher isolation, same database |
| Database-Level (Planned) | Separate database per tenant | Maximum isolation, regulatory compliance |

## هرمية المستأجرين

يشكل المستأجرون بنية شجرية. يحتوي كل مستأجر على مستوى هرمي ومسار هرمي.

<!-- Tenant.cs  Hierarchy Fields -->
<!-- highlight lines: 9, 11, 14 -->
```csharp
public class Tenant : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Name { get; set; } = null!;

    [Required] [MaxLength(50)]
    public string Code { get; set; } = null!;

    public Guid? ParentTenantId { get; set; }     // Self-ref FK †’ tree

    public int HierarchyLevel { get; set; }        // 0 = root, 1 = child, 2 = grandchild...

    [MaxLength(500)]
    public string HierarchyPath { get; set; } = "/"; // Materialized path: "/root-id/child-id/"

    // Navigation
    public virtual Tenant? ParentTenant { get; set; }
    public virtual ICollection<Tenant> ChildTenants { get; set; } = [];
    public virtual TenantSettings? Settings { get; set; }
}
```

**Tenant Hierarchy Example**

```mermaid
graph TD
    root["ACME Corp (Level 0)"]
    branch1{{"Cairo Branch (Level 1)"}}
    branch2{{"Dubai Branch (Level 1)"}}
    dept1(["HR Department (Level 2)"])
    dept2(["Finance Dept (Level 2)"])
    root -->|"ParentTenantId"| branch1
    root -->|"ParentTenantId"| branch2
    branch1 --> dept1
    branch1 --> dept2
```

## ميزات المستأجر

### shield عزل البيانات

عزل مستوى الصف عبر فلاتر الاستعلام.

### settings إعدادات لكل مستأجر

كل مستأجر لديه تكوين مستقل للحصص، السياسات الأمنية، والعلامة التجارية.

### image العلامة التجارية المخصصة

رفع شعار المستأجر وتخصيص الألوان والأسماء.

### users نطاق المستخدمين

ينتمي المستخدمون لمستأجر واحد، ويرى مسؤولو المستأجر مستخدميهم فقط.

### key نطاق الأدوار

يتم تحديد نطاق الأدوار للمستأجرين.

### database نطاق البيانات

جميع بيانات الأعمال محددة النطاق تلقائياً للمستأجر.

## إعدادات المستأجر

كل مستأجر يملك كيان TenantSettings يحتوي على 4 مجموعات تكوين.

#### Quota Settings

```csharp
// TenantSettings.cs  Quota Group
public int MaxAdmins { get; set; } = -1;       // -1 = unlimited
public int MaxRoles { get; set; } = -1;
public int MaxSubTenants { get; set; } = -1;
```

#### Security Policy

```csharp
// TenantSettings.cs  Per-Tenant Password Policy
public int MinPasswordLength { get; set; } = 8;
public bool RequireUppercase { get; set; } = true;
public bool RequireNumber { get; set; } = true;
public bool RequireSpecialCharacter { get; set; } = true;
public int PasswordExpiryDays { get; set; } = 90;  // 0 = never

// Lockout Policy
public int LockoutThreshold { get; set; } = 5;     // Failed attempts
public int LockoutDurationMinutes { get; set; } = 30;

// Two-Factor Auth
public bool Require2FA { get; set; } = false;
```

#### Audit Config

```csharp
// TenantSettings.cs  Audit Configuration
public int AuditRetentionDays { get; set; } = 365;  // 0 = forever
public bool AuditEnabled { get; set; } = true;
```

#### Branding

```csharp
// TenantSettings.cs  Custom Branding
public string? LogoUrl { get; set; }           // Tenant logo path
public string? PrimaryColor { get; set; }      // Hex color code
public string? CompanyName { get; set; }       // Display name
```

## الإنشاء التلقائي للأدوار

عند إنشاء مستأجر جديد، ينشئ النظام تلقائياً دوري Super Admin ودور افتراضي (Default).

| Auto-Created Role | Properties | Permissions |
| --- | --- | --- |
| {CODE}_SUPER_ADMIN | IsTenantSuperAdmin=true, IsPermissionLocked=true, IsDeletable=false, Priority=0 | All permissions granted to the tenant |
| {CODE}_DEFAULT | IsDefaultRole=true, IsDeletable=true, Priority=100 | Basic read-only permissions |

## حماية الحذف المتتالي (Cascade Delete)

حذف مستأجر عملية خطيرة. يتم توفير نقطة نهاية لحساب التابعين الذين سيتأثرون بالحذف.

> [!WARNING]
> حذف مستأجر عملية خطيرة. يتم توفير نقطة نهاية لحساب التابعين الذين سيتأثرون بالحذف.

## وراثة الصلاحيات

عند إنشاء مستأجر فرعي، لا يمكن للمستأجر الأصل إلا منح الصلاحيات التي يمتلكها بالفعل.

**Permission Inheritance Flow**

```mermaid
graph TD
    parent(["Parent Tenant (100 permissions)"])
    grant{{"Admin grants 60 permissions to child"}}
    child(["Child Tenant (max 60 permissions)"])
    grant2{{"Child grants 30 to grandchild"}}
    grandchild(["Grandchild (max 30 permissions)"])
    parent --> grant
    grant --> child
    child --> grant2
    grant2 --> grandchild
```

## نقاط نهاية CRUD

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | [Paginated list with search, sorting] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | [Full tenant detail with settings] | tenants.view | -- |
| `POST` | `/api/v1/tenants` | [Create tenant (auto-creates 2 roles)] | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | [Update name, code, description] | tenants.edit | -- |
| `DELETE` | `/api/v1/tenants/{id}` | [Soft-delete (cascade requires tenants.cascade_delete)] | tenants.delete | -- |
| `PUT` | `/api/v1/tenants/{id}/logo` | [Upload tenant branding logo] | tenants.edit | -- |

## نقاط نهاية الهرمية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | [Full tree structure with levels] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | [Direct children of current user's tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-tenant-and-children` | [Current tenant + children (for admin transfer dialog)] | JWT | -- |
| `GET` | `/api/v1/tenants/{id}/children` | [Sub-tenants tab drill-down] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/descendant-count` | [Cascade delete warning count] | tenants.delete | -- |

## نقاط نهاية الإعدادات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/my-settings` | [Get current user's tenant settings] | JWT | -- |
| `PUT` | `/api/v1/tenants/my-settings` | [Update own tenant settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/settings` | [Admin view of any tenant's settings] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | [Admin update of any tenant's settings] | tenants.settings | -- |
| `GET` | `/api/v1/tenants/{id}/stats` | [Dashboard KPI statistics per tenant] | tenants.view | -- |

## نقاط نهاية الصلاحيات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/creation-permissions` | [Available permissions for new tenant (filtered by parent)] | tenants.create | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | [Permission pool for role assignment] | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/permissions` | [Update tenant's permission pool] | tenants.settings | -- |

## نقاط نهاية الغوص في التفاصيل

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/admins` | [List admins in this tenant] | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | [List roles in this tenant] | tenants.view | -- |

> [!TIP]
> يتم تقديم شعارات المستأجر عبر البرمجيات الوسيطة للملفات الثابتة.

## إدارة النطاقات

يمكن أن يمتلك كل مستأجر نطاقات متعددة — نطاق فرعي يتم إنشاؤه تلقائياً عند إنشاء المستأجر، بالإضافة إلى نطاقات مخصصة اختيارية يضيفها المسؤولون. يدعم النظام التحقق من النطاق عبر DNS لإثبات ملكية النطاقات المخصصة قبل تفعيلها. جميع إعدادات النطاق قابلة للتكوين بالكامل عبر appsettings.json، مما يتيح إعادة تسمية العلامة التجارية بسلاسة وإعدادات النشر المتعددة.

### أنواع النطاقات

| Type | Created By | Example | Deletable | Auto-Verified |
| --- | --- | --- | --- | --- |
| auto | System (on tenant creation) | {code}.{PlatformDomain} | No | Yes |
| custom | Admin (via API/UI) |  | Yes | No — requires DNS verification |

### بنية حل النطاق

عند وصول طلب، يحل النظام المستأجر عبر البحث عن اسم المضيف في جدول TenantDomain. النطاقات المُنشأة تلقائياً (مثل sofa.scripe.org) تكون دائماً موثقة وتُحل فوراً. أما النطاقات المخصصة فيجب أن تجتاز التحقق عبر DNS أولاً. تتوفر آلية احتياطية باستخدام معامل الاستعلام ?code= لبيئات التطوير التي لا يتوفر فيها DNS.

**Domain Resolution Flow**

```mermaid
graph TD
    req["Incoming Request"]
    host(["Extract Host Header / ?domain="])
    lookup{{"Lookup TenantDomain by FQDN"}}
    found(["Domain Found & Verified?"])
    resolve(["Resolve Tenant → Set TenantId"])
    fallback["Fallback: ?code=CODE"]
    req --> host
    host --> lookup
    lookup --> found
    found -->|"Yes"| resolve
    found -->|"No"| fallback
```

### تدفق التحقق عبر DNS

تتطلب النطاقات المخصصة التحقق عبر DNS لإثبات الملكية. عند إضافة نطاق مخصص، ينشئ النظام رمز تحقق فريد. يقوم المسؤول بعد ذلك بتكوين سجلين DNS: سجل CNAME يوجه النطاق إلى CnameTarget الخاص بالمنصة، وسجل TXT على {VerificationPrefix}.{domain} يحتوي على رمز التحقق. بعد الإعداد، يؤدي النقر على 'تحقق' إلى بحث DNS لتأكيد وجود كلا السجلين.

**Custom Domain Verification Flow**

```mermaid
graph TD
    add["Admin adds custom domain"]
    token(["System generates verification token"])
    dns{{"Admin configures DNS records"}}
    cname(["CNAME: domain → {CnameTarget}"])
    txt(["TXT: {VerificationPrefix}.{domain}"])
    verify(["Click 'Verify' → DNS lookup"])
    add --> token
    token --> dns
    dns --> cname
    dns --> txt
    cname --> verify
    txt --> verify
```

> [!NOTE]
> التحقق عبر DNS حالياً عملية يقودها المسؤول من واجهة المستخدم عبر النقر على 'تحقق' لبدء الفحص. الواجهة الخلفية جاهزة للتكامل الكامل مع حل DNS. النطاقات المُنشأة تلقائياً تتخطى التحقق تماماً — فهي موثوقة دائماً.

### نطاق المنصة القابل للتكوين

كل قيمة متعلقة بالنطاق قابلة للتكوين عبر قسم Tenancy في appsettings.json. هذا يعني أنه يمكنك إعادة تسمية المنصة بالكامل — تغيير النطاق الأساسي وهدف CNAME وبادئة التحقق وبادئة الرمز — عن طريق تحرير كتلة تكوين واحدة. لا حاجة لتغيير الكود. تحقن الواجهة الخلفية TenancySettings عبر IOptions<T>، وتتلقى الواجهة الأمامية هدف CNAME وبادئة التحقق من استجابة API GET /domains.

<!-- appsettings.json — Tenancy Section -->
<!-- highlight lines: 4, 5, 6, 7 -->
```json
// All domain-related values are configurable — zero hardcoded strings.
// Change these when rebranding or deploying to a different domain.
{
  "Tenancy": {
    "PlatformDomain": "scripe.org",       // Auto-subdomains: {code}.scripe.org
    "CnameTarget": "admin.scripe.org",      // DNS instruction: CNAME → this
    "VerificationPrefix": "_scr-verify",// TXT record: _scr-verify.{domain}
    "TokenPrefix": "scr_"                 // Token format: scr_base64...
  }
}
```

<!-- TenancySettings.cs — Configuration POCO -->
<!-- highlight lines: 5, 6, 7, 8 -->
```csharp
public sealed class TenancySettings
{
    public const string SectionName = "Tenancy";

    public string PlatformDomain { get; init; } = "scripe.org";
    public string CnameTarget { get; init; } = "admin.scripe.org";
    public string VerificationPrefix { get; init; } = "_scr-verify";
    public string TokenPrefix { get; init; } = "scr_";
}
```

| Setting | Purpose | Default | Example Override |
| --- | --- | --- | --- |
| PlatformDomain | Base domain for auto-generated tenant subdomains | scripe.org | myapp.io |
| CnameTarget | Target shown in DNS CNAME instructions |  |  |
| VerificationPrefix | TXT record hostname prefix for domain ownership verification | _scr-verify | _myapp-verify |
| TokenPrefix | Prefix for verification token strings | scr_ | ma_ |

> [!TIP]
> للنشر على نطاق مختلف تماماً (مثل myplatform.io بدلاً من scripe.org)، ببساطة حدّث القيم الأربع في appsettings.json. جميع النطاقات الفرعية المُنشأة تلقائياً وتعليمات DNS ورموز التحقق ستستخدم القيم الجديدة تلقائياً.

### نقاط نهاية API للنطاقات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all domains + cnameTarget + verificationPrefix] | tenants.view | -- |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain (requires feature: Tenancy.CustomDomain.Enabled)] | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains cannot be removed)] | tenants.update | -- |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification for a custom domain] | tenants.update | -- |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set a domain as the tenant's primary domain] | tenants.update | -- |

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-features)
- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)



---

# الأدوار والصلاحيات (RBAC)

نظام التحكم بالوصول مع تجاوز النطاق، تقييد الحقول، منع تصعيد الامتيازات، والأدوار المخصصة للمستأجرين.

تنفذ SCRIPE نظاماً شاملاً للتحكم في الوصول المعتمد على الأدوار (RBAC) مع فئات، وتجاوز نطاق، وقيود مستوى الحقول، وتخصيص للمستأجرين.

## هرمية الصلاحيات

**Permission Hierarchy**

```mermaid
graph TD
    super["Super Admin (Full Access)"]
    admin{{"Tenant Admin"}}
    manager(["Manager Roles"])
    user["Regular User Roles"]
    super -->|"Can create"| admin
    admin -->|"Can assign"| manager
    manager -->|"Can manage"| user
```

## نظام الصلاحيات

تُنظم الصلاحيات في فئات، تتبع اصطلاح التسمية: {resource}.{action}.

| Permission Category | Permissions | Format |
| --- | --- | --- |
| Admin Management | Create, Read, Update, Delete, Block, Impersonate | admin.create, admin.read, ... |
| User Management | Create, Read, Update, Delete, Block | users.create, users.read, ... |
| Role Management | Create, Read, Update, Delete, Assign Permissions | roles.create, roles.assign, ... |
| Tenant Management | Create, Read, Update, Delete, Settings, Cascade Delete | tenants.create, tenants.cascade_delete, ... |
| Audit Logs | Read, Export, Stream | audit.read, audit.export, ... |
| Dashboard | View Stats, View Charts, View Feed | dashboard.stats, dashboard.charts, ... |
| Menus | Create, Read, Update, Delete, Reorder | menus.create, menus.reorder, ... |
| Notifications | Read, Create, Settings | notifications.read, notifications.settings, ... |
| Settings | Read, Update, Reset | settings.read, settings.update, ... |
| Recycle Bin | Read, Restore, Purge | recycleBin.read, recycleBin.restore, ... |

## تجاوز النطاق (التحكم في الوصول للبيانات)

يتحكم في مقدار البيانات التي يمكن للدور الوصول إليها بناءً على تجاوز نطاق الصلاحية (Scope Override).

<!-- RolePermission.cs  Scope Override & Restricted Fields -->
<!-- highlight lines: 7, 8, 11, 12 -->
```csharp
public class RolePermission : AuditableEntity<Guid>
{
    public Guid RoleId { get; set; }
    public Guid PermissionId { get; set; }

    // Override the permission's default scope for THIS role
    [MaxLength(50)]
    public string? ScopeOverride { get; set; }

    // JSON array of field names hidden for this role
    [MaxLength(2000)]
    public string? RestrictedFieldsJson { get; set; }
    // Example: ["salary", "ssn", "bankAccount"]

    // Navigation
    public virtual Role Role { get; set; } = null!;
    public virtual Permission Permission { get; set; } = null!;
}
```

| Scope Value | Data Access | Use Case |
| --- | --- | --- |
| all | All data across all tenants in hierarchy | Super admin, global reports |
| own_site_children | Data from own tenant + all child tenants | Branch manager overseeing sub-branches |
| own_site | Data from own tenant only | Default for most tenant admins |
| own | Only data created by the current user | Team lead seeing only their entries |

> [!NOTE]
> يتحكم في مقدار البيانات التي يمكن للدور الوصول إليها بناءً على تجاوز نطاق الصلاحية (Scope Override).

## مسار التفويض (Authorization Pipeline)

يتم إنشاء سياسات التفويض ديناميكياً وتقوم خدمة PermissionChecker بحل النطاق الفعلي.

<!-- Authorization Attributes -->
<!-- highlight lines: 3, 4, 5 -->
```csharp
// 4 Authorization Attributes

// 1. Permission-based (with optional scope requirement)
[PermissionRequired("admins.view")]           // Any scope
[PermissionRequired("admins.view", "all")]    // Must have scope "all"

// 2. Admin JWT only
[AdminOnly]

// 3. User JWT only
[UserOnly]

// 4. Either admin or user
[Authenticated]
```

**Permission Resolution Flow**

```mermaid
graph LR
    req["Request"]
    policy(["DynamicPermissionPolicyProvider"])
    handler{{"PermissionAuthorizationHandler"}}
    checker(["PermissionChecker"])
    tenant(["ITenantHierarchyService"])
    result["Allow / Deny"]
    req -->|"[PermissionRequired]"| policy
    policy -->|"Creates policy"| handler
    handler -->|"HasPermission?"| checker
    checker -->|"CanAccessTenant?"| tenant
    tenant --> result
```

## تقييد الحقول (Field-Level Restrictions)

يمكن للأدوار امتلاك قيود على مستوى الحقول بحيث يتم إخفاء بعض البيانات كلياً (مثل الراتب أو رقم الضمان الاجتماعي) من استجابات الـ API.

<!-- RestrictedFieldsJson Example -->
<!-- highlight lines: 3, 4, 11, 12, 13 -->
```json
// RolePermission for role "HR_VIEWER" on permission "admins.view"
{
  "scopeOverride": "own_site",
  "restrictedFieldsJson": "["salary", "ssn", "bankAccount", "nationalId"]"
}

// API Response: restricted fields are nullified
{
  "id": "abc-123",
  "name": "John Doe",
  "email": "john@example.com",
  "salary": null,       // Restricted
  "ssn": null,          // Restricted
  "bankAccount": null   // Restricted
}
```

## استنساخ الدور (مكافحة التصعيد)

لا يحصل الدور المستنسخ إلا على الصلاحيات التي يمتلكها المسؤول المستنسخ، لمنع تصعيد الامتيازات.

**Clone Role Anti-Escalation**

```mermaid
graph TD
    admin(["Admin (has 40 permissions)"])
    source(["Source Role (has 60 permissions)"])
    intersect{{"Intersection: 40 © 60 = 35"}}
    clone(["Cloned Role (gets 35 permissions)"])
    admin --> intersect
    source --> intersect
    intersect -->|"Only shared permissions"| clone
```

## خصائص كيان الدور

يحتوي كل دور على العديد من علامات النظام التي تتحكم في سلوكه ومستوى حمايته.

| Property | Type | Purpose |
| --- | --- | --- |
| NameEn / NameAr | string | Bilingual display name |
| Code | string | Unique identifier (e.g. ACME_SUPER_ADMIN) |
| TenantId | Guid | Scoped to a specific tenant |
| IsSystem | bool | Seeded role, cannot be modified |
| IsDeletable | bool | System roles are protected from deletion |
| IsPermissionLocked | bool | Super admin roles  permissions cannot be changed |
| IsTenantSuperAdmin | bool | Exactly one per tenant, gets all tenant permissions |
| IsDefaultRole | bool | Automatically assigned to new users/admins |
| Priority | int | Lower = higher priority. Controls role hierarchy. |

## نقاط نهاية واجهة برمجة تطبيقات الأدوار

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | [List all roles (data-scope aware)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | [Get role with permissions] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/admin-count` | [Count admins with this role (delete warning)] | roles.view | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | [Get role's assigned permissions with scopes] | roles.view | -- |
| `POST` | `/api/v1/roles` | [Create new role (with TenantId)] | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | [Update role details] | roles.edit | -- |
| `DELETE` | `/api/v1/roles/{id}` | [Delete role (if IsDeletable)] | roles.delete | -- |
| `PUT` | `/api/v1/roles/{id}/permissions` | [Assign permissions with scope overrides] | roles.assign | -- |
| `DELETE` | `/api/v1/roles/{id}/permissions/{permId}` | [Remove single permission from role] | roles.assign | -- |
| `POST` | `/api/v1/roles/{id}/clone` | [Clone role (anti-escalation)] | roles.create | -- |

## نقاط نهاية مستأجري

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant` | [Roles in current user's tenant (from JWT)] | roles.view | -- |
| `GET` | `/api/v1/roles/my-tenant/available-permissions` | [Permissions available for role assignment (filtered by tenant pool)] | roles.assign | -- |
| `POST` | `/api/v1/roles/my-tenant` | [Create role for current tenant] | roles.create | -- |

## نقاط نهاية الصلاحيات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | [List all permissions grouped by category] | roles.view | -- |
| `GET` | `/api/v1/permissions/categories` | [Get permission category list] | roles.view | -- |
| `GET` | `/api/v1/permissions/flat` | [Flat list of all permissions] | roles.view | -- |

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-features)
- [تعدد المستأجرين (Multi-Tenancy)](../../technical-docs/03-features)



---

# نظام التدقيق (Audit System)

مسار بـ 4 مصادر، 35+ نوع حدث، بث لحظي عبر SignalR، وتصدير CSV/PDF.

تلتقط SCRIPE كل إجراء مهم في سجل التدقيق من خلال مسار بـ 4 مصادر (AstraFlow mediator، Interceptors، Middleware، وخدمات مباشرة). يتم بث الأحداث لحظياً عبر SignalR.

## بنية التدقيق

**3-Source Audit Pipeline**

```mermaid
graph TD
    source2{{"EF Core AuditableEntityInterceptor"}}
    source3(["RequestLoggingMiddleware (HTTP)"])
    source4["Explicit IAuditService calls (security events)"]
    service["AuditService"]
    db(["AuditLogs Table"])
    hub(["SignalR AuditHub (real-time)"])
    source2 --> service
    source3 --> service
    source4 --> service
    service --> db
    service -->|"Broadcast"| hub
```

## أنواع الأحداث (35+ فئة)

### أحداث المصادقة

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| LoginSuccess | Successful login | IP, UserAgent, AdminId |
| LoginFailed | Wrong credentials | IP, UserAgent, Username |
| Logout | Token revocation | AdminId, SessionId |
| TokenRefreshed | Refresh token rotation | AdminId, TokenId |
| PasswordChanged | Admin changes password | AdminId, ChangedBy |
| PasswordReset | Admin/OTP password reset | AdminId, Method |
| AccountLocked | Exceeded failed login attempts | AdminId, Duration |

### أحداث RBAC

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| RoleAssigned | Role assigned to admin | AdminId, RoleId, AssignedBy |
| RoleUnassigned | Role removed from admin | AdminId, RoleId, RemovedBy |
| PermissionGranted | Permission added to role | RoleId, PermissionId, Scope |
| PermissionRevoked | Permission removed from role | RoleId, PermissionId |
| ScopeChanged | Scope override modified | RolePermissionId, OldScope, NewScope |
| PrivilegeEscalationAttempt | Admin tried to exceed permissions | AdminId, AttemptedAction, TargetPermission |

### أحداث المصادقة الثنائية (2FA)

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TwoFactorEnabled | Admin enables 2FA | AdminId |
| TwoFactorDisabled | Admin disables 2FA | AdminId, DisabledBy |
| TwoFactorVerified | Successful 2FA code entry | AdminId |
| BackupCodeUsed | Backup code consumed | AdminId, CodesRemaining |
| BackupCodesRegenerated | New backup codes generated | AdminId |

### أحداث الجلسات

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| SessionRevoked | Single session termination | AdminId, SessionId, RevokedBy |
| AllSessionsRevoked | All sessions terminated | AdminId, SessionCount |

### أحداث إدارة المشرفين

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| AdminCreated | New admin account | AdminId, CreatedBy, TenantId |
| AdminUpdated | Profile modification | AdminId, ChangedFields |
| AdminDeleted | Soft-deleted | AdminId, DeletedBy |
| AdminImpersonation | Admin impersonated another | ImpersonatorId, TargetAdminId |
| AdminStatusChanged | Activated/Deactivated | AdminId, NewStatus, ChangedBy |
| ProfileUpdated | Self-profile update | AdminId, ChangedFields |
| AdminTransferred | Admin transferred between tenants | AdminId, OldTenantId, NewTenantId |

### أحداث العمليات المجمعة

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| BulkAdminDelete | POST /admins/bulk/delete-all | TenantId, Count, ExecutedBy |
| BulkAdminStatusUpdate | POST /admins/bulk/activate-all or deactivate-all | TenantId, Count, NewStatus |
| BulkTenantCascadeDelete | DELETE /tenants/{id} with children | TenantId, DescendantCount |

### أحداث المستأجرين

| Event Type | Trigger | Metadata |
| --- | --- | --- |
| TenantCreated | New tenant + auto-roles | TenantId, ParentTenantId, Code |
| TenantUpdated | Settings/details changed | TenantId, ChangedFields |
| TenantDeleted | Soft-deleted | TenantId, DeletedBy, WasCascade |
| TenantPermissionsUpdated | Permission pool modified | TenantId, Added[], Removed[] |

## أحداث الحماية (Guardian)

يتم تسجيل أحداث Guardian عندما يحجب النظام عملية خطيرة (مثل محاولة حذف المشرف الرئيسي الأخير في مستأجر).

| Guardian Event | Blocked Action | Why It's Blocked |
| --- | --- | --- |
| GuardianAdminDeleteBlocked | Deleting last super admin | Tenant would be orphaned with no admin access |
| GuardianTransferBlocked | Transferring last super admin out | Same as above  no admin left in source tenant |
| GuardianDemoteBlocked | Removing super admin role from last holder | Tenant needs at least one super admin |
| GuardianDeactivateBlocked | Deactivating last super admin | All remaining admins need active super admin |
| GuardianRoleDeleteBlocked | Deleting a system/super-admin role | System roles are protected from deletion |
| GuardianRolePermissionBlocked | Modifying locked role's permissions | IsPermissionLocked roles cannot be changed |
| GuardianTenantCreated | N/A (informational) | Logged when tenant auto-roles are created |

> [!WARNING]
> يتم تسجيل أحداث Guardian عندما يحجب النظام عملية خطيرة (مثل محاولة حذف المشرف الرئيسي الأخير في مستأجر).

## طرق AuditService

واجهة IAuditService تكشف 5 طرق تسجيل متخصصة تعمل بشكل غير متزامن ولا تعيق مسار الطلب.

<!-- IAuditService Interface -->
<!-- highlight lines: 4, 7, 10, 14, 18 -->
```csharp
public interface IAuditService
{
    // 1. HTTP request logging (called from middleware)
    Task LogRequestAsync(HttpContext context, int statusCode, long durationMs);

    // 2. Authentication events
    Task LogLoginAttemptAsync(string username, bool success, string? ip, string? userAgent);

    // 3. Entity change tracking (called from EF interceptor)
    Task LogEntityChangeAsync(string entityType, string entityId,
        string action, object? oldValues, object? newValues);

    // 4. Security events (Guardian, escalation, 2FA)
    Task LogSecurityEventAsync(string eventType, string description,
        Guid? adminId = null, Dictionary<string, object>? metadata = null);

    // 5. Error logging
    Task LogErrorAsync(Exception ex, string context, Guid? adminId = null);
}
```

## البث اللحظي (Real-Time)

يتم بث كل حدث تدقيق لحظياً للمستخدمين المتصلين حسب نطاق المستأجر الخاص بهم عبر SignalR.

<!-- AuditHub  SignalR Broadcasting -->
<!-- highlight lines: 3, 15 -->
```csharp
// In AuditService.BroadcastAuditEventAsync:
await _hubContext.Clients
    .Group($"tenant-{tenantId}")     // Tenant-scoped group
    .SendAsync("ReceiveAuditEvent", new {
        Id = auditLog.Id,
        EventType = auditLog.EventType,
        Description = auditLog.Description,
        Timestamp = auditLog.CreatedAt,
        AdminName = auditLog.AdminName,
        Metadata = auditLog.Metadata
    });

// Also broadcast to super admin global group
await _hubContext.Clients
    .Group("global-audit")
    .SendAsync("ReceiveAuditEvent", auditEvent);
```

## تصدير التدقيق

يدعم النظام تصدير السجلات بتنسيق CSV و PDF مع احترام نطاق المستأجرين.

## نقاط نهاية واجهة برمجة تطبيقات التدقيق

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit-logs` | [Paginated list with filters (event type, date, admin, tenant)] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/{id}` | [Single log detail with full metadata] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/stats` | [Aggregate statistics by event type] | audit.read | -- |
| `GET` | `/api/v1/audit-logs/export` | [CSV/PDF export of filtered logs] | audit.export | -- |
| `GET` | `/api/v1/audit-logs/event-types` | [List all available event types] | audit.read | -- |
| `DELETE` | `/api/v1/audit-logs/purge` | [Purge logs older than retention period] | audit.purge | -- |

> [!TIP]
> يتم الاحتفاظ بسجلات التدقيق لكل مستأجر لفترة زمنية محددة أو إلى أجل غير مسمى.

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-features)
- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)



---

# نظام الإشعارات

التسليم اللحظي عبر SignalR مع تتبع عدد الإشعارات غير المقروءة.

## بنية الإشعارات

يتم دفع الإشعارات لحظياً عبر SignalR وحفظها في نفس الوقت في قاعدة البيانات.

**Notification Flow**

```mermaid
graph TD
    backend["Backend Service"]
    svc(["NotificationService"])
    db(["Database"])
    hub(["NotificationHub"])
    client{{"Browser (SignalR)"}}
    backend -->|"SendNotification(userId, message)"| svc
    svc -->|"Save Notification entity"| db
    svc -->|"SendAsync()"| hub
    hub -->|"Real-time push to user_{userId} group"| client
```

## NotificationHub

يضم المستخدمين تلقائياً لفرقهم ويدفع العدد غير المقروء على الفور.

<!-- NotificationHub.cs -->
```csharp
public class NotificationHub : Hub<INotificationHubClient>
{
    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId != null)
        {
            // Auto-join user-specific group
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
            
            // Push initial unread count
            var count = await _notificationService.GetUnreadCountAsync(Guid.Parse(userId));
            await Clients.Caller.UnreadCountUpdated(count);
        }
    }
}
```

### نمط الانضمام التلقائي

- No client-side group management needed
- Notifications are targeted to specific users
- User can have multiple connections (tabs)  all receive the notification

## واجهة عميل الـ Hub

<!-- INotificationHubClient.cs -->
```csharp
public interface INotificationHubClient
{
    Task NotificationReceived(NotificationDto notification);
    Task UnreadCountUpdated(int count);
}
```

## طرق NotificationService

| Method | Purpose |
| --- | --- |
| SendAsync(userId, title, message) | Create + persist + push via SignalR |
| GetUnreadCountAsync(userId) | Count unread notifications |
| MarkAsReadAsync(notificationId) | Mark single notification as read |
| MarkAllAsReadAsync(userId) | Mark all notifications as read |
| GetPagedAsync(userId, page, size) | Paginated notification list |

## نقاط نهاية الإشعارات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/notifications` | [List notifications (paginated)] | JWT | -- |
| `GET` | `/api/notifications/unread-count` | [Get unread count] | JWT | -- |
| `PUT` | `/api/notifications/{id}/read` | [Mark as read] | JWT | -- |
| `PUT` | `/api/notifications/read-all` | [Mark all as read] | JWT | -- |
| `DELETE` | `/api/notifications/{id}` | [Delete notification] | JWT | -- |

---

## See Also

- [نظام البريد الإلكتروني](../../technical-docs/03-features)
- [نظام خطافات الويب (Webhook)](../../technical-docs/03-features)



---

# نظام البريد الإلكتروني

مسار إرسال البريد الإلكتروني القابل للتوصيل مع استراتيجيات قوائم الانتظار.

## 



**Email Pipeline**

```mermaid
graph TD
    manual["SendManualEmailCommand"]
    bulk["SendBulkEmailCommand"]
    system["System Events (OTP, Reset)"]
    ieq(["IEmailQueue interface"])
    mq(["EmailQueue (In-memory Channel)"])
    hq(["HangfireEmailQueue (Persistent)"])
    eqw(["EmailQueueWorker (BackgroundService)"])
    esw(["EmailSendingWorker (Hangfire)"])
    smtp{{"SmtpEmailSender (Production)"}}
    dev{{"DevEmailSender (Console log)"}}
    log["SentEmailLog (Audit)"]
    manual --> ieq
    bulk --> ieq
    system --> ieq
    ieq -.-> mq
    ieq -.-> hq
    mq --> eqw
    hq --> esw
    eqw --> smtp
    esw --> smtp
    smtp --> log
    dev --> log
```

## نقاط نهاية تحكم البريد الإلكتروني

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/emails/send` | [Send manual email  queued] | JWT | `emails.create` |
| `POST` | `/emails/send-bulk` | [Send to multiple recipients] | JWT | `emails.create` |
| `GET` | `/emails/search-recipients` | [Autocomplete for admin/user selection] | JWT | `emails.view` |
| `GET` | `/emails/sent` | [Paginated sent history (filter: status, date range, search)] | JWT | `emails.view` |
| `GET` | `/emails/{id}` | [Single sent email detail] | JWT | `emails.view` |
| `GET` | `/emails/statistics` | [Totals by status + time-based counts] | JWT | `emails.view` |
| `POST` | `/emails/{id}/resend` | [Re-queue a failed/sent email] | JWT | `emails.create` |
| `DELETE` | `/emails/{id}` | [Cancel pending email (soft-delete)] | JWT | `emails.create` |

## تطبيقات قوائم الانتظار (Queues)

### 

<!-- EmailQueue.cs -->
```csharp
// Uses System.Threading.Channels for backpressure
private readonly Channel<EmailMessage> _channel = Channel.CreateUnbounded<EmailMessage>();

// Enqueue: non-blocking write
await _channel.Writer.WriteAsync(message);

// Dequeue: blocking read (in BackgroundService loop)
var message = await _channel.Reader.ReadAsync(stoppingToken);
```

### 

<!-- HangfireEmailQueue.cs -->
```csharp
// Enqueues as a Hangfire background job  survives app restarts
BackgroundJob.Enqueue<IEmailSender>(sender => sender.SendEmailAsync(to, subject, body, ...));
```

## 

| Sender | Environment | Behavior |
| --- | --- | --- |
| SmtpEmailSender | Production | Full SMTP delivery via EmailSettings |
| DevEmailSender | Development | Logs email content to console (no actual send) |
| NullEmailSender | Testing | No-op, always succeeds |

> [!NOTE]
> 

## 

<!-- EmailQueueWorker.cs -->
```csharp
// EmailQueueWorker  infinite loop processing
protected override async Task ExecuteAsync(CancellationToken stoppingToken)
{
    while (!stoppingToken.IsCancellationRequested)
    {
        var message = await _emailQueue.DequeueAsync(stoppingToken);
        if (message is null) continue;

        // Scoped service resolution (IEmailSender may be transient)
        using var scope = _serviceProvider.CreateScope();
        var emailSender = scope.ServiceProvider.GetRequiredService<IEmailSender>();

        // Template vs raw email
        if (!string.IsNullOrEmpty(message.TemplateName))
            await emailSender.SendTemplatedEmailAsync(message.To, message.TemplateName, message.TemplateData);
        else
            await emailSender.SendEmailAsync(message.To, message.Subject, message.Body);
    }
}
```

## التعامل مع الأخطاء والتعقيم

- On SMTP failure: logged with error, worker continues processing next email
- After failure: 5-second delay before next dequeue (prevents tight error loops)
- ResendEmail endpoint allows re-queuing failed emails
- CancelEmail soft-deletes pending emails before they're processed

## 



- Removes <script> tags
- Removes javascript: URLs in href attributes
- Strips event handlers (onclick, onerror, etc.)

---

## See Also

- [نظام الإشعارات](../../technical-docs/03-features)
- [قوالب الرسائل](../../technical-docs/03-features)



---

# نظام خطافات الويب (Webhook)

تسليم يعتمد على الأحداث مع تدوير مفاتيح HMAC وتسجيلات التسليم.

## بنية Webhook

تمكن من تكامل الأنظمة الخارجية عن طريق تسليم حمولات الأحداث لعناوين URL المشتركين بشكل موثق.

**Webhook Delivery Flow**

```mermaid
graph TD
    event["Domain Event"]
    whs(["WebhookService"])
    db(["Match event †’ active subscriptions"])
    sign(["HMAC-SHA256 Sign Payload"])
    send{{"HTTP POST to subscriber URL"}}
    log(["Log delivery attempt"])
    retry["Retry with exponential backoff"]
    circuit["Circuit breaker if MaxConsecutiveFailures reached"]
    event --> whs
    whs --> db
    db --> sign
    sign --> send
    send -->|"Success"| log
    send -->|"Failure"| retry
    retry -->|"Max retries exceeded"| circuit
```

## كيان WebhookSubscription

<!-- WebhookSubscription Entity -->
<!-- highlight lines: 10, 11, 16, 17, 20, 21 -->
```csharp
public class WebhookSubscription : AuditableEntity<Guid>
{
    [Required] [MaxLength(500)]
    public string Url { get; set; } = null!;            // Delivery URL

    [Required] [MaxLength(100)]
    public string Secret { get; set; } = null!;          // HMAC signing key

    [MaxLength(100)]
    public string? PreviousSecret { get; set; }          // Old key during rotation
    public DateTime? PreviousSecretExpiresAt { get; set; }  // 24h grace

    public bool IsActive { get; set; } = true;           // Circuit breaker toggle

    public string EventsJson { get; set; } = "[]";       // Subscribed events

    public bool IncludeChildren { get; set; } = false;   // Tenant hierarchy events
    public bool PlatformEventsOnly { get; set; } = false; // System-scoped events only

    public int MaxRetries { get; set; } = 5;
    public int MaxConsecutiveFailures { get; set; } = 10; // Auto-disable threshold
    public int ConsecutiveFailures { get; set; } = 0;    // Current failure count

    public Guid TenantId { get; set; }
    public virtual Tenant Tenant { get; set; } = null!;
}
```

## توقيع HMAC

يتم توقيع كل حمولة للمصادقة على أصلها وموثوقيتها.

<!-- HMAC Signing & Verification -->
<!-- highlight lines: 8, 9, 10 -->
```csharp
// Server-side: Sign payload
using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(subscription.Secret));
var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(payload));
var signature = Convert.ToBase64String(hash);

// HTTP Headers sent:
// X-Webhook-Signature: {signature}
// X-Webhook-Signature-Old: {signatureWithOldSecret} During rotation
// X-Webhook-Event: {eventType}
// X-Webhook-Delivery-Id: {deliveryId}

// Receiver: Verify signature
var computedSignature = Convert.ToBase64String(
    new HMACSHA256(Encoding.UTF8.GetBytes(mySecret))
        .ComputeHash(Encoding.UTF8.GetBytes(requestBody))
);
bool isValid = computedSignature == request.Headers["X-Webhook-Signature"];
```

## تدوير الأسرار (فترة سماح 24 ساعة)

إنشاء سر جديد مع الإبقاء على القديم صالحاً لمدة 24 ساعة.

**Secret Rotation with 24h Grace Period**

```mermaid
graph LR
    rotate(["POST /webhooks/{id}/rotate-secret"])
    new(["New Secret generated"])
    old{{"Old Secret †’ PreviousSecret"}}
    grace(["PreviousSecretExpiresAt = Now + 24h"])
    dual["Dual-sign payloads (24h)"]
    expire["PreviousSecret = null"]
    rotate --> new
    rotate --> old
    old --> grace
    grace --> dual
    dual -->|"After 24h"| expire
```

## اشتراكات المستأجرين الفرعيين

عند تفعيله، تتلقى خطافات الويب أحداث المستأجر والمستأجرين التابعين له.

| IncludeChildren | PlatformEventsOnly | Events Received | Use Case |
| --- | --- | --- | --- |
| false (default) | false | Only events from own tenant | Single-site integration |
| true | false | Events from own tenant + all descendants | Parent company monitoring all branches |
| false/true | true | Only system-wide platform events (TenantId=null) | System administrators listening to global configuration changes |

## قاطع الدائرة (Circuit Breaker)

يتعطل الاشتراك تلقائياً بعد الفشل المتكرر.

**Circuit Breaker Flow**

```mermaid
graph TD
    fail{{"Delivery fails"}}
    inc["ConsecutiveFailures++"]
    check(["ConsecutiveFailures >= MaxConsecutiveFailures?"])
    no(["Schedule retry"])
    yes["IsActive = false (auto-disabled)"]
    audit{{"AuditLog: WebhookCircuitBroken"}}
    fail --> inc
    inc --> check
    check -->|"No"| no
    check -->|"Yes"| yes
    yes --> audit
```

## سياسة إعادة المحاولة

يعيد محاولة التسليم الفاشل مع تأخير زمني أُسّي.

| Attempt | Delay | Cumulative Wait |
| --- | --- | --- |
| 1st retry | 30 seconds | 30s |
| 2nd retry | 1 minute | 1m 30s |
| 3rd retry | 5 minutes | 6m 30s |
| 4th retry | 30 minutes | 36m 30s |
| 5th retry (final) | 2 hours | 2h 36m 30s |

## سجلات التسليم

يسجل كل محاولة تسليم بتفاصيل الفشل للتصحيح.

<!-- WebhookDeliveryLog Entity -->
<!-- highlight lines: 5, 6, 9 -->
```csharp
public class WebhookDeliveryLog : AuditableEntity<Guid>
{
    public Guid SubscriptionId { get; set; }
    public string EventType { get; set; } = null!;
    public Guid? EventTenantId { get; set; }     // The tenant context of the event
    public int? StatusCode { get; set; }         // null = connection failed
    public string? ResponseBody { get; set; }    // First 1000 chars
    public string? ErrorMessage { get; set; }
    public int AttemptNumber { get; set; }
    public long DurationMs { get; set; }
    public bool IsSuccess { get; set; }
}
```

## أنواع أحداث Webhook

| Event | Payload | Trigger |
| --- | --- | --- |
| admin.created | Admin details + TenantId | New admin account created |
| admin.updated | Changed fields + old/new values | Admin profile modified |
| admin.deleted | AdminId + DeletedBy | Admin soft-deleted |
| tenant.created | Tenant + auto-created roles | New tenant with settings |
| tenant.updated | Changed settings/details | Tenant settings modified |
| tenant.deleted | TenantId + cascade info | Tenant soft-deleted |
| role.created | Role + initial permissions | New role created |
| role.permissions_changed | Added/Removed lists | Role permissions modified |
| audit.security_event | EventType + metadata | Guardian or security event |

## إدارة الاشتراكات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | [List subscriptions (tenant-scoped)] | webhooks.view | -- |
| `GET` | `/api/v1/webhooks/{id}` | [Get subscription detail] | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | [Create subscription (with IncludeChildren, PlatformEventsOnly, MaxRetries)] | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | [Update subscription URL, events, settings] | webhooks.edit | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | [Delete subscription] | webhooks.delete | -- |

## العمليات والمراقبة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/webhooks/{id}/rotate-secret` | [HMAC rotation with 24h grace period] | webhooks.edit | -- |
| `PUT` | `/api/v1/webhooks/{id}/toggle` | [Activate/deactivate subscription] | webhooks.edit | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | [Send test ping payload] | webhooks.edit | -- |
| `GET` | `/api/v1/webhooks/{id}/delivery-logs` | [Paginated delivery history with status filter] | webhooks.view | -- |
| `GET` | `/api/v1/webhooks/available-events` | [Catalog of all subscribable event types] | webhooks.view | -- |

---

## See Also

- [نظام التدقيق (Audit System)](../../technical-docs/03-features)
- [تعدد المستأجرين (Multi-Tenancy)](../../technical-docs/03-features)



---

# نظام القوائم (Menu)

شجرة قوائم ديناميكية مع فلاتر الصلاحيات، والسحب والإفلات.

## بنية القائمة

تستخدم بنية شجرة مرجعية ذاتية مع فلتر سداسي الخطوات للتحكم في الوصول للمستخدم.

**Menu Architecture**

```mermaid
graph TD
    mi(["MenuItem Entity"])
    tree(["Tree Structure (Self-ref)"])
    perm(["Permission Filtering"])
    tenant{{"Tenant Visibility"}}
    rmi["RoleMenuItem"]
    tmo["TenantMenuOverride"]
    mi -->|"ParentMenuItemId"| tree
    mi -->|"Resource field"| perm
    mi -->|"TenantScopeJson"| tenant
    rmi --> mi
    tmo --> mi
```

## كيان MenuItem

<!-- MenuItem.cs -->
```csharp
public class MenuItem : AuditableEntity<Guid>
{
    [Required] [MaxLength(100)]
    public string Slug { get; set; }           // URL-safe identifier e.g. "user-management"
    
    [Required] [MaxLength(200)]
    public string NameEn { get; set; }         // English display name
    
    [Required] [MaxLength(200)]
    public string NameAr { get; set; }         // Arabic display name (RTL)
    
    [MaxLength(500)]
    public string? Href { get; set; }          // Navigation URL e.g. "/admin/users"
    
    [MaxLength(100)]
    public string? Icon { get; set; }          // Icon identifier e.g. "Users"
    
    public int Order { get; set; }             // Sort position within parent
    
    public Guid? ParentMenuItemId { get; set; } // Self-referencing FK  tree
    
    [MaxLength(100)]
    public string? Resource { get; set; }      // Permission resource e.g. "admins"  checks "admins.view"
    
    [MaxLength(2000)]
    public string? TenantScopeJson { get; set; } // null = all tenants, ["id1","id2"] = specific
    
    [MaxLength(100)]
    public string? FeatureFlag { get; set; }   // Optional feature flag dependency
    
    // Navigation
    public virtual MenuItem? ParentMenuItem { get; set; }
    public virtual ICollection<MenuItem> Children { get; set; } = [];
    public virtual ICollection<RoleMenuItem> RoleMenuItems { get; set; } = [];
}
```

## نقاط نهاية القائمة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/menus` | [Get ALL menu items as admin tree (includes inactive)] | JWT | `menus.view` |
| `GET` | `/menus/my` | [Get filtered menu for current admin (based on permissions & tenant)] | JWT | -- |
| `GET` | `/menus/my/overrides` | [Get current admin's menu overrides] | JWT | -- |
| `POST` | `/menus` | [Create new menu item] | JWT | `menus.create` |
| `PUT` | `/menus/{id}` | [Update menu item] | JWT | `menus.edit` |
| `DELETE` | `/menus/{id}` | [Soft-delete menu item] | JWT | `menus.delete` |
| `PUT` | `/menus/reorder` | [Drag-drop reorder (bulk update Order + ParentMenuItemId)] | JWT | `menus.edit` |
| `PUT` | `/menus/{id}/role-visibility` | [Set which roles can see this item] | JWT | `menus.edit` |
| `POST` | `/menus/overrides` | [Save personal/tenant override] | JWT | -- |
| `DELETE` | `/menus/overrides/{id}` | [Delete override] | JWT | -- |

## مسار تصفية القائمة

عند طلب القائمة، يطبق النظام 6 فلاتر متتالية لضمان الوصول الصحيح.

**Menu Filtering Pipeline**

```mermaid
graph LR
    all["All MenuItems"]
    active(["Filter: IsDeleted = false"])
    tenant(["Filter: TenantScopeJson matches admin's tenant"])
    perm(["Filter: Resource  admin has {resource}.view"])
    role(["Filter: RoleMenuItem IsVisible for admin's roles"])
    override{{"Apply: TenantMenuOverride"}}
    tree(["Build: Tree structure"])
    all --> active
    active --> tenant
    tenant --> perm
    perm --> role
    role --> override
    override --> tree
```

## نظام التجاوز (Override)

| Scope | Who Sets It | Effect |
| --- | --- | --- |
| MenuOverrideScope.User | Individual admin | Personal menu customization |
| MenuOverrideScope.Tenant | Tenant super admin | All admins in tenant see override |

عندما تتواجد تجاوزات المستخدم والمستأجر معاً، تُعطى الأولوية لتجاوزات المستخدم.

## إعادة الترتيب بالسحب والإفلات

<!-- MenusController.cs -->
```csharp
// PUT /menus/reorder  batch update
// Request body: [{ menuItemId, newOrder, newParentId }, ...]
// Updates both Order AND ParentMenuItemId in a single transaction
// Enables full tree restructuring via drag-drop UI
```

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)
- [إدارة المستخدمين](../../technical-docs/03-features)



---

# سلة المحذوفات (Recycle Bin)

إدارة الحذف المؤقت مع استعادة المجموعات وعمليات التطهير الدائم.

## كيف يعمل الحذف المؤقت

يتم الحذف برمجياً فقط (تغيير قيمة IsDeleted) وإخفاؤه من الفلاتر.

<!-- AuditableEntity.cs -->
```csharp
public abstract class AuditableEntity<TId>
{
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }  // Admin who deleted
}
```

**Soft-Delete Lifecycle**

```mermaid
graph LR
    delete["Soft Delete"]
    hidden{{"Hidden from normal queries"}}
    rb(["Recycle Bin (IgnoreQueryFilters)"])
    restore(["IsDeleted = false (Visible again)"])
    purge["Hard delete from DB"]
    delete -->|"IsDeleted = true"| hidden
    hidden --> rb
    rb -->|"Restore"| restore
    rb -->|"Purge"| purge
```

## نمط تجاوز الفلاتر (IgnoreQueryFilters)

<!-- RecycleBinRepository.cs -->
```csharp
public async Task<List<Tenant>> GetDeletedTenantsAsync(CancellationToken ct)
{
    return await _context.Tenants
        .IgnoreQueryFilters()           // Bypass soft-delete AND tenant filters
        .Where(t => t.IsDeleted)        // Only deleted ones
        .OrderByDescending(t => t.DeletedAt)
        .ToListAsync(ct);
}
```

> [!WARNING]
> تجاوز فلاتر الاستعلام يتطلب دائماً التحقق من المستأجر لمنع تسريب البيانات.

## الاستعادة المتتالية (Cascade Restore)

عند استعادة مستأجر، يجب استعادة كياناته الفرعية أيضاً. يُستخدم ExecuteUpdateAsync لعملية سريعة.

<!-- RecycleBinRepository.cs -->
```csharp
public async Task CascadeRestoreTenantChildrenAsync(Guid tenantId, CancellationToken ct)
{
    // Bulk restore admins  single SQL UPDATE, no entity loading
    await _context.Admins
        .IgnoreQueryFilters()
        .Where(a => a.TenantId == tenantId && a.IsDeleted)
        .ExecuteUpdateAsync(s => s
            .SetProperty(a => a.IsDeleted, false)
            .SetProperty(a => a.DeletedAt, (DateTime?)null)
            .SetProperty(a => a.DeletedBy, (string?)null), ct);

    // Bulk restore users
    await _context.Users
        .IgnoreQueryFilters()
        .Where(u => u.TenantId == tenantId && u.IsDeleted)
        .ExecuteUpdateAsync(s => s
            .SetProperty(u => u.IsDeleted, false)
            .SetProperty(u => u.DeletedAt, (DateTime?)null)
            .SetProperty(u => u.DeletedBy, (string?)null), ct);

    // Same for Roles, RolePermissions, AdminRoles...
}
```

### ExecuteUpdateAsync مقابل EF التقليدي

| Feature | ExecuteUpdateAsync | Traditional EF |
| --- | --- | --- |
| SQL generated | Single UPDATE ... SET ... WHERE | One UPDATE per entity |
| Memory usage | Zero entity loading | All entities loaded to memory |
| Change tracker | Bypassed | Active (overhead) |
| Interceptors | Bypassed | Triggers audit interceptor |
| Speed | O(1) SQL roundtrip | O(n) SQL roundtrips |

> [!NOTE]
> لا تولد العمليات الجماعية أحداث تدقيق عبر EF، بل تُسجل كحدث تحكم (Controller Action).

## نقاط نهاية سلة المحذوفات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/recycle-bin/tenants` | [List deleted tenants] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/tenants/{id}/restore` | [Restore tenant + cascade children] | JWT | `recycle-bin.restore` |
| `DELETE` | `/api/recycle-bin/tenants/{id}/purge` | [Permanent hard delete] | JWT | `recycle-bin.purge` |
| `GET` | `/api/recycle-bin/admins` | [List deleted admins] | JWT | `recycle-bin.view` |
| `POST` | `/api/recycle-bin/admins/{id}/restore` | [Restore admin] | JWT | `recycle-bin.restore` |

## التطهير مقابل الاستعادة (Purge vs Restore)

| Action | Reversible? | What Happens |
| --- | --- | --- |
| Restore | Yes (delete again) | Sets IsDeleted = false, entity reappears |
| Purge |  No | Hard DELETE FROM  data gone forever |

> [!CAUTION]
> التطهير عملية مدمرة لا رجعة فيها ويُستخدم فقط للتوافق مع GDPR.

---

## See Also

- [إدارة المستخدمين](../../technical-docs/03-features)



---

# إدارة المستخدمين

دورة حياة المشرف والمستخدم بالكامل، والعمليات المجمعة، وانتحال الشخصية.

## المشرف مقابل المستخدم

نظام إداري يفصل المشرفين عن المستخدمين العاديين للتطبيق النهائي للمستأجر.

| Aspect | Admin | User |
| --- | --- | --- |
| Entity | Admin (extends AuditableEntity) | User (extends AuditableEntity) |
| Auth Prefix | /api/auth/admin/* | /api/auth/user/* |
| Permissions | Full RBAC, assigned roles | Limited, self-service |
| Can Manage Others | Yes (CRUD admins/users) | No |
| Tenant Scoped | Yes | Yes |
| Has Roles | Yes (many-to-many AdminRole) | No |
| Protected Flag | IsProtected on super admin | No |
| Controller | AdminsController (27 endpoints) | UsersController |

## نقاط نهاية عمليات الإدارة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins` | [Paginated list (data-scope aware)] | JWT | `admins.view` |
| `GET` | `/admins/{id}` | [Single admin detail] | JWT | `admins.view` |
| `GET` | `/admins/tenant/{tenantId}` | [Admins by specific tenant] | JWT | `admins.view` |
| `GET` | `/admins/my-tenant` | [Admins in caller's tenant] | JWT | `admins.view` |
| `POST` | `/admins` | [Create with explicit TenantId] | JWT | `admins.create` |
| `POST` | `/admins/my-tenant` | [Create for caller's tenant (from JWT)] | JWT | `admins.create` |
| `PUT` | `/admins/{id}` | [Update admin] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}` | [Soft delete admin] | JWT | `admins.delete` |

## عمليات الحساب

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/admins/{id}/active` | [Activate/deactivate] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/change-password` | [Change own password] | JWT (Self only) | -- |
| `PUT` | `/admins/{id}/reset-password` | [Super admin resets password] | JWT | `admins.edit` |

## إدارة الأدوار

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admins/{id}/roles` | [Get assigned roles] | JWT | `admins.view` |
| `POST` | `/admins/{id}/roles/{roleId}` | [Assign single role] | JWT | `admins.edit` |
| `DELETE` | `/admins/{id}/roles/{roleId}` | [Remove single role] | JWT | `admins.edit` |
| `PUT` | `/admins/{id}/roles/sync` | [Nuke & Pave  replace all roles] | JWT | `admins.edit` |

## العمليات المجمعة (Bulk Operations)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/bulk/activate` | [Activate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate` | [Deactivate selected IDs] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete` | [Delete selected IDs] | JWT | `admins.delete` |
| `POST` | `/admins/bulk/activate-all` | [Activate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/deactivate-all` | [Deactivate ALL matching filter] | JWT | `admins.edit` |
| `POST` | `/admins/bulk/delete-all` | [Delete ALL matching filter] | JWT | `admins.delete` |

## عمليات الشركات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/admins/{id}/impersonate` | [Impersonate another admin] | Super admin | -- |
| `POST` | `/admins/{id}/transfer` | [Move admin to different tenant] | Super admin | -- |
| `POST` | `/admins/{id}/transfer-protection` | [Transfer 'protected' flag] | Super admin | -- |

## قواعد المشرفين المحميين

كل مستأجر لديه مشرف محمي واحد يمنع النظام حذفه أو إلغاء تنشيطه.

- Each tenant has exactly one protected admin (the super admin who created the tenant)
- Protected flag can be transferred to another admin via TransferProtection
- Protected admins cannot be deleted, deactivated, or have roles removed

**Protected Admin Rules**

```mermaid
graph TD
    pa(["Protected Admin"])
    del["Cannot be Deleted"]
    deact["Cannot be Deactivated"]
    xfer{{"Cannot be Transferred (unless by another protected)"}}
    sr(["Owns Protected Super Admin Role"])
    all(["Gets All Tenant Permissions"])
    pa --> del
    pa --> deact
    pa --> xfer
    pa --> sr
    sr --> all
```

## نمط Nuke & Pave (الحذف والاستبدال)

<!-- AdminsController.cs -->
```csharp
// PUT /admins/{id}/roles/sync
// Replaces ALL existing roles with the provided list
// This is safer than individual add/remove in concurrent scenarios

[HttpPut("{id}/roles/sync")]
public async Task<IActionResult> SyncRoles(string id, [FromBody] SyncRolesCommand command)
{
    // Deletes all AdminRole entries for this admin
    // Re-creates entries for each role in the request
    // Single transaction  no partial states
}
```

> [!TIP]
> يستخدم الاستبدال الشامل بدلاً من الإضافة/الإزالة الفردية لمنع مشاكل تزامن البيانات.

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)
- [سلة المحذوفات (Recycle Bin)](../../technical-docs/03-features)



---

# نظام رفع الملفات

مسار رفع للصور والمستندات مع عمليات التحقق والقياس.

## بنية الرفع

مساران منفصلان للصور (مع قص/تغيير حجم) والمستندات (للتحقق من الحجم والنوع).

**Upload Architecture**

```mermaid
graph TD
    img["ImageUploadController (Profile photos, logos)"]
    file["UploadsController (General files)"]
    is(["ImageService (Resize, crop, format)"])
    fs(["FileService (Validation, storage)"])
    blob(["IBlobStorage (Local / Azure / S3 / MinIO)"])
    static(["StaticFileMiddleware (Serves from storage)"])
    img --> is
    file --> fs
    is --> fs
    fs --> blob
    blob --> static
```

## مسار رفع الصور

<!-- ImageService.cs -->
```csharp
public class ImageService : IImageService
{
    public async Task<string> UploadAsync(IFormFile file, ImageUploadOptions options)
    {
        // 1. Validate file type (JPEG, PNG, WebP)
        ValidateImageType(file);
        
        // 2. Validate file size (max configurable, default 5MB)
        ValidateFileSize(file, options.MaxSize);
        
        // 3. Read and process image
        using var image = await Image.LoadAsync(file.OpenReadStream());
        
        // 4. Resize if needed (maintains aspect ratio)
        if (image.Width > options.MaxWidth || image.Height > options.MaxHeight)
        {
            image.Mutate(x => x.Resize(new ResizeOptions
            {
                Size = new Size(options.MaxWidth, options.MaxHeight),
                Mode = ResizeMode.Max
            }));
        }
        
        // 5. Save to storage via IBlobStorage
        var path = $"{options.Folder}/{Guid.NewGuid()}.webp";
        await _blobStorage.UploadAsync(path, imageStream, "image/webp");
        
        return path;
    }
}
```

## قواعد التحقق من الملفات

| Rule | Default | Configurable |
| --- | --- | --- |
| Image max size | 5 MB | FileSettings.MaxImageSize |
| Document max size | 25 MB | FileSettings.MaxDocumentSize |
| Allowed image types | JPEG, PNG, WebP, GIF | FileSettings.AllowedImageTypes |
| Allowed document types | PDF, DOCX, XLSX, CSV | FileSettings.AllowedDocumentTypes |
| Image max dimensions | 2048 × 2048 | ImageUploadOptions |

## رفع الملفات العامة

<!-- FileService.cs -->
```csharp
public class FileService : IFileService
{
    public async Task<string> UploadAsync(IFormFile file, string folder)
    {
        // 1. Validate extension against whitelist
        var ext = Path.GetExtension(file.FileName).ToLower();
        if (!_settings.AllowedExtensions.Contains(ext))
            throw new ValidationException($"File type {ext} not allowed");

        // 2. Generate safe filename (GUID prevents collisions / path traversal)
        var safeFileName = $"{Guid.NewGuid()}{ext}";
        var path = Path.Combine(folder, safeFileName);

        // 3. Delegate to blob storage
        await _blobStorage.UploadAsync(path, file.OpenReadStream(), file.ContentType);
        
        return path;
    }
}
```

## تقديم الملفات الثابتة

<!-- Program.cs -->
```csharp
// Static file middleware for uploaded files
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(settings.StoragePath),
    RequestPath = "/uploads",
    ServeUnknownFileTypes = false,
    DefaultContentType = "application/octet-stream"
});
```

تقدم الملفات الثابتة عبر مسارات محددة آمنة.

## التخزين بنطاق المستأجر

<!-- Storage Directory Structure -->
```text
uploads/
└── {tenant-id}/
    ├── admins/{admin-id}/profile.webp
    ├── logos/tenant-logo.png
    └── documents/{file-id}.pdf
```

---

## See Also

- [نظام التحميل والتصدير](../../technical-docs/03-features)



---

# نظام التحميل والتصدير

تحميلات مصادق عليها، دعم استكمال التحميل (Range)، والتخزين المؤقت عبر ETag.

## بنية التحميل

دعم لروابط التحميل الدائمة (الموثقة) والمؤقتة (عبر جلسات).

**Download Architecture**

```mermaid
graph TD
    auth["GET /api/downloads/{filePath} (JWT Required)"]
    session-create["POST /api/downloads/session (Returns sessionId)"]
    session-get{{"GET /api/downloads/session/{sessionId} (No Auth)"}}
    ds(["DownloadService"])
    cache(["Cache: ETag check  304"])
    range(["Range: partial  206"])
    stream(["FileStream: 64KB buffer  200"])
    auth --> ds
    session-create --> session-get
    session-get --> ds
    ds --> cache
    ds --> range
    ds --> stream
```

## نقاط نهاية التحميل

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/downloads/{*filePath}` | [Download file (supports Range headers)] | JWT | -- |
| `POST` | `/api/downloads/session` | [Create temp download URL] | JWT | -- |
| `GET` | `/api/downloads/session/{sessionId}` | [Download via session (no auth required)] | Public | -- |

## التحميل القابل للاستكمال (Range Headers)

يمكن للعميل طلب نطاق بايتات معين من الملف.

<!-- DownloadService.cs -->
```csharp
// Parse Range header: "bytes=1024-2048"
private (long? Start, long? End) ParseRangeHeader(long fileSize)
{
    var range = rangeHeader.ToString(); // "bytes=1024-2048"
    var parts = range["bytes=".Length..].Split('-');
    
    long? start = string.IsNullOrEmpty(parts[0]) ? null : long.Parse(parts[0]);
    long? end = string.IsNullOrEmpty(parts[1]) ? null : long.Parse(parts[1]);

    // Handle suffix range (last N bytes): "bytes=-500"  last 500 bytes
    if (!start.HasValue && end.HasValue)
    {
        start = fileSize - end.Value;
        end = fileSize - 1;
    }

    return (start, end);
}
```

<!-- Response with Range -->
```http
HTTP/1.1 206 Partial Content
Content-Range: bytes 1024-2048/10240
Accept-Ranges: bytes
```

## التخزين المؤقت ETag

<!-- DownloadService.cs -->
```csharp
// Generate deterministic ETag from file metadata
private static string GenerateETag(FileInfo fileInfo)
{
    var data = $"{fileInfo.FullName}|{fileInfo.Length}|{fileInfo.LastWriteTimeUtc:O}";
    var hash = MD5.HashData(System.Text.Encoding.UTF8.GetBytes(data));
    return $"\"{Convert.ToHexString(hash)}\"";
}
```

لتجنب إعادة نقل الملفات غير المعدلة لتوفير الباندويث.

## التحميل عبر الجلسات

يسمح بإنشاء روابط تحميل مؤقتة آمنة دون المصادقة.

<!-- DownloadService.cs -->
```csharp
public async Task<string> CreateDownloadSessionAsync(string filePath, TimeSpan? expiration, ...)
{
    var sessionId = Guid.NewGuid().ToString("N"); // 32-char hex string
    var exp = expiration ?? TimeSpan.FromHours(1);

    await _cacheService.SetAsync(
        $"download:session:{sessionId}",
        new DownloadSession(filePath, DateTime.UtcNow.Add(exp)),
        exp);

    return sessionId;
}
```

> [!WARNING]
> تنتهي جلسات التحميل بعد المدة المحددة.

## منع تجاوز المسار (Path Traversal)

<!-- DownloadService.cs -->
```csharp
private string GetFullPath(string filePath)
{
    var normalizedPath = filePath.Replace("..", "").TrimStart('/', '\\');
    return Path.Combine(_settings.StoragePath ?? "uploads", normalizedPath);
}
```

يتم تعقيم مسارات الملفات لمنع الهجمات الخبيثة خارج المجلد.

## تكوين مسار الملفات (FileStream)

<!-- DownloadService.cs -->
```csharp
var stream = new FileStream(
    fullPath,
    FileMode.Open,
    FileAccess.Read,
    FileShare.Read,      // Allow concurrent reads
    bufferSize: 64 * 1024, // 64KB buffer (4Ã default)
    useAsync: true         // Async I/O for non-blocking reads
);
```

---

## See Also

- [نظام رفع الملفات](../../technical-docs/03-features)



---

# قوالب الرسائل

قوالب رسائل مدعومة بـ Scriban ثنائية اللغة للبريد الإلكتروني والإشعارات.

## بنية القوالب

يوفر نظاماً مركزياً لإدارة محتوى رسائل البريد والإشعارات وWebhooks باستخدام محرك Scriban.

**Template Architecture**

```mermaid
graph TD
    ctrl["MessageTemplatesController"]
    crud(["CRUD Operations"])
    preview(["Preview Rendering"])
    itr(["ITemplateRenderer"])
    scriban(["Scriban Engine (Liquid-like)"])
    email{{"EmailService"}}
    notif{{"NotificationService"}}
    webhook{{"WebhookService"}}
    ctrl --> crud
    ctrl --> preview
    preview --> itr
    itr --> scriban
    email --> itr
    notif --> itr
    webhook --> itr
```

## صياغة قوالب Scriban

<!-- Scriban Template Syntax -->
```html
<!-- Variable substitution -->
Hello {{ admin.name }},

<!-- Conditional content -->
{{ if admin.is_protected }}
 ï¸ You are the super admin for {{ tenant.name }}.
{{ end }}

<!-- Loops -->
{{ for role in admin.roles }}
  - {{ role.name }}
{{ end }}

<!-- Filters (pipes) -->
Created: {{ created_at | date.to_string "%B %d, %Y" }}
Amount: {{ amount | math.format "0.00" }}
```

## القوالب المضمنة

| Template Key | Trigger | Variables |
| --- | --- | --- |
| welcome_admin | Admin creation | admin.name, admin.email, tenant.name, login_url |
| password_reset | Forgot password | admin.name, reset_url, expiry_minutes |
| otp_code | Two-factor auth | admin.name, otp_code, expiry_minutes |
| admin_blocked | Account blocked | admin.name, reason, support_email |
| admin_unblocked | Account unblocked | admin.name, login_url |
| email_verification | Email verification | admin.name, verification_url, expiry_hours |

## كيان MessageTemplate

<!-- MessageTemplate.cs -->
```csharp
public class MessageTemplate : AuditableEntity<Guid>
{
    [Required] [MaxLength(200)]
    public string Key { get; set; }           // Unique identifier e.g. "welcome_admin"
    
    [Required] [MaxLength(200)]
    public string SubjectEn { get; set; }     // English subject line
    
    [Required] [MaxLength(200)]
    public string SubjectAr { get; set; }     // Arabic subject line
    
    [Required]
    public string BodyEn { get; set; }        // English HTML body (Scriban)
    
    [Required]
    public string BodyAr { get; set; }        // Arabic HTML body (Scriban)
    
    public bool IsSystem { get; set; }        // System templates can't be deleted
    
    [MaxLength(2000)]
    public string? PlaceholderSchema { get; set; } // JSON schema of available variables
}
```

## معالج القوالب (Renderer)

<!-- TemplateRenderer.cs -->
```csharp
public class TemplateRenderer : ITemplateRenderer
{
    public async Task<string> RenderAsync(string template, object data)
    {
        // Parse Scriban template
        var parsed = Template.Parse(template);
        if (parsed.HasErrors)
            throw new TemplateException(string.Join(", ", parsed.Messages));

        // Create script object from data
        var scriptObject = new ScriptObject();
        scriptObject.Import(data);

        var context = new TemplateContext();
        context.PushGlobal(scriptObject);

        return await parsed.RenderAsync(context);
    }
}
```

## نقاط نهاية القوالب

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/message-templates` | [List all templates] | JWT | `templates.view` |
| `GET` | `/message-templates/{id}` | [Get template detail] | JWT | `templates.view` |
| `POST` | `/message-templates` | [Create custom template] | JWT | `templates.create` |
| `PUT` | `/message-templates/{id}` | [Update template] | JWT | `templates.edit` |
| `DELETE` | `/message-templates/{id}` | [Delete (non-system only)] | JWT | `templates.delete` |
| `POST` | `/message-templates/{id}/preview` | [Render with sample data] | JWT | `templates.view` |

## ميزة المعاينة

معاينة القالب ببيانات نموذجية لاختبار المظهر قبل الإرسال.

<!-- Preview Request -->
```json
// POST /message-templates/{id}/preview
{
  "data": {
    "admin": { "name": "John Doe", "email": "john@example.com" },
    "tenant": { "name": "ACME Corp" },
    "otp_code": "123456"
  }
}

// Response: rendered HTML body
```

---

## See Also

- [نظام البريد الإلكتروني](../../technical-docs/03-features)
- [نظام الإشعارات](../../technical-docs/03-features)



---

# بنية تسجيل الدخول الموحد (SSO) (اتحاد وبديل Keycloak)

خادم مصادقة على مستوى المؤسسات قادر على استبدال Keycloak و Okta و Auth0. موفرو هوية OIDC مدمجون، تسجيل تطبيقات OAuth، فرض PKCE، وعزل اتحادات المستأجرين.

تم بناء SCRIPE كخادم إدارة هوية ووصول (IAM) كامل يعتمد على OpenIddict. يتعامل مع كلا جانبي معادلة SSO: الأول كموفر هوية متحد (عميل) يتصل بـ Google/Azure AD، والثاني كخادم تفويض OAuth2/OIDC يحل محل Keycloak.

## قدرات IAM هائلة

### Fingerprint موفرو الهوية الخارجيون العالميون والمخصصون للمستأجر

اتحد فوراً مع موفري OIDC/OAuth2 الخارجيين (Google، Azure AD، Okta، AWS Cognito). يمكن للمسؤولين المتميزين تكوين موفرين عالميين لجميع المستخدمين، بينما يمكن لمسؤولي المستأجرين ربط Azure AD أو مساحة العمل الخاصة بشركتهم المعزولة مباشرة من لوحة الإدارة، مما يتيح إعدادات SSO B2B بدون كود.

### KeyRound SCRIPE كخادم هوية

استبدل Keycloak بالكامل. سجل أنظمة أعمال الطرف الثالث وتطبيقات الهاتف المحمول واللوحات الخارجية مباشرة في SCRIPE عبر لوحة الإدارة. أصدر معرفات العملاء والأسرار، وتحكم في النطاقات، وقم بإنشاء رموز JWT على مستوى المؤسسة مدعومة بمخزن هويات SCRIPE.

### Shield فرض PKCE الصارم وإعداد بدون كود

تم القضاء على التدفق الضمني (Implicit Flow) القديم. يتم فرض جميع عمليات المصادقة بدقة عبر مفتاح إثبات تبادل التعليمات البرمجية (PKCE). قم بتبديل التكاملات بسهولة، وحدد قواعد تعيين المطالبات، وقم بإدارة الأسرار دون لمس سطر واحد من التعليمات البرمجية الخلفية.

### Building2 عزل مناطق المستأجرين المتعددين

كل مستأجر هو منطقة IAM معزولة. إذا اتصل المستأجر A بـ Corporate Azure AD الخاص به، فلن يكون لدى المستأجر B أي رؤية مطلقًا. يصدر المستأجر A بيانات اعتماد لتطبيقات OAuth الخاصة به دون تلويث البنية التحتية الجذرية العالمية.

## دليل إعداد IAM (لوحة الإدارة)

تكوين SCRIPE كبوابة المصادقة الأساسية الخاصة بك عبر واجهة الإدارة:

### Step 1: 1. ربط موفر هوية خارجي (وضع العميل)

انتقل إلى `/settings/identity-providers`. أدخل عنوان URL للاكتشاف/المرجع ومعرف العميل والسر من Azure AD أو Google. يمكنك وضع علامة على هذا الموفر كـ 'عالمي' (لجميع المستأجرين) أو ربطه بمستأجر معين.

### Step 2: 2. التعيين التلقائي للمطالبات

قم بتهيئة النطاقات المطلوبة (openid، profile، email). تقوم SCRIPE تلقائيًا بتعيين مطالبات JWT الخارجية (مثل `preferred_username`, `picture`, `given_name`) لملفات تعريف المسؤولين/المستخدمين الداخلية، مما يتيح توفير الوصول في الوقت المناسب (JIT) على الفور.

### Step 3: 3. فرض سياسات IAM

حدد ما إذا كان الموفر مخصصًا للمسؤولين (المكتب الخلفي) أو المستخدمين (المكتب الأمامي). روابط الهوية مكتوبة بصرامة - مما يمنع المستخدم الخارجي من التصعيد إلى جلسة مسؤول.

### Step 4: 4. تسجيل تطبيقات الطرف الثالث (وضع الخادم)

انتقل إلى `/settings/oauth-apps` لجعل SCRIPE مزود SSO للبرامج الخارجية (مثل تطبيق الهاتف المحمول المخصص الخاص بك). حدد ملفات التعريف العامة (SPA) أو السرية (الخلفية) بالكامل عبر واجهة المستخدم.

### Step 5: 5. Jwks Uri والاكتشاف

تشير التطبيقات الخارجية ببساطة بسلطتها إلى `https://your-scripe-instance.com`. تقدم SCRIPE تلقائيًا نقاط النهاية لتكوين `/.well-known/openid-configuration` والاكتشاف `/.well-known/jwks`.

## إعدادات مركز تحكم IAM

توفر لوحة الإدارة مركزي تحكم مخصصين لـ IAM: موفرو الهوية (للاتحاد الوارد) وتطبيقات OAuth (لقدرات خادم التفويض الصادر).

| Page | URL | Permission | Purpose |
| --- | --- | --- | --- |
| Identity Providers | /settings/identity-providers | identity_providers.view | CRUD management of external IdPs (Azure AD, Google, Okta, etc.) |
| OAuth Applications | /settings/oauth-apps | oauth_apps.view | Register third-party apps that login via SCRIPE as OIDC server |

## بنية OIDC المنفصلة

تفصل SCRIPE بوضوح بروتوكول المصافحة عن نموذج واجهة مستخدم تسجيل الدخول. عند العمل كطرف يعتمد على Azure AD، تعيد SCRIPE توجيه المستخدم، وتقبل إعادة الاتصال، وتتحقق من صحة JWT الخارجي، ثم تصدر JWT داخليًا خاصًا بها، مما يفصل بشكل كامل التفويض الداخلي عن الموفر الخارجي.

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

يطابق SCRIPE مفهوم Keycloak Realm بشكل مثالي من خلال أقسام المستأجرين. يرتبط موفرو الهوية وتطبيقات OAuth بشكل صارم بـ TenantId الخاص بهم. يدير SuperAdmins جميع المناطق عبر إمكانية 'دخول عالم المستأجرين'.

> [!TIP]
> قدرة B2B فائقة لـ SaaS: يمكن لعملائك إحضار موفر الهوية الخاص بهم. يمكن لمسؤول المستأجر تسجيل الدخول إلى لوحة إدارة SCRIPE، وتكوين Azure AD للشركات الخاصة بهم، ويمكن لموظفيهم على الفور تسجيل الدخول إلى مستأجرهم باستخدام SSO. صفر كود مطلوب.

---

## See Also

- [تسجيل الدخول الموحد (SSO)](../../technical-docs/04-security)
- [المصادقة (Authentication)](../../technical-docs/03-features)



---

# مجموعات المستخدمين (User Groups)

تعيين الأدوار والقيود المستند إلى المجموعات مع نطاق المستأجر والدمج التضافي.

توفر مجموعات المستخدمين طريقة قابلة للتطوير لتعيين الأدوار والقيود على مستوى الحقول لأعداد كبيرة من المشرفين.

## البنية

تنتمي كل مجموعة مستخدمين إلى مستأجر واحد وتتكون من ثلاثة أقسام: الأعضاء، الأدوار، والقيود.

**User Group Hierarchy**

```mermaid
graph TD
    tenant["Tenant"]
    group["UserGroup"]
    members["Members (Admins)"]
    roles["Assigned Roles"]
    restrictions["Field Restrictions"]
    jwt["JWT Claims"]
    tenant -->|"owns"| group
    group -->|"AdminUserGroup"| members
    group -->|"UserGroupRole"| roles
    group -->|"UserGroupRestriction"| restrictions
    members -->|"inherits"| jwt
    roles -->|"merge"| jwt
    restrictions -->|"merge"| jwt
```

## نموذج النطاق (Domain Model)

الكيانات الخاصة بمجموعات المستخدمين في وحدة الهوية.

| Entity | Purpose | Key Fields |
| --- | --- | --- |
| UserGroup | Named container for batch assignments | NameEn, NameAr, Code, TenantId, IsActive, Description |
| AdminUserGroup | Many-to-many junction (Admin ↔ Group) | AdminId, UserGroupId, JoinedAt |
| UserGroupRole | Assigns a Role to a Group | UserGroupId, RoleId |
| UserGroupRestriction | Field-level restriction per permission | UserGroupId, PermissionCode, RestrictedFieldsJson |

<!-- UserGroup.cs — Domain Entity -->
<!-- highlight lines: 1, 12, 13, 17, 18, 19, 20 -->
```csharp
public class UserGroup : AuditableEntity<Guid>, ITenantAwareEntity
{
    [Required, MaxLength(200)]
    public string NameEn { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? NameAr { get; set; }

    [Required, MaxLength(100)]
    public string Code { get; set; } = string.Empty;

    public Guid TenantId { get; set; }
    public bool IsActive { get; set; } = true;

    // Navigation
    public virtual Tenant Tenant { get; set; } = null!;
    public virtual ICollection<AdminUserGroup> Members { get; set; } = [];
    public virtual ICollection<UserGroupRole> Roles { get; set; } = [];
    public virtual ICollection<UserGroupRestriction> Restrictions { get; set; } = [];
}
```

## كيف يعمل عند تسجيل الدخول

عند دخول المشرف، تُجمع كل الأدوار من كل المجموعات بالدمج التضافي.

**Login → Group Resolution → JWT**

```mermaid
graph LR
    login["Admin Login"]
    direct["Direct Roles"]
    groups["Group Roles + Restrictions"]
    merge["Union/Merge"]
    cache["Cache Prime"]
    jwt["JWT Token"]
    login -->|"AdminRoles"| direct
    login -->|"AdminUserGroups"| groups
    direct --> merge
    groups --> merge
    merge -->|"Effective perms"| cache
    cache --> jwt
```

> [!NOTE]
> أدوار المجموعة والقيود تكون إضافية — لا يمكنها أبدًا إزالة التعيينات المباشرة للدور.

## إدارة الأعضاء

إضافة الأعضاء لا تتأثر بالتكرار (Idempotent).

| Operation | Method | Behavior |
| --- | --- | --- |
| Add Members | POST /usergroups/{id}/members | Idempotent — duplicates are silently ignored |
| Remove Member | DELETE /usergroups/{id}/members/{adminId} | Removes junction record; admin keeps direct roles |
| List Members | GET /usergroups/{id} | Detail response includes members array with admin metadata |

## تعيين الأدوار

تتبع تعيينات أدوار المجموعة نمط Nuke and Pave للتأكد من مطابقة قاعدة البيانات لواجهة المستخدم تمامًا.

## تقييدات الحقول

تتبع تقييدات المجموعة نفس نموذج الأدوار وتدمج جميع القيود بشكل موحد.

<!-- UserGroupRestriction Example -->
<!-- highlight lines: 3, 4, 11 -->
```json
// Group "Finance Team" restriction for "admins.view" permission
{
  "permissionCode": "admins.view",
  "restrictedFieldsJson": "["salary", "bankAccount", "ssn"]"
}

// At login, these fields are merged with direct role restrictions:
// Direct:   ["salary"]
// Group 1:  ["salary", "bankAccount", "ssn"]
// Group 2:  ["nationalId"]
// Effective: ["salary", "bankAccount", "ssn", "nationalId"]  ← UNION
```

## العمليات المتتالية (Cascade Operations)

تدعم المجموعات العمليات المجمعة الضخمة والحذف المتتالي (Soft Delete) للمشرفين المنتمين بشكل حصري لها.

**Cascade Delete Logic with Root Immunity**

```mermaid
graph TD
    trigger["Bulk Delete (Cascade = true)"]
    soft_del_group{{"Soft Delete Selected UserGroups"}}
    find_admins(["Retrieve Assigned Admins"])
    is_protected(["Check: IsProtected Admin?"])
    immune(["Skip (Root Admin Immune)"])
    soft_del_admin["Soft Delete Admin"]
    trigger --> soft_del_group
    soft_del_group --> find_admins
    find_admins --> is_protected
    is_protected -->|"Yes (System Root)"| immune
    is_protected -->|"No (Cascades)"| soft_del_admin
```

> [!NOTE]
> تتخطى العمليات المتتالية المشرفين المحميين بشكل آمن للحفاظ عليهم.

## نقاط نهاية الـ API (12)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | [Paginated list (SuperAdmin: all tenants)] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | [Groups for current user's tenant] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | [Full detail with members, roles, restrictions] | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | [Groups for a specific tenant] | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | [Create group (specify tenant)] | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | [Create group for JWT tenant] | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | [Update group metadata] | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | [Soft-delete group] | user_groups.delete | -- |
| `POST` | `/api/v1/usergroups/bulk/activate` | [Bulk activate groups (supports Cascade Admins)] | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | [Bulk deactivate groups (supports Cascade Admins)] | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | [Bulk soft-delete groups (supports Cascade Admins)] | user_groups.delete | -- |
| `POST` | `/api/v1/usergroups/{id}/members` | [Add members (idempotent)] | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | [Remove member] | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/roles` | [Set roles (nuke-and-pave)] | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | [Set restrictions (nuke-and-pave)] | user_groups.update | -- |

## وحدة الواجهة الأمامية

تتبع وحدة الواجهة الأمامية هيكل SCRIPE القياسي، وتقدم قائمة وأقسام للتحكم المستقل.

| Route | View | Description |
| --- | --- | --- |
| /user-groups | UserGroupsView | CRUD list with GenericCrudView — search, paginate, create, edit, delete |
| /user-groups/[id] | UserGroupDetailView | 3-tab detail — Members, Roles, Restrictions with mutation support |

> [!NOTE]
> يتم نطاقها للمستأجر ومراجعتها أمنياً بعناية.

---

## See Also

- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)
- [تعدد المستأجرين (Multi-Tenancy)](../../technical-docs/03-features)
- [إدارة المستخدمين](../../technical-docs/03-features)



---

# استوديو تخصيص صفحة تسجيل الدخول

تخصيص بصري لصفحة تسجيل الدخول مع 22 تخطيطًا، رموز تصميم، تحكم بالتراكب والضبابية، سمات فاتحة/داكنة، مجموعة إمكانية الوصول WCAG AA، ومعاينة مباشرة معزولة — بدون كتابة أي كود.

استوديو تخصيص تسجيل الدخول في SCRIPE هو محرر بصري قوي يتيح لمسؤولي المستأجرين تخصيص تجربة صفحة تسجيل الدخول بالكامل دون كتابة أي كود. يوفر الاستوديو واجهة مقسمة مع لوحات إعداد على اليسار ومعاينة iframe معزولة على اليمين. يتضمن الاستوديو 8 أقسام تكوين: المظهر، الألوان، الخطوط، الخلفية، التراكب، لوحة العلامة التجارية، إمكانية الوصول، والمتقدم.

## نظرة عامة على الاستوديو

يستخدم الاستوديو بنية لوحة مقسمة: اللوحة اليسرى تحتوي على 8 أقسام إعداد مبوبة (المظهر، الألوان، الخطوط، الخلفية، التراكب، لوحة العلامة التجارية، إمكانية الوصول، المتقدم) بينما توفر اللوحة اليمنى iframe معزول يعرض صفحة تسجيل الدخول مع حقن متغيرات CSS مباشر عبر postMessage.

| Component | Description | Technology |
| --- | --- | --- |
| Configuration Panels | Tabbed sidebar with Appearance, Colors, Typography, Overlay controls | React + Zustand |
| Live Preview | Sandboxed iframe with real-time CSS variable injection | iframe + postMessage |
| Device Toggles | Desktop / Tablet / Mobile responsive preview | CSS resize |
| Draft System | All changes are draft until explicit publish | API + optimistic concurrency |

> [!TIP]
> جميع تغييرات الاستوديو تعمل في وضع المسودة. صفحة تسجيل الدخول الحية لن تتأثر أبدًا حتى تنقر صراحة على نشر.

## 22 تخطيطًا لتسجيل الدخول

يأتي SCRIPE مع 22 تخطيطًا جاهزًا للإنتاج في أربع فئات: تخطيطات مقسمة T1 (6) تتميز بلوحة علامة تجارية، تخطيطات صفحة كاملة T2 (8) لتجارب غامرة، تخطيطات مركزية T3 (4) بتصميم بطاقات، وتخطيطات خاصة T4 (4) بمعالجات سينمائية وفنية.

| # | Layout | Type | Overlay | Branding Panel |
| --- | --- | --- | --- | --- |
| 1 | split-right | Split | ❌ | ✅ |
| 2 | split-left | Split | ❌ | ✅ |
| 3 | centered | Full-page | ❌ | ❌ |
| 4 | branded-full | Full-page | ✅ | ❌ |
| 5 | overlay | Full-page | ✅ | ❌ |
| 6 | simple | Full-page | ❌ | ❌ |
| 7 | magazine | Split | ❌ | ✅ |
| 8 | compact-sidebar | Split | ❌ | ✅ |
| 9 | floating-card | Full-page | ❌ | ❌ |
| 10 | immersive | Full-page | ✅ | ❌ |
| 11 | glass-morphism | Full-page | ✅ | ❌ |
| 12 | corner-card | Full-page | ✅ | ❌ |
| 13 | vertical-split | Split | ❌ | ✅ |
| 14 | diagonal-split | Split | ❌ | ✅ |

> [!NOTE]
> تعرض التخطيطات المقسمة مكون LoginBranding مع تحكم مستقل بالتراكب/الضبابية. تطبق تخطيطات الصفحة الكاملة الخلفية والتراكب على الحاوية بأكملها. لكل من التخطيطات المركزية والخاصة استراتيجيات عرض خاصة.

## خط أنابيب رموز التصميم

يعتمد نظام التخصيص على خط أنابيب شامل لرموز التصميم. يتم تحويل إعدادات المستأجر المخزنة كـ JSON إلى رموز تصميم دلالية وحقنها في DOM المباشر، بما في ذلك 23+ قاعدة CSS خاصة بإمكانية الوصول.

**Token Pipeline**

```mermaid
graph LR
    store["Tenant Settings (JSON)"]
    tokens(["Design Tokens (24)"])
    css{{"CSS Variables"}}
    dom(["Live DOM"])
    store --> tokens
    tokens --> css
    css --> dom
```

| Token | CSS Variable | Default | Controlled By |
| --- | --- | --- | --- |
| color.primary | --login-primary | hsl(var(--primary)) | Color picker |
| color.background | --login-bg | hsl(var(--background)) | Background tab |
| color.surface | --login-surface | hsl(var(--card)) | Appearance tab |
| overlay.opacity | --login-overlay-opacity | 0.5 | Overlay slider |
| overlay.color | --login-overlay-color | #000000 | Overlay color picker |
| overlay.blur | --login-overlay-blur | 0px | Overlay blur slider |
| spacing.formWidth | --login-form-width | 420px | Spacing controls |
| spacing.cardPadding | --login-card-padding | 32px | Spacing controls |
| radius.card | --login-radius-card | 16px | Radius slider |
| bg.gradient | --login-bg-gradient | none | Background tab |
| bg.image | --login-bg-image | none | Background upload |

## التحكم بالخلفية والتراكب

تتكيف عناصر التحكم بالخلفية والتراكب بناءً على نوع التخطيط المحدد.

| Layout Type | Background Image | Overlay Support | Branding Panel |
| --- | --- | --- | --- |
| Full-page (centered, branded-full, overlay, etc.) | On wrapper div | ✅ Where applicable | ❌ |
| Split (split-right, magazine, etc.) | On branding panel only | ✅ On form + branding sections | ✅ Independent controls |

> [!WARNING]
> للتخطيطات المقسمة، يتم تحديد نطاق التراكب على قسم النموذج ولوحة العلامة التجارية بشكل مستقل. يتم إصدار متغيرات CSS بقيمة 0 بشكل صحيح.

## بنية السمة الفاتحة/الداكنة

يدعم مُخصص تسجيل الدخول إعدادات مستقلة للوضع الفاتح والداكن. عند تفعيل الوضع الداكن، يتم إصدار مجموعة منفصلة من متغيرات CSS للوحة الداكنة.

| Feature | Light Mode | Dark Mode |
| --- | --- | --- |
| Color scheme | Default palette | Dark panel overrides |
| Form background | Light surface | Dark surface (--login-dark-form-bg) |
| Text color | Dark text | Light text (--login-dark-text) |
| Input styling | Standard borders | Dark input backgrounds |
| Overlay vars | Standard panel overlay | Separate dark panel overlay vars |

## لوحة العلامة التجارية

توفر لوحة العلامة التجارية (مرئية في التخطيطات المقسمة) عناصر تحكم مخصصة لجانب العلامة التجارية من صفحة تسجيل الدخول.

| Setting | CSS Variable | Description |
| --- | --- | --- |
| Logo URL | --login-branding-logo | Tenant logo displayed in branding panel |
| Company Name | --login-branding-name | Company name text |
| Headline | --login-branding-headline | Login page headline text |
| Subtitle | --login-branding-subtitle | Login page subtitle text |
| Background | Inherited from bg tokens | Background image/gradient/color |
| Overlay | --login-panel-overlay-* | Independent overlay on branding panel |

## مسودة / نشر / استرجاع

ينفذ الاستوديو سير عمل آمن (مسودة ← معاينة ← نشر) باستخدام التحكم بالتزامن المتفائل.

**Publish Workflow**

```mermaid
graph TD
    edit["Edit in Studio (Draft)"]
    preview(["Live Preview (iframe)"])
    save{{"Save Draft (API)"}}
    publish(["Publish (version++)"])
    rollback["Rollback (any snapshot)"]
    edit --> preview
    preview --> save
    save --> publish
    publish -->|"If needed"| rollback
```

> [!NOTE]
> يمنع التزامن المتفائل فقدان البيانات من التحرير المتزامن. إذا نشر مسؤول آخر أثناء تحريرك، سيتم رفض نشرك (409).

## الوضع الآمن

الوضع الآمن هو آلية طوارئ احتياطية تتجاوز جميع تخصيصات العلامة التجارية للمستأجر وتستعيد إعدادات المنصة الافتراضية.

## التحكم بالوصول

يتبع تخصيص تسجيل الدخول نموذج التحكم بالوصول المبني على الأدوار في SCRIPE. يتطلب فتح استوديو التخصيص صلاحية branding.manage.

| Action | System Admin | Tenant Admin (perm) | Regular Admin |
| --- | --- | --- | --- |
| Open Customizer Studio | ✅ | ✅ | ❌ |
| Edit login branding | ✅ | ✅ | ❌ |
| Publish changes | ✅ | ✅ | ❌ |
| Rollback settings | ✅ | ✅ | ❌ |
| Activate safe mode | ✅ | ❌ | ❌ |
| Toggle dark/light | ✅ | ✅ | ✅ |

## بنية الوحدة

يتبع مُخصص تسجيل الدخول البنية النظيفة المعيارية القياسية لـ SCRIPE مع طبقات النطاق والبيانات والعرض، بما في ذلك AccessibilityPanel لإعدادات وملفات تعريف WCAG.

<!-- Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── data/              # API services, repositories
│   ├── domain/            # Entities, types, interfaces
│   └── presentation/
│       ├── components/
│       │   ├── StylePanel.tsx        # Main config panels
│       │   ├── LoginPreviewShell.tsx  # Live preview iframe
│       │   └── ...
│       ├── hooks/
│       │   ├── useLoginBrandingTokens.ts  # Token → CSS pipeline
│       │   └── ...
│       └── views/
│           └── CustomizerView.tsx    # Studio layout
```

> [!TIP]
> تم تعريف مكونات BgControls و PresetDots عمدًا على مستوى الوحدة (وليس مضمنة) لمنع React من إزالة/إعادة تركيب حقول الإدخال أثناء إعادة العرض.

---

## See Also

- [تعدد المستأجرين (Multi-Tenancy)](../../technical-docs/03-features)
- [المصادقة (Authentication)](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Theme Marketplace

40 premium branding packages, 7 categories, 5 pricing tiers, per-page overrides, copy-on-apply snapshot semantics, and a full clean-architecture data layer — all seeded and ready to browse.

The Theme Marketplace is SCRIPE's curated catalog of 40 production-ready branding packages. Each theme is a comprehensive visual identity — not just a color swap — containing 50+ design tokens spanning colors, typography, spacing, overlay, dark mode, branding panel, and per-page overrides for Login, Forgot Password, and Reset Password pages. Themes are stored as structured JSON in the LoginTheme entity, browsable via a full-page gallery with rich filtering, and applied to tenant settings with copy-on-apply snapshot semantics that permanently isolate applied configurations from future marketplace updates.

## Marketplace Architecture

The Theme Marketplace follows a pipeline architecture: backend seeder populates the LoginTheme table with 40 records → API exposes paginated list, detail, and apply endpoints → frontend gallery renders themes with advanced filtering → apply action snapshots the ThemeDataJson into tenant's DraftBrandingJson → publish propagates to LiveBrandingJson. Each layer is fully decoupled.

### Data Flow Pipeline

1. LoginThemeSeeder.cs seeds 40 themes at application startup (upsert-safe). 2. ThemesController exposes GET /themes (list), GET /themes/{id} (detail), POST /themes/{id}/apply (apply). 3. Frontend ThemeMarketplaceService calls the API via IApiService. 4. ThemeMarketplaceMapper converts DTOs to domain entities. 5. ThemeMarketplaceRepository orchestrates services + mappers. 6. useThemeMarketplace hook provides ViewModel state. 7. ThemeGalleryView renders the marketplace UI.

**Theme Marketplace Pipeline**

```mermaid
graph LR
    seeder["LoginThemeSeeder (40 themes)"]
    db(["LoginTheme Table (ThemeDataJson)"])
    api{{"Themes API (list/detail/apply)"}}
    gallery(["ThemeGalleryView (browse + filter)"])
    draft["DraftBrandingJson (copy-on-apply)"]
    seeder --> db
    db --> api
    api --> gallery
    gallery -->|"Apply"| draft
```

### Clean Architecture Layers

The marketplace follows SCRIPE's standard 3-layer module structure: Domain layer (ThemeDetail entity, IThemeMarketplaceRepository, IThemeMarketplaceService interfaces), Data layer (ThemeMarketplaceService, ThemeMarketplaceRepository, ThemeMarketplaceMapper, ThemeMarketplaceTypes models), and Presentation layer (ThemeGalleryView, ThemeManagementView, ThemeDetailModal, ThemeCard, useThemeMarketplace hook).

<!-- Theme Marketplace Module Structure -->
```text
src/modules/system/customization/
├── src/
│   ├── domain/
│   │   ├── entities/ThemeDetail.ts         # Rich domain entity
│   │   └── interfaces/
│   │       ├── IThemeMarketplaceService.ts  # HTTP service contract
│   │       └── IThemeMarketplaceRepository.ts
│   ├── data/
│   │   ├── models/ThemeMarketplaceTypes.ts  # Raw DTOs
│   │   ├── services/ThemeMarketplaceService.ts
│   │   ├── repositories/ThemeMarketplaceRepository.ts
│   │   └── mappers/ThemeMarketplaceMapper.ts
│   └── presentation/
│       ├── views/
│       │   ├── ThemeGalleryView.tsx       # 26KB — Full-page marketplace
│       │   └── ThemeManagementView.tsx    # 12KB — Admin CRUD
│       ├── components/
│       │   ├── ThemeDetailModal.tsx       # 28KB — Detail + preview
│       │   └── ThemeCard.tsx             # Gallery card
│       └── hooks/
│           └── useThemeMarketplace.ts    # ViewModel hook
```

## LoginTheme Entity

Each marketplace theme is stored as a LoginTheme entity in the Identity module's database. The entity extends AuditableEntity, providing soft-delete, audit trail, and optimistic concurrency. The core data is stored in ThemeDataJson — a JSON column containing the full design specification.

### Entity Fields

| Field | Type | Description |
| --- | --- | --- |
| Name | string (unique) | Human-readable theme name (e.g., 'Midnight Aurora') |
| Category | enum | corporate, creative, dark, elegant, luxury, minimal, nature |
| Description | string | Marketing-quality description of the visual identity |
| ThumbnailUrl | string? | Preview image URL for gallery cards |
| PreviewUrl | string? | Full-size preview for the detail modal |
| ThemeDataJson | JSON | Complete design specification (50+ tokens) |
| Tier | enum | Free, Starter, Professional, Enterprise, StandaloneAddon |
| IsSystemTheme | bool | System themes are seeded and cannot be deleted |
| IsActive | bool | Inactive themes hidden from gallery |
| Tags | string? | Comma-separated search tags |
| Version | string | Semantic version (e.g., '1.0.0') |
| Author | string | Creator identifier |
| LikesCount | int | Engagement: how many tenants favorited |
| AppliedCount | int | Usage: how many tenants applied |

## ThemeDataJson Schema (50+ Design Tokens)

The ThemeDataJson column stores a comprehensive JSON object containing every visual parameter needed to fully render a branded login page. The schema is versioned and contains 7 major sections: layout, colors, dark mode colors, typography, spacing, overlay, and branding panel. Each token maps directly to a CSS custom property via the useLoginBrandingTokens pipeline.

### Layout Configuration

Controls the page structure: selectedLayout (one of 22 layout identifiers), loginPosition (left/center/right), formWidth, formMaxWidth, containerPadding, and formAlignment. Layout selection determines which rendering strategy the LoginPage component uses.

### Color System (16 Tokens)

The colors section defines the complete light-mode palette: primaryColor (brand accent), secondaryColor (complementary), backgroundColor (page background), formBackground (form card), textColor (primary text), secondaryTextColor (muted text), inputBackground (form input fields), inputBorderColor, inputTextColor, buttonColor (primary CTA), buttonTextColor, buttonHoverColor, linkColor, linkHoverColor, borderColor (general borders), and accentColor (highlights/badges).

### Dark Mode Color System (10 Tokens)

Independent dark-mode palette: darkEnabled (boolean toggle), darkFormBackground, darkTextColor, darkInputBackground, darkInputBorderColor, darkInputTextColor, darkButtonColor, darkButtonTextColor, darkSecondaryTextColor, and darkBorderColor. These tokens are emitted as --login-dark-* CSS variables and activated via the [data-theme='dark'] selector.

### Typography Configuration (8 Tokens)

Controls all text rendering: fontFamily (Google Fonts name, e.g., 'Playfair Display'), headingFontFamily (optional separate heading font), fontSize (base size in px), headingSize, labelSize, inputFontSize, fontWeight (normal/medium/semibold/bold), and letterSpacing. Fonts are loaded dynamically via the Google Fonts CDN.

### Spacing & Dimensions (6 Tokens)

Controls layout geometry: borderRadius (global border-radius in px), inputBorderRadius, buttonBorderRadius, inputHeight (in px), buttonHeight, and gap (spacing between form elements). These values are emitted as CSS custom properties and applied uniformly across all 22 layouts.

### Overlay & Effects (8 Tokens)

Controls visual effects layered on backgrounds: overlayColor (RGBA), overlayOpacity (0–100%), overlayBlur (0–20px in Gaussian blur), backgroundType ('color', 'gradient', 'image'), backgroundValue (CSS gradient string or image URL), backgroundSize, backgroundPosition, and backgroundRepeat. Overlay settings can be scoped to the form section or branding panel independently.

### Branding Panel Configuration (12 Tokens)

Controls the branding side of split layouts: panelLogo (URL), panelHeadline (heading text), panelSubtitle (subheading text), panelHeadlineColor, panelSubtitleColor, panelBackgroundType, panelBackgroundValue, panelOverlayColor, panelOverlayOpacity, panelOverlayBlur, panelLogoSize (small/medium/large), and panelAlignment (left/center/right). These tokens are only rendered in T1 Split layouts.

| Section | Token Count | CSS Prefix | Controlled By |
| --- | --- | --- | --- |
| Layout | 6 | --login-layout-* | Layout selector tab |
| Colors (Light) | 16 | --login-* | Color picker tab |
| Colors (Dark) | 10 | --login-dark-* | Dark mode panel |
| Typography | 8 | --login-font-* | Typography tab |
| Spacing | 6 | --login-spacing-* | Spacing controls |
| Overlay | 8 | --login-overlay-* | Overlay panel |
| Branding Panel | 12 | --login-panel-* | Branding settings |

## Per-Page Branding Architecture

Each theme can define independent visual overrides for three authentication pages: Login, Forgot Password, and Reset Password. The 'pages' block in ThemeDataJson contains page-specific layout, headline, subtitle, overlay, and background settings that are merged on top of the global design when that page is active. This enables a single theme to present different messaging and visual treatments for different auth flows.

### Pages Block Structure

The 'pages' object in ThemeDataJson contains three optional keys: 'login', 'forgotPassword', and 'resetPassword'. Each key maps to a page override object with fields: selectedLayout, panelHeadline, panelSubtitle, overlayColor, overlayOpacity, backgroundType, backgroundValue, and any other token that should differ from the global configuration.

<!-- Per-Page Override Structure -->
```json
{
  "version": "2.0",
  "selectedLayout": "split-right",
  "primaryColor": "#1e40af",
  "fontFamily": "Inter",
  // ... 50+ global tokens ...
  "pages": {
    "login": {
      "panelHeadline": "Welcome Back",
      "panelSubtitle": "Sign in to continue"
    },
    "forgotPassword": {
      "selectedLayout": "centered",
      "panelHeadline": "Password Recovery",
      "panelSubtitle": "We'll help you get back in",
      "overlayColor": "rgba(30, 64, 175, 0.3)"
    },
    "resetPassword": {
      "panelHeadline": "Create New Password",
      "panelSubtitle": "Choose a strong password"
    }
  }
}
```

### Merge Strategy

When a tenant previews a theme's Forgot Password page, the frontend merges the global design tokens with the forgotPassword override using spread semantics: { ...globalTokens, ...pages.forgotPassword }. This means any token not specified in the page override inherits from the global design — only the explicitly overridden values change. The merge happens in the previewTheme() function in useStudioViewModel.ts.

> [!NOTE]
> Each auth page can have its own layout, headline, subtitle, and overlay without affecting the other pages. The Login page might use a full-image corporate layout while Forgot Password uses a clean centered card — all within the same theme.

## 40-Theme Catalog Overview

SCRIPE ships with 40 meticulously designed branding packages. Each theme is a unique visual identity crafted for a specific market segment or brand aesthetic. Themes span 7 categories, use 30+ different Google Fonts, cover all 22 layouts, and include per-page branding overrides for Login, Forgot Password, and Reset Password.

### Design Diversity Matrix

The 40-theme catalog achieves maximum diversity across multiple axes: each theme uses a unique Google Font pairing, no two themes share the same color palette, all 7 categories are represented, and the layout distribution covers T1 Split (16), T2 Full-Page (12), T3 Centered (6), and T4 Special (6). This ensures every tenant can find a theme that matches their brand identity.

| Layout Family | Theme Count | Percentage |
| --- | --- | --- |
| T1 Split (split-right, split-left, magazine, etc.) | 16 | 40% |
| T2 Full-Page (branded-full, overlay, immersive) | 12 | 30% |
| T3 Centered (centered, floating-card) | 6 | 15% |
| T4 Special (glass-morphism, corner-card) | 6 | 15% |

## 5-Tier Pricing Model

Themes are organized into 5 pricing tiers that align with SCRIPE's edition system. Each tier provides increasing design sophistication and customization depth. Tier enforcement is handled by the theme marketplace frontend — themes from higher tiers display an 'Upgrade Required' badge and disable the Apply button for tenants on lower editions.

| Tier | Themes | Font Complexity | Design Level |
| --- | --- | --- | --- |
| Free | 8 | Standard (Inter, Poppins) | Clean, professional |
| Starter | 8 | Premium (Outfit, Nunito Sans) | Rich palettes, gradients |
| Professional | 10 | Editorial (DM Serif, Sora) | Glass-morphism, multi-tone |
| Enterprise | 8 | Luxury (Cormorant, Italiana) | Cinematic, exclusive dark |
| Standalone Add-on | 6 | Display (Cinzel Decorative) | Botanical, Art Deco, Brutalist |

## 7 Theme Categories

Every theme belongs to exactly one category. Categories enable intuitive gallery browsing and filtering. The distribution ensures broad coverage: Corporate (8), Creative (6), Dark (6), Minimal (5), Elegant (5), Luxury (5), Nature (5).

| Category | Count | Target Market | Design DNA |
| --- | --- | --- | --- |
| Corporate | 8 | Finance, consulting, law | Serif/sans-serif pairs, navy/gray, subtle gradients |
| Creative | 6 | Agencies, startups, tech | Vibrant colors, Poppins/Quicksand, animated gradients |
| Dark | 6 | Dev tools, media, gaming | Deep backgrounds, cyan/amber accents, glass effects |
| Minimal | 5 | Productivity, SaaS | Monochromatic, whitespace, thin borders |
| Elegant | 5 | Beauty, fashion, hospitality | Rose gold, Playfair Display, delicate overlays |
| Luxury | 5 | High-end, private banking | Black/gold, Italiana, full-bleed imagery |
| Nature | 5 | Sustainability, wellness | Forest greens, terracotta, rounded shapes |

## Frontend Component Inventory

The Theme Marketplace frontend consists of 8 purpose-built components spanning 3 pages and 1 modal. Each component follows SCRIPE's presentation-layer patterns using domain entities (never DTOs) and consuming data exclusively through the DI container.

| Component | Size | Purpose |
| --- | --- | --- |
| ThemeGalleryView | 26KB | Full-page marketplace — hero, filters, grid/list, pagination |
| ThemeManagementView | 12KB | Admin CRUD — DataTable with bulk operations |
| ThemeDetailModal | 28KB | Detail preview — feature matrix, apply, like/favorite |
| ThemeCard | ~5KB | Gallery card — palette strip, font preview, engagement |
| ThemeMarketplacePanel | ~4KB | Inline studio panel with quick-apply |

## Theme Application Flow

Applying a marketplace theme follows a 5-step pipeline: 1. User clicks Apply on a theme. 2. Frontend reads the theme's ThemeDataJson. 3. previewTheme() in useStudioViewModel merges the design tokens (including per-page overrides) into the current StudioDraft. 4. The merged draft is saved to the tenant's DraftBrandingJson via PUT /tenants/{id}/settings. 5. Admin publishes the draft to make it live.

### Copy-on-Apply Snapshot Semantics

When a theme is applied, the ThemeDataJson is COPIED into the tenant's DraftBrandingJson — not linked. This means the tenant's branding is permanently isolated from future marketplace updates. If the theme is updated in v2.0, existing tenants who applied v1.0 retain their v1.0 snapshot. This prevents unexpected visual changes to production login pages.

> [!WARNING]
> Copy-on-apply is a deliberate architectural decision. It trades storage efficiency for deployment safety — a critical requirement for enterprise tenants who negotiate specific branding contracts.

### Preview Before Apply

The previewTheme() function in useStudioViewModel.ts performs a non-destructive preview by temporarily injecting theme tokens into the draft state. The preview is displayed in the sandboxed iframe via postMessage CSS variable injection. The draft is NOT saved until the user explicitly confirms the application. Canceling the preview restores the previous draft state.

**Theme Apply Flow**

```mermaid
graph TD
    browse["Browse Gallery"]
    preview(["previewTheme() (non-destructive)"])
    confirm{{"Confirm Apply"}}
    snapshot(["Copy ThemeDataJson to DraftBrandingJson"])
    publish["Publish Draft (version++)"]
    browse --> preview
    preview --> confirm
    confirm --> snapshot
    snapshot --> publish
```

## Backend Seeding Architecture

All 40 themes are seeded at application startup by LoginThemeSeeder.cs. The seeder uses an upsert-safe strategy: it checks for existing themes by Name and only inserts new ones — existing themes are never overwritten. This ensures idempotent deployment across environments.

### Build() Helper Architecture

The seeder uses a fluent Build() helper with ThemeMeta and ThemeDesign records for clean theme definition. ThemeMeta contains name, category, tier, description, author, version, and tags. ThemeDesign contains all 50+ design tokens plus per-page overrides (PageOverrideDesign records for ForgotPassword and ResetPassword). The BuildFullThemeJson() method serializes the ThemeDesign record into the JSON format expected by the frontend.

<!-- LoginThemeSeeder.cs — Build() Helper -->
```csharp
// ThemeMeta: name, category, tier, description, author, version, tags
// ThemeDesign: 50+ tokens + PageOverrideDesign records

private static LoginTheme Build(ThemeMeta meta, ThemeDesign design)
{
    return new LoginTheme
    {
        Name = meta.Name,
        Category = meta.Category,
        Tier = meta.Tier,
        Description = meta.Description,
        Author = meta.Author,
        Version = meta.Version,
        Tags = meta.Tags,
        IsSystemTheme = true,
        IsActive = true,
        ThemeDataJson = BuildFullThemeJson(design),
    };
}
```

### Upsert-Safe Strategy

The seeder queries all existing theme names before processing. For each of the 40 themes, it checks the existing set — if the name exists, the theme is skipped. New themes are added to the DbContext in a single batch and saved with one SaveChangesAsync call. This makes the seeder safe to run repeatedly without duplicating themes or losing manual edits.

## Marketplace Governance

Theme access is controlled by a combination of edition-based tier enforcement and permission-based administrative access. The marketplace respects SCRIPE's multi-tenancy model — themes are globally visible but apply operations are scoped to the current tenant.

| Action | Required Permission | Enforcement |
| --- | --- | --- |
| Browse marketplace | branding.view | Frontend visibility |
| Apply theme | branding.manage | Backend verification |
| Manage themes (CRUD) | themes.manage | System Admin only |
| Like/favorite | branding.view | Per-admin tracking |

## Theme API Endpoints

The theme marketplace exposes endpoints through the existing TenantSettings and Themes controllers. Theme data is served as part of the branding configuration pipeline.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/v1/themes | Paginated list with category, tier, search filters |
| GET | /api/v1/themes/{id} | Full detail including ThemeDataJson + counters |
| POST | /api/v1/themes/{id}/apply | Apply to current tenant's draft settings |
| POST | /api/v1/themes/{id}/like | Toggle like/favorite for current admin |
| POST | /api/v1/themes | Create new theme (System Admin) |
| PUT | /api/v1/themes/{id} | Update theme (System Admin) |
| DELETE | /api/v1/themes/{id} | Soft-delete theme (System Admin) |

## Source File Reference

Backend: LoginThemeSeeder.cs (seeder), LoginTheme.cs (entity), ThemeConfiguration.cs (EF config)

Frontend: ThemeGalleryView.tsx, ThemeManagementView.tsx, ThemeDetailModal.tsx, ThemeCard.tsx

Data Layer: ThemeMarketplaceService.ts, ThemeMarketplaceRepository.ts, ThemeMarketplaceMapper.ts, ThemeMarketplaceTypes.ts

Domain Layer: ThemeDetail.ts (entity), IThemeMarketplaceService.ts, IThemeMarketplaceRepository.ts

ViewModel: useThemeMarketplace.ts (gallery state), useStudioViewModel.ts (preview/apply integration)

---

## See Also

- [استوديو تخصيص صفحة تسجيل الدخول](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Multi-Page Branding

Independent visual customization for Login, Forgot Password, and Reset Password pages — shared design tokens with per-page overrides, isolated preview, and theme integration.

Multi-Page Branding extends SCRIPE's Login Customizer Studio to support independent visual configurations for all three authentication pages: Login, Forgot Password, and Reset Password. Instead of forcing a single visual identity across all auth flows, Multi-Page Branding allows tenants to present context-appropriate messaging, layouts, and visual treatments for each page. A shared global design provides consistency, while per-page overrides enable targeted differentiation — all managed through the same zero-code studio interface.

## Supported Authentication Pages

SCRIPE's authentication system exposes three distinct pages, each serving a different user intent. Multi-Page Branding allows independent customization of all three while maintaining visual consistency through shared design tokens.

| Page | Purpose | Key Messages |
| --- | --- | --- |
| Login | Primary authentication entry | First impression, strong brand statement |
| Forgot Password | Password recovery | Reassuring messaging, trust-building visuals |
| Reset Password | New password creation | Action-oriented, minimal distractions |

Login Page — The primary authentication entry point. Users enter their credentials (email + password) to access the platform. This page receives the most visual attention as it creates the first impression of the tenant's brand.

Forgot Password Page — The password recovery entry point. Users enter their email to receive a reset link. This page benefits from reassuring messaging ('We'll help you get back in') and softer visual treatments that convey trust and care.

Reset Password Page — The password change confirmation page. Users set a new password using the link from their email. This page benefits from action-oriented messaging ('Create your new password') and clear, focused layouts that minimize distraction.

> [!NOTE]
> Each page can independently configure: layout, headline, subtitle, background, overlay, and any design token. Tokens not explicitly overridden inherit from the global configuration — enabling 'configure once, override selectively' workflow.

## State Isolation Model

Multi-Page Branding uses a layered state model. The global StudioDraft contains the base configuration for all pages. Each page has an optional override object (pageOverrides.login, pageOverrides.forgotPassword, pageOverrides.resetPassword) that stores only the tokens that differ from the global. This minimizes storage and simplifies diff tracking.

### Global Layer (Shared Tokens)

The global layer contains all 50+ design tokens: colors, typography, spacing, overlay, dark mode, and branding panel settings. These tokens apply to ALL auth pages by default. The global layer is always defined — it is never empty.

### Page Override Layer (Per-Page Tokens)

Each page's override layer contains ONLY the tokens that differ from the global configuration. For example, if the Forgot Password page has a different headline and subtitle but shares all colors and typography, only panelHeadline and panelSubtitle are stored in the override. Empty fields inherit from the global layer.

**Settings Resolution Chain**

```mermaid
graph TD
    global["Global Settings (50+ tokens)"]
    override(["Per-Page Overrides (pages.forgotPassword.*)"])
    merged(["Merged Result (global + override)"])
    global -->|"Base"| merged
    override -->|"Override"| merged
```

### Runtime Merge Strategy

When the studio switches to a specific page tab, the effective configuration is computed as: effectiveConfig = { ...globalDraft, ...pageOverrides[currentPage] }. This spread-merge ensures that page-specific overrides take precedence while all unspecified tokens fall through to the global values. The merge is performed in the previewTheme() function and in the CSS token emission pipeline.

> [!WARNING]
> The merge is a shallow spread — nested objects (like darkColors or overlay) are replaced entirely, not deep-merged. This is intentional: if a page overrides the overlay, it should control the complete overlay configuration, not inherit partial values from the global.

## Studio Integration — Page Tabs

The Customizer Studio sidebar includes a page tab strip (AuthPageTabs component) that allows switching between Login, Forgot Password, and Reset Password. When the active tab changes, the studio loads the corresponding page override (if any) and merges it with the global draft for preview. The preview iframe navigates to the selected auth page route.

### AuthPageTabs Component

The AuthPageTabs component renders a horizontal tab bar with 3 tabs (Login, Forgot Password, Reset Password). Each tab displays the page name and an optional 'Customized' badge if per-page overrides exist. Clicking a tab updates the activePage state in the studio, triggers a preview refresh, and loads the page-specific sidebar panel settings.

| Tab | Key | Default Active |
| --- | --- | --- |
| Login | login | ✅ Yes (default) |
| Forgot Password | forgotPassword | No |
| Reset Password | resetPassword | No |

### Tab Switching Flow

When a user switches tabs: 1. The activePage state is updated to 'login', 'forgotPassword', or 'resetPassword'. 2. The sidebar panels reload with merged values (global + page override). 3. The preview iframe receives an updated postMessage with the merged CSS variables. 4. The iframe URL changes to the corresponding auth route (e.g., /login-preview, /forgot-password-preview, /reset-password-preview). 5. Any changes made in the sidebar are saved to the page override, not the global draft.

### Per-Page Editing

When a user modifies a setting while a non-login page is active (e.g., Forgot Password), the change is saved to pageOverrides.forgotPassword — not to the global draft. The studio tracks which page is active and routes edits accordingly. This ensures that changing the forgot-password headline does not affect the login page's headline.

### Reset to Global

Each page tab includes a 'Reset to Global' action that removes all per-page overrides for that page, reverting it to the global configuration. This is useful when a tenant wants to undo page-specific customizations and restore visual consistency across all auth pages.

## Theme Marketplace Integration

When a marketplace theme includes per-page overrides (pages.forgotPassword, pages.resetPassword), the previewTheme() function in useStudioViewModel.ts automatically imports those overrides into the studio's pageOverrides state. This means applying a theme with per-page branding instantly populates all three auth pages with the theme's intended visual treatment.

### Page Override Import

The previewTheme() function checks for the 'pages' key in the theme's ThemeDataJson. If found, it extracts the forgotPassword and resetPassword objects and stores them as pageOverrides. If the theme does not include page overrides, the existing pageOverrides are preserved (or cleared, depending on the apply mode).

**Theme Import with Per-Page Merge**

```mermaid
graph TD
    apply["Apply Theme (from marketplace)"]
    global2(["Merge 50+ global tokens to draft"])
    pages{{"Check theme.pages for overrides"}}
    merge(["Merge each page's overrides to draft"])
    apply --> global2
    global2 --> pages
    pages --> merge
```

### Backward Compatibility

Themes without a 'pages' block are fully backward-compatible. The absence of page overrides means all three auth pages use the global design — the same behavior as themes created before the Multi-Page Branding feature. No migration is required for existing themes.

## Data Serialization & Persistence

Per-page overrides are stored in the tenant's DraftBrandingJson alongside the global configuration. The JSON structure contains a top-level 'pageOverrides' object with 'login', 'forgotPassword', and 'resetPassword' keys. Each key maps to a flat token object. On publish, the entire structure (global + pageOverrides) is promoted to LiveBrandingJson.

### Stored JSON Schema

The DraftBrandingJson stores: { selectedLayout, primaryColor, ...(all global tokens), pageOverrides: { login: { panelHeadline, panelSubtitle, ... }, forgotPassword: { selectedLayout, panelHeadline, overlayColor, ... }, resetPassword: { selectedLayout, panelHeadline, ... } } }. Only non-null override tokens are persisted — empty pages are not stored to save space.

<!-- Per-Page Override Structure -->
```json
{
  "version": "2.0",
  "selectedLayout": "split-right",
  "primaryColor": "#1e40af",
  "fontFamily": "Inter",
  "pageOverrides": {
    "login": {
      "panelHeadline": "Welcome Back",
      "panelSubtitle": "Sign in to continue"
    },
    "forgotPassword": {
      "selectedLayout": "centered",
      "panelHeadline": "Password Recovery",
      "panelSubtitle": "We'll help you get back in",
      "overlayColor": "rgba(30, 64, 175, 0.3)"
    },
    "resetPassword": {
      "panelHeadline": "Create New Password",
      "panelSubtitle": "Choose a strong password"
    }
  }
}
```

## Sandboxed Preview Architecture

Each auth page is previewed in the same sandboxed iframe used by the Login Customizer Studio. When the user switches to a different page tab, the preview URL changes to the corresponding auth route, and new CSS variables (merged from global + page override) are injected via postMessage. The preview supports desktop, tablet, and mobile breakpoints for all three pages.

### Preview Isolation

The preview iframe runs in a completely isolated context — separate from the admin panel's authentication state. This prevents the preview from triggering real login/logout actions. The preview pages are purpose-built components that render the auth UI with injected CSS variables but no authentication logic.

## Conflict Prevention & Consistency

Multi-Page Branding includes safeguards to prevent visual inconsistency. When the global design changes (e.g., a new font family), all pages that inherit from the global automatically update — only explicitly overridden tokens remain unchanged. The studio displays a 'Customized' badge on page tabs that have overrides, making it clear which pages have independent configurations.

> [!WARNING]
> When a global token is changed (e.g., primaryColor), pages with overrides that include the same token will NOT update — the override takes precedence. This is intentional. To propagate a global change to overridden pages, use the 'Reset to Global' action on those pages first.

## Source File Reference

Studio: useStudioViewModel.ts (page state, merge logic, previewTheme())

Components: AuthPageTabs.tsx (tab strip), StylePanel.tsx (sidebar with per-page routing)

Types: StudioDraft.ts (pageOverrides interface), ThemeTypes.ts (page override type definitions)

Backend: LoginThemeSeeder.cs (PageOverrideDesign records, BuildFullThemeJson pages serialization)

---

## See Also

- [Theme Marketplace](../../technical-docs/03-features)
- [استوديو تخصيص صفحة تسجيل الدخول](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# Login Page Builder

No-code drag-and-drop visual canvas with 3 design modes (Freeform, Grid, Builder), 14 component types, a 12-column responsive grid system, real-time preview sync, and JSON serialization.

The Login Page Builder is SCRIPE's most advanced customization tool — a fully visual, drag-and-drop canvas that allows tenant administrators to build custom login page layouts without writing any code. The builder provides 3 design modes (Freeform, Grid, and Builder), a palette of 14 pre-built component types (from logos and headings to social login buttons and footer links), a responsive 12-column CSS grid system, real-time two-way sync with the preview iframe, and full JSON serialization for persistence. The builder integrates seamlessly with the Login Customizer Studio's design token pipeline, ensuring that builder-created layouts inherit all theme colors, typography, and accessibility settings.

## 3 Canvas Modes

The builder offers three distinct canvas modes, each providing a different level of control over layout positioning. Users can switch between modes at any time — components are preserved during mode switches.

### Freeform Mode

Absolute positioning with pixel-level control. Components can be placed anywhere on the canvas and dragged to exact coordinates. Best for creative, non-standard layouts where design freedom is paramount. Components have x/y position, width, height, and z-index properties.

### Grid Mode (12-Column)

Responsive 12-column CSS grid layout. Components are placed into grid cells with configurable column span (1–12), row positioning, alignment, and gap spacing. The grid ensures consistent, responsive layouts that adapt to desktop, tablet, and mobile breakpoints. This is the recommended mode for enterprise deployments where cross-device consistency is critical.

### Builder Mode

Structured block-based layout with predefined sections. Components are organized into vertical sections (header, body, footer) with automatic stacking and reordering via drag-and-drop. Best for quick layout assembly with predictable, clean results. Builder mode enforces structural constraints — components snap to section boundaries and maintain consistent spacing.

| Mode | Positioning | Grid | Best For |
| --- | --- | --- | --- |
| Freeform | Absolute (x, y) | None | Pixel-perfect creative layouts |
| Grid | Row / Column based | 12-column CSS grid | Responsive enterprise layouts |
| Builder | Section-based | Auto-spaced blocks | Quick structured assembly |

> [!NOTE]
> Grid mode is the default for new configurations. It provides the best balance between design flexibility and responsive consistency. Freeform mode is intended for advanced users who need pixel-perfect control.

## 14 Component Types

The component palette provides 14 pre-built, configurable UI components that can be dragged onto the canvas. Each component has a set of editable properties (text content, styling, behavior) accessible via the Properties Panel when selected.

| Component | Type | Grid Span | Key Properties |
| --- | --- | --- | --- |
| Logo | logo | 2-4 | src, width, height, alignment |
| Heading | heading | 4-12 | text, level (h1-h6), color, weight |
| Body Text | text | 4-12 | content, fontSize, lineHeight |
| Login Form | form | 4-8 | fields, submitLabel, forgotLink |
| Social Login | social | 4-8 | providers[], layout, separator |
| Image | image | 2-12 | src, alt, objectFit, borderRadius |
| Button | button | 2-6 | label, variant, icon, href |
| Card | card | 4-12 | children[], padding, shadow |
| Divider | divider | 4-12 | style (line/dotted/gradient) |
| Spacer | spacer | 12 | height (px) |
| Badge | badge | 2-4 | text, variant, icon |
| Icon | icon | 1-2 | name, size, color |
| Footer | footer | 12 | links[], copyright, alignment |
| Terms Link | terms | 4-8 | tosUrl, privacyUrl, text |

Logo — Displays the tenant's logo image. Properties: src (URL), alt text, width, height, alignment, link URL. Supports SVG, PNG, and WebP formats.

Heading — Large display text for page titles and headlines. Properties: text content, font size, font weight, color, alignment, HTML tag (h1–h6). Supports dynamic variables ({tenantName}).

Form — The login form component containing email/password inputs and submit button. Properties: show labels, show placeholders, input style, button text, remember me checkbox, forgot password link.

Social Login — Pre-built social authentication buttons (Google, Microsoft, Apple, GitHub). Properties: providers (multi-select), layout (horizontal, vertical, icon-only), separator text.

## 12-Column Grid System

The Grid Mode uses a responsive 12-column CSS grid layout. Each component occupies a configurable number of columns (1–12) and rows. The grid supports gap spacing, column alignment (start, center, end, stretch), and row alignment. The grid is fully responsive — column spans can be configured independently for desktop (lg), tablet (md), and mobile (sm) breakpoints.

### Grid Component Properties

Each component in Grid mode has additional grid-specific properties: colSpan (1–12 columns), rowSpan (number of rows), colStart (starting column), rowStart (starting row), alignment (start/center/end/stretch), and responsive overrides (sm/md/lg column spans). These properties are configured via the Properties Panel.

<!-- Grid System Implementation -->
```css
.builder-canvas-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--builder-gap, 16px);
  padding: var(--builder-padding, 24px);
}

.grid-item[data-span="4"]  { grid-column: span 4; }
.grid-item[data-span="6"]  { grid-column: span 6; }
.grid-item[data-span="12"] { grid-column: span 12; }

@media (max-width: 768px) {
  .builder-canvas-grid { grid-template-columns: repeat(4, 1fr); }
  .grid-item { grid-column: span 4 !important; }
}

@media (max-width: 480px) {
  .builder-canvas-grid { grid-template-columns: 1fr; }
}
```

### Responsive Breakpoints

The grid supports 3 breakpoints: Desktop (lg, ≥1024px), Tablet (md, 768–1023px), and Mobile (sm, <768px). Each component can have independent column spans per breakpoint. For example, a logo might span 4 columns on desktop but 12 columns (full width) on mobile. The preview iframe respects these breakpoints when device toggles are used.

| Breakpoint | Screen | Columns | Behavior |
| --- | --- | --- | --- |
| Desktop (lg) | ≥ 1024px | 12 | Full grid — all spans honored |
| Tablet (md) | 768-1023px | 4 | Components collapse to 4-column spans |
| Mobile (sm) | < 480px | 1 | Single column — all components full-width |

### Gap Configuration

The grid gap (spacing between cells) is configurable globally: columnGap and rowGap properties, each accepting pixel values (default: 16px). This ensures consistent spacing across all grid items without manual padding on individual components.

## Drag-and-Drop Architecture

The builder uses @dnd-kit/core (not react-beautiful-dnd) for drag-and-drop interactions. Components are dragged from the palette sidebar and dropped onto the canvas. The DragOverlay renders a ghost preview of the component during drag. Drop zones are highlighted with blue outlines when a draggable component hovers over them.

### Palette → Canvas Flow

1. User drags a component type from the palette sidebar. 2. @dnd-kit creates a DragOverlay with a preview of the component. 3. The canvas renders drop zone indicators (grid cells in Grid mode, free areas in Freeform mode). 4. On drop, a new component instance is created with default properties and added to the builder state. 5. The component is rendered on the canvas at the drop position.

**Drag & Drop Component Lifecycle**

```mermaid
graph TD
    palette2["Component Palette (14 types)"]
    drag(["Drag Start (@dnd-kit/core)"])
    canvas{{"Canvas Drop Zone (collision detection)"}}
    create(["Create Component (defaults + auto-ID)"])
    select["Select Component (Properties Panel)"]
    palette2 --> drag
    drag --> canvas
    canvas --> create
    create --> select
```

### Canvas Reordering

Existing components on the canvas can be reordered by dragging. In Grid mode, components snap to grid cells. In Builder mode, components reorder within their section (header/body/footer). In Freeform mode, components move to the exact drop coordinates.

### Component Selection

Clicking a component on the canvas selects it, displaying a blue selection border and resize handles. The Properties Panel on the right sidebar loads the selected component's editable properties. Pressing Delete/Backspace removes the selected component. Escape deselects.

## Properties Panel

The Properties Panel is a contextual sidebar that appears when a component is selected on the canvas. It displays all editable properties for the selected component type, organized into sections: Content (text, URLs), Layout (width, height, alignment), Style (colors, borders, shadows), and Grid (column span, row span, responsive breakpoints). Changes in the Properties Panel update the canvas in real-time.

### Content Properties

Text inputs for content: headline text, paragraph text, button labels, URLs, alt text. Supports variable interpolation with {variableName} syntax for dynamic tenant data.

### Style Properties

Visual styling controls: color pickers, border radius sliders, shadow toggles, opacity controls, font size selectors. Style properties that overlap with theme tokens (e.g., primaryColor) can be set to 'inherit from theme' to maintain consistency.

### Grid Properties

Grid-specific layout controls (Grid mode only): column span slider (1–12), row span, column start, row start, alignment select, and responsive breakpoint overrides. A visual grid preview shows the component's position within the 12-column grid.

| Property Type | UI Control | Example |
| --- | --- | --- |
| text | Input field | Heading text, button label |
| number | Slider / number input | Width, height, padding |
| color | Color picker | Text color, background |
| select | Dropdown | Text alignment, font weight |
| boolean | Toggle switch | Show shadow, center align |
| image | File picker / URL | Logo src, background image |
| array | List editor | Social providers, footer links |

## Canvas State Management

The builder maintains a flat array of BuilderComponent objects in the StudioDraft. Each component has: id (unique UUID), type (one of 14 types), properties (key-value map), position (x, y for Freeform), gridPosition (col, row, colSpan, rowSpan for Grid), and section (header/body/footer for Builder mode). The entire array is serialized as JSON in the builderComponentsJson field of DraftBrandingJson.

### BuilderComponent Schema

Each BuilderComponent is a serializable object: { id: string, type: ComponentType, props: Record<string, unknown>, position: { x: number, y: number }, gridPosition: { colSpan: number, rowSpan: number, colStart: number, rowStart: number }, section: 'header' | 'body' | 'footer', order: number, responsive: { sm: GridOverride, md: GridOverride } }.

<!-- Builder Component State -->
```typescript
interface BuilderComponent {
  id: string;          // UUID v4
  type: ComponentType; // 'logo' | 'heading' | 'form' | ...
  props: Record<string, unknown>;
  position: { x: number; y: number };
  gridPosition: { colSpan: number; rowSpan: number; colStart: number; rowStart: number };
  section: 'header' | 'body' | 'footer';
  order: number;
  responsive: { sm: GridOverride; md: GridOverride };
}
```

### Undo/Redo Support

The builder maintains a history stack for undo/redo operations. Each action (add, move, resize, delete, property change) pushes a snapshot to the stack. Ctrl+Z undoes the last action, Ctrl+Shift+Z redoes. The history stack has a configurable depth limit (default: 50 actions).

## JSON Serialization & Persistence

The builder state is serialized as a JSON array and stored in the builderComponentsJson field of the tenant's DraftBrandingJson. The canvasMode (freeform/grid/builder) is stored as a separate field. On publish, the builder state is promoted to LiveBrandingJson alongside all other branding tokens.

### Serialized Schema

The stored JSON follows this structure: { canvasMode: 'freeform' | 'grid' | 'builder', gridConfig: { columns: 12, columnGap: 16, rowGap: 16 }, components: [ { id, type, props, position, gridPosition, section, order, responsive } ] }. The schema is versioned for forward compatibility.

<!-- Builder Canvas JSON -->
```json
{
  "canvasMode": "grid",
  "gridConfig": { "columns": 12, "columnGap": 16, "rowGap": 16 },
  "components": [
    {
      "id": "comp-1",
      "type": "logo",
      "props": { "width": 120, "alignment": "center" },
      "gridPosition": { "colSpan": 4, "colStart": 4, "rowStart": 0 }
    },
    {
      "id": "comp-2",
      "type": "heading",
      "props": { "text": "Welcome", "level": "h1" },
      "gridPosition": { "colSpan": 8, "colStart": 2, "rowStart": 1 }
    }
  ]
}
```

### Storage Optimization

Default property values are NOT stored — only properties that differ from the component type's defaults are serialized. This keeps the JSON payload compact (typically 2–5KB for a complex layout with 10+ components).

## Real-Time Preview Sync

Every canvas change is immediately reflected in the sandboxed preview iframe. The builder emits postMessage events containing the current component array and canvas mode. The preview page receives these events, reconstructs the layout, and renders the components with live CSS variable injection from the active theme.

### Two-Way Sync

The sync is bidirectional: canvas changes propagate to preview (via postMessage), and device toggle changes in the preview header propagate back to the builder (updating responsive breakpoint indicators). This ensures the builder canvas accurately reflects how the layout will appear at each breakpoint.

## Security Constraints

The Login Page Builder enforces strict security constraints on user-generated content. All text content is HTML-sanitized before rendering (no script injection). Image URLs are validated to prevent SSRF. The builder canvas runs in a sandboxed iframe with restrictive CSP headers. Custom CSS injection is not supported — styling is controlled exclusively through the design token pipeline.

### Input Sanitization

All text properties (headings, paragraphs, button labels) are sanitized using DOMPurify before rendering in the preview. HTML tags are stripped — only plain text is stored. URLs are validated against a whitelist of allowed protocols (https, http) to prevent javascript: and data: injection.

### Iframe Sandboxing

The preview iframe uses the sandbox attribute with restricted permissions: allow-scripts (for CSS variable injection), allow-same-origin (for postMessage). Forms are non-functional — the preview renders visual-only representations of auth components.

| Threat | Mitigation |
| --- | --- |
| XSS via text props | DOMPurify sanitization — all HTML stripped, plain text only |
| Script injection in URLs | Protocol whitelist: https://, http://, / only. Block javascript:, data: |
| Oversized canvas | Max 50 components per canvas. Max 10KB serialized JSON |
| Cross-tenant access | Canvas state in TenantSettings.DraftBrandingJson — tenant-scoped |
| Concurrent edits | Optimistic concurrency (SettingsVersion). 409 Conflict on stale write |

## Dashboard Theming (Related Feature)

The Dashboard Theming panel in the Customizer Studio allows tenants to configure their admin dashboard's visual defaults. Settings include layout template (8 options), color theme (12 options), theme mode (light/dark/system), default language, and sidebar default state. Dashboard theming uses the same draft/publish workflow as login branding.

### 8 Layout Templates

Default, Navigation, Classic, Compact, Elegant, Floating, Modern, and Minimal. Each template defines the dashboard shell structure: sidebar position, header style, content width, and navigation pattern.

### 12 Color Themes

Default, Zinc, Slate, Stone, Neutral, Red, Rose, Orange, Green, Blue, Violet, and Yellow. Each color theme defines the dashboard's accent color palette applied to the sidebar, headers, buttons, and active states.

### Storage Format

Dashboard settings are stored in the dashboardThemeJson field of DraftBrandingJson as a JSON object: { layoutTemplate, colorTheme, mode, language, sidebarDefaultState }. On publish, the settings are promoted to the tenant's live configuration.

| Setting | Options | Storage |
| --- | --- | --- |
| Layout Template | 8 templates | dashboardThemeJson.layoutTemplate |
| Color Theme | 12 palettes | dashboardThemeJson.colorTheme |
| Theme Mode | Light / Dark / System | dashboardThemeJson.theme |
| Language | EN / AR (RTL auto) | dashboardThemeJson.language |
| Sidebar | Expanded / Collapsed | dashboardThemeJson.sidebarCollapsed |

## Bundle Marketplace (Related Feature)

The Bundle Marketplace allows tenants to save their complete studio configuration (login theme + builder layout + dashboard settings + per-page overrides) as a named bundle, and browse/apply bundles created by other tenants or the system. Bundles are displayed in a dedicated tab within the Theme Gallery.

### Bundle Components

BundleGalleryTab (5.6KB) — Gallery tab with type filters (Login, Dashboard, Complete), search, grid, pagination. BundleCard (12.8KB) — Card with accent preview, pricing tier, metadata. BundleDetailModal (8.5KB) — Full detail with apply button. SaveBundleDialog (7.6KB) — Dialog for saving current studio state as a new bundle.

### Bundle Types

Login Bundle — Contains only login branding (theme tokens + builder layout). Dashboard Bundle — Contains only dashboard settings. Complete Bundle — Contains everything: login branding, builder layout, per-page overrides, dashboard settings, and accessibility configuration. Complete bundles provide one-click full-workspace setup.

| Bundle Type | Includes | Use Case |
| --- | --- | --- |
| Login | Login theme + builder canvas + per-page overrides | Auth-only branding |
| Dashboard | Dashboard layout + color theme + mode | Admin panel theming |
| Complete | Everything: login + builder + dashboard + accessibility | Full platform rebrand |

## Module Architecture

The Login Page Builder follows SCRIPE's standard modular clean architecture. The builder/ directory contains: BuilderCanvas.tsx (main canvas), ComponentPalette.tsx (sidebar palette), PropertiesPanel.tsx (property editor), GridOverlay.tsx (grid visualization), and BuilderToolbar.tsx (mode switcher, undo/redo, zoom controls). State management uses the useBuilderState hook integrated into useStudioViewModel.

<!-- Login Page Builder Components -->
```text
src/modules/system/customization/src/presentation/
├── components/
│   ├── Builder/
│   │   ├── BuilderCanvas.tsx          # Main canvas — mode switching
│   │   ├── ComponentPalette.tsx        # 14-type palette strip
│   │   ├── PropertiesPanel.tsx         # Selected component config
│   │   ├── GridCanvas.tsx             # 12-column grid renderer
│   │   ├── FreeformCanvas.tsx         # Absolute-position renderer
│   │   ├── BuilderModeCanvas.tsx      # Section-based renderer
│   │   ├── GridOverlay.tsx            # Grid visualization
│   │   └── BuilderToolbar.tsx         # Mode switcher, undo/redo, zoom
│   ├── DashboardBuilderTab.tsx         # Dashboard theming controls (61 settings)
│   ├── BundleGalleryTab.tsx           # Bundle marketplace
│   └── ThemeMarketplacePanel.tsx      # Theme quick-apply
├── hooks/
│   └── useBuilderState.ts             # Builder state management
└── viewmodels/
    └── useStudioViewModel.ts          # Master studio state
```

> [!TIP]
> The builder components are intentionally defined as stable, memoized React components to prevent re-renders during drag operations. Each canvas component is wrapped in React.memo with custom equality checks on position and properties.

---

## See Also

- [استوديو تخصيص صفحة تسجيل الدخول](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Multi-Page Branding](../../technical-docs/03-features)



---

# منشئ لوحة التحكم

تفضيلات المشرف المتزامنة مع الخادم مع محرك دمج رباعي الطبقات، 61 إعدادًا قابلاً للتخصيص، منع الوميض، حل نزاعات 409، وبوابة ميزات قائمة على الإصدارات.

منشئ لوحة التحكم في SCRIPE هو نظام تفضيلات مشرف يتزامن مع الخادم من الدرجة المؤسسية يقوم بمزامنة 61 إعدادًا قابلاً للتخصيص للوحة التحكم بين المتصفح والخادم. يستخدم محرك دمج رباعي الطبقات (المنصة ← المستأجر ← المشرف ← وقت التشغيل) لحل الإعدادات مع التحكم في التجاوز على مستوى المستأجر.

## نظرة عامة على النظام

يوفر منشئ لوحة التحكم دورة حياة كاملة لتفضيلات المشرف — من العرض الفوري من ذاكرة التخزين المؤقت إلى التوفيق في الخلفية مع الخادم.

| Component | Description | Technology |
| --- | --- | --- |
| 4-Layer Merge Engine | Platform → Tenant → Admin → Runtime settings resolution | React Context + localStorage |
| Server Sync Hook | Bidirectional sync of admin preferences to AdminSettingsJson | Custom React Hook + REST API |
| FOUC Prevention | Optimistic render from cache, silent server reconcile | localStorage + CustomEvent |
| Override Control | Tenant admins control which settings admins can customize | Path-level whitelist |
| Preset System | Pre-built and custom theme presets with marketplace | Database + JSON blobs |
| Edition Gating | Feature visibility controlled by subscription tier | FeatureChecker pipeline |

> [!TIP]
> يتم عرض الإعدادات فورًا من ذاكرة التخزين المؤقت المحلية عند تحميل الصفحة. يحدث الجلب من الخادم بصمت في الخلفية.

## محرك الدمج رباعي الطبقات

تتبع الإعدادات سلسلة أولوية صارمة من أربع طبقات. يمكن لكل طبقة تجاوز السابقة، مع التحكم الاختياري في الوصول على مستوى المسار في طبقة المستأجر.

**Settings Merge Pipeline**

```mermaid
graph LR
    l1["Layer 1: Platform Defaults"]
    l3(["Layer 3: Tenant Defaults"])
    l4{{"Layer 4: Admin Overrides"}}
    final(["Final Applied Settings"])
    l1 -->|"Spread merge"| l3
    l3 -->|"Path-filtered"| l4
    l4 -->|"Applied to DOM"| final
```

| Layer | Source | Persistence | Scope |
| --- | --- | --- | --- |
| 1. Platform Defaults | defaultSettings in settings-provider.tsx | Hardcoded | All users |
| 3. Tenant Defaults | DashboardThemeJson on TenantSettings | Database (tenant) | All admins in tenant |
| 4. Admin Overrides | AdminSettingsJson on Admin | Database (per-admin) | Individual admin |

> [!NOTE]
> تتم معالجة الطبقة 2 (قيود الإصدار) على جانب الخادم عبر مسار FeatureCheckBehavior.

## خطاف مزامنة الخادم

يدير خطاف useAdminSettingsSync الدورة الكاملة لإعدادات المشرف: التحميل الأولي من ذاكرة التخزين المؤقت، تدفق التغييرات المعلقة، جلب الخادم في الخلفية، والتوفيق الصامت.

**Admin Settings Lifecycle**

```mermaid
graph TD
    login["Admin Logs In"]
    cache(["Check localStorage Cache"])
    flush{{"Check PENDING_SETTINGS_FLUSH"}}
    fetch(["GET AdminSettingsJson"])
    reconcile(["Silent Reconcile"])
    change["User Changes Setting"]
    debounce{{"2s Debounce"}}
    save(["PUT to Server"])
    login --> cache
    cache --> flush
    flush --> fetch
    fetch --> reconcile
    change --> debounce
    debounce --> save
```

<!-- useAdminSettingsSync.ts — Usage -->
```typescript
// In DashboardLayout (authenticated layout root):
const { isSettingsReady } = useAdminSettingsSync();

// Shimmer only on first-ever device login (no cache)
if (!isSettingsReady) {
  return <LoadingShimmer />;
}
```

## حماية الحالات الحرجة

يتعامل نظام المزامنة مع 5 حالات حرجة شائعة في عمليات النشر المؤسسية.

| Edge Case | Problem | Solution |
| --- | --- | --- |
| FOUC (Flash of Unstyled Content) | Blocking render for server fetch causes visible flash | Optimistic render from localStorage cache; shimmer only on first-ever device |
| Tab Close Data Loss | 2s debounce means last change may be lost | fetch({ keepalive: true }) with JWT in beforeunload handler |
| 409 Concurrency Conflict | Two sessions editing same admin's settings | Field-level last-write-wins merge using changedFieldsSinceLastSync tracker |
| Payload Size Bomb | Large base64 in logoText could overflow 10KB column | 8KB client-side guard with admin-settings-size-error event |
| JWT Expired at Tab Close | beforeunload fetch fails with 401 | Deferred flush via PENDING_SETTINGS_FLUSH localStorage key, flushed on next login |

> [!WARNING]
> يبقى مفتاح PENDING_SETTINGS_FLUSH عمدًا بعد تسجيل الخروج لضمان تدفق الإعدادات عند تسجيل الدخول التالي.

## مرجع الإعدادات (61 إعدادًا)

جميع الإعدادات الـ 61 منظمة في 9 أقسام. لكل إعداد نوع محدد وقيمة افتراضية وسمة بيانات DOM وبوابة إصدار اختيارية.

| Section | Count | Examples | Edition Gate |
| --- | --- | --- | --- |
| Layout & Structure | 7 | layoutTemplate, sidebarPosition, headerStyle | Always |
| Colors & Theme | 16 | colorTheme, gradientDirection, customPrimaryColor | Gradients / CustomColors |
| Typography & Spacing | 5 | fontSize, borderRadius, spacingSize | Always |
| Component Styles | 16 | buttonStyle, inputStyle, tableStyle | ComponentStyles.Enabled |
| Logo & Branding | 5 | logoType, logoAnimation, logoSize | LogoCustomization.Enabled |
| Navigation & UX | 9 | navigationStyle, highContrast, showDetailPanel | Always |
| Toast Configuration | 3 | toastStyle, showToastIcons, toastDuration | ComponentStyles.Enabled |
| Hover Effects | 2 | hoverEffectType, hoverEffectIntensity | HoverEffects.Enabled |

## التحكم في تجاوز المشرف

يمكن لمسؤولي المستأجرين التحكم في الإعدادات التي يُسمح للمشرفين الفرديين بتخصيصها.

| Scenario | Settings Page Behavior |
| --- | --- |
| AllowAdminThemeOverride = true, no path filter | Full edit mode (current behavior) |
| AllowAdminThemeOverride = true, with path filter | Mixed mode — editable settings show controls, locked settings show 🔒 badge |
| AllowAdminThemeOverride = false | Full read-only mode — all controls disabled with banner |

## نموذج الأمان

ينفذ منشئ لوحة التحكم أمانًا دفاعيًا عميقًا لمنع تسريب البيانات بين المشرفين وتجاوز الحمولة.

| Threat | Mitigation |
| --- | --- |
| Cross-admin settings leak | AUTH_STORAGE_KEYS_TO_CLEAR wipes all settings on logout |
| Raw theme key leak | clearAllLocalStorage() removes theme and scr_admin_prefs_version explicitly |
| Oversized payload | 8KB client guard + 10KB server column limit |
| Admin modifies locked setting | Server validates keys against AllowedAdminSettingsJson |
| Concurrent 409 conflict | Field-level last-write-wins merge with toast notification |
| Tab-close data loss | fetch({ keepalive: true }) with JWT Authorization header |
| JWT expired at tab close | Deferred flush via PENDING_SETTINGS_FLUSH (survives logout) |

## البنية وخريطة الملفات

يتم تنفيذ منشئ لوحة التحكم عبر 7 ملفات في الطبقة الأساسية، باتباع نمط البنية القائمة على المزودات في SCRIPE.

<!-- Key Files -->
```text
src/core/providers/
├── useAdminSettingsSync.ts    # Server sync hook (5 edge case protections)
├── settings-provider.tsx      # 4-layer merge engine + field tracking
├── tenant-branding-provider.tsx # Layer 3 sync + override metadata

src/core/config/
├── storage-keys.ts            # Centralized localStorage key definitions
├── api-endpoints.ts           # Dashboard builder API endpoint constants

src/core/ui/layout/
├── dashboard-layout.tsx       # FOUC shimmer gate (layout entry point)

src/modules/auth/core/data/
├── repositories/AuthRepository.ts  # Logout cleanup (raw key removal)
```

> [!TIP]
> لإضافة إعداد جديد، أضف الخاصية إلى واجهة الإعدادات والإعدادات الافتراضية في settings-provider.tsx.

---

## See Also

- [استوديو تخصيص صفحة تسجيل الدخول](../../technical-docs/03-features)
- [Theme Marketplace](../../technical-docs/03-features)
- [Login Page Builder](../../technical-docs/03-features)



---

# مركز لوحة التحكم (Hub-and-Spoke)

لوحة تحكم مبوبة مع وحدات فرعية منفصلة المجالات (التدقيق، الأمان، التحليلات)، بنية نظيفة من 6 طبقات لكل وحدة، واجهات متوافقة مع مبدأ فصل الواجهات، تحميل كسول، وإخفاء التبويبات حسب الصلاحيات.

مركز لوحة التحكم هو مركز العمليات الرئيسي في SCRIPE — واجهة مبوبة تجمع أربع طرق عرض متخصصة (نظرة عامة، التدقيق، الأمان، التحليلات) في مركز موحد. تتبع كل وحدة مجال بنية نظيفة صارمة من 6 طبقات (النماذج ← الكيانات ← الواجهات ← الخدمات ← المستودعات ← المحولات) مع تسجيل مستقل في حاوية الحقن. يتم تحميل طرق العرض الفرعية كسولاً عبر React.lazy وحمايتها بالصلاحيات.

## بنية Hub-and-Spoke

يستخدم مركز لوحة التحكم نمط Hub-and-Spoke حيث يعمل DashboardView كمركز رئيسي يعرض شريط التبويبات، وكل تبويب يحمّل طريقة عرض مستقلة متخصصة بالمجال (spoke) بشكل كسول. تبويب النظرة العامة مضمّن للعرض الفوري. تبويبات التدقيق والأمان والتحليلات تُحمّل عند الطلب.

**Hub-and-Spoke Dashboard Architecture**

```mermaid
graph LR
    hub(["DashboardView (Tabbed Hub)"])
    overview["Overview Tab"]
    audit(["Audit Tab"])
    security{{"Security Tab"}}
    analytics(["Analytics Tab"])
    hub -->|"Inline"| overview
    hub -->|"Lazy-load"| audit
    hub -->|"Lazy-load"| security
    hub -->|"Lazy-load"| analytics
```

| Tab | Module | Load Strategy | Permission Gate |
| --- | --- | --- | --- |
| Overview | dashboard | Inline (always loaded) | None (default tab) |
| Audit | audit | React.lazy + Suspense | audit_logs.view |
| Security | security | React.lazy + Suspense | security.view |
| Analytics | analytics | React.lazy + Suspense | None (visible to all) |

> [!TIP]
> يتم تحميل طرق العرض الفرعية كسولاً فقط عند تفعيل التبويب لأول مرة. هذا يقلل حجم حزمة لوحة التحكم الأولية بنسبة ~60%.

## فصل المجالات (مبدأ فصل الواجهات)

سابقاً، كانت جميع بيانات لوحة التحكم تمر عبر DashboardRepository واحد (واجهة شاملة) بأكثر من 8 طرق تشمل التدقيق والأمان والتحليلات. البنية المُعاد هيكلتها تستخرج كل مجال في وحدة مستقلة بواجهة مستودع خاصة بها.

**Before vs After — Interface Segregation**

```mermaid
graph TD
    before{{"Before: DashboardRepository (God Interface — 8 methods)"}}
    after_dash(["After: DashboardRepository (4 overview methods)"])
    after_audit(["After: AuditRepository (5 audit methods)"])
    after_sec(["After: SecurityRepository (4 security methods)"])
    after_analytics(["After: AnalyticsRepository (3 analytics methods)"])
    before -->|"Slimmed"| after_dash
    before -->|"Extracted"| after_audit
    before -->|"Extracted"| after_sec
    before -->|"Extracted"| after_analytics
```

| Module | Entities | Interface | Repository |
| --- | --- | --- | --- |
| Audit | AuditLogEntry, AuditLogDetail, AuditLogPage, AuditFilterParams, AuditAnalyticsSummary, TopAuditUser, ComplianceReport | IAuditRepository | AuditRepository |
| Security | SecurityEvent, BlockedIP, LoginActivityPoint, SecurityChange | ISecurityRepository | SecurityRepository |
| Analytics | AnalyticsSummary, DistributionData, ComparisonDataPoint | IAnalyticsRepository | AnalyticsRepository |
| Dashboard | DashboardSummary, DashboardKPIs (overview only) | IDashboardRepository | DashboardRepository |

> [!NOTE]
> يتم الاحتفاظ بأسماء الأنواع المستعارة المتوافقة مع الإصدارات السابقة في DashboardEntities.ts للمكونات القديمة. هذه الأسماء معلّمة بـ @deprecated لتوجيه التنظيف المستقبلي.

## بنية نظيفة من 6 طبقات

كل وحدة مستخرجة (التدقيق، الأمان، التحليلات) تنفذ مجموعة البنية النظيفة الكاملة للواجهة الأمامية في SCRIPE. تضمن الطبقات الست فصل المسؤوليات بشكل صارم: النماذج تحتوي على أشكال استجابة API، الكيانات هي كائنات مجال غنية، الواجهات تحدد العقود، الخدمات تدير استدعاءات HTTP، والمستودعات تنسق الخدمات والمحولات.

<!-- 6-Layer Module Structure (per domain) -->
```text
modules/system/{audit|security|analytics}/
├── src/
│   ├── domain/
│   │   ├── entities/     # Rich domain entity classes (getters + computed)
│   │   └── interfaces/   # IService + IRepository contracts
│   ├── data/
│   │   ├── models/       # Raw DTO types (match backend responses)
│   │   ├── mappers/      # DTO ↔ Entity static converters
│   │   ├── services/     # HTTP API calls (via IApiService)
│   │   └── repositories/ # Wraps service → returns domain entities
│   └── presentation/
│       ├── viewmodels/   # React hooks (TanStack Query + repository)
│       ├── views/        # Full-page view components
│       └── components/   # Reusable UI components
```

| Layer | Audit Module | Security Module | Analytics Module |
| --- | --- | --- | --- |
| Models | AuditModels.ts | SecurityModels.ts | AnalyticsModels.ts |
| Entities | AuditEntities.ts | SecurityEntities.ts | AnalyticsEntities.ts |
| Interfaces | IAuditRepository.ts, IAuditService.ts | ISecurityRepository.ts, ISecurityService.ts | IAnalyticsRepository.ts, IAnalyticsService.ts |
| Mapper | AuditMapper.ts | SecurityMapper.ts | AnalyticsMapper.ts |
| Service | AuditService.ts | SecurityService.ts | AnalyticsService.ts |
| Repository | AuditRepository.ts | SecurityRepository.ts | AnalyticsRepository.ts |

## ربط حاوية الحقن

جميع الوحدات الثلاث الجديدة مسجلة في SystemContainer. كل ربط يتبع النمط: الخدمة (تأخذ IApiService) ← المستودع (يأخذ الخدمة) ← إعلان واجهة SystemContainer ← تصدير getter كسول.

<!-- modules/system/di.ts — SystemContainer Registration -->
```typescript
export interface SystemContainer {
  // ... existing repositories ...
  auditRepository: IAuditRepository;
  securityRepository: ISecurityRepository;
  analyticsRepository: IAnalyticsRepository;
}

function getSystemContainer(): SystemContainer {
  const apiService = getModuleApiService("IDENTITY");
  const auditService = new AuditService(apiService);
  const securityService = new SecurityService(apiService);
  const analyticsService = new AnalyticsService(apiService);

  return {
    auditRepository: new AuditRepository(auditService),
    securityRepository: new SecurityRepository(securityService),
    analyticsRepository: new AnalyticsRepository(analyticsService),
  };
}

// Lazy getters
export const systemContainer = {
  get auditRepository() { return getSystemContainer().auditRepository; },
  get securityRepository() { return getSystemContainer().securityRepository; },
  get analyticsRepository() { return getSystemContainer().analyticsRepository; },
};
```

> [!TIP]
> getters الكسولة تضمن أن الخدمات والمستودعات لا تُنشأ إلا عند الوصول إليها لأول مرة.

## فصل نماذج العرض

كل خطاف ViewModel يستورد الآن مستودعه المخصص من حاوية الحقن بدلاً من مشاركة مستودع لوحة تحكم واحد. هذا يلغي الاقتران بين المجالات.

| ViewModel | Before (God Interface) | After (Dedicated Repository) |
| --- | --- | --- |
| useAuditViewModel | dashboardRepository.getAuditLogs() | auditRepository.getLogs() |
| useSecurityDashboardViewModel | dashboardRepository.getSecurityEvents() | securityRepository.getSecurityEvents() |
| useTenantAnalyticsViewModel | dashboardRepository.getSummary() | analyticsRepository.getSummary() |
| useDashboardViewModel | 8 methods (overview + audit + security) | 4 methods (overview only) |

<!-- ViewModel Pattern — useAuditViewModel.ts -->
```typescript
"use client";
import { systemContainer } from "@modules/system/di";
import { useQuery } from "@tanstack/react-query";

export function useAuditViewModel(tenantId: string) {
  const { auditRepository } = systemContainer;

  const logsQuery = useQuery({
    queryKey: ["audit-logs", tenantId, page, pageSize],
    queryFn: () => auditRepository.getLogs(tenantId, params),
  });

  // ... domain-specific audit logic
}
```

## تنفيذ المركز المبوب

مكون DashboardView يعمل كمركز، يعرض TabsList بأربعة عناصر TabsTrigger (نظرة عامة، التدقيق، الأمان، التحليلات). تبويبات التدقيق والأمان تُعرض شرطياً حسب صلاحيات المشرف الحالي.

<!-- DashboardView.tsx — Tabbed Hub with Lazy Loading -->
```typescript
const AuditView = lazy(() => import("../../audit/.../AuditView"));
const SecurityView = lazy(() => import("../../security/.../SecurityDashboardView"));
const AnalyticsView = lazy(() => import("../../analytics/.../TenantAnalyticsView"));

function DashboardView() {
  const [activeTab, setActiveTab] = useState("overview");
  const canViewAudit = usePermission("audit_logs.view");
  const canViewSecurity = usePermission("security.view");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList>
        <TabsTrigger value="overview">{t("dashboard.tabs.overview")}</TabsTrigger>
        {canViewAudit && <TabsTrigger value="audit">{t("dashboard.tabs.audit")}</TabsTrigger>}
        {canViewSecurity && <TabsTrigger value="security">{t("dashboard.tabs.security")}</TabsTrigger>}
        <TabsTrigger value="analytics">{t("dashboard.tabs.analytics")}</TabsTrigger>
      </TabsList>

      <TabsContent value="overview"><OverviewContent /></TabsContent>
      <TabsContent value="audit"><Suspense fallback={<Skeleton />}><AuditView /></Suspense></TabsContent>
      <TabsContent value="security"><Suspense fallback={<Skeleton />}><SecurityView /></Suspense></TabsContent>
      <TabsContent value="analytics"><Suspense fallback={<Skeleton />}><AnalyticsView /></Suspense></TabsContent>
    </Tabs>
  );
}
```

> [!NOTE]
> إخفاء التبويبات حسب الصلاحيات في الواجهة الأمامية لأغراض تجربة المستخدم فقط. نقاط نهاية الخلفية تفرض الحدود الأمنية الفعلية.

## التخزين المؤقت المدرك للمستأجر

جميع مفاتيح TanStack Query عبر المركز تتضمن tenantId كمفتاح تقسيم. هذا يضمن أن تبديل المستأجرين يبطل ويعيد جلب جميع بيانات لوحة التحكم تلقائياً.

<!-- Tenant-Partitioned Query Keys -->
```typescript
// CORRECT — query keys include tenantId for cache isolation
queryKey: ["audit-logs", tenantId, page, pageSize, filters]
queryKey: ["security-events", tenantId, severity]
queryKey: ["analytics-summary", tenantId, dateRange]

// WRONG — missing tenantId causes cross-tenant cache pollution
queryKey: ["audit-logs", page, pageSize]
```

## التوافق مع الإصدارات السابقة

لمنع أخطاء البناء أثناء الترحيل، يحتفظ DashboardEntities.ts بأسماء أنواع مستعارة مُهملة تُعيد تصدير الأنواع من الوحدات المتخصصة الجديدة.

<!-- DashboardEntities.ts — Deprecated Aliases -->
```typescript
// Backward-compatible aliases for legacy components
/** @deprecated Use AuditLogPage from audit/domain/entities */
export type AuditLogPage = import("../../audit/...").AuditLogPage;

/** @deprecated Use BlockedIP from security/domain/entities */
export type BlockedIPSummary = import("../../security/...").BlockedIP;

/** @deprecated Use ComparisonDataPoint from analytics/domain/entities */
export type LoginActivityPoint = import("../../analytics/...").ComparisonDataPoint;
```

> [!WARNING]
> يجب إزالة الأسماء المستعارة المُهملة في جولة تنظيف مستقبلية بعد ترحيل جميع المكونات المستهلكة.

## مرجع ملفات المصدر

يمتد مركز لوحة التحكم المُعاد هيكلته عبر 4 وحدات (dashboard، audit، security، analytics)، كل منها بمجموعة 6 طبقات كاملة.

<!-- Source File Map -->
```text
Hub:
  modules/system/dashboard/src/presentation/views/DashboardView.tsx

Audit Module:
  modules/system/audit/src/domain/entities/AuditEntities.ts
  modules/system/audit/src/domain/interfaces/IAuditRepository.ts
  modules/system/audit/src/data/services/AuditService.ts
  modules/system/audit/src/data/repositories/AuditRepository.ts
  modules/system/audit/src/data/mappers/AuditMapper.ts
  modules/system/audit/src/data/models/AuditModels.ts

Security Module:
  modules/system/security/src/domain/entities/SecurityEntities.ts
  modules/system/security/src/domain/interfaces/ISecurityRepository.ts
  modules/system/security/src/data/services/SecurityService.ts
  modules/system/security/src/data/repositories/SecurityRepository.ts

Analytics Module:
  modules/system/analytics/src/domain/entities/AnalyticsEntities.ts
  modules/system/analytics/src/domain/interfaces/IAnalyticsRepository.ts
  modules/system/analytics/src/data/services/AnalyticsService.ts
  modules/system/analytics/src/data/repositories/AnalyticsRepository.ts

DI Container:
  modules/system/di.ts

Locales:
  modules/system/dashboard/locales/dashboard.en.ts
  modules/system/dashboard/locales/dashboard.ar.ts
```

---

## See Also

- [منشئ لوحة التحكم](../../technical-docs/03-features)
- [نظام التدقيق (Audit System)](../../technical-docs/03-features)
- [سجل المراجعة المؤسسي](../../technical-docs/07-infrastructure)



---

# Tenant Context Gate

RequiresTenantContext flag, multi-layer menu visibility defense, drill-down behavior, and impersonation scoping for tenant-only pages.

The Tenant Context Gate is a security mechanism that prevents system admins from accidentally (or intentionally) accessing tenant-scoped pages when they have no active tenant context. Pages like Tenant Plans, User Subscriptions, and the Customizer Studio only make sense within a specific tenant's context – showing them to a system admin with no tenant would either show incorrect data or expose cross-tenant information.

## The Problem

System super-admins have a bypass flag (IsSystemProtectedAdmin) that normally grants them access to all pages. Without a gate, a super-admin with no tenant context could navigate to /tenant-plans and see data from all tenants, or crash the page because no TenantId is available.

## The Solution: RequiresTenantContext

We introduced the RequiresTenantContext boolean flag in the DocNavigationItem schema. When this flag is set to true, the frontend actively checks if the current user has a valid tenantId. If they do not, the item is completely stripped from the navigation menu and the route redirects to the overview page.

## Defense In Depth

The gate operates at three levels:

### 



<!-- GetMyMenuQueryHandler.cs -->
```csharp
// Applied BEFORE system-admin bypass — it's an absolute gate
if (menuItem.RequiresTenantContext && currentUser.EffectiveTenantId == null)
{
    continue; // Exclude this menu item — no tenant context available
}

// System admin bypass is evaluated AFTER RequiresTenantContext
if (currentUser.IsSystemProtectedAdmin)
{
    authorizedItems.Add(menuItem);
    continue;
}
```

### 



### 



<!-- TenantPlansController.cs -->
```csharp
[HttpGet]
[Authorize]
[PermissionRequired("tenant_plans.view")]
public async Task<IActionResult> GetAll(int page = 1, int pageSize = 20)
{
    // Layer 3 fail-safe — controller validates tenant context independently
    var tenantId = _currentUser.EffectiveTenantId;
    if (tenantId == null)
        return Unauthorized("Tenant context required for this endpoint.");

    var result = await _sender.Send(new GetTenantPlansQuery(tenantId.Value, page, pageSize));
    return result.IsSuccess ? Ok(result.Value) : BadRequest(result.Error);
}
```

## Drill-Down and Impersonation

System admins can still access these pages, but only through explicit context-switching mechanisms:

```mermaid
graph TD
    A["System Admin (no TenantId in JWT)"]
    B["Opens Tenant list, clicks 'Drill Down'"]
    C(["Backend adds DrillDownTenantId to JWT context"])
    D(["EffectiveTenantId = DrillDownTenantId ≠ null"])
    E(["RequiresTenantContext pages now accessible"])
    F(["Admin sees tenant data with full permissions"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

> [!NOTE]
> 

## 



| Mode | Who is the user? | Permissions | TenantId source |
| --- | --- | --- | --- |
| Normal (no context) | System Admin themselves | System admin bypass (all) | null — RequiresTenantContext blocked |
| Drill-Down | System Admin themselves | System admin bypass (all) | DrillDownTenantId from session |
| Impersonation | The impersonated admin | That admin's roles/permissions only | Impersonated admin's TenantId |

## 



- 
- 
- 
- 
- 
- 

## 



<!-- MenuItemSeeder.cs -->
```csharp
new MenuItem
{
    Slug = "my-tenant-module",
    Name = "My Tenant Module",
    Icon = "Building",
    Order = 15,
    ParentSlug = null,
    RequiredPermission = "my_module.view",
    RequiresTenantContext = true,  // ← This is the gate
},
```

> [!TIP]
> 

## 



---

## See Also

- [Tenant Plans](../../technical-docs/09-modules/entitlements)
- [User Subscriptions](../../technical-docs/09-modules/entitlements)
- [نظام القوائم (Menu)](../../technical-docs/03-features)



---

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

- [المصادقة (Authentication)](../../technical-docs/03-features)
- [الأدوار والصلاحيات (RBAC)](../../technical-docs/03-features)



---

# التعمق في المصادقة

توجيه تسجيل الدخول متعدد مساحات العمل، دورة حياة JWT، تشفير BCrypt، فرض انتهاء كلمة المرور، أقفال الحسابات، 2FA، تعليق SSO، وجلسات المستخدمين.

تستكشف هذه الصفحة آليات المصادقة في SCRIPE بعمق — من توجيه تسجيل الدخول متعدد مساحات العمل وإصدار رموز JWT، مروراً بتشفير BCrypt وفرض انتهاء كلمة المرور وأقفال الحسابات، إلى المصادقة الثنائية TOTP والمصادقة الخارجية وبوابة تعليق SSO وإدارة الجلسات.

## توجيه تسجيل الدخول متعدد مساحات العمل

عند تسجيل الدخول من نطاق المنصة بدون مستأجر محدد مسبقاً، ينفذ معالج تسجيل الدخول خوارزمية توجيه من 3 حالات: الحالة A (تسجيل دخول مُقيَّد بمعرّف المستأجر)، الحالة A' (اختيار صريح لإدارة المنصة عبر علامة isPlatformAdmin — يتجاوز اكتشاف مساحات العمل تماماً)، والحالة B (اكتشاف مساحات العمل — البحث في جميع المستأجرين بالبريد الإلكتروني وعرض مُنتقي مساحات العمل عند تعدد النتائج). تم إدخال علامة isPlatformAdmin لمنع حلقة لا نهائية عند اختيار 'إدارة المنصة' من المُنتقي.

**Multi-Workspace Login Routing**

```mermaid
graph TD
    login(["POST /auth/login"])
    route(["Route Decision"])
    %% route: Inspect tenantId & isPlatformAdmin
    caseA(["Case A: Tenant-Scoped"])
    %% caseA: tenantId present → strict isolation
    caseAp(["Case A': Platform Admin"])
    %% caseAp: isPlatformAdmin=true → TenantId=null lookup
    caseB{{"Case B: Discovery"}}
    %% caseB: No tenantId → search all tenants
    found0["0 Matches"]
    %% found0: Invalid credentials
    found1(["1 Match"])
    %% found1: Direct auth for that tenant
    foundN(["N Matches"])
    %% foundN: Return workspace list
    picker(["Workspace Picker (Frontend)"])
    relogin(["Re-login with tenantId"])
    auth(["Authenticate"])
    login --> route
    route -->|"has tenantId"| caseA
    route -->|"isPlatformAdmin"| caseAp
    route -->|"neither"| caseB
    caseA --> auth
    caseAp --> auth
    caseB -->|"no results"| found0
    caseB -->|"exact one"| found1
    caseB -->|"multiple"| foundN
    found1 --> auth
    foundN --> picker
    picker --> relogin
    relogin -.-> caseA
```

| Flag | Type | Purpose |
| --- | --- | --- |
| tenantId | string? | Encrypted tenant ID from workspace selection or domain resolution. Triggers Case A. |
| isPlatformAdmin | boolean | Set to true when user selects 'Platform Administration' workspace. Triggers Case A' to prevent infinite discovery loop. |

> [!TIP]
> يتم تعيين علامة isPlatformAdmin من الواجهة الأمامية عندما يختار المستخدم 'إدارة المنصة' صراحةً. تُشير هذه العلامة للخادم للبحث عن المشرف بمعرّف مستأجر فارغ (TenantId = null) بدلاً من إعادة تشغيل الاكتشاف.

## دورة حياة رمز JWT

رموز وصول قصيرة العمر مع رموز تحديث تُدار لمنع الهجمات.

**JWT Token Lifecycle**

```mermaid
graph LR
    login(["POST /auth/login"])
    validate{{"Validate Credentials"}}
    %% validate: BCrypt verify + account checks
    pwExpiry{{"Password Expiry Check"}}
    %% pwExpiry: ITenantPasswordValidator → MustChangePassword
    issue(["Issue Token Pair"])
    %% issue: Access (15min) + Refresh (7d)
    use(["API Requests"])
    %% use: Bearer token in Authorization header
    expire["Access Token Expires"]
    refresh(["POST /auth/refresh"])
    reissue(["New Token Pair"])
    %% reissue: Old refresh token revoked
    logout["POST /auth/logout"]
    %% logout: Revoke all tokens
    login --> validate
    validate --> pwExpiry
    pwExpiry -->|"not expired"| issue
    issue --> use
    use -->|"after 15min"| expire
    expire --> refresh
    refresh --> reissue
    reissue -.->|"continue"| use
    use --> logout
```

### هيكل رمز JWT

<!-- Access Token Payload (decoded) -->
```json
{
  "sub": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "given_name": "John",
  "family_name": "Doe",
  "role": "SuperAdmin",
  "permissions": [
    "admins.view", "admins.create", "admins.update",
    "users.view", "users.create", "roles.manage"
  ],
  "tenant_id": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
  "is_admin": "true",
  "impersonator_id": null,
  "iat": 1708444800,
  "exp": 1708445700,
  "iss": "scripe-api",
  "aud": "scripe-client"
}
```

| Claim | Purpose | Set By |
| --- | --- | --- |
| sub | User/Admin unique ID (Guid) | JwtService |
| email | Email address | JwtService |
| role | Primary role name | JwtService |
| permissions | Array of permission slugs | JwtService (from role) |
| tenant_id | Owning tenant ID | JwtService |
| is_admin | Admin vs User discriminator | JwtService |
| impersonator_id | Original admin ID during impersonation | ImpersonateCommand |
| exp | Expiration (15 min default) | JwtService |

## تشفير BCrypt لكلمة المرور

تشفير كلمات المرور باستخدام BCrypt لبطء مقصود لتجنب الهجمات.

<!-- Password Hashing Implementation -->
```csharp
// Hash password with BCrypt (work factor = 12)
// ~250ms per hash — intentionally slow to resist brute force
var hashedPassword = BCrypt.Net.BCrypt.HashPassword(
    plainPassword,
    workFactor: 12  // 2^12 = 4,096 iterations
);

// Verify password during login
var isValid = BCrypt.Net.BCrypt.Verify(plainPassword, storedHash);
// Returns true/false — constant-time comparison prevents timing attacks
```

| Work Factor | Iterations | Time per Hash | Use Case |
| --- | --- | --- | --- |
| 10 | 1,024 | ~65ms | Development/testing |
| 11 | 2,048 | ~130ms | Low-security applications |
| 12 (default) | 4,096 | ~250ms | Production (SCRIPE default) |
| 13 | 8,192 | ~500ms | High-security environments |
| 14 | 16,384 | ~1s | Maximum security (very slow) |

## قفل الحساب

بعد 5 محاولات متتالية يتم الإغلاق للحماية.

**Account Lockout Flow**

```mermaid
graph TD
    attempt(["Login Attempt"])
    check(["Check Lockout Status"])
    locked["Account Locked"]
    %% locked: Return 423 Locked
    verify{{"Verify Password"}}
    fail["Wrong Password"]
    %% fail: Increment FailedCount
    threshold{{"FailedCount >= 5?"}}
    lock["Lock Account (5 min)"]
    success(["Login Success"])
    %% success: Reset FailedCount
    attempt --> check
    check -->|"is locked"| locked
    check -->|"not locked"| verify
    verify -->|"wrong"| fail
    verify -->|"correct"| success
    fail --> threshold
    threshold -->|"yes"| lock
    threshold -.->|"no"| attempt
```

| Setting | Default Value | Configurable |
| --- | --- | --- |
| Max Failed Attempts | 5 | Yes (appsettings) |
| Lockout Duration | 5 minutes | Yes (appsettings) |
| Lockout on First Failure | No | — |
| Reset Counter on Success | Yes (automatic) | — |
| Admin Can Unlock | Yes (POST /admins/{id}/unlock) | — |

## المصادقة الثنائية (TOTP)

دعم لبرامج المصادقة (Google, Authy, Microsoft).

**2FA Setup & Verification Flow**

```mermaid
graph TD
    enable(["POST /auth/2fa/enable"])
    %% enable: Generate TOTP secret + QR code
    qr(["Display QR Code"])
    %% qr: User scans with authenticator app
    confirm{{"POST /auth/2fa/confirm"}}
    %% confirm: User enters 6-digit code to verify setup
    backup(["Generate Backup Codes"])
    %% backup: 10 one-time-use recovery codes
    active(["2FA Active"])
    login(["Login Attempt"])
    verify{{"POST /auth/2fa/verify"}}
    %% verify: Enter TOTP code or backup code
    granted(["Access Granted"])
    enable --> qr
    qr --> confirm
    confirm --> backup
    backup --> active
    login -->|"if 2FA enabled"| verify
    verify -->|"valid code"| granted
```

<!-- TfaService — TOTP Implementation -->
<!-- highlight lines: 3, 4, 5, 6, 27, 28, 29, 30 -->
```csharp
public class TfaService : ITfaService
{
    private const int SecretLength = 20;     // 160-bit secret
    private const int CodeLength = 6;        // 6-digit TOTP
    private const int TimeStep = 30;         // 30-second window
    private const int BackupCodeCount = 10;  // 10 backup codes

    public TfaSetupResult EnableTfa(string userId)
    {
        // 1. Generate random secret
        var secretBytes = RandomNumberGenerator.GetBytes(SecretLength);
        var secret = Base32Encoding.ToString(secretBytes);

        // 2. Generate QR code URI (otpauth:// format)
        var uri = $"otpauth://totp/SCRIPE:{userId}?secret={secret}&issuer=SCRIPE";

        // 3. Generate backup codes
        var backupCodes = Enumerable.Range(0, BackupCodeCount)
            .Select(_ => GenerateBackupCode())
            .ToList();

        return new TfaSetupResult(secret, uri, backupCodes);
    }

    public bool VerifyCode(string secret, string code)
    {
        // Validate TOTP with ±1 time step tolerance
        var totp = new Totp(Base32Encoding.ToBytes(secret),
            step: TimeStep, totpSize: CodeLength);

        return totp.VerifyTotp(code, out _, new VerificationWindow(1, 1));
    }

    private static string GenerateBackupCode()
        => $"{Random.Shared.Next(10000000, 99999999)}"; // 8-digit
}
```

## فرض انتهاء صلاحية كلمة المرور

بعد التحقق من بيانات الاعتماد وفحص قفل الحساب، يستدعي معالج تسجيل الدخول ITenantPasswordValidator.IsPasswordExpiredAsync للتحقق مما إذا كانت كلمة مرور المشرف قد تجاوزت أيام انتهاء الصلاحية المُعَدَّة للمستأجر (PasswordExpiryDays). إذا انتهت الصلاحية، يتضمن الاستجابة MustChangePassword = true، مما يُجبر الواجهة الأمامية على إعادة التوجيه إلى صفحة تغيير كلمة المرور.

| Check | Source | Outcome |
| --- | --- | --- |
| PasswordExpiryDays > 0 | TenantSettings | Feature enabled for tenant |
| PasswordLastChanged + ExpiryDays < Now | Admin entity | Password is expired |
| MustChangePassword = true | TokenResponse | Frontend forces redirect to change-password |

> [!NOTE]
> انتهاء صلاحية كلمة المرور هو إعداد لكل مستأجر عبر TenantSettings.PasswordExpiryDays. القيمة 0 تُعطّل الميزة. لا يتم قفل حساب المشرف — يحصل على رمز JWT صالح لكن مع علامة MustChangePassword التي تفرضها الواجهة الأمامية كإعادة توجيه.

## المصادقة الخارجية (OAuth)

تكامل مع Google, Facebook, Apple, Microsoft.

| Provider | Auth Type | Token Validation | Config Key |
| --- | --- | --- | --- |
| Google | OAuth 2.0 / OpenID Connect | Google TokenInfo API | ExternalAuth:Google:ClientId |
| Facebook | OAuth 2.0 | Facebook Graph API /me | ExternalAuth:Facebook:AppId |
| Apple | Sign in with Apple | Apple public keys + JWT | ExternalAuth:Apple:ServiceId |
| Microsoft | OAuth 2.0 / MSAL | Microsoft Graph API | ExternalAuth:Microsoft:ClientId |

<!-- ExternalAuthService — Provider Validation -->
```csharp
public class ExternalAuthService : IExternalAuthService
{
    public async Task<ExternalUserInfo?> ValidateTokenAsync(
        string provider, string token)
    {
        return provider.ToLower() switch
        {
            "google" => await ValidateGoogleTokenAsync(token),
            "facebook" => await ValidateFacebookTokenAsync(token),
            "apple" => await ValidateAppleTokenAsync(token),
            "microsoft" => await ValidateMicrosoftTokenAsync(token),
            _ => throw new ArgumentException($"Unknown provider: {provider}")
        };
    }
}

// Returned user info for account linking/creation
public record ExternalUserInfo(
    string ProviderId,     // Provider's unique user ID
    string Email,
    string? FirstName,
    string? LastName,
    string? AvatarUrl,
    string Provider        // "google", "facebook", etc.
);
```

## نظام OTP (كلمات المرور لمرة واحدة)

للتحقق من البريد والهواتف وتعيين كلمات مرور جديدة.

| OTP Purpose | Delivery | Length | Expiry | Max Attempts |
| --- | --- | --- | --- | --- |
| Email Verification | Email | 6 digits | 15 minutes | 3 |
| Phone Verification | SMS | 6 digits | 10 minutes | 3 |
| Password Reset | Email | 6 digits | 15 minutes | 3 |
| Rate Limit | Per IP | — | 60 seconds cooldown | 5 per hour |

<!-- OtpService — Code Generation & Verification -->
<!-- highlight lines: 10, 15, 16, 17, 30, 31 -->
```csharp
public class OtpService : IOtpService
{
    public async Task<string> GenerateAsync(
        string userId, OtpPurpose purpose, CancellationToken ct)
    {
        // 1. Invalidate any existing OTP for this user+purpose
        await _repository.InvalidateExistingAsync(userId, purpose, ct);

        // 2. Generate cryptographically random 6-digit code
        var code = RandomNumberGenerator.GetInt32(100000, 999999).ToString();

        // 3. Store hashed code (never store plaintext)
        var otpCode = new OtpCode
        {
            UserId = userId,
            Purpose = purpose,
            CodeHash = BCrypt.Net.BCrypt.HashPassword(code),
            ExpiresAt = DateTime.UtcNow.AddMinutes(15),
            RemainingAttempts = 3
        };

        await _repository.AddAsync(otpCode, ct);
        return code; // Return plaintext to send via email/SMS
    }

    public async Task<bool> VerifyAsync(
        string userId, string code, OtpPurpose purpose, CancellationToken ct)
    {
        var otp = await _repository.GetLatestAsync(userId, purpose, ct);
        if (otp is null || otp.ExpiresAt < DateTime.UtcNow) return false;
        if (otp.RemainingAttempts <= 0) return false;

        var isValid = BCrypt.Net.BCrypt.Verify(code, otp.CodeHash);
        if (!isValid)
        {
            otp.RemainingAttempts--;
            await _repository.SaveChangesAsync(ct);
            return false;
        }

        // Mark as used
        otp.UsedAt = DateTime.UtcNow;
        await _repository.SaveChangesAsync(ct);
        return true;
    }
}
```

## انتحال شخصية المشرف

المشرف العام (SuperAdmin) يمكنه الانتحال للمساعدة الفنية مع ربط التدقيق الصارم.

**Admin Impersonation Flow**

```mermaid
graph LR
    super(["SuperAdmin"])
    impersonate{{"POST /admins/{id}/impersonate"}}
    check["Security Checks"]
    %% check: Can't impersonate protected/superior admins
    token(["Issue Impersonation Token"])
    %% token: Claims of target + impersonator_id claim
    act(["Act as Target Admin"])
    stop(["POST /admins/stop-impersonation"])
    restore(["Restore Original Token"])
    super --> impersonate
    impersonate --> check
    check -->|"allowed"| token
    token --> act
    act --> stop
    stop --> restore
```

> [!CAUTION]
> عملية خطيرة ومقيدة جداً.

## إدارة الجلسة

SCRIPE تستخدم جلسات عديمة الحالة (Stateless JWT).

| Token | Storage | Lifetime | Rotation |
| --- | --- | --- | --- |
| Access Token | Client memory (not localStorage) | 15 minutes | On refresh |
| Refresh Token | HttpOnly secure cookie or DB | 7 days | Single-use (rotate on use) |
| 2FA Session Token | Temporary in-memory | 5 minutes | One-time use |
| Impersonation Token | Client (replaces access) | Same as access | On stop-impersonation |

> [!TIP]
> للأمان الأقصى، يتم تعيين الـ Cookies لتكون HttpOnly.

## بوابة تعليق SSO للمستأجر

يتضمن معالج المصادقة الخارجية (ExternalLoginCommandHandler) الآن بوابة أمان لتعليق المستأجر. قبل إصدار رمز JWT بعد مصادقة SSO/OIDC، يتحقق المعالج من حالة مستأجر المشرف. إذا كان المستأجر مُعلَّقاً أو مُلغى، يُرفض تسجيل الدخول برسالة خطأ مُترجمة — مما يمنع المستخدمين المُعطَّلين من تجاوز فحوصات تسجيل الدخول القياسية عبر SSO.

> [!CAUTION]
> بدون هذه البوابة، كان بإمكان مستخدمي SSO المصادقة عبر موفر هوية خارجي والحصول على رمز JWT صالح من SCRIPE حتى لو كان مستأجرهم مُعلَّقاً أو مُلغى. تم معالجة هذه الثغرة الأمنية الحرجة.

## مفاتيح المرور (Passkeys / WebAuthn)

توفر مفاتيح المرور آلية مصادقة بدون كلمة مرور باستخدام تشفير المفتاح العام. أثناء التسجيل، ينشئ المتصفح زوجاً من المفاتيح العامة والخاصة، ويرسل المفتاح العام ومعرف الاعتماد إلى الخادم، ويحافظ على أمان المفتاح الخاص في جهاز التحقق. أثناء تسجيل الدخول، يصدر الخادم تحدياً يوقعه جهاز التحقق باستخدام المفتاح الخاص.

<!-- Passkey Registration Response Schema -->
```json
{
  "id": "AR9...xCQ",
  "rawId": "AR9...xCQ",
  "type": "public-key",
  "response": {
    "clientDataJSON": "eyJ0eXBlIjoid2ViYXV0aG4uY3JlYXRlIiwiY2hhbGxlbmdlIjoi...",
    "attestationObject": "o2NmbXRkbm9uZWdhdHRTdG10XGhhdXRoRGF0YVj...",
    "transports": ["internal", "hybrid"]
  }
}
```

## اتحاد المؤسسات SAML 2.0

تمكن SAML 2.0 من تسجيل الدخول الموحد للمؤسسات (SSO) عن طريق ربط المصادقة بين SCRIPE (الذي يعمل كموفر الخدمة) وموفري الهوية للشركات (IdP) مثل Okta أو Active Directory. تستخدم عملية المصافحة تأكيدات تعتمد على XML وموقعة بشهادات X.509 للتحقق من الهوية وتعيين الأدوار.

<!-- SAML AuthnRequest Payload Example -->
```xml
<samlp:AuthnRequest xmlns:samlp="urn:oasis:names:tc:SAML:2.0:protocol"
                    ID="_a1b2c3d4-e5f6-7890-abcd-ef1234567890"
                    Version="2.0"
                    IssueInstant="2026-06-04T12:00:00Z"
                    Destination="https://idp.example.com/sso"
                    AssertionConsumerServiceURL="https://scripe.example.com/api/v1/auth/saml/acs/123">
  <saml:Issuer xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion">https://scripe.example.com/sp</saml:Issuer>
  <samlp:NameIDPolicy Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress" AllowCreate="true"/>
</samlp:AuthnRequest>
```

## مصافحة تسجيل الدخول برمز QR

يتيح تسجيل الدخول برمز QR للمستخدمين المصادقة الفورية على متصفح الويب عن طريق مسح رمز QR باستخدام تطبيق الهاتف المحمول المصادق عليه بالفعل. يستعلم متصفح الويب عن حالة الجلسة بشكل متكرر حتى يؤكد تطبيق الهاتف الجلسة عن طريق توقيع رمز الجلسة وتقديمه مع بيانات اعتماد الجلسة النشطة للمستخدم.

**QR Login Handshake Flow**

```mermaid
graph TD
    req(["Web Client: POST /qr-login/session"])
    qr(["Render QR Code"])
    %% qr: Contains SessionId & TenantId
    poll{{"Web Client: Poll /qr-login/poll/{sessionId}"}}
    scan(["Mobile App: Scan QR Code"])
    confirm{{"Mobile App: POST /qr-login/confirm"}}
    %% confirm: Submits session signature + user JWT
    ok(["Poll Returns 200 Success"])
    %% ok: Issues new JWT to Web Client
    req --> qr
    qr --> poll
    qr -.-> scan
    scan --> confirm
    confirm --> ok
```

---

## See Also

- [نظرة عامة على الأمان](../../technical-docs/04-security)
- [حماية البيانات](../../technical-docs/04-security)
- [أمان الـ API](../../technical-docs/04-security)
- [المصادقة (Authentication)](../../technical-docs/03-features)



---

# حماية البيانات

عزل المستأجرين، التشفير، الحقول المقيدة، وامتثال GDPR.

SCRIPE تحمي البيانات في التخزين، النقل، ومن خلال عزل المستأجرين وتقييد الحقول.

## عزل بيانات المستأجر

يتم تحديد كل استعلام تلقائياً بناءً على فلاتر EF Core.

**Multi-Layer Tenant Isolation**

```mermaid
graph TD
    req(["Incoming Request"])
    jwt(["JWT tenant_id Claim"])
    %% jwt: Extracted by TenantContextMiddleware
    scope{{"IDataScopeService"}}
    %% scope: Sets current tenant context
    filter(["EF Global Query Filter"])
    %% filter: WHERE TenantId = @currentTenantId
    data(["Tenant-Scoped Data Only"])
    req --> jwt
    jwt --> scope
    scope --> filter
    filter --> data
```

<!-- TenantContextMiddleware.cs -->
<!-- highlight lines: 11, 12, 13, 14 -->
```csharp
/// <summary>
/// Extracts tenant_id from JWT claims and sets it in IDataScopeService.
/// All subsequent DB queries are automatically scoped to this tenant.
/// </summary>
public class TenantContextMiddleware
{
    public async Task InvokeAsync(HttpContext context, IDataScopeService dataScopeService)
    {
        if (context.User.Identity?.IsAuthenticated == true)
        {
            var tenantClaim = context.User.FindFirst("tenant_id");
            if (tenantClaim != null && Guid.TryParse(tenantClaim.Value, out var tenantId))
            {
                dataScopeService.SetCurrentTenant(tenantId);
            }
        }

        await _next(context);
    }
}
```

<!-- DataScopeService — Scoping Mechanism -->
<!-- highlight lines: 10, 11, 12, 13, 14, 15 -->
```csharp
public class DataScopeService : IDataScopeService
{
    private Guid? _currentTenantId;

    public Guid? CurrentTenantId => _currentTenantId;

    public void SetCurrentTenant(Guid tenantId)
        => _currentTenantId = tenantId;

    // Used by EF Core global query filter
    public Expression<Func<T, bool>> GetTenantFilter<T>()
        where T : ITenantAwareEntity
    {
        var tenantId = _currentTenantId
            ?? throw new UnauthorizedAccessException("No tenant context");
        return entity => entity.TenantId == tenantId;
    }
}
```

> [!CAUTION]
> استخدام تجاوز الفلاتر خطير ويجب تضمينه بفلاتر المستأجر لمنع التسرب.

## تشفير المُعرّفات (IDs)

تشفير المعرفات لعدم تعريض الـ IDs الداخلية لهجمات التخمين.

<!-- IdEncryptionService.cs -->
```csharp
/// <summary>
/// Obfuscates internal Guid IDs for external API responses.
/// Prevents enumeration attacks (incrementing IDs to discover resources).
/// Uses AES encryption with a per-tenant key.
/// </summary>
public class IdEncryptionService : IIdEncryptionService
{
    public string Encrypt(Guid id)
    {
        var bytes = id.ToByteArray();
        var encrypted = _aes.Encrypt(bytes);
        return Base64UrlEncoder.Encode(encrypted);
        // Output: "dGhpcyBpcyBhIHRlc3Q" (URL-safe, no padding)
    }

    public Guid Decrypt(string encryptedId)
    {
        var bytes = Base64UrlEncoder.Decode(encryptedId);
        var decrypted = _aes.Decrypt(bytes);
        return new Guid(decrypted);
    }
}
```

## تقييد الحقول (Field-Level Security)

إزالة الحقول الحساسة ديناميكيًا من ردود API بناءً على دور المستخدم.

<!-- RestrictedFieldsAuthorizationFilter.cs -->
```csharp
/// <summary>
/// ASP.NET Core authorization filter that checks if the current user's role
/// has permission to view specific fields in the response.
/// Fields are configured per-role in the RolePermission entity.
/// </summary>
public class RestrictedFieldsAuthorizationFilter : IAsyncAuthorizationFilter
{
    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var roleId = context.HttpContext.User.FindFirst("role_id")?.Value;
        if (roleId is null) return;

        var restrictedFields = await _rolePermRepo
            .GetRestrictedFieldsAsync(Guid.Parse(roleId));

        if (restrictedFields.Any())
        {
            // Store in HttpContext.Items for response serializer
            context.HttpContext.Items["RestrictedFields"] = restrictedFields;
        }
    }
}

// In response serialization:
// Fields listed in RestrictedFields are replaced with "***" or omitted
```

## الخدمات الواعية بالمستأجر (Tenant-Aware Services)

يتم حقن IDataScopeService للوصول إلى المستأجر في مسار الطلب.

| Service | Purpose | Key Methods |
| --- | --- | --- |
| ITenantGuardianService | Validates tenant hierarchy operations | ValidateHierarchy(), CanAccessChild(), CanCreateSubTenant() |
| ITenantQuotaService | Enforces resource limits per tenant | CheckAdminQuota(), CheckUserQuota(), CheckStorageQuota() |
| ITenantPasswordValidator | Tenant-level password policy enforcement | ValidateAsync() — checks min length, complexity, history |
| IAdminSecurityService | Protected admin operations | IsProtected(), CanTransfer(), ValidateTransfer() |

<!-- TenantGuardianService — Hierarchy Validation -->
<!-- highlight lines: 15, 16, 17, 18, 19 -->
```csharp
public class TenantGuardianService : ITenantGuardianService
{
    /// <summary>
    /// Validates that a tenant operation doesn't violate hierarchy rules:
    /// - Cannot create circular parent references
    /// - Cannot delete a tenant with active children
    /// - Cannot move a tenant under its own descendant
    /// </summary>
    public async Task<Result> ValidateHierarchy(
        Guid tenantId, Guid? newParentId, CancellationToken ct)
    {
        if (newParentId is null) return Result.Success();

        // Check for circular reference
        var ancestors = await GetAllAncestorsAsync(newParentId.Value, ct);
        if (ancestors.Contains(tenantId))
            return Result.Failure(new AppError(
                "Tenant.CircularReference",
                "Cannot set a descendant as parent — circular reference"
            ));

        return Result.Success();
    }
}
```

## تشفير البيانات في التخزين

تشفير عبر مستوى قواعد البيانات واستخدام Data Protection API.

| Data Type | Protection | Where |
| --- | --- | --- |
| Passwords | BCrypt (work factor 12) | Database |
| OTP Codes | BCrypt hashed (never stored plaintext) | Database |
| Refresh Tokens | SHA-256 hashed | Database |
| 2FA Secrets | AES-256 encrypted | Database |
| Backup Codes | BCrypt hashed individually | Database |
| JWT Signing Key | HMAC-SHA256 or RSA key | appsettings (env var in prod) |
| Connection Strings | DPAPI or Azure Key Vault | appsettings / env vars |
| File Uploads | Tenant-scoped paths + ACL | Blob Storage |

## تشفير البيانات أثناء النقل

كافة الاتصالات تستخدم TLS 1.2+ مع تفعيل HSTS.

- HTTPS enforced via HSTS (Strict-Transport-Security: max-age=31536000)
- TLS 1.2+ required — older protocols rejected
- Certificate pinning supported for mobile clients
- SignalR WebSocket connections use WSS (encrypted WebSocket)
- Inter-service communication uses mTLS in Kubernetes
- Cookie attributes: Secure, HttpOnly, SameSite=Strict

## التوافق مع GDPR

يتوافق النظام تماماً مع طلبات سحب وحذف البيانات.

### 🗑️ الحق في الحذف



### 📋 قابلية نقل البيانات



### 🔒 إدارة الموافقة



### 📊 سجل التدقيق للامتثال



### 🏢 نطاق فلتر الاستعلام



### ⏰ سياسات الاحتفاظ بالبيانات



---

## See Also

- [نظرة عامة على الأمان](../../technical-docs/04-security)
- [التعمق في المصادقة](../../technical-docs/04-security)
- [التدقيق والامتثال](../../technical-docs/04-security)



---

# أمان الـ API

تقييد المعدل، التحقق من المدخلات، حماية CSRF، ورؤوس الأمان.

تطبيقات أمنية متعددة لضمان أمان الـ API.

## تقييد المعدل (Rate Limiting)

4 مستويات متقدمة لتقييد المعدلات.

<!-- RateLimitingConfiguration.cs -->
<!-- highlight lines: 8, 9, 14, 15, 23, 24, 32, 33 -->
```csharp
public static IServiceCollection AddRateLimitingConfiguration(
    this IServiceCollection services, IConfiguration configuration)
{
    var settings = configuration.GetSection("RateLimiting").Get<RateLimitingSettings>();
    
    services.AddRateLimiter(options =>
    {
        // 1. Global DDoS ceiling (1000 requests / minute)
        options.AddFixedWindowLimiter("Global", opt => {
            opt.PermitLimit = settings.GlobalLimit;
            opt.Window = TimeSpan.FromMinutes(1);
        });

        // 2. Per-IP general abuse protection (200 requests / minute)
        options.AddPolicy("PerIp", context => {
            var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            return RateLimitPartition.GetFixedWindowLimiter(clientIp, _ => new() {
                PermitLimit = settings.PerIpLimit,
                Window = TimeSpan.FromMinutes(1)
            });
        });

        // 3. Login brute-force protection (10 attempts / 5 minutes)
        options.AddPolicy("Login", context => {
            var clientIp = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            return RateLimitPartition.GetFixedWindowLimiter($"login:{clientIp}", _ => new() {
                PermitLimit = settings.LoginLimit,
                Window = TimeSpan.FromMinutes(5)
            });
        });

        // 4. General per-user ceiling (300 requests / minute, sliding window)
        options.AddPolicy("per-user", context => {
            var userId = GetPartitionKey(context);
            return RateLimitPartition.GetSlidingWindowLimiter($"user:{userId}", _ => new() {
                PermitLimit = settings.PerUserLimit,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 6
            });
        });
        
        // Additional policies: read-api (200/min), mutation-api (30/min),
        // export-heavy (5/min), webhook (500/min), signup (3/hr),
        // phone-otp-send (3/15m), passkey-auth (5/15m), qr-poll (60/min)
    });
    return services;
}
```

| Policy Name | Window Type | Default Limit | Time Window | Partition Key |
| --- | --- | --- | --- | --- |
| Global | Fixed Window | 1,000 req | 1 minute | Per server |
| PerIp | Fixed Window | 200 req | 1 minute | Client IP |
| Login | Fixed Window | 10 req | 5 minutes | Client IP |
| read-api | Sliding Window | 200 req | 1 minute | User ID / IP |
| mutation-api | Sliding Window | 30 req | 1 minute | User ID / IP |
| per-user | Sliding Window | 300 req | 1 minute | User ID / IP |
| export-heavy | Fixed Window | 5 req | 1 minute | User ID / IP |
| webhook | Sliding Window | 500 req | 1 minute | Client IP |
| signup | Fixed Window | 3 req | 1 hour | Client IP |
| phone-otp-send | Fixed Window | 3 req | 15 minutes | Client IP |
| passkey-auth | Fixed Window | 5 req | 15 minutes | Client IP |
| qr-poll | Sliding Window | 60 req | 1 minute | QR Session ID |

## تكوين CORS

التكوين يختلف بناءً على البيئة لضمان التشغيل الآمن للواجهات.

#### Development

<!-- CORS — Development Configuration -->
```csharp
// Development: Allow any origin for local testing
policy.WithOrigins(
    "http://localhost:3000",    // Next.js dev
    "http://localhost:5173",    // Vite dev
    "http://localhost:4200"     // Angular dev
)
.AllowAnyMethod()
.AllowAnyHeader()
.AllowCredentials()              // Required for cookies/SignalR
.WithExposedHeaders(
    "Content-Disposition",        // File downloads
    "X-Correlation-Id",           // Request tracing
    "X-Total-Count",              // Pagination
    "X-Request-Id"
);
```

#### Production

<!-- CORS — Production Configuration -->
```csharp
// Production: Whitelist specific origins only
var allowedOrigins = configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? Array.Empty<string>();

policy.WithOrigins(allowedOrigins)
    .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
    .WithHeaders(
        "Authorization",
        "Content-Type",
        "X-Correlation-Id",
        "X-CSRF-Token",
        "X-Request-Nonce"
    )
    .AllowCredentials()
    .SetPreflightMaxAge(TimeSpan.FromHours(1));
```

## حماية CSRF

الـ API آمن بطبيعته بفضل الرموز (Bearer) وقواعد (SameSite).

<!-- CsrfMiddleware.cs -->
<!-- highlight lines: 19, 20, 32, 33, 34 -->
```csharp
/// <summary>
/// S0.15: Double-submit cookie pattern for CSRF protection.
/// Cookie: XSRF-TOKEN (NOT httpOnly — frontend JS reads it)
/// Header: X-CSRF-Token (frontend sends cookie value as header)
/// Uses CryptographicOperations.FixedTimeEquals for timing-attack safety.
/// </summary>
public class CsrfMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        // Skip safe methods, unauthenticated, SignalR/OIDC/SAML
        if (SafeMethod || !Authenticated || ExcludedPath)
        {
            EnsureCsrfCookie(context);
            await _next(context);
            return;
        }

        var cookieToken = context.Request.Cookies["XSRF-TOKEN"];
        var headerToken = context.Request.Headers["X-CSRF-Token"]
            .FirstOrDefault();

        if (string.IsNullOrEmpty(cookieToken) ||
            string.IsNullOrEmpty(headerToken))
        {
            // 403 CSRF_VALIDATION_FAILED
            return;
        }

        // Constant-time comparison — prevents timing attacks
        if (!CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(cookieToken),
            Encoding.UTF8.GetBytes(headerToken)))
        {
            // 403 CSRF_TOKEN_MISMATCH
            return;
        }

        await _next(context);
    }
}
```

## منع هجمات إعادة الإرسال (Replay Attacks)

محمي بالرموز قصيرة الأمد وصلاحية الاستخدام الواحد.

<!-- ReplayProtectionMiddleware.cs -->
<!-- highlight lines: 4, 16, 17, 24, 25, 32, 33 -->
```csharp
/// <summary>
/// P6.3: Request replay protection — MANDATORY on all authenticated mutations.
/// Frontend must send X-Request-Timestamp (epoch ms) + X-Request-Nonce (UUID).
/// Missing headers → 400 MISSING_REPLAY_HEADERS (no gradual rollout).
/// SignalR /hubs/ paths are excluded (library can't inject headers).
/// </summary>
public class ReplayProtectionMiddleware
{
    public async Task InvokeAsync(HttpContext context, ICacheService cache)
    {
        // Skip safe methods, /hubs/ paths, unauthenticated
        var timestamp = context.Request.Headers["X-Request-Timestamp"];
        var nonce = context.Request.Headers["X-Request-Nonce"];

        // MANDATORY — reject if missing
        if (string.IsNullOrEmpty(timestamp) || string.IsNullOrEmpty(nonce))
        {
            // 400 MISSING_REPLAY_HEADERS
            return;
        }

        // Validate timestamp freshness (±5 min clock skew)
        var drift = DateTimeOffset.UtcNow - requestTime;
        if (drift > TimeSpan.FromMinutes(5))
        {
            // 400 STALE_REQUEST
            return;
        }

        // Validate nonce uniqueness (cache TTL = 10 min)
        var exists = await cache.GetAsync<string>($"replay-nonce:{nonce}");
        if (exists is not null)
        {
            // 409 REQUEST_REPLAY_DETECTED
            return;
        }

        await cache.SetAsync(cacheKey, "1", TimeSpan.FromMinutes(10));
        await _next(context);
    }
}
```

## التحقق من المدخلات

يُعالج من خلال FluentValidation المدمج في مسار AstraFlow mediator.

| Attack Vector | Protection | Implementation |
| --- | --- | --- |
| SQL Injection | Parameterized queries (EF Core) | All queries go through LINQ → SQL — no raw SQL |
| XSS (Cross-Site Scripting) | HTML sanitization + output encoding | EmailHtmlSanitizer strips dangerous tags/attributes |
| Path Traversal | Path normalization + validation | DownloadService blocks ../ sequences |
| File Upload Attacks | Type, size, dimension validation | ImageService + FileService validate all uploads |
| Mass Assignment | DTO binding — no direct entity binding | Only explicitly mapped fields are accepted |
| JSON Injection | System.Text.Json (safe by default) | No Newtonsoft JsonConvert with TypeNameHandling |
| Backend Input Sanitization | InputSanitizationMiddleware | Strips HTML tags from ALL JSON string values on POST/PUT/PATCH/DELETE |
| Header Injection | ASP.NET Core built-in protection | Framework sanitizes response headers |
| Request Smuggling | Kestrel strict parsing | Rejects ambiguous Content-Length/Transfer-Encoding |

<!-- EmailHtmlSanitizer.cs — XSS Prevention -->
```csharp
/// <summary>
/// Sanitizes HTML content in email bodies to prevent XSS.
/// Uses allowlist approach — only safe tags/attributes permitted.
/// </summary>
public static class EmailHtmlSanitizer
{
    private static readonly HashSet<string> AllowedTags = new()
    {
        "p", "br", "b", "i", "u", "strong", "em", "a", "ul", "ol", "li",
        "h1", "h2", "h3", "h4", "h5", "h6", "table", "tr", "td", "th",
        "span", "div", "img"
    };

    private static readonly HashSet<string> AllowedAttributes = new()
    {
        "href", "src", "alt", "class", "style", "target"
    };

    // Strips all tags/attributes not in allowlists
    // Removes: <script>, onclick=, javascript:, data:, etc.
}
```

## رؤوس الأمان (Security Headers)

إعدادات صارمة للرؤوس لمنع XSS والـ Clickjacking.

| Header | Value | Purpose |
| --- | --- | --- |
| Strict-Transport-Security | max-age=31536000; includeSubDomains | Force HTTPS for 1 year |
| X-Content-Type-Options | nosniff | Prevent MIME-type sniffing |
| X-Frame-Options | DENY | Prevent clickjacking |
| X-XSS-Protection | 1; mode=block | Legacy XSS filter |
| Content-Security-Policy | default-src 'self'; script-src 'self' | Restrict resource origins |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer leakage |
| Permissions-Policy | camera=(), microphone=(), geolocation=() | Disable unused browser features |
| Cache-Control | no-store, no-cache, must-revalidate | Prevent sensitive data caching |

> [!TIP]
> تصل دائمًا لتقييم +A بفضل تكوينات SCRIPE.

---

## See Also

- [نظرة عامة على الأمان](../../technical-docs/04-security)
- [التعمق في المصادقة](../../technical-docs/04-security)
- [مسار البرمجيات الوسيطة (Middleware)](../../technical-docs/04-security)



---

# مسار البرمجيات الوسيطة (Middleware)

11 برمجية وسيطة تنفذ بالترتيب من التقاط الأخطاء لعزل البيانات.

كل برمجية لها دور واحد محدد ويُنفذ وفق ترتيب دقيق وصارم.

## نظرة عامة على المسار

يتدفق الطلب من الأعلى إلى الأسفل، تغيير الترتيب يُدمر العمليات.

**Full Middleware Pipeline (Order of Execution)**

```mermaid
graph TD
    m1(["1. ForwardedHeaders"])
    %% m1: Real client IP from proxy
    m2["2. GlobalExceptionMiddleware"]
    %% m2: Catches all unhandled exceptions
    m3["3. Security Headers"]
    %% m3: HSTS, CSP, clickjacking prevention
    m4(["4. CorrelationIdMiddleware"])
    %% m4: Request correlation ID
    m5(["5. ObservabilityMiddleware"])
    %% m5: Distributed tracing & metrics
    m6["6. HTTPS Redirection"]
    %% m6: Redirect HTTP to HTTPS
    m7(["7. Response Compression"])
    %% m7: Brotli/Gzip compression
    m8["8. Request Localization"]
    %% m8: Sets culture info from headers
    m9["9. Static Files"]
    %% m9: Serves physical files
    m10["10. CORS"]
    %% m10: Cross-origin validation
    m11["11. Background Jobs Dashboard"]
    %% m11: Dashboard access control
    m12{{"12. Rate Limiter"}}
    %% m12: Request throttling
    m13(["13. Response Caching"])
    %% m13: Caching GET responses
    m14(["14. CacheHeadersMiddleware"])
    %% m14: ETag freshness check (304)
    m15(["15. CookieAuthMiddleware"])
    %% m15: Injects cookie token to header
    m16(["16. Authentication"])
    %% m16: JWT validation
    m17{{"17. CsrfMiddleware"}}
    %% m17: CSRF double-submit token check
    m18(["18. InputSanitizationMiddleware"])
    %% m18: Strips HTML from JSON values
    m19(["19. Authorization"])
    %% m19: Permission & role checks
    m20{{"20. MustChangePasswordMiddleware"}}
    %% m20: Forces change on temporary pass
    m21{{"21. ReplayProtectionMiddleware"}}
    %% m21: Nonce-based replay prevention
    m22(["22. TenantContextValidation"])
    %% m22: Scopes database to current tenant
    m23(["23. FieldProjectionMiddleware"])
    %% m23: Restricts fields by role
    m24(["24. RequestLoggingMiddleware"])
    %% m24: Logs request metadata with user info
    m25(["25. HealthChecks"])
    %% m25: System health check endpoints
    m26(["26. ETagMiddleware"])
    %% m26: ETag wrapping of controller execution
    m27(["27. Controllers"])
    %% m27: Executes business logic
    m28(["28. Prometheus Metrics"])
    %% m28: Prometheus scraping endpoint
    m29(["29. SignalR Hubs"])
    %% m29: Real-time updates transport
    m30(["30. YARP Gateway"])
    %% m30: Microservice reverse proxy
    m1 --> m2
    m2 --> m3
    m3 --> m4
    m4 --> m5
    m5 --> m6
    m6 --> m7
    m7 --> m8
    m8 --> m9
    m9 --> m10
    m10 --> m11
    m11 --> m12
    m12 --> m13
    m13 --> m14
    m14 --> m15
    m15 --> m16
    m16 --> m17
    m17 --> m18
    m18 --> m19
    m19 --> m20
    m20 --> m21
    m21 --> m22
    m22 --> m23
    m23 --> m24
    m24 --> m25
    m25 --> m26
    m26 --> m27
    m27 --> m28
    m28 --> m29
    m29 --> m30
```

## 1. معالج الأخطاء العام

يُعيد رسائل مهيكلة تخفي تفاصيل الأخطاء في الإنتاج.

<!-- GlobalExceptionMiddleware.cs -->
<!-- highlight lines: 3, 4, 14, 23, 32, 37, 42, 43 -->
```csharp
/// <summary>
/// Top-level exception handler. Catches ALL unhandled exceptions
/// and returns a structured error response instead of exposing stack traces.
/// Must be FIRST in the pipeline to catch errors from all middleware.
/// </summary>
public class GlobalExceptionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (ValidationException ex)
        {
            context.Response.StatusCode = 400;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "ValidationError",
                errors = ex.Errors.Select(e => new { e.PropertyName, e.ErrorMessage })
            });
        }
        catch (UnauthorizedAccessException)
        {
            context.Response.StatusCode = 401;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "Unauthorized",
                message = "Authentication required"
            });
        }
        catch (ForbiddenAccessException ex)
        {
            context.Response.StatusCode = 403;
            await context.Response.WriteAsJsonAsync(new { type = "Forbidden", ex.Message });
        }
        catch (NotFoundException ex)
        {
            context.Response.StatusCode = 404;
            await context.Response.WriteAsJsonAsync(new { type = "NotFound", ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception for {Path}", context.Request.Path);
            context.Response.StatusCode = 500;
            await context.Response.WriteAsJsonAsync(new
            {
                type = "InternalError",
                message = _env.IsDevelopment() ? ex.Message : "An error occurred",
                traceId = Activity.Current?.Id ?? context.TraceIdentifier
            });
        }
    }
}
```

## 2. معرف الارتباط (Correlation ID)

لتتبع الطلب بكامله في اللوجات.

<!-- CorrelationIdMiddleware.cs -->
<!-- highlight lines: 15, 16, 18, 19, 21, 22, 23 -->
```csharp
/// <summary>
/// Assigns a unique correlation ID to every request for distributed tracing.
/// If the client sends X-Correlation-Id, it is reused; otherwise generated.
/// The correlation ID is:
///   1. Added to the response header
///   2. Stored in HttpContext.Items
///   3. Added to the logging scope (appears in all log entries)
/// </summary>
public class CorrelationIdMiddleware
{
    private const string HeaderName = "X-Correlation-Id";

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers[HeaderName].FirstOrDefault()
            ?? Guid.NewGuid().ToString();

        context.Items["CorrelationId"] = correlationId;
        context.Response.Headers[HeaderName] = correlationId;

        using (_logger.BeginScope(new Dictionary<string, object>
        {
            ["CorrelationId"] = correlationId
        }))
        {
            await _next(context);
        }
    }
}
```

## 3. تسجيل الطلبات

يتم إخفاء البيانات الحساسة من اللوجات تلقائياً.

<!-- RequestLoggingMiddleware.cs -->
<!-- highlight lines: 10, 25, 26, 27, 31, 32, 33, 34 -->
```csharp
/// <summary>
/// Logs every HTTP request with structured data:
/// Method, Path, StatusCode, Duration, UserId, TenantId, IP, UserAgent.
/// Also creates audit log entries for state-changing requests.
/// </summary>
public class RequestLoggingMiddleware
{
    public async Task InvokeAsync(HttpContext context, IAuditService auditService)
    {
        var stopwatch = Stopwatch.StartNew();
        var originalBody = context.Response.Body;

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            var statusCode = context.Response.StatusCode;
            var method = context.Request.Method;
            var path = context.Request.Path;
            var userId = context.User.FindFirst("sub")?.Value;
            var tenantId = context.User.FindFirst("tenant_id")?.Value;

            _logger.LogInformation(
                "{Method} {Path} → {StatusCode} ({Duration}ms) | User:{UserId} Tenant:{TenantId} IP:{IP}",
                method, path, statusCode, stopwatch.ElapsedMilliseconds,
                userId, tenantId, context.Connection.RemoteIpAddress);

            // Create audit entry for non-GET requests
            if (method != "GET" && userId != null)
            {
                await auditService.LogAsync(new AuditEntry
                {
                    Action = $"{method} {path}",
                    UserId = userId,
                    TenantId = tenantId,
                    StatusCode = statusCode,
                    Duration = stopwatch.ElapsedMilliseconds,
                    IpAddress = context.Connection.RemoteIpAddress?.ToString(),
                    UserAgent = context.Request.Headers.UserAgent.ToString()
                });
            }
        }
    }
}
```

## 4. تحويل الـ Cookie لـ Bearer

للسماح بالواجهة الأمامية باستخدام HttpOnly بفعالية وأمان.

<!-- CookieAuthMiddleware.cs -->
<!-- highlight lines: 14, 15, 17, 18, 20 -->
```csharp
/// <summary>
/// Fallback authentication middleware that reads JWT from HttpOnly cookie
/// when the Authorization header is missing.
/// This supports browser-based flows where cookies are more secure than
/// storing tokens in localStorage.
/// </summary>
public class CookieAuthMiddleware
{
    private const string CookieName = "scripe-auth";

    public async Task InvokeAsync(HttpContext context)
    {
        // Only activate if no Authorization header present
        if (!context.Request.Headers.ContainsKey("Authorization"))
        {
            var token = context.Request.Cookies[CookieName];
            if (!string.IsNullOrEmpty(token))
            {
                // Set Authorization header from cookie
                context.Request.Headers.Authorization = $"Bearer {token}";
            }
        }
        await _next(context);
    }
}
```

## 5. سياق المستأجر

لاستخراج المعرف وإعداده لقواعد البيانات.

> [!NOTE]
> يجب أن يعمل بعد المصادقة وقبل أي اتصال بقاعدة البيانات.

## 7. إسقاط الحقول (Field Projection)

إزالة البيانات المحجوبة عن المستخدم بناءً على الأذونات.

<!-- FieldProjectionMiddleware.cs -->
<!-- highlight lines: 21, 22, 23, 24, 25 -->
```csharp
/// <summary>
/// Filters response JSON to only include fields the user's role permits.
/// Uses RestrictedFields from role configuration.
/// Runs AFTER the controller has produced the response.
/// </summary>
public class FieldProjectionMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        // Capture the response body
        var originalBodyStream = context.Response.Body;
        using var memoryStream = new MemoryStream();
        context.Response.Body = memoryStream;

        await _next(context);

        // Read the response
        memoryStream.Seek(0, SeekOrigin.Begin);
        var responseBody = await new StreamReader(memoryStream).ReadToEndAsync();

        // Apply field filtering if restricted fields are set
        if (context.Items.TryGetValue("RestrictedFields", out var fields)
            && fields is HashSet<string> restrictedFields)
        {
            responseBody = FilterJsonFields(responseBody, restrictedFields);
        }

        // Write filtered response
        var bytes = Encoding.UTF8.GetBytes(responseBody);
        await originalBodyStream.WriteAsync(bytes);
    }
}
```

## 6. رؤوس التخزين المؤقت

ضبط صحيح لعمليات التخزين لمنع عرض البيانات القديمة.

<!-- CacheHeadersMiddleware.cs -->
<!-- highlight lines: 13, 14, 17, 21, 22, 23, 24 -->
```csharp
/// <summary>
/// Implements conditional caching with ETag support:
/// 1. Computes ETag (MD5 hash of response body)
/// 2. Handles If-None-Match → returns 304 Not Modified
/// 3. Sets Cache-Control headers based on endpoint configuration
/// </summary>
public class CacheHeadersMiddleware
{
    public async Task InvokeAsync(HttpContext context)
    {
        await _next(context);

        if (context.Request.Method == "GET" &&
            context.Response.StatusCode == 200)
        {
            // Compute ETag from response body
            var etag = ComputeETag(context.Response);
            context.Response.Headers.ETag = etag;

            // Check If-None-Match from client
            var clientETag = context.Request.Headers.IfNoneMatch.FirstOrDefault();
            if (clientETag == etag)
            {
                context.Response.StatusCode = 304; // Not Modified
                context.Response.ContentLength = 0;
                return;
            }
        }
    }
}
```

## برمجية المراقبة

تتبع الوقت المستغرق والمقاييس الأخرى لـ Prometheus.

<!-- ObservabilityMiddleware.cs -->
<!-- highlight lines: 9, 10, 12, 13, 20, 21, 36, 37 -->
```csharp
/// <summary>
/// Enriches distributed traces and metrics for monitoring:
/// 1. Adds custom tags to Activity (OpenTelemetry span)
/// 2. Records request duration histogram
/// 3. Increments request counter by status code
/// </summary>
public class ObservabilityMiddleware
{
    private static readonly Histogram<double> RequestDuration =
        Meters.Default.CreateHistogram<double>("http.request.duration", "ms");

    private static readonly Counter<long> RequestCount =
        Meters.Default.CreateCounter<long>("http.request.count");

    public async Task InvokeAsync(HttpContext context)
    {
        var stopwatch = Stopwatch.StartNew();
        var activity = Activity.Current;

        activity?.SetTag("tenant.id", context.User.FindFirst("tenant_id")?.Value);
        activity?.SetTag("user.id", context.User.FindFirst("sub")?.Value);

        try
        {
            await _next(context);
        }
        finally
        {
            stopwatch.Stop();
            var tags = new TagList
            {
                { "http.method", context.Request.Method },
                { "http.status_code", context.Response.StatusCode },
                { "http.route", context.GetEndpoint()?.DisplayName }
            };

            RequestDuration.Record(stopwatch.Elapsed.TotalMilliseconds, tags);
            RequestCount.Add(1, tags);
        }
    }
}
```

## ترتيب تسجيل Middleware

ترتيب ملف Program.cs حاسم لنجاح العملية.

<!-- Program.cs — Middleware Pipeline Registration -->
<!-- highlight lines: 4, 5, 14, 18, 19, 23, 24, 26, 27 -->
```csharp
var app = builder.Build();

// ─── Middleware Pipeline (ORDER MATTERS!) ───────────────
app.UseForwardedHeadersConfiguration();                // 1. Forwarded headers
app.UseMiddleware<GlobalExceptionMiddleware>();        // 2. Catch all errors
app.UseSecurityConfiguration(configuration);           // 3. Security headers (HSTS, etc.)
app.UseCorrelationId();                                // 4. Request tracing
app.UseObservabilityMiddleware();                      // 5. OpenTelemetry metrics/traces
app.UseResponseCompression();                          // 6. Response compression
app.UseRequestLocalization(locOptions);                // 7. Request localization
app.UseStaticFiles(staticFileOptions);                 // 8. Physical files host
app.UseCorsConfiguration(app.Environment);             // 9. CORS
app.UseBackgroundJobsConfiguration(configuration);      // 10. Hangfire/Quartz dashboard
app.UseRateLimitingConfiguration(configuration);       // 11. Rate limiting
app.UseResponseCaching();                              // 12. Response caching
app.UseMiddleware<CacheHeadersMiddleware>();           // 13. Cache headers
app.UseCookieAuth();                                   // 14. Cookie auth fallback
app.UseAuthentication();                               // 15. JWT authentication
app.UseCsrfProtection();                               // 16. CSRF validation
app.UseInputSanitization();                            // 17. HTML tag striping
app.UseAuthorization();                                // 18. RBAC validation
app.UseMiddleware<MustChangePasswordMiddleware>();     // 19. Force pass change
app.UseReplayProtection();                             // 20. Request replay protection
app.UseTenantContextValidation();                      // 21. Tenant context check
app.UseMiddleware<FieldProjectionMiddleware>();        // 22. Field-level security
app.UseRequestLogging();                               // 23. Request logging (after auth)
app.MapHealthCheckEndpoints();                         // 24. Health checks
app.UseMiddleware<ETagMiddleware>();                   // 25. ETag generation
app.MapControllers();                                  // 26. REST controllers
app.MapPrometheusScrapingEndpoint("/metrics");         // 27. Prometheus metrics
app.MapSignalRHubs();                                  // 28. SignalR hubs
app.UseGatewayConfiguration(configuration);            // 29. YARP Gateway proxy
app.Run();
```

> [!WARNING]
> تغيير الترتيب سيؤدي لأعطال. اختبر دائمًا بعد التعديل.

## ملخص الـ Middleware

| # | Middleware | Purpose | Short-Circuits? | Scope |
| --- | --- | --- | --- | --- |
| 1 | ForwardedHeaders | Reads client IP from reverse proxy headers | No | All requests |
| 2 | GlobalExceptionMiddleware | Structured error responses | On exception | All requests |
| 3 | Security Headers | HSTS, CSP, clickjacking prevention | No | All requests |
| 4 | CorrelationIdMiddleware | Distributed tracing via X-Correlation-Id | No | All requests |
| 5 | ObservabilityMiddleware | Metrics + OpenTelemetry enrichment | No | All requests |
| 6 | HTTPS Redirection | Forces HTTP to HTTPS redirection | On redirect | Production only |
| 7 | Response Compression | Brotli + Gzip compression | No | All requests |
| 8 | Request Localization | Sets culture info from Accept-Language | No | All requests |
| 9 | Static Files | Serves physical files from /api/files | On file match | Matching paths |
| 10 | CORS | Cross-origin request validation | On invalid origin | Cross-origin |
| 11 | Background Jobs Dashboard | Dashboard UI endpoint access control | On endpoint match | Dashboard path |
| 12 | Rate Limiter | Request throttling | On rate limit exceeded (429) | Configurable |
| 13 | Response Caching | GET query response caching | On cache hit | GET requests |
| 14 | CacheHeadersMiddleware | ETag conditional 304 checks | On cache hit (304) | GET requests |
| 15 | CookieAuthMiddleware | Cookie-to-Bearer fallback token injection | No | Without Auth header |
| 16 | Authentication | JWT token signature validation | No (sets User) | All requests |
| 17 | CsrfMiddleware | Double-submit cookie CSRF validation | On invalid token (403) | Mutations |
| 18 | InputSanitizationMiddleware | Strips HTML tags from JSON string properties | No | POST/PUT/PATCH/DELETE |
| 19 | Authorization | Permission/role checks | On denied (403) | Attributed endpoints |
| 20 | MustChangePasswordMiddleware | Blocks standard requests if mcp claim set | On restriction (403) | Needs password change |
| 21 | ReplayProtectionMiddleware | Nonce-based replay prevention | On duplicate nonce (409) | Mutations with nonce |
| 22 | TenantContextValidation | Scopes database context to current tenant ID | On invalid context (403) | Tenant-scoped |
| 23 | FieldProjectionMiddleware | Filters response fields by role permissions | No | GET responses |
| 24 | RequestLoggingMiddleware | Logs request metadata + audits (after auth) | No | All requests |
| 25 | HealthChecks | System health check endpoints | On match | Matching paths |
| 26 | ETagMiddleware | Computes and sets ETag headers | No | GET requests |
| 27 | Controllers | Executes endpoint business logic | Yes | Endpoint match |
| 28 | Prometheus Metrics | Exposes metrics for scraping | On match | Metrics path |
| 29 | SignalR Hubs | Real-time updates websocket hubs | On match | Hub paths |
| 30 | YARP Gateway | Microservice reverse proxy | On match | Gateway mode only |

---

## See Also

- [أمان الـ API](../../technical-docs/04-security)
- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [التعمق في المصادقة](../../technical-docs/04-security)



---

# التدقيق والامتثال

سجلات شاملة والتقاط الإحداثيات وتصديرها بصيغ متعددة.

يضمن النظام أن كل تعديل محفوظ في السجلات ليوافق متطلبات الامتثال القانونية.

## بنية التدقيق

طبقات من التسجيل تغطي مستوى AstraFlow mediator و EF Core.

**Audit Log Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    logging(["RequestLoggingMiddleware"])
    %% logging: Logs method, path, duration, user
    interceptor{{"AuditableEntityInterceptor"}}
    %% interceptor: Captures entity changes (before/after)
    service(["IAuditService"])
    db(["AuditLog Table"])
    hub(["AuditHub (SignalR)"])
    %% hub: Real-time streaming to dashboard
    req --> logging
    logging --> service
    interceptor --> service
    service -->|"persist"| db
    service -->|"broadcast"| hub
```

## هيكل كيان سجل التدقيق

<!-- AuditLog Entity — Database Schema -->
```csharp
/// <summary>
/// Represents a single audit log entry in the database.
/// Captures WHO did WHAT to WHICH entity, WHEN, and from WHERE.
/// </summary>
public class AuditLog : Entity<Guid>
{
    public string UserId { get; set; }        // Who performed the action
    public string? UserName { get; set; }      // Display name
    public string Action { get; set; }         // CRUD operation type
    public string EntityName { get; set; }     // Entity type (Admin, User, etc.)
    public string? EntityId { get; set; }      // ID of affected entity
    public string? OldValues { get; set; }     // JSON: values before change
    public string? NewValues { get; set; }     // JSON: values after change
    public string? AffectedColumns { get; set; } // JSON: list of changed columns
    public string? IpAddress { get; set; }     // Client IP
    public string? UserAgent { get; set; }     // Browser/client info
    public DateTime Timestamp { get; set; }    // UTC timestamp
    public Guid? TenantId { get; set; }        // Tenant scope
    public string? CorrelationId { get; set; } // Request correlation ID
    public int? StatusCode { get; set; }       // HTTP status code
    public long? Duration { get; set; }        // Request duration (ms)
    public string? RequestPath { get; set; }   // API endpoint path
    public string? RequestMethod { get; set; } // HTTP method
}
```

| Field | Type | Indexed | Purpose |
| --- | --- | --- | --- |
| UserId | string | ✅ | Quick lookup by user |
| Action | string | ✅ | Filter by CRUD type |
| EntityName | string | ✅ | Filter by entity type |
| Timestamp | DateTime | ✅ | Date range queries |
| TenantId | Guid? | ✅ | Tenant isolation |
| CorrelationId | string? | ✅ | Distributed tracing |
| OldValues | string? (JSON) | — | Change tracking |
| NewValues | string? (JSON) | — | Change tracking |

## معترض تغييرات الكيان

AuditableEntityInterceptor يقوم بتسجيل القيم القديمة والجديدة لأي تعديل.

<!-- AuditableEntityInterceptor — Change Tracking -->
<!-- highlight lines: 13, 17, 18, 19, 20, 33, 34, 35, 36, 37, 38 -->
```csharp
/// <summary>
/// EF Core interceptor that captures entity changes before SaveChanges.
/// For each Modified or Deleted entity, records old/new values.
/// </summary>
public class AuditableEntityInterceptor : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData, InterceptionResult<int> result, CancellationToken ct)
    {
        var context = eventData.Context!;
        var auditEntries = new List<AuditEntry>();

        foreach (var entry in context.ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Unchanged) continue;

            var auditEntry = new AuditEntry
            {
                EntityName = entry.Entity.GetType().Name,
                EntityId = entry.Property("Id").CurrentValue?.ToString(),
                Action = entry.State.ToString(), // Added, Modified, Deleted
                UserId = _currentUser.GetUserId(),
                Timestamp = DateTime.UtcNow,
            };

            foreach (var property in entry.Properties)
            {
                if (entry.State == EntityState.Added)
                {
                    auditEntry.NewValues
                        = property.CurrentValue;
                }
                else if (entry.State == EntityState.Modified && property.IsModified)
                {
                    auditEntry.OldValues
                        = property.OriginalValue;
                    auditEntry.NewValues
                        = property.CurrentValue;
                    auditEntry.AffectedColumns.Add(property.Metadata.Name);
                }
                else if (entry.State == EntityState.Deleted)
                {
                    auditEntry.OldValues
                        = property.OriginalValue;
                }
            }

            auditEntries.Add(auditEntry);
        }

        // Save audit entries via IAuditService
        _auditService.EnqueueAsync(auditEntries);

        return base.SavingChangesAsync(eventData, result, ct);
    }
}
```

## البث عبر SignalR

للبث في لوحة التحكم بشكل آني.

#### AuditHub (Backend)

<!-- AuditHub.cs — SignalR Hub -->
```csharp
/// <summary>
/// SignalR hub for real-time audit log streaming.
/// Clients join tenant-specific groups for scoped updates.
/// </summary>
[Authorize]
public class AuditHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var tenantId = Context.User?.FindFirst("tenant_id")?.Value;
        if (tenantId != null)
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, tenantId);
        }
        await base.OnConnectedAsync();
    }
}

// In IAuditService — broadcast after persisting
public async Task LogAsync(AuditEntry entry)
{
    await _dbContext.AuditLogs.AddAsync(entry.ToAuditLog());
    await _dbContext.SaveChangesAsync();

    // Broadcast to tenant group in real-time
    await _hubContext.Clients
        .Group(entry.TenantId.ToString())
        .SendAsync("AuditLogCreated", entry.ToDto());
}
```

#### Frontend Listener

<!-- useAuditStream.ts — Frontend Hook -->
```typescript
// Frontend hook for real-time audit log streaming
export function useAuditStream() {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const connection = useSignalR(); // From SignalRProvider

  useEffect(() => {
    connection?.on("AuditLogCreated", (log: AuditLogDto) => {
      setLogs(prev => [log, ...prev].slice(0, 100)); // Keep latest 100
    });

    return () => connection?.off("AuditLogCreated");
  }, [connection]);

  return logs;
}
```

## قدرات التصدير

تصدير بصيغ CSV أو PDF أو Excel.

| Export Format | Service | Features |
| --- | --- | --- |
| CSV | CsvExportService | Lightweight, spreadsheet-compatible, UTF-8 BOM for Excel |
| Excel (.xlsx) | ExcelExportService | Formatted headers, auto-width columns, color-coded rows |
| PDF | PdfExportService | Branded header, summary stats, pagination, A4 landscape |

<!-- ExportService — Common Interface -->
```csharp
public interface IExportService
{
    Task<byte[]> ExportAsync<T>(
        IEnumerable<T> data,
        ExportOptions options,
        CancellationToken ct = default);
}

public class ExportOptions
{
    public string Title { get; set; } = "Export";
    public string[] Columns { get; set; } = Array.Empty<string>();
    public string DateFormat { get; set; } = "yyyy-MM-dd HH:mm:ss";
    public bool IncludeHeaders { get; set; } = true;
    public string? WatermarkText { get; set; }     // PDF only
    public string? BrandingLogoPath { get; set; }   // PDF only
}
```

## واجهة برمجة تطبيقات الاستعلام والتصدير

بحث وفلترة للعمليات.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/audit` | البحث في السجلات مع ترحيل الصفحات. | Admin + audit.view | -- |
| `GET` | `/api/v1/audit/export?format=csv` | تصدير السجلات كملف CSV. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=excel` | تصدير كملف إكسل. | Admin + audit.export | -- |
| `GET` | `/api/v1/audit/export?format=pdf` | تصدير كملف PDF. | Admin + audit.export | -- |

<!-- Search Audit Logs — Query Parameters -->
```json
GET /api/v1/audit?
  userId=a1b2c3d4...
  &action=Modified
  &entityName=Admin
  &from=2026-01-01T00:00:00Z
  &to=2026-02-20T23:59:59Z
  &search=password
  &page=1
  &pageSize=25
  &sortBy=timestamp
  &sortDirection=desc
```

## ميزات الامتثال

### 📝 تتبع كامل



### 🔒 سجلات غير قابلة للتغيير



### 🏢 نطاق المستأجرين



### 📊 سياسة الاحتفاظ



### 🔍 قابل للبحث



### 📡 في الوقت الفعلي



---

## See Also

- [نظرة عامة على الأمان](../../technical-docs/04-security)
- [مسار البرمجيات الوسيطة (Middleware)](../../technical-docs/04-security)
- [حماية البيانات](../../technical-docs/04-security)



---

# تسجيل الدخول الموحد (SSO)

مصادقة OIDC، ربط هوية خارجي، وتطبيقات OAuth.

يدعم نظام SCRIPE المصادقة عبر موفرين خارجيين مبنيين على بروتوكول OIDC وتوفير بيانات اعتماد عبر تطبيقات OAuth. يتم تصميم النظام لتعدد المستأجرين مع تركيز عالٍ على أمان PKCE.

## How SSO Works

SCRIPE uses the Authorization Code Flow with PKCE (Proof Key for Code Exchange) for SSO. This is the most secure OAuth2 flow, recommended by the OAuth 2.1 specification for all client types.

### Step 1: 1. Provider Discovery

The login page fetches available SSO providers via GET /auth/oidc/providers/admin. Only enabled providers for the current login context (admin/user) are returned.

### Step 2: 2. PKCE Challenge

When the user clicks an SSO button, the frontend calls POST /auth/oidc/challenge. The backend generates a code_verifier, computes the code_challenge (SHA-256), and returns the authorization URL.

### Step 3: 3. IdP Redirect

The frontend stores PKCE state (code_verifier, state, providerId) in sessionStorage, then redirects the user to the external IdP's authorization endpoint.

### Step 4: 4. User Authentication

The user authenticates at the external IdP (Azure AD, Google, Okta, etc.) and grants consent for the requested scopes.

### Step 5: 5. Callback & Token Exchange

The IdP redirects to /sso/callback with an authorization code. The frontend retrieves PKCE state from sessionStorage, validates the state parameter, and calls POST /auth/oidc/callback. The backend exchanges the code for tokens using the code_verifier.

## PKCE Security Model

PKCE prevents authorization code interception attacks by ensuring that only the client that initiated the flow can exchange the code. The code_verifier is never sent over the network — only its SHA-256 hash (code_challenge) is sent during the challenge step.

| Component | Purpose |
| --- | --- |
| code_verifier | Cryptographically random string stored in sessionStorage |
| code_challenge | SHA-256 hash of the code_verifier sent to the IdP |
| state | CSRF protection — verified on callback |
| Authorization Code | One-time code from IdP, exchanged server-side |

## Identity Provider Entity

The IdentityProvider entity stores all OIDC configuration for an external IdP. Each provider is optionally scoped to a tenant (TenantId = null means system-wide).

| Field | Type | Description |
| --- | --- | --- |
| Name | string(100) | Human-readable provider name (e.g., 'Corporate Azure AD') |
| Slug | string(50) | URL-safe identifier, unique per tenant |
| Protocol | string(30) | Authentication protocol: oidc, oauth2, saml (future) |
| TenantId | Guid? | Null = system-wide; set = tenant-specific provider |
| Authority | string(500) | OIDC issuer URL for discovery document |
| ClientId | string(200) | OAuth2 client_id registered with the provider |
| ClientSecretEncrypted | string(500) | AES-encrypted secret, never returned to frontend |
| Scopes | string(1000) | OAuth2 scopes (default: openid profile email) |
| ClaimMappingJson | string(2000) | JSON mapping external claims to SCRIPE claims |
| EnabledForAdmins | bool | Show on admin login page |
| EnabledForUsers | bool | Show on user login page |
| ButtonColor | string(50) | CSS color for branded login button |
| ButtonLabel | string(200) | Custom button text |
| DisplayOrder | int | Sort order on the login page |

## ربط ومعالجة الهويات

Before SSO login works, a SCRIPE admin/user must link their account to the external identity. This creates an ExternalLogin record mapping the provider's subject ID to the SCRIPE account.

1. Admin signs in with username/password
2. Navigates to Profile → Security → External Logins
3. Clicks 'Link External Account' for the desired provider
4. Completes OIDC authentication with the external IdP
5. SCRIPE creates an ExternalLogin record linking the provider identity to the admin
6. From now on, the admin can sign in using the SSO button on the login page

## OAuth Applications

OAuth Applications are third-party apps that authenticate against SCRIPE as an OIDC server. Each app gets a Client ID and Client Secret, with configurable redirect URIs, scopes, and PKCE enforcement.

| Field | Description |
| --- | --- |
| Application Name | Display name for the third-party app |
| Client ID | Auto-generated unique identifier |
| Client Secret | Auto-generated secret (shown only once on creation) |
| Client Type | Confidential (server-side) or Public (SPA/mobile) |
| Redirect URIs | Allowed callback URLs |
| Allowed Scopes | openid, profile, email, roles (configurable) |
| PKCE Required | Enforce Proof Key for Code Exchange |

## Claim Mapping

When an external IdP uses non-standard claim names, the ClaimMappingJson field maps them to SCRIPE's expected claims. If null, standard OIDC claim names (sub, email, name) are used.

```json
{
  "sub": "oid",
  "email": "preferred_username",
  "name": "display_name",
  "given_name": "first_name",
  "family_name": "last_name"
}
```

## Tenant Scoping

Identity Providers are tenant-scoped via the TenantId column. Providers with null TenantId are system-wide (available to all tenants). The backend automatically filters providers by the current admin's tenant context.

> [!NOTE]
> Host admins can manage any tenant's SSO providers by using the 'Enter Tenant World' feature from the Tenants page. This scopes all API calls to the target tenant without needing to log in as that tenant's admin.

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/oidc/providers/admin` | [List SSO providers for admin login] | Public | -- |
| `GET` | `/api/v1/auth/oidc/providers/user` | [List SSO providers for user login] | Public | -- |
| `POST` | `/api/v1/auth/oidc/challenge` | [Generate PKCE authorization URL] | Public | -- |
| `POST` | `/api/v1/auth/oidc/callback` | [Exchange auth code for linked account] | Public | -- |
| `GET` | `/api/v1/IdentityProviders` | [List identity providers (CRUD)] | Required | `identity_providers.view` |
| `POST` | `/api/v1/IdentityProviders` | [Create identity provider] | Required | `identity_providers.create` |
| `PUT` | `/api/v1/IdentityProviders/{id}` | [Update identity provider] | Required | `identity_providers.update` |
| `DELETE` | `/api/v1/IdentityProviders/{id}` | [Delete identity provider] | Required | `identity_providers.delete` |
| `POST` | `/api/v1/IdentityProviders/{id}/test` | [Test OIDC connection] | Required | `identity_providers.update` |
| `GET` | `/api/v1/OAuthApplications` | [List OAuth applications (CRUD)] | Required | `oauth_apps.view` |
| `POST` | `/api/v1/OAuthApplications` | [Create OAuth application] | Required | `oauth_apps.create` |
| `POST` | `/api/v1/OAuthApplications/{id}/regenerate-secret` | [Regenerate client secret] | Required | `oauth_apps.update` |

---

## See Also

- [التعمق في المصادقة](../../technical-docs/04-security)
- [أمان الـ API](../../technical-docs/04-security)
- [بنية تسجيل الدخول الموحد (SSO) (اتحاد وبديل Keycloak)](../../technical-docs/03-features)



---

# مرجع واجهة برمجة التطبيقات (API)

توثيق شامل لـ REST API مع أمثلة للطلبات/الاستجابات والمصادقة والقيود.

واجهة SCRIPE هي RESTful JSON API. تستخدم جميع نقاط النهاية مصادقة Bearer-token.

## المعلومات الأساسية

| Property | Value |
| --- | --- |
| Base URL | https://localhost:5001/api/v1 |
| API Versioning | URL path versioning (/api/v1/) |
| Content Type | application/json |
| Authentication | Bearer JWT token in Authorization header |
| Rate Limiting | 100 requests/minute per IP |
| Swagger UI | https://localhost:5001/swagger |

## نقاط نهاية المصادقة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/auth/login` | [Authenticate user with email/password] | None | -- |
| `POST` | `/auth/refresh` | [Refresh access token using refresh token] | Refresh Token | -- |
| `POST` | `/auth/logout` | [Invalidate refresh token and end session] | Bearer | -- |
| `POST` | `/auth/verify-2fa` | [Verify two-factor authentication OTP] | Partial | -- |
| `POST` | `/auth/forgot-password` | [Send password reset email] | None | -- |
| `POST` | `/auth/reset-password` | [Reset password with token] | None | -- |
| `GET` | `/auth/me` | [Get current authenticated user] | Bearer | -- |

## نقاط نهاية إدارة المشرفين

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/admin` | [List admins with pagination/search] | admin.read | -- |
| `POST` | `/admin` | [Create a new admin user] | admin.create | -- |
| `GET` | `/admin/{id}` | [Get admin by ID with roles] | admin.read | -- |
| `PUT` | `/admin/{id}` | [Update admin details] | admin.update | -- |
| `DELETE` | `/admin/{id}` | [Soft-delete admin] | admin.delete | -- |
| `PUT` | `/admin/{id}/block` | [Block/unblock admin account] | admin.block | -- |
| `POST` | `/admin/{id}/impersonate` | [Impersonate admin user] | admin.impersonate | -- |

## نقاط نهاية إدارة المستخدمين

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/users` | [List users (tenant-scoped)] | users.read | -- |
| `POST` | `/users` | [Create user] | users.create | -- |
| `GET` | `/users/{id}` | [Get user details] | users.read | -- |
| `PUT` | `/users/{id}` | [Update user] | users.update | -- |
| `DELETE` | `/users/{id}` | [Soft-delete user] | users.delete | -- |
| `PUT` | `/users/{id}/block` | [Block/unblock user] | users.block | -- |
| `PUT` | `/users/{id}/avatar` | [Upload user avatar] | users.update | -- |

## نقاط نهاية الأدوار والصلاحيات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/roles` | [List roles (tenant-scoped)] | roles.read | -- |
| `POST` | `/roles` | [Create custom role] | roles.create | -- |
| `GET` | `/roles/{id}` | [Get role with permissions] | roles.read | -- |
| `PUT` | `/roles/{id}` | [Update role] | roles.update | -- |
| `PUT` | `/roles/{id}/permissions` | [Assign permissions to role] | roles.assign | -- |
| `DELETE` | `/roles/{id}` | [Delete role] | roles.delete | -- |

## نقاط نهاية إدارة المستأجرين

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/tenants` | [List tenants] | tenants.read | -- |
| `POST` | `/tenants` | [Create tenant] | tenants.create | -- |
| `GET` | `/tenants/{id}` | [Get tenant details + settings] | tenants.read | -- |
| `PUT` | `/tenants/{id}` | [Update tenant] | tenants.update | -- |
| `PUT` | `/tenants/{id}/logo` | [Upload tenant logo] | tenants.update | -- |
| `PUT` | `/tenants/{id}/settings` | [Update tenant settings] | tenants.settings | -- |

## نقاط نهاية أخرى

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/dashboard/stats` | [Dashboard KPI statistics] | dashboard.stats | -- |
| `GET` | `/dashboard/charts` | [Chart data (users over time)] | dashboard.charts | -- |
| `GET` | `/audit` | [Search audit logs] | audit.read | -- |
| `GET` | `/audit/export` | [Export audit logs (CSV/PDF)] | audit.export | -- |
| `GET` | `/menus` | [Get menu tree] | menus.read | -- |
| `POST` | `/menus` | [Create menu item] | menus.create | -- |
| `PUT` | `/menus/reorder` | [Reorder menu items] | menus.reorder | -- |
| `GET` | `/notifications` | [List notifications] | Bearer | -- |
| `PUT` | `/notifications/{id}/read` | [Mark notification read] | Bearer | -- |
| `GET` | `/recycle-bin` | [List soft-deleted items] | recycleBin.read | -- |
| `PUT` | `/recycle-bin/{id}/restore` | [Restore deleted item] | recycleBin.restore | -- |
| `GET` | `/health` | [Health check (liveness)] | None | -- |

## صيغة الاستجابة

#### Success Response

```json
{
  "isSuccess": true,
  "data": {
    "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "message": "Operation completed successfully",
  "statusCode": 200
}
```

#### Error Response

```json
{
  "isSuccess": false,
  "data": null,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is already taken" },
    { "field": "password", "message": "Must be at least 8 characters" }
  ],
  "statusCode": 400
}
```

#### Paginated Response

```json
{
  "isSuccess": true,
  "data": {
    "items": [...],
    "totalCount": 250,
    "pageNumber": 1,
    "pageSize": 10,
    "totalPages": 25,
    "hasPreviousPage": false,
    "hasNextPage": true
  },
  "statusCode": 200
}
```

> [!TIP]
> جميع نقاط النهاية موثقة أيضاً في واجهة Swagger المدمجة على المسار /swagger.

---

## See Also

- [المصادقة (Authentication)](../../technical-docs/03-features)
- [تدفق البيانات](../../technical-docs/02-architecture)



---

# واجهة المصادقة (للمشرفين)

تسجيل الدخول، التحديث، الخروج، المصادقة الثنائية (2FA)، وإدارة الملف الشخصي للمشرف.

تتعامل مع مصادقة المشرفين وتتضمن إدارة الجلسات والأمان.

## التكوين الأساسي

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/auth | All admin auth endpoints |
| Auth Required | Partial | Login/Refresh are public; others require Bearer token |
| Rate Limit | auth policy (10 req / 5 min) | Applied to login and refresh |
| Content-Type | application/json | All request/response bodies |

## تسجيل الدخول

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/login` | تُرجع رموز الوصول والتحديث للمشرفين. | None | -- |

#### Request

<!-- POST /api/v1/auth/login — Request Body -->
```json
{
  "email": "admin@company.com",
  "password": "P@ssw0rd123!"
}
```

#### Success Response (200)

<!-- Login Success — Response -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900,
  "tokenType": "Bearer",
  "requiresTwoFactor": false,
  "user": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "email": "admin@company.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "SuperAdmin",
    "avatarUrl": "/uploads/avatars/a1b2c3d4.jpg",
    "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321",
    "tenantName": "Acme Corp"
  }
}
```

#### 2FA Required (200)

<!-- Login — 2FA Required Response -->
```json
{
  "requiresTwoFactor": true,
  "twoFactorSessionToken": "temp_session_abc123...",
  "message": "Two-factor authentication required"
}
// Client must call POST /auth/2fa/verify with session token + TOTP code
```

#### Error Responses

<!-- Login Error Responses -->
```json
// 401 - Invalid credentials
{ "error": "Invalid email or password" }

// 423 - Account locked
{
  "error": "Account is locked",
  "lockoutEnd": "2026-02-20T18:00:00Z",
  "attemptsRemaining": 0
}

// 403 - Account disabled
{ "error": "Account has been deactivated" }

// 429 - Rate limited
{
  "error": "Too many login attempts",
  "retryAfter": 300
}
```

## تحديث الرمز (Refresh)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/refresh` | استبدال الرمز المنتهي بآخر جديد للاستمرار. | None (uses refresh token) | -- |

#### Request

<!-- POST /api/v1/auth/refresh -->
```json
{
  "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
// Note: Refresh token can also be sent via HttpOnly cookie
```

#### Response (200)

<!-- Refresh — New Token Pair -->
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9.new_token...",
  "refreshToken": "bmV3IHJlZnJlc2ggdG9rZW4...",
  "expiresIn": 900
}
// Old refresh token is revoked (single-use rotation)
```

## تسجيل الخروج

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/logout` | إبطال جميع الجلسات الفعالة للمشرف. | Bearer Token | -- |

<!-- POST /api/v1/auth/logout — Response (200) -->
```json
{
  "message": "Logged out successfully"
}
// All refresh tokens for this user are revoked
// Access token remains valid until expiry (15 min max)
```

## المصادقة الثنائية

دعم لـ TOTP لحماية إضافية من الهجمات والاختراقات.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/auth/2fa/enable` | توليد كود QR ورمز التأسيس للتفعيل. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/confirm` | تأكيد الرمز الأولي والاحتفاظ بالرموز الاحتياطية. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/verify` | تسجيل الدخول بخطوة المصادقة الثنائية. | 2FA Session Token | -- |
| `POST` | `/api/v1/auth/2fa/disable` | إلغاء التفعيل للـ 2FA. | Bearer Token | -- |
| `POST` | `/api/v1/auth/2fa/backup-codes` | توليد رموز احتياطية جديدة وإبطال القديمة. | Bearer Token | -- |

#### Enable 2FA

<!-- POST /auth/2fa/enable — Response -->
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCodeUri": "otpauth://totp/SCRIPE:admin@company.com?secret=JBSWY3DPEHPK3PXP&issuer=SCRIPE",
  "qrCodeBase64": "data:image/png;base64,iVBOR..."
}
```

#### Confirm 2FA

<!-- POST /auth/2fa/confirm — Request & Response -->
```json
// Request
{ "code": "123456" }

// Response (200)
{
  "backupCodes": [
    "12345678", "23456789", "34567890",
    "45678901", "56789012", "67890123",
    "78901234", "89012345", "90123456", "01234567"
  ],
  "message": "2FA enabled successfully. Save your backup codes!"
}
```

#### Verify 2FA

<!-- POST /auth/2fa/verify — Login Completion -->
```json
// Request
{
  "sessionToken": "temp_session_abc123...",
  "code": "654321"
}

// Response (200) — Same as login success
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "user": { ... }
}
```

## إدارة الملف الشخصي

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/me` | الحصول على بيانات المشرف الكاملة. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/profile` | تحديث الاسم والهاتف للمشرف. | Bearer Token | -- |
| `PUT` | `/api/v1/auth/change-password` | تغيير كلمة المرور باشتراط مطابقة الحالية. | Bearer Token | -- |
| `POST` | `/api/v1/auth/avatar` | رفع الصورة الشخصية (الحد الأقصى 2 ميجابايت). | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/avatar` | إزالة الصورة والعودة للحالة الافتراضية. | Bearer Token | -- |

#### Get Profile (GET /me)

<!-- GET /auth/me — Response -->
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "email": "admin@company.com",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "role": {
    "id": "role-uuid",
    "name": "SuperAdmin"
  },
  "permissions": ["admins.view", "users.view", "roles.manage"],
  "tenant": {
    "id": "tenant-uuid",
    "name": "Acme Corp",
    "logoUrl": "/uploads/tenants/acme-logo.png"
  },
  "avatarUrl": "/uploads/avatars/john.jpg",
  "twoFactorEnabled": true,
  "emailVerified": true,
  "createdAt": "2026-01-15T10:30:00Z",
  "lastLoginAt": "2026-02-20T14:00:00Z"
}
```

#### Update Profile

<!-- PUT /auth/profile — Request -->
```json
{
  "firstName": "Jane",
  "lastName": "Smith",
  "phoneNumber": "+9876543210"
}
```

#### Change Password

<!-- PUT /auth/change-password — Request -->
```json
{
  "currentPassword": "OldP@ss123!",
  "newPassword": "NewP@ss456!",
  "confirmPassword": "NewP@ss456!"
}
```

## نقاط نهاية الأمان

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/auth/security-log` | عرض الأحداث الأمنية الخاصة بالمشرف. | Bearer Token | -- |
| `GET` | `/api/v1/auth/sessions` | عرض الجلسات النشطة لمعرفة الأجهزة المتصلة. | Bearer Token | -- |
| `DELETE` | `/api/v1/auth/sessions/{id}` | إبطال جلسة جهاز معين لإجباره على تسجيل الخروج. | Bearer Token | -- |

> [!TIP]
> يمكن للمشرفين العامين رؤية الأحداث الأمنية لجميع الإداريين عبر /api/v1/audit.

---

## See Also

- [واجهة مصادقة المستخدمين](../../technical-docs/05-api-reference)
- [التعمق في المصادقة](../../technical-docs/04-security)
- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)



---

# واجهة مصادقة المستخدمين

التسجيل، وتأكيد الهوية، الدخول الخارجي، واستعادة الحسابات.

نظام الخدمة الذاتية لتسجيل ودخول المستخدمين النهائيين عبر وسائل متعددة.

## التكوين الأساسي

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/user-auth |
| Auth Required | Partial (Login, Register, Verify are public) |
| Rate Limit | auth policy (10 req / 5 min) |
| Total Endpoints | 19 |

## تسجيل الحساب

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/register` | تسجيل حساب جديد تحت المستأجر وإرسال بريد التأكيد. | None | -- |

#### Request

<!-- POST /user-auth/register -->
```json
{
  "email": "user@example.com",
  "password": "SecureP@ss1!",
  "confirmPassword": "SecureP@ss1!",
  "firstName": "Alice",
  "lastName": "Johnson",
  "phoneNumber": "+1234567890",
  "tenantId": "f8e7d6c5-b4a3-2190-fedc-ba0987654321"
}
```

#### Response (201)

<!-- Register — Success Response -->
```json
{
  "id": "new-user-uuid",
  "email": "user@example.com",
  "message": "Registration successful. Please verify your email.",
  "requiresEmailVerification": true
}
```

## تسجيل الدخول

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/login` | تُرجع الرموز JWT للمستخدم. | None | -- |

<!-- POST /user-auth/login — Same structure as admin auth -->
```json
// Request
{ "email": "user@example.com", "password": "SecureP@ss1!" }

// Response (200)
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "requiresTwoFactor": false,
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "firstName": "Alice",
    "role": "User",
    "tenantId": "tenant-uuid",
    "emailVerified": true,
    "phoneVerified": false
  }
}
```

## المصادقة الخارجية

التسجيل عن طريق Google و Facebook وما يعادلها.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/external-login` | الدخول بـ OAuth. | None | -- |

#### Google Login

<!-- External Login — Google -->
```json
// Request
{
  "provider": "google",
  "token": "ya29.a0AfH6SMC...",
  "tenantId": "tenant-uuid"
}

// Response (200) — New or existing user
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "cmVmcmVzaC10b2tlbg...",
  "expiresIn": 900,
  "isNewUser": true,
  "user": {
    "id": "user-uuid",
    "email": "alice@gmail.com",
    "firstName": "Alice",
    "lastName": "Johnson",
    "avatarUrl": "https://lh3.googleusercontent.com/...",
    "provider": "google"
  }
}
```

#### Facebook Login

<!-- External Login — Facebook -->
```json
{
  "provider": "facebook",
  "token": "EAAGm0PX4ZCps...",
  "tenantId": "tenant-uuid"
}
```

#### Apple Login

<!-- External Login — Apple -->
```json
{
  "provider": "apple",
  "token": "eyJraWQiOiI4NkQ4OT...",
  "tenantId": "tenant-uuid"
}
```

## تأكيد الهوية بالبريد والهاتف

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/verify-email` | تأكيد البريد برمز OTP من 6 أرقام. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/verify-phone` | تأكيد الهاتف برمز OTP مرسل للـ SMS. | None (uses OTP) | -- |
| `POST` | `/api/v1/user-auth/send-verification` | إرسال أو إعادة إرسال الرمز. | None | -- |

#### Verify Email

<!-- POST /user-auth/verify-email -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456"
}

// Response (200)
{
  "message": "Email verified successfully",
  "emailVerified": true
}
```

#### Send Verification

<!-- POST /user-auth/send-verification -->
```json
// Request
{
  "email": "user@example.com",
  "type": "email"  // "email" | "phone"
}

// Response (200)
{
  "message": "Verification code sent",
  "expiresIn": 900
}

// Rate limited: max 5 requests per hour per email/phone
```

## إعادة تعيين كلمة المرور

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/forgot-password` | طلب استعادة الحساب. | None | -- |
| `POST` | `/api/v1/user-auth/reset-password` | تعيين كلمة المرور باستخدام الرمز السري المرسل. | None (uses OTP) | -- |

#### Forgot Password

<!-- POST /user-auth/forgot-password -->
```json
// Request
{ "email": "user@example.com" }

// Response (200) — Always returns success (prevent email enumeration)
{ "message": "If an account exists, a reset code has been sent" }
```

#### Reset Password

<!-- POST /user-auth/reset-password -->
```json
// Request
{
  "email": "user@example.com",
  "code": "123456",
  "newPassword": "NewSecureP@ss2!",
  "confirmPassword": "NewSecureP@ss2!"
}

// Response (200)
{ "message": "Password reset successfully" }
```

## إدارة الرموز

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/refresh` | تدوير الرموز القديمة. | None (uses refresh token) | -- |
| `POST` | `/api/v1/user-auth/logout` | الخروج وإلغاء صلاحية الجلسة. | Bearer Token | -- |

## مصادقة ثنائية للمستخدم

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/user-auth/2fa/enable` | توليد كود QR للمستخدم. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/confirm` | تأكيد وتوليد رموز بديلة للمستخدم. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/verify` | إتمام الدخول بكود الـ TOTP. | 2FA Session Token | -- |
| `POST` | `/api/v1/user-auth/2fa/disable` | إلغاء خاصية 2FA للمستخدم. | Bearer Token | -- |
| `POST` | `/api/v1/user-auth/2fa/backup-codes` | تجديد الرموز. | Bearer Token | -- |

## ملف المستخدم

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-auth/me` | جلب معلومات المستخدم. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/profile` | تحديث الهاتف والاسم. | Bearer Token | -- |
| `PUT` | `/api/v1/user-auth/change-password` | تغيير الرقم السري. | Bearer Token | -- |

## ملخص الـ API

| # | Endpoint | Method | Auth | Rate Limit |
| --- | --- | --- | --- | --- |
| 1 | /user-auth/register | POST | None | global |
| 2 | /user-auth/login | POST | None | auth |
| 3 | /user-auth/external-login | POST | None | auth |
| 4 | /user-auth/refresh | POST | Refresh Token | auth |
| 5 | /user-auth/logout | POST | Bearer | global |
| 6 | /user-auth/verify-email | POST | None | otp |
| 7 | /user-auth/verify-phone | POST | None | otp |
| 8 | /user-auth/send-verification | POST | None | otp |
| 9 | /user-auth/forgot-password | POST | None | otp |
| 10 | /user-auth/reset-password | POST | None | otp |
| 11 | /user-auth/2fa/enable | POST | Bearer | global |
| 12 | /user-auth/2fa/confirm | POST | Bearer | global |
| 13 | /user-auth/2fa/verify | POST | 2FA Session | auth |
| 14 | /user-auth/2fa/disable | POST | Bearer | global |
| 15 | /user-auth/2fa/backup-codes | POST | Bearer | global |
| 16 | /user-auth/me | GET | Bearer | global |
| 17 | /user-auth/profile | PUT | Bearer | global |
| 18 | /user-auth/change-password | PUT | Bearer | global |
| 19 | /user-auth/sessions | GET | Bearer | global |

> [!NOTE]
> واجهة مصادقة المستخدمين منفصلة تماماً عن المشرفين للحفاظ على الأمان والتخصيص.

---

## See Also

- [واجهة المصادقة (للمشرفين)](../../technical-docs/05-api-reference)
- [التعمق في المصادقة](../../technical-docs/04-security)
- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)



---

# واجهة إدارة المشرفين

عمليات الـ CRUD، حظر الحسابات، العمليات المجمعة، وانتحال الشخصية.

إدارة دورة حياة حساب المشرف بشكل كامل داخل المستأجر.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## نقاط نهاية العمليات الرئيسية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | سرد المشرفين مع فرز متقدم، صفحات، وبحث. | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | الحصول على بيانات مشرف واحد. | admins.view | -- |
| `POST` | `/api/v1/admins` | إنشاء مشرف جديد بالدور والمستأجر المحدد. | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | تحديث بيانات المشرفين. | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | حذف المشرفين مؤقتًا لتمكين الاسترداد. | admins.delete | -- |

#### List (GET)

<!-- GET /admins?page=1&pageSize=10&search=john -->
```json
{
  "items": [
    {
      "id": "admin-uuid",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": "role-uuid", "name": "SuperAdmin" },
      "isActive": true,
      "isBlocked": false,
      "lastLoginAt": "2026-02-20T14:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

#### Create (POST)

<!-- POST /admins — Request -->
```json
{
  "email": "newadmin@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "AdminP@ss123!",
  "roleId": "role-uuid",
  "tenantId": "tenant-uuid",
  "phoneNumber": "+1234567890"
}
```

#### Update (PUT)

<!-- PUT /admins/{id} — Request -->
```json
{
  "firstName": "Janet",
  "lastName": "Smith-Jones",
  "roleId": "new-role-uuid",
  "phoneNumber": "+9876543210",
  "isActive": true
}
```

## إجراءات الحسابات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | تفعيل المشرف. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | تعطيل حساب المشرف لمنعه من الدخول. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | حظر الدخول الفوري. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | فك الحظر عن الحساب. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | إلغاء قفل الحساب الموصد لكثرة محاولات الاختراق. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | إجبار إعادة التعيين بكلمة مؤقتة ترسل للبريد. | admins.update | -- |

## العمليات المجمعة

تنفيذ العمليات على مجموعة حسابات في خطوة واحدة كالحظر والتفعيل.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | تفعيل مجموعة. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | تعطيل مجموعة. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | حذف مجموعة. | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | حذف الكل باختيارات الحماية عبر الـ filter. | admins.delete | -- |

#### Bulk by IDs

<!-- POST /admins/bulk-delete — By ID Selection -->
```json
{
  "ids": [
    "admin-uuid-1",
    "admin-uuid-2",
    "admin-uuid-3"
  ]
}

// Response (200)
{ "affected": 3, "message": "3 admins deleted" }
```

#### Bulk All (Filtered)

<!-- POST /admins/bulk-delete-all — Filter-Based -->
```json
// Deletes ALL matching the current filter (scoped to tenant)
{
  "filter": {
    "search": "inactive",
    "isActive": false,
    "roleId": "role-uuid"
  },
  "excludeIds": ["protected-admin-uuid"]
}

// Response (200)
{ "affected": 47, "message": "47 admins deleted" }
```

## انتحال الشخصية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | الدخول نيابة عن المشرف بهوية متتبعة أمنياً. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | العودة لحسابك الأصلي. | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | نقل ملكية الصلاحيات الكبرى لمشرف آخر والتنازل عنها. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | حماية حساب مشرف من الحذف. | SuperAdmin only | -- |

> [!WARNING]
> يتم توثيق كل خطوة باسم المنتحل الحقيقي والأصلي لضمان المساءلة الكاملة.

## متغيرات استعلام الرابط (Query Params)

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| page | int | 1 | Page number (1-based) |
| pageSize | int | 10 | Items per page (max 100) |
| search | string | — | Search in name, email |
| sortBy | string | createdAt | Sort field |
| sortDirection | string | desc | asc or desc |
| isActive | bool? | — | Filter by active status |
| isBlocked | bool? | — | Filter by block status |
| roleId | Guid? | — | Filter by role |

---

## See Also

- [واجهة المصادقة (للمشرفين)](../../technical-docs/05-api-reference)
- [واجهة الأدوار والصلاحيات](../../technical-docs/05-api-reference)
- [واجهة إدارة المستأجرين](../../technical-docs/05-api-reference)



---

# واجهة إدارة المستأجرين

عمليات إنشاء وتهيئة المستأجرين مع هرمية متقدمة.

تُمكن المستأجر الأب من إدارة أبنائه وتحديد ميزاتهم الفردية.

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## إدارة المستأجر

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | سرد المستأجرين التابعين. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | الحصول على كل التفاصيل. | tenants.view | -- |
| `POST` | `/api/v1/tenants` | إنشاء كيان فرعي تحت الكيان الحالي. | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | تحديث المسمى و الـ Slug. | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | إلغاء تنشيط وحذف المستأجر بشكل ناعم. | tenants.delete | -- |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## الاحصائيات والترتيب الهرمي

توضح بناء وتفرعات المستأجر في شجرة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | رؤية الفروع بالكامل. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | المستأجرين المباشرين. | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | المستأجرين المباشرين للمستأجر الحالي. | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | احصائيات الاستهلاك. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | جرد المشرفين للمستأجر. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | الأدوار המتاحة للمستأجر. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | الصلاحيات المتاحة למستأجر. | tenants.view | -- |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## إعدادات المستأجر

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | جلب الإعدادات. | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | تحديث الإعدادات (التسجيل، الحد الأقصى للمشرفين، كلمة المرور). | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | طريق مختصر لإعدادات المستأجر الخاص بالمشرف الحالي. | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | رفع الشعار للعرض للعملاء النهائيين. | tenants.update | -- |

> [!NOTE]
> يرث المستأجر الابن إعدادات الأب افتراضياً ما لم يقم بتغييرها.

---

## See Also

- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)
- [واجهة الأدوار والصلاحيات](../../technical-docs/05-api-reference)
- [حماية البيانات](../../technical-docs/04-security)



---

# واجهة الأدوار والصلاحيات

تعيينات دقيقة للصلاحيات عبر واجهات النظام.

نظام الـ RBAC يتم إدارته من هنا، والأدوار مخصصة لكل مستأجر على حدة.

## العمليات للأدوار

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | سرد الأدوار لمستأجر. | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | التفاصيل والصلاحيات المرتبطة. | roles.view | -- |
| `POST` | `/api/v1/roles` | إنشاء دور جديد بصلاحيات ورؤية محددة للقائمة. | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | تحديث بيانات الدور. | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | حذف دور (يرفض الحذف إذا كان متصلاً بمشرفين). | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | نسخ دور للبدء والتعديل عليه كمشروع مبدئي. | roles.create | -- |

#### Role Detail

<!-- GET /roles/{id} — Response -->
```json
{
  "id": "role-uuid",
  "name": "Branch Manager",
  "description": "Manager for branch offices",
  "isDefault": false,
  "isSystem": false,
  "adminCount": 5,
  "permissions": [
    {
      "id": "perm-uuid",
      "name": "admins.view",
      "category": "Admin Management",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ],
  "menuItems": [
    { "id": "menu-uuid", "title": "Dashboard", "isVisible": true }
  ],
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Role

<!-- POST /roles — Request -->
```json
{
  "name": "Content Editor",
  "description": "Can manage content but not users",
  "permissionIds": ["perm-uuid-1", "perm-uuid-2"],
  "menuItemIds": ["menu-uuid-1", "menu-uuid-2"],
  "restrictedFields": {
    "admins.view": ["phoneNumber", "lastLoginAt"],
    "users.view": ["email", "phoneNumber"]
  }
}
```

## إسناد الصلاحيات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | إسناد الصلاحيات والقيود الميدانية التابعة لها. | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | عرض الصلاحيات المعينة حاليًا لدور. | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | تزامن نطاقات وحقول الأب للاستخدام الداخلي. | roles.update | -- |

<!-- PUT /roles/{id}/permissions — Assign Permissions -->
```json
// Request: Replace all permissions for this role
{
  "permissionIds": [
    "perm-admins-view",
    "perm-admins-create",
    "perm-users-view",
    "perm-dashboard-view"
  ],
  "restrictedFields": {
    "perm-admins-view": ["email", "phoneNumber", "lastLoginIp"],
    "perm-users-view": ["email"]
  }
}

// Response (200)
{
  "message": "Permissions updated",
  "totalPermissions": 4,
  "restrictedFieldsCount": 2
}
```

## أدوار المستأجرين

المستأجر لا يمكنه تخطي الصلاحيات المعطاة له من الوالد.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | أدوار المستأجر النشط للمسؤول. | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | الصلاحيات המتاحة للتوزيع في هذا المستأجر. | Bearer Token | -- |

## الصلاحيات المقروءة فقط

تتولد الصلاحيات في النظام برمجياً ولا تُضاف من الـ API.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | سرد كل الصلاحيات. | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | عرض صلاحياتي الحالية. | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | الحصول على تفصيل لصلاحية برقمها. | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | التصنيفات للصلاحيات (الفئات). | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | عرض ما يمكن إعطاؤه למستأجر عند التعديل أو الانشاء. | tenants.create | -- |

<!-- GET /permissions/categories — Response -->
```json
[
  {
    "name": "Admin Management",
    "slug": "admins",
    "permissions": [
      { "id": "p1", "name": "admins.view", "description": "View admin list" },
      { "id": "p2", "name": "admins.create", "description": "Create new admins" },
      { "id": "p3", "name": "admins.update", "description": "Update admin details" },
      { "id": "p4", "name": "admins.delete", "description": "Delete admins" }
    ]
  },
  {
    "name": "User Management",
    "slug": "users",
    "permissions": [
      { "id": "p5", "name": "users.view", "description": "View user list" },
      { "id": "p6", "name": "users.create", "description": "Register users" }
    ]
  }
]
```

> [!NOTE]
> يتم زرع الصلاحيات في قاعدة البيانات بمجرد إضافتها كمتطلبات في الـ API.

---

## See Also

- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)
- [واجهة إدارة المستأجرين](../../technical-docs/05-api-reference)
- [حماية البيانات](../../technical-docs/04-security)



---

# واجهة مجموعات المستخدمين

التحكم في المجموعات الإدارية وخصائص الدمج للحسابات.

أداة سريعة وقوية للتحكم بالآلاف من المشرفين عبر خطوة واحدة.

## إدارة المجموعات (CRUD)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | سرد الصفحات للمجموعات. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | جلب المجموعات للنموذج المنسدل أو الاختصارات السريعة. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | تفاصيل الأعضاء والأدوار للمجموعة. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | تصفية المجموعات للـ SuperAdmin. | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | إنشاء مجموعة ضمن نطاق مستأجر. | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | إنشاء سريع للمجموعة ضمن المستأجر النشط. | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | التحديث العام مع الاستبدال الشامل. | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | حذف المجموعة وتجريد المشرفين منها آلياً. | user_groups.delete | -- |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## أعضاء المجموعة

إدارة المشرفين في المجموعات.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | إضافة المشرفين. | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | إزالة مشرف فردي من المجموعة. | user_groups.update | -- |

## أدوار وقيود المجموعات

تخصيص الامتيازات الممنوحة لجميع منتسبي المجموعة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | الاستبدال الشامل للأدوار (Nuke and Pave). | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | الاستبدال الشامل للقيود على الحقول (Nuke and Pave). | user_groups.update | -- |

<!-- PUT /usergroups/{id}/restrictions — Request -->
```json
{
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "bankAccount", "ssn"]
    },
    {
      "permissionCode": "users.view",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ]
}
```

## العمليات المجمعة والمتتالية

إجراءات ضخمة تتضمن خيارات للحذف أو التعطيل المتتالي لجميع الأعضاء المنتسبين بشكل حصري.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | التفعيل المجمع. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | التعطيل المجمع. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | الحذف المجمع الناعم (Soft delete). | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> الحذف المتتالي سيتجاوز مشرف المستأجر الأولي لحماية هيكل المستأجر من الانهيار.

---

## See Also

- [واجهة الأدوار والصلاحيات](../../technical-docs/05-api-reference)
- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)



---

# واجهة Webhooks, البريد والإشعارات

إدارة الردود التلقائية ورسائل التنبيهات المباشرة والنصية.

تعالج واجهة البريد وخطافات الويب (Webhooks) عمليات الاتصال مع الأنظمة والأشخاص خارج SCRIPE.

## خطافات الويب (Webhooks)

تسمح بإرسال الحزم والبيانات للأنظمة الخارجية كإشعار بالأحداث.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | قائمة بالـ Webhooks التابعة للمستأجر. | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | إنشاء Webhook جديد محمي بـ HMAC. | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | تحديث المسار أو الأحداث للـ Webhook. | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | حذف Webhook. | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | تجربة فحص اتصال الخدمة. | webhooks.update | -- |

#### Create Webhook

<!-- POST /webhooks — Request -->
```json
{
  "url": "https://api.example.com/webhooks/scripe",
  "secret": "whsec_a1b2c3d4e5f6...",
  "events": [
    "admin.created",
    "admin.updated",
    "admin.deleted",
    "user.registered",
    "tenant.settings_changed"
  ],
  "isActive": true,
  "description": "Sync admin changes to external system"
}
```

#### Webhook Payload

<!-- Webhook Delivery Payload -->
```json
// POST to subscriber URL
{
  "id": "event-uuid",
  "type": "admin.created",
  "timestamp": "2026-02-20T15:30:00Z",
  "tenantId": "tenant-uuid",
  "data": {
    "adminId": "admin-uuid",
    "email": "new-admin@acme.com",
    "firstName": "John",
    "role": "Manager"
  },
  "signature": "sha256=abc123..."
}

// Headers:
// X-Webhook-Signature: sha256=HMAC(secret, body)
// X-Webhook-Id: event-uuid
// X-Webhook-Retry: 0
```

| Event Type | Trigger | Data Fields |
| --- | --- | --- |
| admin.created | New admin registered | adminId, email, role, tenantId |
| admin.updated | Admin profile changed | adminId, changedFields |
| admin.deleted | Admin soft-deleted | adminId, deletedBy |
| admin.blocked | Admin account blocked | adminId, blockedBy, reason |
| user.registered | New user registration | userId, email, tenantId |
| user.verified | Email/phone verified | userId, verificationType |
| tenant.created | New tenant created | tenantId, name, parentId |
| tenant.settings_changed | Tenant settings updated | tenantId, changedSettings |
| role.permissions_changed | Role permissions modified | roleId, addedPerms, removedPerms |
| security.login_failed | Failed login attempt | email, ip, attempts |
| security.account_locked | Account locked out | userId, lockoutEnd |

## نظام البريد الإلكتروني

للإرسال المتزامن والمجدول مع قوالب خاصة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | سجل البريد المُرسل والمخفق. | emails.view | -- |
| `POST` | `/api/v1/emails/send` | إرسال بريد بتعويض المتغيرات الداخلية للقالب. | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | إرسال لعدة مستفيدين كدفعة واحدة. | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | إلغاء الإرسال للبريد في الطابور المجدول. | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | إعادة التجربة لبريد أخفق مسبقاً. | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | إحصائيات الإرساليات من الخادم. | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | البحث عن جهات إرسال للاستخدام. | emails.send | -- |

#### Send Email

<!-- POST /emails/send — Request -->
```json
{
  "to": "user@example.com",
  "subject": "Welcome to SCRIPE",
  "templateId": "template-uuid",
  "variables": {
    "name": "Alice Johnson",
    "companyName": "Acme Corp",
    "activationUrl": "https://admin.scripe.dev/activate?token=..."
  },
  "priority": "high",
  "scheduledAt": null
}
```

#### Send Bulk

<!-- POST /emails/send-bulk — Request -->
```json
{
  "templateId": "template-uuid",
  "recipients": [
    {
      "email": "user1@example.com",
      "variables": { "name": "User 1" }
    },
    {
      "email": "user2@example.com",
      "variables": { "name": "User 2" }
    }
  ],
  "filter": {
    "roleId": "role-uuid",
    "isActive": true
  }
}
```

## قوالب الرسائل

تستفيد من محرك Scriban لدمج المتغيرات مع القالب.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | سرد القوالب. | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | استحضار قالب للتعديل. | templates.view | -- |
| `POST` | `/api/v1/message-templates` | إنشاء قالب HTML أو Text. | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | تحديث المحتوى والقواعد للقالب. | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | حذف قالب. | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | رؤية القالب بعد معالجة المتغيرات الوهمية للاختبار. | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | التقديم الفعلي للقالب. | templates.view | -- |

<!-- Message Template Example -->
```json
{
  "id": "template-uuid",
  "name": "welcome-admin",
  "subject": "Welcome to {{companyName}}!",
  "bodyHtml": "<h1>Hello {{name}}</h1><p>Welcome to {{companyName}}...</p>",
  "bodyText": "Hello {{name}}, Welcome to {{companyName}}...",
  "engine": "scriban",
  "variables": ["name", "companyName", "activationUrl"],
  "category": "onboarding",
  "isActive": true
}
// Template engine: Scriban (Liquid-compatible)
// Variables use {{variableName}} syntax
```

## الإشعارات الداخلية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | سرد التنبيهات مع ترحيل الصفحات للمستخدم. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | عد التنبيهات غير المقروءة للـ Badge. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | تأشير تنبيه كمقروء. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | تأشير الكل كمقروء لتنظيف قائمة التنبيهات. | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | الحذف التام لتنبيه. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | البحث عن مستخدمين لإشعارهم. | notifications.send | -- |

> [!TIP]
> يتصل نظام الإشعارات بصورة آلية بـ SignalR لتنبيه المتصلين بشكل فوري دون تحديث الصفحات.

---

## See Also

- [واجهة النظام](../../technical-docs/05-api-reference)
- [التدقيق والامتثال](../../technical-docs/04-security)
- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)



---

# واجهة النظام

شاشات العرض المركزية، القوائم الديناميكية، الملفات وصحة البنية.

تُغطي العمليات التأسيسية التي تجعل المنصة متفاعلة ومتوازنة.

## تحليلات لوحة التحكم

مؤشرات حيوية وإحصائيات محدثة بشكل لحظي وفق نطاق المستأجر.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | ملخص النشاط والاستهلاك. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | حركة المرور وتسجيل الدخول والخروج. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | أبرز التغيرات المدخلة مؤخراً. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | توزيع الأنشطة للمخطط الدائري. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | رصد هجمات تسجيل الدخول والأمان. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | أكثر عناوين الـ IP المحظورة محاولاتٍ. | dashboard.view | -- |

#### KPI Summary

<!-- GET /dashboard/summary — Response -->
```json
{
  "totalAdmins": 25,
  "activeAdmins": 22,
  "totalUsers": 1500,
  "activeUsers": 1340,
  "totalTenants": 8,
  "activeTenants": 7,
  "totalRoles": 12,
  "todayLogins": 45,
  "failedLoginsToday": 3,
  "storageUsedMB": 2400,
  "pendingNotifications": 12
}
```

#### Login Activity

<!-- GET /dashboard/login-activity?period=7d -->
```json
{
  "period": "7d",
  "data": [
    { "date": "2026-02-14", "successful": 42, "failed": 2 },
    { "date": "2026-02-15", "successful": 38, "failed": 0 },
    { "date": "2026-02-16", "successful": 55, "failed": 5 },
    { "date": "2026-02-17", "successful": 61, "failed": 1 },
    { "date": "2026-02-18", "successful": 44, "failed": 3 },
    { "date": "2026-02-19", "successful": 50, "failed": 2 },
    { "date": "2026-02-20", "successful": 33, "failed": 0 }
  ]
}
```

#### Security Events

<!-- GET /dashboard/security-events -->
```json
{
  "threats": 12,
  "failedLogins": 15,
  "blockedIPs": 3,
  "suspiciousActivities": 2,
  "events": [
    {
      "type": "brute_force_detected",
      "ip": "192.168.1.100",
      "attempts": 25,
      "timestamp": "2026-02-20T10:15:00Z"
    },
    {
      "type": "account_locked",
      "userId": "user-uuid",
      "email": "user@example.com",
      "timestamp": "2026-02-20T11:30:00Z"
    }
  ]
}
```

## تصدير لوحة التحكم

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | استخراج المؤشرات. | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | استخراج الأرقام مع الرسومات (لـ PDF). | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | تصدير الهجمات لإدارة الامتثال والمراقبة الأجنبية. | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## إدارة قوائم النظام

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | شجرة القائمة الجانبية. | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | جلب القائمة المصفاة للمسؤول النشط. | Bearer Token | -- |
| `POST` | `/api/v1/menus` | إضافة عنوان ومسار للقائمة. | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | تحديث الأيقونة، النص أو المسار. | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | إزالة عنوان وما يتبعه. | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | إعادة ترتيب القائمة. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | تحديد الأدوار المخولة برؤية العنوان. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | تجاوز المسمى أو الترتيب للمستأجر الفردي. | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | جلب التجاوزات الحالية למستأجري. | Bearer Token | -- |

<!-- GET /menus/my-menu — Personalized Menu Tree -->
```json
[
  {
    "id": "menu-1",
    "title": "Dashboard",
    "icon": "LayoutDashboard",
    "path": "/dashboard",
    "order": 1,
    "children": []
  },
  {
    "id": "menu-2",
    "title": "User Management",
    "icon": "Users",
    "path": null,
    "order": 2,
    "children": [
      { "id": "menu-3", "title": "Users", "path": "/users", "order": 1 },
      { "id": "menu-4", "title": "Roles", "path": "/roles", "order": 2 }
    ]
  }
]
```

## سلة المحذوفات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | العناصر المحذوفة مع أهلية الاسترجاع. | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | الاسترجاع لبر الأمان للكيان المفقود. | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | الحذف النهائي والصارم من قواعد البيانات. | recyclebin.purge | -- |

<!-- GET /recycle-bin — Deleted Items -->
```json
{
  "items": [
    {
      "id": "entity-uuid",
      "entityType": "Admin",
      "displayName": "John Doe (john@acme.com)",
      "deletedBy": "SuperAdmin",
      "deletedAt": "2026-02-19T14:30:00Z",
      "canRestore": true
    }
  ],
  "totalCount": 5
}
```

## إدارة الملفات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | رفع ملف. | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | تحميل أو بث الملف. | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | حذف ملف من التخزين السحابي/المحلي. | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## إعدادات النظام العامة

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | جلب المتغيرات العامة للمنصة من إيميل وتكوين وغيرها. | settings.view | -- |
| `PUT` | `/api/v1/settings` | التحديث اللحظي للمتغيرات العامة. | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | إعادة ضبط المصنع (للإعدادات). | settings.update | -- |

## 

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` |  | None | -- |
| `GET` | `/health/ready` | فحص الجاهزية للاتصال بقواعد البيانات ومزودات المهام الخلفية. | None | -- |

<!-- GET /health — Response -->
```json
{
  "status": "Healthy",
  "totalDuration": "00:00:00.1234567",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.0521" },
    "cache": { "status": "Healthy", "duration": "00:00:00.0012" },
    "blob-storage": { "status": "Healthy", "duration": "00:00:00.0345" },
    "hangfire": { "status": "Healthy", "duration": "00:00:00.0089" }
  }
}
```

---

## See Also

- [واجهة إدارة المشرفين](../../technical-docs/05-api-reference)
- [التدقيق والامتثال](../../technical-docs/04-security)
- [واجهة Webhooks, البريد والإشعارات](../../technical-docs/05-api-reference)



---

# نظام CRUD

نظام شامل يدير الواجهات وإنشاء/تعديل الجداول واسترجاع البيانات بفعالية.

يوفر نظام CRUD حلاً شاملاً لبناء واجهات قائمة البيانات. يعتمد النظام على useCrudViewModel للتحكم التام في إدارة العمليات.

## نظرة عامة على البنية

**CRUD System Architecture**

```mermaid
graph TD
    view(["GenericCrudView"])
    %% view: Orchestrates table, dialogs, pagination
    datatable(["DataTable"])
    %% datatable: Flexible table with sorting, search, selection
    formDialog(["FormDialog"])
    %% formDialog: Create/Edit form in a dialog
    confirm["ConfirmDialog"]
    %% confirm: Delete/bulk action confirmation
    viewModel{{"useCrudViewModel"}}
    %% viewModel: Hook: all CRUD state & mutations
    repo["ICrudRepository"]
    %% repo: Data access abstraction
    view --> datatable
    view --> formDialog
    view --> confirm
    view -->|"uses"| viewModel
    viewModel -->|"calls"| repo
```

## خطاف useCrudViewModel

يعمل كمنسق متكامل لحالات الجدول، الترحيل، المعالجات وغيرها.

<!-- useCrudViewModel — Configuration -->
```typescript
interface CrudViewModelConfig<T, TCreate, TUpdate> {
  // Data fetching
  queryKey: string;
  fetchFn: (params: PaginationParams) => Promise<PaginatedResult<T>>;
  
  // Mutations (optional)
  createFn?: (data: TCreate) => Promise<T>;
  updateFn?: (id: string, data: TUpdate) => Promise<T>;
  deleteFn?: (id: string) => Promise<void>;
  
  // Bulk operations (optional)
  bulkDeleteFn?: (ids: string[]) => Promise<void>;
  bulkDeleteAllFn?: (filter: FilterParams, excludeIds: string[]) => Promise<void>;
  bulkActionFn?: (ids: string[], action: string) => Promise<void>;
  
  // Configuration
  defaultPageSize?: number;           // Default: 10
  searchDebounceMs?: number;          // Default: 300
  enableSelection?: boolean;          // Default: false
  enableBulkActions?: boolean;        // Default: false
  enableGlobalFilter?: boolean;       // Default: true
  staleTime?: number;                 // Default: 5 min
  
  // Form configuration
  formSchema?: ZodSchema;             // For validation
  defaultFormValues?: Partial<TCreate>;
  
  // Callbacks
  onCreateSuccess?: (item: T) => void;
  onUpdateSuccess?: (item: T) => void;
  onDeleteSuccess?: () => void;
  onError?: (error: Error) => void;
}
```

<!-- useCrudViewModel — Returned Interface -->
```typescript
interface CrudViewModelReturn<T> {
  // Data
  items: T[];
  totalCount: number;
  isLoading: boolean;
  error: Error | null;
  
  // Pagination
  page: number;
  pageSize: number;
  totalPages: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  
  // Search
  search: string;
  setSearch: (search: string) => void;
  debouncedSearch: string;
  
  // Sorting
  sortBy: string;
  sortDirection: 'asc' | 'desc';
  setSorting: (field: string, direction: 'asc' | 'desc') => void;
  
  // Selection
  selectedIds: Set<string>;
  selectAll: boolean;
  toggleSelect: (id: string) => void;
  toggleSelectAll: () => void;
  clearSelection: () => void;
  
  // CRUD operations
  create: UseMutationResult<T, Error, TCreate>;
  update: UseMutationResult<T, Error, { id: string; data: TUpdate }>;
  remove: UseMutationResult<void, Error, string>;
  
  // Dialog state
  isCreateDialogOpen: boolean;
  isEditDialogOpen: boolean;
  isDeleteDialogOpen: boolean;
  editingItem: T | null;
  deletingItem: T | null;
  openCreateDialog: () => void;
  openEditDialog: (item: T) => void;
  openDeleteDialog: (item: T) => void;
  closeDialogs: () => void;
  
  // Bulk
  bulkDelete: () => void;
  bulkAction: (action: string) => void;
}
```

## مكون GenericCrudView

مكون مبني مسبقًا لترتيب وتجهيز واجهات التحكم للبيانات بشكل فوري.

<!-- GenericCrudView — Usage Example -->
```tsx
<GenericCrudView
  crud={vm.table}
  columns={vm.columns}
  title={t("admins.title")}
  
  // Optional customization
  createButtonLabel={t("admins.create")}
  searchPlaceholder={t("admins.searchPlaceholder")}
  emptyMessage={t("admins.noData")}
  
  // Form configuration
  createForm={<AdminForm mode="create" />}
  editForm={<AdminForm mode="edit" item={vm.table.editingItem} />}
  
  // Slot components
  headerSlot={<FilterSection {...vm.filters} />}
  beforeTableSlot={<StatisticsSection {...vm.statistics} />}
/>
```

## نظام الأعمدة

<!-- Column Helper API — All Builder Methods -->
```typescript
const column = createColumnHelper<Admin>();

// Built-in column types:
column.index("No");                        // Auto-incrementing row number
column.text("firstName", t("name"));       // Simple text rendering
column.date("createdAt", t("date"));       // Formatted date (locale-aware)
column.date("createdAt", t("date"), {      // With custom format
  locale: "en-GB",
  format: "dd/MM/yyyy HH:mm"
});

column.status("isActive", t("status"), {   // Status badge with colors
  true:  { label: t("active"),   color: "success" },
  false: { label: t("inactive"), color: "danger" },
});

column.switch("isBlocked", t("block"), {    // Toggle switch
  getChecked: (row) => row.isBlocked,
  onChange: (row, checked) => vm.toggleBlock(row.id, checked),
  isLoading: vm.isBlockLoading,
});

column.link("email", t("email"), {          // Clickable link
  type: "email",                            // "email" | "phone" | "url"
});

column.image("avatarUrl", t("avatar"), {    // Image thumbnail
  width: 40, height: 40,
  fallback: "/default-avatar.png",
});

column.custom("actions", t("actions"), (row) => (  // Fully custom
  <ActionButtons
    onEdit={() => vm.table.openEditDialog(row)}
    onDelete={() => vm.table.openDeleteDialog(row)}
  />
));
```

## ميزات جدول البيانات (DataTable)

### 🔍 البحث العام

بحث فوري لكافة الحقول مع تأخير شكلي (Debounced) للراحة.

### 🔄 فرز الأعمدة

فرز البيانات تنازلي أو تصاعدي بمجرد النقر.

### 📄 الترحيل (Pagination)

من جانب الخادم بالكامل لدعم الجداول الضخمة (10/25/50/100).

### ☑️ تحديد الصفوف

تحديد فردي وجماعي لأجل العمليات المجمعة.

### 📱 تصميم متجاوب

التمرير الأفقي للأجهزة المحمولة بذكاء.

### 🌐 دعم اتجاه RTL

يدعم التحويل التلقائي مع واجهة عربية متكاملة.

## نظام النماذج (Forms)

يعتمد على مخططات Zod لحماية البيانات والتحقق المباشر.

<!-- GenericForm + FormDialog — Usage -->
```tsx
// GenericForm provides schema-driven form rendering
<GenericForm
  schema={adminSchema}
  defaultValues={editingAdmin}
  onSubmit={(data) => crud.update.mutate({ id: admin.id, data })}
  isLoading={crud.update.isPending}
  fields={[
    { name: "firstName", label: t("firstName"), type: "text" },
    { name: "email", label: t("email"), type: "email" },
    { name: "roleId", label: t("role"), type: "select",
      options: roles.map(r => ({ value: r.id, label: r.name })) },
    { name: "isActive", label: t("active"), type: "switch" },
  ]}
/>

// FormDialog wraps GenericForm in a dialog
<FormDialog
  open={crud.isEditDialogOpen}
  onClose={crud.closeDialogs}
  title={t("admins.editTitle")}
>
  <GenericForm ... />
</FormDialog>

// ConfirmDialog for destructive actions
<ConfirmDialog
  open={crud.isDeleteDialogOpen}
  onConfirm={() => crud.remove.mutate(crud.deletingItem?.id)}
  onCancel={crud.closeDialogs}
  title={t("admins.deleteTitle")}
  message={t("admins.deleteMessage", { name: crud.deletingItem?.firstName })}
  variant="danger"
  isLoading={crud.remove.isPending}
/>
```

> [!TIP]
> صُمم ليكون قابلًا للتمديد، وليس للتعديل المباشر من الجذور.

---

## See Also

- [إدارة الحالة (الواجهة الأمامية)](../../technical-docs/06-frontend)
- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [الترجمة (i18n)](../../technical-docs/06-frontend)



---

# إدارة الحالة (الواجهة الأمامية)

استخدام Zustand، TanStack Query وحالة React للتحكم الكامل.

3 أدوات مختلفة تُستخدم بحذر لضمان السرعة والدقة.

## فئات الحالة

**State Management Architecture**

```mermaid
graph TD
    server(["Server State (TanStack Query v5)"])
    %% server: API data: admins, users, tenants, roles, etc.
    global{{"Global UI State (Zustand)"}}
    %% global: Auth, sidebar, theme, toasts
    local(["Local Component State (useState)"])
    %% local: Form inputs, modals, toggles
    lang(["Language State (LanguageProvider)"])
    %% lang: Arabic/English, RTL/LTR, translations
```

| State Type | Tool | Location | Persistence |
| --- | --- | --- | --- |
| Server Data | TanStack Query v5 | ViewModels | In-memory cache (configurable staleTime) |
| Auth/Session | Zustand + persist | @core/store | localStorage |
| Theme/Sidebar | Zustand | @core/store | Optional |
| Toasts | Zustand | @core/store | None |
| Language | LanguageProvider | @core/providers | localStorage |
| Form Inputs | useState / React Hook Form | Components | None |
| Modal/Toggle | useState | Components | None |

## TanStack Query (بيانات الـ API)

يدير جميع المراسلات من وإلى الواجهة الخلفية بكل فعالية.

<!-- Query Key Factory Pattern -->
```typescript
// Consistent query key structure for cache management
export const adminKeys = {
  all:     ["admins"] as const,
  lists:   ()           => [...adminKeys.all, "list"] as const,
  list:    (filters: F)  => [...adminKeys.lists(), filters] as const,
  details: ()           => [...adminKeys.all, "detail"] as const,
  detail:  (id: string) => [...adminKeys.details(), id] as const,
};

// Usage in ViewModel
const { data, isLoading } = useQuery({
  queryKey: adminKeys.list({ page, search, sortBy, sortDir }),
  queryFn: () => adminRepo.getAll({ page, search, sortBy, sortDir }),
  staleTime: 5 * 60 * 1000,  // 5 min
});

// Invalidation after mutation
const queryClient = useQueryClient();
queryClient.invalidateQueries({ queryKey: adminKeys.all });
```

## تعديلات الخادم و إبطال الذاكرة

<!-- Mutation Pattern with Cache Invalidation -->
```typescript
export function useCreateAdmin() {
  const queryClient = useQueryClient();
  const repo = container.adminRepository;
  const { t } = Language();

  return useMutation({
    mutationFn: async (data: CreateAdminInput) => {
      const result = await repo.create(data);
      if (result.isErr()) throw result.error;
      return result.value;
    },
    onSuccess: () => {
      // Invalidate all admin queries to refetch
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
      toast.success(t("admins.createSuccess"));
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}
```

## Zustand (واجهة المستخدم)

لإدارة التفضيلات العامة (شريط الجانب، الثيمات، الخ).

| Store | Purpose | Persisted? |
| --- | --- | --- |
| useAuthStore | User session, tokens, permissions, impersonation | Yes (localStorage) |
| useUIStore | Sidebar open/collapsed, theme, mobile state | Optional |
| useToastStore | Toast notification queue (auto-dismiss) | No |

#### Auth Store

<!-- useAuthStore.ts — Key Interface -->
```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isImpersonating: boolean;
  originalUser: User | null;
  
  // Actions
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  setTokens: (access: string, refresh: string) => void;
  startImpersonation: (targetUser: User, token: string) => void;
  stopImpersonation: () => void;
}
```

#### UI Store

<!-- useUIStore.ts — Sidebar & Theme -->
```typescript
interface UIState {
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark' | 'system';
  isMobile: boolean;
  
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setIsMobile: (isMobile: boolean) => void;
}
```

## حالة اللغة

يدار عبر مزود خاص يقوم بتخزين التفضيلات بالمتصفح.

<!-- Language() Hook — API -->
```typescript
const {
  language,      // 'en' | 'ar'
  direction,     // 'ltr' | 'rtl'
  setLanguage,   // (lang: 'en' | 'ar') => void
  t,             // (key: string, vars?: Record<string, string>) => string
} = Language();

// Usage:
t('common.save');                           // "Save"
t('errors.minLength', { min: '8' });        // "Must be at least 8 characters"

// RTL-aware styling:
<div className={direction === 'rtl' ? 'text-right' : 'text-left'}>
```

## الأنماط السيئة (Anti-Patterns)

|  |  |
| --- | --- |
| ❌ Store API data in Zustand (useEffect + fetch → Zustand setState) | ✅ Use TanStack Query for all server-state (useQuery + useQueryClient) |
| ❌ Prop-drill sidebar/theme state through 5+ components | ✅ Access Zustand directly where needed (useUIStore()) |
| ❌ Use [locale] file-based routing for i18n | ✅ Use LanguageProvider + t() function with localStorage persistence |
| ❌ Create new Zustand stores per module | ✅ Use hooks + TanStack Query per module; Zustand only for global UI |

---

## See Also

- [نظام CRUD](../../technical-docs/06-frontend)
- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [الترجمة (i18n)](../../technical-docs/06-frontend)



---

# الترجمة (i18n)

LanguageProvider، ترجمات الوحدات، خطاف useModuleLocales، وظيفة t()، دعم RTL، وإضافة مفاتيح ترجمة جديدة.

يستخدم SCRIPE نظام ترجمة على مستوى الوحدات. المفاتيح المشتركة (~1,156) موجودة في core/locales/. كل وحدة تملك ترجماتها في مجلد locales/ خاص بها، يتم تحميلها مسبقاً في ملف module-registry.ts لضمان عدم حدوث أي وميض للترجمة عند تحميل الصفحة لأول مرة. يدعم العربية (RTL) والإنجليزية (LTR) مع تبديل تلقائي للاتجاه والخطوط وحفظ التفضيلات في localStorage.

## البنية

**Localization Architecture**

```mermaid
graph LR
    provider(["LanguageProvider"])
    %% provider: React Context + localStorage
    hook(["Language() Hook"])
    %% hook: language, direction, t()
    en(["en.ts Dictionary"])
    ar(["ar.ts Dictionary"])
    html{{"<html> Element"}}
    %% html: dir, lang attributes
    body{{"<body> Element"}}
    %% body: font-class
    provider --> hook
    provider --> en
    provider --> ar
    provider -->|"sets dir/lang"| html
    provider -->|"sets font"| body
```

## هيكل القواميس

#### English (en.ts)

<!-- src/core/locales/en.ts — Sample -->
```typescript
export const en = {
  common: {
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    create: "Create",
    search: "Search",
    noData: "No data available",
    confirm: "Confirm",
    back: "Back",
  },
  auth: {
    login: "Login",
    logout: "Logout",
    email: "Email",
    password: "Password",
    forgotPassword: "Forgot Password?",
    register: "Register",
  },
  admins: {
    title: "Admin Management",
    create: "Create Admin",
    searchPlaceholder: "Search by name or email...",
    form: {
      firstName: "First Name",
      lastName: "Last Name",
      email: "Email Address",
      role: "Role",
    },
  },
  errors: {
    required: "This field is required",
    minLength: "Must be at least {{min}} characters",
    invalidEmail: "Invalid email address",
    serverError: "An error occurred. Please try again.",
  },
};
```

#### Arabic (ar.ts)

<!-- src/core/locales/ar.ts — Sample -->
```typescript
export const ar = {
  common: {
    loading: "جاري التحميل...",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    edit: "تعديل",
    create: "إنشاء",
    search: "بحث",
    noData: "لا توجد بيانات",
    confirm: "تأكيد",
    back: "رجوع",
  },
  auth: {
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    forgotPassword: "نسيت كلمة المرور؟",
    register: "تسجيل",
  },
  admins: {
    title: "إدارة المشرفين",
    create: "إنشاء مشرف",
    searchPlaceholder: "البحث بالاسم أو البريد...",
    form: {
      firstName: "الاسم الأول",
      lastName: "الاسم الأخير",
      email: "البريد الإلكتروني",
      role: "الدور",
    },
  },
  errors: {
    required: "هذا الحقل مطلوب",
    minLength: "يجب أن لا يقل عن {{min}} أحرف",
    invalidEmail: "بريد إلكتروني غير صالح",
    serverError: "حدث خطأ. يرجى المحاولة مرة أخرى.",
  },
};
```

## استخدام وظيفة t()

<!-- t() Function — Usage Examples -->
```typescript
import { Language } from '@core/providers/LanguageProvider';

export function AdminForm() {
  const { t, language, direction } = Language();

  // Simple key access (dot notation)
  const title = t('admins.title');            // "Admin Management"

  // Nested key access
  const label = t('admins.form.firstName');   // "First Name"

  // With variable interpolation
  const error = t('errors.minLength', { min: '8' });
  // → "Must be at least 8 characters"

  // RTL-aware layout
  const align = direction === 'rtl' ? 'text-right' : 'text-left';

  // Language-specific logic
  const dateLocale = language === 'ar' ? 'ar-EG' : 'en-GB';

  return (
    <form dir={direction}>
      <label className={align}>{label}</label>
      <input placeholder={t('common.search')} />
    </form>
  );
}
```

## دعم RTL / LTR

تبديل تلقائي كامل للصفحات، الخطوط والاتجاهات.

| Feature | LTR (English) | RTL (Arabic) |
| --- | --- | --- |
| <html dir> | ltr | rtl |
| <html lang> | en | ar |
| <body class> | font-english | font-arabic |
| Text alignment | text-left | text-right |
| Sidebar position | Left | Right |
| Icon direction | → | ← |
| Number format | 1,234.56 | ١٬٢٣٤٫٥٦ |

## إضافة مفاتيح ترجمة جديدة

### Step 1: 1. إنشاء أو تحديث ترجمة الوحدة

أضف المفاتيح الجديدة في ملفات locales/{module}.en.ts و {module}.ar.ts الخاصة بالوحدة. أضف إلى core/locales/ فقط إذا كان المفتاح مشتركاً حقاً (تحقق، تنقل، واجهة مشتركة).

### Step 2: 2. التسجيل في سجل الوحدات

سجّل ترجمة الوحدة الجديدة في ملف core/locales/module-registry.ts. يتم تسجيل الوحدات الجديدة المنشأة بواسطة أداة scripe CLI تلقائياً.

### Step 3: 3. استخدام t() مع مساحة اسم الوحدة

استدعِ t('moduleName.keyPath') باستخدام مساحة الاسم من ملف الترجمة. للمتغيرات، استخدم صيغة {{variable}} ومرر المتغيرات كمعامل ثانٍ.

> [!WARNING]
> لا يتم استخدام طرق توجيه الملفات لترجمة اللغات للحفاظ على أداء الواجهة.

---

## See Also

- [إدارة الحالة (الواجهة الأمامية)](../../technical-docs/06-frontend)
- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [نظام CRUD](../../technical-docs/06-frontend)



---

# التحقق من النماذج

مخططات Zod، دمج React Hook Form، واستجابات الخادم.

يعتمد على حماية مزدوجة لضمان توافق العميل والخادم.

## بنية التحقق

**Validation Architecture (Frontend + Backend)**

```mermaid
graph TD
    frontend(["Frontend Validation"])
    zod(["Zod Schemas"])
    %% zod: Type-safe schema definitions
    rhf(["React Hook Form"])
    %% rhf: Form state + zodResolver
    backend{{"Backend Validation"}}
    fluent["FluentValidation"]
    %% fluent: Server-side validators
    pipeline["ValidationBehavior (AstraFlow mediator)"]
    frontend --> zod
    zod -->|"zodResolver"| rhf
    rhf -->|"API call"| backend
    backend --> fluent
    fluent --> pipeline
```

## Zod للعميل

<!-- Domain Entity Schema — Admin -->
```typescript
import { z } from 'zod';

// Domain entity schema (in domain/entities/)
export const AdminSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  phoneNumber: z.string().optional(),
  role: z.object({
    id: z.string().uuid(),
    name: z.string(),
  }),
  isActive: z.boolean(),
  isBlocked: z.boolean(),
  createdAt: z.string().datetime(),
  lastLoginAt: z.string().datetime().optional(),
});

export type Admin = z.infer<typeof AdminSchema>;

// Form-specific schemas (in presentation/viewmodels/)
export const CreateAdminSchema = z.object({
  email: z.string().email("Invalid email address"),
  firstName: z.string().min(2, "Must be at least 2 characters"),
  lastName: z.string().min(2, "Must be at least 2 characters"),
  password: z.string()
    .min(8, "Must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number")
    .regex(/[^A-Za-z0-9]/, "Must contain a special character"),
  confirmPassword: z.string(),
  roleId: z.string().uuid("Please select a role"),
  phoneNumber: z.string().optional(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type CreateAdminInput = z.infer<typeof CreateAdminSchema>;
```

## التكامل مع RHF

<!-- Form ViewModel with zodResolver -->
<!-- highlight lines: 5, 6, 27, 28, 29, 30, 31, 32 -->
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function useCreateAdminViewModel() {
  const form = useForm<CreateAdminInput>({
    resolver: zodResolver(CreateAdminSchema),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      confirmPassword: '',
      roleId: '',
    },
    mode: 'onBlur',  // Validate on blur for better UX
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateAdminInput) => adminRepo.create(data),
    onSuccess: () => {
      form.reset();
      toast.success(t('admins.createSuccess'));
    },
    onError: (error: ApiError) => {
      // Map server validation errors to form fields
      if (error.type === 'ValidationError') {
        error.errors.forEach(e => {
          form.setError(e.propertyName as any, {
            type: 'server',
            message: e.errorMessage,
          });
        });
      }
    },
  });

  return {
    form,
    onSubmit: form.handleSubmit(data => createMutation.mutate(data)),
    isSubmitting: createMutation.isPending,
  };
}
```

## استجابات الخطأ من الخادم

تتوافق مع استجابات الواجهة لتعرض للمستخدم مباشرة.

#### Backend Validator

<!-- CreateAdminValidator.cs — FluentValidation -->
```csharp
public class CreateAdminCommandValidator
    : AbstractValidator<CreateAdminCommand>
{
    public CreateAdminCommandValidator(IAdminRepository repo)
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format")
            .MustAsync(async (email, ct) =>
                !await repo.ExistsAsync(e => e.Email == email))
            .WithMessage("Email already registered");

        RuleFor(x => x.Password)
            .NotEmpty().MinimumLength(8)
            .Matches("[A-Z]").WithMessage("Uppercase required")
            .Matches("[0-9]").WithMessage("Digit required")
            .Matches("[^a-zA-Z0-9]").WithMessage("Special char required");

        RuleFor(x => x.FirstName)
            .NotEmpty().Length(2, 50);
    }
}
```

#### Frontend Error Mapping

<!-- Error Response → form.setError() -->
```typescript
// Backend returns:
{
  "type": "ValidationError",
  "errors": [
    { "propertyName": "Email", "errorMessage": "Email already registered" },
    { "propertyName": "Password", "errorMessage": "Digit required" }
  ]
}

// Frontend maps to form:
error.errors.forEach(e => {
  const field = e.propertyName.charAt(0).toLowerCase()
              + e.propertyName.slice(1); // PascalCase → camelCase
  form.setError(field, {
    type: 'server',
    message: e.errorMessage,
  });
});
```

## قواعد التحقق

| Rule | Zod (Frontend) | FluentValidation (Backend) |
| --- | --- | --- |
| Required | z.string().min(1) | .NotEmpty() |
| Email | z.string().email() | .EmailAddress() |
| Min length | z.string().min(n) | .MinimumLength(n) |
| Max length | z.string().max(n) | .MaximumLength(n) |
| Regex | z.string().regex(r) | .Matches(r) |
| UUID | z.string().uuid() | Custom validator |
| Number range | z.number().min(n).max(m) | .InclusiveBetween(n, m) |
| Enum | z.enum([...]) | .IsInEnum() |
| Custom | z.refine(fn) | .Must(fn) / .MustAsync(fn) |
| Cross-field | z.refine() on parent | .Must() with context |
| Unique (async) | Custom hook | .MustAsync() with repo query |

---

## See Also

- [نظام CRUD](../../technical-docs/06-frontend)
- [مسار CQRS](../../technical-docs/02-architecture)
- [إدارة الحالة (الواجهة الأمامية)](../../technical-docs/06-frontend)



---

# مكتبة المكونات

مبنية على shadcn/ui وتسهيلات للمظهر والاستجابة.

جميع مكونات الواجهة متاحة ضمن @core/ui لضمان تناسق وسهولة التصميم.

## أساسيات shadcn/ui

توفر مكتبة قوية وقابلة للتخصيص للبيانات المعقدة.

| Category | Components | Location |
| --- | --- | --- |
| Form Inputs | Input, Textarea, Select, Checkbox, Switch, Radio, Slider | @core/ui/ |
| Layout | Card, Separator, Tabs, Accordion, Sheet, ScrollArea | @core/ui/ |
| Feedback | Alert, Toast, Badge, Progress, Skeleton | @core/ui/ |
| Overlay | Dialog, Popover, Tooltip, DropdownMenu, ContextMenu | @core/ui/ |
| Navigation | Breadcrumb, Pagination, Command, NavigationMenu | @core/ui/ |
| Data Display | Table, Avatar, Calendar | @core/ui/ |
| Custom | GenericSelect, ColorPicker, FilePicker, DateRangePicker | @core/ui/ (extended) |

## هيكل المكونات

<!-- Component Architecture Pattern — cn() utility -->
```typescript
// @core/ui/lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage in any component:
<button className={cn(
  "px-4 py-2 rounded-md font-medium",
  variant === "primary" && "bg-primary text-white",
  variant === "secondary" && "bg-secondary text-secondary-foreground",
  disabled && "opacity-50 cursor-not-allowed",
  className  // Allow consumer overrides
)} />
```

## مكون الاختيار (GenericSelect)

يسمح بتحديد متعدد وبحث تلقائي.

<!-- GenericSelect — Usage Examples -->
```tsx
// Simple flat select
<GenericSelect
  options={roles}
  value={selectedRoleId}
  onChange={setSelectedRoleId}
  getLabel={(r) => r.name}
  getValue={(r) => r.id}
  placeholder={t("selectRole")}
  searchable
/>

// Hierarchical tree select (tenants)
<GenericSelect
  options={tenants}
  value={selectedTenantId}
  onChange={setSelectedTenantId}
  getLabel={(t) => t.name}
  getValue={(t) => t.id}
  getChildren={(t) => t.children}
  getParentId={(t) => t.parentTenantId}
  mode="tree"
  searchable
  placeholder={t("selectTenant")}
/>

// Multi-select (permissions)
<GenericSelect
  options={permissions}
  value={selectedPermIds}
  onChange={setSelectedPermIds}
  getLabel={(p) => p.name}
  getValue={(p) => p.id}
  getGroup={(p) => p.category}
  mode="multi"
  searchable
/>
```

## نظام السمات (Themes)

<!-- CSS Variables — Dark/Light Theme System -->
```css
:root {
  /* Light theme tokens */
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --card: 0 0% 100%;
  --card-foreground: 240 10% 3.9%;
  --primary: 240 5.9% 10%;
  --primary-foreground: 0 0% 98%;
  --secondary: 240 4.8% 95.9%;
  --muted: 240 4.8% 95.9%;
  --accent: 240 4.8% 95.9%;
  --destructive: 0 84.2% 60.2%;
  --border: 240 5.9% 90%;
  --ring: 240 5.9% 10%;
  --radius: 0.5rem;
}

.dark {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  --card: 240 10% 3.9%;
  --primary: 0 0% 98%;
  --primary-foreground: 240 5.9% 10%;
  --muted: 240 3.7% 15.9%;
  --border: 240 3.7% 15.9%;
}
```

## فئات المكونات

### 📝 مكونات النماذج



### 📊 مكونات الرسوم البيانية



### 🎨 مكونات التخطيط



### 🔔 مكونات التعليقات (Feedback)



### 📱 تصميم متجاوب



### ♿ إمكانية الوصول (Accessibility)



## قواعد وضع المكونات

| Location | Purpose | Examples |
| --- | --- | --- |
| @core/ui/ | Shared, generic, reusable across all modules | Button, Input, Dialog, Toast |
| @core/ui/ (extended) | Generic but complex; module-agnostic | GenericSelect, DataTable, FormDialog |
| @modules/{name}/components/ | Domain-specific, only this module uses | AdminCard, TenantBadge, RolePicker |
| src/app/{route}/ | Route-specific tiny client fragments only | DarkModeToggle (extracted for SSR) |

> [!WARNING]
> لا تضع المكونات البرمجية القابلة لإعادة الاستخدام في مجلد src/app/.

---

## See Also

- [نظام CRUD](../../technical-docs/06-frontend)
- [الترجمة (i18n)](../../technical-docs/06-frontend)
- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)



---

# البث اللحظي (SignalR)

نظام قوي للتواصل المباشر مع الأحداث وتحديثها فوراً.

SCRIPE تستخدم SignalR لتقديم التدفق الفوري للبيانات.

## بنية الوقت الفعلي

**Real-Time Communication Architecture**

```mermaid
graph LR
    backend(["ASP.NET Core"])
    signalr(["SignalR Hubs"])
    %% signalr: WebSocket + fallback
    provider(["SignalRProvider"])
    %% provider: React Context
    hooks{{"Custom Hooks"}}
    audit(["AuditHub"])
    notif(["NotificationHub"])
    backend --> signalr
    signalr --> audit
    signalr --> notif
    provider -->|"connects"| signalr
    hooks -->|"uses context"| provider
```

## محطات SignalR (Hubs)

| Hub | Path | Purpose | Events |
| --- | --- | --- | --- |
| AuditHub | /hubs/audit | Real-time audit log streaming | AuditLogCreated |
| NotificationHub | /hubs/notification | Push notifications | NotificationReceived, UnreadCountChanged |

## مزود SignalR

<!-- SignalRProvider — Connection Management -->
<!-- highlight lines: 14, 15, 16, 26, 27 -->
```typescript
// Manages SignalR connections with automatic reconnection
export function SignalRProvider({ children }: { children: ReactNode }) {
  const { token } = useAuthStore();
  const [auditConnection, setAuditConnection] = useState<HubConnection | null>(null);
  const [notifConnection, setNotifConnection] = useState<HubConnection | null>(null);

  useEffect(() => {
    if (!token) return;

    // Create connection with auto-reconnect
    const audit = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/audit`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    const notif = new HubConnectionBuilder()
      .withUrl(`${API_URL}/hubs/notification`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .build();

    audit.start().catch(console.error);
    notif.start().catch(console.error);

    setAuditConnection(audit);
    setNotifConnection(notif);

    return () => {
      audit.stop();
      notif.stop();
    };
  }, [token]);

  return (
    <SignalRContext.Provider value={{ auditConnection, notifConnection }}>
      {children}
    </SignalRContext.Provider>
  );
}
```

## خطافات React (Hooks)

#### Audit Stream

<!-- useAuditStream.ts -->
```typescript
export function useAuditStream(maxItems = 100) {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const { auditConnection } = useSignalR();

  useEffect(() => {
    if (!auditConnection) return;

    const handler = (log: AuditLogDto) => {
      setLogs(prev => [log, ...prev].slice(0, maxItems));
    };

    auditConnection.on("AuditLogCreated", handler);
    return () => auditConnection.off("AuditLogCreated", handler);
  }, [auditConnection, maxItems]);

  return { logs, clearLogs: () => setLogs([]) };
}
```

#### Notifications

<!-- useNotifications.ts -->
```typescript
export function useNotifications() {
  const [unreadCount, setUnreadCount] = useState(0);
  const { notifConnection } = useSignalR();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!notifConnection) return;

    notifConnection.on("NotificationReceived", (notif) => {
      // Invalidate notifications query to show new ones
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      toast.info(notif.title);
    });

    notifConnection.on("UnreadCountChanged", (count: number) => {
      setUnreadCount(count);
    });

    return () => {
      notifConnection.off("NotificationReceived");
      notifConnection.off("UnreadCountChanged");
    };
  }, [notifConnection, queryClient]);

  return { unreadCount };
}
```

## حالات الاتصال

| State | Description | Retry Timing |
| --- | --- | --- |
| Connected | Active WebSocket connection | — |
| Reconnecting | Lost connection, attempting reconnect | 0s → 2s → 5s → 10s → 30s |
| Disconnected | All retry attempts exhausted | Manual reconnect required |
| Connecting | Initial connection in progress | — |

> [!NOTE]
> يتم تجميع الاتصالات بناءً على المستأجر لضمان الأمان والعزل الكامل.

---

## See Also

- [التدقيق والامتثال](../../technical-docs/04-security)
- [إدارة الحالة (الواجهة الأمامية)](../../technical-docs/06-frontend)
- [واجهة Webhooks, البريد والإشعارات](../../technical-docs/05-api-reference)



---

# ترحيلات قواعد بيانات المؤسسات (Migrations)

بنية معمارية تتكيف مع قواعد SQL Server, Oracle, و PostgreSQL.

تعتمد SCRIPE بنية تعتمد على فئات DbContext المشتقة لعزل تام بين المزودين.

## هيكلية DbContext المشتقة

تبنى الفئات المشتقة لحماية كل بنية قاعدة بيانات من تأثير البنى الأخرى.

**Derived DbContext Architecture**

```mermaid
graph TD
    base(["Abstract BaseDbContext"])
    %% base: Contains DbSets & Business Logic
    sqlserver(["SqlServerDbContext"])
    %% sqlserver: ModelSnapshot for SQL Server
    oracle(["OracleDbContext"])
    %% oracle: ModelSnapshot for Oracle
    postgres{{"PostgreSqlDbContext"}}
    %% postgres: ModelSnapshot for PostgreSQL
    sqlserver -->|"inherits"| base
    oracle -->|"inherits"| base
    postgres -->|"inherits"| base
```

## حقن المزود في وقت التشغيل

يُحقن المزود الصحيح تلقائيًا بناءً على التكوين المحدد.

<!-- DependencyInjection.cs — MultiProvider Registration -->
```csharp
// The AddMultiProviderDatabase extension method handles runtime resolution 
// based automatically on the appsettings.json "DatabaseProvider" flag.

services.AddMultiProviderDatabase<
    IdentityDbContext,                     // Base Abstract Context used by Repositories
    SqlServerIdentityDbContext,            // SQL Server Derived Context
    OracleIdentityDbContext,               // Oracle Derived Context
    PostgreSqlIdentityDbContext            // PostgreSQL Derived Context
>(configuration);
```

## توليد الترحيلات المتعددة المزودين

تعمل أداة scripe-cli على توليد الترحيلات لكل المزودين بوقت واحد بضغطة زر.

<!-- scripe db add-migration -->
```bash
# All 3 providers at once (default)
$ scripe db add-migration Initial -m Identity

# Target a specific provider with -p
$ scripe db add-migration Initial -m Identity -p SqlServer

# Behind the scenes (all providers), the CLI executes:
# dotnet ef migrations add Initial -c SqlServerIdentityDbContext -o Migrations/SqlServer
# dotnet ef migrations add Initial -c OracleIdentityDbContext -o Migrations/Oracle
# dotnet ef migrations add Initial -c PostgreSqlIdentityDbContext -o Migrations/PostgreSql
```

> [!WARNING]
> مهم: لا تقم أبدًا بتعديل ملفات ModelSnapshot يدويًا.

### التحديث التلقائي للمزود

الأداة تكتشف قاعدة البيانات النشطة وتحدثها دون تدخل معقد.

<!-- scripe db update -->
```bash
# Auto-detect provider from appsettings.json
$ scripe db update -m Identity

# Override with a specific provider
$ scripe db update -m Identity -p Oracle

# Output:
# [INFO] Auto-detected database provider: SqlServer from appsettings.json
# [INFO] > dotnet ef database update --project "..." --context SqlServerIdentityDbContext
```

### الإزالة الذكية والآمنة

استخدام الأداة لعكس أي عملية ترحيل خاطئة.

<!-- scripe db remove-migration -->
```bash
# Remove from all 3 providers (active first, then force for others)
$ scripe db remove-migration -m Identity

# Remove from a specific provider only (auto-applies --force if non-active)
$ scripe db remove-migration -m Identity -p SqlServer

# Output (all providers):
# [INFO] Auto-detected active provider: Oracle
# [INFO] Removing latest migration for active provider (Oracle)...
# [INFO] Force removing latest migration for SqlServer...
# [INFO] Force removing latest migration for PostgreSql...
```

## إضافة مزود قاعدة بيانات جديد

تتبع الخطوات المعمارية التالية لإضافة SQLite مثلاً.

1. 1. إنشاء فئة DbContext مشتقة ومغلقة.
2. 2. تنفيذ IDesignTimeDbContextFactory.
3. 3. التسجيل ضمن InfrastructureDI.cs.
4. 4. تشغيل أمر scripe db add-migration.

<!-- SqliteIdentityDbContextFactory.cs -->
```csharp
public class SqliteIdentityDbContextFactory : BaseIdentityDbContextFactory<SqliteIdentityDbContext>
{
    protected override void ConfigureOptions(DbContextOptionsBuilder optionsBuilder, string connectionString)
    {
        optionsBuilder.UseSqlite(connectionString, o => o.MigrationsAssembly(typeof(SqliteIdentityDbContext).Assembly.GetName().Name));
    }
}
```

---

## See Also

- [حقن التبعيات (Dependency Injection)](../../technical-docs/02-architecture)
- [أدوات حتمية فائقة القوة](../../commercial-docs/15-developer)
- [نظام الوحدات](../../technical-docs/02-architecture)



---

# وظائف الخلفية (Background Jobs)

وظائف متكررة مستقلة عن المزود (Native, Hangfire, Quartz.NET) — 31 وظيفة عبر 6 وحدات، بدون تسجيل يدوي.

نظام وظائف الخلفية في SCRIPE مبني على مبدأ واحد: اكتب مرة واحدة، شغّل على أي مزود. كل وظيفة تطبّق IAutoRegisteredJob وتُكتشف تلقائياً عند التشغيل. التبديل بين Native أو Hangfire أو Quartz تغيير إعداد واحد في appsettings.json — بدون أي تعديل في الكود.

## نظرة عامة على البنية

عند بدء التشغيل، تقرأ BackgroundJobsConfiguration المزود النشط من appsettings.json وتستدعي GetServices<IAutoRegisteredJob>() لاكتشاف كل وظيفة مسجلة في حاوية الـ DI. لكل وظيفة، تتحقق من وجود تجاوز في appsettings وتحل Enabled وCronExpression ثم تجدول الوظيفة مع واجهة المزود. الوظيفة نفسها لا تحتوي على أي كود خاص بالمزود.

```mermaid
graph TD
    config(["[AR] appsettings.json
Provider + Per-Job Overrides"])
    %% config: [AR] Provider: Native | Hangfire | Quartz
Jobs: { id: { Enabled, CronExpression } }
    startup(["[AR] BackgroundJobsConfiguration
AddBackgroundJobsConfiguration()"])
    %% startup: [AR] Reads provider, discovers all jobs, schedules them
    discovery{{"[AR] Auto-Discovery Loop
GetServices<IAutoRegisteredJob>()"}}
    %% discovery: [AR] Scans DI container for every registered IAutoRegisteredJob
    schedule(["[AR] Schedule Each Job
If Enabled -> Register with provider API"])
    %% schedule: [AR] Uses CronExpression from appsettings override or job default
    execute["[AR] job.ExecuteAsync(ct)
At every cron tick"]
    %% execute: [AR] Provider-agnostic - job has zero knowledge of which provider runs it
    config -->|"[AR] drives"| startup
    startup -->|"[AR] triggers"| discovery
    discovery -->|"[AR] for each job"| schedule
    schedule -->|"[AR] on cron tick"| execute
```

## عقد IAutoRegisteredJob

كل وظيفة خلفية متكررة في SCRIPE تطبّق واجهة واحدة: IAutoRegisteredJob. هذا هو العقد الكامل — ثلاث خصائص وطريقة واحدة. تستبعد الواجهة عمداً أي مفاهيم خاصة بالمزود.

<!-- IAutoRegisteredJob.cs — The Only Interface You Need -->
<!-- highlight lines: 5, 6, 14, 20, 25 -->
```csharp
public interface IAutoRegisteredJob
{
    // Unique job identifier — kebab-case: "{module}-{purpose}"
    // Examples: "identity-soft-delete-cleanup", "compliance-dsr-execution"
    string JobId { get; }

    // Standard 5-field CRON expression
    // Can be overridden per-job in appsettings.json at runtime
    string CronExpression { get; }

    // Default true — can be disabled in appsettings.json
    bool Enabled => true;

    // MUST be idempotent — safe to call multiple times
    // Provider calls this on every cron tick
    Task ExecuteAsync(CancellationToken ct = default);
}
```

## تسجيل DI — نمط السطرين الحرج

كل وظيفة تتطلب بالضبط تسجيلين في DependencyInjection.cs الخاص بوحدتها. تخطي السطر الثاني يجعل الوظيفة غير مرئية تماماً لجميع المزودين.

<!-- DependencyInjection.cs — Critical Two-Line Pattern -->
<!-- highlight lines: 2, 5 -->
```csharp
// Line 1: Concrete type (enables constructor injection)
services.AddScoped<MyJob>();

// Line 2: Factory delegate (enables auto-discovery) — NEVER SKIP THIS
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<MyJob>());

// WHY TWO LINES?
// GetServices<IAutoRegisteredJob>() scans for everything registered AS IAutoRegisteredJob.
// Without line 2, the scan returns nothing for MyJob — it is invisible to all providers.
```

> [!CAUTION]
> **لا تتخطَّ السطر الثاني أبداً**
> 
> مفوّض مصنع IAutoRegisteredJob (السطر 2) هو ما يجعل الاكتشاف التلقائي يعمل. GetServices<IAutoRegisteredJob>() تُعيد فقط الوظائف المسجلة AS IAutoRegisteredJob. الوظيفة المسجلة بنوعها الملموس فقط غير مرئية لجميع المزودين الثلاثة.

## تسلسل الفئات — اختر قاعدتك

ثلاثة خيارات حسب مقدار البنية المطلوبة. الوظائف الخفيفة تطبّق IAutoRegisteredJob مباشرة. الوظائف التي تحتاج سجلات توقيت منظمة تمتد RecurringJobBase. وظائف تنظيف سلة المحذوفات تمتد SoftDeleteCleanupJob<TContext>.

| الفئة | استخدم عند | تحصل على |
| --- | --- | --- |
| IAutoRegisteredJob (interface) | الوظيفة بسيطة، يلزم الحد الأدنى | العقد فقط — تحكم كامل، بدون إضافات |
| RecurringJobBase (abstract) | تريد توقيت وسجلات خطأ منظمة | سجلات بدء/اكتمال/خطأ تلقائية مع الوقت المنقضي |
| SoftDeleteCleanupJob<TContext> (abstract) | الوحدة تحتاج وظيفة تنظيف دائم للمحذوفات الناعمة | اكتشاف كيانات تلقائي، حذف مرتب حسب FK، معالجة دفعية |

<!-- RecurringJobBase.cs — Timing + Structured Logging -->
```csharp
public abstract class RecurringJobBase : IAutoRegisteredJob
{
    protected ILogger Logger { get; }

    public abstract string JobId { get; }
    public abstract string CronExpression { get; }

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var sw = Stopwatch.StartNew();
        Logger.LogInformation("[{JobId}] Starting", JobId);
        try
        {
            await ExecuteJobAsync(ct);
            Logger.LogInformation("[{JobId}] Completed in {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "[{JobId}] Failed after {Elapsed}ms", JobId, sw.ElapsedMilliseconds);
            throw; // Let the provider handle retry
        }
    }

    protected abstract Task ExecuteJobAsync(CancellationToken ct);
}
```

## مقارنة المزودين

كل المزودين الثلاثة يستخدمون نفس واجهة IAutoRegisteredJob. الفرق الوحيد هو كيفية جدولة الوظائف والاحتفاظ بها. كوّن المزود في appsettings.json — لا يلزم تعديل كود للتبديل.

| الميزة | Native | Hangfire | Quartz |
| --- | --- | --- | --- |
| استمرارية الوظائف | في الذاكرة فقط — تضيع عند إعادة التشغيل | SQL مدعوم — يبقى بعد إعادة التشغيل | في الذاكرة (مخزن DB اختياري) |
| لوحة التحكم | لا يوجد | /hangfire (للمشرفين العامين فقط) | لا يوجد (Quartz.UI متاح بشكل منفصل) |
| إعادة المحاولة التلقائية | لا | نعم (محاولات قابلة للتكوين) | نعم (عبر سياسة misfire) |
| الأفضل لـ | التطوير المحلي، اختبار الوحدات | الإنتاج مع SQL Server | الإنتاج مع Oracle أو PostgreSQL |

<!-- appsettings.json — Switching Providers (no code change needed) -->
```json
{
  "BackgroundJobs": {
    "Provider": "Hangfire",          // "Native" | "Hangfire" | "Quartz"
    "PollingIntervalSeconds": 60,    // Native only
    "Jobs": {
      "identity-soft-delete-cleanup": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"  // Override default cron
      },
      "analytics-report": {
        "Enabled": false               // Disable a job in this environment
      },
      "compliance-dsr-execution": {
        "CronExpression": "*/2 * * * *"  // Override cron only
      }
    }
  }
}
```

## قائمة الوظائف الكاملة — 33 وظيفة

جميع الوظائف الـ 33 المتكررة عبر الوحدات الست. كل وظيفة تطبّق IAutoRegisteredJob. يمكن تجاوز CRON الافتراضي لكل بيئة في appsettings.json.

### وحدة Core (5 وظائف)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| OutboxProcessorJob | core-outbox-processor | * * * * * | يعالج رسائل outbox المعلقة ويرسلها إلى AstraFlow |
| OutboxCleanupJob | core-outbox-cleanup | 0 5 * * * | يحذف رسائل Outbox المعالجة الأقدم من 7 أيام |
| EmailProcessingJob | core-email-processing | * * * * * | يستطلع ويرسل الرسائل الإلكترونية المؤجلة عبر EmailJobProcessor |
| WebhookRetryJob | webhook-retry | * * * * * | يعالج قائمة إعادة محاولة Webhook الدائمة في دفعات من 50 |
| WebhookLogCleanupJob | webhook-log-cleanup | 0 4 * * * | يحذف سجلات تسليم Webhook الأقدم من 90 يوماً |

### وحدة Identity (وظيفتين)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| IdentitySoftDeleteCleanupJob | identity-soft-delete-cleanup | 0 3 * * * | يحذف نهائياً كيانات Identity المحذوفة ناعماً بعد فترة الاحتفاظ |
| AuthSessionCleanupJob | identity-auth-session-cleanup | 0 4 * * * | ينظف جلسات المصادقة ورموز التحديث المنتهية الصلاحية |

> [!NOTE]
> EmailProcessingJob وWebhookRetryJob/WebhookLogCleanupJob وظائف بنية تحتية أساسية مسجلة في DI وحدة Identity لأنها تعتمد على خدمات محددة بنطاق Identity.

### وحدة Entitlements (12 وظيفة)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| EntitlementsSoftDeleteCleanupJob | entitlements-soft-delete-cleanup | 0 3 * * * | يحذف نهائياً كيانات Entitlements المحذوفة ناعماً بعد فترة الاحتفاظ |
| SubscriptionReconciliationJob | subscription-reconciliation | 0 2 * * * | ينهي فترات التجربة، يجدد الاشتراكات النشطة، يعالج فترات السماح |
| TrialNotificationJob | trial-notification | 0 9 * * * | يرسل تذكيرات للتجارب المنتهية خلال 7 أو 3 أو 1 يوم |
| DunningNotificationJob | dunning-notification | 0 10 * * * | إشعارات فشل الدفع بإلحاح متصاعد |
| EditionRolloutJob | edition-rollout | 0 1 * * * | يطبق ترقيات وتخفيضات الإصدار المجدولة |
| UserSubscriptionReconciliationJob | user-subscription-reconciliation | 0 3 * * * | تسوية اشتراكات المستخدمين في المستوى الثاني |
| AnalyticsSnapshotJob | analytics-snapshot | 0 0 * * * | تجميع يومي للإيرادات/MRR/ARR |
| TenantHealthScoreJob | tenant-health-score | 0 6 * * * | يعيد حساب درجة صحة جميع المستأجرين النشطين |
| AnalyticsReportJob | analytics-report | 0 7 * * 1 | إنشاء تقرير تحليلات أسبوعي |
| CommissionInvoicingJob | commission-invoicing | 0 2 1 * * | تجميع فاتورة عمولة شهرية |
| CommissionAutoChargeJob | commission-auto-charge | 0 6 * * * | إعادة محاولة رسوم العمولة الفاشلة تلقائياً |
| PaymobRecurringBillingJob | paymob-recurring-billing | 0 4 * * * | رسوم بطاقة Paymob المتكررة |

### وحدة Compliance (7 وظائف)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| ComplianceSoftDeleteCleanupJob | compliance-soft-delete-cleanup | 0 3 * * * | يحذف نهائياً كيانات Compliance المحذوفة ناعماً بعد فترة الاحتفاظ |
| DsrExecutionJob | compliance-dsr-execution | */5 * * * * | ينفذ طلبات موضوع البيانات المعلقة كل 5 دقائق |
| DsrEscalationJob | compliance-dsr-escalation | 0 8 * * * | يصعّد طلبات DSR المقتربة من موعد SLA |
| DsrExportCleanupJob | compliance-dsr-export-cleanup | 0 4 * * * | يحذف ملفات تصدير DSR المنتهية الصلاحية |
| RetentionEnforcementJob | compliance-retention-enforcement | 0 1 * * 0 | يطبق سياسات الاحتفاظ بالبيانات (يعمل كل أحد الساعة 1:00 صباحاً) |
| ConsentExpiryJob | compliance-consent-expiry | 0 0 * * * | تنتهي صلاحية موافقات المستخدمين المنتهية (يعمل عند منتصف الليل يومياً) |
| ReportGenerationJob | compliance-report-generation | */2 * * * * | يستطلع وينشئ تقارير الامتثال المعلقة كل دقيقتين |

### وحدة Plugins (3 وظائف)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| PluginsSoftDeleteCleanupJob | plugins-soft-delete-cleanup | 0 3 * * * | يحذف نهائياً كيانات Plugins والتوجيهات وسجلات التنفيذ المحذوفة ناعماً بعد فترة الاحتفاظ |
| PluginHealthCheckJob | plugins-health-check | */15 * * * * | يستطلع بيئات صناديق الرمل للبرمجيات المساعدة النشطة ويبلغ عن حالة الصحة |
| PluginDataCleanupJob | plugins-data-cleanup | 0 2 * * * | يُقلّم مفاتيح تخزين قاعدة البيانات المؤقتة منتهية الصلاحية والمنشأة بواسطة البرمجيات المساعدة |

### وحدة Marketplace (4 وظائف)

| Job Class | JobId | Default Cron | الغرض |
| --- | --- | --- | --- |
| MarketplaceSoftDeleteCleanupJob | marketplace-soft-delete-cleanup | 0 3 * * * | يحذف نهائياً كيانات Marketplace والمراجعات وملفات تعريف المطورين المحذوفة ناعماً بعد فترة الاحتفاظ |
| PayoutBatchJob | marketplace-payout-batch | 0 4 * * 1 | يجمع الأرباح المعلقة في تحويلات دفعية وينفذ المدفوعات عبر Stripe Connect |
| StaleSubmissionReminderJob | marketplace-stale-submission-reminder | 0 8 * * * | يبحث عن طلبات مراجعة التطبيقات المعلقة لأكثر من 7 أيام وينبه المشرفين |
| InstallCountAggregationJob | marketplace-install-aggregation | */30 * * * * | يجمع أعداد التثبيت المؤقتة في عدادات عرض التطبيقات الثابتة |

## إنشاء وظيفة خلفية جديدة

اتبع هذه الخطوات الأربع بالضبط. الملفات الإلزامية الوحيدة هي فئة الوظيفة وسطرا تسجيل DI. كل شيء آخر يربطه محرك الاكتشاف تلقائياً.

### Step 1: الخطوة 1 — إنشاء فئة الوظيفة

أنشئ ملفاً جديداً في {Module}.Infrastructure/BackgroundJobs/. فئة واحدة لكل ملف. استخدم اصطلاح JobId: '{module}-{purpose}' بصيغة kebab-case.

<!-- ProductExpiryJob.cs -->
```csharp
// {Module}.Infrastructure/BackgroundJobs/ProductExpiryJob.cs
public class ProductExpiryJob : IAutoRegisteredJob
{
    private readonly IProductRepository _repo;
    private readonly IUnitOfWork _uow;
    private readonly ILogger<ProductExpiryJob> _logger;

    public ProductExpiryJob(
        IProductRepository repo,
        IUnitOfWork uow,
        ILogger<ProductExpiryJob> logger)
    {
        _repo = repo;
        _uow = uow;
        _logger = logger;
    }

    // Convention: "{module}-{purpose}" in kebab-case
    public string JobId => "products-expiry-check";
    public string CronExpression => "0 6 * * *"; // Daily at 6 AM

    public async Task ExecuteAsync(CancellationToken ct = default)
    {
        var expired = await _repo.GetExpiredProductsAsync(ct);
        foreach (var product in expired)
            product.MarkExpired();
        await _uow.SaveChangesAsync(ct);
        _logger.LogInformation("[{JobId}] Marked {Count} expired", JobId, expired.Count);
    }
}
```

### Step 2: الخطوة 2 — تسجيل كلا سطري DI

في DependencyInjection.cs الخاص بالوحدة، أضف بالضبط تسجيلين. السطر 1 يمكّن حقن المنشئ. السطر 2 يمكّن الاكتشاف التلقائي. لا تتخطَّ السطر 2 أبداً.

<!-- DependencyInjection.cs -->
```csharp
// Products.Infrastructure/DependencyInjection.cs
// BOTH lines are mandatory — never skip line 2
services.AddScoped<ProductExpiryJob>();
services.AddScoped<IAutoRegisteredJob>(sp =>
    sp.GetRequiredService<ProductExpiryJob>());
```

### Step 3: الخطوة 3 — إضافة تجاوز appsettings (اختياري)

إذا أردت جدولاً خاصاً بالبيئة أو تعطيل الوظيفة في بيئات معينة، أضف تجاوزاً تحت BackgroundJobs.Jobs باستخدام JobId كمفتاح.

<!-- appsettings.json (optional override) -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "products-expiry-check": {
        "Enabled": true,
        "CronExpression": "0 6 * * *"
      }
    }
  }
}
```

### Step 4: الخطوة 4 — البناء والتحقق

شغّل بناء الـ Backend. الأخطاء الصفرية تعني أن الوظيفة جاهزة. الاكتشاف التلقائي يتولى الباقي — لا تغييرات في BackgroundJobsConfiguration.cs، لا تسجيل يدوي في أي مكان.

<!-- Terminal -->
```bash
scripe build backend
# Must output: Build succeeded. 0 Error(s)
# Auto-discovery handles the rest — no other wiring needed
```

## SoftDeleteCleanupJob — حذف مرتب تلقائياً حسب FK

فئة الأساس SoftDeleteCleanupJob<TContext> هي الخيار الأكثر تطوراً. تكتشف تلقائياً جميع أنواع كيانات ISoftDeletable في DbContext، وترتبها طوبولوجياً بناءً على علاقات FK (الأبناء قبل الآباء)، وتحذف دفعياً السجلات التي تجاوزت فترة الاحتفاظ.

```mermaid
graph TD
    cron["نبضة كرون (3:00 صباحًا)"]
    %% cron: الكرون الافتراضي لوظائف الحذف الناعم
    init["SoftDeleteCleanupJob<TContext>"]
    %% init: مُهيأ بواسطة حاوية DI
    scan["اكتشاف ISoftDeletable"]
    %% scan: مسح انعكاسي على DbContext للكيانات التي تنفذ ISoftDeletable
    filter["تصفية الكيانات منتهية الصلاحية"]
    %% filter: إيجاد السجلات حيث IsDeleted = true و DeletedAt < DateTime.UtcNow.AddDays(-30)
    cascade["تتالي واعي بـ FK"]
    %% cascade: يتعامل مع قيود المفاتيح الأجنبية بترتيب الحذف الصحيح
    execute["حذف نهائي"]
    %% execute: تنفيذ SQL أصلي للحذف الجماعي، متجاوزاً تتبع تغييرات EF
    cron -->|"يُحفّز"| init
    init -->|"يبدأ"| scan
    scan -->|"يبني الاستعلام"| filter
    filter -->|"يُرتب"| cascade
    cascade -->|"يُزيل"| execute
```

<!-- CLI — One Command to Add SoftDeleteCleanupJob -->
```bash
# Add soft-delete cleanup job to a module
scripe add-bg-service Products

# This generates:
# 1. Products.Infrastructure/BackgroundJobs/ProductsSoftDeleteCleanupJob.cs
# 2. Registers BOTH DI lines in Products.Infrastructure/DependencyInjection.cs
```

<!-- ProductsSoftDeleteCleanupJob.cs — Auto-Generated -->
<!-- highlight lines: 3, 4 -->
```csharp
// Minimum implementation — inherits FK-aware deletion logic
// Auto-discovers all ISoftDeletable entities in ProductsDbContext
public class ProductsSoftDeleteCleanupJob
    : SoftDeleteCleanupJob<ProductsDbContext>
{
    public ProductsSoftDeleteCleanupJob(
        ProductsDbContext context,
        IOptions<SoftDeleteCleanupOptions> options,
        ILogger<ProductsSoftDeleteCleanupJob> logger)
        : base(context, options, logger) { }

    public override string JobId => "products-soft-delete-cleanup";
    // CronExpression defaults to "0 3 * * *" from base class
}
```

> [!TIP]
> أمر CLI 'scripe add-bg-service {Module}' ينشئ ملف الوظيفة ويضيف كلا تسجيلي DI في خطوة واحدة. هذه هي الطريقة الموصى بها لإضافة SoftDeleteCleanupJob.

## القواعد

| ✅ يجب فعله | ❌ لا تفعل أبداً |
| --- | --- |
| ✅ فئة واحدة لكل ملف في مجلد BackgroundJobs/ | ❌ لا تستورد أبداً مساحات أسماء Hangfire أو Quartz في فئات الوظائف |
| ✅ سجّل كلا سطري DI (الملموس + مفوّض المصنع) | ❌ لا تستخدم [AutomaticRetry] — إعادة المحاولة العالمية في BackgroundJobsConfiguration |
| ✅ استخدم CRON من 5 حقول (ليس تنسيق Quartz من 6 حقول) | ❌ لا تستدعِ RecurringJob.AddOrUpdate<T>() في كود الوحدة |
| ✅ اجعل ExecuteAsync متوازنة (idempotent) | ❌ لا تضع الوظائف في Services/ أو أي مجلد آخر |
| ✅ ابنِ بعد كل تغيير — scripe build backend | ❌ لا تسجّل كـ Singleton — دائماً AddScoped |

> [!WARNING]
> تعمل وظائف الخلفية خارج سياق طلب HTTP — لا يتوفر سياق مستأجر. الوظائف التي تعالج بيانات خاصة بالمستأجر يجب أن تنشئ نطاق مستأجر صريحاً لكل عملية باستخدام IServiceScopeFactory. لا تفترض أبداً توفر HttpContext داخل وظيفة خلفية.

---

## See Also

- [أحداث النطاق (Domain Events)](../../technical-docs/02-architecture)
- [التدقيق والامتثال](../../technical-docs/04-security)
- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)
- [ترحيلات قواعد بيانات المؤسسات (Migrations)](../../technical-docs/07-infrastructure)



---

# أداة سطر الأوامر (SCRIPE CLI)

79 قالباً لزيادة الإنتاجية ودعم قواعد البيانات المتعددة وعمليات الربط العميق.

توفر الأداة بناء كود نموذجي وهيكل لـ Backend و Frontend بسرعة قياسية.

## أوامر الإنشاء الأساسية

تضم أمرين أساسيين لعمل هيكل النظام.

### إنشاء وحدة: new-module

توليد طبقات الـ Backend والـ Frontend للوحدات الجديدة.

<!-- New Module Command -->
```bash
$ scripe new-module <name> [options]

# Options:
# --backend-only          Generate only the backend module
# --frontend-only         Generate only the frontend module
# --entity <name>         Custom name for the first entity
# --with-no-entity        Create bare skeleton without initial CRUD entity
# --no-cache              Skip Redis cache integration on queries/commands
# --no-cleaner-bg-service Skip soft-delete cleanup background job generation
```

<!-- Generated Frontend Module Structure -->
```typescript
src/modules/{kebab-name}/
├── di.ts                           # DI container (wires all sub-modules)
├── index.ts                        # Public barrel exports
└── {sub-module-name}/
    ├── index.ts                    # Sub-module barrel
    ├── locales/                    # Sub-module-owned translations
    │   ├── {sub-module-name}.en.ts
    │   ├── {sub-module-name}.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/{Entity}.ts
        │   └── interfaces/
        │       └── I{Entity}Repository.ts
        ├── data/
        │   ├── models/{Entity}Model.ts
        │   ├── mappers/{Entity}Mapper.ts
        │   └── repositories/{Entity}Repository.ts
        └── presentation/
            ├── viewmodels/use{Entity}ViewModel.ts
            └── views/{Entity}ListView.tsx
```

### إنشاء ميزة: new-feature

توليد نماذج العمليات (CRUD) باستخدام DSL لخصائص محددة.

<!-- New Feature Command -->
```bash
$ scripe new-feature <module> <entity> -p <properties> [options]

# Options:
# -p, --properties <props>  (Required) Property definitions string
# --backend-only            Generate only backend files
# --frontend-only           Generate only frontend files
# --no-controller           Skip REST controller generation
# --no-cache                Skip cache integration
# --no-cleaner-bg-service   Skip adding entity to soft-delete cleanup job

# Example: E-commerce Invoice
$ scripe new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"
```

### الأدوات المدمرة

لإلغاء أثر إنشاء الخصائص أو الوحدات وتصحيح المسار.

<!-- Destructive Commands -->
```bash
# Remove a full module and aggressively rollback ALL auto-wiring safely
$ scripe remove-module Products --confirm

# Remove a specific feature/entity and rollback its DI and permissions
$ scripe remove-feature Products Invoice --confirm

# Auto-detect the most recent scaffolding and obliterate it
$ scripe remove-module --last --confirm
```

### عمليات المهام الخلفية

لربط أي وحدة بنظام معالجة المهام الخلفية بضغطة زر.

<!-- Background Job Tooling -->
```bash
# Automatically generate and wire a Soft-Delete Cleanup Job (provider-agnostic)
$ scripe add-bg-service Products

$ scripe remove-bg-service Products
```

## صياغة خصائص الـ DSL

تتيح التوصيف السريع لمواصفات الكيانات.

> [!NOTE]
> قواعد بناء الجملة: اسم_الخاصية:النوع[:مُعَدِّل1][:مُعَدِّل2]

| C# Type | TypeScript | Zod Schema | Form Input |
| --- | --- | --- | --- |
| string | string | z.string() | text |
| int | number | z.number().int() | number |
| decimal | number | z.number() | number |
| bool | boolean | z.boolean() | switch |
| datetime | Date | z.coerce.date() | date |
| guid | string | z.string().uuid() | text |

| Modifier / Special Type | Effect | Example Usage |
| --- | --- | --- |
| Foreign Key (FK) | Generates Guid mapping + selects UI | ClientId:FK:Client:required |
| Enum | Generates C# enum + TS Union | Status:enum(Draft|Paid):required:default(Draft) |
| maxLength(N) | Maximum string length constraint | Code:string:maxLength(10) |
| email | Email validation | Email:string:required:email |
| Type[] | Generates Arrays | Tags:string[]? |

## 79 قالباً ثابتاً

بدلاً من كتابة البنى القياسية يدوياً، تفرض واجهة خط الأوامر بنية نظيفة نقية من خلال 79 قالباً دقيقاً من Handlebars تغطي 54 ملفاً للواجهة الخلفية و25 تكويناً للواجهة الأمامية، مما يضمن الجودة.

| Backend Templates (54 Files) | Purpose |
| --- | --- |
|  | Domain Object Base Class |
|  | AstraFlow mediator Create/Update/Delete Records |
|  | Create specific handler |
|  | AstraFlow mediator Query Records |
|  | List Handler |
|  | REST API Controller |
|  | Full Database EF Core Context |
| ApplicationDI.cs.hbs / InfrastructureDI.cs.hbs | Dependency Injection Layers |
| en.json.hbs / ar.json.hbs | Localization dictionaries |

| Frontend Templates (25 Files) | Purpose |
| --- | --- |
|  | Frontend Module DI Container |
|  | Next.js App Router Page wrapper |
|  | Comprehensive Zod Entity Schema |
|  | API DTO Typings |
|  | DTO ↔ Entity mapper logic |
|  | TanStack React Query controller payload |
|  | SOLID-compliant Pure UI React Component |

## الأمان والدفاع العميق

توليد الأدوار وضبط الامتيازات على العمليات بشكل تلقائي.

| Security Feature | Attribute / Tool | Effect |
| --- | --- | --- |
| Authorization | [Authorize] | Force JWT Bearer on endpoints |
| Rate Limiting | [EnableRateLimiting("per-user")] | Sliding window 100 req/min limit |
| Role Guards | [AdminOnly] | Controller level route protection |
| Granular Permissions | [PermissionRequired("...")] | Claim/Policy checks per-endpoint |
| Query Limits | Math.Min(pageSize, 100) | Guards against memory exhaustion queries |

## عملية الربط التلقائي

لا تقم بنسخ الكود فقط، الأداة تقوم بالتسجيل عبر المشاريع.

- الحقن في ملف .sln للحلول.
- الحقن في ملف Program.cs.
- ربط سلاسل الاتصال بـ appsettings.json.
- ربط الخدمة بـ docker-compose.yml.
- تحديد الـ constants وصلاحيات الـ Next.js.
- إنشاء الروابط في توجيهات الواجهة.
- تحديث متغيرات البيئة.

> [!TIP]
> الأوامر العكسية تمنع ترك أي مخلفات برمجية.

## تزامن الـ Database و الـ API

عمليات التزامن القوية لحفظ استقرار البنية التحتية.

- تحديثات الـ EF Core وقواعد البيانات المختلفة بذكاء.
- دمج Swagger مع Typescript و Zod بخطوة واحدة.

<!-- Database Migration Commands -->
```bash
# Generate migration for all 3 providers (SqlServer, Oracle, PostgreSql)
$ scripe db add-migration Initial -m CRM

# Generate migration for a specific provider only
$ scripe db add-migration Initial -m CRM -p SqlServer

# Apply migrations (auto-detects provider from appsettings.json)
$ scripe db update -m CRM

# Override provider for update
$ scripe db update -m CRM -p Oracle

# Remove last migration from all 3 providers
$ scripe db remove-migration -m CRM

# Remove last migration from a specific provider only
$ scripe db remove-migration -m CRM -p SqlServer

# Rebuild frontend schemas to mirror live Backend structure
$ scripe sync-api https://localhost:5001/swagger/v1/swagger.json -m crm
```

## تكوين مشاريع الـ CLI

يقرأ الإعدادات من scripe.config.json لتحديد المواقع المطلوبة.

<!-- scripe.config.json -->
```json
{
  "backend": {
    "root": "./SCRIPE-Backend",
    "solutionFile": "SCRIPE-Backend.sln",
    "modulesDir": "src/Modules",
    "hostDir": "src/Host/API",
    "coreDir": "src/Core"
  },
  "frontend": {
    "root": "./SCRIPE-Frontend",
    "modulesDir": "src/modules",
    "appDir": "src/app",
    "coreDir": "src/core",
    "localesDir": "src/core/locales"
  },
  "defaults": {
    "targetFramework": "net10.0",
    "languages": ["en", "ar"]
  }
}
```

## طفرات التسمية الذكية

يتيح صياغة الـ PascalCase والمسميات المشابهة بدون أخطاء إملائية برمجية.

| Variant | Example (InvoiceItem) | Usage |
| --- | --- | --- |
| name | InvoiceItem | C# classes, PascalCase structures |
| namePlural | InvoiceItems | Collections, API Controllers |
| camelName | invoiceItem | TypeScript endpoints/variables |
| camelNamePlural | invoiceItems | React Query models |
| kebabName | invoice-item | File names, URLs |
| kebabNamePlural | invoice-items | Browser Route paths |
| snakeName | invoice_item | Database columns |
| snakeNamePlural | invoice_items | Database tables |
| upperSnakeName | INVOICE_ITEM | Environment variables, constants |

### أدوات النظام البيئي

بناء وتشغيل خوادم التطوير من موجه أوامر واحد.

<!-- Utility Build Trees -->
```bash
# Fast installation trees targeting specific ecosystems
$ scripe install all        # Both CLI and Frontend via npm/pnpm
$ scripe install frontend   # Only Frontend

# Fast compilation targets
$ scripe build all          # Typescript CLI -> dotnet build -> pnpm build
$ scripe build backend      # dotnet build 

# Local Server Proxies
$ scripe dev frontend       # Next.js Server
$ scripe dev backend        # Kestrel .NET Engine
```

## مرجع الأوامر الكامل (v4.0)

تتميز واجهة خط أوامر SCRIPE بـ 123 أمراً عبر 10 فئات متميزة، تغطي كل جانب من جوانب دورة حياة التطوير والتشغيل. فيما يلي جدول المرجع الكامل.

| Category | Key Commands | Scope & Actions |
| --- | --- | --- |
| Scaffolding | new-module, new-feature, new-event, new-spec, new-validator, new-enum, new-middleware, new-hook, new-component, new-page, new-dto, new-mapper, new-repository, new-service, new-seeder, new-test, new-controller, new-job, new-integration-test, scaffold | Generate full-stack domain layers, controllers, viewmodels, database migrations, and clean architecture contracts. |
| Database | db add-migration, db update, db remove-migration, db seed, db reset, db status, db backup | Run migrations across SqlServer/Oracle/PostgreSql, seed development/production data, reset tables, or schedule backups. |
| Development | dev frontend, dev backend, dev all | Start hot-reloaded development hosts for Kestrel and Next.js concurrently. |
| Building | build backend, build frontend, build all, build cli | Compile specific parts of the modular monolith and build the CLI from source. |
| Testing | test, test backend, test frontend, e2e | Execute unit and integration tests, run coverage, or trigger Playwright E2E browser tests. |
| Code Quality | lint, format, validate-locales, arch-check | Enforce linting/formatting rules, sync translations parity, or execute deep architecture audits. |
| Docker | docker up, docker down, docker build, docker logs, docker status | Orchestrate local containerized services (Redis, RabbitMQ, Gateway). |
| Security | env init, env validate, secrets generate, audit | Scaffold environment variables, check appsettings, generate cryptography keys, and audit package vulnerabilities. |
| Diagnostics | info, doctor, list, clean | Analyze system prerequisites, inspect registered modules/routes/permissions, and prune bin/obj/cache folders. |
| Ecosystem | trace, benchmark, changelog, publish, config | Inspect OpenTelemetry logs, execute k6 load tests, generate release changelogs, and manage config options. |

---

## See Also

- [ترحيلات قواعد بيانات المؤسسات (Migrations)](../../technical-docs/07-infrastructure)
- [أدوات حتمية فائقة القوة](../../commercial-docs/15-developer)



---

# تخزين الملفات

أنماط من مزودي الخدمة كـ S3 و Azure Blob والمحلي مع تحديد للمستأجر.

التبديل بين أنواع الخوادم لملفات التخزين سهل وموثق.

## بنية التخزين

**File Storage Architecture (Strategy Pattern)**

```mermaid
graph TD
    interface(["IFileStorageService"])
    %% interface: Abstraction interface
    local(["LocalFileStorage"])
    %% local: wwwroot/ filesystem
    azure(["AzureBlobStorage"])
    %% azure: Azure Blob Containers
    aws{{"AwsS3Storage"}}
    %% aws: AWS S3 Buckets
    minio["MinIOStorage"]
    %% minio: Self-hosted S3-compatible
    local -->|"implements"| interface
    azure -->|"implements"| interface
    aws -->|"implements"| interface
    minio -->|"implements"| interface
```

## 

<!-- IFileStorageService — Contract -->
```csharp
public interface IFileStorageService
{
    Task<string> UploadAsync(Stream stream, string fileName,
        string folder, CancellationToken ct = default);

    Task<Stream?> DownloadAsync(string path,
        CancellationToken ct = default);

    Task<bool> DeleteAsync(string path,
        CancellationToken ct = default);

    Task<bool> ExistsAsync(string path,
        CancellationToken ct = default);

    Task<FileMetadata> GetMetadataAsync(string path,
        CancellationToken ct = default);

    string GetPublicUrl(string path);
}
```

## 

#### Local Storage

<!-- appsettings.json — Local -->
```json
{
  "FileStorage": {
    "Provider": "Local",
    "Local": {
      "BasePath": "wwwroot/uploads",
      "RequestPath": "/uploads",
      "MaxFileSizeMB": 10,
      "AllowedExtensions": [".jpg", ".png", ".pdf", ".docx"]
    }
  }
}
```

#### Azure Blob

<!-- appsettings.json — Azure Blob -->
```json
{
  "FileStorage": {
    "Provider": "AzureBlob",
    "AzureBlob": {
      "ConnectionString": "DefaultEndpointsProtocol=https;AccountName=...",
      "ContainerName": "scripe-uploads",
      "MaxFileSizeMB": 50,
      "EnableCDN": true,
      "CDNEndpoint": "https://cdn.scripe.dev"
    }
  }
}
```

#### AWS S3

<!-- appsettings.json — AWS S3 -->
```json
{
  "FileStorage": {
    "Provider": "AwsS3",
    "AwsS3": {
      "BucketName": "scripe-uploads",
      "Region": "us-east-1",
      "AccessKeyId": "AKIA...",
      "SecretAccessKey": "...",
      "MaxFileSizeMB": 50
    }
  }
}
```

#### MinIO

<!-- appsettings.json — MinIO (Self-Hosted) -->
```json
{
  "FileStorage": {
    "Provider": "MinIO",
    "MinIO": {
      "Endpoint": "minio.internal:9000",
      "BucketName": "scripe-uploads",
      "AccessKey": "minioadmin",
      "SecretKey": "minioadmin",
      "UseSSL": false
    }
  }
}
```

## 

<!-- Upload Flow with Validation -->
```csharp
// In Controller
[HttpPost("upload")]
[RequestSizeLimit(10_000_000)] // 10 MB
public async Task<IActionResult> Upload(IFormFile file)
{
    // 1. Validate file
    var validation = _fileValidator.Validate(file);
    if (!validation.IsValid)
        return BadRequest(validation.Errors);

    // 2. Generate safe filename
    var safeFileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";

    // 3. Upload via storage service
    var path = await _storage.UploadAsync(
        file.OpenReadStream(),
        safeFileName,
        "avatars", // folder
        ct
    );

    // 4. Return public URL
    return Ok(new { url = _storage.GetPublicUrl(path) });
}
```

## التحقق من الملفات

| Validation | Rule | Error Message |
| --- | --- | --- |
| File size | Max 10 MB (configurable) | File exceeds maximum size |
| Image dimensions | Max 4096×4096 px | Image dimensions too large |
| Extension whitelist | .jpg, .png, .gif, .webp, .pdf, .docx | File type not allowed |
| MIME type check | Verify MIME matches extension | File content doesn't match extension |
| Magic bytes | Check file header bytes | Corrupted or fake file detected |
| Filename sanitization | Remove special chars, limit length | Applied automatically |

> [!TIP]
> 

---

## See Also

- [واجهة النظام](../../technical-docs/05-api-reference)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)
- [حماية البيانات](../../technical-docs/04-security)



---

# أنماط المرونة (Resilience Patterns)

إعادة المحاولة المدمجة وقواطع الدوائر لضمان عمل واجهة التطبيق باستمرار.

تُستخدم سياسات Polly لتفادي الانهيارات المتتالية للأعطال العابرة.

## بنية المرونة

**Resilience Policy Pipeline**

```mermaid
graph LR
    req(["HTTP Request"])
    timeout["Timeout Policy"]
    %% timeout: 30s default
    retry{{"Retry Policy"}}
    %% retry: Exponential backoff
    circuit(["Circuit Breaker"])
    %% circuit: Fail-fast on degraded service
    service(["External Service"])
    req --> timeout
    timeout --> retry
    retry --> circuit
    circuit --> service
```

## سياسة إعادة المحاولة

<!-- Retry Policy Configuration -->
<!-- highlight lines: 10, 11, 12, 13, 14, 15, 16, 17 -->
```csharp
/// <summary>
/// Configures retry with exponential or linear backoff + jitter.
/// Only retries on transient HTTP errors (5xx, 408, network errors).
/// </summary>
services.AddResilientHttpClient("InventoryService", configuration);

// Under the hood:
builder.AddRetry(new HttpRetryStrategyOptions
{
    MaxRetryAttempts = options.Retry.MaxRetryAttempts,        // Default: 3
    BackoffType = options.Retry.BackoffType == "Exponential"
        ? DelayBackoffType.Exponential
        : DelayBackoffType.Linear,
    Delay = TimeSpan.FromMilliseconds(options.Retry.BaseDelayMs), // Default: 500ms
    MaxDelay = TimeSpan.FromMilliseconds(options.Retry.MaxDelayMs), // Default: 30s
    UseJitter = options.Retry.UseJitter,                      // Default: true
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .HandleResult(r => (int)r.StatusCode >= 500)
        .HandleResult(r => r.StatusCode == HttpStatusCode.RequestTimeout)
        .Handle<HttpRequestException>(),
});
```

| Attempt | Exponential Delay | Linear Delay | With Jitter |
| --- | --- | --- | --- |
| 1st retry | 500ms | 500ms | 500ms ± 250ms |
| 2nd retry | 1,000ms | 1,000ms | 1,000ms ± 500ms |
| 3rd retry | 2,000ms | 1,500ms | 2,000ms ± 1,000ms |
| 4th retry | 4,000ms | 2,000ms | 4,000ms ± 2,000ms |

## قاطع الدائرة (Circuit Breaker)

يتوقف عن إرسال الطلبات للواجهة المتعطلة لفترة لمنع إجهاد الخادم.

<!-- Circuit Breaker Configuration -->
```csharp
builder.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
{
    FailureRatio = options.CircuitBreaker.FailureRatio,      // Default: 0.5 (50%)
    MinimumThroughput = options.CircuitBreaker.MinThroughput, // Default: 10
    SamplingDuration = TimeSpan.FromSeconds(
        options.CircuitBreaker.SamplingDurationSeconds),       // Default: 30s
    BreakDuration = TimeSpan.FromSeconds(
        options.CircuitBreaker.BreakDurationSeconds),          // Default: 30s
    ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
        .HandleResult(r => (int)r.StatusCode >= 500)
        .Handle<HttpRequestException>(),
});
```

| State | Behavior | Transitions To |
| --- | --- | --- |
| Closed (Normal) | Requests pass through normally | Open (when failure ratio > threshold) |
| Open (Tripped) | Requests fail-fast immediately (no call) | Half-Open (after break duration) |
| Half-Open (Testing) | One test request allowed through | Closed (on success) / Open (on failure) |

## سياسة المهلة (Timeout)

<!-- Timeout Policy -->
```csharp
builder.AddTimeout(TimeSpan.FromSeconds(
    options.Timeout.TimeoutSeconds       // Default: 30
));

// When timeout triggers:
// - CancellationToken is cancelled
// - TimeoutRejectedException is thrown
// - Retry policy may retry the request
```

## التكوين

<!-- appsettings.json — Resilience Configuration -->
```json
{
  "Resilience": {
    "Retry": {
      "MaxRetryAttempts": 3,
      "BackoffType": "Exponential",
      "BaseDelayMs": 500,
      "MaxDelayMs": 30000,
      "UseJitter": true
    },
    "CircuitBreaker": {
      "FailureRatio": 0.5,
      "MinThroughput": 10,
      "SamplingDurationSeconds": 30,
      "BreakDurationSeconds": 30
    },
    "Timeout": {
      "TimeoutSeconds": 30
    }
  }
}
```

> [!TIP]
> 

---

## See Also

- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)
- [أمان الـ API](../../technical-docs/04-security)



---

# البوابة والنشر (Gateway & Deployment)

البوابة العكسية لـ YARP وتحديثات الوحدات للنشر على الخوادم.

مرونة في التشغيل تضمن نشر سهل في IIS وغيرها كخدمات منفصلة أو مدمجة.

## بوابة YARP

توجه الطلبات بسلاسة نحو الواجهة المقصودة (Module).

**Gateway Architecture**

```mermaid
graph LR
    client(["Frontend / Mobile"])
    gateway(["YARP Gateway"])
    %% gateway: Reverse proxy + load balancing
    identity(["Identity Module"])
    %% identity: Auth, Users, Roles
    inventory{{"Inventory Module"}}
    %% inventory: (Future)
    hr["HR Module"]
    %% hr: (Future)
    client --> gateway
    gateway -->|"/api/v1/auth/*"| identity
    gateway -->|"/api/v1/inventory/*"| inventory
    gateway -->|"/api/v1/hr/*"| hr
```

<!-- appsettings.json — YARP Route Configuration -->
```json
{
  "ReverseProxy": {
    "Routes": {
      "identity-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/api/v1/{**catch-all}" },
        "Transforms": [
          { "PathPattern": "/api/v1/{**catch-all}" }
        ]
      },
      "hangfire-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/hangfire/{**catch-all}" }
      },
      "hubs-route": {
        "ClusterId": "identity",
        "Match": { "Path": "/hubs/{**catch-all}" }
      }
    },
    "Clusters": {
      "identity": {
        "Destinations": {
          "primary": { "Address": "https://localhost:7001" },
          "secondary": { "Address": "https://localhost:7002" }
        },
        "LoadBalancingPolicy": "RoundRobin",
        "HealthCheck": {
          "Active": {
            "Enabled": true,
            "Interval": "00:00:30",
            "Timeout": "00:00:10",
            "Path": "/health"
          }
        }
      }
    }
  }
}
```

## نظام الوحدات للتشغيل

متغير MODULE_NAME يفصل بين تشغيل التطبيق كوحدة مدمجة أو منفصلة.

<!-- Conditional Module Loading via Environment Variable -->
<!-- highlight lines: 2, 4, 21, 22, 23, 24 -->
```csharp
// Program.cs — Module registration
var moduleName = Environment.GetEnvironmentVariable("MODULE_NAME") ?? "all";

switch (moduleName.ToLower())
{
    case "identity":
        builder.Services.AddIdentityModule(configuration);
        break;
    case "inventory":
        builder.Services.AddInventoryModule(configuration);
        break;
    case "all":
    default:
        builder.Services.AddIdentityModule(configuration);
        builder.Services.AddInventoryModule(configuration);
        break;
}

// ModuleControllerFeatureProvider filters controllers per module
builder.Services.AddControllers()
    .ConfigureApplicationPartManager(manager =>
        manager.FeatureProviders.Add(
            new ModuleControllerFeatureProvider(moduleName)));
```

## أنماط النشر

| وضع Monolith (النظام المتجانس) |  |
| --- | --- |
| ✅ MODULE_NAME=all (all modules in one process) |  MODULE_NAME=identity (one module per process) |
| ✅ Single database connection string |  Per-module database |
| ✅ No YARP gateway needed |  YARP gateway routes to each service |
| ✅ Simpler deployment (1 process) |  Independent scaling per module |
| ✅ Shared appsettings.json |  Per-service configuration |
| ✅ Direct method calls between modules |  HTTP/gRPC between services |

## النشر في IIS

### Step 1: 

تشغيل أمر dotnet publish لنشر الملفات.

### Step 2: 

تعيين مسار الملفات الصادرة.

### Step 3: 

عبر متغيرات البيئة لـ MODULE_NAME والاتصال.

### Step 4: 

استخدام No Managed Code للحصول على الأداء الأفضل.

## تكوين Kestrel

<!-- Kestrel Production Configuration -->
```json
{
  "Kestrel": {
    "Endpoints": {
      "Https": {
        "Url": "https://0.0.0.0:7001",
        "Certificate": {
          "Path": "/certs/scripe.pfx",
          "Password": "cert-password"
        }
      },
      "Http": {
        "Url": "http://0.0.0.0:5001"
      }
    },
    "Limits": {
      "MaxConcurrentConnections": 100,
      "MaxRequestBodySize": 10485760,
      "RequestHeadersTimeout": "00:00:30"
    }
  }
}
```

> [!NOTE]
> تستمع كل واجهة إلى منفذ مخصص عبر البوابة.

---

## See Also

- [حقن التبعيات (Dependency Injection)](../../technical-docs/02-architecture)
- [بنية الواجهة الخلفية](../../technical-docs/02-architecture)
- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)



---

# فحوصات الصحة ومسبارات Kubernetes

نقاط نهاية صحة مؤسسية لمسبارات الاستمرارية والجاهزية والبدء في Kubernetes مع 6 فحوصات مستقلة تغطي قاعدة البيانات وRedis وSMTP والتخزين والبدء وصحة الوحدات.

توفر SCRIPE 5 نقاط نهاية صحية مصممة لتنسيق Kubernetes وتكامل موازنات التحميل ومراقبة العمليات. تتحقق كل نقطة نهاية من تبعيات البنية التحتية المحددة وتُعيد استجابات JSON منظمة. يستخدم النظام بنية قائمة على العلامات حيث يتم تعليم كل فحص بعلامات محددة وتقوم نقاط النهاية بالتصفية حسب العلامات.

## بنية نقاط نهاية الصحة

**Health Check Endpoint Architecture**

```mermaid
graph LR
    lb(["Load Balancer / K8s"])
    live(["/health/live"])
    %% live: Always 200
    startup(["/health/startup"])
    %% startup: DB migration + seed
    ready{{"/health/ready"}}
    %% ready: DB + Redis + Modules
    health["/health"]
    %% health: All checks (auth)
    deep["/health/deep"]
    %% deep: Full diagnostic (auth)
    lb --> live
    lb --> startup
    lb --> ready
    lb --> health
    lb --> deep
```

## نقاط نهاية الصحة

| Endpoint | Auth | Tag Filter | Checks Included | Use Case |
| --- | --- | --- | --- | --- |
| /health/live | None | Predicate = false (no checks) | None — always 200 if process is alive | K8s liveness probe — if this fails, K8s kills and restarts the pod |
| /health/startup | None | startup | Database (migrated?), Startup seed verification | K8s startup probe — has the app finished initializing? Allows up to 5 minutes |
| /health/ready | None | ready | Database, Redis, Module health (in-process or HTTP) | K8s readiness probe — if this fails, K8s removes pod from load balancer endpoints |
| /health | Bearer JWT | All (Predicate = true) | Database, Redis, SMTP, Storage, Startup, Modules | Admin health dashboard — detailed JSON response with durations and exceptions |
| /health/deep | Bearer JWT | deep | Database, Redis, SMTP, Storage, Modules | Full diagnostic for operations teams — includes exception details and data payloads |

## فحوصات الصحة الفردية

يتحقق كل فحص من تبعية بنية تحتية محددة. تعمل الفحوصات بالتوازي لتقليل زمن الاستجابة. تُعيد الفحوصات الفاشلة معلومات خطأ مفصلة دون تسريب سلاسل الاتصال الحساسة. حالة الفشل قابلة للتكوين — فشل قاعدة البيانات والبدء يُعيد Unhealthy بينما Redis وSMTP والتخزين يُعيد Degraded.

| Check | Tags | Failure Status | What It Validates | Failure Behavior |
| --- | --- | --- | --- | --- |
| DatabaseHealthCheck | db, ready, startup, deep | Unhealthy | SQL connectivity via SELECT 1 query (supports SqlServer, Oracle, PostgreSql) | Returns Unhealthy — no traffic is routed to this instance |
| RedisHealthCheck | cache, ready, deep | Degraded | Redis PING/PONG roundtrip (skips if Redis is not configured) | Returns Degraded — app falls back to in-memory cache automatically |
| SmtpHealthCheck | smtp, deep | Degraded | TCP socket connection to configured SMTP server and port | Returns Degraded — email sending disabled but app continues |
| StorageHealthCheck | storage, deep | Degraded | Blob storage provider write/read test file cycle | Returns Degraded — file uploads disabled but app continues |
| StartupHealthCheck | startup | Unhealthy | Verifies EF migrations are applied + seed data (SuperAdmin, default roles) exists | Returns Unhealthy during startup, Healthy once migration + seed complete |
| ModuleHealthCheck | modules, ready, deep | Degraded | Monolith: checks in-process module registration. Microservices: HTTP call to each service health endpoint | Returns Degraded if one or more modules are unreachable |

## تسجيل فحوصات الصحة

تُسجل فحوصات الصحة مركزيًا في HealthCheckExtensions.cs مع علامات صريحة وحالات فشل. تحدد العلامات أي نقطة نهاية تتضمن كل فحص. التصميم القائم على العلامات يعني أن إضافة فحص جديد يتطلب تغيير سطر واحد فقط.

<!-- HealthCheckExtensions.cs — Check Registration -->
```csharp
services.AddHealthChecks()
    // Database (primary dependency — Unhealthy = kill pod)
    .AddCheck<DatabaseHealthCheck>("database",
        HealthStatus.Unhealthy,
        tags: ["db", "ready", "startup", "deep"])
    // Redis (conditional — Degraded = keep pod, use fallback)
    .AddCheck<RedisHealthCheck>("redis",
        HealthStatus.Degraded,
        tags: ["cache", "ready", "deep"])
    // SMTP (email sending)
    .AddCheck<SmtpHealthCheck>("smtp",
        HealthStatus.Degraded,
        tags: ["smtp", "deep"])
    // Blob Storage (file uploads)
    .AddCheck<StorageHealthCheck>("storage",
        HealthStatus.Degraded,
        tags: ["storage", "deep"])
    // Startup (DB migrated + seed data present)
    .AddCheck<StartupHealthCheck>("startup",
        HealthStatus.Unhealthy,
        tags: ["startup"])
    // Module Health (monolith: in-process / microservice: HTTP)
    .AddCheck<ModuleHealthCheck>("modules",
        HealthStatus.Degraded,
        tags: ["modules", "ready", "deep"]);
```

## تكوين مسبارات Kubernetes

تتوافق نقاط نهاية الصحة مباشرة مع أنواع مسبارات Kubernetes. يسمح مسبار البدء بما يصل إلى 5 دقائق (30 فشل × 10 ثوانٍ) لترحيل قاعدة البيانات عند النشر الأول. مسبار الجاهزية يبوّب توجيه حركة المرور — إذا فشلت قاعدة البيانات أو Redis يزيل K8s الجراب من نقاط نهاية موازن التحميل.

<!-- Kubernetes Deployment — Health Probes -->
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: scripe-api
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: scripe
          image: scripe-api:latest
          ports:
            - containerPort: 5001
          # STARTUP: Allow up to 5 minutes for DB migration on first deploy
          startupProbe:
            httpGet:
              path: /health/startup
              port: 5001
            failureThreshold: 30    # 30 × 10s = 5 minutes max
            periodSeconds: 10
          # LIVENESS: Is the process alive? If not, K8s kills the pod
          livenessProbe:
            httpGet:
              path: /health/live
              port: 5001
            initialDelaySeconds: 5
            periodSeconds: 15
            timeoutSeconds: 3
            failureThreshold: 3
          # READINESS: Can this pod handle traffic? If not, remove from LB
          readinessProbe:
            httpGet:
              path: /health/ready
              port: 5001
            initialDelaySeconds: 10
            periodSeconds: 10
            timeoutSeconds: 5
            failureThreshold: 3
```

## فحص صحة Docker Compose

لنشر Docker Compose، قم بتكوين فحوصات الصحة على تعريف الخدمة. استخدم /health/live للاستمرارية الأساسية و/health/ready للجاهزية. اضبط start_period للسماح بوقت لترحيل قاعدة البيانات. في وضع الخدمات المصغرة كل خدمة وحدة تحصل على فحص صحة خاص بها.

<!-- docker-compose.yml — Health Check Configuration -->
```yaml
services:
  scripe-api:
    image: scripe-api:latest
    ports:
      - "5001:5001"
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5001/health/live || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 60s    # Wait for DB migration before checking
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started

  # Monolith mode: single service with all modules
  # Microservice mode: one service per module with MODULE_NAME env var
  scripe-identity:
    image: scripe-api:latest
    environment:
      - MODULE_NAME=Identity
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:5001/health/ready || exit 1"]
      interval: 30s
      timeout: 5s
      retries: 3
```

## تنسيق الاستجابة

تدعم SCRIPE تنسيقين للاستجابة حسب نقطة النهاية. نقاط النهاية العامة تُعيد JSON مختصر مع الحالة والمدة وأسماء الفحوصات. نقاط النهاية المصادق عليها تُعيد استجابة مفصلة تتضمن مدد كل فحص والعلامات وبيانات الحمولة وتفاصيل الاستثناءات.

<!-- Minimal Response — /health/live, /health/startup, /health/ready -->
```json
{
  "status": "Healthy",
  "duration": 23.4567,
  "checks": [
    {
      "name": "database",
      "status": "Healthy",
      "description": null
    },
    {
      "name": "redis",
      "status": "Healthy",
      "description": "Redis not configured (using in-memory cache)"
    }
  ]
}
```

<!-- Detailed Response — /health, /health/deep (authenticated) -->
```json
{
  "status": "Healthy",
  "duration_ms": 45.789,
  "timestamp": "2026-04-06T21:00:00Z",
  "checks": [
    {
      "name": "database",
      "status": "Healthy",
      "description": "SQL Server connected",
      "duration_ms": 12.34,
      "tags": ["db", "ready", "startup", "deep"],
      "data": null,
      "exception": null
    },
    {
      "name": "smtp",
      "status": "Degraded",
      "description": "SMTP server unreachable",
      "duration_ms": 5000.0,
      "tags": ["smtp", "deep"],
      "data": { "host": "smtp.example.com", "port": "587" },
      "exception": {
        "type": "SocketException",
        "message": "Connection refused"
      }
    }
  ]
}
```

## دليل خاص بالبيئة

| Environment | Recommended Endpoints | Configuration Notes |
| --- | --- | --- |
| Development (local) | /health/live, /health/ready | Run without Redis/SMTP — checks return Degraded but app works. Use in-memory cache fallback. |
| Docker Compose | /health/live (healthcheck), /health/ready | Set start_period: 60s to allow migrations. Use depends_on with service_healthy condition. |
| Kubernetes | /health/live, /health/startup, /health/ready | Use all 3 probes. startupProbe with 30 × 10s = 5 min for migration. readinessProbe gates traffic. |
| IIS (Windows Server) | /health, /health/deep | No K8s probes needed. Use /health for load balancer health check and /health/deep for SCOM/monitoring. |
| Production (any) | All 5 endpoints | Wire /health and /health/deep to Grafana for monitoring dashboards. Set up alerts on Unhealthy status. |

> [!TIP]
> لنشر IIS: قم بتكوين مسبار صحة Application Request Routing (ARR) لاستخدام /health/ready كعنوان فحص الصحة. لخدمة تطبيقات Azure: قم بتكوين ميزة فحص الصحة في الإعدادات العامة مع مسار /health/ready.

---

## See Also

- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)
- [البوابة والنشر (Gateway & Deployment)](../../technical-docs/07-infrastructure)
- [المراقبة وقابلية الملاحظة](../../technical-docs/07-infrastructure)



---

# المراقبة وقابلية الملاحظة

تتبع موزع عبر OpenTelemetry ومقاييس Prometheus وتسجيل مركزي عبر Grafana Loki وتصور التتبع عبر Jaeger مع قواعد تنبيه جاهزة.

تُنفذ SCRIPE مكدس مراقبة كامل مبني على معايير مفتوحة: OpenTelemetry للتتبع الموزع وPrometheus لجمع المقاييس وGrafana Loki للتسجيل المركزي وJaeger لتصور التتبع. يتم تتبع كل معالج AstraFlow mediator تلقائيًا. المكدس بالكامل اختياري — في بيئة التطوير يمكنك التشغيل مع إخراج وحدة التحكم فقط وبدون تبعيات خارجية.

## بنية مكدس المراقبة

**SCRIPE Observability Stack**

```mermaid
graph TD
    app(["SCRIPE Backend"])
    %% app: OpenTelemetry SDK
    metrics(["Prometheus"])
    %% metrics: Scrapes /metrics
    traces(["Jaeger"])
    %% traces: OTLP gRPC :4317
    logs{{"Loki"}}
    %% logs: Serilog push API
    grafana["Grafana"]
    %% grafana: Unified dashboards
    app --> metrics
    app --> traces
    app --> logs
    metrics --> grafana
    traces --> grafana
    logs --> grafana
```

## التتبع الموزع (OpenTelemetry)

ينشئ TracingBehavior نطاقًا لكل معالج أوامر واستعلامات مع اكتشاف تلقائي لاسم الوحدة ونوع الطلب وقياسات المدة. يتم تسجيل الأخطاء تلقائيًا مع تفاصيل الاستثناء. تتدفق التتبعات إلى Jaeger عبر بروتوكول OTLP gRPC عبر المنفذ 4317.

<!-- TracingBehavior.cs — AstraFlow mediator Pipeline Tracing -->
```csharp
/// <summary>
/// Creates an OpenTelemetry span for every SCRIPE request handler.
/// Auto-detects the module from the handler's namespace.
/// Pipeline order: Exception → Validation → Auth → FeatureCheck →
///                 Cache → TRACING → Audit → Handler
/// </summary>
public class TracingBehavior<TRequest, TResponse>
    : IPipelineBehavior<TRequest, TResponse>
{
    private static readonly ActivitySource Source = new("SCRIPE.Mediator");

    public async Task<TResponse> Handle(
        TRequest request, RequestHandlerDelegate<TResponse> next,
        CancellationToken ct)
    {
        var requestName = typeof(TRequest).Name;
        var kind = requestName.EndsWith("Query")
            ? "Query" : "Command";
        var module = DetectModule(typeof(TRequest).Namespace);

        using var activity = Source.StartActivity(
            $"AstraFlow mediator {kind}: {requestName}",
            ActivityKind.Internal);

        activity?.SetTag("astraflow.request_type", requestName);
        activity?.SetTag("astraflow.kind", kind);
        activity?.SetTag("astraflow.module", module);

        try
        {
            var response = await next();
            activity?.SetStatus(ActivityStatusCode.Ok);
            return response;
        }
        catch (Exception ex)
        {
            activity?.SetStatus(ActivityStatusCode.Error, ex.Message);
            activity?.RecordException(ex);
            throw;
        }
    }
}
```

| Span Tag | Example Value | Purpose |
| --- | --- | --- |
| astraflow.request_type | GetAdminsQuery | Identify the handler being executed |
| astraflow.kind | Query / Command | Distinguish read vs write operations |
| astraflow.module | Identity / Entitlements | Filter traces by module in Jaeger UI |
| astraflow.duration_ms | 45 | Performance profiling and SLA monitoring |
| otel.status_code | OK / ERROR | Error attribution and alert triggering |

## مقاييس Prometheus

تعرض نقطة النهاية /metrics مقاييس OpenTelemetry بتنسيق نصي. يكشط Prometheus هذه النقطة كل 15 ثانية لجمع مدد طلبات HTTP والطلبات النشطة وجمع القمامة ووقت المعالج والذاكرة العاملة. في وضع الوحدة الواحدة هدف واحد يكفي. في وضع الخدمات المصغرة يجب تكوين مهمة كشط لكل خدمة.

<!-- prometheus.yml — Scrape Configuration -->
```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

# Load alert rules
rule_files:
  - /etc/prometheus/alerts/*.yml

scrape_configs:
  # ── Monolith Mode (single target) ──
  - job_name: 'scripe-backend'
    static_configs:
      - targets: ['host.docker.internal:5001']
    metrics_path: '/metrics'
    scrape_interval: 15s

  # ── Microservice Mode (one target per module) ──
  # Uncomment and configure per deployed module:
  # - job_name: 'scripe-identity'
  #   static_configs:
  #     - targets: ['identity-service:5001']
  # - job_name: 'scripe-entitlements'
  #   static_configs:
  #     - targets: ['entitlements-service:5004']
  # - job_name: 'scripe-gateway'
  #   static_configs:
  #     - targets: ['gateway-service:5010']
```

| Metric | Type | Description |
| --- | --- | --- |
| http_server_request_duration_seconds | Histogram | HTTP request duration broken down by method, path, and status code |
| http_server_active_requests | Gauge | Number of HTTP requests currently being processed |
| dotnet_gc_collections_total | Counter | GC collection count by generation (0, 1, 2) |
| process_cpu_seconds_total | Counter | Total CPU time consumed by the process |
| process_working_set_bytes | Gauge | Current working set memory in bytes |

## التسجيل المركزي (Serilog + Loki)

يُثري Serilog كل سجل باسم الجهاز والبيئة ومعرف الارتباط ومعرف المستأجر وعلامة الوحدة. عند تكوين Loki (تعيين Loki:Url) يتم دفع السجلات في الوقت الفعلي. عندما يكون Loki:Url فارغًا يرجع التسجيل إلى وحدة التحكم فقط — وهذا هو الإعداد الافتراضي في بيئة التطوير.

<!-- ServiceExtensions.cs — Serilog + Loki Configuration -->
```csharp
builder.Host.UseSerilog((context, loggerConfig) =>
{
    loggerConfig
        .ReadFrom.Configuration(context.Configuration)
        .Enrich.FromLogContext()
        .Enrich.WithMachineName()
        .Enrich.WithEnvironmentName()
        .Enrich.WithProperty("Application", "SCRIPE");

    // Loki sink — opt-in via configuration
    // Leave Loki:Url empty in dev to disable (logs go to console only)
    // Set Loki:Url in staging/production to enable centralized logging
    var lokiUrl = context.Configuration["Loki:Url"];
    if (!string.IsNullOrEmpty(lokiUrl))
    {
        loggerConfig.WriteTo.GrafanaLoki(lokiUrl,
            labels: [
                new LokiLabel { Key = "app", Value = "scripe" },
                new LokiLabel { Key = "environment",
                    Value = context.HostingEnvironment.EnvironmentName },
            ],
            propertiesAsLabels: [
                "Application", "CorrelationId",
                "TenantId", "ModuleTag"
            ]);
    }
});
```

| Enrichment | Source | Purpose |
| --- | --- | --- |
| MachineName | System.Environment | Identify which server/container/pod emitted the log |
| EnvironmentName | ASPNETCORE_ENVIRONMENT | Distinguish Development/Staging/Production logs |
| CorrelationId | X-Correlation-ID header | Trace a single request across ALL log entries and services |
| TenantId | JWT claims (auto-extracted) | Filter logs by tenant in multi-tenant deployment |
| ModuleTag | Auto-detected from endpoint/namespace | Filter logs by module (Identity, Entitlements, Products, etc.) |
| Application | Static enrichment | Fixed label 'SCRIPE' — distinguish from other apps in shared Loki |

## قواعد التنبيه

قواعد تنبيه Prometheus مُعدة مسبقًا تكتشف الحالات الحرجة والتحذيرية. التنبيهات الحرجة تنطلق فورًا عند معدلات خطأ عالية وانقطاع قاعدة البيانات وتأخر شديد. تُخزن قواعد التنبيه في infrastructure/monitoring/prometheus/alerts/ ويتم تحميلها تلقائيًا.

| Alert | Severity | Condition | Action |
| --- | --- | --- | --- |
| HighErrorRate | Critical | >5% of requests return 5xx for 5 minutes | Page on-call engineer immediately |
| DatabaseDown | Critical | Health check fails for 1 minute | Auto-failover if configured, otherwise escalate |
| HighP99Latency | Critical | P99 response time >5s for 10 minutes | Scale up pods or investigate slow queries |
| ServiceDown | Critical | No metrics received for 2 minutes | Restart container, check deployment |
| HighP95Latency | Warning | P95 response time >2s for 5 minutes | Monitor trend, investigate if persists |
| AuthSpikeAnomaly | Warning | >50 auth failures in 5 minutes | Check for brute force attack, verify IP blocking |
| HighMemoryUsage | Warning | >85% memory utilization for 10 minutes | Investigate memory leak, check GC metrics |
| HighCPUUsage | Warning | >90% CPU usage for 5 minutes | Scale horizontally, profile hot paths |
| DiskSpaceLow | Warning | <10% free disk space | Clean old logs/snapshots, extend volume |

## مكدس المراقبة عبر Docker

ملف Docker Compose مُسبق البناء (infrastructure/monitoring/docker-compose.monitoring.yml) يُشغل مكدس المراقبة الكامل: Prometheus v3.2.1 وGrafana v11.5.2 وLoki v3.4.2 وJaeger v2.4.0. جميع مصادر البيانات ولوحات المعلومات وقواعد التنبيه مُوزعة تلقائيًا. Grafana يعمل على المنفذ 3001 لتجنب التعارض مع خادم Next.js.

<!-- Start Monitoring Stack -->
```bash
# Start the full monitoring stack (from SCRIPE root directory)
docker compose -f infrastructure/monitoring/docker-compose.monitoring.yml up -d

# ═══════════════════════════════════════════════════════════
# Access Points:
# ═══════════════════════════════════════════════════════════
# Grafana:    http://localhost:3001  (admin / scripe-admin)
# Prometheus: http://localhost:9090  (metrics store + alerts)
# Jaeger:     http://localhost:16686 (distributed tracing UI)
# Loki:       http://localhost:3100  (log aggregation API only)
#
# Your app exposes:
#   /metrics  → Prometheus scrapes this every 15s
#   OTLP :4317 → Jaeger receives traces via gRPC
#   Serilog   → Pushes logs to Loki (when Loki:Url is set)
# ═══════════════════════════════════════════════════════════

# Verify everything is running
docker ps --filter name=scripe- --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# View Prometheus targets (should show "UP")
curl http://localhost:9090/api/v1/targets | jq '.data.activeTargets[].health'

# Stop the monitoring stack
docker compose -f infrastructure/monitoring/docker-compose.monitoring.yml down
```

## تكوين المراقبة

<!-- appsettings.Development.json — Development (Console only) -->
```json
{
  "Observability": {
    "ExporterType": "Console",
    "ServiceName": "SCRIPE-Dev",
    "OtlpEndpoint": "http://localhost:4317",
    "TraceSampleRatio": 1.0,
    "EnablePrometheus": true,
    "Enabled": true
  },
  "Loki": {
    "Url": ""
  }
}
```

<!-- appsettings.Production.json — Production (Full stack) -->
```json
{
  "Observability": {
    "ExporterType": "Otlp",
    "ServiceName": "SCRIPE-Production",
    "OtlpEndpoint": "http://jaeger:4317",
    "TraceSampleRatio": 0.1,
    "EnablePrometheus": true,
    "Enabled": true
  },
  "Loki": {
    "Url": "http://loki:3100"
  }
}
```

| Environment | ExporterType | TraceSampleRatio | Loki:Url | Notes |
| --- | --- | --- | --- | --- |
| Development | Console | 1.0 (100%) | Empty (disabled) | All traces to console, no external deps needed |
| Docker Compose (local) | Otlp | 1.0 (100%) | http://loki:3100 | Full stack via monitoring compose, 100% sampling |
| Staging | Otlp | 0.5 (50%) | http://loki:3100 | Half traces sampled, validates production config |
| Production | Otlp | 0.1 (10%) | http://loki:3100 | 10% sampling to reduce overhead, all logs still pushed |
| IIS (Windows) | Otlp | 0.1 (10%) | http://loki-server:3100 | Point to your Grafana stack server hostname |

> [!WARNING]
> في الإنتاج: اضبط TraceSampleRatio على 0.1 (أخذ عينات 10%) لتقليل الحمل، غيّر كلمة مرور Grafana الافتراضية (admin/scripe-admin)، قيّد الوصول إلى /metrics عبر قائمة IP المسموح بها، لا تعرض منافذ المراقبة (9090، 3001، 16686) للإنترنت العام، وكوّن استبقاء تخزين Prometheus (افتراضي: 30 يومًا، 10GB).

---

## See Also

- [فحوصات الصحة ومسبارات Kubernetes](../../technical-docs/07-infrastructure)
- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)
- [سجل المراجعة المؤسسي](../../technical-docs/07-infrastructure)



---

# سجل المراجعة المؤسسي

تسجيل مراجعة كامل مع 23 حقل كيان واكتشاف تلقائي للوحدة وتتبع الارتباط وبث فوري عبر SignalR وأكثر من 45 نوع حدث عبر 13 فئة.

يلتقط سجل المراجعة المؤسسي في SCRIPE كل إجراء مهم عبر المنصة — من أحداث المصادقة وتغييرات الكيانات إلى تعديلات الصلاحيات والحوادث الأمنية وإنفاذ نظام الحماية. يسجل كل إدخال 23 حقلاً بما في ذلك معرف الارتباط ومعرف المستأجر وعلامة الوحدة وعنوان IP ووكيل المستخدم للتحليل الجنائي.

## بنية سجل المراجعة

**Audit Trail Data Flow**

```mermaid
graph LR
    action(["User Action"])
    middleware(["RequestLoggingMiddleware"])
    %% middleware: HTTP request capture
    interceptor(["AuditableEntityInterceptor"])
    %% interceptor: Entity change tracking
    service{{"AuditService"}}
    %% service: Common audit handler
    db(["AuditLogs Table"])
    %% db: Persistent storage
    signalr["SignalR Hub"]
    %% signalr: Real-time broadcast
    action --> middleware
    middleware --> service
    interceptor --> service
    service --> db
    service --> signalr
```

## مخطط كيان AuditLog (23 حقلاً)

يلتقط كيان AuditLog سياقًا شاملاً لكل حدث قابل للمراجعة. تُخزن القيم القديمة والجديدة كلقطات JSON للتاريخ الكامل والامتثال التنظيمي. يتضمن الكيان بيانات جنائية (IpAddress وUserAgent) وبيانات تشغيلية وصفية (DurationMs وStatusCode وMetadata).

| Column | Type | Nullable | Purpose |
| --- | --- | --- | --- |
| Id | Guid | No | Unique audit entry identifier (auto-generated) |
| EventType | string(50) | No | Event classification — see Event Types table below |
| HttpMethod | string(10) | Yes | HTTP verb (GET, POST, PUT, DELETE) |
| Endpoint | string(500) | Yes | API path that was called (e.g., /api/admins/123) |
| EntityType | string(100) | Yes | Entity affected (Admin, Role, Tenant, Edition, etc.) |
| EntityId | string(100) | Yes | Encrypted entity ID (AES-256 encrypted) |
| OldValues | JSON (nvarchar max) | Yes | Previous state snapshot — stored for update/delete operations |
| NewValues | JSON (nvarchar max) | Yes | New state snapshot — stored for create/update operations |
| ChangedProperties | string(1000) | Yes | Comma-separated list of changed field names |
| UserId | Guid | Yes | Who performed the action (null for anonymous/system) |
| TenantId | Guid | Yes | Tenant context — used for scoping in tenant dashboards |
| Username | string(100) | Yes | Display name of the user who performed the action |
| IsAdmin | bool | No | Whether the user is an admin (for client-user distinction) |
| IpAddress | string(50) | Yes | Client IP address (IPv4 or IPv6) |
| UserAgent | string(500) | Yes | Browser/device user agent string |
| CorrelationId | string(50) | Yes | Links all audit entries from the same HTTP request |
| ModuleTag | string(50) | Yes | Auto-detected module (Identity, Entitlements, System, etc.) |
| StatusCode | int | Yes | HTTP response status code (200, 400, 401, 403, 500, etc.) |
| DurationMs | long | Yes | Request processing time in milliseconds |
| IsSuccess | bool | No | Whether the operation succeeded (default: true) |
| ErrorMessage | string(max) | Yes | Error details if operation failed |
| Metadata | JSON (nvarchar max) | Yes | Additional context data as JSON (e.g., batch counts, custom data) |
| Timestamp | DateTime | No | UTC timestamp of the event (default: DateTime.UtcNow) |

## الاكتشاف التلقائي للوحدة

تحدد خدمة المراجعة تلقائيًا الوحدة التي أنشأت كل حدث مراجعة باستخدام سلسلة اكتشاف ذات 3 أولويات: (1) تعيين ثابت لنوع الحدث لأحداث المصادقة، (2) تعيين قائم على مسار نقطة النهاية، (3) تعيين قائم على اسم نوع الكيان. الوحدات غير المعروفة تُكتب بأحرف كبيرة تلقائيًا من مقطع URL.

| Detection Source | Example Input | Detected Module | Priority |
| --- | --- | --- | --- |
| Event Type (hardcoded) | Login, LoginFailed, Logout | Identity | Highest — event-based override |
| Endpoint path | /api/admins/123 | Identity | Primary — URL-based detection |
| Endpoint path | /api/roles | Identity | Primary |
| Endpoint path | /api/tenants | Identity | Primary |
| Endpoint path | /api/editions | Entitlements | Primary |
| Endpoint path | /api/features | Entitlements | Primary |
| Endpoint path | /api/subscriptions | Entitlements | Primary |
| Endpoint path | /api/audit-logs | System | Primary |
| Endpoint path | /api/products | Products (auto-capitalized) | Fallback — unknown modules auto-mapped |
| Entity Type name | Admin, Role, Tenant | Identity | Secondary — entity-based detection |
| Entity Type name | Edition, Feature | Entitlements | Secondary |

<!-- AuditService.cs — Module Detection Logic -->
```csharp
private string DetectModule(AuditLog log)
{
    // Priority 1: Event-type hardcoded mapping
    if (log.EventType is AuditEventTypes.Login
        or AuditEventTypes.LoginFailed
        or AuditEventTypes.Logout
        or AuditEventTypes.TokenRefresh)
        return "Identity";

    // Priority 2: Endpoint path-based mapping
    if (!string.IsNullOrEmpty(log.Endpoint))
    {
        var segment = ExtractFirstSegment(log.Endpoint);
        return _endpointModuleMap.GetValueOrDefault(
            segment, Capitalize(segment));
    }

    // Priority 3: Entity type-based mapping
    if (!string.IsNullOrEmpty(log.EntityType))
        return _entityModuleMap.GetValueOrDefault(
            log.EntityType, "System");

    return "System"; // Fallback
}
```

## أنواع أحداث المراجعة (45+)

| Category | Event Types | Description |
| --- | --- | --- |
| Authentication | Login, LoginFailed, Logout, TokenRefresh | User session lifecycle events |
| CRUD Operations | Create, Update, Delete | Entity data mutations with old/new value snapshots |
| Security | AccessDenied, PrivilegeEscalationAttempt, AdminImpersonation | Security-sensitive or blocked actions |
| Password | PasswordChange, PasswordReset, PasswordChanged | Credential management events |
| Account | AccountLocked, AccountUnlocked, AdminStatusChanged | Account state changes |
| 2FA | TwoFactorEnabled, TwoFactorDisabled, TwoFactorVerified, BackupCodeUsed, BackupCodesRegenerated | Multi-factor authentication lifecycle |
| Session | SessionRevoked, AllSessionsRevoked | Session management and forced logout |
| RBAC | RoleAssigned, RoleUnassigned, PermissionGranted, PermissionRevoked, ScopeChanged | Access control changes |
| Tenant | TenantAccess, HierarchyAccess, TenantPermissionsUpdated, BulkTenantCascadeDelete | Tenant hierarchy and cross-tenant operations |
| Bulk Operations | BulkAdminDelete, BulkAdminStatusUpdate | Batch mutations affecting multiple entities |
| Profile | ProfileUpdated | User self-service profile changes |
| Guardian | GuardianAdminDeleteBlocked, GuardianAdminTransferBlocked, GuardianAdminDemoteBlocked, GuardianAdminDeactivateBlocked, GuardianRoleDeleteBlocked, GuardianRolePermissionBlocked, GuardianTenantCreated | Protection system enforcement — prevents destruction of critical resources |
| System | Request, Error | HTTP request logging and unhandled error tracking |

## البث في الوقت الفعلي

تُبث أحداث المراجعة (باستثناء سجلات طلبات HTTP الروتينية لتجنب الإغراق) عبر SignalR إلى العملاء المتصلين. تُحدد الأحداث حسب المستأجر عبر مجموعات خاصة بالمستأجر بينما يتلقى المشرفون العامون جميع الأحداث عبر المجموعة العالمية.

<!-- SignalR Audit Broadcasting -->
```csharp
// Audit events are broadcast to connected dashboards in real-time.
// Routine HTTP request logs (EventType == "Request") are excluded
// to avoid flooding the WebSocket channel.

if (log.EventType != AuditEventTypes.Request)
{
    var dto = MapToSignalRDto(log);

    // 1. Tenant-specific group (tenant admins see their own events)
    if (log.TenantId.HasValue)
    {
        await _hubContext.Clients
            .Group(HubGroupNames.ForTenant(log.TenantId.Value))
            .AuditEvent(dto);
    }

    // 2. Global group (super admins see everything)
    await _hubContext.Clients
        .Group(HubGroupNames.Global)
        .AuditEvent(dto);
}
```

## واجهة برمجة استعلام سجل المراجعة

تدعم نقطة نهاية استعلام سجل المراجعة التصفية الشاملة بـ 12 معاملاً. جميع الفلاتر اختيارية ويمكن دمجها. النتائج مقسمة إلى صفحات (افتراضي: 20 عنصر، حد أقصى: 100) ومرتبة حسب الطابع الزمني تنازليًا.

<!-- AuditLog Query Examples -->
```bash
# Get all audit logs (paginated)
GET /api/audit-logs?page=1&pageSize=20

# Filter by event type
GET /api/audit-logs?eventType=Login&page=1&pageSize=50

# Filter by module
GET /api/audit-logs?moduleTag=Identity

# Filter by date range
GET /api/audit-logs?dateFrom=2026-04-01&dateTo=2026-04-06

# Filter by user
GET /api/audit-logs?userId=<encrypted-id>

# Trace a request (find all logs from one HTTP request)
GET /api/audit-logs?correlationId=abc-123-def

# Combined filters
GET /api/audit-logs?eventType=Create&entityType=Admin&moduleTag=Identity&dateFrom=2026-04-01
```

| Filter Parameter | Type | Description |
| --- | --- | --- |
| eventType | string | Filter by AuditEventType (Login, Create, Update, Delete, etc.) |
| entityType | string | Filter by entity name (Admin, Role, Tenant, Edition) |
| userId | string (encrypted) | Filter by the user who performed the action |
| tenantId | string (encrypted) | Filter by tenant context |
| moduleTag | string | Filter by module (Identity, Entitlements, System) |
| dateFrom | datetime | Start of date range (ISO 8601 format) |
| dateTo | datetime | End of date range (ISO 8601 format) |
| correlationId | string | Trace all entries from a single HTTP request |
| isSuccess | bool | Filter by success/failure status |
| search | string | Full-text search across Endpoint, EntityType, Username |
| page | int | Page number (default: 1) |
| pageSize | int | Items per page (default: 20, max: 100) |

> [!TIP]
> نصيحة احترافية: استخدم CorrelationId لتتبع دورة حياة طلب HTTP واحد بالكامل عبر جميع إدخالات المراجعة. هذا لا يُقدر بثمن في تصحيح الأخطاء والتحقيق في الحوادث.

---

## See Also

- [نظام التدقيق (Audit System)](../../technical-docs/03-features)
- [التدقيق والامتثال](../../technical-docs/04-security)
- [المراقبة وقابلية الملاحظة](../../technical-docs/07-infrastructure)



---

# اختبار الحمل والنسخ الاحتياطي

مجموعات اختبار أداء k6 مع مقاييس مخصصة وعتبات SLA وتكامل خط أنابيب CI/CD واستراتيجية نسخ احتياطي/استعادة كوارث متعددة المزودين مع أوامر استعادة فعلية.

تتضمن SCRIPE سكربتات اختبار حمل k6 مؤسسية تتحقق من اتفاقيات مستوى الخدمة باستخدام مقاييس مخصصة لـ SCRIPE. مع استراتيجية نسخ احتياطي واستعادة كوارث شاملة تغطي SQL Server وOracle وPostgreSQL وRedis — بما في ذلك أوامر الاستعادة الفعلية.

## مجموعات اختبار k6

مجموعتا اختبار k6 جاهزتان تغطيان رحلات المستخدم الحرجة: تدفقات المصادقة (تسجيل الدخول واسترجاع JWT والنقاط المحمية وفحوصات الصحة) وعمليات CRUD (الترقيم والتصفية وسيناريوهات الذروة). كل مجموعة تحدد مراحل تصعيد المستخدمين الافتراضيين ومقاييس مخصصة.

| Test Suite | File | Stages | What It Tests |
| --- | --- | --- | --- |
| Auth Flow | tests/load/auth-flow.js | 2m ramp → 50 VUs × 5m → 1m ramp-down | Login → JWT retrieval → protected endpoints → health check → concurrent sessions |
| CRUD Operations | tests/load/crud-operations.js | 2m ramp → 30 VUs × 5m → 1m ramp-down | Create → Read (paginated) → Update → Delete with spike scenarios |

## عتبات اتفاقية مستوى الخدمة (SLA)

| Metric | Threshold | Description | SLA Impact |
| --- | --- | --- | --- |
| http_req_duration (P95) | < 2000ms | 95% of requests must complete within 2 seconds | Pipeline FAILS if breached |
| http_req_duration (P99) | < 5000ms | 99% of requests must complete within 5 seconds | Pipeline FAILS if breached |
| http_req_failed | < 1% | Less than 1% of requests may return errors | Pipeline FAILS if breached |
| http_req_duration (avg) | < 500ms | Average response time under 500ms | Pipeline FAILS if breached |
| scr_login_duration (P95) | < 3000ms | 95% of login requests complete in 3 seconds | Auth-specific SLA |
| scr_login_fail_rate | < 5% | Less than 5% of login attempts may fail | Auth reliability SLA |

## سكربت اختبار تدفق المصادقة

يحاكي اختبار auth-flow.js أنماط مصادقة المستخدم الواقعية: تسجيل الدخول بالاعتمادات والوصول إلى نقطة محمية باستخدام رمز JWT والتحقق من نقطة فحص الصحة. المقاييس المخصصة (scr_login_duration وscr_login_fail_rate) تتتبع اتفاقيات SLA الخاصة بالمصادقة بشكل مستقل.

<!-- tests/load/auth-flow.js — Key Sections -->
```javascript
import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// ── Custom Metrics (visible in k6 output + Grafana) ──
const loginDuration = new Trend('scr_login_duration', true);
const loginFailRate = new Rate('scr_login_fail_rate');
const tokenRefreshDuration = new Trend('scr_token_refresh_duration', true);

// ── Environment Configuration ──
const BASE_URL = __ENV.BASE_URL || 'http://localhost:5001';
const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'superadmin@scripe.org';
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || 'P@ssw0rd';

export const options = {
  stages: [
    { duration: '2m', target: 50 },   // Ramp up to 50 concurrent users
    { duration: '5m', target: 50 },   // Sustain load for 5 minutes
    { duration: '1m', target: 0 },    // Ramp down gracefully
  ],
  thresholds: {
    'http_req_duration': ['p(95)<2000', 'p(99)<5000'],
    'scr_login_duration': ['p(95)<3000'],
    'scr_login_fail_rate': ['rate<0.05'],
    'http_req_failed': ['rate<0.01'],
  },
};

// Test Flow: Login → Protected Endpoint → Health Check
export default function () {
  group('1. Login', () => { /* POST /api/auth/login */ });
  group('2. Access Protected Endpoint', () => { /* GET /api/admins/current */ });
  group('3. Health Check', () => { /* GET /health/ready */ });
  sleep(Math.random() * 2 + 1); // Random 1-3s think time
}
```

## تشغيل اختبارات الحمل

<!-- Running k6 Load Tests -->
```bash
# ═══════════════════════════════════════════════════════════
# INSTALL k6
# ═══════════════════════════════════════════════════════════
# Windows:  winget install k6  (or choco install k6)
# macOS:    brew install k6
# Linux:    sudo apt install k6
# Docker:   docker run --rm -i grafana/k6 run - <script.js

# ═══════════════════════════════════════════════════════════
# DEVELOPMENT (local backend)
# ═══════════════════════════════════════════════════════════
# Start your backend first: dotnet run (or scripe dev backend)
k6 run tests/load/auth-flow.js
k6 run tests/load/crud-operations.js

# ═══════════════════════════════════════════════════════════
# DOCKER COMPOSE (containerized backend)
# ═══════════════════════════════════════════════════════════
k6 run tests/load/auth-flow.js \
  --env BASE_URL=http://host.docker.internal:5001

# ═══════════════════════════════════════════════════════════
# STAGING / PRODUCTION (remote server)
# ═══════════════════════════════════════════════════════════
k6 run tests/load/auth-flow.js \
  --env BASE_URL=https://api.staging.scripe.org \
  --env ADMIN_EMAIL=staging-admin@scripe.org \
  --env ADMIN_PASSWORD=StrongP@ss123

# ═══════════════════════════════════════════════════════════
# CUSTOM PARAMETERS
# ═══════════════════════════════════════════════════════════
# Override VUs and duration for quick smoke tests
k6 run tests/load/auth-flow.js -u 10 --duration 30s

# Heavy load test (100 concurrent users, 10 minutes)
k6 run tests/load/auth-flow.js -u 100 --duration 10m

# Output to JSON for CI/CD analysis
k6 run tests/load/auth-flow.js --out json=results.json

# Output to Prometheus for Grafana dashboards
k6 run tests/load/auth-flow.js \
  --out experimental-prometheus-rw \
  --env K6_PROMETHEUS_RW_SERVER_URL=http://localhost:9090/api/v1/write
```

## تكامل CI/CD

يتكامل k6 مع GitHub Actions وGitLab CI وAzure Pipelines. تعمل الاختبارات ضد نسخة حاوية من الخلفية مع انتظار جاهزية الصحة قبل التنفيذ. يفشل خط الأنابيب تلقائيًا إذا تم تجاوز أي عتبة SLA. يتم رفع النتائج كمرفقات لتحليل الاتجاهات.

<!-- GitHub Actions — Load Test Job -->
```yaml
name: Load Tests
on:
  schedule:
    - cron: '0 3 * * 1'    # Every Monday at 3 AM
  workflow_dispatch:         # Manual trigger

jobs:
  load-test:
    runs-on: ubuntu-latest
    services:
      api:
        image: scripe-api:latest
        ports: ['5001:5001']
        env:
          ASPNETCORE_ENVIRONMENT: Staging
          Database__Provider: SqlServer
          Database__ConnectionString: ${{ secrets.TEST_DB_CONNECTION }}
    steps:
      - uses: actions/checkout@v4

      - name: Wait for API readiness
        run: |
          for i in {1..30}; do
            curl -sf http://localhost:5001/health/ready && break
            sleep 5
          done

      - name: Run Auth Flow Test
        uses: grafana/k6-action@v0.3.1
        with:
          filename: tests/load/auth-flow.js
          flags: >-
            --env BASE_URL=http://localhost:5001
            --env ADMIN_EMAIL=${{ secrets.TEST_ADMIN_EMAIL }}
            --env ADMIN_PASSWORD=${{ secrets.TEST_ADMIN_PASSWORD }}
            --out json=auth-results.json

      - name: Run CRUD Operations Test
        uses: grafana/k6-action@v0.3.1
        with:
          filename: tests/load/crud-operations.js
          flags: >-
            --env BASE_URL=http://localhost:5001
            --env ADMIN_EMAIL=${{ secrets.TEST_ADMIN_EMAIL }}
            --env ADMIN_PASSWORD=${{ secrets.TEST_ADMIN_PASSWORD }}

      - name: Upload Results
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: k6-results
          path: auth-results.json
```

## النسخ الاحتياطي واستعادة الكوارث

تدعم SCRIPE استراتيجيات نسخ احتياطي متعددة المزودين مع أدوات وتكرارات وأوامر استعادة مخصصة لكل محرك قاعدة بيانات. سجلات المراجعة لها نسخ احتياطي منفصل مع فترة احتفاظ ممتدة للامتثال.

| Component | Strategy | Frequency | Retention | Recovery Tool |
| --- | --- | --- | --- | --- |
| SQL Server | Full + Differential + Transaction Log | Daily / Hourly / 15min | 30 days | SSMS Restore or T-SQL RESTORE DATABASE |
| Oracle | RMAN Full + Incremental + Archive Log | Weekly / Daily / Continuous | 30 days | RMAN RECOVER + RESTORE |
| PostgreSQL | pg_dump + WAL archiving | Daily + Continuous | 30 days | pg_restore + Point-in-Time Recovery |
| Redis | RDB snapshots + AOF persistence | Hourly + Real-time | 7 days | redis-cli --rdb / AOF replay |
| File Storage | Cloud provider snapshots or rsync | Daily | 90 days | Cloud console restore or rsync reverse |
| Audit Logs | Separate backup (compliance requirement) | Daily | 1 year minimum | SQL restore to read-only replica |

<!-- Backup & Recovery Commands -->
```bash
# ═══════════════════════════════════════════════════════════
# SQL SERVER BACKUP (Windows / Docker)
# ═══════════════════════════════════════════════════════════
# Full backup
sqlcmd -S localhost -U sa -P 'YourPassword' -Q \
  "BACKUP DATABASE Scripe TO DISK='/backups/scr_full.bak'"

# Point-in-time restore
sqlcmd -S localhost -U sa -P 'YourPassword' -Q \
  "RESTORE DATABASE Scripe FROM DISK='/backups/scr_full.bak' \
   WITH STOPAT='2026-04-06T20:00:00'"

# ═══════════════════════════════════════════════════════════
# POSTGRESQL BACKUP (Linux / Docker)
# ═══════════════════════════════════════════════════════════
# Full dump
pg_dump -h localhost -U scripe -d scr_db -F c > scr_backup.dump

# Restore
pg_restore -h localhost -U scripe -d scr_db scr_backup.dump

# ═══════════════════════════════════════════════════════════
# REDIS BACKUP
# ═══════════════════════════════════════════════════════════
# Trigger RDB snapshot
redis-cli BGSAVE

# Copy RDB file
cp /var/lib/redis/dump.rdb /backups/redis_$(date +%Y%m%d).rdb
```

> [!WARNING]
> تحذير حرج: اختبر إجراءات استعادة الكوارث كل ربع سنة. النسخة الاحتياطية التي لم تُستعاد أبدًا ليست نسخة احتياطية — بل هي أمنية. جدول تدريبات استعادة الكوارث على تقويم ووثّق خطوات الاستعادة وقِس RTO الفعلي.

---

## See Also

- [المراقبة وقابلية الملاحظة](../../technical-docs/07-infrastructure)
- [أنماط المرونة (Resilience Patterns)](../../technical-docs/07-infrastructure)
- [فحوصات الصحة ومسبارات Kubernetes](../../technical-docs/07-infrastructure)



---

# استوديو SCRIPE

لوحة تحكم مرئية للمطورين مع إدارة وحدات لحظية ومولّدات أكواد وعناصر تحكم بخوادم التطوير وطرفية مدمجة.

استوديو SCRIPE هو لوحة تحكم مرئية متكاملة للمطورين تعمل جنباً إلى جنب مع بيئة تطوير SCRIPE. يوفر واجهة ويب لحظية لإدارة الوحدات وتشغيل مولّدات الأكواد والتحكم بخوادم التطوير وتنفيذ عمليات قاعدة البيانات وإدارة حاويات Docker والمزيد — كل ذلك من تبويب متصفح واحد.

## بنية الاستوديو

يتكون الاستوديو من مكونين: المحرك (Express + Socket.io + SQLite على المنفذ 4201) يعالج طلبات API وتنفيذ الأوامر والبث اللحظي. الواجهة (Next.js على المنفذ 4200) توفر 19 صفحة تغطي جميع جوانب سير العمل التطويري.

## نموذج الأمان

ينفذ الاستوديو أمان الدفاع المتعمق: مصادقة بالرمز المميز (يُولَّد عند كل تشغيل)، والتحقق من قائمة الأوامر المسموحة، وتعقيم مركزي للمدخلات ضد حقن الأوامر، وتحديد معدل الطلبات، وقائمة CORS المسموحة.

## ميزات الاستوديو

- لوحة المعلومات — نقاط الصحة وتغذية النشاط وإحصائيات الوحدات ونظرة عامة على النظام.
- مدير الوحدات — إنشاء وحذف وفحص وتصفح الوحدات مع واجهة مرئية وتغذية راجعة لحظية.
- مولّدات الأكواد — توليد الأحداث والمواصفات والمدققات والتعدادات والخطافات والمكونات والصفحات عبر نماذج بصرية.
- خوادم التطوير — تشغيل وإيقاف وإعادة تشغيل خوادم الواجهة الخلفية والأمامية بنقرة واحدة.
- قاعدة البيانات — تشغيل الترحيلات وزرع البيانات والتحقق من حالة الترحيل والنسخ الاحتياطي وإعادة تعيين الوحدات.
- Docker — إدارة خدمات Docker Compose وعرض السجلات والتحقق من صحة الحاويات.
- الطرفية — طرفية مدمجة مع سجل الأوامر وعرض مخرجات ANSI والبث عبر WebSocket.
- محرر التكوين — عرض وتعديل متغيرات البيئة عبر .env و appsettings.json و scripe.config.json.
- مدير الحزم — إضافة وإزالة وتحديث حزم npm و NuGet للواجهة الأمامية والخلفية.
- أدوات الأمان — توليد مفاتيح JWT/AES وتشغيل فحوصات الثغرات والتحقق من اكتمال البيئة.

## أوامر CLI للاستوديو

يُطلق الاستوديو ويُدار بالكامل عبر أداة SCRIPE CLI. يدعم أمر scripe studio وضع التطوير (--dev) مع إعادة التحميل التلقائي، ووضع الإنتاج، ووضع البناء فقط (studio build)، والمنافذ المخصصة (--port و --engine-port)، والوضع بدون متصفح (--no-browser).

<!-- Studio Control Commands -->
```bash
# Launch Studio in production mode (auto-opens browser)
$ scripe studio

# Launch Studio in developer mode with hot-reloading enabled
$ scripe studio --dev

# Run build engine for Studio (without starting the service)
$ scripe studio build

# Start Studio with custom ports
$ scripe studio --port 4300 --engine-port 4301

# Start Studio without auto-opening the browser (headless mode)
$ scripe studio --no-browser
```

---

## See Also

- [أداة سطر الأوامر (SCRIPE CLI)](../../technical-docs/07-infrastructure)
- [نظرة عامة](../../technical-docs/01-get-started)



---

# إضافة وحدة للواجهة الأمامية

دليل خطوة بخطوة لإنشاء وحدة أمامية جديدة باتباع نمط SOLID View/ViewModel.

يرشدك هذا الدليل خلال إنشاء وحدة واجهة أمامية متكاملة من الصفر.

## المتطلبات الأساسية

- Node.js 18+ and pnpm installed
- Backend API running (see Quick Start guide)
- Understanding of SOLID View/ViewModel pattern

## الدليل التفصيلي

### Step 1: 1. إنشاء هيكل الوحدة

إعداد دليل الوحدة القياسي مع طبقات النطاق، البيانات، والعرض.

### Step 2: 2. تعريف كيان النطاق

إنشاء مخطط Zod للكيان الخاص بك مع قواعد التحقق.

### Step 3: 3. إنشاء المستودع (Repository)

تنفيذ طبقة البيانات مع استدعاءات الـ API وتعيين الاستجابات.

### Step 4: 4. إعداد حاوية DI

تسجيل المستودع في حاوية حقن التبعيات الخاصة بالوحدة.

### Step 5: 5. بناء الـ ViewModel

إنشاء الـ ViewModel الرئيسي الذي ينسق عمليات CRUD باستخدام useCrudViewModel.

### Step 6: 6. إنشاء المشهد (View)

بناء مكون واجهة المستخدم النقي الذي يستهلك الـ ViewModel.

### Step 7: 7. إضافة المسار والتنقل

إنشاء صفحة الموصل لـ Next.js وإضافة إدخالات التنقل.

## هيكل الوحدة

<!-- Module Directory Structure -->
```text
src/modules/inventory/
├── di.ts                        # Module DI container (wires sub-modules)
├── index.ts                     # Public exports (barrel file)
└── products/                    # Products sub-module folder
    ├── index.ts                 # Sub-module barrel
    ├── locales/                 # Translations owned by sub-module
    │   ├── products.en.ts
    │   ├── products.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/
        │   │   └── Product.ts   # Rich domain entity class
        │   └── interfaces/
        │       ├── IProductService.ts
        │       └── IProductRepository.ts
        ├── data/
        │   ├── models/
        │   │   └── ProductModel.ts  # API DTO (ProductModel)
        │   ├── services/
        │   │   └── ProductService.ts # Service layer
        │   ├── mappers/
        │   │   └── ProductMapper.ts # DTO ↔ Domain Entity Mapper
        │   └── repositories/
        │       └── ProductRepository.ts # Repository implementation
        └── presentation/
            ├── viewmodels/
            │   └── useProductListViewModel.ts # UI-Logic ViewModel
            ├── views/
            │   └── ProductListView.tsx        # Pure presentation view
            └── components/
                ├── ProductStats.tsx
                └── ProductFilters.tsx
```

## كيان النطاق

<!-- products/src/domain/entities/Product.ts -->
```typescript
export interface ProductData {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  category: string;
  isActive: boolean;
  tenantId: string;
  createdAt: string;
  updatedAt?: string;
}

export class Product {
  constructor(private readonly data: ProductData) {}

  get id() { return this.data.id; }
  get name() { return this.data.name; }
  get sku() { return this.data.sku; }
  get price() { return this.data.price; }
  get quantity() { return this.data.quantity; }
  get category() { return this.data.category; }
  get isActive() { return this.data.isActive; }
  get tenantId() { return this.data.tenantId; }
  get createdAt() { return this.data.createdAt; }
  get updatedAt() { return this.data.updatedAt; }

  // Computed properties
  get displayName() { return this.data.name || "Unnamed"; }

  // Immutable update helper
  copyWith(updates: Partial<ProductData>): Product {
    return new Product({ ...this.data, ...updates });
  }
}
```

## المستودع

#### Domain Repository Interface

<!-- products/src/domain/interfaces/IProductRepository.ts -->
```typescript
import { PagedResult, ListParams } from '@core/common/types';
import { Product } from '../entities/Product';

export interface IProductRepository {
  getAll(params: ListParams): Promise<PagedResult<Product>>;
  getById(id: string): Promise<Product>;
  create(data: CreateProductRequest): Promise<Product>;
  update(id: string, data: Partial<CreateProductRequest>): Promise<Product>;
  delete(id: string): Promise<void>;
}
```

#### Data Service

<!-- products/src/data/services/ProductService.ts -->
```typescript
import type { IApiService } from '@core/interfaces/api.interface';
import { API_ENDPOINTS, buildUrl } from '@core/config/api-endpoints';
import type { ProductModel } from '../models/ProductModel';

export class ProductService {
  constructor(private readonly api: IApiService) {}

  async getAll(params: ListParams): Promise<PagedResult<ProductModel>> {
    const url = buildUrl(API_ENDPOINTS.INVENTORY.LIST, params);
    return this.api.get<PagedResult<ProductModel>>(url);
  }

  async getById(id: string): Promise<ProductModel> {
    return this.api.get<ProductModel>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`);
  }

  async create(data: CreateProductRequest): Promise<ProductModel> {
    return this.api.post<ProductModel>(API_ENDPOINTS.INVENTORY.BASE, data);
  }

  async update(id: string, data: Partial<CreateProductRequest>): Promise<ProductModel> {
    return this.api.put<ProductModel>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`, data);
  }

  async delete(id: string): Promise<void> {
    await this.api.delete<void>(`${API_ENDPOINTS.INVENTORY.BASE}/${id}`);
  }
}
```

#### Data Mapper

<!-- products/src/data/mappers/ProductMapper.ts -->
```typescript
import { Product } from '../../domain/entities/Product';
import type { ProductModel } from '../models/ProductModel';

export class ProductMapper {
  static toEntity(dto: ProductModel): Product {
    // ALWAYS null-coalesce DTO fields in mappers to ensure type safety
    return new Product({
      id: dto.id ?? '',
      name: dto.name ?? '',
      sku: dto.sku ?? '',
      price: dto.price ?? 0,
      quantity: dto.quantity ?? 0,
      category: dto.category ?? '',
      isActive: dto.isActive ?? false,
      tenantId: dto.tenantId ?? '',
      createdAt: dto.createdAt ?? '',
      updatedAt: dto.updatedAt,
    });
  }
}
```

#### Data Repository

<!-- products/src/data/repositories/ProductRepository.ts -->
```typescript
import type { IProductRepository } from '../../domain/interfaces/IProductRepository';
import type { ProductService } from '../services/ProductService';
import { Product } from '../../domain/entities/Product';
import { ProductMapper } from '../mappers/ProductMapper';

export class ProductRepository implements IProductRepository {
  constructor(private readonly service: ProductService) {}

  async getAll(params: ListParams): Promise<PagedResult<Product>> {
    const result = await this.service.getAll(params);
    return {
      items: result.items.map(ProductMapper.toEntity),
      totalCount: result.totalCount,
    };
  }

  async getById(id: string): Promise<Product> {
    const model = await this.service.getById(id);
    return ProductMapper.toEntity(model);
  }

  async create(data: CreateProductRequest): Promise<Product> {
    const model = await this.service.create(data);
    return ProductMapper.toEntity(model);
  }

  async update(id: string, data: Partial<CreateProductRequest>): Promise<Product> {
    const model = await this.service.update(id, data);
    return ProductMapper.toEntity(model);
  }

  async delete(id: string): Promise<void> {
    await this.service.delete(id);
  }
}
```

## حاوية DI

<!-- di.ts — Module DI Container -->
```typescript
import { getModuleApiService } from '@core/services/api-factory';
import { ProductService } from './products/src/data/services/ProductService';
import { ProductRepository } from './products/src/data/repositories/ProductRepository';
import type { IProductRepository } from './products/src/domain/interfaces/IProductRepository';

export interface InventoryContainer {
  productRepository: IProductRepository;
}

let _container: InventoryContainer | null = null;

function getInventoryContainer(): InventoryContainer {
  if (!_container) {
    const apiService = getModuleApiService('INVENTORY');
    const productService = new ProductService(apiService);
    _container = {
      productRepository: new ProductRepository(productService),
    };
  }
  return _container;
}

export const inventoryContainer = {
  get productRepository() {
    return getInventoryContainer().productRepository;
  },
};
```

## الـ ViewModel

<!-- useProductListViewModel.ts — Orchestrator -->
```typescript
'use client';
import { useCrudViewModel } from '@core/crud';
import { inventoryContainer } from '../../../di';
import { Product } from '../../domain/entities/Product';
import { column } from '@core/crud/helpers/column-helper';
import { useI18n } from '@core/providers/LanguageProvider';

export function useProductListViewModel() {
  const repo = inventoryContainer.productRepository;
  const { t } = useI18n();

  const table = useCrudViewModel<Product, CreateProductRequest, Partial<CreateProductRequest>>(['products'], {
    getAll: async (params) => {
      const res = await repo.getAll(params);
      return { items: res.items, pagination: { totalCount: res.totalCount } };
    },
    create: async (data) => {
      await repo.create(data);
    },
    update: async (id, data) => {
      await repo.update(id, data);
    },
    delete: async (id) => {
      await repo.delete(id);
    },
  });

  const columns = [
    column.index('No'),
    column.text('name', t('products.name')),
    column.text('sku', t('products.sku')),
    column.text('price', t('products.price')),
    column.status('isActive', t('status'), {
      true: { label: t('active'), variant: 'success' },
      false: { label: t('inactive'), variant: 'danger' }
    }),
  ];

  return { table, columns };
}
```

## مكون العرض (View)

<!-- views/ProductListView.tsx — Pure UI (~60 lines max) -->
```tsx
'use client';
import { GenericCrudView } from '@core/crud';
import { useProductListViewModel } from '../viewmodels/useProductListViewModel';
import { useI18n } from '@core/providers/LanguageProvider';

export function ProductListView() {
  const { table, columns } = useProductListViewModel();
  const { t } = useI18n();

  return (
    <GenericCrudView
      crud={table}
      columns={columns}
      title={t('products.title')}
      createButtonLabel={t('products.create')}
    />
  );
}
```

## المسار والتنقل

<!-- src/app/(modules)/inventory/page.tsx — Server Connector -->
```tsx
import { Metadata } from 'next';
import { ProductListView } from '@modules/inventory';

export const metadata: Metadata = {
  title: 'Inventory | SCRIPE',
  description: 'Manage products and inventory',
};

export default function InventoryPage() {
  return <ProductListView />;
}
```

> [!TIP]
> قبل الإرسال، تحقق: الوحدة تتبع نمط SOLID، المشهد أقل من 60 سطرًا، لا توجد واردات عبر الوحدات، تمت إضافة الترجمات للقواميس، وتمت إضافة مدخل القائمة.

---

## See Also

- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)
- [نظام CRUD](../../technical-docs/06-frontend)
- [إضافة وحدة للواجهة الخلفية](../../technical-docs/08-tutorials)



---

# إضافة وحدة للواجهة الخلفية

دليل خطوة بخطوة لإنشاء وحدة خلفية جديدة باستخدام הבنية النظيفة و CQRS.

يغطي هذا الدليل إنشاء وحدة واجهة خلفية متكاملة، من الكيانات إلى نقطة نهاية API.

## المتطلبات الأساسية

- .NET 8 SDK installed
- Oracle or SQL Server database configured
- Understanding of CQRS, AstraFlow mediator, and Clean Architecture

## الدليل التفصيلي

### Step 1: 1. إنشاء هيكل المشروع

إعداد مشاريع الوحدة باتباع طبقات البنية النظيفة.

### Step 2: 2. تعريف كيان النطاق

إنشاء فئة الكيان التي ترث من AuditableEntity.

### Step 3: 3. إنشاء الأوامر (Commands)

تنفيذ أوامر الإنشاء والتحديث والحذف مع FluentValidation.

### Step 4: 4. إنشاء الاستعلامات (Queries)

تنفيذ استعلامات الجلب والتصفية.

### Step 5: 5. تنفيذ المستودع

إنشاء مستودع EF Core مع فئة المستودع الأساسية.

### Step 6: 6. التسجيل في حاوية الـ DI

تكوين حقن التبعيات لخدمات الوحدة ومعالجات AstraFlow mediator.

### Step 7: 7. إضافة وحدة التحكم (Controller)

إنشاء وحدة تحكم الـ API مع نقاط نهاية RESTful ووثائق Swagger.

### Step 8: 8. تسجيل الوحدة

تسجيل الوحدة في البوابة وإضافة ترحيل قاعدة البيانات (Migration).

## هيكل المشروع

<!-- Backend Module — Project Structure -->
```text
src/Modules/Inventory/
├── Inventory.Application/
│   ├── Commands/
│   │   ├── CreateProduct/
│   │   │   ├── CreateProductCommand.cs
│   │   │   ├── CreateProductHandler.cs
│   │   │   └── CreateProductValidator.cs
│   │   └── UpdateProduct/
│   │       ├── UpdateProductCommand.cs
│   │       ├── UpdateProductHandler.cs
│   │       └── UpdateProductValidator.cs
│   ├── Queries/
│   │   ├── GetProducts/
│   │   │   ├── GetProductsQuery.cs
│   │   │   └── GetProductsHandler.cs
│   │   └── GetProductById/
│   │       ├── GetProductByIdQuery.cs
│   │       └── GetProductByIdHandler.cs
│   ├── DTOs/
│   │   ├── ProductDto.cs
│   │   └── CreateProductDto.cs
│   └── Mappings/
│       └── ProductMappingRule.cs
│
├── Inventory.Domain/
│   ├── Entities/
│   │   └── Product.cs
│   ├── Events/
│   │   ├── ProductCreatedEvent.cs
│   │   └── ProductUpdatedEvent.cs
│   └── Interfaces/
│       └── IProductRepository.cs
│
├── Inventory.Infrastructure/
│   ├── Data/
│   │   ├── InventoryDbContext.cs
│   │   └── Configurations/
│   │       └── ProductConfiguration.cs
│   ├── Repositories/
│   │   └── ProductRepository.cs
│   └── DependencyInjection.cs
│
└── Inventory.API/
    └── Controllers/
        └── ProductsController.cs
```

## كيان النطاق

<!-- Domain/Entities/Product.cs -->
<!-- highlight lines: 5, 6, 16, 17, 20, 21, 22 -->
```csharp
/// <summary>
/// Product entity — inherits from AuditableEntity for automatic
/// CreatedAt/UpdatedAt/DeletedAt tracking and tenant awareness.
/// </summary>
public class Product : AuditableEntity, ITenantAwareEntity
{
    public string Name { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public string Category { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    
    // ITenantAwareEntity
    public Guid TenantId { get; set; }
    public Tenant Tenant { get; set; } = null!;
    
    // Domain Events
    public void MarkCreated()
    {
        AddDomainEvent(new ProductCreatedEvent(Id, Name, SKU));
    }
}
```

## الأوامر والمعالجات

#### Command

<!-- Commands/CreateProduct/CreateProductCommand.cs -->
```csharp
public record CreateProductCommand(
    string Name,
    string SKU,
    decimal Price,
    int Quantity,
    string Category
) : ICommand<ProductDto>;
```

#### Handler

<!-- Commands/CreateProduct/CreateProductHandler.cs -->
```csharp
public class CreateProductHandler
    : ICommandHandler<CreateProductCommand, ProductDto>
{
    private readonly IProductRepository _repo;
    private readonly AstraFlow.Mapper.IMapper _mapper;
    private readonly IDataScopeService _scope;

    public async Task<Result<ProductDto>> Handle(
        CreateProductCommand request, CancellationToken ct)
    {
        var product = new Product
        {
            Name = request.Name,
            SKU = request.SKU,
            Price = request.Price,
            Quantity = request.Quantity,
            Category = request.Category,
            TenantId = _scope.TenantId, // Auto tenant-scoped
        };

        product.MarkCreated(); // Raises domain event
        await _repo.AddAsync(product, ct);

        return Result.Success(_mapper.Map<ProductDto>(product));
    }
}
```

#### Validator

<!-- Commands/CreateProduct/CreateProductValidator.cs -->
```csharp
public class CreateProductValidator
    : AbstractValidator<CreateProductCommand>
{
    public CreateProductValidator(IProductRepository repo)
    {
        RuleFor(x => x.Name)
            .NotEmpty().MaximumLength(200);
        
        RuleFor(x => x.SKU)
            .NotEmpty().MaximumLength(50)
            .MustAsync(async (sku, ct) =>
                !await repo.ExistsAsync(p => p.SKU == sku))
            .WithMessage("SKU already exists");
        
        RuleFor(x => x.Price)
            .GreaterThan(0);
        
        RuleFor(x => x.Quantity)
            .GreaterThanOrEqualTo(0);
    }
}
```

## حقن التبعيات

<!-- Infrastructure/DependencyInjection.cs -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddInventoryModule(
        this IServiceCollection services, IConfiguration config)
    {
        // DbContext
        services.AddDbContext<InventoryDbContext>(options =>
            options.UseOracle(config.GetConnectionString("DefaultConnection")));

        // Repositories
        services.AddScoped<IProductRepository, ProductRepository>();

        // Request handlers and validators are scanned centrally by AddCoreApplication
        // from the module marker types collected in API ModuleRegistration.

        return services;
    }
}
```

## وحدة تحكم الـ API

<!-- API/Controllers/ProductsController.cs -->
<!-- highlight lines: 4, 15, 21, 27 -->
```csharp
[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
[PermissionRequired("products.view")]
public class ProductsController : ControllerBase
{
    private readonly ISender _sender;

    [HttpGet]
    public async Task<IActionResult> GetProducts(
        [FromQuery] GetProductsQuery query)
        => HandleResult(await _sender.Send(query));

    [HttpPost]
    [PermissionRequired("products.create")]
    public async Task<IActionResult> CreateProduct(
        [FromBody] CreateProductCommand command)
        => HandleResult(await _sender.Send(command));

    [HttpPut("{id}")]
    [PermissionRequired("products.update")]
    public async Task<IActionResult> UpdateProduct(
        Guid id, [FromBody] UpdateProductCommand command)
        => HandleResult(await _sender.Send(command with { Id = id }));

    [HttpDelete("{id}")]
    [PermissionRequired("products.delete")]
    public async Task<IActionResult> DeleteProduct(Guid id)
        => HandleResult(await _sender.Send(new DeleteProductCommand(id)));
}
```

## تسجيل الوحدة

<!-- Program.cs — Add Module -->
<!-- highlight lines: 2, 3, 8 -->
```csharp
// Add to the module switch in Program.cs:
case "inventory":
    builder.Services.AddInventoryModule(configuration);
    break;
case "all":
default:
    builder.Services.AddIdentityModule(configuration);
    builder.Services.AddInventoryModule(configuration); // NEW
    break;
```

> [!WARNING]
> لا تنس تشغيل 'dotnet ef migrations add' لإنشاء الترحيل، و 'dotnet ef database update' قبل الاعتماد.

---

## See Also

- [مسار CQRS](../../technical-docs/02-architecture)
- [حقن التبعيات (Dependency Injection)](../../technical-docs/02-architecture)
- [إضافة وحدة للواجهة الأمامية](../../technical-docs/08-tutorials)



---

# وحدة الامتثال

أتمتة الامتثال لـ GDPR وCCPA وPDPA — بروفايلات اللوائح، إدارة طلبات الموضوعات، الموافقة، الاحتفاظ بالبيانات، الجرد، وإنشاء التقارير.

وحدة الامتثال هي محرك الامتثال التنظيمي المدمج في SCRIPE. تساعد مشغلي المنصة ومستأجريهم على الالتزام بأبرز قوانين حماية البيانات (GDPR وCCPA وPDPA) من خلال أدوات مؤتمتة لإدارة طلبات الموضوعات وسجلات الموافقة وسياسات الاحتفاظ وإنشاء تقارير جاهزة للتدقيق.

> [!NOTE]
> **ملاحظة الامتثال**
> 
> تعتبر وحدة الامتثال حاسمة للحفاظ على الالتزام التنظيمي وتجنب الغرامات. تأكد من ربط جميع الميزات بشكل صحيح بسياسات معالجة البيانات.

## ما هي وحدة الامتثال؟

توفر وحدة الامتثال ستة أنظمة فرعية مترابطة تغطي دورة حياة الامتثال الكاملة. بدلاً من بناء أدوات الامتثال من الصفر، يحصل مستأجرو SCRIPE على نظام جاهز للإنتاج يتتبع ويؤتمت ويُعلم عن التزاماتهم بحماية البيانات.

### FileText 



### Shield 



### Clock 



### Database 



### BarChart 



### Bell 



## ستة أنظمة فرعية

يتعامل كل نظام فرعي مع مجال امتثال محدد:

```mermaid
graph TD
    dsr["طلبات موضوع البيانات (DSR) — تدير طلبات الحقوق من أصحاب البيانات (تصدير، حذف، تصحيح، تقييد)."]
    %% dsr: يتعامل مع طلبات الموضوع (التصدير، الحذف، التصحيح)
    consent["إدارة الموافقة — تسجل وتتتبع وتدقق منح الموافقة وسحبها من المستخدمين."]
    %% consent: تتبع غير قابل للتغيير لحالات الموافقة واللقطات
    retention["سياسات الاحتفاظ بالبيانات — تحدد المدة التي يتم فيها الاحتفاظ بالبيانات وما يحدث عند انتهائها (حذف أو إخفاء هوية)."]
    %% retention: يفرض سياسات إتلاف البيانات بناءً على العمر
    inventory["جرد البيانات — سجل لجميع فئات البيانات الشخصية التي تعالجها المنصة."]
    %% inventory: يعين مواقع معلومات تحديد الهوية الشخصية الحساسة عبر الوحدات
    reports["تقارير الامتثال — تنشئ تقارير غير متزامنة جاهزة للتدقيق (نظرة عامة على GDPR، ملخص DSR، تدقيق الموافقة، إلخ)."]
    %% reports: يولد تقارير امتثال سجلات أنشطة المعالجة وتقييم تأثير حماية البيانات
    identity["وحدة الهوية"]
    %% identity: يوفر سياق المستخدم/المسؤول والمصادقة
    entitlements["وحدة الاستحقاقات"]
    %% entitlements: يتحكم في قدرات الامتثال عبر الميزات
    identity -->|"يبدأ الطلبات"| dsr
    identity -->|"يمنح/يلغي"| consent
    entitlements -->|"يتحكم في السياسات"| retention
    inventory -->|"يوجه الحذف"| dsr
    inventory -->|"يستهدف البيانات"| retention
    dsr -->|"مسارات التدقيق"| reports
    consent -->|"مسارات التدقيق"| reports
```

## 



|  |  |  |  |
| --- | --- | --- | --- |
| GDPR |  | 30 days | €20M / 4% revenue |
| CCPA / CPRA |  | 45 days | $7,500 / violation |
| LGPD |  | 15 days | 2% revenue (R$50M cap) |
| POPIA |  | 30 days | R10M / imprisonment |
| PDPA |  | 30 days | SGD 1M |

## معمارية الخلفية

تتبع خلفية الامتثال تخطيط وحدة SCRIPE القياسي ذي 3 مشاريع (النطاق / التطبيق / البنية التحتية) مع ComplianceDbContext وComplianceController مخصصين.

<!-- ComplianceDbContext.cs -->
<!-- highlight lines: 3, 6, 9, 11 -->
```csharp
public class ComplianceDbContext : DbContext
{
    public DbSet<DataSubjectRequest> DsrRequests { get; set; }
    public DbSet<DsrModuleExecution> DsrModuleExecutions { get; set; }
    public DbSet<DsrStatusHistory> DsrStatusHistories { get; set; }
    public DbSet<ConsentRecord> ConsentRecords { get; set; }
    public DbSet<ConsentPurpose> ConsentPurposes { get; set; }
    public DbSet<ConsentSnapshot> ConsentSnapshots { get; set; }
    public DbSet<RetentionPolicy> RetentionPolicies { get; set; }
    public DbSet<RetentionExecution> RetentionExecutions { get; set; }
    public DbSet<DataInventoryItem> DataInventoryItems { get; set; }
    public DbSet<ComplianceReport> ComplianceReports { get; set; }
    public DbSet<RegulationProfile> RegulationProfiles { get; set; }
}
```

### 



|  |  |  |
| --- | --- | --- |
| Command | SubmitDsrCommand |  |
| Command | ReviewDsrCommand |  |
| Command | RecordConsentCommand |  |
| Command | UpdateRetentionPolicyCommand |  |
| Query | GetDsrListQuery |  |
| Query | GetConsentAnalyticsQuery |  |
| Query | GetComplianceDashboardQuery |  |

## معمارية الواجهة الأمامية

تُنظَّم الواجهة الأمامية كستة وحدات فرعية مستقلة ضمن src/modules/compliance/، كل منها مع طبقاتها الخاصة للنطاق والبيانات والعرض.

| المكون | المسؤولية |
| --- | --- |
| modules.compliance.overview.tr1_1 | modules.compliance.overview.tr1_2 |
| modules.compliance.overview.tr2_1 | modules.compliance.overview.tr2_2 |

<!-- Module Structure -->
```text
src/modules/compliance/
├── di.ts                       # Dependency Injection container
├── index.ts                    # Public exports
├── dashboard/                  # Dashboard sub-module
│   └── src/presentation/views/
├── dsr/                        # Data Subject Requests
│   └── src/{domain,data,presentation}/
├── consent/                    # Consent Management
│   └── src/{domain,data,presentation}/
├── retention/                  # Retention Policies
│   └── src/{domain,data,presentation}/
├── inventory/                  # Data Inventory
│   └── src/{domain,data,presentation}/
└── reports/                    # Compliance Reports
    └── src/{domain,data,presentation}/
```

## نظرة عامة على نقاط نهاية API

جميع نقاط النهاية تحت /api/v1/compliances/ وتتطلب المصادقة بصلاحية compliance.view.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/regulations` |  | AdminOnly | `compliance_regulations.view` |
| `POST` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` |  | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/analytics` |  | AdminOnly | `compliance_consent.view_analytics` |
| `GET` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.view` |
| `GET` | `/api/v1/compliance/reports` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` |  | AdminOnly | `compliance_reports.view` |
| `POST` | `/api/v1/compliance/reports/generate` |  | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/dashboard` |  | AdminOnly | `compliance_dashboard.view` |

## 



|  |  |  |
| --- | --- | --- |
| compliance.dsr_submitted | Compliance DSR |  |
| compliance.dsr_status_changed | Compliance DSR |  |
| compliance.dsr_completed | Compliance DSR |  |
| compliance.dsr_erasure_confirmed | Compliance DSR |  |
| compliance.dsr_cancelled | Compliance DSR |  |
| compliance.consent_granted | Compliance Consent |  |
| compliance.consent_withdrawn | Compliance Consent |  |
| compliance.retention_policy_updated | Compliance Retention |  |
| compliance.retention_execution_completed | Compliance Retention |  |
| compliance.report_generated | Compliance Reports |  |
| compliance.report_failed | Compliance Reports |  |

## 

### Step 1: 



```bash
scripe db seed --dev -m Compliance
```

### Step 2: 



### Step 3: 



```json
POST /api/v1/compliance/dsr
{
  "requestType": "Access",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 4: 



### Step 5: 



```json
POST /api/v1/compliance/reports/generate
{
  "reportType": "DSR_Summary",
  "periodStart": "2026-01-01",
  "periodEnd": "2026-05-01"
}
```

## 



> [!WARNING]
> ****
> 
> 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

---

## See Also

- [طلبات موضوع البيانات (DSR)](../../technical-docs/09-modules/compliance)
- [إدارة الموافقة](../../technical-docs/09-modules/compliance)
- [سياسات الاحتفاظ بالبيانات](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)



---

# طلبات موضوع البيانات (DSR)

إدارة طلبات حقوق GDPR/CCPA — تصدير، حذف، تصحيح، وتقييد — مع تتبع دورة الحياة الكاملة.

طلبات موضوع البيانات (DSR) هي طلبات رسمية من الأفراد لممارسة حقوقهم بموجب قوانين حماية البيانات. تقدم وحدة الامتثال سير عمل DSR كاملاً: التقديم والتعيين والمعالجة والإغلاق — مع مسار تدقيق كامل وتتبع معدل الاستجابة.

> [!NOTE]
> ****
> 
> 

## أنواع الطلبات

يدعم النظام أربعة أنواع DSR كما هو محدد في المادة 17 من GDPR وCCPA:

|  |  |  |
| --- | --- | --- |
| Access |  | Article 15 |
| Export |  | Article 20 |
| Erasure |  | Article 17 |
| Rectification |  | Article 16 |
| Restriction |  | Article 18 |

## دورة حياة الطلب

تمر طلبات DSR عبر مجموعة محددة من الحالات من التقديم حتى الإغلاق:

```mermaid
graph TD
    create(["تقديم الطلب"])
    %% create: يطلب الموضوع التصدير أو الحذف أو التصحيح
    pending(["الحالة: معلق"])
    %% pending: يتم تسجيل الطلب، ويتم حساب الموعد النهائي لاتفاقية مستوى الخدمة
    processing{{"الحالة: قيد المعالجة"}}
    %% processing: تبدأ مهمة تنفيذ طلب موضوع البيانات بمعالجة الوحدات عبر الوحدة القابلة للتعليق
    approval["في انتظار المسؤول"]
    %% approval: تتطلب الإجراءات الجذرية (الحذف) تأكيدًا يدويًا من المسؤول
    completed(["الحالة: مكتمل"])
    %% completed: تم إنشاء التصدير أو مسح البيانات؛ تم استيفاء اتفاقية مستوى الخدمة
    rejected["الحالة: مرفوض"]
    %% rejected: تم رفض الطلب من قبل المسؤول مع ملاحظات الحل
    create -->|"يبدأ"| pending
    pending -->|"تلتقط مهمة الخلفية"| processing
    processing -->|"إذا تمت المعالجة تلقائيًا (تصدير)"| completed
    processing -->|"إذا كان جذريًا (حذف)"| approval
    approval -->|"يؤكد المسؤول"| completed
    approval -->|"يرفض المسؤول"| rejected
```

## 



> [!WARNING]
> ****
> 
> 

## الكيانات



|  |  | إدارة طلبات حقوق GDPR/CCPA — تصدير، حذف، تصحيح، وتقييد — مع تتبع دورة الحياة الكاملة. |
| --- | --- | --- |
| Id | Guid |  |
| TenantId | Guid |  |
| SubjectEmail | String |  |
| RequestType | Enum |  |
| Status | Enum |  |
| Deadline | DateTime |  |
| ErasureConfirmed | Boolean |  |
| ExportFileUrl | String |  |
| AssignedTo | Guid? |  |

## 



<!-- SubmitDsrCommandHandler.cs -->
<!-- highlight lines: 9, 13, 20 -->
```csharp
public class SubmitDsrCommandHandler : ICommandHandler<SubmitDsrCommand, Guid>
{
    public async Task<Result<Guid>> Handle(SubmitDsrCommand request, CancellationToken ct)
    {
        // 1. Calculate SLA deadline based on regulation profile
        var regulation = await _regulationRepo.GetByCodeAsync(request.RegulationCode, ct);
        var deadline = DateTime.UtcNow.AddDays(regulation.ResponseSlaDays);
        
        // 2. Create the entity
        var dsr = new DataSubjectRequest
        {
            TenantId = _tenantContext.TenantId,
            SubjectEmail = request.SubjectEmail,
            RequestType = request.RequestType,
            RegulationCode = request.RegulationCode,
            Status = DsrStatus.Pending,
            Deadline = deadline
        };
        
        await _repository.AddAsync(dsr, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 3. Domain event triggers webhook
        dsr.AddDomainEvent(new DsrSubmittedEvent(dsr.Id));
        
        return Result<Guid>.Success(dsr.Id);
    }
}
```

## 



> [!TIP]
> ****
> 
> 

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` |  | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` |  | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` |  | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` |  | AdminOnly | `compliance_dsr.manage` |

## 

### Step 1: 



### Step 2: 



```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: 



---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)



---

# إدارة الموافقة

تسجيل وتتبع وتدقيق منح موافقة المستخدمين وسحبها للامتثال للمادة 6 من GDPR وCCPA.

تسجل إدارة الموافقة في كل مرة يمنح فيها المستخدم موافقته أو يسحبها لغرض محدد (مثل رسائل البريد الإلكتروني التسويقية، تتبع التحليلات). تخزن SCRIPE مسار تدقيق الموافقة الكامل بما في ذلك الطابع الزمني وعنوان IP ووكيل المستخدم والنسخة الدقيقة من نص الموافقة المعروضة.

> [!NOTE]
> ****
> 
> 

## مسار حالة الموافقة



```mermaid
graph TD
    purpose(["غرض الموافقة"])
    %% purpose: يحدد ما يتم الموافقة عليه (مثل التسويق)
    record(["سجل الموافقة"])
    %% record: حالة المستخدم الحالية (ممنوح/مسحوب) لكل غرض
    snapshot{{"لقطة الموافقة"}}
    %% snapshot: التقاط غير قابل للتغيير لمنح/سحب الموافقة في نقطة زمنية
    job["مهمة انتهاء صلاحية الموافقة"]
    %% job: مهمة يومية تسحب الموافقات منتهية الصلاحية
    purpose -->|"القوالب"| record
    record -->|"تولد عند التغيير"| snapshot
    job -->|"سحب تلقائي في حالة انتهاء الصلاحية"| record
```

## أغراض الموافقة

كل سجل موافقة مرتبط بغرض محدد. تشمل الأغراض الشائعة:

|  |  |  |
| --- | --- | --- |
| Marketing |  |  |
| Analytics |  |  |
| ThirdParty |  |  |
| Essential |  |  |

## ثبات

سجلات الموافقة غير قابلة للتغيير وتتتبع السلامة.

<!-- ConsentSnapshot.cs -->
```csharp
public class ConsentSnapshot : BaseEntity<Guid>
{
    public Guid ConsentRecordId { get; set; }
    public ConsentState State { get; set; } // Granted/Revoked
    public DateTime Timestamp { get; set; }
    
    // Hash of (RecordId + State + Timestamp + PreviousHash) for tampering detection
    [MaxLength(256)]
    public string IntegrityHash { get; set; } = null!;
}
```

## 



|  |  | تسجيل وتتبع وتدقيق منح موافقة المستخدمين وسحبها للامتثال للمادة 6 من GDPR وCCPA. |
| --- | --- | --- |
| Id | Guid |  |
| TenantId | Guid |  |
| SubjectId | String |  |
| PurposeCode | String |  |
| State | Enum |  |
| IpAddress | String |  |
| UserAgent | String |  |
| PolicyVersion | String |  |

## 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent` |  | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` |  | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)



---

# سياسات الاحتفاظ بالبيانات

تحديد فترات الاحتفاظ بالبيانات وإجراءات انتهاء الصلاحية الآلية (حذف أو إخفاء هوية) للامتثال للمادة 5(1)(ه) من GDPR.

تحدد سياسات الاحتفاظ بالبيانات المدة التي يجب فيها الاحتفاظ بفئات محددة من البيانات وما يحدث عند انتهاء فترة الاحتفاظ. تطبق SCRIPE هذه السياسات تلقائياً عبر مهام الخلفية.

> [!WARNING]
> ****
> 
> 

## 



```mermaid
graph TD
    policy(["سياسة الاحتفاظ"])
    %% policy: تحدد نوع الكيان، والحد العمري، واستراتيجية الإتلاف
    enforcement(["مهمة تنفيذ الاحتفاظ"])
    %% enforcement: مهمة أسبوعية لتقييم السياسات
    execution{{"تنفيذ الاحتفاظ"}}
    %% execution: مسار تدقيق لإجراء الإتلاف
    action(["إتلاف البيانات"])
    %% action: حذف نهائي أو إخفاء الهوية عبر الوحدة القابلة للتعليق
    policy -->|"فُحصت بواسطة"| enforcement
    enforcement -->|"يثير"| action
    action -->|"سجلات"| execution
```

## إجراءات انتهاء الصلاحية

عند انتهاء فترة الاحتفاظ، تطبق SCRIPE أحد إجراءين:

|  |  |  |
| --- | --- | --- |
| Hard Delete |  |  |
| Soft Delete |  |  |
| Anonymize |  |  |

## 



<!-- RetentionEnforcementJob.cs -->
```csharp
public class RetentionEnforcementJob : IAutoRegisteredJob
{
    public string JobId => "compliance-retention-enforcement";
    public string CronExpression => "0 2 * * *"; // Run daily at 2 AM

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var policies = await _dbContext.RetentionPolicies
            .Where(p => p.IsActive)
            .ToListAsync(ct);
            
        foreach (var policy in policies)
        {
            var execution = new RetentionExecution { PolicyId = policy.Id };
            try
            {
                var affectedCount = await _retentionExecutor.ExecutePolicyAsync(policy, ct);
                execution.Status = ExecutionStatus.Completed;
                execution.RecordsAffected = affectedCount;
            }
            catch (Exception ex)
            {
                execution.Status = ExecutionStatus.Failed;
                execution.ErrorMessage = ex.Message;
            }
            await _dbContext.RetentionExecutions.AddAsync(execution, ct);
        }
        await _dbContext.SaveChangesAsync(ct);
    }
}
```

## 



|  |  | تحديد فترات الاحتفاظ بالبيانات وإجراءات انتهاء الصلاحية الآلية (حذف أو إخفاء هوية) للامتثال للمادة 5(1)(ه) من GDPR. |
| --- | --- | --- |
| EntityName | String |  |
| RetentionDays | Int32 |  |
| ActionType | Enum |  |
| IsActive | Boolean |  |
| LastExecutedAt | DateTime? |  |

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` |  | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` |  | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` |  | AdminOnly | `compliance_retention.view` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)



---

# جرد البيانات

سجل لجميع فئات البيانات الشخصية التي تعالجها المنصة — مطلوب لسجلات أنشطة المعالجة (RoPA) وفق المادة 30 من GDPR.

جرد البيانات هو سجل منظم لجميع فئات البيانات الشخصية التي تعالجها المنصة. بموجب المادة 30 من GDPR، يجب على المتحكمين الاحتفاظ بسجلات أنشطة المعالجة (RoPA) — جرد البيانات هو تطبيق SCRIPE لهذا المتطلب.

> [!NOTE]
> ****
> 
> 

## 



|  |  |  |
| --- | --- | --- |
| Public |  |  |
| Internal |  |  |
| Confidential |  |  |
| Restricted |  |  |

## 



<!-- DataInventoryItem.cs -->
```csharp
public class DataInventoryItem : AuditableEntity<Guid>
{
    public Guid TenantId { get; set; }
    
    // E.g., "Users", "Invoices", "AuditLogs"
    [MaxLength(200)]
    public string EntityName { get; set; } = null!;
    
    // E.g., "Email", "IP Address"
    [MaxLength(200)]
    public string FieldName { get; set; } = null!;
    
    public SensitivityLevel Sensitivity { get; set; }
    
    // Identifies the system or module that owns this data
    [MaxLength(200)]
    public string StorageSystem { get; set; } = null!;
}
```

## 

|  |  | سجل لجميع فئات البيانات الشخصية التي تعالجها المنصة — مطلوب لسجلات أنشطة المعالجة (RoPA) وفق المادة 30 من GDPR. |
| --- | --- | --- |
| EntityName | String |  |
| FieldName | String |  |
| Sensitivity | Enum |  |
| StorageSystem | String |  |
| LegalBasis | String |  |
| RetentionPolicyId | Guid? |  |

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` |  | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` |  | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)



---

# تقارير الامتثال

إنشاء تقارير امتثال غير متزامنة جاهزة للتدقيق (نظرة عامة على GDPR، ملخص DSR، تدقيق الموافقة، تحليل الاحتفاظ، تصدير جرد البيانات).

تقارير الامتثال هي مستندات تُنشأ بشكل غير متزامن وتوفر ملخصات جاهزة للتدقيق لوضع الامتثال لديك. تُنشأ التقارير في الخلفية وتُخزَّن للتنزيل عند الجاهزية.

> [!TIP]
> ****
> 
> 

## 



|  |  |  |
| --- | --- | --- |
| GDPR Overview |  |  |
| DSR Summary |  |  |
| Consent Audit |  |  |
| Retention Log |  |  |
| Data Inventory |  |  |

## الإنشاء غير المتزامن

تُنشأ التقارير بشكل غير متزامن لتجنب حجب طلبات HTTP لمجموعات البيانات الكبيرة. عند طلب تقرير، ينشئ النظام فوراً سجل ComplianceReport بقيمة IsReady=false ويضع مهمة الإنشاء في قائمة الانتظار. تحقق من قائمة التقارير لمراقبة متى تصبح IsReady صحيحة.

> [!NOTE]
> ****
> 
> 

```mermaid
graph LR
    queue([""])
    job{{""}}
    ready([""])
    download([""])
    queue --> job
    job --> ready
    ready --> download
```

## 



<!-- GenerateReportCommand.cs -->
```csharp
public class GenerateReportCommandHandler : ICommandHandler<GenerateReportCommand, Guid>
{
    public async Task<Result<Guid>> Handle(GenerateReportCommand request, CancellationToken ct)
    {
        // 1. Create pending report record
        var report = new ComplianceReport
        {
            TenantId = _tenantContext.TenantId,
            ReportType = request.ReportType,
            Title = $"Compliance Report - {request.ReportType}",
            Status = ReportStatus.Pending
        };
        
        await _repository.AddAsync(report, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 2. Queue background job
        BackgroundJob.Enqueue<IReportGeneratorJob>(x => x.GenerateAsync(report.Id, ct));
        
        return Result<Guid>.Success(report.Id);
    }
}
```

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` |  | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` |  | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` |  | AdminOnly | `compliance_reports.view` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/09-modules/compliance)



---

# نظرة عامة على الاستحقاقات

بوابة الميزات المبنية على الإصدارات مع الميزات والإصدارات والاشتراكات والتجاوزات لكل مستأجر.

وحدة الاستحقاقات هي محرك إدارة الخطط والميزات في SCRIPE. تحدد ما هي القدرات التي يحصل عليها كل مستأجر، وكيف تجمع الخطط (الإصدارات) تلك القدرات، وكيف تربط الاشتراكات المستأجرين بالخطط.

## ما هي الاستحقاقات؟

الاستحقاقات هي الوحدة المسؤولة عن التحكم في الميزات التي يمكن لكل مستأجر الوصول إليها بناءً على الإصدار المشترك فيه. توفر سلسلة حل ثلاثية المستويات: القيم الافتراضية ← قيم الإصدار ← تجاوزات المستأجر.

| Concept | Analogy | Example |
| --- | --- | --- |
| Feature | A switch or dial on your platform | Chat.Enabled, MaxAdmins, Theme |
| Edition | A product SKU / pricing plan | Basic ($29/mo), Pro ($99/mo), Enterprise (custom) |
| Subscription | A customer's contract | Acme Corp → Pro plan, monthly, active since Jan 2026 |
| Override | A one-off exception | Give Acme Corp 500 admins instead of the Pro default of 50 |

## البنية

يتكون نظام الاستحقاقات من أربعة نطاقات مترابطة تعمل معاً لتقديم حل متكامل لبوابة الميزات.

```mermaid
graph TD
    feat["Features"]
    %% feat: Boolean / Numeric / String capabilities
    ed["Editions"]
    %% ed: Named plans (Basic, Pro, Enterprise)
    sub["Subscriptions"]
    %% sub: Tenant ↔ Edition binding
    ovr["Overrides"]
    %% ovr: Per-tenant custom values
    cache["FeatureCache"]
    %% cache: In-memory resolved values
    pipe["FeatureCheckBehavior"]
    %% pipe: AstraFlow mediator pipeline gate
    feat -->|"bundled into"| ed
    ed -->|"linked via"| sub
    sub -->|"resolved into"| cache
    ovr -->|"overrides"| cache
    cache -->|"checked by"| pipe
```

## أربعة نطاقات

يتعامل كل نطاق مع جانب محدد من دورة حياة الاستحقاقات:

| Domain | Entity | Responsibility | Key Operations |
| --- | --- | --- | --- |
| Features | Feature | Define controllable capabilities (boolean toggle, numeric quota, string config) | CRUD, Seed system features, ValueType validation |
| Editions | Edition, EditionVersion, EditionFeature | Named plans that bundle feature values with versioning | CRUD, Version management, Rollout strategies, Direct-apply |
| Subscriptions | TenantSubscription | Bind tenants to editions with full lifecycle | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew |
| Overrides | TenantFeatureOverride | Per-tenant custom values bypassing edition defaults | Set, Remove, List, Resolve all features |

## سلسلة حل قيم الميزات

عندما يحتاج النظام لتحديد قيمة ميزة لمستأجر، يتبع سلسلة أولوية صارمة. المصدر الأعلى أولوية هو الذي يسود.

<!-- Feature Value Resolution Chain -->
```text
Priority (highest → lowest):

┌─────────────────────────────────────────────────────────────────────────┐
│  1. TenantFeatureOverride  →  Custom value set for THIS specific tenant │
│     Example: "MaxAdmins" = 500 (override for Acme Corp)                 │
├─────────────────────────────────────────────────────────────────────────┤
│  2. EditionFeature         →  Value set in the tenant's active edition  │
│     Example: "MaxAdmins" = 50 (Pro plan default)                        │
├─────────────────────────────────────────────────────────────────────────┤
│  3. Feature.DefaultValue   →  Global fallback for the feature           │
│     Example: "MaxAdmins" = 5 (platform default)                         │
└─────────────────────────────────────────────────────────────────────────┘

Resolution Order:
  Check Override → exists? use it : Check Edition → exists? use it : use Default
```

> [!TIP]
> The resolution chain is evaluated lazily — values are cached after first resolution and invalidated when subscriptions, editions, or overrides change.

## التكامل مع المسار

تدمج SCRIPE الاستحقاقات مباشرة في مسار AstraFlow mediator عبر FeatureCheckBehavior. الأوامر والاستعلامات التي تنفذ IRequireFeature يتم بوابتها تلقائياً.

<!-- IRequireFeature Interface -->
```csharp
// Mark a command to require a feature
public class CreateChatRoomCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "Chat.Enabled";
    
    // ... command properties
    public string Name { get; set; }
    public string Description { get; set; }
}
```

<!-- FeatureCheckBehavior Pipeline -->
```csharp
public class FeatureCheckBehavior<TRequest, TResponse> 
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequireFeature
{
    private readonly IFeatureCache _cache;
    private readonly ICurrentTenantAccessor _tenant;

    public async Task<TResponse> Handle(
        TRequest request, 
        RequestHandlerDelegate<TResponse> next, 
        CancellationToken ct)
    {
        var tenantId = _tenant.TenantId;
        var featureName = request.RequiredFeatureName;
        
        // Resolve: Override → Edition → Default
        var resolved = await _cache.GetResolvedValue(tenantId, featureName);
        
        if (resolved.ValueType == FeatureValueType.Boolean && resolved.Value == "false")
            return Result.Forbidden("Feature is disabled for your plan");
            
        if (resolved.ValueType == FeatureValueType.Numeric)
        {
            var limit = int.Parse(resolved.Value);
            if (limit != -1) // -1 = unlimited
            {
                var usage = await _cache.GetCurrentUsage(tenantId, featureName);
                if (usage >= limit)
                    return Result.Forbidden("Quota exceeded for your plan");
            }
        }
        
        return await next(); // Feature check passed
    }
}
```

> [!TIP]
> لبوابة أمر خلف ميزة، قم ببساطة بتنفيذ IRequireFeature وعيّن RequiredFeatureName لمفتاح الميزة الثابت. لا حاجة لكود إضافي.

## CQRS Command & Query Map

The Entitlements module registers 31 SCRIPE request handlers spanning the four domains. Each command has a corresponding FluentValidation validator for input validation.

| Domain | Commands | Queries |
| --- | --- | --- |
| Features | CreateFeature, UpdateFeature, DeleteFeature | GetFeatures (paginated), GetFeatureById |
| Editions | CreateEdition, UpdateEdition, DeleteEdition, SetEditionFeatures, DirectApplyFeatures, CreateEditionVersion, PublishEditionVersion, RollbackEditionVersion | GetEditions, GetEditionById, GetEditionFeatures, GetEditionVersions |
| Subscriptions | AssignSubscription, UpgradeSubscription, DowngradeSubscription, SuspendSubscription, ResumeSubscription, CancelSubscription, RenewSubscription | GetSubscriptions, GetSubscriptionById, GetDowngradeImpact, GetTenantActiveSubscription |
| Overrides | SetFeatureOverride, RemoveFeatureOverride | GetTenantOverrides, GetResolvedFeatures |

## Dependency Injection Registration

All Entitlements services are registered via the AddEntitlementsModule extension method in DependencyInjection.cs. The module follows SCRIPE's standard registration pattern.

<!-- DependencyInjection.cs -->
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddEntitlementsModule(
        this IServiceCollection services, IConfiguration config)
    {
        // Domain repositories
        services.AddScoped<IFeatureRepository, FeatureRepository>();
        services.AddScoped<IEditionRepository, EditionRepository>();
        services.AddScoped<ISubscriptionRepository, SubscriptionRepository>();
        services.AddScoped<IFeatureOverrideRepository, FeatureOverrideRepository>();
        
        // Application services
        services.AddScoped<IFeatureCache, FeatureCache>();
        services.AddScoped<IEditionConstraintValidator, EditionConstraintValidator>();
        services.AddScoped<IDowngradeImpactValidator, DowngradeImpactValidator>();
        services.AddScoped<IOverflowPolicyExecutor, OverflowPolicyExecutor>();
        services.AddScoped<IQuotaCounterProvisioner, QuotaCounterProvisioner>();
        
        // AstraFlow mediator pipeline behavior
        services.AddTransient(typeof(IPipelineBehavior<,>), 
            typeof(FeatureCheckBehavior<,>));
        
        // Startup seeder (seeds system features)
        services.AddTransient<IStartupSeeder, EntitlementsStartupSeeder>();
        
        return services;
    }
}
```

## هيكل الواجهة الخلفية

تتبع الواجهة الخلفية للاستحقاقات تخطيط وحدة البنية النظيفة القياسي في SCRIPE مع طبقات النطاق والتطبيق والبنية التحتية.

<!-- Backend Module Structure -->
```text
Entitlements/
├── Entitlements.Domain/
│   ├── Entities/
│   │   ├── Feature.cs                  # Controllable capability
│   │   ├── Edition.cs                  # Named plan (Basic, Pro, Enterprise)
│   │   ├── EditionFeature.cs           # Feature value within an edition
│   │   ├── EditionVersion.cs           # Versioned snapshot of edition features
│   │   ├── TenantSubscription.cs       # Tenant ↔ Edition binding
│   │   ├── TenantFeatureOverride.cs    # Per-tenant custom value
│   │   └── QuotaCounter.cs            # Usage tracking for numeric features
│   ├── Interfaces/
│   │   ├── IFeatureRepository.cs
│   │   ├── IEditionRepository.cs
│   │   ├── ISubscriptionRepository.cs
│   │   └── IFeatureOverrideRepository.cs
│   ├── Enums/
│   │   ├── FeatureValueType.cs         # Boolean, Numeric, String
│   │   ├── OverflowPolicy.cs           # Block, Warn, Allow
│   │   ├── SubscriptionType.cs         # Monthly, Annual, Lifetime, Trial
│   │   ├── SubscriptionStatus.cs       # Active, Suspended, Cancelled, Expired
│   │   ├── RolloutStrategy.cs          # Immediate, Gradual, Manual
│   │   └── ExpiryBehavior.cs           # Downgrade, Suspend, Grace
│   └── Specifications/
│       └── FeatureSearchSpec.cs
├── Entitlements.Application/
│   ├── Commands/
│   │   ├── Features/     # CreateFeature, UpdateFeature, DeleteFeature
│   │   ├── Editions/     # CRUD + SetFeatures + DirectApply + Versions
│   │   ├── Subscriptions/ # Assign, Upgrade, Downgrade, Suspend, Resume, Cancel
│   │   └── Overrides/    # SetOverride, RemoveOverride
│   ├── Queries/
│   │   ├── Features/     # GetFeatures, GetFeatureById
│   │   ├── Editions/     # GetEditions, GetById, GetFeatures, GetVersions
│   │   ├── Subscriptions/ # GetSubscriptions, GetById, GetDowngradeImpact
│   │   └── Overrides/    # GetOverrides, GetResolvedFeatures
│   ├── DTOs/             # Request/Response DTOs
│   ├── Mapping/          # explicit DTO mapping rules
│   ├── Services/
│   │   └── EditionConstraintValidator.cs
│   └── Abstractions/
│       ├── IFeatureCache.cs
│       ├── IDowngradeImpactValidator.cs
│       ├── IOverflowPolicyExecutor.cs
│       └── IQuotaCounterProvisioner.cs
└── Entitlements.Infrastructure/
    ├── EntitlementsDbContextFactory.cs
    ├── EntitlementsStartupSeeder.cs
    ├── Persistence/
    │   ├── FeatureRepository.cs
    │   ├── EditionRepository.cs
    │   ├── SubscriptionRepository.cs
    │   └── FeatureOverrideRepository.cs
    ├── Caching/
    │   ├── FeatureCache.cs
    │   └── NoOpFeatureCache.cs
    └── DependencyInjection.cs
```

## هيكل الواجهة الأمامية

تعكس الواجهة الأمامية الواجهة الخلفية بأربع وحدات فرعية (الإصدارات، الميزات، الاشتراكات، التجاوزات).

<!-- Frontend Module Structure -->
```text
src/modules/entitlements/
├── editions/                    # Edition management
│   └── src/
│       ├── domain/
│       │   ├── entities/        # Edition.ts, EditionFeature.ts, EditionVersion.ts
│       │   └── interfaces/      # IEditionRepository.ts
│       ├── data/
│       │   ├── models/          # EditionDto.ts, EditionFeatureDto.ts
│       │   ├── mappers/         # EditionMapper.ts
│       │   └── repositories/    # EditionRepository.ts
│       └── presentation/
│           ├── viewmodels/      # useEditionsViewModel.ts, useEditionDetailViewModel.ts
│           ├── views/           # EditionsView.tsx, EditionDetailView.tsx
│           └── components/      # EditionFeaturesTable.tsx, VersionHistory.tsx
├── features/                    # Feature registry
│   └── src/ { domain, data, presentation }
├── subscriptions/               # Subscription lifecycle
│   └── src/ { domain, data, presentation }
└── overrides/                   # Per-tenant overrides
    └── src/ { domain, data, presentation }
```

## وحدات تحكم API

تكشف وحدة الاستحقاقات عن 31 نقطة نهاية API عبر 4 وحدات تحكم، جميعها مصادقة بـ JWT ومحمية بتفويض قائم على الأذونات.

| Controller | Route Prefix | Endpoints | Permission Prefix | Key Operations |
| --- | --- | --- | --- | --- |
| EditionsController | /api/v1/editions | 11 | editions.* | CRUD, SetFeatures, DirectApply, Versions, Publish, Rollback |
| FeaturesController | /api/v1/features | 5 | features.* | CRUD (system features are read-only) |
| SubscriptionsController | /api/v1/subscriptions | 12 | subscriptions.* | Assign, Upgrade, Downgrade, Suspend, Resume, Cancel, Renew, DowngradeImpact |
| TenantFeaturesController | /api/v1/tenants/{id}/features | 4 | features.* | SetOverride, RemoveOverride, GetOverrides, GetResolved |

## With vs Without Entitlements

The following table shows the difference in capabilities when the Entitlements module is enabled versus running without it:

| Capability | Without Entitlements | With Entitlements |
| --- | --- | --- |
| Feature Gating | Manual if/else checks scattered in code | Automatic pipeline-level gating via IRequireFeature |
| Plan Management | Hard-coded tier logic | Dynamic editions with feature bundles |
| Quota Enforcement | No enforcement | Automatic quota tracking with QuotaCounter |
| Plan Changes | Manual DB updates | Safe upgrade/downgrade with impact analysis |
| Custom Deals | Code changes required | Override via API without touching code |
| Version Control | No versioning | Edition versions with rollout strategies |
| Audit Trail | No tracking | Every change audited automatically |
| Reseller Support | Not possible | Tenant-scoped retail editions |

## البديل الاحتياطي NoOp

عندما لا يتم تحميل وحدة الاستحقاقات، تسجل SCRIPE NoOpFeatureCache مما يسمح بمرور أوامر IRequireFeature دون أخطاء.

<!-- NoOpFeatureCache.cs -->
```csharp
/// <summary>
/// Registered when the Entitlements module is not loaded.
/// All features are treated as enabled with unlimited quotas.
/// </summary>
public class NoOpFeatureCache : IFeatureCache
{
    public Task<ResolvedFeature> GetResolvedValue(
        Guid tenantId, string featureName)
    {
        return Task.FromResult(new ResolvedFeature
        {
            Name = featureName,
            Value = "true",          // Always enabled
            ValueType = FeatureValueType.Boolean,
            Source = ResolutionSource.Default,
        });
    }

    public Task<int> GetCurrentUsage(Guid tenantId, string featureName)
        => Task.FromResult(0); // No usage tracked
}
```

> [!NOTE]
> يضمن البديل الاحتياطي NoOp أن الوحدات يمكنها استخدام IRequireFeature بدون اعتماد صارم على وحدة الاستحقاقات.

## Getting Started

Follow these 5 steps to set up the Entitlements system for your platform. Each step builds on the previous one:

<!-- Quick Start Steps -->
```text
Step 1: Define Features
  → POST /api/v1/features
  → Create features like "Chat.Enabled" (Boolean), "MaxAdmins" (Numeric)

Step 2: Create Editions
  → POST /api/v1/editions
  → Create plans like "Basic", "Pro", "Enterprise"
  → Set feature values per edition

Step 3: Assign Subscriptions
  → POST /api/v1/subscriptions
  → Link each tenant to an edition

Step 4: Gate Commands (Optional)
  → Implement IRequireFeature on commands
  → FeatureCheckBehavior automatically enforces

Step 5: Apply Overrides (Optional)
  → POST /api/v1/tenants/{id}/features/overrides
  → Give specific tenants custom values
```

---

## See Also

- [الإصدارات](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [الميزات](../../technical-docs/09-modules/entitlements)
- [تجاوزات الميزات](../../technical-docs/09-modules/entitlements)
- [مسار CQRS](../../technical-docs/02-architecture)



---

# ربط Stripe والعمولات

وثائق مفصلة لتأهيل المستأجرين، والحسابات المخصصة، وتقسيم المدفوعات، وإدارة عمولات المنصة.

توفر وحدة Stripe Connect إمكانية الفوترة متعددة المستأجرين. وهي تمكن مستأجري المنصة من ربط حسابات Stripe الخاصة بهم لتلقي المدفوعات من عملائهم. كما تدعم محرك عمولات منصة مؤتمت لجمع الرسوم على معاملات المستأجرين.

## سير عمل تأهيل المستأجرين

يتأهل المستأجرون إلى مركز الدفع باستخدام تدفق تأهيل الخدمة الذاتية OAuth أو Custom.

### Step 1: إطلاق التأهيل

ينقر مدير المستأجر على 'ربط Stripe' في لوحة التحكم، مما يرسل أمراً لاسترداد رابط تأهيل صالح لمرة واحدة.

### Step 2: التحقق من Stripe

يتم توجيه المستأجر إلى بوابة تأهيل Stripe للتحقق من تفاصيل أعماله وحساباته البنكية وحالة الامتثال.

### Step 3: تفعيل الحساب

عند الاكتمال، يعيد Stripe التوجيه إلى SCRIPE. يلتقط معالج أحداث الويب تحديثات الحساب ويفعل حالة بوابة دفع المستأجر.

## محرك عمولات المنصة

جمع رسوم المعاملات على مبيعات المستأجر ديناميكياً من خلال نظام محاسبة يعتمد على دفتر الأستاذ المالي.

<!-- CommissionEntities.cs -->
<!-- highlight lines: 3, 11, 23 -->
```csharp
public class PlatformCommission : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal Percentage { get; set; }
    public decimal FixedFee { get; set; }
    public string Currency { get; set; } = "USD";
    public bool IsActive { get; set; } = true;
}

public class CommissionLedgerEntry : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TransactionAmount { get; set; }
    public decimal CommissionAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public string ReferenceType { get; set; } = string.Empty;
    public string ReferenceId { get; set; } = string.Empty;
    public LedgerStatus Status { get; set; } = LedgerStatus.Pending;
}

public class CommissionInvoice : AuditableEntity
{
    public Guid TenantId { get; set; }
    public decimal TotalAmount { get; set; }
    public string Currency { get; set; } = "USD";
    public DateTime BillingPeriodStart { get; set; }
    public DateTime BillingPeriodEnd { get; set; }
    public CommissionInvoiceStatus Status { get; set; } = CommissionInvoiceStatus.Unpaid;
}
```

## نقاط نهاية مركز الدفع

يتم إدارة نقاط النهاية لربط Stripe وعمولات المنصة بواسطة StripeConnectController و TenantStripeConnectController و CommissionsController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/stripe-connect/onboard` | بدء جلسة تأهيل Stripe Connect للمستأجر | AdminOnly | `stripe_connect.onboard` |
| `GET` | `/api/v1/stripe-connect/account-status` | استرجاع حالة حساب المستأجر المتصل الحالية وحالة عوائده المالية | AdminOnly | `stripe_connect.view` |
| `GET` | `/api/v1/commissions/dashboard` | الحصول على الإحصاءات العامة والاتجاهات والإجماليات لعمولات المنصة | AdminOnly | `commissions.view` |
| `GET` | `/api/v1/commissions/invoices` | قائمة فواتير عمولات النظام مع فلاتر الحالة | AdminOnly | `commissions.view` |
| `POST` | `/api/v1/commissions/invoices/{id}/waive` | الإعفاء عن فاتورة عمولة مستأجر معينة (تُعلم كمدفوعة) | AdminOnly | `commissions.waive` |
| `POST` | `/api/v1/commissions/invoices/{id}/retry` | إطلاق محاولة خصم يدوية فورية لفاتورة عمولة المستأجر | AdminOnly | `commissions.retry_charge` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [محرك الفوترة](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)



---

# الإصدارات

خطط اشتراك مسماة مع حزم ميزات وسياسات تجاوز الحدود وإصدارات واستراتيجيات طرح.

الإصدارات هي خطط مسماة (مثل Basic، Pro، Enterprise) تجمع قيم الميزات معاً. يشترك كل مستأجر في إصدار يحدد أذونات وصوله للميزات. تدعم الإصدارات الإصدار المتدرج مع استراتيجيات طرح متحكم بها.

## كيان الإصدار

الإصدار هو خطة مسماة تجمع قيم الميزات. إصدارات النظام تُنشأ من قبل مسؤولي المنصة؛ إصدارات التجزئة تُنشأ من قبل مستأجري التجزئة.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Display name (e.g. 'Pro', 'Enterprise') |
| Description | string? | Human-readable description of the plan |
| IsSystemEdition | bool | true = created by platform admin, false = retail edition |
| CreatedByTenantId | Guid? | If retail edition, the tenant that created it |
| OverflowPolicy | enum | What happens on downgrade: Block, Warn, Allow |
| IsActive | bool | Whether the edition can be subscribed to |
| Price | decimal? | Optional pricing for display purposes |
| BillingCycle | string? | Monthly, Annual, Lifetime, Custom |
| MaxTenants | int? | Maximum tenants that can subscribe (-1 = unlimited) |
| SortOrder | int | Display order in edition list |
| CreatedAt | DateTime | When the edition was created |
| UpdatedAt | DateTime? | When the edition was last modified |

<!-- Edition Entity -->
```csharp
public class Edition : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public bool IsSystemEdition { get; set; } = true;
    public Guid? CreatedByTenantId { get; set; }
    public OverflowPolicy OverflowPolicy { get; set; } = OverflowPolicy.Warn;
    public bool IsActive { get; set; } = true;
    public decimal? Price { get; set; }
    public string? BillingCycle { get; set; }
    public int? MaxTenants { get; set; }
    public int SortOrder { get; set; }

    // Navigation properties
    public ICollection<EditionFeature> Features { get; set; } = [];
    public ICollection<EditionVersion> Versions { get; set; } = [];
    public ICollection<TenantSubscription> Subscriptions { get; set; } = [];
}
```

## System vs Retail Editions

SCRIPE supports two types of editions: System editions created by platform admins visible to all tenants, and Retail editions created by reseller tenants for their child tenants only.

| Type | Created By | Visible To | Can Subscribe | Use Case |
| --- | --- | --- | --- | --- |
| System Edition | Platform SuperAdmin | All tenants | Any tenant | Standard platform plans (Basic, Pro, Enterprise) |
| Retail Edition | Reseller tenant | Creator + child tenants | Child tenants only | Reseller creating custom plans for sub-tenants |

> [!NOTE]
> Tenant administrators only see system editions plus their own retail editions. During drill-down, the system admin sees only the drilled-down tenant's visible editions (system + that tenant's retail). This ensures edition isolation between reseller tenants.

## سياسة تجاوز الحدود

عندما يتم تخفيض مستأجر إلى إصدار بحدود أقل، قد تتجاوز موارده الحالية الحدود الجديدة. تحدد سياسة التجاوز ما يحدث:

| Policy | Behavior | When to Use |
| --- | --- | --- |
| Block | Prevents downgrade if any feature would overflow. Returns 409 Conflict with details. | Strict enforcement — tenant must clean up first |
| Warn | Allows the downgrade but logs a warning. Existing resources above the new limit continue to work, but new ones are blocked. | Soft enforcement — graceful transition period |
| Allow | Silently allows the downgrade. No restrictions on existing resources. | Lenient — existing resources are grandfathered |

<!-- OverflowPolicy Enum -->
```csharp
public enum OverflowPolicy
{
    /// <summary>Block downgrade if any resource exceeds the new limit</summary>
    Block = 0,
    
    /// <summary>Allow downgrade but warn; existing resources grandfathered</summary>
    Warn = 1,
    
    /// <summary>Silently allow downgrade; no enforcement on existing data</summary>
    Allow = 2,
}
```

## ميزات الإصدار

يحتوي كل إصدار على مجموعة من سجلات EditionFeature التي تربط الميزات بقيمها ضمن تلك الخطة.

| Property | Type | Description |
| --- | --- | --- |
| EditionId | Guid | FK to the parent Edition |
| FeatureId | Guid | FK to the Feature being configured |
| Value | string | The feature value for this edition (interpreted by Feature.ValueType) |

<!-- EditionFeature Entity -->
```csharp
public class EditionFeature
{
    public Guid EditionId { get; set; }
    public Edition Edition { get; set; } = null!;
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Interpreted as: bool (Boolean), int (Numeric), or string (String)
}
```

> [!TIP]
> Features not explicitly set in an edition fall back to Feature.DefaultValue. You only need to configure features that differ from the global default.

## إصدارات الإصدار

توفر إصدارات الإصدار نظام إصدار وطرح لتغييرات الميزات. بدلاً من تعديل الميزات مباشرة، يمكن للمسؤولين إنشاء إصدار جديد واختيار استراتيجية طرح ونشره.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Version identifier |
| EditionId | Guid | FK to parent Edition |
| VersionNumber | int | Auto-incrementing version number (1, 2, 3...) |
| FeaturesSnapshot | JSON | Complete snapshot of all feature values at this version |
| ChangeNotes | string? | Description of what changed |
| RolloutStrategy | enum | How to deploy: Immediate, Gradual, Manual |
| Status | enum | Draft, Published, RolledBack |
| PublishedAt | DateTime? | When the version was published |
| PublishedBy | Guid? | Who published the version |
| CreatedAt | DateTime | When the version was created |

```mermaid
graph LR
    draft["Draft"]
    %% draft: Created, not applied
    pub["Published"]
    %% pub: Applied to subscribers
    rb["Rolled Back"]
    %% rb: Reverted to previous
    draft -->|"Publish"| pub
    pub -->|"Rollback"| rb
```

## استراتيجيات الطرح

عند نشر إصدار، يختار المسؤولون كيفية نشر التغييرات للمستأجرين المشتركين:

| Strategy | Behavior | Use Case |
| --- | --- | --- |
| Immediate | All subscribed tenants receive the new feature values instantly upon publish | Urgent fixes, security patches, small changes |
| Gradual | Tenants are migrated in batches (configurable batch size and delay) | Large changes where you want to monitor impact |
| Manual | Tenants must be manually assigned the new version via API | Controlled rollouts, beta programs, VIP tenants first |

## التطبيق الفوري مقابل الحفظ كإصدار

توفر SCRIPE طريقتين لتحديث ميزات الإصدار، كل منهما مناسبة لسيناريوهات مختلفة:

|  | Apply Now (Direct) | Save as Version |
| --- | --- | --- |
| Speed | Instant — changes take effect immediately | Requires create → review → publish |
| Audit Trail | Logged as a single mutation | Full version history with change notes |
| Rollback | Must manually revert changes | One-click rollback to any previous version |
| Rollout Control | All-or-nothing | Immediate, Gradual, or Manual per-tenant |
| Best For | Urgent fixes, small tweaks | Major plan updates, feature launches |

> [!TIP]
> استخدم 'التطبيق الفوري' للإصلاحات العاجلة والتغييرات الصغيرة. استخدم 'الحفظ كإصدار' لتحديثات الخطط الكبيرة.

## نقاط نهاية API

يكشف وحدة التحكم في الإصدارات عن 11 نقطة نهاية لإدارة الإصدارات وميزاتها ودورة حياة الإصدارات:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/editions` | List all editions (paginated, filterable) | JWT | `editions.view` |
| `GET` | `/api/v1/editions/{id}` | Get edition details by ID | JWT | `editions.view` |
| `POST` | `/api/v1/editions` | Create a new edition | JWT | `editions.create` |
| `PUT` | `/api/v1/editions/{id}` | Update edition metadata | JWT | `editions.update` |
| `DELETE` | `/api/v1/editions/{id}` | Soft-delete an edition | JWT | `editions.delete` |
| `GET` | `/api/v1/editions/{id}/features` | List features configured for this edition | JWT | `editions.view` |
| `PUT` | `/api/v1/editions/{id}/features` | Set/update features for this edition | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/features/apply` | Apply feature changes immediately (no versioning) | JWT | `editions.update` |
| `GET` | `/api/v1/editions/{id}/versions` | List all versions for this edition | JWT | `editions.view` |
| `POST` | `/api/v1/editions/{id}/versions` | Create a new draft version with feature snapshot | JWT | `editions.update` |
| `POST` | `/api/v1/editions/{id}/versions/{vId}/publish` | Publish a draft version with chosen rollout strategy | JWT | `editions.update` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [الميزات](../../technical-docs/09-modules/entitlements)



---

# الاشتراكات

ربط المستأجر بالإصدار مع إدارة دورة حياة كاملة، تسعير متعدد العملات، عروض ترويجية، تجارب، تخفيضات، سلوك انتهاء الصلاحية، وتصدير تحليلات متقدم.

تربط الاشتراكات المستأجرين بالإصدارات (الخطط). لكل مستأجر اشتراك أساسي يحدد إصداره، واختيارياً اشتراكات إضافية للقدرات الإضافية. يتعامل نظام الاشتراكات مع دورة الحياة الكاملة — مع دعم مدمج للتسعير متعدد العملات وتتبع الخصومات الترويجية.

## كيان الاشتراك

يربط TenantSubscription المستأجر بإصدار مع تتبع دورة الحياة. يدعم أنواع وحالات اشتراك متعددة.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant this subscription belongs to |
| EditionId | Guid | The edition (plan) the tenant is subscribed to |
| SubscriptionType | enum | Monthly, Annual, Lifetime, Trial |
| Status | enum | Active, Suspended, Cancelled, Expired, PendingActivation |
| StartDate | DateTime | When the subscription started |
| EndDate | DateTime? | When the subscription ends (null for lifetime) |
| TrialEndDate | DateTime? | Trial expiration (if trial subscription) |
| IsTrialConverted | bool | Whether the trial was converted to a paid plan |
| ExpiryBehavior | enum | What happens on expiry: Downgrade, Suspend, Grace |
| GracePeriodDays | int? | Days after expiry before enforcement (if Grace behavior) |
| SuspendedAt | DateTime? | When the subscription was suspended |
| SuspendedReason | string? | Reason for suspension |
| CancelledAt | DateTime? | When the subscription was cancelled |
| CancellationReason | string? | Reason for cancellation |
| LastBillingDate | DateTime? | Last successful billing date |
| NextBillingDate | DateTime? | Next billing date |
| AutoRenew | bool | Whether to auto-renew on expiry |
| AssignedBy | Guid | Admin who assigned the subscription |
| EditionVersionId | Guid? | Pinned edition version (null = latest) |
| CreatedAt | DateTime | When the subscription was created |
| UpdatedAt | DateTime? | Last modification timestamp |

## دورة حياة الحالة

تنتقل الاشتراكات عبر سلسلة من الحالات خلال دورة حياتها:

```mermaid
graph LR
    pending["Pending"]
    %% pending: Awaiting activation
    active["Active"]
    %% active: Full access
    suspended["Suspended"]
    %% suspended: Access paused
    cancelled["Cancelled"]
    %% cancelled: Terminated
    expired["Expired"]
    %% expired: Past end date
    pending -->|"Activate"| active
    active -->|"Suspend"| suspended
    suspended -->|"Resume"| active
    active -->|"Cancel"| cancelled
    active -->|"End date passes"| expired
```

## أنواع الاشتراكات

لكل اشتراك نوع يحدد دورة الفوترة وسلوكه:

| Type | Duration | Billing | Auto-Renew | Use Case |
| --- | --- | --- | --- | --- |
| Monthly | 30 days | Recurring monthly | Yes (configurable) | Standard SaaS billing |
| Annual | 365 days | Recurring yearly | Yes (configurable) | Discounted yearly plans |
| Lifetime | Unlimited | One-time | N/A | Perpetual licenses, early adopter deals |
| Trial | 7-30 days (configurable) | Free | No | Free trial before committing |

## سلوك انتهاء الصلاحية

عندما ينتهي اشتراك، يحدد إعداد ExpiryBehavior ما يحدث بعد ذلك:

| Behavior | When Triggered | What Happens | Ideal For |
| --- | --- | --- | --- |
| Downgrade | Subscription end date passes | Tenant auto-assigned to a free/basic edition | Freemium models — always have a free tier |
| Suspend | Subscription end date passes | Tenant access is fully blocked, data preserved | Strict enforcement — pay or lose access |
| Grace | Subscription end date passes | Full access for GracePeriodDays, then suspend | Give tenants time to renew (e.g. 7-day grace) |

<!-- ExpiryBehavior Enum -->
```csharp
public enum ExpiryBehavior
{
    /// <summary>Auto-assign tenant to the default/free edition</summary>
    Downgrade = 0,
    
    /// <summary>Suspend the tenant's access entirely</summary>
    Suspend = 1,
    
    /// <summary>Allow a grace period before suspending</summary>
    Grace = 2,
}
```

## Subscription Operations

The subscription module supports a comprehensive set of lifecycle operations. Each operation transitions the subscription to a new state with full audit tracking.

### Assign Subscription

Create a new subscription linking a tenant to an edition. If the tenant already has an active subscription, the previous one is automatically cancelled. Supports optional currency, promo code, and expiry behavior parameters.

<!-- POST /api/v1/subscriptions -->
```json
{
  "tenantId": "550e8400-e29b-41d4-a716-446655440000",
  "editionId": "660e8400-e29b-41d4-a716-446655440001",
  "subscriptionType": "Monthly",
  "autoRenew": true,
  "expiryBehavior": "Grace",
  "gracePeriodDays": 7
}
```

### Upgrade & Downgrade

Tenants can move between editions. Upgrades apply immediately with the new edition's features taking effect right away. Downgrades check the OverflowPolicy first to handle resources that exceed new limits.

> [!WARNING]
> عند التخفيض، تحدد سياسة تجاوز الحدود للإصدار المستهدف ما يحدث للموارد التي تتجاوز الحدود الجديدة.

### تحليل تأثير التخفيض

قبل تغيير إصدار المستأجر، استخدم نقطة نهاية تأثير التخفيض لمعاينة الموارد التي ستتجاوز الحدود.

<!-- GET /api/v1/subscriptions/{id}/downgrade-impact?targetEditionId={edId} -->
```json
{
  "canDowngrade": false,
  "impacts": [
    {
      "featureName": "MaxAdmins",
      "currentValue": "50",
      "newValue": "5",
      "currentUsage": 12,
      "isOverflow": true,
      "overflowAmount": 7,
      "resolution": "Must remove 7 admins before downgrading"
    },
    {
      "featureName": "Chat.Enabled",
      "currentValue": "true",
      "newValue": "false",
      "currentUsage": null,
      "isOverflow": false,
      "resolution": "Feature will be disabled"
    }
  ],
  "overflowPolicy": "Block",
  "recommendation": "Remove 7 admin users or choose a plan with ≥12 admin slots"
}
```

### Trial Conversion

Trial subscriptions have a TrialEndDate. When a trial is upgraded to a paid plan, IsTrialConverted is set to true and the subscription transitions to the new type. If the trial expires without conversion, ExpiryBehavior determines what happens next.

```mermaid
graph LR
    trial["Trial"]
    %% trial: Free trial period
    convert["Convert"]
    %% convert: Choose paid plan
    paid["Paid"]
    %% paid: Full subscription
    exp["Expired"]
    %% exp: Trial not converted
    trial -->|"Upgrade"| convert
    convert -->|"Auto-assign"| paid
    trial -->|"TrialEndDate passes"| exp
```

## التجديد — نمط الصف الجديد (B2)

تُنشئ التجديدات صفاً جديداً في TenantSubscription بدلاً من الكتابة فوق السجل القائم (نمط Stripe). يتم تعليم الاشتراك القديم بحالة منتهي الصلاحية (IsActive=false)، بينما يُنشأ صف جديد بمعرّف جديد وتاريخ بدء جديد وتسعير مُعاد حسابه وتفاصيل العروض المنقولة. هذا يحفظ مسار تدقيق إيرادات كامل لكل دورة فوترة.

### مسار تدقيق الإيرادات

تُنتج كل دورة فوترة صفاً غير قابل للتغيير في قاعدة البيانات مع تسعير ثابت وقت التجديد. يتيح ذلك تقارير مالية دقيقة: اتجاهات MRR، تحليل الاشتراكات الملغاة حسب الفترة، وتتبع الاستردادات لكل دورة.

## تتبع انتهاء العرض الترويجي (A1)

عند تطبيق عرض ترويجي بمدة DurationDays > 0، يحسب النظام طابعاً زمنياً لـ PromotionExpiresAt. عند كل تجديد، يتحقق المعالج مما إذا كان UtcNow > PromotionExpiresAt — إذا انتهى العرض، يُزال الخصم ولا يُنقل إلى صف الاشتراك الجديد.

## التزامن التفاؤلي (E1)

يحتوي كل TenantSubscription على ConcurrencyStamp (Guid) مع [ConcurrencyCheck]. يُحدَّث الطابع عند كل عملية كتابة. يمنع ذلك حالات التسابق — مثل إلغاء متزامن + مهمة تسوية — عبر طرح DbUpdateConcurrencyException عند حدوث تصادم.

## التحقق من المدخلات (G1)

تمتلك جميع أوامر الاشتراك الثمانية مدققات FluentValidation مخصصة. تستخدم المدققات ILocalizer لرسائل خطأ مترجمة (EN + AR). تشمل القواعد: لا يمكن التجديد كتجريبي، مبالغ استرداد موجبة، حدود طول النصوص.

## التكامل عبر الوحدات (H1)

تنشر أحداث دورة حياة الاشتراك أحداث نطاق تستهلكها وحدة الهوية. عند تعليق اشتراك، يتم تعطيل جميع مسؤولي المستأجر مع DeactivationReason='SubscriptionSuspended'. عند الاستئناف، يُعاد تفعيل المسؤولين المعطلين بسبب التعليق فقط.

> [!TIP]
> ثلاثة أسباب للتعطيل: 'يدوي' (لا يُعاد تفعيله تلقائياً)، 'SubscriptionSuspended' (يُعاد تفعيله عند الاستئناف)، 'SubscriptionExpired' (يُعطَّل عند انتهاء الصلاحية).

## نقاط نهاية API

يقدم وحدة تحكم الاشتراكات 13 نقطة نهاية تغطي دورة حياة الاشتراك الكاملة:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/subscriptions` | List all subscriptions (paginated, filterable by status/type/tenant) | JWT | `subscriptions.view` |
| `GET` | `/api/v1/subscriptions/{id}` | Get subscription details by ID | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions` | Create a new subscription (assign tenant to edition with currency/promo) | JWT | `subscriptions.create` |
| `POST` | `/api/v1/subscriptions/{id}/upgrade` | Upgrade to a higher edition | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/downgrade` | Downgrade to a lower edition (checks OverflowPolicy) | JWT | `subscriptions.update` |
| `GET` | `/api/v1/subscriptions/{id}/downgrade-impact` | Preview downgrade impact before executing | JWT | `subscriptions.view` |
| `POST` | `/api/v1/subscriptions/{id}/suspend` | Suspend subscription (block tenant access) | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/resume` | Resume a suspended subscription | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/cancel` | Cancel subscription permanently | JWT | `subscriptions.update` |
| `POST` | `/api/v1/subscriptions/{id}/renew` | Renew an expiring subscription | JWT | `subscriptions.update` |
| `GET` | `/api/v1/tenants/{tenantId}/subscription` | Get the active subscription for a specific tenant | JWT | `subscriptions.view` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [الإصدارات](../../technical-docs/09-modules/entitlements)
- [تجاوزات الميزات](../../technical-docs/09-modules/entitlements)



---

# الميزات

قدرات المنصة القابلة للتحكم بأنواع Boolean و Numeric و String.

الميزات هي اللبنات الأساسية لنظام الاستحقاقات. تمثل كل ميزة قدرة قابلة للتحكم — مفتاح تشغيل/إيقاف، حصة رقمية، أو إعداد نصي. لكل ميزة مفتاح نظام ثابت (Name) لا يتغير أبداً.

## كيان الميزة

تحدد الميزة قدرة منصة قابلة للتحكم. حقل Name هو مفتاح نظام ثابت يُستخدم في الكود.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| Name | string | Unique system key (e.g. 'Chat.Enabled', 'MaxAdmins') |
| DisplayName | string | Human-readable name for UI display |
| Description | string? | Detailed description of what this feature controls |
| Category | string? | Grouping category (e.g. 'Communication', 'Security', 'Limits') |
| ValueType | enum | Boolean, Numeric, String |
| DefaultValue | string | Fallback value when no edition or override specifies one |
| IsSystem | bool | System features are read-only (seeded, cannot be deleted) |
| IsVisible | bool | Whether to show this feature in the admin UI |
| MinValue | string? | Minimum allowed value (for Numeric type) |
| MaxValue | string? | Maximum allowed value (for Numeric type, -1 = unlimited) |
| AllowedValues | string? | Comma-separated valid values (for String type) |
| SortOrder | int | Display order in feature list |
| CreatedAt | DateTime | When the feature was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- Feature Entity -->
```csharp
public class Feature : AuditableEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;        // Unique system key
    public string DisplayName { get; set; } = string.Empty;  // UI label
    public string? Description { get; set; }
    public string? Category { get; set; }                    // Grouping
    
    public FeatureValueType ValueType { get; set; } = FeatureValueType.Boolean;
    public string DefaultValue { get; set; } = "false";     // Global fallback
    
    public bool IsSystem { get; set; }                      // Read-only if true
    public bool IsVisible { get; set; } = true;
    
    // Validation constraints (Numeric features)
    public string? MinValue { get; set; }                   // e.g. "0"
    public string? MaxValue { get; set; }                   // e.g. "1000", "-1" = unlimited
    public string? AllowedValues { get; set; }              // e.g. "light,dark,custom"
    
    public int SortOrder { get; set; }
}
```

## أنواع القيم

تُخزن قيم الميزات كنصوص لكن تُفسر حسب ValueType الخاص بها.

| Type | Stored As | Example Values | Quota Tracking | Use Case |
| --- | --- | --- | --- | --- |
| Boolean | "true" / "false" | "true" | No | Toggle capabilities on/off (Chat.Enabled, SSO.Enabled) |
| Numeric | Integer string | "50", "1000", "-1" (unlimited) | Yes (QuotaCounter) | Resource limits (MaxAdmins, MaxStorage, MaxApiCalls) |
| String | Arbitrary string | "dark", "premium", "custom-logo.png" | No | Configuration values (Theme, LogoUrl, SupportTier) |

<!-- FeatureValueType Enum -->
```csharp
public enum FeatureValueType
{
    /// <summary>On/Off toggle, stored as "true" or "false"</summary>
    Boolean = 0,
    
    /// <summary>Numeric limit, stored as integer string. -1 = unlimited</summary>
    Numeric = 1,
    
    /// <summary>Arbitrary string configuration value</summary>
    String = 2,
}
```

> [!TIP]
> للميزات الرقمية، استخدم -1 لتمثيل 'غير محدود'. يتعرف FeatureCheckBehavior على -1 كقيمة خاصة ولا يحجب الطلبات أبداً.

## ميزات النظام مقابل المخصصة

تميز SCRIPE بين ميزات النظام (المزروعة عند بدء التشغيل، للقراءة فقط) والميزات المخصصة (المنشأة من قبل المسؤولين):

|  | System Features | Custom Features |
| --- | --- | --- |
| Created By | Startup seeder (EntitlementsStartupSeeder) | Platform admin via API |
| Deletable | No (ISoftDeletable guarded) | Yes |
| Editable | Only DefaultValue and Description | Fully editable |
| Purpose | Core platform capabilities | Tenant-specific extensions |
| Examples | Chat.Enabled, MaxAdmins, SSO.Enabled | CustomReports, MaxProjects, WhiteLabel |

## Feature Seeding

System features are automatically seeded at application startup by EntitlementsStartupSeeder. The seeder checks if each system feature already exists (by Name) and only creates missing ones — existing features are never overwritten.

<!-- EntitlementsStartupSeeder.cs -->
```csharp
public class EntitlementsStartupSeeder : IStartupSeeder
{
    private readonly IFeatureRepository _features;

    public async Task SeedAsync(CancellationToken ct)
    {
        var systemFeatures = new[]
        {
            new Feature 
            { 
                Name = "Chat.Enabled", 
                DisplayName = "Chat", 
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Communication"
            },
            new Feature 
            { 
                Name = "MaxAdmins", 
                DisplayName = "Maximum Administrators",
                ValueType = FeatureValueType.Numeric,
                DefaultValue = "5",
                MinValue = "1",
                MaxValue = "-1",
                IsSystem = true,
                Category = "Limits"
            },
            new Feature 
            { 
                Name = "SSO.Enabled", 
                DisplayName = "Single Sign-On",
                ValueType = FeatureValueType.Boolean,
                DefaultValue = "false",
                IsSystem = true,
                Category = "Security"
            },
        };

        foreach (var feature in systemFeatures)
        {
            if (!await _features.ExistsByNameAsync(feature.Name, ct))
                await _features.AddAsync(feature, ct);
        }
    }
}
```

## Quota Tracking (QuotaCounter)

Numeric features support automatic quota enforcement via the QuotaCounter entity. The FeatureCheckBehavior checks the current usage against the resolved limit for every IRequireFeature command targeting a numeric feature.

| Property | Type | Description |
| --- | --- | --- |
| TenantId | Guid | The tenant owning this counter |
| FeatureName | string | The numeric feature being tracked |
| CurrentUsage | int | Current resource count |
| LastUpdated | DateTime | When usage was last updated |

<!-- Quota Enforcement Flow -->
```csharp
// Inside FeatureCheckBehavior for Numeric features:
if (resolved.ValueType == FeatureValueType.Numeric)
{
    var limit = int.Parse(resolved.Value);
    
    if (limit == -1) 
        return await next(); // -1 = unlimited, skip check
    
    var counter = await _quotaCounterProvider.GetCounter(tenantId, featureName);
    
    if (counter.CurrentUsage >= limit)
    {
        return Result.Forbidden(
            $"Quota exceeded: {featureName} " +
            $"(usage: {counter.CurrentUsage}, limit: {limit})");
    }
    
    // Increment counter after successful operation
    await _quotaCounterProvider.Increment(tenantId, featureName);
    
    return await next();
}
```

## ذاكرة التخزين المؤقت للميزات

تُخزن قيم الميزات المحلولة مؤقتاً في IFeatureCache لتجنب استعلامات قاعدة البيانات عند كل طلب.

```mermaid
graph TD
    req["Feature Request"]
    %% req: IRequireFeature command
    cache["FeatureCache"]
    %% cache: In-memory cache
    miss["Cache Miss"]
    %% miss: First access
    resolve["Resolution Chain"]
    %% resolve: Override → Edition → Default
    hit["Cache Hit"]
    %% hit: Instant return
    req -->|"GetResolvedValue()"| cache
    cache -->|"exists?"| hit
    cache -->|"not found"| miss
    miss -->|"query DB"| resolve
    resolve -->|"store result"| cache
```

> [!NOTE]
> The cache is automatically invalidated when: (1) an edition's features are modified, (2) a subscription is assigned/changed, (3) an override is set/removed. No manual cache busting is needed.

## IRequireFeature Pattern

To gate any CQRS command behind a feature check, simply implement the IRequireFeature marker interface. The FeatureCheckBehavior automatically intercepts the request, resolves the tenant's feature value, and rejects if disabled or over quota.

<!-- Using IRequireFeature -->
```csharp
// Step 1: Mark your command
public class SendBulkEmailCommand : ICommand, IRequireFeature
{
    public string RequiredFeatureName => "BulkEmail.Enabled";
    
    public List<string> Recipients { get; set; } = [];
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
}

// Step 2: That's it! FeatureCheckBehavior handles the rest.
// If "BulkEmail.Enabled" is false for the tenant → 403 Forbidden
// If "BulkEmail.Enabled" is true → command proceeds normally

// For numeric features with quotas:
public class CreateProjectCommand : ICommand<Guid>, IRequireFeature
{
    public string RequiredFeatureName => "MaxProjects";
    
    // FeatureCheckBehavior checks: current_projects < MaxProjects limit
    // If over limit → 403 "Quota exceeded"
    // If under limit → auto-increment QuotaCounter + proceed
}
```

## نقاط نهاية API

The Features controller exposes 5 CRUD endpoints. System features cannot be deleted:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/features` | List all features (paginated, filterable by category/type) | JWT | `features.view` |
| `GET` | `/api/v1/features/{id}` | Get feature details by ID | JWT | `features.view` |
| `POST` | `/api/v1/features` | Create a new custom feature | JWT | `features.create` |
| `PUT` | `/api/v1/features/{id}` | Update feature metadata (system features: DefaultValue/Description only) | JWT | `features.update` |
| `DELETE` | `/api/v1/features/{id}` | Soft-delete a custom feature (system features cannot be deleted) | JWT | `features.delete` |

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [الإصدارات](../../technical-docs/09-modules/entitlements)
- [تجاوزات الميزات](../../technical-docs/09-modules/entitlements)



---

# تجاوزات الميزات

تخصيص قيم الميزات لكل مستأجر يتجاوز إعدادات الإصدار الافتراضية.

تتيح تجاوزات الميزات لمسؤولي المنصة تخصيص قيم الميزات للمستأجرين الأفراد بغض النظر عن الإصدار المشترك فيه.

## كيان التجاوز

يعيّن TenantFeatureOverride قيمة مخصصة لميزة محددة على مستأجر محدد مع حقل سبب اختياري للتدقيق.

| Property | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | The tenant this override applies to |
| FeatureId | Guid | The feature being overridden |
| Value | string | Custom value (must match Feature.ValueType) |
| Reason | string? | Why this override was applied (audit trail) |
| ExpiresAt | DateTime? | Optional expiration (null = permanent) |
| IsActive | bool | Whether the override is currently active |
| AppliedBy | Guid | Admin who set this override |
| CreatedAt | DateTime | When the override was created |
| UpdatedAt | DateTime? | Last modification timestamp |

<!-- TenantFeatureOverride Entity -->
```csharp
public class TenantFeatureOverride : AuditableEntity
{
    public Guid TenantId { get; set; }
    
    public Guid FeatureId { get; set; }
    public Feature Feature { get; set; } = null!;
    
    public string Value { get; set; } = string.Empty;
    // Must match Feature.ValueType:
    //   Boolean → "true" / "false"
    //   Numeric → integer string (e.g. "500")
    //   String  → arbitrary string
    
    public string? Reason { get; set; }                // Audit trail
    public DateTime? ExpiresAt { get; set; }           // null = permanent
    public bool IsActive { get; set; } = true;
    public Guid AppliedBy { get; set; }                // Who set it
}
```

## أولوية الحل

تقع التجاوزات في أعلى سلسلة الحل. عندما يحل النظام قيمة ميزة لمستأجر، يتحقق من التجاوز أولاً:

```mermaid
graph TD
    check["Feature Check"]
    %% check: FeatureCheckBehavior triggered
    ovr["1. Check Override"]
    %% ovr: TenantFeatureOverride exists + active + not expired?
    ed["2. Check Edition"]
    %% ed: EditionFeature value for tenant's subscribed edition?
    def["3. Use Default"]
    %% def: Feature.DefaultValue (global fallback)
    result["Resolved Value"]
    %% result: Applied to the request
    check -->|"highest priority"| ovr
    ovr -->|"not found"| ed
    ed -->|"not found"| def
    ovr -->|"found ✓"| result
    ed -->|"found ✓"| result
    def -->|"always exists"| result
```

## Use Case Scenarios

The following real-world scenarios demonstrate when overrides provide the most value:

| Scenario | Feature | Edition Default | Override Value | Result |
| --- | --- | --- | --- | --- |
| Enterprise deal with extra admins | MaxAdmins | 50 (Pro plan) | 500 | 500 admins |
| Temporary feature trial | AdvancedReporting.Enabled | false (Basic plan) | true (expires in 30 days) | true until expiry, then false |
| Custom branding for VIP | WhiteLabel.LogoUrl | null (Pro plan) | "acme-logo.png" | Custom logo used |
| Unlimited quota for partner | MaxApiCalls | 10000 (Pro plan) | "-1" (unlimited) | Unlimited API calls |
| Feature disabled for compliance | Chat.Enabled | true (Enterprise plan) | false | Chat disabled for this tenant |

## Setting an Override

To set an override, POST to the tenant features endpoint with the feature ID, custom value, and an optional reason for audit purposes.

<!-- POST /api/v1/tenants/{tenantId}/features/overrides -->
```json
{
  "featureId": "550e8400-e29b-41d4-a716-446655440000",
  "value": "500",
  "reason": "Enterprise deal — 500 admins for annual contract",
  "expiresAt": null
}

// Response 200:
{
  "id": "770e8400-e29b-41d4-a716-446655440099",
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "featureId": "550e8400-e29b-41d4-a716-446655440000",
  "featureName": "MaxAdmins",
  "value": "500",
  "previousValue": "50",
  "source": "Override",
  "reason": "Enterprise deal — 500 admins for annual contract",
  "expiresAt": null,
  "isActive": true,
  "appliedBy": "admin-user-id",
  "createdAt": "2026-03-02T10:00:00Z"
}
```

> [!TIP]
> Always include a reason when setting overrides — it makes audit trails meaningful and helps future admins understand why the override was applied.

## نقطة نهاية الميزات المحلولة

تُرجع نقطة نهاية الميزات المحلولة القيمة الفعلية النهائية لكل ميزة لمستأجر معين مع مصدر الحل.

<!-- GET /api/v1/tenants/{tenantId}/features/resolved -->
```json
{
  "tenantId": "660e8400-e29b-41d4-a716-446655440001",
  "editionName": "Pro",
  "resolvedFeatures": [
    {
      "featureId": "...",
      "name": "Chat.Enabled",
      "displayName": "Chat",
      "valueType": "Boolean",
      "value": "true",
      "source": "Edition",
      "editionDefault": "true",
      "overrideValue": null,
      "featureDefault": "false"
    },
    {
      "featureId": "...",
      "name": "MaxAdmins",
      "displayName": "Maximum Administrators",
      "valueType": "Numeric",
      "value": "500",
      "source": "Override",
      "editionDefault": "50",
      "overrideValue": "500",
      "featureDefault": "5",
      "currentUsage": 12,
      "overrideReason": "Enterprise deal",
      "overrideExpiresAt": null
    },
    {
      "featureId": "...",
      "name": "SSO.Enabled",
      "displayName": "Single Sign-On",
      "valueType": "Boolean",
      "value": "false",
      "source": "Default",
      "editionDefault": null,
      "overrideValue": null,
      "featureDefault": "false"
    }
  ]
}
```

## Expiring Overrides

Overrides can have an optional ExpiresAt date. When the expiration date passes, the override is automatically deactivated and the feature falls back to the edition value (or global default).

<!-- Temporary Override (30-day trial) -->
```json
{
  "featureId": "...")
  "value": "true",
  "reason": "30-day trial of Advanced Reporting feature",
  "expiresAt": "2026-04-02T00:00:00Z"
}

// After expiry:
// - Override is automatically marked isActive = false
// - Feature falls back to edition value (or default)
// - No manual intervention needed
```

> [!NOTE]
> Expired overrides are soft-deactivated (IsActive = false), not deleted. This preserves the audit trail and allows re-activation if needed.

## Audit Trail

Every override operation is tracked with full audit information. The Reason field on each override provides context for why the custom value was applied.

| Event | Tracked Data | Purpose |
| --- | --- | --- |
| Override Created | Who, When, Feature, Value, Reason | Know who gave custom access and why |
| Override Updated | Previous value, New value, Changed by | Track all modifications |
| Override Removed | Removed by, Removal reason | Know when custom deals end |
| Override Expired | Expiry date, Feature reverted to | Automatic lifecycle events |

## نقاط نهاية API

The TenantFeatures controller exposes 4 endpoints for managing per-tenant overrides and resolved values:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{tenantId}/features/overrides` | List all overrides for a specific tenant | JWT | `features.view` |
| `POST` | `/api/v1/tenants/{tenantId}/features/overrides` | Set or update a feature override for a tenant | JWT | `features.update` |
| `DELETE` | `/api/v1/tenants/{tenantId}/features/overrides/{id}` | Remove (deactivate) a feature override | JWT | `features.delete` |
| `GET` | `/api/v1/tenants/{tenantId}/features/resolved` | Get all resolved feature values for a tenant (shows source: Override/Edition/Default) | JWT | `features.view` |

## Best Practices

Follow these guidelines to keep your override system maintainable and auditable.

> [!WARNING]
> Overrides should be used sparingly. If many tenants need the same override, consider creating a new edition instead. Excessive overrides make the system harder to manage and create maintenance debt.

---

## See Also

- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [الميزات](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)



---

# محرك الفوترة

معالجة المدفوعات متعددة البوابات مع دعم Stripe وPayPal وPaymob مع الدفع الذاتي وروابط الدفع وبوابة العملاء ومزامنة الحالة عبر Webhooks.

يدير محرك الفوترة دورة حياة الاشتراكات في SCRIPE من خلال بنية دفع مستقلة عن المزود. يدعم ثلاث بوابات دفع (Stripe وPayPal وPaymob) وثلاثة أنماط اشتراك: الخدمة الذاتية (المستأجر يختار خطة ويدفع عبر البوابة المحددة)، والتواصل مع المبيعات (المدير ينشئ رابط دفع للصفقات المؤسسية)، والتعيين اليدوي (المدير يعين خطة بدون دفع). تتم مزامنة جميع أحداث الدفع عبر Webhooks الخاصة بكل بوابة.

## تجريد IPaymentGateway

نظام الدفع مبني على واجهة IPaymentGateway في Core.Application مع IPaymentGatewayResolver الذي يختار المزود المناسب ديناميكياً لكل مستأجر. ثلاثة تطبيقات نشطة: StripePaymentGateway (عالمي، متكرر، بوابة فوترة)، PayPalPaymentGateway (دولي، يعتمد على OAuth2)، وPaymobPaymentGateway (منطقة الشرق الأوسط وشمال أفريقيا، ترميز البطاقات). تُسجل البوابات كخدمات DI مفتاحية وتُحل في وقت التشغيل.

<!-- Core.Application/Abstractions/Payment/IPaymentGateway.cs -->
```csharp
public interface IPaymentGateway
{
    Task<CreateCheckoutSessionResult> CreateCheckoutSessionAsync(CreateCheckoutSessionRequest request);
    Task<CreatePaymentLinkResult> CreatePaymentLinkAsync(CreatePaymentLinkRequest request);
    Task<CreatePortalSessionResult> CreatePortalSessionAsync(string customerId, string returnUrl);
    Task<CancelSubscriptionResult> CancelSubscriptionAsync(string subscriptionId, bool cancelAtPeriodEnd);
}
```

## ثلاثة أنماط اشتراك

كل عملية تهيئة مستأجر تتبع أحد المسارات الثلاثة. يتم اختيار النمط بناءً على ما إذا كان الإصدار يحتوي على IsSelfServiceEnabled أو IsContactSalesOnly.

### الخدمة الذاتية (آلي)

يختار المستأجر إصداراً ودورة فوترة في لوحة الإدارة. يحدد SCRIPE بوابة الدفع المناسبة (عبر تجاوز المستأجر أو الافتراضي العام)، وينشئ جلسة دفع، ويعين حالة الاشتراك إلى PendingPayment، ويعيد توجيه المستأجر إلى صفحة الدفع المستضافة. عند نجاح الدفع، يُفعّل SCRIPE الاشتراك تلقائياً عبر Webhook.

```mermaid
graph TD
    A["Tenant selects edition + billing cycle"]
    B(["POST /billing/checkout-session"])
    C(["Stripe Checkout Session created"])
    D{{"TenantSubscription → PendingPayment"}}
    E["Tenant redirected to Stripe Checkout"]
    F(["checkout.session.completed webhook"])
    G["HMAC signature verified"]
    H(["TenantSubscription → Active ✅"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
```

### التواصل مع المبيعات (بمساعدة المدير)

للصفقات المؤسسية أو المخصصة السعر، ينشئ المدير اشتراكاً مع رابط دفع عبر البوابة المحددة. ينشئ SCRIPE رابط دفع قابل لإعادة الاستخدام يرسله المدير للعميل. نفس تدفق Webhook يُفعّل الاشتراك بمجرد الدفع.

```mermaid
graph TD
    A["Admin negotiates deal with client"]
    B(["POST /billing/payment-link"])
    C(["Stripe Payment Link created"])
    D["Admin sends URL to client"]
    E["Client pays via Stripe"]
    F(["Same webhook flow as self-service"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
```

### التعيين اليدوي (تخطي الدفع)

للشركاء أو الحسابات الداخلية أو الفترات التجريبية المجانية، يعين المدير الإصدار مباشرة. لا يحدث أي تفاعل مع البوابة — يتم تعيين الاشتراك كـ Active فوراً. استخدم هذا للإصدارات المجانية أو المستأجرين الداخليين أو الصفقات المتفاوض عليها يدوياً.

```http
POST /api/v1/subscriptions/assign
Authorization: Bearer <admin-jwt>

{
  "tenantId": "encrypted-id",
  "editionId": "encrypted-id",
  "subscriptionType": "Monthly",
  "currency": "USD"
  // No Stripe interaction — instant activation
}
```

## معالجات Webhook

لكل بوابة نقطة نهاية Webhook خاصة بها مع تحقق توقيع خاص بالمزود. Stripe يستخدم HMAC-SHA256 في POST /api/stripe-webhooks، PayPal يستخدم تحقق توقيع الإرسال في POST /api/paypal-webhooks، وPaymob يستخدم HMAC-SHA512 في POST /api/paymob-webhooks. جميع المعالجات ترسل إلى أوامر AstraFlow mediator للمعالجة.

| Event Type | Handler Action |
| --- | --- |
|  | Activate subscription, create Invoice + PaymentTransaction |
| invoice.paid | Record renewal payment, create new subscription row |
| invoice.payment_failed | Move to PastDue, start dunning, send warning email |
|  | Sync status (active/past_due/canceled/unpaid) |
|  | Cancel subscription, trigger fallback edition |
| charge.refunded | Create refund record, void invoice |
| payment_intent.succeeded | Record successful payment intent |

> [!TIP]
> جميع معالجات Webhook متكررة آمنة — معالجة نفس الحدث مرتين ليس لها آثار جانبية. يتم فحص معرفات معاملات البوابة قبل إنشاء سجلات جديدة. هذا يحمي من ضمان التسليم مرة واحدة على الأقل من جميع المزودين.

## العمليات المتكررة الآمنة

جميع معالجات Webhook متكررة آمنة — معالجة نفس الحدث مرتين ليس لها آثار جانبية. يتم فحص معرفات معاملات البوابة قبل إنشاء سجلات جديدة. هذا يحمي من ضمان التسليم مرة واحدة على الأقل من جميع المزودين.

## التكوين

كل بوابة مُكوّنة في appsettings.json تحت قسمها الخاص (Stripe وPayPal وPaymob). قسم PaymentGateways يتحكم في البوابات المُفعّلة والافتراضي العام وما إذا كان يمكن للمستأجرين تجاوز اختيار البوابة. استخدم مفاتيح Sandbox/Test للتطوير.

<!-- appsettings.json -->
```json
{
  "Stripe": {
    "SecretKey": "sk_test_...",
    "PublishableKey": "pk_test_...",
    "WebhookSecret": "whsec_...",
    "SuccessUrl": "https://admin.scripe.org/billing/success",
    "CancelUrl": "https://admin.scripe.org/billing/cancel"
  }
}
```

## بوابة الفوترة (Stripe فقط)

بمجرد أن يكون لدى المستأجر اشتراك Stripe نشط، يمكنه إدارة الفوترة عبر بوابة عملاء Stripe المستضافة. هذه الميزة حصرية لـ Stripe — اشتراكات PayPal وPaymob تعرض إرشادات إدارة خاصة بالبوابة بدلاً من ذلك. واجهة المستخدم تخفي زر البوابة تلقائياً للبوابات غير Stripe.

## حقول الخدمة الذاتية للإصدار

حقلان في كيان الإصدار يتحكمان في نمط الدفع المتاح: IsSelfServiceEnabled (المستأجر يمكنه الدفع بدون الاتصال بالمبيعات) وIsContactSalesOnly (زر الدفع يعرض 'تواصل مع المبيعات' ويُفعّل تدفق رابط الدفع بدلاً من ذلك).

| Field | Type | Effect |
| --- | --- | --- |
| IsSelfServiceEnabled | bool | true = tenant can self-checkout. false = must contact sales. |
| IsContactSalesOnly | bool | true = checkout button triggers payment link flow, not checkout session. |

## معالجة العملات ذات الصفر العشري

يتضمن SCRIPE أداة CurrencyHelper التي تحول المبالغ بشكل صحيح للعملات ذات الصفر العشري (JPY وKWD وBHD وغيرها). العملات العادية (USD وEUR وSAR وغيرها) تُضرب في 100 للتحويل إلى أصغر وحدة. العملات ذات الصفر العشري تُمرر كما هي. ينطبق هذا عبر جميع البوابات.

## نقاط النهاية API

يوفر BillingController خمس نقاط نهاية تحت /api/v1/billing، بالإضافة إلى إدارة البوابات في /api/v1/payment-gateways:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/billing/tenants/{id}/checkout-session` | إنشاء جلسة دفع عبر بوابة الدفع المحددة (يدعم معامل GatewayOverride) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/payment-link` | إنشاء رابط دفع عبر البوابة المحددة (تدفق التواصل مع المبيعات) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/portal-session` | إنشاء جلسة بوابة عملاء Stripe (Stripe فقط، يُرجع خطأ للبوابات الأخرى) | JWT | `billing.manage` |
| `POST` | `/api/v1/billing/tenants/{id}/cancel-stripe` | إلغاء اشتراك البوابة (يحدد البوابة الصحيحة من حقل PaymentGateway في الاشتراك) | JWT | `billing.manage` |
| `GET` | `/api/v1/billing/dashboard` | لوحة الإيرادات (MRR وARR والتسرب والاتجاهات — مجمعة عبر جميع البوابات) | JWT | `billing.view` |
| `POST` | `/api/stripe-webhooks` | [Stripe webhook receiver — no auth, HMAC-verified] | HMAC | -- |

---

## See Also

- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [نظام خطافات الويب (Webhook)](../../technical-docs/03-features)



---

# Invoices & Revenue

Invoice entity lifecycle, PaymentTransaction tracking, revenue dashboard (MRR/ARR/Churn), multi-currency support, and export formats.

The invoicing system tracks every payment event as an immutable Invoice record with one or more InvoiceLineItems and a corresponding PaymentTransaction. Invoices are created automatically by the Stripe webhook handler on successful payments. The revenue dashboard aggregates invoice data into MRR, ARR, churn rate, and edition-level analytics.

## Invoice Entity

An Invoice represents a billing event for a tenant. It is created by the Stripe webhook handler when a payment succeeds or a subscription renews.

| Field | Type | Description |
| --- | --- | --- |
| Id | Guid | Primary key |
| TenantId | Guid | Tenant this invoice belongs to |
| SubscriptionId | Guid? | Linked TenantSubscription (nullable for manual invoices) |
| InvoiceNumber | string | Auto-incremented: INV-YYYY-NNNNN |
| Currency | Currency | ISO currency code (USD, EUR, SAR, etc.) |
| SubTotal | decimal(18,2) | Pre-discount amount |
| DiscountAmount | decimal(18,2) | Promotion discount applied |
| TaxAmount | decimal(18,2) | Tax charged (if applicable) |
| Total | decimal(18,2) | Final amount billed |
| ExchangeRateToUsd | decimal(18,6) | Exchange rate at billing time |
| TotalAmountUsd | decimal(18,2) | Total normalized to USD |
| Status | InvoiceStatus | Draft | Pending | Paid | Void | Refunded |
| DueDate | DateTime | Payment due date |
| PaidAt | DateTime? | When the invoice was paid |
| StripeInvoiceId | string? | Stripe invoice ID for idempotency |
| PdfUrl | string? | Generated PDF file path |
| Notes | string? | Optional admin notes |

> [!NOTE]
> StripeInvoiceId is used for idempotency — the webhook handler checks this field before creating a new invoice. InvoiceNumber follows the pattern INV-YYYY-NNNNN (auto-incremented per tenant).

## Invoice Line Items

Each Invoice contains one or more InvoiceLineItems. A line item represents a single billable unit — typically the subscription price for a billing cycle, a promo discount, or a manual adjustment.

| Field | Type | Description |
| --- | --- | --- |
| Description | string | Human-readable line item label |
| Quantity | int | Number of units (usually 1) |
| UnitPrice | decimal(18,2) | Price per unit |
| Total | decimal(18,2) | Quantity × UnitPrice |
| Type | LineItemType | Subscription | Discount | Tax | Adjustment |

## PaymentTransaction Entity

A PaymentTransaction records the raw payment event from the gateway. It is linked to an Invoice and captures the gateway-specific transaction ID, the exact amount charged, the currency, and the processing status.

| Field | Type | Description |
| --- | --- | --- |
| InvoiceId | Guid | Linked invoice |
| TenantId | Guid | Tenant that was charged |
| Gateway | PaymentGateway | Stripe | PayPal | Paymob | Manual |
| GatewayTransactionId | string | Stripe Payment Intent ID or Charge ID |
| Amount | decimal(18,2) | Amount charged |
| Currency | Currency | Currency of the charge |
| Status | TransactionStatus | Pending | Succeeded | Failed | Refunded |
| FailureReason | string? | Gateway failure message |
| GatewayResponse | string? | Full JSON response (for debugging) |
| ProcessedAt | DateTime? | When the payment was processed |
| RefundedAt | DateTime? | When the refund was processed |

## Invoice Status Lifecycle

Invoices move through a linear lifecycle from creation to settlement or cancellation.

```mermaid
graph LR
    draft["Draft"]
    pending{{"Pending"}}
    paid(["Paid"])
    void["Void"]
    refunded["Refunded"]
    draft -->|"issued"| pending
    pending -->|"payment succeeds"| paid
    pending -->|"cancelled"| void
    paid -->|"charge.refunded"| refunded
```

## Invoice Numbering

Invoice numbers follow the pattern INV-YYYY-NNNNN. The sequence is maintained per-tenant using IgnoreQueryFilters() to ensure soft-deleted invoices are included in the sequence count, preventing gaps in numbering for audit purposes.

## Revenue Dashboard

The billing dashboard aggregates invoice data into 8 key performance indicators. It is accessible at GET /api/v1/billing/dashboard and requires the billing.view permission.

### Dashboard KPIs

The dashboard provides the following metrics, all computed from the Invoice and TenantSubscription tables:

- MRR (Monthly Recurring Revenue) — Sum of all active monthly subscriptions
- ARR (Annual Recurring Revenue) — MRR × 12
- Total Revenue — All-time sum of paid invoices
- Churn Rate — Percentage of subscriptions cancelled in the last 30 days
- Active Subscriptions — Count of currently active tenants
- Trial Subscriptions — Count of tenants in trial phase
- Cancelled This Month — Count of cancellations in current month
- Platform Health Score — Composite score based on MRR trend, churn, and trial conversion

## Multi-Currency Support

SCRIPE supports 28 Stripe-supported currencies. Each Invoice stores the Currency (ISO code), SubTotal, DiscountAmount, TaxAmount, and Total in the original currency. ExchangeRateToUsd and TotalAmountUsd fields normalize amounts for consistent USD-based reporting across all currencies.

| Currency Group | Examples | Stripe Handling |
| --- | --- | --- |
| Standard (×100 to cents) | USD, EUR, GBP, SAR, AED, EGP | Amount multiplied by 100 |
| Zero-decimal | JPY, KWD, BHD | Amount passed as-is |
| 3-decimal | OMR, TND | Amount multiplied by 1000 |

## Export Formats

The subscription export system (GET /api/v1/subscriptions/export) generates comprehensive reports in three formats.

- CSV — Lightweight, importable into any spreadsheet or BI tool
- XLSX — Professional Excel workbook with styled headers, filter metadata sheet, conditional formatting, and auto-sized columns (ClosedXML)
- PDF — Print-ready document with branded cover page, statistical summary, and paginated data tables (QuestPDF)

## API Endpoints

Invoice endpoints are exposed through the InvoicesController and the BillingController:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/invoices` | List invoices with pagination and filters (status, tenant, date range) | JWT | `billing.view` |
| `GET` | `/api/v1/invoices/{id}` | Get invoice details including line items | JWT | `billing.view` |
| `GET` | `/api/v1/invoices/{id}/pdf` | Download invoice as PDF | JWT | `billing.view` |
| `GET` | `/api/v1/billing/dashboard` | Get revenue dashboard (MRR, ARR, churn, trends) | JWT | `billing.view` |
| `GET` | `/api/v1/subscriptions/export` | Export subscriptions as CSV, Excel, or PDF | JWT | `billing.export` |

---

## See Also

- [محرك الفوترة](../../technical-docs/09-modules/entitlements)
- [Dunning System](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)



---

# Dunning System

4-stage failed payment recovery pipeline: warning emails, grace periods, suspension, cancellation, and auto-fallback to free edition.

The dunning system is SCRIPE's automated failed-payment recovery pipeline. When a payment fails, the system does not immediately suspend the tenant — instead, it moves through 4 graduated stages over 10-14 days, giving tenants ample opportunity to update their payment method before access is restricted. Each stage sends a targeted email and escalates the urgency.

## 4-Stage Dunning Pipeline

Dunning stages are managed by two background jobs: SubscriptionReconciliationJob (daily at 3:00 AM UTC) and DunningNotificationJob (daily at 4:00 AM UTC).

```mermaid
graph TD
    A["Payment fails"]
    B{{"Stage 1: PaymentFailed email (Day 0)"}}
    C(["Stripe Smart Retry (Days 1-3)"])
    D{{"Still failing? → Stage 2: GraceWarning email"}}
    E{{"PastDue status, yellow banner shown"}}
    F["≤2 days left → Stage 3: GraceFinalWarning email"]
    G["Grace expires → Stage 4: Suspend subscription"]
    H["All tenant admins deactivated"]
    I["Extended grace expires → Cancel + Fallback edition"]
    J(["Payment recovered? → Reactivate"])
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    G -.->|"if payment recovered"| J
```

### Stage 1: Payment Failed (Day 0)

Triggered immediately when the invoice.payment_failed webhook arrives. Stripe's Smart Retry system attempts the payment again over days 1-3. SCRIPE sends the PaymentFailed email with a link to update the payment method via the Customer Portal.

### Stage 2: Grace Warning (Mid-Grace)

If the payment is still failing at mid-grace period, DunningNotificationJob sends the GraceWarning email. The subscription enters PastDue status. The tenant retains access but sees a colored GracePeriodBanner in the admin panel (yellow warning).

### Stage 3: Final Warning (≤2 Days Left)

When less than 2 days remain in the grace period, DunningNotificationJob sends the GraceFinalWarning email. The banner turns orange/red. This is the last chance before suspension.

### Stage 4: Suspend or Cancel

On grace period expiry, SubscriptionReconciliationJob suspends the subscription (Suspended status) and deactivates all tenant admins. If suspension continues past an extended grace period, the subscription is Cancelled and the tenant falls back to the FallbackEdition (typically the Free edition).

## Background Jobs

Two jobs handle the dunning lifecycle. Both are fault-isolated — a failure for one tenant does not prevent processing of other tenants.

| Job | Schedule | Responsibility |
| --- | --- | --- |
| SubscriptionReconciliationJob | Daily 3:00 AM UTC | Expiry detection, suspension, fallback edition assignment |
| DunningNotificationJob | Daily 4:00 AM UTC | Grace warning and final warning emails for PastDue subscriptions |

<!-- appsettings.json -->
```json
{
  "BackgroundJobs": {
    "Jobs": {
      "entitlements-subscription-reconciliation": {
        "Enabled": true,
        "CronExpression": "0 3 * * *"
      },
      "entitlements-dunning-notification": {
        "Enabled": true,
        "CronExpression": "0 4 * * *"
      }
    }
  }
}
```

## Email Deduplication

A DunningNotification entity tracks which emails have been sent per subscription per stage. The jobs check this table before sending to prevent duplicate emails if the job runs multiple times.

## Cross-Module Integration

When a subscription is suspended, the SubscriptionChangedEventHandler fires and deactivates all tenant admins with DeactivationReason='SubscriptionSuspended'. When the subscription is resumed (payment recovered), only admins with that specific reason are reactivated — admins manually deactivated by the tenant admin remain off.

> [!WARNING]
> **Cross-Module Integration**
> 
> When a subscription is suspended, the SubscriptionChangedEventHandler fires and deactivates all tenant admins with DeactivationReason='SubscriptionSuspended'. When the subscription is resumed (payment recovered), only admins with that specific reason are reactivated — admins manually deactivated by the tenant admin remain off.

## Auto-Fallback Edition

Each Edition has an optional FallbackEditionId. When a subscription is cancelled due to non-payment, the tenant is automatically moved to the FallbackEdition (usually the Free tier). This keeps the tenant's data intact while restricting premium features.

## Promo Codes & Proration

Promo codes are validated against the EditionPromotion entity before being passed to Stripe during checkout. Stripe handles proration automatically on upgrades/downgrades — the amount is calculated by Stripe and synchronized back via the customer.subscription.updated webhook.

### Promotion Expiry on Renewal

When a promotion has DurationDays > 0, the system calculates a PromotionExpiresAt timestamp. On each renewal (New Row Pattern), the handler checks if the promotion has expired. Expired promotions are NOT carried forward to the new subscription row — the tenant pays full price from the next billing cycle.

## Dunning Email Templates

SCRIPE includes 4 HTML email templates for the dunning pipeline, all with subdomain-aware CTA links and bilingual support (EN + AR).

- payment-failed — Sent immediately on invoice.payment_failed. Links to Stripe Customer Portal.
- grace-warning — Sent at mid-grace. Shows days remaining and links to update payment.
- grace-final-warning — Sent ≤2 days before suspension. Maximum urgency.
- subscription-expired — Sent after grace expires. Informs tenant of downgrade to free tier.

---

## See Also

- [محرك الفوترة](../../technical-docs/09-modules/entitlements)
- [Invoices & Revenue](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [نظام الإشعارات](../../technical-docs/03-features)



---

# Tenant Plans

B2B2C plan builder allowing tenants to create subscription plans for their end-users with feature bundling, pricing, and lifecycle management.

Tenant Plans enable SCRIPE's B2B2C model — the platform operator sells subscriptions to tenants (B2B), and those tenants can in turn create their own subscription plans for their end-users (B2C). This is the 'Tier 2' subscription system. Each tenant can define multiple plans with different features, pricing, and billing cycles.

## B2B2C Subscription Model

The standard SCRIPE Entitlements module manages Tenant → Platform subscriptions (Tier 1). The Tenant Plans module adds Tier 2: User → Tenant subscriptions. This two-tier model enables SaaS resellers, multi-sided marketplaces, and platform operators who want to monetize their end-users.

```mermaid
graph TD
    A(["SCRIPE Platform (Operator)"])
    B(["Tier 1: Editions → Tenants"])
    C["Tenant Admin"]
    D(["Tier 2: TenantPlans → Users"])
    E(["End Users (UserSubscription)"])
    A --> B
    B --> C
    C --> D
    D --> E
```

## TenantPlan Entity

A TenantPlan is created by a tenant admin and defines a subscription offering for their end-users. Plans are scoped to the creating tenant and are not visible to other tenants.

| Field | Type | Description |
| --- | --- | --- |
| Name | string(200) | Plan display name (e.g. 'Basic', 'Pro', 'Enterprise') |
| Description | string? | Human-readable plan description |
| Price | decimal(18,2) | Monthly or annual price |
| Currency | Currency | ISO currency code |
| BillingCycle | BillingCycle | Monthly | Yearly | Lifetime | Free |
| MaxUsers | int? | Max subscribers (-1 = unlimited) |
| TrialDays | int | Trial period length in days (0 = no trial) |
| IsActive | bool | Whether new subscribers can join this plan |
| TenantId | Guid | Owning tenant — rows are isolated per tenant |

## TenantPlanFeature Entity

Each TenantPlan can include a set of TenantPlanFeature records — key/value pairs that define what capabilities this plan provides to subscribers. These are free-form key/value strings defined by the tenant, not tied to the Entitlements feature catalog.

```json
// Example TenantPlanFeature records for a "Pro" plan
[
  { "Key": "maxProjects", "Value": "50" },
  { "Key": "apiAccess", "Value": "true" },
  { "Key": "supportLevel", "Value": "priority" },
  { "Key": "storageGb", "Value": "100" }
]
```

## Plan Lifecycle

Plans are activated by setting IsActive = true. Deactivated plans prevent new subscribers but do not cancel existing subscriptions. Plans can be updated at any time — changes do not retroactively affect existing subscribers.

## Tenant Context Required

The Tenant Plans module requires a valid tenant context. System admins (without an active tenant context) cannot access this page. The menu item is gated by RequiresTenantContext = true. System admins must use drill-down or impersonation to access tenant-level plan management.

> [!WARNING]
> The Tenant Plans module requires a valid tenant context. System admins (without an active tenant context) cannot access this page. The menu item is gated by RequiresTenantContext = true. System admins must use drill-down or impersonation to access tenant-level plan management.

## API Endpoints

The TenantPlansController exposes 5 endpoints. All require the tenant_plans.* permission and a valid TenantId in the JWT context:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenant-plans` | List plans for the current tenant (paginated) | JWT | `tenant_plans.view` |
| `GET` | `/api/v1/tenant-plans/{id}` | Get plan details including features | JWT | `tenant_plans.view` |
| `POST` | `/api/v1/tenant-plans` | Create a new tenant plan | JWT | `tenant_plans.create` |
| `PUT` | `/api/v1/tenant-plans/{id}` | Update plan metadata or features | JWT | `tenant_plans.update` |
| `DELETE` | `/api/v1/tenant-plans/{id}` | Soft-delete a plan | JWT | `tenant_plans.delete` |

## Permissions

Tenant Plans use the following permission constants: tenant_plans.view, tenant_plans.create, tenant_plans.update, tenant_plans.delete. These must be granted to the tenant admin's role to allow plan management.

| Permission | Action |
| --- | --- |
| tenant_plans.view | View plan list and details |
| tenant_plans.create | Create new plans |
| tenant_plans.update | Edit plan name, price, features |
| tenant_plans.delete | Soft-delete a plan |

---

## See Also

- [User Subscriptions](../../technical-docs/09-modules/entitlements)
- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [Tenant Context Gate](../../technical-docs/03-features)



---

# User Subscriptions

Tier 2 user-to-plan binding with full lifecycle management, feature resolution, reconciliation job, and self-service /me endpoint.

User Subscriptions bind end-users to TenantPlans. Each user can have one active subscription at a time. The system handles the full lifecycle from assignment through trial, active billing, past-due recovery, cancellation, expiry, and auto-renewal — mirroring the Tier 1 TenantSubscription lifecycle.

## UserSubscription Entity

A UserSubscription links a User to a TenantPlan. It captures the full lifecycle with optional billing fields, trial tracking, and auto-renewal configuration.

| Field | Type | Description |
| --- | --- | --- |
| UserId | Guid | The subscribing user |
| PlanId | Guid | The TenantPlan being subscribed to |
| TenantId | Guid | Tenant owning this subscription |
| Status | UserSubscriptionStatus | Free | Trial | Active | PastDue | Cancelled | Expired |
| StartDate | DateTime | When the subscription period starts |
| EndDate | DateTime? | When the subscription period ends (null = lifetime) |
| TrialEndsAt | DateTime? | When the trial period expires |
| AutoRenew | bool | Whether to auto-renew when the period ends |
| CancelledAt | DateTime? | When the subscription was cancelled |
| CancellationReason | string? | Optional reason for cancellation |
| StripeSubscriptionId | string? | Stripe subscription ID (if using Stripe Connect) |

## Subscription Status Lifecycle

User subscriptions move through 6 states. Terminal states (Cancelled, Expired) cannot be reactivated — a new subscription must be created instead.

```mermaid
graph LR
    free["Free"]
    trial(["Trial"])
    active(["Active"])
    pastdue{{"PastDue"}}
    cancelled["Cancelled"]
    expired["Expired"]
    free -->|"assign trial plan"| trial
    free -->|"assign paid plan"| active
    trial -->|"trial ends + auto-renew"| active
    trial -->|"trial ends, no renew"| expired
    active -->|"payment fails"| pastdue
    active -->|"manual cancel"| cancelled
    active -->|"period ends, no renew"| expired
    pastdue -.->|"payment recovered"| active
    pastdue -->|"grace expires"| expired
```

| Status | Description | Terminal? |
| --- | --- | --- |
| Free | User is on a free plan with no billing | No |
| Trial | User is in a trial period (expires at TrialEndsAt) | No |
| Active | User has a paid, active subscription | No |
| PastDue | Payment has failed, grace period in progress | No |
| Cancelled | Subscription was manually cancelled | Yes |
| Expired | Subscription period ended without renewal | Yes |

## UserFeatureCheckerService

The UserFeatureCheckerService resolves which features a user can access based on their active UserSubscription. For Active and Trial subscribers, features come from the TenantPlan's TenantPlanFeature records. For Free subscribers, features come from the Free plan if one exists.

<!-- UserFeatureCheckerService.cs -->
```csharp
// Resolve features for a user
var features = await _userFeatureChecker.GetFeaturesAsync(userId);
// Returns key/value dict from the user's active TenantPlanFeature records

// Check a specific feature
bool hasApiAccess = features.ContainsKey("apiAccess") && features["apiAccess"] == "true";
int maxProjects = int.Parse(features.GetValueOrDefault("maxProjects", "-1"));
```

## UserSubscriptionReconciliationJob

A daily background job (5:00 AM UTC) handles automatic subscription transitions: Trial → Active (when trial ends and auto-renew is on), Active → Expired (when subscription period ends and auto-renew is off), and Auto-Renew (create a new subscription row for the next period). This mirrors the SubscriptionReconciliationJob for Tier 1.

| Transition | Condition | Action |
| --- | --- | --- |
| Trial → Active | TrialEndsAt ≤ now, AutoRenew = true | Create new Active row for next period |
| Trial → Expired | TrialEndsAt ≤ now, AutoRenew = false | Mark current row as Expired |
| Active → Expired | EndDate ≤ now, AutoRenew = false | Mark current row as Expired |
| Auto-Renew | EndDate ≤ now, AutoRenew = true | Create new Active row for next period |

## Immutable Design (Cancel + Replace)

Following the 'New Row Pattern', renewals create a NEW UserSubscription row rather than updating the existing record. Cancellations mark the current subscription as Cancelled. This preserves a complete audit trail per billing cycle.

> [!NOTE]
> Following the 'New Row Pattern', renewals create a NEW UserSubscription row rather than updating the existing record. Cancellations mark the current subscription as Cancelled. This preserves a complete audit trail per billing cycle.

## Self-Service /me Endpoint

Users can view their own subscription status via GET /api/v1/user-subscriptions/me. This endpoint resolves the current user's active subscription without needing an explicit subscription ID, making it suitable for client-facing applications.

```http
GET /api/v1/user-subscriptions/me
Authorization: Bearer <user-jwt>

// Response
{
  "id": "encrypted-id",
  "planId": "encrypted-id",
  "planName": "Pro",
  "status": "Active",
  "startDate": "2026-04-01T00:00:00Z",
  "endDate": "2026-05-01T00:00:00Z",
  "autoRenew": true
}
```

## Domain Events

The following domain events are fired by user subscription commands and can be consumed by webhook handlers or notification systems:

- UserSubscriptionCreatedEvent — Fired when a new subscription is assigned
- UserSubscriptionCancelledEvent — Fired when a subscription is cancelled
- UserSubscriptionRenewedEvent — Fired when a subscription is renewed

## Tenant Context Required

User Subscriptions require a valid tenant context. The menu item is gated by RequiresTenantContext = true. System admins must drill down into a tenant or use impersonation to access this page.

## API Endpoints

The UserSubscriptionsController exposes 11 endpoints. All require the user_subscriptions.* permission:

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/user-subscriptions` | List subscriptions (paginated, filterable by status/plan/user) | JWT | `user_subscriptions.view` |
| `GET` | `/api/v1/user-subscriptions/{id}` | Get subscription details by ID | JWT | `user_subscriptions.view` |
| `POST` | `/api/v1/user-subscriptions` | Assign a user to a plan (create subscription) | JWT | `user_subscriptions.create` |
| `POST` | `/api/v1/user-subscriptions/{id}/cancel` | Cancel a subscription | JWT | `user_subscriptions.update` |
| `POST` | `/api/v1/user-subscriptions/{id}/renew` | Renew a cancelled subscription (creates new row) | JWT | `user_subscriptions.update` |
| `GET` | `/api/v1/user-subscriptions/me` | Get the current user's active subscription (self-service) | JWT (User) | -- |

---

## See Also

- [Tenant Plans](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [Tenant Context Gate](../../technical-docs/03-features)



---

# محرك تحليلات الإيرادات

ذكاء إيرادات بمستوى BI مع لوحة تحكم من 7 علامات تبويب، مؤشرات أداء لحظية، تحليل الأفواج، نمذجة القيمة الدائمة، التنبؤ بالإيرادات، تقييم صحة المستأجرين، وتسليم تقارير PDF تلقائية.

يوفر محرك تحليلات الإيرادات ذكاءً مالياً شاملاً لمنصة SaaS الخاصة بك. يجمع بيانات الاشتراكات من جميع المستأجرين في مؤشرات أداء قابلة للتنفيذ، وعروض بصرية للاتجاهات، ونماذج تنبؤية. تقوم المهام الخلفية الليلية بتصوير جميع المقاييس، وحساب درجات صحة المستأجرين، وإنشاء التقارير المجدولة — مما يوفر مجموعة تحليلات كاملة بمستوى BI دون أدوات خارجية.

## نظرة عامة على المؤشرات

يتم حساب ثمانية مؤشرات أداء أساسية في الوقت الفعلي من بيانات الاشتراكات والمدفوعات. يدعم كل مؤشر تصفية نطاق التاريخ، والمقارنة بين الفترات، والتفصيل حسب الإصدار أو المستأجر.

| KPI | Formula | Description |
| --- | --- | --- |
| MRR | Sum of active monthly-normalized revenue | Monthly Recurring Revenue |
| ARR | MRR × 12 | Annual Recurring Revenue |
| NRR | (Start MRR + Expansion − Contraction − Churn) / Start MRR × 100 | Net Revenue Retention % |
| ARPU | MRR / Active Subscriptions | Average Revenue Per User |
| Churn Rate | Cancelled Subs / Total Subs × 100 | Monthly subscription churn % |
| Trial→Paid | Converted Trials / Total Trials × 100 | Trial conversion rate |
| Active Subs | Count of Status=Active | Total active subscriptions |
| New Subs | Count of subs created in period | New subscriptions this period |

## لوحة التحكم ذات 7 علامات تبويب

تم تنظيم لوحة التحليلات في 7 علامات تبويب يتم تحميلها تلقائياً، كل منها تركز على بُعد تحليلي محدد. يتم عرض العلامات عبر React.lazy مع Suspense للتقسيم الأمثل للحزم.

| Tab | Key Visualizations | Data Source |
| --- | --- | --- |
| Overview | KPI cards, MRR sparkline, period selector | AnalyticsSummary API |
| MRR Waterfall | Stacked bar chart: New, Expansion, Contraction, Churn, Reactivation | MRR Movements API |
| Cohort Retention | Heatmap grid showing retention % by monthly cohort | Cohort API |
| LTV by Edition | Bar chart comparing lifetime value per edition tier | LTV API |
| Revenue Forecast | Line chart with 6-month linear regression + confidence bands | Forecast API |
| Health Scores | Sortable table with risk badges (Healthy/At-Risk/Critical) | Health Scores API |
| Reports | List of generated/scheduled reports with download links | Reports API |

## كيان لقطة التحليلات

يخزن كيان AnalyticsSnapshot لقطات المقاييس اليومية. كل ليلة، تنشئ مهمة AnalyticsSnapshotJob صفاً تجميعياً واحداً (TenantId = null) وصفاً واحداً لكل مستأجر نشط. يتيح ذلك تحليل الاتجاهات التاريخية دون الاستعلام من جداول الاشتراكات الحية.

| Field | Type | Description |
| --- | --- | --- |
| SnapshotDate | DateTime | UTC date of the snapshot |
| TenantId | Guid? | Null = aggregate row, non-null = tenant-specific |
| Mrr | decimal(18,2) | Monthly Recurring Revenue at snapshot time |
| Arr | decimal(18,2) | Annual Recurring Revenue (MRR × 12) |
| ActiveSubscriptions | int | Count of active subscriptions |
| NewSubscriptions | int | New subscriptions in the period |
| ChurnedSubscriptions | int | Cancelled subscriptions in the period |
| TrialSubscriptions | int | Active trial subscriptions |
| ConvertedTrials | int | Trials that converted to paid |
| TotalRevenue | decimal(18,2) | Cumulative revenue collected |

## تقييم صحة المستأجرين

تحسب مهمة TenantHealthScoreJob درجة صحة مركبة (0-100) لكل مستأجر نشط باستخدام معادلة موزونة تجمع بين موثوقية الدفع ونشاط المنصة وإشارات نمو الاشتراكات.

```text
Health Score = (Payment × 0.40) + (Activity × 0.30) + (Growth × 0.30)

Payment Score (0-100):
  - 100 if no failed payments
  - Deduct 25 per failed payment in last 30 days
  - Minimum 0

Activity Score (0-100):
  - Based on admin login frequency in last 30 days
  - 100 = daily, 75 = weekly, 50 = biweekly, 25 = monthly, 0 = inactive

Growth Score (0-100):
  - 100 if user count grew > 20%
  - 75 if grew 10-20%
  - 50 if stable (±10%)
  - 25 if declined 10-20%
  - 0 if declined > 20%

Risk Classification:
  ≥ 70 → Healthy (green)
  40-69 → At-Risk (amber)
  < 40 → Critical (red)
```

## خط أنابيب المهام الخلفية

تعمل ثلاث مهام خلفية بتسلسل صارم كل ليلة. وهي مستقلة تماماً عن المزود — قابلة للتكوين للعمل تحت Native أو Hangfire أو Quartz عبر appsettings.json. تنفذ كل مهمة واجهة IAutoRegisteredJob للإدارة الموحدة.

```mermaid
graph LR
    snap(["AnalyticsSnapshotJob
3:00 AM UTC"])
    health(["TenantHealthScoreJob
4:00 AM UTC"])
    report(["AnalyticsReportJob
6:00 AM UTC"])
    snap -->|"Snapshots ready"| health
    health -->|"Scores updated"| report
```

| Job | Schedule | Purpose | Provider |
| --- | --- | --- | --- |
| AnalyticsSnapshotJob | Daily 3:00 AM | Captures MRR/ARR/churn/trial metrics per tenant + aggregate | Native / Hangfire / Quartz |
| TenantHealthScoreJob | Daily 4:00 AM | Computes weighted health score for every active tenant | Native / Hangfire / Quartz |
| AnalyticsReportJob | Daily 6:00 AM | Generates and emails scheduled PDF reports | Native / Hangfire / Quartz |

> [!NOTE]
> جميع المهام الثلاث قابلة للتكوين عبر appsettings.json تحت BackgroundJobs:Jobs. يمكنك تجاوز جدول CRON، تفعيل/تعطيل المهام الفردية، أو تبديل المزودين (Native/Hangfire/Quartz) دون تغييرات في الكود.

## نقاط النهاية

يكشف AnalyticsController عن 12 نقطة نهاية تحت /api/v1/analytics. تتطلب جميع النقاط دور SuperAdmin وإذن التحليلات المقابل.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/analytics/summary` | الحصول على ملخص التحليلات (بطاقات المؤشرات + مقارنة الفترات) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/mrr-movements` | الحصول على حركات شلال MRR (جديد/توسع/انكماش/فقدان/إعادة تفعيل) | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/cohort-retention` | الحصول على بيانات خريطة حرارية لاحتفاظ الأفواج حسب الأفواج الشهرية | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/ltv-by-edition` | الحصول على تفصيل القيمة الدائمة حسب مستوى الإصدار | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/forecast` | الحصول على توقعات الإيرادات لـ 6 أشهر مع الانحدار الخطي + نطاقات الثقة | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/health-scores` | الحصول على درجات صحة المستأجرين مع تصنيف المخاطر | JWT | `analytics.view_health` |
| `GET` | `/api/v1/analytics/snapshots` | الحصول على اللقطات اليومية التاريخية لرسوم الاتجاه | JWT | `analytics.view` |
| `GET` | `/api/v1/analytics/export/{format}` | تصدير بيانات التحليلات بالتنسيق المحدد (csv/excel/pdf) | JWT | `analytics.export` |
| `GET` | `/api/v1/analytics/reports` | عرض جميع التقارير المجدولة | JWT | `analytics.manage_reports` |
| `POST` | `/api/v1/analytics/reports` | إنشاء تكوين تقرير مجدول جديد | JWT | `analytics.manage_reports` |
| `PUT` | `/api/v1/analytics/reports/{id}` | تحديث إعدادات التقرير المجدول | JWT | `analytics.manage_reports` |
| `DELETE` | `/api/v1/analytics/reports/{id}` | حذف تقرير مجدول | JWT | `analytics.manage_reports` |

## نظام التصدير

يمكن تصدير بيانات التحليلات بثلاثة تنسيقات. يتضمن كل تصدير ملخص المؤشرات الحالي واتجاهات MRR وتفصيل الاشتراكات. تتضمن تصديرات PDF رؤوس ورسوم بيانية ذات علامة تجارية.

| Format | Extension | Features |
| --- | --- | --- |
| CSV | .csv | Comma-separated values for spreadsheet import |
| Excel | .xlsx | Multi-sheet workbook with charts and formatting |
| PDF | .pdf | Branded report with KPI cards, charts, and tables |

## التقارير المجدولة

يمكن للمسؤولين تكوين تسليم التقارير التلقائية. يتم إنشاء التقارير بواسطة AnalyticsReportJob في الساعة 6:00 صباحاً بتوقيت UTC وإرسالها بالبريد الإلكتروني إلى المستلمين المُعدّين بالتنسيق المختار.

| Field | Type | Description |
| --- | --- | --- |
| ReportName | string(200) | User-defined report name |
| Cadence | ReportCadence | Daily | Weekly | Monthly |
| Format | ExportFormat | CSV | Excel | PDF |
| Recipients | string[] | Email addresses for delivery |
| IncludeSections | string[] | Which KPI sections to include |
| IsActive | bool | Whether the scheduled report is enabled |

## الأذونات

تستخدم تحليلات الإيرادات أربعة أذونات دقيقة يمكن تعيينها للأدوار عبر نظام RBAC القياسي.

| Permission | Action |
| --- | --- |
| analytics.view | View analytics dashboard and KPI data |
| analytics.view_health | View tenant health scores |
| analytics.export | Export analytics data (CSV/Excel/PDF) |
| analytics.manage_reports | Create, edit, delete scheduled reports |

---

## See Also

- [محرك الفوترة](../../technical-docs/09-modules/entitlements)
- [الاشتراكات](../../technical-docs/09-modules/entitlements)
- [نظرة عامة على الاستحقاقات](../../technical-docs/09-modules/entitlements)
- [مركز لوحة التحكم (Hub-and-Spoke)](../../technical-docs/03-features)



---

# دليل التطبيقات

تصفح دليل التطبيقات، والفئات، والتثبيت، وتقييمات المستخدمين.

يعرض نظام الدليل الفرعي التطبيقات النشطة، ويدعم التجميع حسب الفئات، والبحث النصي، ومهام التثبيت/إلغاء التثبيت، ومراجعات المستخدمين.

## نقاط نهاية الدليل

يتم إدارة نقاط نهاية الدليل بواسطة AppCatalogController و AppCategoryController و AppReviewController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | استرجاع الدليل النشط مع الصفحات، والبحث، وفلاتر الفئات | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | استرجاع البيانات الوصفية الكاملة، والتسعير، ولقطات الشاشة، والمراجعات للتطبيق | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | قائمة الفئات النشطة لتصفية الدليل | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | بدء تثبيت التطبيق وتحديث استحقاقات المستأجر | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | بدء إلغاء تثبيت التطبيق وتطهير التبعيات | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | إضافة تقييم ومراجعة لتطبيق معين | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | السماح للمطورين بالرد على مراجعات المستخدمين | AdminOnly | `marketplace.reviews.reply` |

## سير عمل التثبيت

يتبع تثبيت التطبيق سلسلة خطوات للتحقق والتأكيد.

### Step 1: حارس الاستحقاقات

يتحقق النظام من إصدارات اشتراك المستأجر للتأكد من السماح بعمليات التكامل المخصصة وعدم تجاوز الحصص.

### Step 2: التحقق من الدفع

إذا كان التطبيق مدفوعاً، يتحقق النظام من وجود ترخيص نشط أو يوجه المستخدم لجلسة الدفع قبل تفعيل التطبيق.

### Step 3: تفعيل المستأجر

يتم وضع علامة نشط على التطبيق للمستأجر، مما يؤدي إلى إطلاق معالجات أحداث الويب لتهيئة متغيرات البيئة.

---

## See Also

- [نظرة عامة على متجر التطبيقات](../../technical-docs/09-modules/marketplace)
- [تقديم التطبيقات](../../technical-docs/09-modules/marketplace)
- [المالية والعمولات](../../technical-docs/09-modules/marketplace)



---

# المالية والعمولات

معالجة مشتريات متجر التطبيقات، وحساب الأرصدة، وعوائد المطورين المادية.

يتتبع النظام الفرعي المالي مشتريات التطبيقات، ويدير أرصدة المطورين، ويجمع عمولات المنصة، ويجدول العوائد المادية.

## نقاط النهاية المالية

يتم التعامل مع مالية متجر التطبيقات بواسطة AppFinancialsController والمهام الخلفية المؤتمتة.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | استرجاع رصيد المطور، وإجمالي الأرباح، والرصيد غير المدفوع | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | قائمة سجل العوائد المادية للمطور المسجل | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | إطلاق طلب سحب مالي يدوي للأرباح غير المدفوعة | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | نقطة نهاية المدير لتشغيل معالجة العوائد المادية على دفعات | AdminOnly | `marketplace.financials.process_payouts` |

## سير عمل معالجة العوائد المادية

تقوم معالجة العوائد بتصفية الأرباح بشكل آمن وسلس.

### Step 1: تسجيل المعاملات

عندما يشتري مستأجر تطبيقاً، يتم إنشاء سجل معاملة. يتم تقسيم عمولة المنصة ويضاف المتبقي إلى رصيد المطور.

### Step 2: تجميع العوائد

يتم تشغيل مهمة PayoutBatchJob المجدولة لجمع جميع طلبات السحب المعتمدة ودمجها في دفعة تسوية واحدة.

### Step 3: تسوية الحسابات

يتم معالجة المدفوعات عبر Stripe Connect، حيث تُنقل الأرصدة إلى الحساب البنكي للمطور، ويُعاد ضبط الرصيد غير المدفوع.

---

## See Also

- [نظرة عامة على متجر التطبيقات](../../technical-docs/09-modules/marketplace)
- [دليل التطبيقات](../../technical-docs/09-modules/marketplace)
- [تقديم التطبيقات](../../technical-docs/09-modules/marketplace)



---

# نظرة عامة على متجر التطبيقات

نظرة عامة على نظام الملحقات والتطبيقات في SCRIPE.

تتيح وحدة متجر التطبيقات للمستأجرين اكتشاف وتثبيت وشراء عمليات التكامل والملحقات الخارجية. كما توفر بوابة للمطورين لإعداد الملفات الشخصية، وتقديم التطبيقات، ودورات المراجعة، ومعالجة العوائد المادية.

> [!NOTE]
> **عزل المستأجرين المتعددين**
> 
> بينما يتم مشاركة دليل متجر التطبيقات عالمياً، فإن عمليات التثبيت وحالات التكوين والمشتريات تكون معزولة تماماً على مستوى سياق المستأجر.

## القدرات الرئيسية

يقوم محرك متجر التطبيقات بتنسيق تصفح الدليل، وتأهيل المطورين، والمراجعات، وتجميع العوائد المادية.

### ShoppingBag دليل التطبيقات

ابحث وتصفح وصنف عمليات التكامل المدرجة عالمياً.

### Send تقديم التطبيقات

تأهيل المطورين، وإنشاء الملفات الشخصية، ودورة حياة التطبيقات المدرجة.

### CreditCard الأرباح والعوائد المادية

تعريفات التسعير، وجلسات الدفع، وتجميع العوائد المادية.

### Star المراجعات والتقييمات

آراء المستأجرين، وتقييمات النجوم، وردود المطورين على المراجعات.

## بنية الوحدات الفرعية

تتكون وحدة متجر التطبيقات من عدة وحدات فرعية تتواصل مع بعضها البعض ومع نظام الاستحقاقات.

```mermaid
graph TD
    catalog["قوائم التطبيقات والدليل"]
    %% catalog: إدارة تفاصيل التطبيقات العالمية، والعلامات، وهياكل الفئات.
    submissions["دورة حياة تقديم التطبيقات"]
    %% submissions: تنسيق مراجعات البيئة التجريبية، والإصدارات، وانتقالات الحالة.
    financials["المقاصة المالية"]
    %% financials: حساب عمولات المنصة، وأرصدة المطورين، والعوائد المادية.
    reviews["المراجعات والتقييمات"]
    %% reviews: معالجة مراجعات المستخدمين، وتقارير الإساءة، وردود المطورين.
    entitlements["بوابة الاستحقاقات"]
    %% entitlements: التحقق من حدود إصدار المستأجر والتراخيص أثناء التثبيت.
    submissions -->|"ينشر التطبيقات المعتمدة"| catalog
    catalog -->|"يصفي المدفوعات"| financials
    catalog -->|"يقيم التطبيقات المدرجة"| reviews
    entitlements -->|"يتحقق من الحصص"| catalog
```

## البنية البرمجية الخلفية

يتم دعم وظائف متجر التطبيقات بواسطة سياق قاعدة بيانات مخصص وكيانات محددة.

<!-- MarketplaceDbContext.cs -->
<!-- highlight lines: 3, 9, 10, 14, 15 -->
```csharp
public class MarketplaceDbContext : DbContext
{
    public DbSet<AppListing> AppListings { get; set; }
    public DbSet<AppCategory> AppCategories { get; set; }
    public DbSet<AppCategoryMapping> AppCategoryMappings { get; set; }
    public DbSet<AppPricing> AppPricings { get; set; }
    public DbSet<AppPurchase> AppPurchases { get; set; }
    public DbSet<AppScreenshot> AppScreenshots { get; set; }
    public DbSet<AppSubmission> AppSubmissions { get; set; }
    public DbSet<AppReview> AppReviews { get; set; }
    public DbSet<AppReviewReply> AppReviewReplies { get; set; }
    public DbSet<AppReviewTask> AppReviewTasks { get; set; }
    public DbSet<AppInstallCount> AppInstallCounts { get; set; }
    public DbSet<DeveloperProfile> DeveloperProfiles { get; set; }
    public DbSet<DeveloperPayout> DeveloperPayouts { get; set; }
}
```

### أوامر واستعلامات CQRS

تستخدم الوحدة الأوامر والاستعلامات القياسية لجميع الإجراءات.

| النوع | طلب AstraFlow | وصف العملية |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | يسجل ملفاً شخصياً للمطور مع تفاصيل الشركة |
| Command | SubmitAppListingCommand | يقدم طلباً لإدراج تطبيق لمراجعته في البيئة التجريبية |
| Command | PurchaseAppCommand | يبدأ جلسة الدفع لعمليات التكامل المدفوعة |
| Command | SubmitAppReviewCommand | يقدم تقييماً وتعليقاً على التطبيق |
| Query | GetAppCatalogQuery | يسترجع قوائم الدليل المفهرسة والمفلترة |
| Query | GetAppDetailsQuery | يحصل على التفاصيل والبيانات الوصفية والمراجعات الخاصة بالتطبيق |
| Query | GetDeveloperEarningsQuery | يحسب الأرصدة غير المدفوعة للمطور والسجل المالي |

---

## See Also

- [دليل التطبيقات](../../technical-docs/09-modules/marketplace)
- [تقديم التطبيقات](../../technical-docs/09-modules/marketplace)
- [المالية والعمولات](../../technical-docs/09-modules/marketplace)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)



---

# تقديم التطبيقات

إعداد ملف المطور الشخصي، وإنشاء القائمة، وسير عمل المراجعة.

يمكن للمطورين الخارجيين تسجيل ملفاتهم الشخصية، وتقديم طلبات إدراج تطبيقاتهم لمراجعتها وتأكيد أمانها.

## نقاط نهاية التقديم

يتم إدارة تأهيل المطورين والتقديم بواسطة DeveloperProfileController و AppSubmissionController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | إنشاء أو تحديث تفاصيل حساب المطور | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | إنشاء سجل تقديم تطبيق جديد ورفع الأصول المرافقة | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | الحصول على سجل التقديمات النشط للمطور المسجل | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | نقطة نهاية المدير للموافقة على التطبيق ونشره في الدليل | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | نقطة نهاية المدير لرفض التطبيق مع تقديم تعليقات توضيحية | AdminOnly | `marketplace.listings.approve` |

## دورة حياة التقديم

تمر جميع طلبات التقديم عبر خط أنابيب مراجعة محمي.

### Step 1: تأهيل المطور

يسجل المطور ملفاً شخصياً، ويعد شروط العوائد المادية، ويهيئ البيئات التجريبية.

### Step 2: هيكلة القائمة

يحدد المطور اسم التطبيق، ووصفه، والعلامات، والتسعير، ولقطات الشاشة، وتفاصيل الأمان.

### Step 3: التحقق في البيئة التجريبية

يختبر مسؤولو SCRIPE التكامل داخل بيئة مستأجر تجريبية آمنة للتحقق من الامتثال الأمني.

### Step 4: النشر في الدليل العام

عند الموافقة، ينشئ النظام سجلات التسعير وينشر التطبيق في الدليل العالمي.

---

## See Also

- [نظرة عامة على متجر التطبيقات](../../technical-docs/09-modules/marketplace)
- [دليل التطبيقات](../../technical-docs/09-modules/marketplace)
- [المالية والعمولات](../../technical-docs/09-modules/marketplace)



---

# 



> [!NOTE]
> ****
> 
> 

## 



### Puzzle 



### Shield 



### Monitor 



### Key 



### Activity 



### Bell 



## 



|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## 



```mermaid
graph TD
    catalog[""]
    %% catalog: 
    install[""]
    %% install: 
    tier1host[""]
    %% tier1host: 
    tier2gateway[""]
    %% tier2gateway: 
    sandbox[""]
    %% sandbox: 
    logs[""]
    %% logs: 
    catalog -->|""| install
    install -->|""| tier1host
    install -->|""| tier2gateway
    tier2gateway -->|""| sandbox
    tier2gateway -->|""| logs
```

## 



<!-- PluginsDbContext.cs -->
<!-- highlight lines: 3, 5, 7, 10 -->
```csharp
public abstract class PluginsDbContext : DbContext
{
    public DbSet<PluginDefinition>         PluginDefinitions         { get; set; }
    public DbSet<PluginVersion>            PluginVersions            { get; set; }
    public DbSet<PluginInstallation>       PluginInstallations       { get; set; }
    public DbSet<PluginPermissionGrant>    PluginPermissionGrants    { get; set; }
    public DbSet<PluginDataStore>          PluginDataStores          { get; set; }
    public DbSet<PluginApiKey>             PluginApiKeys             { get; set; }
    public DbSet<PluginWebhookSubscription>PluginWebhookSubscriptions{ get; set; }
    public DbSet<PluginExecutionLog>       PluginExecutionLogs       { get; set; }
}
```

### 



|  |  |  |
| --- | --- | --- |
| Command | InstallPluginCommand |  |
| Command | UninstallPluginCommand |  |
| Command | ActivatePluginCommand |  |
| Command | DeactivatePluginCommand |  |
| Command | UpgradePluginCommand |  |
| Command | UpdatePluginSettingsCommand |  |
| Command | RegisterPluginDefinitionCommand |  |
| Command | SetPluginDataCommand |  |
| Command | GrantPluginPermissionCommand |  |
| Command | SubscribePluginWebhookCommand |  |
| Query | GetPluginCatalogQuery |  |
| Query | GetInstalledPluginsQuery |  |
| Query | GetPluginDetailsQuery |  |
| Query | GetPluginDataQuery |  |
| Query | GetPluginExecutionLogsQuery |  |

## 



|  |  |  |
| --- | --- | --- |
| PluginDefinition | AuditableEntity<Guid> |  |
| PluginVersion | AuditableEntity<Guid> |  |
| PluginInstallation | AuditableEntity<Guid> |  |
| PluginPermissionGrant | AuditableEntity<Guid> |  |
| PluginDataStore | AuditableEntity<Guid> |  |
| PluginApiKey | AuditableEntity<Guid> |  |
| PluginWebhookSubscription | AuditableEntity<Guid> |  |
| PluginExecutionLog | Entity<Guid> |  |

## 



<!-- Module Structure -->
```text
src/modules/plugins/
├── di.ts                              # DI container (PluginService → PluginRepository)
├── index.ts                           # Public exports (views, components, viewmodels)
└── src/
    ├── domain/
    │   ├── entities/                  # PluginCatalogItem, PluginInstallation,
    │   │                              #   PluginDefinition, PluginManifest
    │   └── interfaces/                # IPluginRepository, IPluginService
    ├── data/
    │   ├── models/PluginModels.ts     # API DTOs + PagedResult<T>
    │   ├── mappers/PluginMapper.ts    # DTO ↔ Entity conversion
    │   ├── repositories/              # PluginRepository (implements IPluginRepository)
    │   └── services/                  # PluginService (Axios via IApiService)
    └── presentation/
        ├── viewmodels/                # usePluginCatalogViewModel
        │                              # useInstalledPluginsViewModel
        │                              # usePluginSettingsViewModel
        │                              # usePluginLogsViewModel
        ├── views/                     # PluginCatalogView, InstalledPluginsView
        │                              # PluginSettingsView, PluginLogsView
        └── components/                # PluginCard, PluginInstallDialog
                                       # PluginHealthBadge
```

## 



<!-- SDK Structure -->
```text
src/core/plugins/
├── plugin-sdk/
│   ├── types.ts               # HostToPluginMessage | PluginToHostMessage
│   ├── PluginBridge.ts        # postMessage channel (origin-validated)
│   ├── PluginFrame.tsx        # iframe host component
│   ├── PluginThemeSync.ts     # dark/light/accent/RTL push to iframe
│   ├── PluginAuthRelay.ts     # scoped token delivery on request
│   ├── PluginNavigationBridge.ts  # iframe → host router.push()
│   ├── PluginToastBridge.ts   # iframe → host toast notifications
│   └── PluginEventBus.ts      # in-process plugin event dispatcher
├── plugin-host/
│   ├── usePluginHost.ts       # manages active plugin bridge map
│   └── PluginHostProvider.tsx # React context wiring all bridges
└── tier1/
    ├── federation-config.ts   # Module Federation shared deps manifest
    └── ModuleFederationLoader.tsx  # runtime loader for Tier 1 remotes
```

## 



| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/plugins/catalog` |  | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/catalog/{id}` |  | AdminOnly | `plugins_catalog.view` |
| `GET` | `/api/v1/plugins/installed` |  | AdminOnly | `plugins_installed.view` |
| `POST` | `/api/v1/plugins/install` |  | AdminOnly | `plugins_catalog.install` |
| `DELETE` | `/api/v1/plugins/installed/{id}` |  | AdminOnly | `plugins_catalog.uninstall` |
| `POST` | `/api/v1/plugins/installed/{id}/activate` |  | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/deactivate` |  | AdminOnly | `plugins_installed.manage` |
| `POST` | `/api/v1/plugins/installed/{id}/upgrade` |  | AdminOnly | `plugins_installed.manage` |
| `PUT` | `/api/v1/plugins/installed/{id}/settings` |  | AdminOnly | `plugins_installed.manage` |
| `GET` | `/api/v1/plugins/installed/{id}/logs` |  | AdminOnly | `plugins_execution_logs.view` |
| `POST` | `/api/v1/plugins/definitions` |  | AdminOnly | `plugins_definition.create` |
| `GET` | `/api/v1/plugins/context/tenant` |  | AdminOnly | -- |
| `POST` | `/api/v1/plugins/webhooks/subscribe` |  | AdminOnly | `plugins_webhooks.manage` |
| `DELETE` | `/api/v1/plugins/webhooks/{id}` |  | AdminOnly | `plugins_webhooks.manage` |
| `POST` | `/api/v1/plugin-api/v1/auth/tokens/exchange` |  | ApiKey | -- |
| `GET` | `/api/v1/plugin-api/v1/data/{installId}/{ns}` |  | ApiKey | -- |
| `PUT` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` |  | ApiKey | -- |
| `DELETE` | `/api/v1/plugin-api/v1/data/{installId}/{ns}/{key}` |  | ApiKey | -- |

## 



|  |  |  |
| --- | --- | --- |
| plugin.installed |  |  |
| plugin.uninstalled |  |  |
| plugin.activated |  |  |
| plugin.deactivated |  |  |
| plugin.upgraded |  |  |
| plugin.health_failed |  |  |
| plugin.rate_limit_exceeded |  |  |

## 



|  |  |  |
| --- | --- | --- |
| plugins-soft-delete-cleanup |  |  |
| plugins-health-check |  |  |
| plugins-data-cleanup |  |  |

## 



|  |  |
| --- | --- |
| plugins_catalog.view |  |
| plugins_catalog.install |  |
| plugins_catalog.uninstall |  |
| plugins_installed.view |  |
| plugins_installed.manage |  |
| plugins_execution_logs.view |  |
| plugins_definition.create |  |
| plugins_permissions.manage |  |
| plugins_webhooks.manage |  |

## 

### Step 1: 



```bash
scripe db add-migration Initial -m Plugins
scripe db update -m Plugins
```

### Step 2: 



```json
POST /api/v1/plugins/definitions
{
  "key": "my-plugin",
  "name": "My Plugin",
  "nameAr": "مكوني",
  "description": "A test plugin",
  "descriptionAr": "وصف",
  "tier": 2,
  "scope": 1,
  "baseUrl": "https://plugin.example.com",
  "frontendUrl": "https://plugin.example.com/ui",
  "manifestJson": "{\"key\":\"my-plugin\",\"version\":\"1.0.0\",\"tier\":\"tier2\"}"
}
```

### Step 3: 



```json
POST /api/v1/plugins/install
{
  "pluginDefinitionId": "<definitionId>",
  "tenantId": "<tenantId>",
  "installedByUserId": "<userId>"
}
```

### Step 4: 



```http
POST /api/v1/plugins/installed/{installationId}/activate?tenantId={tenantId}
```

### Step 5: 



## 



> [!WARNING]
> ****
> 
> 

|  |  |
| --- | --- |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |
| ✅  | ❌  |

---

## See Also

- [](../../technical-docs/09-modules/plugins)
- [وظائف الخلفية (Background Jobs)](../../technical-docs/07-infrastructure)
- [نمط CQRS](../../technical-docs/02-architecture)



---

# 



> [!NOTE]
> ****
> 
> 

## 



<!-- types.ts -->
<!-- highlight lines: 2, 9 -->
```typescript
// Messages the HOST sends TO the plugin iframe
type HostToPluginMessage =
  | { type: "THEME_UPDATE";     payload: { mode: "dark"|"light"; accent: string; direction: "ltr"|"rtl" } }
  | { type: "AUTH_TOKEN";       payload: { accessToken: string; expiresAt: number } }
  | { type: "LANGUAGE_CHANGE";  payload: { language: "en"|"ar"; direction: "ltr"|"rtl" } }
  | { type: "TENANT_CONTEXT";   payload: { tenantId: string; tenantName: string; features: string[] } }
  | { type: "NAVIGATE_CONFIRMED"; payload: { path: string } }
  | { type: "PLUGIN_EVENT";     payload: { eventType: string; data: unknown } };

// Messages the PLUGIN sends TO the host
type PluginToHostMessage =
  | { type: "READY" }
  | { type: "NAVIGATE_REQUEST"; payload: { path: string } }
  | { type: "TOAST";            payload: { variant: "success"|"error"|"warning"|"info"; title: string; message?: string } }
  | { type: "RESIZE";           payload: { height: number } }
  | { type: "AUTH_TOKEN_REQUEST" }
  | { type: "OPEN_DIALOG";      payload: { title: string; content: string } }
  | { type: "CLOSE";            payload?: { reason?: string } };
```

## 



<!-- PluginBridge usage -->
```typescript
const iframeRef = useRef<HTMLIFrameElement>(null);
const bridge = new PluginBridge("https://plugin.example.com", iframeRef);

bridge.mount(); // starts listening to window messages

const unsub = bridge.onMessage((msg) => {
  if (msg.type === "READY") console.log("Plugin loaded!");
  if (msg.type === "TOAST") showToast(msg.payload);
});

bridge.send({ type: "THEME_UPDATE", payload: { mode: "dark", accent: "#6366f1", direction: "ltr" } });

// Cleanup
bridge.unmount();
unsub();
```

## 



<!-- PluginFrame usage -->
```tsx
import { PluginFrame } from "@core/plugins/plugin-sdk/PluginFrame";

<PluginFrame
  pluginKey="my-tier2-plugin"
  frontendUrl="https://plugin.example.com/ui"
  installationId={installationId}
  className="min-h-[500px]"
/>
```

## 



|  |  |  |
| --- | --- | --- |
| PluginThemeSync |  | THEME_UPDATE |
| PluginAuthRelay |  | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge |  | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge |  | TOAST |

<!-- Mounting all relays -->
```typescript
const navBridge   = new PluginNavigationBridge(bridge, (path) => router.push(path));
const toastBridge = new PluginToastBridge(bridge, { success, error, info, warning });
const authRelay   = new PluginAuthRelay(bridge, () => fetchScopedToken(installationId));

navBridge.mount();
toastBridge.mount();
authRelay.mount();

// On unmount:
return () => { navBridge.unmount(); toastBridge.unmount(); authRelay.unmount(); };
```

## 



<!-- PluginHostProvider setup -->
```tsx
import { PluginHostProvider } from "@core/plugins/plugin-host/PluginHostProvider";

// In your root layout or plugin page:
<PluginHostProvider getPluginToken={(installationId) => fetchPluginToken(installationId)}>
  <PluginFrame ... />
</PluginHostProvider>

// Inside a child component:
const { createBridgeFor, syncTheme, mountRelays } = usePluginHostContext();
```

## 



<!-- PluginEventBus -->
```typescript
import { pluginEventBus } from "@core/plugins/plugin-sdk/PluginEventBus";

// Subscribe anywhere
const unsub = pluginEventBus.on<{ installationId: string }>("plugin.activated", (data) => {
  console.log("Plugin activated:", data.installationId);
});

// Emit from lifecycle handlers
pluginEventBus.emit("plugin.activated", { installationId: "abc-123" });

// Cleanup
unsub();
```

## 



#### modules.plugins.sdk.tab1Backend

```csharp
// Implement IPluginStartup in your plugin project
public class MyPluginStartup : IPluginStartup
{
    public void ConfigureServices(IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<IMyService, MyService>();
    }

    public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
    {
        // optional middleware
    }
}
```

#### modules.plugins.sdk.tab1Frontend

```tsx
// Expose your component via Module Federation
export default function MyPlugin({ installationId }: { installationId: string }) {
  return <div>Tier 1 Plugin — {installationId}</div>;
}

// webpack.config.js
new ModuleFederationPlugin({
  name: "my_plugin",           // workspaceKey with underscores
  filename: "remoteEntry.js",
  exposes: { "./Plugin": "./src/Plugin" },
  shared: { react: { singleton: true, requiredVersion: "^19.0.0" } },
})
```

#### modules.plugins.sdk.tab1Host

```tsx
import { ModuleFederationLoader } from "@core/plugins/tier1/ModuleFederationLoader";

<ModuleFederationLoader
  pluginKey="my-plugin"
  baseUrl="https://my-plugin.internal"
  installationId={installationId}
/>
```

## 



<!-- Tier 2 iframe contract -->
<!-- highlight lines: 1, 4, 7, 20, 23, 26 -->
```typescript
// 1. Announce readiness (required — host shows skeleton until received)
window.parent.postMessage({ type: "READY" }, "*");

// 2. Request a scoped auth token
window.parent.postMessage({ type: "AUTH_TOKEN_REQUEST" }, "*");

// 3. Listen for host messages (ALWAYS validate origin)
window.addEventListener("message", (event) => {
  if (event.origin !== "https://your-scripe-host.com") return;

  const msg = event.data;
  if (msg.type === "AUTH_TOKEN") {
    myApiClient.setToken(msg.payload.accessToken);
  }
  if (msg.type === "THEME_UPDATE") {
    document.documentElement.dataset.theme = msg.payload.mode;
    document.dir = msg.payload.direction;
  }
});

// 4. Trigger host notifications
window.parent.postMessage({ type: "TOAST", payload: { variant: "success", title: "Saved!" } }, "*");

// 5. Request internal navigation (only "/" prefix allowed)
window.parent.postMessage({ type: "NAVIGATE_REQUEST", payload: { path: "/plugins/installed" } }, "*");

// 6. Resize the container
window.parent.postMessage({ type: "RESIZE", payload: { height: 800 } }, "*");
```

## 



> [!WARNING]
> ****
> 
> 

<!-- Data Store API -->
```http
# Upsert a key (max 64KB value)
PUT /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
X-Plugin-Api-Key: {your-api-key}
Content-Type: application/json
Body: { "value": "{\"language\":\"en\"}" }

# Read all keys in namespace
GET /api/v1/plugin-api/v1/data/{installationId}/{namespace}

# Delete a key
DELETE /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
```

---

## See Also

- [](../../technical-docs/09-modules/plugins)
- [بنية الواجهة الأمامية](../../technical-docs/02-architecture)



---

## Part II -- Commercial

---

# لماذا تختار SCRIPE؟

ملخص تنفيذي ونهائي يشرح بالضبط كيف أن اختيار إطار عمل SCRIPE يزيل المخاطر جذرياً (Derisks) في رحلة برمجيات مؤسستك بأكملها.

تُمكِّن SCRIPE المنظمات ذات الرؤية بأساس معماري مُختبر وقابل للتوسع اللانهائي، مما يضمن أداءً هائلاً، وأماناً مثالياً لتعدد المستأجرين، وسرعة هندسية لا مثيل لها.

## أفق التوسع اللانهائي

نحن لا نقدم الكود فحسب؛ نحن نشارك بنشاط في توسعك. رؤيتنا هي القضاء تماماً على مفهوم 'الدين التقني' (Technical Debt) من خلال توفير إطار عمل منظم ومنطقي ومثالي بطبيعته يستوعب بأناقة عقوداً من التطور الهجومي للميزات.

## احتكاك التطبيقات المخصصة (Custom Implementations)

تستنزف التطبيقات التقليدية رأس مال ضخم لمحاربة التردد المعماري، والمواقف الأمنية الهشة، ونماذج التوسع المنفصلة. تتجاوز SCRIPE هذه الاختناقات تماماً.

| التحدي | النهج التقليدي | التكلفة الحقيقية |
| --- | --- | --- |
| نظام SaaS متعدد المستأجرين | بناء تطبيقات منفصلة لكل مستأجر | تكلفة صيانة مضاعفة 5 مرات، وانحراف الميزات بين العملاء |
| توسيع المؤسسات | الانتقال إلى الخدمات المصغرة مبكراً | تعقيد DevOps مضاعف 10 مرات، وتكلفة بنية تحتية +$50K شهرياً |
| احتكار مزود قاعدة البيانات (Vendor lock-in) | إعادة كتابة طبقة البيانات بأكملها | ترحيل من 6-12 شهراً، ومخاطر تراجع (Regression) عالية |
| الامتثال الأمني | إضافة أمان ترقيعي (Bolt-on) بعد الإطلاق | فشل في التدقيق، ومسؤولية خرق البيانات، وغرامات تنظيمية |
| عمليات ثنائية اللغة (عربي/إنجليزي) | إضافة i18n كفكرة لاحقة | تخطيطات RTL مكسورة، وتجربة مستخدم (UX) غير متسقة، وإعادة تصميم مكلفة |
| إعداد الفريق (Team onboarding) | يتعلم كل مطور أنماطه الخاصة | فترة تأقلم من 3-6 أشهر، وقاعدة أكواد غير متسقة |

## مزود الحلول النهائي

تجاوز اختناقات التطوير التقليدية من خلال الاستفادة من أساس مؤسسي نقي وجاهز للإنتاج. تزود SCRIPE فرقك الهندسية بواجهة خلفية نقية مبنية على البنية النظيفة، وواجهة أمامية فائقة السرعة بـ Next.js، وأدوات مراقبة موزعة جاهزة للاستخدام.

<!-- SCRIPE — One Codebase, Three Deployment Modes -->
```text
┌──────────────────────────────────────────────────────────────┐
│                    SCRIPE Platform                            │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Identity │  │    HR    │  │ Inventory│  │  Finance │    │
│  │  Module  │  │  Module  │  │  Module  │  │  Module  │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
│       └──────────────┴──────────────┴──────────────┘         │
│                           │                                   │
│            ┌──────────────┴──────────────┐                   │
│            │      Shared Core Layer      │                   │
│            │  Security · Audit · Events  │                   │
│            │  Caching · Saga · Storage   │                   │
│            └──────────────┬──────────────┘                   │
│                           │                                   │
│        ┌──────────────────┼──────────────────┐               │
│        ▼                  ▼                  ▼               │
│    Monolith           Gateway          Microservice          │
│   (mvp/startup)    (growing team)    (enterprise scale)      │
└──────────────────────────────────────────────────────────────┘
```

## البنية المعمارية في لمحة

| المقياس | القيمة |
| --- | --- |
| نقاط نهاية واجهة برمجة التطبيقات | ~400 نقطة عبر 18 متحكماً (Controller) |
| طبقات الأمان | 8 (من طبقة النقل إلى مسار التدقيق) |
| مزودو قواعد البيانات | 4 (SQL Server, Oracle, PostgreSQL, SQLite) |
| خلفيات التخزين (Storage Backends) | 4 (محلية، Azure Blob، AWS S3، MinIO) |
| أوضاع النشر | 3 (بنية أحادية، بوابة API، خدمات مصغرة) |
| اللغات | 7 (EN, AR, FR, DE, ES, ZH, JA) + دعم RTL كامل |
| معمارية الوحدات | بنية نظيفة + DDD + CQRS |
| الوقت الفعلي | SignalR WebSockets (إشعارات، تدقيق، لوحات معلومات) |
| محرك القوالب | Scriban (شبيه بـ Liquid) مع دعم ثنائي اللغة |
| معالجة الخلفية (Background) | قوائم انتظار تعتمد على القنوات (Channel-based) + مزودون متعددون (Native, Hangfire, Quartz) |
| أدوات CLI | scripe-cli لبناء الوحدات والكيانات هيكلياً |

## ملفات تعريف النشر الاستراتيجية (Deployment Profiles)

### building البنى التحتية المؤسسية الراسخة

ترحيل الأنظمة الرئيسية القديمة الفوضوية إلى بنية تطبيق حديثة ومنظمة بصرامة وقابلة للتوسع بدرجة عالية.

### shield البيئات عالية التنظيم (Highly Regulated)

مسارات تدقيق صارمة، وفصل بيانات رياضي، وبنية تحتية قادرة على العمل محلياً (On-premise) بشكل أصلي.

### globe مؤسسو شركات B2B الانفجارية

تجاوز عامين من بناء صلاحيات المستخدمين وتكاملات الفوترة. ابدأ في كتابة ميزاتك الخاصة في اليوم الأول.

### zap شركات ناشئة رشيقة وعالية السرعة

تحقيق إنتاجية هندسية لفريق مكون من 20 شخصاً بـ 3 مطورين فقط (Full-stack).

## مقاييس هندسية قابلة للإثبات

| بدون SCRIPE | مع SCRIPE | التوفير |
| --- | --- | --- |
| 6 أشهر لبناء المصادقة + RBAC | اليوم الأول: مصادقة كاملة، أدوار، وصلاحيات | تم توفير 6 أشهر |
| بناء نظام تدقيق مخصص | اليوم الأول: مسار تدقيق من 4 مصادر | تم توفير 3 أشهر |
| تصميم البنية المعمارية لتعدد المستأجرين | اليوم الأول: عزل المستأجرين على مستوى الصف | تم توفير 4 أشهر |
| البنية التحتية للبريد الإلكتروني والإشعارات | اليوم الأول: بريد قائم على قوائم الانتظار + SignalR | تم توفير شهرين |
| تعقيد ترحيل قواعد البيانات | تغيير في التكوين: تبديل المزودين | حرية من احتكار البائعين |
| التحضير للتدقيق الأمني | اليوم الأول: أمان مدمج من 8 طبقات | صفر إصلاحات ترقيعية |

> [!TIP]
> إجراء معماري: لا تخمن. انسخ (Clone) المستودع اليوم، وقم بتهيئة النظام في 15 دقيقة، وجرب الوضوح المعماري المطلق.

---

## See Also

- [المزايا التنافسية](../../commercial-docs/10-why-scripe)
- [مقاييس نجاح المنصة](../../commercial-docs/10-why-scripe)



---

# المزايا التنافسية

مُصمم للمؤسسات ذات الرؤية للسيطرة على أسواقها من خلال تصميم لا هوادة فيه، وأمان عسكري المستوى، وقابلية توسع سلسة.

تمت هندسة SCRIPE للقضاء تماماً على القيود التقليدية لتطوير برمجيات المؤسسات: تبعيات البائعين، والقصور المعماري، ودورات الإصدار البطيئة. إليك كيف تضاعف المنظمات الرائدة من رأس مالها الهندسي.

## بنية معمارية لا تقبل المساومة

نرفض التنازل. تلتزم SCRIPE بشكل صارم بمبادئ التصميم الموجه للمجال (DDD) والبنية النظيفة (Clean Architecture). على عكس قوالب MVC المسطحة التي تنهار تحت عبء حجم المؤسسات، تضمن بنيتنا عدم تسرب واجهة العرض والبنية التحتية إلى منطق الأعمال الأساسي الخاص بك أبداً.

| ميزة SCRIPE | المعضلة التقليدية |
| --- | --- |
| ✅ تطور معماري: بنية أحادية معيارية ← بوابة واجهة برمجة التطبيقات ← خدمات مصغرة | ❌ مُجبر على اختيار البنية الأحادية أو الخدمات المصغرة مقدماً |
| ✅ قاعدة بيانات واحدة، ثلاثة أوضاع نشر ديناميكية | ❌ إعادة كتابة كاملة مطلوبة لتغيير طبولوجيا النشر |
| ✅ قدرات الوحدة تُفرض رياضياً وقت الترجمة (Compile time) | ❌ تبعيات فوضوية (Spaghetti) بين الخدمات شديدة الترابط |
| ✅ استخراج أي وحدة إلى خدمة منفصلة دون إعادة كتابة أي كود | ❌ كل خدمة تعيد تنفيذ الاهتمامات المشتركة بتكلفة باهظة |
| ✅ بنية تحتية أساسية مشتركة نقية تتضاعف عبر جميع الوحدات | ❌ أنماط غير متسقة وغير قابلة للتوسع عبر فرق التطوير |

## لا احتكار لقواعد البيانات

الارتباط بمزود قاعدة بيانات واحد يمثل التزاماً هائلاً. مع SCRIPE، يمكنك الترحيل بسلاسة بين SQL Server و Oracle و PostgreSQL عبر علامة تكوين واحدة. بالإضافة إلى ذلك، يتيح لك مفتاح Database.Mode دمج جميع الوحدات في قاعدة بيانات مشتركة واحدة (وضع Single) أو عزل كل وحدة في قاعدة بياناتها الخاصة (وضع Multi) — دون إعادة كتابة سطر واحد من كود الوصول إلى البيانات.

| قاعدة البيانات | حالة الاستخدام | جهد التبديل |
| --- | --- | --- |
| SQL Server | بيئات عمل Windows المؤسسية، وعمليات النشر الأصلية على Azure | تغيير التكوين (Configuration toggle) |
| PostgreSQL | توسع حساس للتكلفة، تفضيل المصادر المفتوحة، Linux | تغيير التكوين |
| Oracle | القطاع المصرفي، الامتثال الحكومي، عمليات الدمج القديمة | تغيير التكوين |
| SQLite | التطوير السريع، اختبار CI/CD، وعمليات النشر الطرفية (Edge) | تغيير التكوين |

## أمان بمستوى عسكري

نموذج أمان دفاعي متعمق مكون من 8 طبقات وجاهز للاستخدام. نحن نوفر عزلاً للمستأجرين على مستوى الصف (Row-level)، وتحديد المعدل (Rate-limiting)، وإلغاء JWT، والتحكم في الوصول (RBAC) الدقيق، وسجلات تدقيق غير قابلة للتغيير — وهي ميزات تتطلب عادةً ملايين الدولارات في البحث والتطوير.

**مسار الأمان المكون من 8 طبقات**

```mermaid
graph TD
    l1["الطبقة 1: نقل TLS/HTTPS"]
    l2(["الطبقة 2: تحديد المعدل وتصفية IP"])
    l3(["الطبقة 3: مصادقة JWT + المصادقة الثنائية (2FA)"])
    l4(["الطبقة 4: تفويض RBAC"])
    l5{{"الطبقة 5: حماية من CSRF"}}
    l6{{"الطبقة 6: منع إعادة الإرسال (Nonce + Timestamp)"}}
    l7(["الطبقة 7: إسقاط الحقول (Field-Level Projection)"])
    l8["الطبقة 8: مسار تدقيق شامل"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
    l5 --> l6
    l6 --> l7
    l7 --> l8
```

## عزل التشفير للمستأجرين

تستخدم معظم أنظمة SaaS المبتدئة عزلاً "خفيفاً" حيث يؤدي خطأ واحد إلى كشف بيانات مستأجر آخر. تتميز SCRIPE بعزل صارم على مستوى الصف يعتمد على أداة تمييز (Discriminator) ومرتبط بعمق بمسار استعلام EF Core، مما يجعل تسرب البيانات عبر المستأجرين مستحيلاً من الناحية الرياضية.

### shield عزل مطلق

ضمان الامتثال العالمي. ترتبط هوية (JWT) للمستخدم تشفيرياً بمستأجره، مما يمنع الحركة الجانبية (Lateral Movement).

### building تسلسل هرمي لا نهائي

نمذجة العلاقات المعقدة بين الشركات (B2B) من خلال الهياكل التنظيمية (الآباء-الأبناء) والصلاحيات الموروثة.

### globe جاهزية العلامة البيضاء (White-Label)

تقديم تخصيص عميق للعلامة التجارية. يمكن لكل مستأجر تعيين نطاقات مخصصة، وسمات CSS، وتجاوزات الترجمة بشفافية.

## إنتاجية غير مسبوقة

تستخدم الشركات الناشئة والمؤسسات على حد سواء SCRIPE لتجاوز 6-12 شهراً من التطوير التأسيسي. من خلال توفير مصادقة جاهزة للإنتاج، وتعدد المستأجرين، وسجلات التدقيق في اليوم الأول، تبدأ الفرق فوراً في تقديم قيمة تجارية فريدة.

| القدرة | الأثر المؤسسي |
| --- | --- |
| البناء الهيكلي عبر SCRIPE CLI | توليد شرائح عمودية كاملة (المجال ← API ← واجهة React) في أقل من ثانية |
| نمط SOLID View/ViewModel | بنية واجهة مستخدم متسقة رياضياً عبر مئات الصفحات |
| GenericCrudView + DataTable | نشر واجهات CRUD تعمل بكامل طاقتها وقابلة للفرز والتقسيم في ~60 سطراً |
| معالجة الأخطاء الموحدة | نمط Result<T> يلغي تماماً الأكواد النمطية الخاصة بـ try/catch |
| مخططات مُنشأة تلقائياً | تطور حالة قاعدة البيانات بدون أي برمجة يدوية (SQL) |
| تآزر التحميل السريع (Hot reload) | مراقبة التغييرات المعقدة والمتكاملة (Full-stack) فوراً أثناء الترجمة |

## نموذج SCRIPE

| القدرة | SCRIPE | أطر العمل القديمة | البناء المخصص |
| --- | --- | --- | --- |
| أوضاع النشر | 3 (أحادية/بوابة/مصغرة) | 2 (أحادية/مصغرة) | 1 (مقفلة معمارياً) |
| مزودو قواعد البيانات | 4 (SQL/Oracle/PG/SQLite) | 3 (SQL/PG/MySQL) | 1 (مقفلة معمارياً) |
| مسار الأمان | 8 طبقات دفاع متعمق | مصادقة أساسية | مبني من الصفر (مخاطر عالية) |
| تعدد المستأجرين | هرمي + عزل تشفيري | تصفية أساسية لمعرف المستأجر | مبني من الصفر |
| الاتجاه (RTL) / العولمة | دعم RTL كامل + 7 لغات أصلية | إضافات ترجمة من المجتمع | مبني من الصفر |
| أدوات CLI | بناء هيكلي ذكي للمجال | مولدات ملفات أساسية | لا يوجد |
| طبولوجيا الوقت الفعلي | SignalR موزع عالمياً | تنفيذ مقابس (Sockets) خام | مبني من الصفر |
| مسار التدقيق | تتبع جنائي من 4 مصادر | تسجيل أحداث أساسي | مبني من الصفر |
| وقت تسليم أول ميزة | اليوم 1 | الأسبوع 2 | الشهر 6 |

> [!TIP]
> مهم: قم بإجراء إثبات المفهوم (PoC). تتيح تجربة SCRIPE لمدة 30 يوماً لكبار مهندسيك التحقق من صحة ادعاءاتنا المعمارية بشكل مباشر ضد أصعب تحدياتك التقنية.

---

## See Also

- [لماذا تختار SCRIPE؟](../../commercial-docs/10-why-scripe)
- [التطبيقات الصناعية الرأسية (Vertical Industry Applications)](../../commercial-docs/10-why-scripe)



---

# التطبيقات الصناعية الرأسية (Vertical Industry Applications)

نظرة متعمقة على كيفية استفادة الصناعات عالية الامتثال من SCRIPE لبناء تطبيقات آمنة وقابلة للتطوير ومعزولة بشكل جذري.

SCRIPE ليس مجرد إطار تطبيق عام. حدودها المعمارية المفروضة بصرامة، وتعدد المستأجرين التشفيري، وقدرات التدقيق الجنائي تجعلها الخيار النهائي للبيئات التشغيلية عالية التنظيم وعالية المخاطر.

## منصات SaaS B2B عالية النمو

البرمجيات كخدمة (SaaS) هي حمضنا النووي الأساسي. أطلق منتجات ملكية جديدة في أسابيع، وليس سنوات، من خلال الاستفادة من وحدات المصادقة، والفوترة، والإدارة التنظيمية الضخمة والمبنية مسبقاً لدينا.

### users عزل تشفيري قابل للإثبات (Cryptographic Isolation)

يطلب عملاء B2B أمان البيانات. اضمن أن صفوفهم غير مرئية تماماً للمستأجرين الآخرين عبر عوامل تصفية الاستعلام العامة.

### zap توسع تطوري بلا احتكاك

ابدأ كبنية أحادية (Monolith) منخفضة التكلفة. تطور إلى خدمات مصغرة (Microservices) موزعة للغاية عندما تضمن أول عميل من Fortune 500 دون إعادة كتابة الكود.

### globe مرونة كاملة للعلامة التجارية

اسمح لعملائك من الشركات الضخمة بضخ شعاراتهم، وأنظمة الطباعة الخاصة بهم، ونطاقات البريد الإلكتروني ديناميكياً على مستوى العالم.

### bar-chart تتبع جنائي (Telemetry) للتطبيقات

تحليل فوري للمستأجرين B2B الذين يجلبون أكبر حركة مرور (Traffic)، مما يتيح تحسيناً دقيقاً لنموذج التسعير.

## الحكومة والبلديات

النشر السريع على حواسيب (Mainframes) حكومية محلية (On-premise) ومحصنة، ومنفصلة تماماً عن الويب العام، مع استخدام حدود قدرات (Capabilities) صارمة تعتمد على الأدوار.

| المتطلب | قدرة SCRIPE |
| --- | --- |
| سيادة البيانات (Data Sovereignty) | نشر محلي (On-premise)، لا حاجة للاعتماد على السحابة |
| الامتثال للتدقيق | مسار تدقيق من 4 مصادر مع مراقبة في الوقت الفعلي |
| وصول قائم على الأدوار (RBAC) | RBAC هرمي مع قيود على مستوى الحقل |
| دعم اللغة العربية / RTL | واجهة مستخدم ثنائية اللغة بالكامل مع نظام تخطيط RTL |
| شهادات الأمان | مسار أمان من 8 طبقات، CSRF، وحماية من إعادة الإرسال (Anti-replay) |
| عزل أقسام متعددة | تعدد مستأجرين هرمي لكل قسم |

## التكنولوجيا المالية (FinTech) والبنية التحتية المصرفية

الاستفادة من الفصل الصارم لمسؤوليات أوامر الاستعلام (CQRS) لضمان عدم قفل (Lock) الدفاتر المالية أبداً أثناء قراءة البيانات، بينما ترضي مسارات التدقيق المطلقة تدقيق الهيئات التنظيمية المكثف.

- مسار تدقيق شامل للامتثال التنظيمي (SOX, PCI-DSS)
- أمان على مستوى الحقل لحماية البيانات المالية الحساسة (الرواتب، SSN)
- الحماية من إعادة الإرسال تمنع تقديم المعاملات المكررة
- دعم قاعدة بيانات Oracle للبنية التحتية المصرفية الحالية
- المعلمات (Parameters) المشفرة للمعّرفات تمنع العبث بها
- إدارة الجلسات مع تتبع الأجهزة وفرض تسجيل الخروج

## الرعاية الصحية والتطبيب عن بُعد (Telemedicine)

عندما تعني خروقات البيانات التزامات قانونية كارثية، يلجأ مقدمو الرعاية الصحية إلى عوامل تصفية الاستعلام العامة (Global query filters) في EF Core من SCRIPE لضمان استحالة خلط بيانات المرضى عن طريق الخطأ عبر المرافق الطبية المعزولة رياضياً.

### shield بنية تحتية متوافقة مع HIPAA

دعم أصلي لتشفير قاعدة البيانات (AES-256) في حالة السكون، وفرض صارم لـ TLS 1.3 أثناء النقل.

### building عزل بيانات متعدد العيادات (Multi-Clinic)

ضمان عدم تمكن الأطباء في العيادة B من الاستعلام فيزيائياً عن مرضى العيادة A دون إذن صريح عبر حدود المستأجرين المتعددين.

## المقرات الرئيسية في منطقة الشرق الأوسط وشمال أفريقيا (MENA)

توفر SCRIPE دعماً خالياً من العيوب ومنسقاً بشكل جميل للغة العربية (RTL) بشكل افتراضي، مما يضمن التبني الإقليمي الفوري دون الحاجة إلى اختراقات CSS معقدة.

| التعريب الأصلي (Native Localization) | البديل المكسور |
| --- | --- |
| ✅ نظام تخطيط RTL كامل — وليس فكرة لاحقة | ❌ تمت إضافة RTL كرقعة (Patch) CSS — مما يكسر التخطيط |
| ✅ كيانات ثنائية اللغة عربية/إنجليزية (nameEn + nameAr) | ❌ كيانات لغة واحدة، ترجمة يدوية |
| ✅ قوالب Scriban مع عرض ثنائي اللغة | ❌ قوالب بريد إلكتروني بلغة واحدة فقط |
| ✅ تحميل خطوط محسن للغة العربية (Noto Sans Arabic) | ❌ خطوط النظام مع عرض عربي مكسور |
| ✅ تنسيق التواريخ/الأرقام لكل لغة محلية | ❌ تنسيقات التواريخ/الأرقام الغربية مشفرة صلبة (Hardcoded) |

## التعليم العالي وتكنولوجيا التعليم (EdTech)

إدارة أدلة ضخمة للجامعات وعزل بيانات التعريف الشخصية (PII) للطلاب بشكل صارم وهرمي عبر الحرم الجامعي المختلف والإدارات الإقليمية المرتبطة به.

## التجارة الإلكترونية وتجارة التجزئة للمؤسسات

التعامل مع طفرات المعاملات الانفجارية في يوم الجمعة الأسود (Black Friday) برشاقة باستخدام أنظمة البريد الإلكتروني المرنة المدعومة بـ RabbitMQ وخوارزميات التخزين المؤقت الموزعة والمتزامنة للغاية.

## مصفوفة ملاءمة الصناعة

| الصناعة | الميزات الأساسية لـ SCRIPE المستخدمة | درجة الملاءمة |
| --- | --- | --- |
| SaaS المؤسسية | تعدد المستأجرين، العلامة البيضاء، النشر القابل للتطوير | ★★★★★ |
| الحكومة | التدقيق، RBAC، نشر محلي، RTL عربي، أمان | ★★★★★ |
| الخدمات المالية | التدقيق، أمان الحقول، Oracle، حماية من إعادة الإرسال | ★★★★★ |
| الرعاية الصحية | عزل البيانات، امتثال التدقيق، الوصول القائم على الأدوار | ★★★★☆ |
| التعليم | تعدد المستأجرين (مدارس/مقاطعات)، إشعارات بالوقت الفعلي | ★★★★☆ |
| البيع بالتجزئة (Retail) | تعدد مستأجرين للمتاجر المتعددة، تكاملات Webhook، إدارة الملفات | ★★★☆☆ |
| الشركات الناشئة | بناء هيكلي سريع (Scaffolding)، أدوات CLI، مقياس البنية الأحادية أولاً | ★★★★★ |

---

## See Also

- [لماذا تختار SCRIPE؟](../../commercial-docs/10-why-scripe)
- [المزايا التنافسية](../../commercial-docs/10-why-scripe)



---

# مقاييس نجاح المنصة

تحليل كمّي لمعدلات الإنتاجية الهندسية، والتحسينات الأمنية، وقدرات التوسع المقدمة فور الاعتماد.

القيمة الحقيقية لـ SCRIPE ليست مجرد كود برمجي؛ بل هي السرعة. نحن نقدم المقاييس الهندسية الكميّة اللازمة لتبرير الاعتماد المعماري للأطراف التقنية المعنية.

## توسع أفقي لا نهائي

| المقياس (Metric) | القيمة | السياق |
| --- | --- | --- |
| إجمالي نقاط نهاية API | ~400 | عبر 18 متحكم REST (Controllers) |
| حجم كود الواجهة الخلفية | ~45,000 سطر | C# .NET 10، بنية نظيفة (Clean Architecture) |
| حجم كود الواجهة الأمامية | ~35,000 سطر | Next.js 16، TypeScript |
| الوحدات (Modules) | +15 | الهوية، الموارد البشرية، المخزون، المالية... |
| كيانات قاعدة البيانات (Entities) | +30 | موجهة بالمجال (Domain-driven)، قابلة للتدقيق بالكامل |
| طبقات الأمان | 8 | من النقل حتى مسار التدقيق |
| أوامر CLI | +12 | بناء الوحدات، الكيانات، و CQRS هيكلياً |
| صفحات التوثيق | +100 | تقني + تجاري |

## إنتاجية هائلة ومستدامة

مع التخزين المؤقت الموزع، وتوقعات (Projections) استعلامات EF Core المحسنة للغاية، و WebSockets المتزامنة، تخدم واجهة برمجة التطبيقات الأساسية بسهولة أكثر من 10,000 استدعاء (Requests) في الثانية على بنية تحتية متوسطة الفئة.

| المعيار (Benchmark) | الهدف | المُحقق |
| --- | --- | --- |
| وقت استجابة API (p50) | < 50 مللي ثانية | ~35 مللي ثانية كمتوسط |
| وقت استجابة API (p99) | < 200 مللي ثانية | ~150 مللي ثانية مع التخزين المؤقت |
| المستخدمون المتزامنون | +1,000 | لكل مثيل (Instance) أحادي البنية |
| وقت استعلام قاعدة البيانات | < 20 مللي ثانية | مع استعلامات EF Core المحسنة |
| تسليم رسائل SignalR | < 100 مللي ثانية | تأخير الدفع (Push) في الوقت الفعلي |
| وقت التشغيل البارد (Cold Start) | < 3 ثوانٍ | بدء تشغيل التطبيق |
| وقت البناء (الواجهة الخلفية) | < 30 ثانية | بناء تزايدي (Incremental) |
| وقت البناء (الواجهة الأمامية) | < 15 ثانية | Next.js turbopack |

## سرعة هندسية انفجارية

من خلال الوحدات النمطية المبنية مسبقاً، ومسارات CI/CD الآلية، وتوثيق Swagger الفوري، تُبلغ المؤسسات بانتظام عن زيادة بنسبة 400% في سرعة تسليم الميزات خلال أرباعها الأولى الحرجة.

| المهمة | بدون SCRIPE | مع SCRIPE |
| --- | --- | --- |
| وحدة جديدة (متكاملة - Full stack) | 2-4 أسابيع | 1 أمر CLI (أقل من دقيقة) |
| نظام المصادقة | 4-8 أسابيع | مبني بالفعل (اليوم 1) |
| تعدد المستأجرين | 8-16 أسبوعاً | مبني بالفعل (اليوم 1) |
| نظام التدقيق | 4-6 أسابيع | مبني بالفعل (اليوم 1) |
| صفحة CRUD (متكاملة) | 3-5 أيام | 2-4 ساعات |
| تغيير مزود قاعدة البيانات | 3-6 أشهر | تغيير إعداد واحد (5 دقائق) |
| إضافة نقطة نهاية API جديدة | يوم كامل | 2-3 ساعات |
| تحضير لتدقيق الأمان | 4-8 أسابيع | متوافق بالفعل |

## جودة نظام قابلة للإثبات

### layers بنية نظيفة مطلقة

لا يوجد أي تسريب لمنطق المجال (Domain logic). عناصر واجهة المستخدم لا تلامس (EF Core) أبداً.

### shield أمان الأنواع (Type Safety) من النهاية إلى النهاية

بدءاً من جداول SQL إلى خصائص (Props) React، يتم ضمان سلامة البيانات وقت الترجمة (Compile-time).

### zap أنماط CQRS مختبرة جيداً

فصل القراءة عن الكتابة يمنع اختناقات قاعدة البيانات (Deadlocks) الكارثية.

## مزايا النظام البيئي المتكامل

| المُكون | التكنولوجيا | النضج |
| --- | --- | --- |
| إطار عمل الواجهة الخلفية | .NET 10 (LTS) | جاهز للإنتاج |
| إطار عمل الواجهة الأمامية | Next.js 16 (App Router) | جاهز للإنتاج |
| المخطط العلائقي (ORM) | EF Core 10 | جاهز للإنتاج |
| إدارة الحالة (State Management) | TanStack Query v5 + Zustand | جاهز للإنتاج |
| الوقت الفعلي (Real-Time) | SignalR | جاهز للإنتاج |
| مهام الخلفية (Background Jobs) | Native / Hangfire / Quartz.NET | جاهز للإنتاج |
| محرك القوالب | Scriban | جاهز للإنتاج |
| التخزين المؤقت (Caching) | Redis + ذاكرة داخلية | جاهز للإنتاج |

---

## See Also

- [لماذا تختار SCRIPE؟](../../commercial-docs/10-why-scripe)
- [معايير الأداء (Performance Benchmarks)](../../commercial-docs/14-technical)



---

# بنية المنصة المعمارية (Platform Architecture)

استكشف الكمال الهيكلي للبنية النظيفة في SCRIPE، ومسارات AstraFlow mediator، وحدود الوحدات (Modules) التي لا يمكن اختراقها والمصممة لنطاق المؤسسات الضخمة.

جرب التقارب بين قابلية التوسع الأفقي الهائلة والتنظيم البرمجي النقي. بنية SCRIPE المعمارية هي أساس مصمم بدقة لتحمل عقود من تطور المؤسسات.

## البنية الأحادية المعيارية التطورية (Evolutionary Modular Monolith)

ابدأ ببساطة تشغيلية جذرية وتطور ديناميكياً إلى تعقيد خدمات مصغرة عميقة دون إعادة كتابة أساسك الجوهري أبداً. يضمن عزل الوحدات المطلق في SCRIPE صفراً من الاحتكاك أثناء التوسع من MVP سريع إلى أسطول موزع عالمياً.

<!-- SCRIPE Architecture Layers -->
```text
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  Next.js 16 App Router · React · TanStack Query · Zustand  │
├─────────────────────────────────────────────────────────────┤
│                     API Gateway Layer                        │
│  18 REST Controllers · 400+ Endpoints · Swagger/OpenAPI    │
├─────────────────────────────────────────────────────────────┤
│                     Application Layer                        │
│  AstraFlow mediator commands/queries · FluentValidation · explicit DTO mapping  │
├─────────────────────────────────────────────────────────────┤
│                       Domain Layer                          │
│  Entities · Value Objects · Domain Events · Specifications  │
├─────────────────────────────────────────────────────────────┤
│                    Infrastructure Layer                      │
│  EF Core · Redis · SignalR · Hangfire · Blob Storage       │
├─────────────────────────────────────────────────────────────┤
│                      Database Layer                         │
│  SQL Server │ PostgreSQL │ Oracle │ SQLite                  │
└─────────────────────────────────────────────────────────────┘
```

## بنية نظيفة لا تقبل المساومة

يستقر منطق الأعمال الخاص بك في نواة محمية. من خلال عزل النطاق (Domain) رياضياً عن البنية التحتية وطبقات نقل HTTP، نضمن أن ملكيتك الفكرية الأساسية تظل قابلة للقراءة تماماً، ومحايدة تكنولوجياً، وقابلة للاختبار بسهولة.

**تدفق التبعيات في البنية النظيفة**

```mermaid
graph LR
    pres(["العرض (Presentation)"])
    app(["التطبيق (Application)"])
    domain(["النطاق (Domain)"])
    infra{{"البنية التحتية (Infrastructure)"}}
    pres -->|"يعتمد على"| app
    app -->|"يعتمد على"| domain
    infra -->|"ينفذ"| domain
```

## حدود الوحدات غير النفاذة (Impermeable Module Boundaries)

التلوث عبر مساحات الأسماء (Namespace pollution) بين الوحدات مستحيل فيزيائياً. تفرض SCRIPE فصلاً قاطعاً للوحدات عبر أدوات صارمة والتحقق الآلي من CI، مما يضمن أن فرق التطوير الضخمة تعمل باستقلالية تامة وصفر تعارض في الدمج.

| قاعدة الحدود | التنفيذ | الفائدة |
| --- | --- | --- |
| لا توجد واردات (Imports) عبر الوحدات | مسارات TypeScript + فحص CI | عزل حقيقي للوحدات النمطية |
| التعليمات البرمجية المشتركة في @core/ فقط | قيود الاستيراد | رسم بياني واضح للتبعية |
| عبر الوحدات النمطية من خلال URL/IDs | التنقل المستند إلى المسار (Routes) | لا يوجد اقتران (Zero coupling) |
| لكل وحدة DI خاص بها | حاوية منفصلة لكل وحدة | دورة حياة مستقلة |
| أحداث النطاق (Domain events) للتواصل عبر الوحدات | نمط ناقل الأحداث (Event bus) | فصل غير متزامن |

## مسارات أحداث CQRS المختبرة

قم بتحطيم اختناقات (Deadlocks) قاعدة البيانات عن طريق فصل مسؤوليات التشغيل للكتابة (Command) والقراءة (Query) بشكل نهائي. يعمل مسار طلبات AstraFlow mediator كجهاز عصبي مركزي عالي السرعة، حيث يعترض بفعالية كل إجراء ذري ويتحقق منه ويصادق عليه ويسجله تشفيرياً قبل التنفيذ.

**مسار الطلب (Request Pipeline)**

```mermaid
graph LR
    req["طلب HTTP"]
    val(["التحقق من الصحة"])
    cache(["فحص الذاكرة المؤقتة"])
    audit{{"تسجيل التدقيق"}}
    auth["التفويض"]
    handler(["منطق المعالج (Handler)"])
    resp["الاستجابة"]
    req --> val
    val --> cache
    cache --> audit
    audit --> auth
    auth --> handler
    handler --> resp
```

## طبولوجيا نشر خالية من الاحتكاك

| الهيمنة الأحادية (Monolith) | خفة حركة البوابة (Gateway) | تفوق الخدمات المصغرة (Microservices) |
| --- | --- | --- |
| ✅ وحدة نشر واحدة |  بوابة API + خدمات الواجهة الخلفية | ✅ كل وحدة كخدمة منفصلة |
| ✅ الأسهل في التشغيل |  توسع على مستوى الوحدة (Module-level) | ✅ دورات نشر مستقلة |
| ✅ الأفضل للفرق < 10 مطورين |  استقلالية الفريق لكل وحدة | ✅ أقصى قدر من التوسع الأفقي |
| ✅ أقل تكلفة للبنية التحتية |  تكلفة بنية تحتية متوسطة | ✅ استقلالية كاملة للفريق |
| ✅ مثالي لمرحلة MVP/الشركات الناشئة |  مثالي للمنظمات النامية | ✅ مثالي لحجم المؤسسات الضخمة |

---

## See Also

- [حزمة التكنولوجيا المؤسسية (Tech Stack)](../../commercial-docs/11-platform)
- [معماريات النشر](../../commercial-docs/11-platform)



---

# كتالوج الوحدات المؤسسية

دليل شامل للسياقات المحددة (Bounded Contexts) المؤسسية والمبنية مسبقاً والجاهزة للإنتاج المضمنة داخل منصة SCRIPE.

تأتي SCRIPE مع مكتبة ضخمة من السياقات المحددة (Bounded Contexts) الجاهزة والمُختبرة للمؤسسات. من اليوم الأول، ستمتلك النضج التشغيلي لتطبيق SaaS عمره 5 سنوات.

## الأساس الجوهري (Core Foundation)

توفر طبقة الأساس (Foundation) المتطلبات غير القابلة للتفاوض مطلقاً: مزود الهوية، واستراتيجيات حل المستأجرين المتعددين، وتجريدات سياق EF Core، ومُرسل AstraFlow mediator المركزي. إنه الأساس الصلب الذي يتوسع عليه تطبيقك بالكامل.

| الوحدة | الوصف | القدرات الأساسية |
| --- | --- | --- |
| الهوية والمصادقة | مصادقة كاملة وإدارة للمستخدمين | JWT، 2FA، إدارة الجلسات، تتبع الأجهزة، تسجيل الدخول الاجتماعي |
| تعدد المستأجرين | عزل المستأجرين والتنظيم الهرمي | عزل على مستوى الصف، مستأجرين (آباء/أبناء)، إعدادات لكل مستأجر، العلامة البيضاء |
| الأدوار والصلاحيات | تحكم دقيق في الوصول | RBAC، قيود على مستوى الحقل، فئات الصلاحيات، استنساخ الأدوار |
| نظام التدقيق | تتبع شامل للأنشطة | مسار من 4 مصادر: API، التغييرات في الكيانات، الأحداث الأمنية، العمليات التجارية |
| نظام القوائم | إدارة التصفح الديناميكي | شجرة ذاتية المرجعية، تجاوزات لكل مستأجر، رؤية مبنية على الدور |
| مجموعات المستخدمين | تعيين الأدوار والقيود دفعة واحدة (Batch) | RBAC مبني على المجموعة، قيود مستوى الحقل، إدارة الأعضاء، مجموعات في نطاق المستأجر |
| الصلاحيات | التحكم في الميزات بناءً على الإصدار وإدارة الخطط | الميزات، الإصدارات، الاشتراكات، التجاوزات، تطبيق الحصص، النشر المُدار بالإصدارات، نطاق الموزعين |

## الاتصالات و Webhooks

| الوحدة | الوصف | القدرات الأساسية |
| --- | --- | --- |
| الإشعارات | إشعارات دفع في الوقت الفعلي | SignalR WebSockets، انضمام تلقائي بالمستأجر، تحديد كمقروء/غير مقروء، واجهة مستخدم للجرس |
| نظام البريد الإلكتروني | مسار بريد إلكتروني للمعاملات | إرسال مبني على قوائم الانتظار، قوالب Scriban، إعادة محاولة بتراجع، SMTP/SendGrid |
| Webhooks | تكاملات مدفوعة بالأحداث | موقعة بـ HMAC-SHA256، إعادة محاولة أسية، إدارة الاشتراكات، كتالوج الأحداث |
| قوالب الرسائل | عرض رسائل ثنائية اللغة | صيغة Scriban، معاينة المتغيرات، 6 قوالب مدمجة، كيان ثنائي اللغة |

## البيانات والتدقيق

| الوحدة | الوصف | القدرات الأساسية |
| --- | --- | --- |
| رفع الملفات | معالجة آمنة للملفات | مستودع معالجة الصور، جاهز للفحص من الفيروسات، تخزين بنطاق المستأجر، 4 خلفيات للتخزين |
| التنزيل والتصدير | تصدير البيانات وتسليم الملفات | تنزيلات قابلة للاستئناف (Range)، تخزين ETag المؤقت، مبني على الجلسة، منع اختراق المسار |
| سلة المحذوفات | إدارة الحذف الناعم (Soft-delete) | استعادة مع التبعيات، إفراغ مجدول، استعادة متتالية، سياسات لكل كيان |
| إدارة المستخدمين | عمليات المستخدم الإدارية | 27 نقطة نهاية (Endpoint)، عمليات مجمعة (Bulk)، عمليات مؤسسية، قواعد مسؤول محمية |

## منطق أعمال مُسرّع

SCRIPE ليست قوقعة فارغة؛ إنها نظام بيئي للمؤسسات يعمل منذ اليوم الأول. استخدم وحدات الأعمال الحالية لدينا — مثل إدارة المستخدمين، وتسجيل التدقيق، والإشعارات — كنقاط انطلاق فورية، أو قم باستنساخها (Clone) لبناء ميزات ملكية بسرعة.

> [!TIP]
> 

### users إدارة الهوية والوصول (IAM)

التحكم في الصلاحيات الدقيقة القائمة على الأدوار، وفترات صلاحية JWT، ومزامنة الدليل.

### boxes وحدة تتبع الأصول

رسم خرائط للمخزونات الهرمية المعقدة وتتبع تغيرات الحالة من خلال أحداث النطاق (Domain events) المُطبقة بصرامة.

### bar-chart محرك الفوترة وإصدار الفواتير

إنشاء فواتير PDF، وإدارة مناطق الضرائب، والتكامل مع Stripe أو بوابات الدفع المخصصة.

### building وحدة CRM بدون واجهة (Headless CRM)

إدارة التسلسلات الهرمية التنظيمية، وعلاقات العملاء، والسمات المخصصة باستخدام بنية CRM تعتمد بالكامل على واجهة برمجة التطبيقات (API).

### briefcase وحدة سير العمل والمشاريع

إدارة آلات الحالة المعقدة (State machines) وسير عمل الموافقات التنظيمية متعددة الخطوات.

### book وحدة تكامل ملكية خاصة

بيئة حماية (Sandbox) نقية تستخدم نفس حدود البنية النظيفة الدقيقة لاستضافة منطق الصناعة الفريد الخاص بك.

## عزل تشفيري للوحدات (Cryptographic Module Isolation)

يتم عزل كل وحدة في الكتالوج بشكل صارم. لا تشارك وحدة الإشعارات أي حالة (State) مع وحدة إدارة المستخدمين. يتواصلون حصرياً من خلال الأحداث غير المتزامنة، مما يضمن ألا يمتد الفشل الكارثي في مجال واحد إلى مجال آخر أبداً.

<!-- Add a New Module in Seconds -->
```bash
# Scaffold a complete module with SCRIPE CLI
scripe new-module --name "ProjectManagement"

# This generates:
# ├── Backend
# │   ├── Domain/       → Entities, interfaces, domain events
# │   ├── Application/  → Commands, queries, validators
# │   └── Infrastructure/ → Repos, EF config, DI
# ├── Frontend
# │   ├── domain/       → Zod schemas, repository interfaces
# │   ├── data/         → API repos, mappers, DTOs
# │   └── presentation/ → Views, ViewModels, components
# └── Auto-registered in DI and module registry
```

---

## See Also

- [بنية المنصة المعمارية (Platform Architecture)](../../commercial-docs/11-platform)
- [حزمة التكنولوجيا المؤسسية (Tech Stack)](../../commercial-docs/11-platform)



---

# حزمة التكنولوجيا المؤسسية (Tech Stack)

تحليل شفاف تماماً لأطر العمل الدقيقة والمكتبات وحزم المصادر المفتوحة التي تشغل محرك SCRIPE الأساسي.

نحن لا نعيد اختراع العجلة. تعمل SCRIPE كغراء معماري نهائي، تدمج بسلاسة أفضل أطر العمل الحديثة والمُختبرة (.NET 9، Next.js 15، React 19) في رؤية مؤسسية واحدة متماسكة.

## مصفوفة هندسة الواجهة الخلفية (Backend)

| التكنولوجيا | الإصدار | الغرض | سبب الاختيار |
| --- | --- | --- | --- |
| .NET | 10 (LTS) | وقت التشغيل (Runtime) وإطار العمل | مستوى مؤسسي، متعدد المنصات، أداء عالٍ |
| ASP.NET Core | 10 | إطار عمل Web API | مُختبر، دعم OpenAPI، مسار البرمجيات الوسيطة (Middleware) |
| EF Core | 10 | نظام ORM والوصول للبيانات | دعم مزودين متعددين، عمليات الترحيل، استعلامات LINQ |
| AstraFlow mediator | 12+ | وسيط نمط CQRS | فصل نظيف للمعالجات (Handlers)، سلوكيات المسار |
| FluentValidation | 11+ | التحقق من صحة الطلب (Request validation) | أنواع قوية (Strongly-typed)، قواعد تحقق قابلة للاختبار |
| SignalR | 10 | WebSockets بالوقت الفعلي | إعادة اتصال تلقائي، مركز (Hub) لكل ميزة، إدارة المجموعات |
| Native / Hangfire / Quartz.NET | 1.8+ | معالجة وظائف الخلفية (Background jobs) | لوحة معلومات، إعادة محاولة، وظائف مجدولة، حفظ الحالة (Persistence) |
| Scriban | 5+ | محرك القوالب | متوافق مع Liquid، سريع، تنفيذ معزول (Sandboxed) |
| Serilog | 4+ | تسجيل مهيكل (Structured logging) | مصبات (Sinks) متعددة، إثراء السياق، مستويات السجل |
| Polly | 8+ | أنماط المرونة (Resilience) | قاطع الدائرة، إعادة المحاولة، مهلة الوقت، حواجز (Bulkhead) |

## مصفوفة هندسة الواجهة الأمامية (Frontend)

| التكنولوجيا | الإصدار | الغرض | سبب الاختيار |
| --- | --- | --- | --- |
| Next.js | 16 (App Router) | إطار عمل React | تصيير الخادم (SSR)، توجيه ملفي، وسائط، بث (Streaming) |
| React | 19 | مكتبة واجهة المستخدم | مكونات الخادم (Server components)، ميزات متزامنة، Hooks |
| TypeScript | 5.8+ | أمان الأنواع (Type safety) | اكتشاف الأخطاء وقت الترجمة، تجربة مطورين أفضل (DX) |
| TanStack Query | v5 | إدارة حالة الخادم (Server state) | تخزين مؤقت تلقائي، إعادة جلب بالخلفية، تحديثات متفائلة |
| Zustand | 5+ | إدارة حالة العميل (Client state) | كود نمطي (Boilerplate) ضئيل، بدون Providers، وسيط الحفظ (Persist) |
| React Hook Form | 7+ | إدارة النماذج (Forms) | مكونات غير متحكم بها (Uncontrolled)، تكامل Zod |
| Zod | 3+ | التحقق من المخطط (Schema validation) | مبني لـ TypeScript أولاً، مخططات كيانات المجال |
| Recharts | 2+ | المخططات والتصور (Visualization) | أصلي لـ React، قابل للتركيب (Composable)، متجاوب |
| Framer Motion | 11+ | الحركات (Animations) | توضيحي (Declarative)، دعم الإيماءات، حركات التخطيط |

## DevOps والبنية التحتية للنشر

| التكنولوجيا | الغرض | البدائل المدعومة |
| --- | --- | --- |
| SQL Server | قاعدة البيانات الأساسية | PostgreSQL, Oracle, SQLite |
| Redis | تخزين مؤقت موزع (Distributed caching) | تخزين احتياطي (Fallback) في الذاكرة |
| Azure Blob Storage | تخزين الملفات | AWS S3, MinIO, القرص المحلي |
| Docker | نشر بالحاويات (Containerization) | نشر مباشر، IIS |
| Nginx / IIS | وكيل عكسي (Reverse proxy) | Traefik, Caddy |
| GitHub Actions | مسار CI/CD | Azure DevOps, Jenkins |

## 



|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## قفل التبعيات الصارم

| وقت التشغيل (Runtime) | الحد الأدنى للإصدار | المُوصى به |
| --- | --- | --- |
| .NET SDK | 10.0 | 10.0+ (أحدث LTS) |
| Node.js | 20.x LTS | 22.x LTS |
| npm | 10+ | 10+ (مرفق مع Node) |
| Docker | 24+ | أحدث إصدار مستقر |
| SQL Server | 2019+ | 2022 |
| PostgreSQL | 14+ | 16+ |
| Oracle | 19c+ | 21c+ |
| Redis | 7+ | 7.2+ |

> [!TIP]
> ملاحظة معمارية: تتجنب SCRIPE عمداً أطر عمل إصدارات (Alpha) غير المستقرة. كل تقنية تم اختيارها تحظى بدعم مؤسسي هائل، مما يضمن دعمها للـ 15 عاماً القادمة.

---

## See Also

- [بنية المنصة المعمارية (Platform Architecture)](../../commercial-docs/11-platform)
- [البنية التحتية ومتطلبات النظام](../../commercial-docs/11-platform)



---

# معماريات النشر

ثلاث طبولوجيا نشر من قاعدة بيانات برمجية واحدة: البنية الأحادية (Monolith)، والبوابة الموزعة (Gateway)، والخدمات المصغرة المستقلة (Microservices).

تم تصميم SCRIPE لحل أصعب مشكلة في الأنظمة الموزعة: تحديد متى يجب الانقسام. تدعم بنيتنا المعمارية ثلاثة أوضاع نشر جاهزة للاستخدام من نفس قاعدة الكود بالضبط، مما يتيح لك البدء ببساطة والتوسع بلا حدود دون تحمل تكلفة إعادة هيكلة ضخمة.

## مصفوفة النشر

| الجانب | البنية الأحادية (Monolith) | بوابة API | الخدمات المصغرة |
| --- | --- | --- | --- |
| التعقيد | ★☆☆☆☆ | ★★★☆☆ | ★★★★★ |
| حجم الفريق | 1-10 مطورين | 10-30 مطوراً | +30 مطوراً |
| وقت النشر | أقل من 5 دقائق | أقل من 10 دقائق | CI/CD لكل خدمة |
| تكلفة البنية التحتية | $50-200 / شهرياً | $200-1000 / شهرياً | $1000+ / شهرياً |
| القياس والتوسع | عمودي (Vertical) | أفقي على مستوى الوحدة | أفقي لكل خدمة |
| مهارات DevOps | أساسية | متوسطة | متقدمة |
| الأفضل لـ | المنتج الأولي (MVP)، الفرق الصغيرة | الشركات النامية | حجم المؤسسات الضخمة |

## البنية الأحادية المعيارية (Modular Monolith)

ابدأ بسرعة وقلل من النفقات التشغيلية الأولية. يُجمع النظام البيئي الكامل لـ SCRIPE — بما في ذلك جميع الوحدات، وواجهة برمجة التطبيقات الموحدة، وواجهة React الأمامية — في وحدة نشر واحدة مُحسّنة للغاية. يضمن العزل الصارم للوحدات بقاء قاعدة الكود نقية حتى داخل البنية الأحادية.

<!-- Monolith Deployment -->
```text
┌──────────────────────────────────────┐
│          Single Process              │
│                                      │
│  ┌──────────┐  ┌──────────┐         │
│  │ Identity │  │    HR    │  ...    │
│  └──────────┘  └──────────┘         │
│                                      │
│  ┌──────────────────────────────┐   │
│  │        Shared Core           │   │
│  │  Auth · Cache · Events      │   │
│  └──────────────────────────────┘   │
│                                      │
│  ┌──────────────────────────────┐   │
│  │    Single Database Server    │   │
│  └──────────────────────────────┘   │
└──────────────────────────────────────┘
```

## البوابة الموزعة (Distributed Gateway)

مع نمو مؤسستك، تقدم طبولوجيا البوابة تقنية Ocelot أو YARP لفصل الواجهة الأمامية عن خدمات الواجهة الخلفية. يوفر هذا إنهاء SSL مركزياً، وتحديداً موحداً للمعدل، وتوجيهاً للطلبات دون تغيير أي منطق داخلي للوحدة النمطية.

<!-- API Gateway Deployment -->
```text
┌──────────────────────────────────────────────┐
│              API Gateway (YARP)               │
│          Route /api/identity → svc1           │
│          Route /api/hr       → svc2           │
└────────┬──────────┬──────────┬───────────────┘
         │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐
    │Identity │ │   HR   │ │Inventory│
    │ Service │ │Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘
         │          │          │
    ┌────▼──────────▼──────────▼──────┐
    │      Shared Database Server     │
    └─────────────────────────────────┘
```

## خدمات مصغرة مستقلة

عندما تتطلب الوحدات الفردية ملفات تعريف توسع مميزة (على سبيل المثال، تعالج وحدة المراسلة ملايين أحداث Webhook بينما تشهد وحدة الموارد البشرية حركة مرور منخفضة)، تتيح لك SCRIPE نشر السياقات المحددة (Bounded Contexts) كخدمات مصغرة مستقلة تماماً. تدير كل خدمة مصغرة مسار النشر وقاعدة البيانات الخاصة بها.

<!-- Microservices Deployment -->
```text
┌──────────────────────────────────────────────────────┐
│              Load Balancer / API Gateway              │
└────────┬──────────┬──────────┬──────────┬───────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │Identity │ │   HR   │ │Inventory│ │ Finance │
    │ Service │ │Service │ │ Service │ │ Service │
    └────┬────┘ └───┬────┘ └──┬──────┘ └┬────────┘
         │          │          │          │
    ┌────▼────┐ ┌───▼────┐ ┌──▼──────┐ ┌▼────────┐
    │  Own DB │ │ Own DB │ │ Own DB  │ │ Own DB  │
    └─────────┘ └────────┘ └─────────┘ └─────────┘
```

## بنية معمارية تطورية خالية من الاحتكاك

الانتقال بين أوضاع النشر مرن جداً. لا يتطلب الانتقال من البنية الأحادية إلى الخدمات المصغرة أي إعادة كتابة للمنطق — ما عليك سوى إعادة تكوين حاويات حقن التبعية (DI)، وبدء وسيط رسائل (RabbitMQ/Kafka) باستخدام التجريدات المبنية مسبقاً لدينا، ونشر الوحدات النمطية في حاويات Docker مستقلة.

### Step 1: 1. إنشاء السياق المحدد

تحديد حدود صارمة باستخدام التصميم الموجه للمجال (DDD).

### Step 2: 2. العزل المنطقي

تأسيس فصل منطقي باستخدام واجهات برمجة التطبيقات والواجهات الداخلية.

### Step 3: 3. الفصل غير المتزامن

نقل الاتصال من استدعاءات الوظائف في الذاكرة إلى نواقل أحداث (Event Buses) غير متزامنة.

### Step 4: 4. النشر المادي

نشر حاويات مادية عبر Kubernetes أو منسقات ECS.

> [!WARNING]
> الضمان المعماري

---

## See Also

- [بنية المنصة المعمارية (Platform Architecture)](../../commercial-docs/11-platform)
- [البنية التحتية ومتطلبات النظام](../../commercial-docs/11-platform)



---

# البنية التحتية ومتطلبات النظام

ملفات تعريف الأجهزة الأساسية (Hardware baselines)، وسلاسل البرامج (Toolchains) الضرورية، وتكوينات الشبكة الدقيقة المطلوبة لاستضافة SCRIPE عبر مقاييس النشر المختلفة.

تمت هندسة SCRIPE لتكون فعالة بشكل استثنائي في استخدام الموارد. في حين أنها تتوسع ديناميكياً لاستهلاك مجموعات سحابية ضخمة، إلا أنها يمكنها التمهيد بشكل مريح وتنفيذ مجموعة الاختبار (Test suite) بأكملها على كمبيوتر محمول قياسي للمطورين.

## محطات عمل التطوير المحلي

| المُكون | الحد الأدنى | المُوصى به |
| --- | --- | --- |
| وحدة المعالجة المركزية (CPU) | 4 أنوية (Intel i5 / AMD Ryzen 5) | 8 أنوية (Intel i7+ / AMD Ryzen 7+) |
| ذاكرة الوصول العشوائي (RAM) | 8 جيجابايت | +16 جيجابايت |
| مساحة القرص | 20 جيجابايت خالية (SSD) | 50 جيجابايت خالية (NVMe SSD) |
| نظام التشغيل (OS) | Windows 10/11, macOS 13+, Ubuntu 22.04+ | Windows 11, macOS 14+ |
| .NET SDK | 10.0+ | أحدث إصدار 10.x |
| Node.js | 20 LTS | 22 LTS |
| Docker | 24+ (اختياري) | أحدث إصدار مستقر |
| بيئة التطوير (IDE) | VS Code + إضافات | Rider / VS 2022 + VS Code |

## خوادم الإنتاج أحادية البنية (Monolith)

| المُكون | الحد الأدنى | المُوصى به (+100 مستخدم) |
| --- | --- | --- |
| وحدة المعالجة المركزية (CPU) | 2 vCPUs | 4+ vCPUs |
| ذاكرة الوصول العشوائي (RAM) | 4 جيجابايت | 8-16 جيجابايت |
| مساحة القرص | 40 جيجابايت SSD | 100 جيجابايت SSD |
| قاعدة البيانات | نفس الخادم (صغير) | خادم DB مخصص |
| الشبكة | 100 ميجابت/ثانية | 1 جيجابت/ثانية |
| نظام التشغيل (OS) | Windows Server 2022 / Ubuntu 22.04 | نفسه |
| شهادة SSL | مطلوبة (Let's Encrypt) | شهادة موقعة من جهة إصدار (CA) |

## طوبولوجيا الخدمات المصغرة العالمية

| المُكون | لكل خدمة | الخدمات المشتركة |
| --- | --- | --- |
| وحدة المعالجة المركزية (CPU) لكل حاوية | 1-2 vCPUs | غير متاح (N/A) |
| الذاكرة (RAM) لكل حاوية | 512 ميجابايت - 2 جيجابايت | غير متاح (N/A) |
| قاعدة البيانات | مشتركة أو مخصصة | مجمعة (عالية التوافر - HA) |
| Redis | غير متاح (N/A) | 2+ جيجابايت رام، مجمعة |
| موازن الحمل (Load Balancer) | غير متاح (N/A) | موازن حمل التطبيق (YARP / Nginx) |
| تنسيق الحاويات (Orchestration) | غير متاح (N/A) | Docker Compose / Kubernetes |
| المراقبة | غير متاح (N/A) | Prometheus + Grafana / Application Insights |

## المتطلبات الأساسية لأجهزة قاعدة البيانات

| قاعدة البيانات | الحد الأدنى للذاكرة (RAM) | الحد الأدنى للقرص | ملاحظات |
| --- | --- | --- | --- |
| SQL Server 2022 | 4 جيجابايت | 50 جيجابايت | إصدار Express مجاني لبيانات < 10 جيجابايت |
| PostgreSQL 16 | 2 جيجابايت | 30 جيجابايت | مفتوح المصدر، أفضل أداء مقابل التكلفة |
| Oracle 21c | 8 جيجابايت | 100 جيجابايت | يتطلب ترخيص مؤسسي |
| SQLite | غير متاح (N/A) | 1 جيجابايت | للتطوير/الاختبار فقط، يعتمد على الملفات |

## طوبولوجيا الشبكة والمنافذ (Ports)

- المنفذ 443 (HTTPS) — مطلوب لجميع عمليات نشر الإنتاج
- المنفذ 80 (HTTP) — توجيه (Redirect) إلى HTTPS فقط
- المنفذ 5000/5001 — الواجهة الخلفية Kestrel (خلف وكيل عكسي - Reverse proxy)
- المنفذ 3000 — واجهة Next.js الأمامية (خلف وكيل عكسي)
- المنفذ 6379 — Redis (الشبكة الداخلية فقط)
- المنفذ 1433/5432/1521 — قاعدة البيانات (الشبكة الداخلية فقط)
- دعم WebSocket — مطلوب لميزات SignalR في الوقت الفعلي

> [!TIP]
> نصيحة الترحيل السحابي: SCRIPE لا تعتمد على سحابة معينة (Cloud-agnostic). انشر على AWS ECS، أو Azure App Services، أو Google Kubernetes Engine (GKE) باستخدام قوالب البنية التحتية ككود (IaC) المتوفرة لدينا.

---

## See Also

- [معماريات النشر](../../commercial-docs/11-platform)
- [حزمة التكنولوجيا المؤسسية (Tech Stack)](../../commercial-docs/11-platform)



---

# تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)

تعدد مستأجرين مؤسسي بمستوى عسكري يتميز بعزل صارم على مستوى الصف، ووراثة هرمية لا نهائية، وتجاوزات تكوين هائلة لكل مستأجر.

تم تصميم SCRIPE لنطاق B2B. يوفر بنية معمارية متعددة المستأجرين هرمية حقيقية تتيح لك استضافة عملاء من قائمة (Fortune 500) بثقة داخل نفس عملية النشر العالمية مع ضمان عزل التشفير المطلق.

## عزل قابل للإثبات رياضياً

لقد تخلينا عن النهج المحفوف بالمخاطر المتمثل في "قاعدة بيانات مشتركة، حذف ناعم". تطبق SCRIPE نظاماً صارماً لعزل المستأجرين على مستوى الصف باستخدام أداة تمييز (Discriminator) ومفروضة فعلياً بواسطة عوامل تصفية الاستعلام العامة (Global Query Filters) في Entity Framework. المطورون لا يستطيعون حرفياً الاستعلام عن بيانات مستأجر آخر، مما يقضي على فئة الثغرات الأمنية الأكثر تدميراً في SaaS.

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## ضمان العزل

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## تجاوزات المستأجر المستقلة

يذهب تعدد المستأجرين إلى أبعد من فصل البيانات. يعمل كل مستأجر في النظام كتطبيق افتراضي مستقل. يمكنهم تحديد الإعدادات الافتراضية للغة، وعلامات الميزات، وسمات واجهة المستخدم، واشتراكات Webhook بشكل مستقل دون التأثير على المجموعة العالمية.

### globe العلامة التجارية العميقة (White-Label)

يمكن للمستأجرين إدراج متغيرات CSS مخصصة، وأصول العلامة التجارية، ونطاقات البريد الإلكتروني المخصصة بشفافية.

### shield تشفير خاص بالمستأجر

السماح للمستأجرين بإملاء تعقيد كلمات المرور الخاصة بهم، وفترات صلاحية JWT، ومتطلبات MFA (المصادقة الثنائية).

### zap تبديل الميزات الديناميكي (Feature Toggles)

تمكين أو تعطيل وحدات المنصة المحددة بدقة على أساس كل مستأجر بصورة صارمة.

### key إدارة الخطط القائمة على الإصدارات

قم بتعيين المستأجرين لإصدارات (خطط) عبر وحدة الصلاحيات، مع تجاوزات الميزات لكل مستأجر، وإدارة دورة حياة الاشتراك، وتطبيق الحصص التلقائي.

## علامة بيضاء (White-Labeling) بدون احتكاك

تقديم تجربة متميزة ومخصصة. تسمح البنية المعمارية لدينا لكل مسار (Route)، وقالب بريد إلكتروني، ومكون React بالتكيف بسلاسة مع متطلبات العلامة التجارية المحددة للمستأجر المُصادق عليه حالياً.

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## مستوى التحكم الهرمي (Hierarchical Control Plane)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## إدارة النطاقات المخصصة

يحصل كل مستأجر تلقائياً على نطاق فرعي يحمل علامته التجارية عند الإنشاء (مثل acme.yourplatform.com)، ويمكنه إضافة نطاقات مخصصة غير محدودة (مثل app.acme.com) مع التحقق الكامل من ملكية DNS. نظام النطاقات بالكامل مدفوع بالتكوين — تغيير نطاق المنصة وهدف CNAME وبادئة التحقق لا يتطلب أي تغييرات في الكود.

### globe نطاقات فرعية تلقائية

يحصل كل مستأجر فوراً على نطاق فرعي يحمل علامته التجارية ({code}.{PlatformDomain}) عند الإنشاء — موثق دائماً، نشط دائماً، بدون أي إعداد يدوي.

### link ربط النطاقات المخصصة

يمكن للمستأجرين إحضار نطاقاتهم الخاصة (مثل app.acme.com) لتجربة علامة بيضاء كاملة. تُضاف النطاقات المخصصة عبر API أو لوحة الإدارة.

### shield التحقق من ملكية DNS

التحقق التشفيري من ملكية النطاق عبر سجلات DNS من نوع CNAME و TXT. رموز التحقق المقاومة للتلاعب تضمن عدم إمكانية اختطاف أي نطاق.

### settings تكوين بدون كود

نظام النطاقات بالكامل مدفوع بواسطة appsettings.json — نطاق المنصة، هدف CNAME، بادئة التحقق، وتنسيق الرمز. لا حاجة لإعادة الترجمة.

### zap اختيار النطاق الأساسي

يمكن للمسؤولين تعيين أي نطاق موثق كنطاق أساسي. يُستخدم النطاق الأساسي لعناوين URL الأساسية والعلامة التجارية للبريد الإلكتروني وحل إعادة توجيه OAuth.

### key إعادة تسمية المنصة الفورية

أعد تسمية المنصة بالكامل بتغيير 4 قيم تكوين. جميع المستأجرين الحاليين وتعليمات DNS ورموز التحقق تتكيف تلقائياً.

### بنية نطاقات العلامة البيضاء للمؤسسات

يتيح نظام النطاقات المخصصة تطبيق العلامة البيضاء الحقيقي للأعمال B2B حيث يقدم عملاء منصتك منتج SaaS الخاص بك تحت نطاق علامتهم التجارية. توفر لوحة الإدارة تعليمات إعداد DNS موجهة مع إجراءات النسخ إلى الحافظة، وتدفق التحقق ذاتي الخدمة — لا حاجة لتذاكر دعم.

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### واجهة برمجة تطبيقات إدارة النطاقات

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> قوة خارقة لـ SaaS B2B: يمكن لعملاء المؤسسات إحضار نطاقاتهم المخصصة وتعيينها كنطاقات أساسية وتقديم منصتك لمستخدميهم النهائيين تحت علامتهم التجارية — كل ذلك بالخدمة الذاتية من لوحة الإدارة.

---

## See Also

- [التحكم الدقيق في الوصول](../../commercial-docs/12-enterprise)
- [محرك التدقيق والامتثال](../../commercial-docs/12-enterprise)



---

# التحكم الدقيق في الوصول

محرك تحكم في الوصول قائم على الأدوار (RBAC) صارم رياضياً وذو نطاق هرمي مصمم خصيصاً لتطبيقات B2B متعددة المستأجرين الضخمة.

في بيئة B2B SaaS، تعتبر 'المسؤول' و'المستخدم' أدواراً غير كافية على الإطلاق. توفر SCRIPE محرك أدوار وصلاحيات دقيق للغاية ومتعدد المستأجرين بطبيعته يتيح لعملاء المؤسسات لديك رسم خريطة واضحة لوصول النظام إلى تسلسلاتهم الهرمية المعقدة للشركات.

## التفويض القائم على القدرات (Capability-Based Authorization)

بدلاً من كتابة فحوصات أدوار صلبة (مثل `if (user.Role == 'Admin')`)، تتحقق SCRIPE من القدرات الدقيقة (`[HasPermission(Permissions.Invoices.Delete)]`). هذا يفصل منطق تفويض الأعمال الخاص بك تماماً عن الطبيعة المتغيرة باستمرار للمسميات الوظيفية.

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## التجميع المنطقي للصلاحيات

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## أدوار نظام غير قابلة للتغيير (Immutable)

أدوار النظام القياسية (مثل 'Tenant_Admin') مقفلة فعلياً ولا يمكن للمستخدمين النهائيين حذفها أو تكوينها بشكل خاطئ وكارثي، مما يضمن استقرار المنصة الأساسي.

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## ميزات التحكم في وصول المؤسسات

### shield الوراثة المقيدة بالنطاق (Scope-Restricted Inheritance)

منع تصعيد الامتيازات (Escalation of privilege) عن طريق ضمان استحالة قيام المستخدمين رياضياً بمنح صلاحيات لا يمتلكونها.

### users استنساخ الأدوار بدون احتكاك

يمكن للمسؤولين استنساخ مصفوفات الصلاحيات المعقدة على الفور لإنشاء أدوار أقسام جديدة بسرعة.

### building أدوار معزولة بالمستأجر

تكوينات الأدوار تنتمي حصرياً إلى المستأجر (Tenant). إن 'المدير' في المستأجر A يمتلك حدوداً مختلفة تماماً عن 'المدير' في المستأجر B.

### zap اكتشاف الصلاحيات في وقت التشغيل

تقوم الوحدات (Modules) بتسجيل صلاحياتها المتاحة ديناميكياً عند تمهيد التطبيق، مما لا يتطلب أي كود مشفر مسبقاً (Hardcoding).

---

## See Also

- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)
- [المصادقة والأمان](../../commercial-docs/13-security)



---

# محرك التدقيق والامتثال

مسار تدقيق بمستوى الأدلة الجنائية يلتقط طلبات HTTP، ولقطات الكيانات، والعمليات الأمنية دون فقدان أي بيانات.

حوكمة البيانات أمر غير قابل للتفاوض. تتميز SCRIPE بنظام سجل تدقيق عسكري المستوى يعمل في الخلفية، يلتقط كل عملية تعديل، ومحاولة مصادقة، وقراءة حساسة عبر النظام المعماري بأكمله دون التأثير على أداء واجهة برمجة التطبيقات.

## مسار الالتقاط غير المتزامن

مبني على نموذج اعتراض (Interceptors) في Entity Framework Core، يأخذ مسار التدقيق لقطة زمنية لكياناتك قبل وبعد التعديل. يتم تسلسل التغييرات إلى JSON وتخزينها بشكل غير قابل للتغيير.

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## الركائز الأربع للالتقاط

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## مبني للامتثال

توفر SCRIPE مساراً جاهزاً للامتثال لمعايير ISO 27001، و SOC 2، و HIPAA، و GDPR. بفضل التقاط الأحداث غير القابلة للتغيير، وضمان العزو، والعزل الصارم، يمكن للمدققين التحقق فوراً من سلامة بيانات مستأجريك.

| Framework | Requirement | SCRIPE Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## المراقبة في الوقت الفعلي

راقب تشغيل نظامك بملاحظة شفافة. توفر تكاملات Webhook وبث SignalR رؤى جنائية فورية، مما يمكّن فرق DevSecOps الخاصة بك من الاستجابة بشكل استباقي بدلاً من رد الفعل.

### zap بث حي عبر SignalR

راقب الأحداث الإدارية والأمنية وهي تتدفق في الوقت الفعلي عبر المنصة من خلال WebSockets محمية.

### bar-chart لوحة معلومات مرئية

تعمق فوراً في جيجابايت من بيانات التدقيق باستخدام لوحات معلومات التقارير عالية الأداء المبنية بـ Vue/Next.js.

### shield تنبيهات في الوقت الفعلي

أتمتة التنبيهات الأمنية عبر Webhooks أو Slack عند تجاوز حدود تدقيق محددة وعالية الصلاحيات.

### database الاحتفاظ التكيفي

تكوين سياسات التخزين البارد التي تقوم تلقائياً بأرشفة أو مسح سجلات التدقيق بناءً على حدود زمنية محددة للامتثال.

## تصدير جنائي وتكامل SIEM

تصدير مجموعات بيانات التدقيق الضخمة مباشرة إلى تنسيقات CSV أو Excel مشفرة، أو بثها بشكل آمن إلى حلول SIEM الحالية لديك مثل Splunk أو Datadog.

---

## See Also

- [وضع أمان بانعدام الثقة (Zero-Trust Posture)](../../commercial-docs/13-security)
- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)



---

# مجموعات المستخدمين للمؤسسات (Enterprise User Groups)

إدارة آلاف المسؤولين بسهولة باستخدام مجموعات مستخدمين هرمية، ودمج أمان إضافي، وعمليات متتالية (Cascading) ضخمة.

إن إسناد صلاحيات فردية لأسطول مكون من 5000 مستخدم في شركة هو كابوس تشغيلي. تحل SCRIPE هذا باستخدام مجموعات المستخدمين للمؤسسات. حدد مجموعة تنظيمية مرة واحدة — عيِّن أدوارها النشطة، وأقفل قيود الحقول المحددة الخاصة بها، وأضف المستخدمين. سوف يرثون فوراً مصفوفة أمان مجمعة رياضياً وغير قابلة للكسر في تسجيل دخولهم التالي.

## توفير فوري للأسطول (Fleet Provisioning)

وسّع نطاق قوتك العاملة دون زيادة أعباء تكنولوجيا المعلومات (IT) لديك. أنشئ مجموعة 'مسؤولي الشؤون المالية' مع إمكانية القراءة/الكتابة لدفاتر الأستاذ (Ledgers)، وأرفق 50 موظفاً جديداً في عملية مجمعة واحدة، واضمن تماماً وضعهم الأمني المتطابق.

**User Group Assignment Flow**

```mermaid
graph TD
    group(["User Group (e.g. Finance Team)"])
    roles(["Assigned Roles (Auditor, Accountant)"])
    restrictions{{"Restrictions (Hide Salary, SSN)"}}
    admin1["Admin A"]
    admin2["Admin B"]
    roles --> group
    restrictions --> group
    group -->|"Gains all roles & restrictions instantly"| admin1
    group -->|"Gains all roles & restrictions instantly"| admin2
```

## إخفاء مركب على مستوى الحقل

الأمان إضافي بصرامة و'المنع' (Deny) يفوز دائماً. إذا كان لدى المدير التنفيذي وصول مباشر لعرض ملفات تعريف الموظفين، ولكن تم وضعه مؤقتاً في مجموعة 'المدققين الخارجيين' التي تقيد عرض أرقام الضمان الاجتماعي، فإن حمولة API الناتجة (Payload) ستقوم بإبطال حقول SSN بسلاسة. سيتم عرض الواجهة الأمامية بشكل مثالي دون تعطل، ولا تغادر البيانات الخادم أبداً.

| Scenario | Restriction A | Restriction B | Result |
| --- | --- | --- | --- |
| Single Group | Hide [Salary] | None | Salary hidden |
| Multiple Groups | Group 1: Hide [Salary] | Group 2: Hide [SSN] | Salary AND SSN hidden |
| Direct Role + Group | Role: Hide [Email] | Group: Hide [Phone] | Email AND Phone hidden |

## عمليات متتالية ضخمة (Cascading Operations)

عند إغلاق قسم كامل أو اختراقه، لا يملك المسؤولون وقتاً لإلغاء تنشيط المستخدمين بصعوبة واحداً تلو الآخر. تدعم مجموعات المستخدمين في SCRIPE عمليات مجمعة فورية ومتتالية تنشر تغييرات الحالة بقوة على المسؤولين المرتبطين.

### trash حذف ناعم متتالي (Cascading Soft-Deletions)

تخلص من مجموعة مستخدمين واختر حذفاً ناعماً فورياً لكل مسؤول يعتمد حصرياً على تلك المجموعة.

### power إغلاق أمني متتالي (Cascading Lockdowns)

بدّل حالة مجموعة مستخدمين إلى 'غير نشطة' واختر شل قدرات تسجيل الدخول لجميع الأعضاء ذوي الصلة في أجزاء من الثانية.

### shield حصانة الحسابات المحمية

العمليات المجمعة الضخمة خطيرة. تقوم البنية المعمارية لدينا بحماية المسؤولين الجذريين (Root administrators) 'المحميين' (Protected). حتى لو ضرب الحذف المتتالي المستأجر بأكمله، يظل مالك النظام الأصلي آمناً تماماً.

### users شبكات الأمان المعمارية

تمنعك SCRIPE من ترك المسؤولين بلا مرجعيات (Orphaned). عند حذف مجموعة، يتم التقاط المستخدمين بأمان وإعادة تعيينهم إلى دور (System_default) غير قابل للتغيير، مما يضمن إمكانية مصادقتهم ولكن دون امتلاك قدرات تدميرية.

## فتح الآفاق أمام عائد الاستثمار وتوسع المؤسسات

توقف عن إهدار دورات هندسية باهظة في بناء مسارات توفير مخصصة. يوفر تطبيق مجموعات المستخدمين الأصلية لـ SCRIPE أشهراً من الديون الفنية. شاهد كيف يؤدي الانتقال من التعيين الثابت للأدوار (1:1) إلى تحسين الوضع الأمني بشكل كبير وتقليل العبء التشغيلي لتكنولوجيا المعلومات بنسبة تزيد عن 90%.

| [Legacy 1:1 Provisioning] | [SCRIPE Group Provisioning] |
| --- | --- |
| ❌ 1:1 Role assignments (O(N) complexity) | ✅ O(1) Role assignments via Group inheritance |
| ❌ Manual audits of 500+ individual staff profiles | ✅ Audit a single group to secure 500+ staff members instantly |
| ❌ No atomic way to instantly suspend a compromised department | ✅ One-click cascading suspension of entire organizational units |
| ❌ Custom scripts needed to determine effective overlapping permissions | ✅ Native zero-latency Additive Union calculation at login |

## مبنية للحوكمة التنظيمية

### activity تتبع تدقيق دقيق (Granular Audit Trailing)

كل تعديل — إضافة أعضاء، تغيير مخططات الأدوار، تعديل القيود — يولد سجلات أحداث غير قابلة للتغيير ومفصلة للغاية يتم بثها فوراً عبر SignalR.

### zap تقييم بصفر تأخير (Zero-Latency)

يتم تجميع المجموعات والأدوار والقيود مسبقاً وتسطيحها (Flattened) مباشرة في حمولة JWT (Payload)، مما لا يسبب أي عمليات بحث في قاعدة البيانات أثناء فحوصات ترخيص API في وقت التشغيل.

### lock عزل مطلق للمستأجر (Absolute Tenant Isolation)

مجموعات المستخدمين مرتبطة بصرامة بمعرّف المستأجر المحلّل. لا يمكن معمارياً حدوث تلوث في المجموعات عبر المستأجرين في ظل عوامل تصفية الاستعلام العامة (Global Query Filters) الخاصة بـ EF Core.

### refresh-cw المزامنة التدميرية (Nuke-and-Pave)

تتم معالجة تحديثات حمولة واجهة المستخدم الضخمة (مثل تغيير 50 دوراً) باستخدام خوارزمية (Nuke-and-pave) المعززة التي تتحقق من الحالة بصرامة قبل الالتزام (Commit).

---

## See Also

- [التحكم الدقيق في الوصول](../../commercial-docs/12-enterprise)
- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)



---

# التفاعل في الوقت الفعلي

تكامل WebSockets متطور يتيح لوحات معلومات حية بأقل من ثانية، وبثاً على مستوى النظام، وتتبعاً تعاونياً للحضور (Presence tracking).

يجب أن تكون تطبيقات المؤسسات الحديثة حية. تدمج SCRIPE لوحة خلفية موحدة (Backplane) لـ SignalR WebSocket موزعة ومحسنة للغاية، مما يوفر اتصالاً ثنائي الاتجاه في الوقت الفعلي لملايين العملاء المتزامنين.

## لوحة خلفية موزعة (WebSocket Backplane)

هل تقوم بتشغيل عقد (Nodes) واجهة برمجة تطبيقات متعددة؟ لا مشكلة. تقوم لوحة Redis الخلفية المُعدة مسبقاً بمزامنة رسائل WebSocket بشفافية عبر مجموعة Kubernetes بأكملها، مما يضمن أن يتلقى المستخدم المتصل بالعقدة A رسالة تم إنشاؤها بواسطة العقدة B.

<!-- SignalR Real-Time Architecture -->
```text
┌──────────────────────────────────────────────────────┐
│                  SignalR Hub Layer                    │
│                                                      │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐      │
│  │Notification│ │   Audit    │ │  Dashboard │      │
│  │    Hub     │ │    Hub     │ │    Hub     │      │
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘      │
│        │              │              │               │
│        └──────────────┼──────────────┘               │
│                       │                              │
│  ┌────────────────────▼──────────────────────┐      │
│  │       Tenant-Scoped Group Management      │      │
│  │  Users auto-join tenant group on connect  │      │
│  └───────────────────────────────────────────┘      │
└──────────────────────────────────────────────────────┘
           │              │              │
     ┌─────▼─────┐ ┌─────▼─────┐ ┌─────▼─────┐
     │  Browser  │ │  Mobile   │ │  Desktop  │
     │  Client   │ │  Client   │ │  Client   │
     └───────────┘ └───────────┘ └───────────┘
```

## إشعارات عالمية فورية

يمكن لمركز الإشعارات الموحد للمنصة دفع التنبيهات المتعلقة بالمعاملات، وطلبات الموافقة، وتحذيرات النظام على الفور مباشرة إلى واجهة React دون قيام المتصفح بالاستعلام المتكرر (Polling) من الخادم، مما يقلل بشكل كبير من الحمل على قاعدة البيانات واستهلاك البطارية على أجهزة العملاء المحمولة.

| Feature | Description |
| --- | --- |
| Push notifications | Instant delivery via WebSocket — no polling required |
| Tenant isolation | Users only receive notifications for their tenant |
| Mark read/unread | Individual or bulk mark operations |
| Notification bell UI | Real-time count badge with dropdown |
| Offline queue | Missed notifications delivered on reconnect |
| Type-based channels | Subscribe to specific notification categories |

## لوحات معلومات حية بأقل من ثانية

توقف عن إجبار مستخدميك على تحديث الصفحة. تقوم لوحات المعلومات التشغيلية بإعادة العرض ديناميكياً في الجزء من الثانية الدقيق الذي تتغير فيه مقاييس قاعدة البيانات الأساسية، مما يوفر ميزة تنافسية هائلة لتطبيقات الإرسال (Dispatch)، والتداول، والمراقبة.

### bar-chart عرض التتبع الديناميكي (Telemetry)

تتحرك نقاط بيانات المخططات (Charts) على الشاشة في اللحظة التي يتم فيها نشر حدث في الواجهة الخلفية.

### zap بث جنائي في الوقت الفعلي

بث السجلات الأمنية والتدقيقية الحرجة مباشرة إلى لوحات معلومات المسؤولين فور حدوثها على مستوى العالم.

### users تتبع حضور المستخدمين والقفل

إشارة مرئية عندما يقوم زميل بتعديل كيان محدد بفاعلية لمنع الكتابة الفوقية المنطقية (Overwrites).

### shield بث فوري للتهديدات

بث تغييرات البروتوكولات الأمنية الحرجة التي تجبر العملاء على إعادة المصادقة فوراً.

## مقياس عالمي مدعوم بـ Redis

| Feature | Single Server | Redis Backplane | Azure SignalR |
| --- | --- | --- | --- |
| Concurrent connections | ~5,000 | ~50,000+ | ~100,000+ |
| Multi-server support | No | Yes | Yes |
| Sticky sessions needed | No | No | No |
| Infrastructure cost | Included | Redis server | Pay-per-unit |
| Best for | Small teams | Growing orgs | Enterprise scale |

---

## See Also

- [محرك التدقيق والامتثال](../../commercial-docs/12-enterprise)
- [العولمة (i18n) للمؤسسات](../../commercial-docs/12-enterprise)



---

# العولمة (i18n) للمؤسسات

وصول عالمي غير منقوص مع دعم مدمج بعمق لـ 7 لغات وعرض مثالي لاتجاه اليمين إلى اليسار (RTL).

يجب أن تتحدث برامج المؤسسات العالمية بلغة مستخدميها. تقدم SCRIPE بنية تحتية للتدويل لا مثيل لها، ولا تقتصر على تبديل السلاسل النصية فحسب — بل تعيد تشكيل بنية التطبيق بالكامل لدعم تعريب دلالي حقيقي.

## وصول عالمي فوري

| Language | Code | Direction | Font | Status |
| --- | --- | --- | --- | --- |
| English | en | LTR | Inter / System | Production |
| Arabic | ar | RTL | Noto Sans Arabic | Production |
| French | fr | LTR | Inter / System | Supported |
| German | de | LTR | Inter / System | Supported |
| Spanish | es | LTR | Inter / System | Supported |
| Chinese | zh | LTR | Noto Sans SC | Supported |
| Japanese | ja | LTR | Noto Sans JP | Supported |

## مصفوفة معمارية RTL لا تشوبها شائبة

نحن لم نقم بعكس CSS فحسب. تمت إعادة هيكلة الواجهات العربية والعبرية معمارياً. يعكس نظام التصميم الذري الخاص بنا الهوامش، والحشوات (Paddings)، والرموز المتجهة (Vector icons)، والتسلسلات الهرمية للتخطيط بذكاء لتقديم تجربة RTL أصلية حقاً تُسعد المستخدمين.

| معيار SCRIPE | الحلول الترقيعية للمنافسين |
| --- | --- |
| ✅ Full RTL layout system built from day 1 | ❌ RTL added as CSS overrides after launch |
| ✅ CSS logical properties (margin-inline-start) | ❌ Physical properties (margin-left) cause bugs |
| ✅ Auto-flipping icons and navigation | ❌ Icons and navigation break in RTL |
| ✅ RTL-aware form layouts and validation | ❌ Form layouts misaligned in RTL mode |
| ✅ Bilingual data tables with proper alignment | ❌ Tables render incorrectly for Arabic text |
| ✅ Dynamic font loading per language | ❌ Single font for all languages |

## عرض ديناميكي ثنائي اللغة

لا تبنِ تطبيقين منفصلين. يقوم محرك العرض ثنائي اللغة الخاص بـ SCRIPE على الفور بتبديل تخطيطات واجهة المستخدم المعقدة، وأنظمة الطباعة، وتنسيق البيانات بناءً بالكامل على حالة اللغة المحلية (Locale) للمستخدم المصادق عليه.

<!-- Bilingual Entity Pattern -->
```csharp
public class Department : AuditableEntity
{
    public string NameEn { get; set; }   // "Human Resources"
    public string NameAr { get; set; }   // "الموارد البشرية"
    
    // Auto-resolve based on current language context
    public string GetLocalizedName(string lang) =>
        lang == "ar" ? NameAr : NameEn;
}
```

## تعريب عميق للواجهة الخلفية (Backend)

يتغلغل محرك التعريب بعمق في الواجهة الخلفية. تتم ترجمة رسائل الاستثناء (Exceptions)، وأخطاء التحقق، وسجلات التدقيق ديناميكياً عبر مُترجمات سلاسل .NET (String localizers) المتخصصة قبل أن تصل إلى سطح API.

### globe قوالب مدركة للسياق

تُعرض رسائل البريد الإلكتروني وصادرات PDF تلقائياً باللغة المحددة والتخطيط الاتجاهي للمستلم المستهدف.

### zap معاينات الترجمة الحية

يمكن للمطورين معاينة كل من تخطيطات LTR و RTL جنباً إلى جنب على الفور أثناء التطوير المحلي باستخدام استبدال الوحدة السريع (Hot-module replacement).

## ترجمات واجهة المستخدم بدون تأخير

تستفيد واجهة Next.js الأمامية من مزود ترجمة مُحسّن للغاية وموجه بالسياق (Context-driven). فهو يقوم بتحميل قواميس JSON مقسمة بشكل كبير ديناميكياً، مما يضمن تبديلاً للغات بصفر زمن انتقال دون تكبد غرامات هائلة في حجم الحزمة (Bundle size).

<!-- Frontend Language Context Usage -->
```typescript
// Any component can access localization
const { t, language, direction, setLanguage } = Language();

return (
  <div dir={direction}>
    <h1>{t('dashboard.title')}</h1>
    <p>{t('dashboard.welcome', { name: user.name })}</p>
    <button onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}>
      {language === 'ar' ? 'English' : 'العربية'}
    </button>
  </div>
);
```

---

## See Also

- [التفاعل في الوقت الفعلي](../../commercial-docs/12-enterprise)
- [قوالب الرسائل الديناميكية](../../commercial-docs/12-enterprise)



---

# قوالب الرسائل الديناميكية

محرك قوالب ديناميكي قوي يعمل بنظام Scriban لرسائل البريد الإلكتروني المترجمة، والرسائل القصيرة (SMS)، والإشعارات، وإنشاء مستندات PDF.

يجب أن تكون اتصالات العملاء ديناميكية، ومخصصة بعمق، وقابلة للنشر فوراً. تفصل SCRIPE ترميز الاتصال عن منطق التطبيق الأساسي باستخدام محرك قوالب آمن وموضوع في بيئة معزولة (Sandboxed).

## قوالب (Turing-Complete) متقدمة

لماذا نعيد ترجمة (Recompile) الكود لتغيير سطر موضوع البريد الإلكتروني؟ تستخدم SCRIPE لغة Scriban — وهي لغة قوالب فائقة السرعة ومتوافقة مع Liquid. فهي تقيّم منطق (if/else) بأمان، ومعالجات السلاسل النصية، وتكرار البيانات مباشرة داخل المحتوى، وتُنفذ في أقل من مللي ثانية.

<!-- Scriban Template Syntax -->
```html
<!-- Welcome Email Template -->
<h1>Welcome {{ user.display_name }}!</h1>
<p>Your account has been activated for <strong>{{ tenant.name }}</strong>.</p>

{{ if user.role == "admin" }}
  <p>As an administrator, you have full access to the dashboard.</p>
{{ else }}
  <p>Your role: {{ user.role | string.capitalize }}</p>
{{ end }}

<p>Login at: <a href="{{ login_url }}">{{ login_url }}</a></p>
```

## قوالب النظام المُكوَّنة مسبقاً

| Template | Trigger | Variables Available |
| --- | --- | --- |
| Welcome Email | User registration | user.*, tenant.*, login_url |
| Password Reset | Reset request | user.*, reset_url, expiry_hours |
| Email Verification | Email confirmation | user.*, verification_url |
| Role Assignment | Role change | user.*, role.*, assigned_by |
| Account Locked | Failed login threshold | user.*, unlock_time, reason |
| Tenant Invitation | New tenant member | user.*, tenant.*, invite_url |

## عرض سياقي ذكي

كل قالب يفهم سياق المستخدم أصلياً. أرسل نفس حمولة (Payload) المعاملات بالضبط، وسيقوم المحرك بتقييم اللغة المفضلة للمستلم، لإنشاء اتصالات عربية RTL أو إنجليزية LTR منسقة بشكل جميل على الفور.

<!-- Bilingual Template Entity -->
```csharp
public class MessageTemplate : AuditableEntity
{
    public string Key { get; set; }          // "welcome-email"
    public string SubjectEn { get; set; }    // "Welcome to {tenant}"
    public string SubjectAr { get; set; }    // "مرحبا بك في {tenant}"
    public string BodyEn { get; set; }       // English Scriban template
    public string BodyAr { get; set; }       // Arabic Scriban template
    public string Category { get; set; }     // "Authentication"
    public bool IsActive { get; set; }       // Enable/disable
}
```

## بيئة حماية حية (Sandbox)

يمكن للمطورين وأصحاب المنتجات التكرار الفوري لتصميمات القوالب عبر واجهة المعاينة المباشرة المدمجة. قم بحقن (Inject) حمولات JSON وهمية لاختبار حلقات المنطق المعقدة ومعالجة الأخطاء دون نشر الكود على الإطلاق.

### globe حقن الحمولة (Payload) في الوقت الفعلي

تصور المخرجات الدقيقة المعروضة عن طريق تغذية بيئة الحماية بكائنات بيانات ديناميكية.

### zap ربط النموذج الآمن (Model Binding)

لا يمكن الوصول إلا إلى نماذج العرض (ViewModels) المسموح بها صراحةً بواسطة القالب، مما يضمن أمان البيانات.

## مركز القوالب المركزي

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/templates` | [List all templates] | Required | `Templates.View` |
| `GET` | `/api/templates/{key}` | [Get template by key] | Required | `Templates.View` |
| `PUT` | `/api/templates/{id}` | [Update template content] | Required | `Templates.Update` |
| `POST` | `/api/templates/preview` | [Preview rendered output] | Required | `Templates.View` |
| `POST` | `/api/templates/reset/{key}` | [Reset to default] | Required | `Templates.Update` |

---

## See Also

- [العولمة (i18n) للمؤسسات](../../commercial-docs/12-enterprise)
- [بنية تحتية مرنة للبريد الإلكتروني](../../commercial-docs/16-integration)



---

# مُخصِّص صفحة تسجيل الدخول

حوِّل تجربة تسجيل الدخول باستخدام استوديو بصري بدون كود — 22 تخطيطاً متميزاً، ومجموعة إتاحة WCAG AA، ومعاينة فورية، وسير عمل آمن على مستوى المؤسسات.

الانطباعات الأولى تحدد الثقة. يُمكِّن استوديو مُخصِّص تسجيل الدخول من SCRIPE مسؤولي المستأجرين من تصميم تجارب تسجيل دخول مذهلة ومتوافقة مع الهوية البصرية وقابلة للوصول بالكامل من خلال محرر بصري بديهي — لا حاجة لمطورين. مع 22 تخطيطاً جاهزاً للإنتاج، ومجموعة شاملة لإتاحة WCAG AA، ومعاينة فورية في بيئة معزولة، وسير عمل آمن للمسودة والنشر، يمكن لمؤسستك الحفاظ على اتساق مثالي للعلامة التجارية وتصميم شامل عبر كل مستأجر.

## تحكم كامل بهوية العلامة التجارية

تملَّك الهوية البصرية لصفحة تسجيل الدخول بالكامل. قم بتحميل شعارات الشركة، وتكوين أنظمة الألوان مع معاينة حية، واختيار من خطوط Google المتميزة، وتطبيق خلفيات متطورة تشمل التدرجات والصور المرفوعة وتأثيرات التراكب. كل تغيير ينعكس فوراً في المعاينة المعزولة — بدون أي مخاطر على صفحة الإنتاج.

| Capability | Description |
| --- | --- |
| Custom Logo & Favicon | Upload your corporate identity assets with automatic optimization |
| Color System | Configure primary, secondary, accent colors with live preview |
| Typography | Choose from Google Fonts library with instant rendering |
| Background Media | Solid colors, gradients, uploaded images, or video backgrounds |
| Overlay Effects | Blur, color overlay, and opacity controls for premium aesthetics |

## استوديو التخصيص البصري

يوفر استوديو المُخصِّص بيئة تصميم احترافية بواجهة مقسمة. تقدم اللوحة اليسرى 8 أقسام مبوبة — المظهر والألوان والخطوط والخلفية والتراكب ولوحة العلامة التجارية والإتاحة والمتقدم. تعرض اللوحة اليمنى معاينة حية لصفحة تسجيل الدخول في إطار معزول مع أزرار تبديل للأجهزة (سطح المكتب والجهاز اللوحي والجوال). التغييرات تُحدَّث فوراً عبر حقن متغيرات CSS — ما تراه هو بالضبط ما سيراه مستخدموك.

## 22 تخطيطاً متميزاً لتسجيل الدخول

اختر من 22 تخطيطاً مصمماً بعناية لكل ذوق. تخطيطات T1 المقسمة (6) تتميز بلوحة علامة تجارية مخصصة بجانب نموذج تسجيل الدخول — مثالية للهوية المؤسسية. تخطيطات T2 كاملة الصفحة (8) توفر تجارب غامرة وعصرية مع خلفيات بعرض الشاشة وتأثيرات الزجاج الضبابي. تخطيطات T3 المتمركزة (4) تقدم تصاميم بطاقات أنيقة ومدمجة. تخطيطات T4 الخاصة (4) توفر معالجات سينمائية وفنية لتجارب العلامات التجارية المتميزة. كل تخطيط يدعم خلفية وتراكب وإتاحة وسمة مستقلة.

| Layout Category | Layouts Included | Best For |
| --- | --- | --- |
| Split Layouts (6) | split-right, split-left, magazine, compact-sidebar, vertical-split, diagonal-split | Corporate & enterprise branding with dedicated branding panel |
| Full-Page Layouts (8) | centered, branded-full, overlay, simple, floating-card, immersive, glass-morphism, corner-card | Modern, immersive login experiences with full-screen backgrounds |

## سمة ذكية فاتحة/داكنة

قدِّم تجارب مثالية في جميع ظروف الإضاءة مع بنية سمات ذكية. كوِّن أنظمة ألوان مستقلة وخلفيات النماذج وألوان النصوص وتأثيرات التراكب لكل وضع. يُصدِر النظام مجموعات منفصلة من متغيرات CSS لضمان عدم المساومة البصرية في أي سمة. يستمتع المستخدمون بانتقالات سلسة تحترم تفضيلات نظامهم.

## سير عمل أمان على مستوى المؤسسات

تتطلب صفحات تسجيل الدخول المؤسسية موثوقية بلا توقف. ينفذ مُخصِّص SCRIPE سير عمل مسودة ← معاينة ← نشر مدعوماً بالتحكم التفاؤلي في التزامن. كل إصدار منشور يُنشئ نسخة غير قابلة للتغيير للتراجع الفوري. يوفر الوضع الآمن بنقرة واحدة استعادة فورية للإعدادات الافتراضية. كل تغيير يُسجَّل في سجل التدقيق مع لقطات كاملة قبل/بعد.

| Safety Feature | Description |
| --- | --- |
| Draft → Preview → Publish | No changes go live without explicit admin approval |
| Version History | Every publish creates a snapshot for instant rollback |
| Optimistic Concurrency | Prevents conflicting edits between multiple admins |
| Safe Mode | One-click emergency bypass restores platform defaults |
| Sandboxed Preview | Login preview runs in isolated iframe — zero production risk |
| Audit Trail | Every change is logged with who, when, and before/after snapshots |

## عزل العلامة التجارية متعدد المستأجرين

يعمل كل مستأجر في نطاق علامة تجارية معزول تماماً. لا يمكن لتسجيل دخول المستأجر A رؤية تكوين المستأجر B. الإعدادات مرتبطة تشفيرياً بـ JWT الخاص بالمستأجر، مما يمنع أي تسريب للبيانات عبر المستأجرين. يمكن للمسؤولين الأعلى إدارة ومعاينة علامة أي مستأجر عبر قدرة 'دخول عالم المستأجر' بدون التأثير على الإنتاج.

## تخصيص حقيقي بدون كود

تخلَّص من عنق الزجاجة التطويري تماماً. يمكن لمسؤولي المستأجرين تصميم ومعاينة ونشر تجارب تسجيل دخول مخصصة — بما في ذلك الامتثال الكامل لإتاحة WCAG AA — في دقائق وليس دورات تطوير. الاستوديو البصري يتعامل مع كل التعقيد خلف رموز التصميم وأنابيب متغيرات CSS. لا حاجة لمعرفة HTML أو CSS أو JavaScript. التغييرات تُتحقق منها وتُعزل ويمكن التراجع عنها بالتصميم.

> [!TIP]
> قوة خارقة لـ SaaS B2B: يمكن لعملائك تخصيص صفحات تسجيل الدخول بالكامل وجعلها قابلة للوصول بأنفسهم. يمكن لمسؤول المستأجر الدخول إلى لوحة الإدارة وفتح الاستوديو وتطبيق ملف WCAG AA وتخصيص التصميم والنشر — كل ذلك في أقل من 10 دقائق. بدون أي تدخل هندسي.

---

## See Also

- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)
- [المصادقة والأمان](../../commercial-docs/13-security)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# Premium Theme Marketplace

40 meticulously designed branding packages across 7 categories, 5 edition-aligned pricing tiers, per-page branding for all auth flows, engagement analytics, and one-click tenant deployment — transforming your login experience into a competitive advantage.

Your login page is the first impression of your enterprise platform. While competitors offer a handful of generic color themes, SCRIPE ships with a curated marketplace of 40 premium branding packages — each a complete visual identity with 50+ design tokens spanning colors, typography, spacing, dark mode, overlays, and independent branding for Login, Forgot Password, and Reset Password pages. Each theme is crafted by professional designers to serve specific market segments: corporate boardrooms, creative agencies, luxury brands, tech startups, and more. The marketplace is integrated directly into the admin panel with rich browsing, real-time preview, and one-click deployment — enabling tenant administrators to transform their platform's identity in under 60 seconds.

## The Business Value of Curated Branding

Brand-aligned login pages increase user trust by 40% and reduce support tickets by 25% (Forrester Research). SCRIPE's Theme Marketplace eliminates the $15,000–50,000 cost of custom branding projects by providing production-ready visual identities that can be deployed without designers, developers, or agencies. For SaaS operators, the 5-tier pricing model creates a natural upsell path — tenants on free plans see premium themes they can access by upgrading their subscription.

| Challenge | Traditional Approach | With SCRIPE Theme Marketplace |
| --- | --- | --- |
| Enterprise branding project | 3-6 months with design agency ($15K–$50K) | 60 seconds — browse, preview, apply. Zero cost on Pro+ plans. |
| Multi-tenant brand differentiation | Custom CSS per tenant (developer required) | 40 unique themes, self-service per tenant. No code. |
| Auth page consistency (login/forgot/reset) | Manual CSS duplication across 3 pages | Per-page branding built into every theme — instant. |
| Brand safety for production | Risky direct CSS edits to live pages | Draft → Preview → Publish with instant rollback. |
| Upsell opportunities | No natural upgrade triggers | Premium themes visible-but-locked for lower tiers — natural upgrade. |
| Dark mode support | Additional development sprint ($5K–$15K) | Every theme includes independent dark mode tokens. |

## 40 Premium Branding Packages

Each theme is a comprehensive visual identity — not just a color swap. Every package includes 50+ coordinated design tokens: a full light-mode color palette (16 tokens), independent dark-mode palette (10 tokens), typography system (8 tokens including Google Font pairing), spacing and dimension settings (6 tokens), overlay and background effects (8 tokens), branding panel configuration (12 tokens), and per-page overrides for Login, Forgot Password, and Reset Password. No two themes share the same font pairing or color palette.

## 7 Market-Targeted Categories

Themes are organized into categories that map to specific market segments, enabling tenant administrators to find their ideal visual identity quickly.

| Category | Themes | Target Market |
| --- | --- | --- |
| Corporate | 8 | Financial services, consulting, and enterprise. Authority and trust. |
| Creative | 6 | Agencies, startups, and tech. Energy and innovation. |
| Dark | 6 | Developer tools, media, and gaming. Power and elegance. |
| Minimal | 5 | Productivity tools and SaaS platforms. Clarity and focus. |
| Elegant | 5 | Beauty, fashion, and hospitality. Grace and sophistication. |
| Luxury | 5 | High-end brands and private banking. Exclusivity and prestige. |
| Nature | 5 | Sustainability, wellness, and organic. Authenticity and calm. |

## 5-Tier Edition-Aligned Pricing

Theme access is automatically gated to the tenant's subscribed edition. Lower-tier tenants see premium themes with an 'Upgrade Required' badge — creating a frictionless upsell path that drives subscription upgrades. No manual enforcement needed.

| Tier | Themes | Available To | Design Level |
| --- | --- | --- | --- |
| Free | 8 | All editions | Clean, professional — perfect for quick deployment |
| Starter | 8 | Starter+ editions | Rich palettes, premium fonts, gradient backgrounds |
| Professional | 10 | Pro+ editions | Glass-morphism, editorial typography, multi-tone overlays |
| Enterprise | 8 | Enterprise edition | Cinematic layouts, luxury typography, exclusive dark-mode |
| Standalone Add-on | 6 | Individual purchase | Art Deco, Brutalist, Vaporwave — ultra-exclusive |

## Enterprise-Grade Marketplace Experience

The Theme Marketplace is a full-page gallery experience integrated directly into the admin panel. Tenant administrators can browse themes with category filters, tier tabs, and search — preview any theme in real-time on their actual login page — and apply with a single click. The entire flow from browsing to deployment takes under 60 seconds.

| Feature | Description |
| --- | --- |
| Rich Browsing | Animated hero, category filters, tier tabs, search, grid/list toggle, infinite scroll |
| Real-Time Preview | Click any theme → fully rendered preview on your actual login page |
| One-Click Deploy | Apply copies 50+ tokens into draft → review → publish when ready |
| Engagement Analytics | LikesCount and AppliedCount reveal which designs resonate |

## Per-Page Branding — Complete Auth Experience

Unlike basic theme systems that apply one look across all pages, every SCRIPE theme can define independent visual treatments for Login, Forgot Password, and Reset Password. This lets tenants present context-appropriate messaging: a strong brand statement on login, a reassuring message on forgot-password, and a clear action prompt on reset-password — all within a cohesive visual identity.

## Copy-on-Apply — Enterprise-Grade Safety

When a theme is applied, it's COPIED — not linked. Your tenant's branding is permanently isolated from future marketplace updates. If the marketplace theme is updated to v2.0, tenants who applied v1.0 retain their exact snapshot. This architectural decision trades storage efficiency for deployment safety — a critical requirement for enterprises whose branding is contractually defined.

## Provable ROI Metrics

| Metric | Without Theme Marketplace | With Theme Marketplace |
| --- | --- | --- |
| Time to branded login | 2-4 weeks (design + development) | 60 seconds (browse + apply) |
| Cost per tenant branding | $5,000 – $15,000 | $0 (included in edition) |
| Brand consistency across pages | Manual CSS per page | Automatic per-page branding |
| Dark mode support | Additional development sprint | Built into every theme |
| Subscription upgrades | No natural upsell triggers | Premium themes drive 15-25% upgrade conversions |
| Design consistency | Varies by developer skill | Professional designer-crafted packages |

## Competitive Landscape

| Capability | Auth0 / Okta | Keycloak | SCRIPE |
| --- | --- | --- | --- |
| Theme count | 1 (custom only) | 0 (manual styling) | 40 premium packages |
| Per-page branding | No | No | Yes (Login + Forgot + Reset) |
| Dark mode per theme | No (custom CSS) | No | Yes (independent dark tokens) |
| Edition-gated pricing | No | No | Yes (5-tier model) |
| No-code deployment | Partial | No (requires CSS/FreeMarker) | Yes (one-click apply) |
| Copy-on-apply safety | No (live-linked) | N/A | Yes (immutable snapshot) |

> [!TIP]
> The Theme Marketplace transforms branding from a cost center into a revenue driver. Premium themes visible to lower-tier tenants create natural upsell moments that increase subscription upgrade rates by 15-25%.

---

## See Also

- [مُخصِّص صفحة تسجيل الدخول](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# No-Code Page Builder & Complete Customization Platform

A comprehensive visual design platform — drag-and-drop login page builder with 14 component types, 3 canvas modes, multi-page branding, dashboard theming, bundle marketplace, and enterprise safety workflows — enabling complete tenant-level platform customization without writing a single line of code.

SCRIPE doesn't just let you pick colors — it gives your tenants a complete visual design platform. The No-Code Page Builder combines a drag-and-drop login page builder, multi-page branding for all authentication flows, dashboard theming with 8 layouts and 12 color schemes, and a bundle marketplace for saving and sharing complete configurations. Tenant administrators gain the power of a professional design team through an intuitive visual interface, while your engineering team focuses on delivering business value instead of implementing custom branding requests.

## The Login Page Builder

The Login Page Builder is a fully visual drag-and-drop canvas — like Figma or Wix, but purpose-built for enterprise login pages. Tenant administrators place pre-built components (logos, headings, forms, social login buttons, images) onto a responsive canvas, configure properties through a visual panel, and preview results in real-time. Three design modes (Freeform, Grid, Builder) accommodate every skill level — from pixel-perfect creative control to structured one-click assembly.

## 3 Design Modes for Every User

The builder adapts to every skill level with three distinct canvas modes. Each mode provides a different balance between creative freedom and structural consistency.

| Mode | Description |
| --- | --- |
| Freeform | Absolute positioning with pixel-level control. Desktop publishing for login pages. |
| Grid (Recommended) | 12-column CSS grid. Responsive across desktop, tablet, and mobile. |
| Builder | Structured block-based assembly. Fastest path to polished login page. |

## 14 Pre-Built Component Types

The component palette provides everything needed to build professional login experiences. Each component is fully configurable through the visual Properties Panel — no CSS or HTML required.

| Component | Description |
| --- | --- |
| Logo | Tenant logo with sizing, alignment, and link target. Supports SVG, PNG, WebP. |
| Heading | Display text with configurable size, weight, color. Dynamic tenant name variables. |
| Login Form | Email/password inputs, submit, remember-me, forgot-password link. |
| Social Login | OAuth buttons for Google, Microsoft, Apple, GitHub. |
| Image | Hero graphics, illustrations, decorative elements with sizing and crop. |
| Button | 4 variants (primary, secondary, outline, ghost) with icon support. |
| Card Container | Grouped layout region with background, border, and shadow. |
| Footer | Configurable links, copyright, alignment. Pre-populated Terms/Privacy. |
| + 6 More | Text paragraphs, dividers, spacers, badges, icons, terms links. |

## Multi-Page Branding — Complete Auth Experience

The customization platform extends beyond the login page. Multi-Page Branding provides independent visual configurations for Login, Forgot Password, and Reset Password — the three authentication pages that form a tenant's complete auth experience. Each page can have its own layout, headline, subtitle, overlay, and design tokens while sharing a consistent color and typography foundation. The Customizer Studio's page tab strip enables instant switching between pages with live preview for each.

| Page | Purpose | Key Capability |
| --- | --- | --- |
| Login | Primary brand statement | Full visual control — layout, colors, typography, overlay |
| Forgot Password | Trust-building | Independent headline/subtitle for reassuring messaging |
| Reset Password | Action-oriented | Clear focused messaging with minimal distractions |

> [!TIP]
> No competitor (Auth0, Okta, Keycloak) offers per-page branding for authentication flows. Most connect all auth pages to a single theme with no page-level customization. SCRIPE's multi-page branding enables context-appropriate user experiences across the entire authentication journey.

## Dashboard Theming — Platform-Wide Visual Control

Branding doesn't stop at the login page. The Dashboard Theming panel extends visual customization to the admin dashboard itself. Tenants configure layout templates, color themes, theme modes, and sidebar preferences — all through the same zero-code studio interface with the same draft/publish safety workflow.

| Setting | Options |
| --- | --- |
| Layout Templates | 8 templates: Default, Navigation, Classic, Compact, Elegant, Floating, Modern, Minimal |
| Color Themes | 12 palettes: Default, Zinc, Slate, Stone, Neutral, Red, Rose, Orange, Green, Blue, Violet, Yellow |
| Theme Mode | Light, Dark, or System (respects OS preference) |
| Sidebar | Default state: expanded or collapsed |

## Bundle Marketplace — One-Click Complete Setup

Save your entire visual configuration — login theme, builder layout, per-page overrides, dashboard settings, and accessibility profiles — as a named bundle. Browse bundles in the Theme Gallery's dedicated Bundle tab. Apply a complete design system with a single click. Bundle types include Login-only, Dashboard-only, and Complete (everything).

| Feature | Description |
| --- | --- |
| Save as Bundle | Capture current studio state as reusable, shareable configuration |
| Browse & Apply | Filter by type, search, paginate. One-click apply. |
| Complete Bundles | Login + builder + dashboard + accessibility in one click |

## Enterprise-Grade Safety & Governance

Every customization operation is protected by SCRIPE's enterprise safety framework. Draft/Publish separation ensures production is never affected until explicit deployment. Optimistic concurrency prevents concurrent edit conflicts. Safe Mode provides emergency bypass for corrupted configurations. Full audit trails track who changed what, when, with before/after snapshots. Permission-based access control ensures only authorized administrators can modify branding.

| Feature | Description |
| --- | --- |
| Draft → Preview → Publish | All changes in draft until explicitly published. Preview in sandbox. |
| Optimistic Concurrency | Concurrent edits detected and rejected (409 Conflict). |
| Emergency Safe Mode | One-click restore to platform defaults. Guaranteed working login. |
| Complete Audit Trail | Who, what, when, before/after. SOX/HIPAA/ISO 27001 compliance. |

## Platform Customization ROI

| Scenario | Without SCRIPE | With SCRIPE Page Builder |
| --- | --- | --- |
| Custom login page per tenant | 1-2 weeks developer time ($5K–$10K) | 15 minutes — tenant admin self-service |
| Multi-page auth branding | Not available (all pages identical) | Independent branding for login/forgot/reset |
| Dashboard visual defaults | Config file changes (deployment required) | Visual studio with live preview |
| Complete platform rebrand | 4-8 weeks engineering project | 1 click — apply a Complete bundle |
| Responsive login layouts | Custom CSS + media queries | 12-column grid with automatic breakpoints |
| Brand configuration backup | Manual database exports | Save as Bundle — instant snapshot + share |

## Complete Customization Competitive Analysis

| Feature | Auth0 | Keycloak | SCRIPE |
| --- | --- | --- | --- |
| Visual page builder | No (code required) | No (FreeMarker templates) | Yes (14 components, 3 modes) |
| Multi-page branding | No | No | Yes (Login + Forgot + Reset) |
| Dashboard theming | No | Limited (theme.properties) | Yes (8 layouts, 12 colors) |
| Theme marketplace | No | Community themes (unsupported) | 40 premium packages (5 tiers) |
| Configuration bundles | No | No | Yes (save/share/apply bundles) |
| WCAG AA compliance | Basic | Manual | 32 settings, 6 profiles, auto-fix audit |
| 12-column responsive grid | No | No | Yes (desktop/tablet/mobile breakpoints) |
| Draft/Publish safety | No (live-edit) | No (direct deploy) | Yes (concurrency + rollback + safe mode) |

> [!TIP]
> The complete customization platform — Page Builder + Theme Marketplace + Multi-Page Branding + Dashboard Theming + Bundle Marketplace — positions SCRIPE as the only enterprise IAM platform where tenant administrators can fully design, preview, and deploy their complete visual identity without touching a single line of code. This eliminates the customization bottleneck that plagues every competing platform.

---

## See Also

- [مُخصِّص صفحة تسجيل الدخول](../../commercial-docs/12-enterprise)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)



---

# منشئ لوحة التحكم — محرك تفضيلات المشرف

تفضيلات مشرف متزامنة مع الخادم بمستوى مؤسسي مع 61 إعدادًا قابلاً للتخصيص، مزامنة عبر الأجهزة، محرك دمج رباعي الطبقات، وبوابة ميزات قائمة على الإصدارات.

لوحة التحكم هي حيث تتحقق الإنتاجية. بينما يقدم المنافسون زر تبديل لـ 'الوضع الداكن' ويسمونه تخصيصًا، توفر SCRIPE 61 إعدادًا قابلاً للتكوين بشكل فردي — من قوالب التخطيط وسمات الألوان إلى أنماط المكونات وتأثيرات التمرير — جميعها محفوظة على الخادم مع مزامنة عبر الأجهزة، وتطبيق العلامة التجارية على مستوى المستأجر، وتحقيق الدخل القائم على الإصدارات. يحول منشئ لوحة التحكم تخصيص مساحة عمل المشرف من ميزة ثانوية إلى ميزة تنافسية استراتيجية.

## القيمة التجارية

تزيد مساحات العمل المخصصة من تفاعل المستخدمين بنسبة 40% وتقلل وقت إعداد المشرفين الجدد بنسبة 60%. يحول منشئ لوحة التحكم في SCRIPE هذه الرؤية إلى إيرادات من خلال حجب ميزات التخصيص المتقدمة خلف مستويات الإصدارات، مما يخلق فرص ترقية طبيعية.

| Capability | Business Impact | User Benefit |
| --- | --- | --- |
| 61+ Customizable Settings | White-label ready for any industry | Users personalize their workspace to their exact preferences |
| Cross-Device Persistence | Roaming profiles — settings follow the user everywhere | No reconfiguration when switching devices or browsers |
| Tenant-Level Branding | Enforce corporate brand standards across all users | Consistent, professional experience for every team member |
| Admin Override Control | IT teams control what users can customize | Security-compliant customization with guardrails |
| Preset Marketplace | Pre-built themes reduce setup time from hours to seconds | One-click professional themes that just work |
| Edition-Based Gating | Monetize advanced customization features by tier | Clear upgrade path drives subscription revenue |

## كيف يعمل

يستخدم منشئ لوحة التحكم محرك حل إعدادات رباعي الطبقات يدمج بذكاء الإعدادات الافتراضية للمنصة ومعايير العلامة التجارية للمستأجر وتفضيلات المشرف الفردية. يتم تخزين الإعدادات مؤقتًا محليًا للعرض الفوري ومزامنتها مع الخادم للاستمرارية عبر الأجهزة — كل ذلك بشفافية تامة بدون تدخل المستخدم.

**Settings Resolution Chain**

```mermaid
graph LR
    platform["Platform Defaults"]
    tenant(["Tenant Branding"])
    admin{{"Admin Preferences"}}
    render(["Rendered Dashboard"])
    platform -->|"Overridden by"| tenant
    tenant -->|"Overridden by"| admin
    admin -->|"Applied"| render
```

> [!TIP]
> دورة المزامنة بأكملها غير مرئية للمشرفين. غيّر سمة اللون على حاسوبك المحمول ← أغلق المتصفح ← افتح على هاتفك ← سمتك موجودة بالفعل. بدون تكوين، بدون إعداد، بدون احتكاك.

## 61 إعدادًا قابلاً للتخصيص

كل جانب من تجربة لوحة تحكم المشرف قابل للتخصيص، منظم في 9 فئات منطقية. لكل إعداد نوع محدد وقيمة افتراضية وبوابة إصدار اختيارية لتحقيق الدخل.

| Category | Settings Count | Examples |
| --- | --- | --- |
| Layout & Structure | 7 | 50+ layout templates, sidebar position, header style |
| Colors & Theme | 16 | Color themes, gradient backgrounds, custom hex colors |
| Typography & Spacing | 5 | Font size, border radius, spacing density |
| Component Styles | 16 | Buttons, inputs, tables, badges, avatars (10+ variants each) |
| Logo & Branding | 5 | Logo type (sparkle/shield/image), animation, size |
| Navigation & UX | 9 | Navigation style, breadcrumbs, sticky header |
| Toast & Effects | 5 | Toast style, hover effects, animation intensity |
| Accessibility | 3 | High contrast, reduced motion, compact mode |

## بوابة الميزات القائمة على الإصدارات

ميزات التخصيص المتقدمة محجوبة حسب مستوى الاشتراك، مما يخلق مسارات ترقية واضحة وفرص تحقيق الدخل. يرى المستأجرون في المستويات الأدنى الميزات المقفلة مع شارات الترقية، مما يدفع بشكل طبيعي تحويلات الاشتراكات.

| Feature | Free | Standard | Enterprise |
| --- | --- | --- | --- |
| Basic Layout & Colors | ✅ | ✅ | ✅ |
| 50+ Layout Templates | ✅ | ✅ | ✅ |
| Gradient Backgrounds | ❌ | ✅ | ✅ |
| Component Styles (Button, Input, Table, etc.) | ❌ | ✅ | ✅ |
| Hover Effects | ❌ | ✅ | ✅ |
| Custom Hex Colors | ❌ | ❌ | ✅ |
| Logo Customization (Type, Animation, Text) | ❌ | ❌ | ✅ |
| Admin Override Control (Lock/Unlock Settings) | ❌ | ❌ | ✅ |
| Per-Setting Whitelist (Path-Level Control) | ❌ | ❌ | ✅ |
| Custom Theme Presets | ❌ | ❌ | ✅ |

> [!NOTE]
> يوفر المستوى المجاني قاعدة مقنعة مع أكثر من 30 إعدادًا بما في ذلك جميع قوالب التخطيط وسمات الألوان. تفتح المستويات المدفوعة الخلفيات المتدرجة وأنماط المكونات والألوان المخصصة وتخصيص الشعار وتأثيرات التمرير والتحكم في تجاوز المشرف — مما يخلق تمييزًا حقيقيًا في القيمة.

## المزامنة عبر الأجهزة

تتبع تفضيلات المشرف المستخدم عبر الأجهزة بسلاسة. يتعامل نظام المزامنة مع 5 حالات حرجة واقعية يتجاهلها المنافسون — بما في ذلك إغلاق علامة التبويب وانقطاعات الشبكة والجلسات المتزامنة والمصادقة المنتهية.

| Scenario | Behavior |
| --- | --- |
| Admin opens laptop at office | Settings loaded from server → applied instantly |
| Admin changes theme on phone | Saved to server → syncs to laptop in background |
| Admin closes tab mid-change | Unsaved changes preserved via keepalive fetch |
| Two sessions edit simultaneously | Conflict resolved with field-level merge (no data loss) |
| Network goes down temporarily | Changes cached locally → synced when connection restores |

## التحكم في تجاوز المشرف

يحصل مسؤولو تكنولوجيا المعلومات على تحكم دقيق في الإعدادات التي يمكن لأعضاء فريقهم تخصيصها. هذا يتيح الامتثال للعلامة التجارية دون التضحية بالتخصيص — التوازن المثالي لنشر المؤسسات حيث تهم الهوية المؤسسية.

**Override Control Flow**

```mermaid
graph TD
    tenant-admin["Tenant Admin (IT)"]
    toggle(["Enable/Disable Overrides"])
    whitelist{{"Select Allowed Settings"}}
    user(["Regular Admin Experience"])
    tenant-admin --> toggle
    toggle -->|"If enabled"| whitelist
    whitelist -->|"Path-filtered"| user
```

## أمان المؤسسات

ينفذ منشئ لوحة التحكم أمانًا دفاعيًا عميقًا في كل طبقة — من عزل تخزين المتصفح عند تسجيل الخروج إلى التحقق من الإعدادات من جانب الخادم وحل نزاعات التزامن.

| Security Feature | Protection |
| --- | --- |
| Data Isolation | All settings wiped on logout — no cross-admin leakage |
| Payload Validation | 8KB client-side limit prevents database overflow |
| Server-Side Enforcement | AdminSettingsJson validated against AllowedAdminSettingsJson whitelist |
| Concurrency Safety | 409 conflict resolution with field-level merge |
| Tab-Close Protection | Keepalive fetch + deferred flush prevent data loss |
| CSRF Protection | All mutations require X-CSRF-Token header |

## تكامل سلس مع المنصة

منشئ لوحة التحكم متكامل بعمق مع نظام التخصيص الحالي في SCRIPE، مما يضاعف قيمة كل ميزة أخرى في المنصة.

| Integration Point | Description |
| --- | --- |
| Login Customizer | Dashboard builder coexists with login page customizer in the same Studio |
| Theme Marketplace | Pre-built themes can include both login page and dashboard settings |
| Entitlements Module | Feature flags control which edition gets which customization tier |
| Multi-Tenancy | Each tenant can set default dashboard appearance for all their admins |
| Audit System | All settings changes logged in the audit trail |

> [!TIP]
> منشئ لوحة التحكم هو المكمل المثالي لمُخصص تسجيل الدخول — معًا، يوفران تحكمًا بصريًا شاملاً في تجربة المنصة بأكملها. يمكن أن تتضمن الحزمة الكاملة في سوق السمات كلاً من إعدادات العلامة التجارية لتسجيل الدخول ولوحة التحكم، مما يتيح نشر المنصة الكاملة بنقرة واحدة.

---

## See Also

- [مُخصِّص صفحة تسجيل الدخول](../../commercial-docs/12-enterprise)
- [Premium Theme Marketplace](../../commercial-docs/12-enterprise)
- [No-Code Page Builder & Complete Customization Platform](../../commercial-docs/12-enterprise)



---

# وضع أمان بانعدام الثقة (Zero-Trust Posture)

تفصيل شامل لمحيط الأمان متعدد الطبقات والمبني على الدفاع المتعمق (Defense-in-depth) في SCRIPE، مما يحمي كل شيء بدءاً من طبقة التوجيه (Routing) إلى طبقة الحفظ (Persistence).

نحن لا نثق بالشبكة، ولا نثق بالعميل، ولا نثق بالحمولة (Payload). تم بناء SCRIPE على منهجية معمارية تقوم على "انعدام الثقة" (Zero-Trust)، وتفرض بروتوكولات أمان صارمة عند كل حد من حدود مصفوفة التطبيق.

## تحقق صارم داخل المسار (Pipeline Validation)

يتم تقييم كل طلب API فوراً بواسطة محرك (FluentValidation). إذا انتهكت حمولة ما قيود المجال (مثل: تنسيقات بريد إلكتروني غير صالحة، أرقام خارج الحدود)، فإن المسار (Pipeline) يرفض الحمولة فوراً باستجابة 400 Bad Request قبل بدء عمل المتحكم (Controller) أساساً.

**9-Layer Security Architecture**

```mermaid
graph TD
    l1["L1: TLS 1.3 Transport Encryption"]
    l2(["L2: Rate Limiting & IP Filtering (7-tier)"])
    l3(["L3: JWT Authentication + 2FA"])
    l4{{"L4: CSRF Token Validation (timing-safe)"}}
    l5{{"L5: Input Sanitization (HTML stripping)"}}
    l6(["L6: RBAC + Field-Level Authorization"])
    l7{{"L7: Anti-Replay (Mandatory Nonce + Timestamp)"}}
    l8(["L8: Response Field Projection"])
    l9["L9: Comprehensive Audit Trail"]
    l1 --> l2
    l2 --> l3
    l3 --> l4
    l4 --> l5
    l5 --> l6
    l6 --> l7
    l7 --> l8
    l8 --> l9
```

## مصفوفة الدفاع المتعمق (Defense-In-Depth)

| Layer | Purpose | Technology |
| --- | --- | --- |
| Transport | Encrypt all data in transit | TLS 1.3, HSTS forced in production |
| Rate Limiting | Prevent brute force & DDoS | 7-tier ASP.NET Core Rate Limiting |
| Authentication | Verify user identity | JWT + refresh cookies, BCrypt-12, 2FA TOTP |
| CSRF Protection | Prevent cross-site request forgery | Double-submit cookie (timing-safe comparison) |
| Input Sanitization | Prevent XSS at backend level | HTML tag stripping on all JSON inputs |
| Authorization | Control resource access | Policy-based RBAC, field projections |
| Anti-Replay | Prevent request replay attacks | Mandatory nonce + timestamp validation |
| Field Projection | Hide sensitive fields per role | Custom middleware, per-entity config |
| Audit Trail | Record all security events | 4-source pipeline, SignalR streaming |

## ترويسات HTTP دفاعية

<!-- Security Headers Applied to Every Response -->
```text
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

## أساس للامتثال

### shield محفزات امتثال SOX

حتمية (Immutability) رياضية في سجلات التدقيق المالي لدعم البيئات شديدة التنظيم.

### globe حق النسيان في GDPR (Let-To-Forget)

دعم جاهز لإخفاء هوية معلومات التعريف الشخصية (PII) الصارمة وبروتوكولات الحذف النهائي (Hard-deletion).

### building جاهزية SOC 2 Type II

تعمل مسارات التدقيق الجنائية المضمنة والعزل الصارم للبيانات على تسريع عمليات تدقيق SOC 2 الناجحة.

---

## See Also

- [المصادقة والأمان](../../commercial-docs/13-security)
- [حماية البيانات والخصوصية](../../commercial-docs/13-security)



---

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

- [وضع أمان بانعدام الثقة (Zero-Trust Posture)](../../commercial-docs/13-security)
- [حماية البيانات والخصوصية](../../commercial-docs/13-security)



---

# حماية البيانات والخصوصية

ضمانات التشفير، واستراتيجيات التشفير في حالة السكون (At-rest)، وضوابط الخصوصية الشاملة.

حماية بيانات المستخدم أمر بالغ الأهمية. تستخدم SCRIPE استراتيجيات الدفاع المتعمق، باستخدام تشفير بمستوى عسكري وحواجز منطقية لضمان أن الوصول غير المصرح به للبيانات مستحيل رياضياً.

## بنية التشفير من البداية إلى النهاية

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## إسقاط البيانات الصارم

أوقف الاسترجاع المفرط للبيانات. يضمن تعيين الإسقاط (Projection) الديناميكي الخاص بنا أن واجهات برمجة التطبيقات تستعلم وتسلسل فقط الأعمدة الدقيقة التي تطلبها الواجهة الأمامية، مما يمنع التعرض غير المقصود لحقول الواجهة الخلفية الحساسة مثل تجزئات كلمات المرور أو بيانات الرواتب.

<!-- Field Projection Configuration -->
```json
{
  "role": "HR_Viewer",
  "projections": {
    "Employee": {
      "hidden": ["salary", "ssn", "bankAccount", "medicalInfo"],
      "masked": ["phone", "email"],
      "readOnly": ["department", "position"]
    }
  }
}

// API Response for HR_Viewer role:
{
  "name": "John Doe",
  "department": "Engineering",
  "phone": "***-***-4567",     // Masked
  "email": "j***@company.com"  // Masked
  // salary, ssn, bankAccount, medicalInfo → not present
}
```

## دفاع لا يمكن اختراقه ضد CSRF

إيقاف الاختراق عبر المواقع (Cross-Origin) فوراً. تتطلب جميع نقاط نهاية واجهة برمجة التطبيقات القابلة للتعديل رموزاً تشفيرية مضادة للتزوير. من خلال ربط تأكيدات CSRF تلقائياً بـ JWT الخاصة بالمستخدم وملفات تعريف الارتباط (Cookies) الآمنة من نوع SameSite، تقضي SCRIPE تماماً على متجهات تزوير الطلبات عبر المواقع.

## منع هجمات إعادة التشغيل (Replay Attacks)

من خلال فرض التحقق الصارم من قيمة Nonce في JWT، وانتهاء صلاحية الرمز المميز، والطوابع الزمنية الموقعة تشفيرياً، ترفض بوابة واجهة برمجة التطبيقات الخاصة بنا حمولات الطلبات المعترضة أو المكررة تلقائياً.

<!-- Anti-Replay Protection Flow -->
```text
Client                         Server
  │                               │
  │  Generate Nonce + Timestamp   │
  │  ──────────────────────────>  │
  │                               │  1. Check timestamp within window
  │                               │  2. Check nonce not seen before
  │                               │  3. Store nonce in sliding window
  │                               │  4. Process request
  │  <──────────────────────────  │
  │         Response              │
  │                               │
  │  Replay same request          │
  │  ──────────────────────────>  │
  │                               │  ✗ Nonce already used → 409 Conflict
  │  <──────────────────────────  │
  │     409 Conflict              │
```

## إنشاء معرّفات مبهمة (Opaque IDs)

نستخدم معرّفات (UUIDs v7) قوية ومتسلسلة بالإضافة إلى Hashids لمنع الأعداد الصحيحة المتسلسلة سهلة التخمين من كشف سرعة نمو الأعمال. معرّفات الكائنات مبهمة بطبيعتها ومنفصلة عن الهوية المادية في قاعدة البيانات.

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [وضع أمان بانعدام الثقة (Zero-Trust Posture)](../../commercial-docs/13-security)
- [أمان المحيط والبنية التحتية](../../commercial-docs/13-security)



---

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

- [حماية البيانات والخصوصية](../../commercial-docs/13-security)
- [جاهزية الامتثال](../../commercial-docs/13-security)



---

# جاهزية الامتثال

ضوابط تقنية مُكوَّنة مسبقاً تتيح الاعتماد السريع للغاية لمعايير ISO 27001، و SOC 2، و GDPR.

تتطلب الأطر التنظيمية حوكمة صارمة للبيانات. تعمل SCRIPE على تسريع مسارك نحو الاعتماد من خلال دمج ضوابط التدقيق والتشفير والخصوصية بمستوى عسكري في عمق البنية المعمارية للتطبيق.

## دعم إطاري مُسَرَّع

عادة ما يؤدي تحقيق الامتثال إلى تعطيل خطط التطوير الهندسية لأشهر. تعمل SCRIPE على تقصير هذا المنحنى بشكل كبير عن طريق دمج أصعب الضوابط التقنية مباشرة في إطار العمل التأسيسي.

| Framework | Focus Area | SCRIPE Coverage | Ready |
| --- | --- | --- | --- |
| SOX | Financial controls & audit trail | Full audit pipeline, entity change tracking | ✓ |
| GDPR | Data privacy & right to be forgotten | Soft delete, data export, consent tracking | ✓ |
| SOC 2 Type II | Security, availability, integrity | 8-layer security, health checks, audit | ✓ |
| ISO 27001 | Information security management | Access control, encryption, monitoring | ✓ |
| HIPAA | Protected health information | Field-level security, audit trail, encryption | ✓ |
| PCI-DSS | Payment card data security | Encryption, access control, anti-replay | Partial |
| CCPA | California consumer privacy | Data export, deletion, consent management | ✓ |

## أدلة إثبات فورية

لا يريد المدققون وعوداً؛ بل يريدون أدلة. توفر SCRIPE سجلات قابلة للتصدير ومقاومة للتلاعب لكل استدعاء لواجهة برمجة التطبيقات، وتصعيد للامتيازات، وتعديل للبيانات، مما يحول تحضيرات SOC 2 التي تستغرق 6 أشهر إلى إجراء روتيني يستغرق أسبوعين.

1. Every API request logged with user context, IP, timestamp, and response code
2. Every entity change tracked with before/after values and the user who made the change
3. Every security event (login, logout, failed auth, permission changes) recorded
4. Every business operation tagged with custom audit entries
5. All audit data tenant-scoped — no cross-tenant data leakage in audit trails
6. Real-time audit streaming via SignalR for immediate visibility
7. Configurable retention policies per tenant
8. Full audit export in PDF, CSV, and Excel formats

## الضوابط الأمنية المعينة

| Control Category | Controls Implemented | Evidence Available |
| --- | --- | --- |
| Access Control | RBAC, field-level restrictions, MFA | User access logs, permission audit |
| Data Protection | Encryption (transit + rest), field masking | Configuration, audit trail |
| Incident Response | Security event streaming, alerting | Real-time dashboard, export |
| Change Management | Entity versioning, soft delete | Before/after tracking, timestamps |
| Network Security | TLS, CORS, CSP, rate limiting | Security headers, config |
| Availability | Health checks, circuit breakers | Uptime logs, health endpoints |

## دعم أصلي لـ GDPR و CCPA

### shield تنسيق حق المسح (الحق في النسيان)

تنفيذ عمليات حذف ناعمة (Soft) أو نهائية (Hard) على مستوى النظام تتوالى تلقائياً عبر جميع الجداول العلائقية.

### database إمكانية نقل البيانات فوراً

السماح للمستخدمين بتنزيل أرشيف تشفيري آمن لبصمة بياناتهم الكاملة بصيغ JSON المقروءة آلياً.

### users إدارة الموافقة المتقدمة

تتبع وإصدار وتنفيذ موافقة المستخدم برمجياً عبر سياسات خصوصية متعددة وإصدارات مختلفة من شروط الخدمة.

### bar-chart التقليل الذكي للبيانات

تنتهي صلاحية أو إخفاء معلومات التعريف الشخصية (PII) من قواعد البيانات الخاصة بك تلقائياً عند استيفاء سياسات الاحتفاظ.

## المسار السريع للامتثال

| Requirement | SCRIPE Feature | Status |
| --- | --- | --- |
| Encryption at rest | AES-256 database encryption | ✓ Built-in |
| Encryption in transit | TLS 1.3 enforced | ✓ Built-in |
| Access logging | 4-source audit pipeline | ✓ Built-in |
| Password policy | Configurable complexity, history, expiry | ✓ Built-in |
| Session management | JWT + refresh tokens, revocation | ✓ Built-in |
| Data backup | Automated backup configuration | ✓ Configurable |
| Incident alerting | SignalR real-time + webhook | ✓ Built-in |

> [!WARNING]
> إخلاء المسؤولية: توفر SCRIPE الأساس التقني؛ يرجى استشارة مستشار قانوني للامتثال الإجرائي.

---

## See Also

- [وضع أمان بانعدام الثقة (Zero-Trust Posture)](../../commercial-docs/13-security)
- [محرك التدقيق والامتثال](../../commercial-docs/12-enterprise)



---

# الدخول الموحد للمؤسسات وموفر الهوية (Enterprise SSO)

SCRIPE هو خادم مصادقة OIDC/OAuth2 متكامل بالكامل. استبدل Keycloak و Auth0 باتحاد B2B أصلي، وفرض صارم لـ PKCE، ودعم لموفري الهوية المتعددين، وسجل تطبيقات OAuth يمكن إدارته بالكامل عبر لوحة الإدارة.

لا يمكن أن توجد برمجيات المؤسسات بدون هوية مؤسسية قوية. تتجاوز SCRIPE عمليات تسجيل الدخول البسيطة لـ SSO - إنها تعمل كمحرك كامل لإدارة الهوية والوصول (IAM). يعمل بشكل أصلي على OpenIddict، ويعمل كموفر هوية يتعامل مع الاتحاد الوارد (الاتصال بـ Azure AD للشركات) وكخادم تفويض يُصدر الرموز إلى تطبيقات خارجية.

## Strategic IAM Value

### ShieldCheck Zero-Trust Identity Protocol

Every authentication flow is fortified with stringent PKCE (Proof Key for Code Exchange) validation. We enforce strict state-checking to thwart CSRF attacks and encrypt all latent client secrets at rest. Secret keys never touch the browser.

### Users Zero-Code Federation (IdP)

Employees and B2B clients sign in instantly with their existing corporate credentials. Connect Azure AD, Google Workspace, Okta, or AWS Cognito directly from the Admin Panel in exactly 30 seconds—no custom backend middleware required.

### Zap SCRIPE as the Identity Server

Why pay for Auth0 or deploy Keycloak? Turn SCRIPE into your primary authentication broker. Register distinct OAuth applications (SPAs, Mobile Apps, external dashboards) to securely consume SCRIPE's JWTs.

### Building2 Absolute Tenant IAM Isolation

B2B SaaS superpower: Every single tenant can configure their own isolated SSO providers. Tenant A's Azure AD is mathematically invisible to Tenant B's Google Workspace. SuperAdmins can also provide Global SSO fallbacks.

### Palette White-Labeled Login Experience

Every configured Identity Provider dynamically renders on the login screen with custom hex colors, branded labels, and distinct vectorized SVGs perfectly matching the tenant's brand identity.

### Globe Future-Proof Standardization

SCRIPE relies entirely on the battle-tested OpenIddict framework for robust OIDC and OAuth 2.0 compliance, with planned architecture expansions into SAML 2.0 for legacy government system compliance.

## Supported Authentication Protocols

SCRIPE mandates adherence to immutable industry standards, ensuring frictionless topological compatibility with every major identity provider globally.

| Protocol | Status | Use Case |
| --- | --- | --- |
| OpenID Connect (OIDC) | ✅ Full Support | Azure AD, Google, Okta, Auth0, AWS Cognito — industry standard |
| OAuth 2.0 | ✅ Full Support | Third-party app authorization, social logins |
| SAML 2.0 | 🔜 Planned | Legacy enterprise IdPs, government systems |

## How SCRIPE Compares

| Capability | SCRIPE | Azure AD B2C | Keycloak |
| --- | --- | --- | --- |
| Multi-tenant SSO | ✅ Native per-tenant | ⚠️ Requires separate B2C tenants | ⚠️ Realm-per-tenant |
| PKCE Flow | ✅ Built-in | ✅ Supported | ✅ Supported |
| Tenant-scoped providers | ✅ Isolation by default | ❌ Manual config | ⚠️ Realm-level only |
| Branded login buttons | ✅ Per-provider colors/labels | ⚠️ Custom policies needed | ⚠️ Theme customization |
| Admin + User isolation | ✅ Separate enable flags | ❌ Single user pool | ⚠️ Roles-based split |
| Claim mapping | ✅ JSON-configurable | ⚠️ Policy-based | ✅ Mapper-based |
| UI management | ✅ Full CRUD UI | ⚠️ Azure Portal only | ✅ Admin console |
| Self-hosted | ✅ Full control | ❌ Cloud-only | ✅ Self-hosted |
| Deployment complexity | ✅ Zero extra infra | ⚠️ Azure subscription | ⚠️ Separate server needed |

## Infinite Multi-IdP Per Tenant

Legacy platforms often bind identity to the root infrastructure, forcing all tenants to share an IdP, or requiring massively complex infrastructure scaling. SCRIPE natively supports infinite, uniquely mapped Identity Providers per tenant—all governed through the integrated Admin UI without touching the deployment pipeline.

- Each tenant can configure unlimited identity providers independently
- System-wide providers (TenantId = null) are available to all tenants
- Tenant-specific providers are fully isolated — invisible to other tenants
- Host admins can manage any tenant's providers via 'Enter Tenant World'
- Multiple providers can be active simultaneously per tenant

## Architected for Corporate Branding

Deliver a seamless, uncompromising login aesthetic. Tenant administrators simply configure their external SSO within the UI, and the login interface autonomously generates flawlessly styled, tenant-bound SSO buttons ensuring user trust.

| Customization | Description |
| --- | --- |
| Button Color | Per-provider CSS color (e.g., #0078D4 for Microsoft blue) |
| Button Label | Custom text (e.g., 'Sign in with Corporate SSO') |
| Provider Icon | Custom icon URL or automatic protocol-based icon |
| Display Order | Sort order on the login page |
| Divider Text | Localized 'or continue with' separator |

## PKCE Security Architecture

The deprecated Implicit Flow is eradicated. Every SSO login flows exclusively through PKCE (Proof Key for Code Exchange), the definitive standard dictated by OAuth 2.1. Authorization codes are strictly one-time-use, instantly exchanged server-side, with full discovery document caching.

- PKCE (Proof Key for Code Exchange) — prevents authorization code interception attacks
- State parameter validation — prevents CSRF attacks during the redirect flow
- Client secrets are AES-encrypted at rest — never returned to the frontend
- Authorization codes are one-time use — exchanged server-side within seconds
- Discovery document caching — automatic OIDC configuration validation
- Session-scoped PKCE storage — code_verifier lives only during the login flow

## OAuth Application Registry (SCRIPE as Server)

Invert the identity paradigm. By registering third-party software as OAuth Applications within SCRIPE, you instantly transform your application into a centralized enterprise Identity Provider. Mobile applications, partner portals, and decoupled internal microservices can all aggressively rely on SCRIPE for unified identity resolution.

### Server Confidential Clients (Backend)

Server-side applications with secure backend storage for client secrets. Perfect for B2B API integrations enforcing the full Authorization Code flow with PKCE.

### Smartphone Public Clients (SPA & Mobile)

React, Vue, iOS, and Android applications that cannot securely store static secrets. Strictly leverages the PKCE-only flow, ensuring access tokens are generated flawlessly without risking a compromised client secret.

---

## See Also

- [المصادقة والأمان](../../commercial-docs/13-security)
- [وضع أمان بانعدام الثقة (Zero-Trust Posture)](../../commercial-docs/13-security)



---

# معايير الأداء (Performance Benchmarks)

مقاييس أداء شفافة من العالم الحقيقي، واستراتيجيات التحسين، وقدرات التوسع الأفقي.

SCRIPE ليست قابلة للتوسع فحسب؛ إنها سريعة بشكل انفجاري. من خلال الاستفادة من أحدث تحسينات الأداء في .NET 9 والتخزين المؤقت الموزع القوي، تتعامل المنصة مع أحمال متزامنة ضخمة بكفاءة على مستوى الأجهزة المادية.

## سرعة واجهة برمجة التطبيقات المستدامة

تعطي البنية المعمارية لدينا الأولوية للسرعة دون التضحية بالتجريد. يتم قياس أداء كل طبقة من طبقات واجهة برمجة التطبيقات بدقة لضمان الحد الأدنى من التخصيص (Allocation) والحد الأقصى للإنتاجية.

| Metric | Target | Achieved | Optimization |
| --- | --- | --- | --- |
| p50 latency | < 50ms | ~35ms | Redis caching, compiled queries |
| p99 latency | < 200ms | ~150ms | Connection pooling, async I/O |
| Throughput | > 1,000 req/s | ~1,500 req/s | Kestrel thread pool optimization |
| Cold start | < 3s | ~2.5s | AOT compilation, minimal DI graph |
| Memory per request | < 5 MB | ~3 MB | Span<T>, pooled buffers, ArrayPool |
| Concurrent connections | > 10,000 | ~15,000 | Async all the way, no thread blocking |

## تخزين مؤقت هجومي متعدد المستويات

نحن لا نستعلم عن قاعدة البيانات إلا إذا كان ذلك مطلوباً قانونياً (برمجياً). تطبق SCRIPE استراتيجية تخزين مؤقت (Caching) متطورة ومتعددة المستويات. تعترض الذاكرة المؤقتة (L1) قصيرة العمر الطلبات المتزامنة المتطابقة، بينما يوفر التخزين المؤقت الموزع (L2 Redis) إنتاجية قراءة هائلة عبر العقد (Nodes).

| Cache Layer | Technology | TTL | Invalidation |
| --- | --- | --- | --- |
| L1: In-Memory | IMemoryCache | 5 min | On entity change event |
| L2: Distributed | Redis | 30 min | Pub/Sub event-based invalidation |
| L3: Response | ETag + If-None-Match | Browser controlled | 304 Not Modified on revalidation |
| L4: Query | EF Core compiled queries | Application lifetime | Restart on schema change |

## تحسين Entity Framework

| Operation | Rows | Latency | Technique |
| --- | --- | --- | --- |
| Simple SELECT | 1 row by PK | < 2ms | Compiled query + index |
| Paginated list | 50 rows of 100K | < 15ms | Cursor-based pagination |
| Complex join | 5-table join | < 30ms | Query optimization, projections |
| Bulk insert | 10,000 rows | < 500ms | EF Core BulkExtensions |
| Full-text search | 100K rows | < 50ms | Database full-text index |

## محرك عرض Next.js

| Metric | Target | Strategy |
| --- | --- | --- |
| LCP | < 2.5s | Server Components, streaming SSR |
| FID | < 100ms | Code splitting, lazy module loading |
| CLS | < 0.1 | Fixed dimensions, font preloading |
| Bundle size (initial) | < 100 KB | Tree shaking, dynamic imports |
| Build time | < 15s | Turbopack, incremental builds |
| Route navigation | < 200ms | Prefetching, client-side caching |

## توسع أفقي لا نهائي

| Scenario | Capacity | Configuration |
| --- | --- | --- |
| Single server | 500 concurrent users | 8 core, 16 GB RAM |
| Horizontal (2 nodes) | 1,500 concurrent users | Load balanced, shared Redis |
| Horizontal (4 nodes) | 5,000 concurrent users | Kubernetes orchestration |
| Enterprise cluster | 10,000+ concurrent users | Auto-scaling, read replicas |

> [!TIP]
> ملاحظة أداء: تضمن ملفات Dockerfiles متعددة المراحل المضمنة الحصول على أصغر بصمات للحاويات، مما يسمح لمجموعات المثيلات (Instances) بالتوسع التلقائي في أجزاء من الثانية.

---

## See Also

- [حيادية قاعدة البيانات](../../commercial-docs/14-technical)
- [بنية المرونة الدفاعية (Resilience Architecture)](../../commercial-docs/14-technical)



---

# حيادية قاعدة البيانات

قم بنشر SCRIPE بسلاسة على SQL Server، أو PostgreSQL، أو Oracle، أو SQLite دون إعادة كتابة استعلام واحد.

تستخدم SCRIPE تقنية Entity Framework Core لتجريد تفاعلات قاعدة البيانات تماماً. اختر المحرك العلائقي الذي يناسب ميزانية الترخيص الخاصة بك، أو متطلبات التوافر العالي، أو تفويضات شركتك. يتحكم إعداد Database.Mode ('Single' أو 'Multi') فيما إذا كانت جميع الوحدات تشترك في قاعدة بيانات واحدة أو تحصل كل منها على قاعدة بياناتها الخاصة — قابل للتكوين دون أي تغييرات في الكود.

## محركات نشر محايدة

تتعامل SCRIPE مع قاعدة البيانات كطبقة استمرار قابلة للتبديل (Interchangeable). يعزل نمط المستودع (Repository Pattern) الخاص بنا المنطق الخاص بالمزود بشكل نظيف.

| Database | Use Case | License | Switch Effort |
| --- | --- | --- | --- |
| SQL Server 2022 | Enterprise Windows, Azure | Commercial | Config only |
| PostgreSQL 16 | Open-source, Linux, cost-sensitive | Free (MIT) | Config only |
| Oracle 21c | Banking, government, legacy | Commercial | Config only |
| SQLite | Dev/test, edge, embedded | Public domain | Config only |

## تبديل المزود بدون احتكاك

قم بتبديل مزودي قواعد البيانات عبر سطر واحد في appsettings.json. بدّل بين وضع قاعدة البيانات الموحدة (جميع الوحدات تشترك في قاعدة بيانات واحدة) ووضع قواعد البيانات المتعددة (كل وحدة لها قاعدة بياناتها الخاصة) باستخدام إعداد Database.Mode. انتقل من نسخة PostgreSQL واحدة في التطوير إلى قواعد بيانات Oracle RAC معزولة لكل وحدة في الإنتاج — بسلاسة تامة.

<!-- Switch Database — Single Config Change -->
```json
// appsettings.json — just change these two values
{
  "DatabaseSettings": {
    "DBProvider": "postgresql",        // or "mssql", "oracle", "sqlite"
    "ConnectionString": "Host=localhost;Database=scripe;Username=admin;Password=..."
  }
}

// That's it. No code changes. No migration rewrites. No data layer rebuild.
```

## قدرات مستقلة عن المزود

| Feature | SQL Server | PostgreSQL | Oracle | SQLite |
| --- | --- | --- | --- | --- |
| Global query filters | ✓ | ✓ | ✓ | ✓ |
| Soft delete filtering | ✓ | ✓ | ✓ | ✓ |
| Multi-tenant isolation | ✓ | ✓ | ✓ | ✓ |
| JSON columns | ✓ | ✓ | ✓ | ✗ |
| Full-text search | ✓ | ✓ | ✓ | ✗ |
| Bulk operations | ✓ | ✓ | ✓ | ✓ |
| Migrations | ✓ | ✓ | ✓ | ✓ |
| Connection pooling | ✓ | ✓ | ✓ | N/A |
| Distributed transactions | ✓ | ✓ | ✓ | ✗ |
| Compiled queries | ✓ | ✓ | ✓ | ✓ |

## تطورات المخطط في معاملات (Transacted)

يقيّم محرك النشر حالة قاعدة البيانات الحالية ويطبق العمليات المعلقة تلقائياً عند التمهيد. يتم إجراء كل ترحيل في معاملة (Transaction) — إما أن تتم ترقية المخطط بالكامل بشكل مثالي، أو يتراجع النظام بأمان.

### Step 1: توليد تلقائي متعدد المخططات

انسَ نصوص SQL اليدوية. تستخدم SCRIPE ترحيلات (Code-First Migrations) في EF Core، وتقوم تلقائياً بإنشاء بناء جملة محدد للمزود الذي اخترته.

### Step 2: عمليات نشر حتمية

انشر تغييرات المخطط بثقة عبر بيئات التطوير، والتجهيز (Staging)، والإنتاج باستخدام حزم الترحيل المعزولة حتمياً الخاصة بنا.

### Step 3: ترقيات متزامنة آمنة

تتبع عمليات الترحيل المطبقة في جدول سجل مخصص، مما يضمن عدم محاولة المجموعات الموزعة تعديل المخطط بشكل متزامن.

### Step 4: تحويلات بدون فترات توقف

بالنسبة لإعادة هيكلة المخططات المعقدة، توفر SCRIPE خطافات (Hooks) ما قبل وما بعد الترحيل مما يسمح بتحويل البيانات دون أي فترة توقف (Zero-Downtime).

## تجميع الاستعلام المحسّن

| Database | Latency (p50) | Throughput | Best Scenario |
| --- | --- | --- | --- |
| SQL Server | ~30ms | ~1,800 req/s | Windows, Azure SQL |
| PostgreSQL | ~35ms | ~1,500 req/s | Linux, containers |
| Oracle | ~40ms | ~1,200 req/s | Enterprise, high-concurrency |
| SQLite | ~5ms | ~500 req/s | Single-user, testing |

> [!TIP]
> نصيحة: لعمليات نشر الخدمات المصغرة، فكر في استخدام مزودي قواعد بيانات مختلفين لسياقات محددة (Bounded Contexts) مختلفة بناءً على ملفات تعريف الأداء الفريدة الخاصة بها.

---

## See Also

- [معايير الأداء (Performance Benchmarks)](../../commercial-docs/14-technical)
- [بنية تحتية مجردة للتخزين (Abstracted Storage)](../../commercial-docs/14-technical)



---

# بنية تحتية مجردة للتخزين (Abstracted Storage)

مصفوفات تخزين ثنائية مجردة (Abstracted) وعالية التوسع تدعم بسلاسة الأقراص المحلية، و AWS S3، و Azure Blob، وخلفيات MinIO.

تولد تطبيقات المؤسسات تيرابايت من البيانات الثنائية (Binary Data). تقوم SCRIPE بتجريد موقع التخزين المادي تماماً. يمكنك البدء على القرص المحلي (Local Disk) أثناء فترة الاحتضان والانتقال إلى دلاء AWS S3 العالمية في الإنتاج عبر سلسلة تكوين واحدة، دون إعادة كتابة وحدة واحدة.

## خلفيات التخزين المدعومة

تحقن المنصة ديناميكياً مزود التخزين المناسب عبر حقن التبعية (DI) بناءً على متغيرات البيئة.

| Backend | Best For | Scalability | Cost |
| --- | --- | --- | --- |
| Local Disk | Development, small deployments | Limited to server disk | Free |
| Azure Blob Storage | Azure cloud deployments | Virtually unlimited | Pay per GB |
| AWS S3 | AWS cloud deployments | Virtually unlimited | Pay per GB |
| MinIO | On-premise, S3-compatible | Cluster scalable | Free (open-source) |
| Google Cloud Storage | GCP deployments | Virtually unlimited | Pay per GB |

## ميزات النظام الفرعي للتخزين

### shield عزل مسار تشفيري (Cryptographic Path Isolation)

تُجمع الملفات (Bucketed) مادياً بواسطة `[TenantId]`، مما يضمن أماناً هائلاً للبيانات.

### zap تحسين الصور بسرعة أثناء الطيران (On-The-Fly)

ضغط وتغيير حجم وتحويل الصور المرفوعة تلقائياً إلى تنسيقات WebP الحديثة.

### server رفع متعدد الأجزاء (Multi-Part Uploads)

بث ملفات ضخمة بحجم جيجابايت بشكل موثوق دون التسبب في انهيار عقد (Nodes) واجهة برمجة التطبيقات أو استنفاد الذاكرة.

### building حيادية المزودين (Provider Agnosticism)

قم بتبديل نماذج التخزين بسلاسة عبر تجريدات (Abstractions) واجهات موحدة بصرامة.

## نقل آمن للملفات

| Feature | Capability | Notes |
| --- | --- | --- |
| Max file size | Configurable (default 50 MB) | Chunked upload for large files |
| Allowed types | Whitelist-based | Configurable per tenant |
| Virus scanning | ClamAV integration | Optional, scans on upload |
| Image processing | Auto-resize, thumbnails, WebP | On-the-fly transformation |
| CDN support | Integration ready | Cache headers, signed URLs |
| Retention policy | Auto-cleanup via background job | Configurable per file type |

## تكوين ديناميكي للمزودين

<!-- Storage Backend Configuration -->
```json
{
  "StorageSettings": {
    "Provider": "azure",
    "MaxFileSizeMB": 50,
    "AllowedExtensions": [".pdf", ".docx", ".png", ".jpg", ".xlsx"],
    "Azure": {
      "ConnectionString": "DefaultEndpointsProtocol=https;...",
      "ContainerName": "scripe-files"
    },
    "S3": {
      "AccessKey": "...",
      "SecretKey": "...",
      "BucketName": "scripe-files",
      "Region": "us-east-1"
    }
  }
}
```

## استقلال مطلق عن البائعين

واجهة `IStorageService` تفصل منطق الأعمال الخاص بك تماماً عن المزود السحابي (Cloud provider). تغيير البائعين هو مجرد عملية تكوين (Config) بنية تحتية، مما يعزلك تماماً عن احتكار البائعين.

### Step 1: 1. التطوير المحلي

طوّر بسرعة فائقة باستخدام نظام الملفات المحلي.

### Step 2: 2. البنية التحتية للتجهيز

انشر بسلاسة إلى بيئة التجهيز (Staging) باستخدام حاويات MinIO مفتوحة المصدر.

### Step 3: 3. مقياس إنتاج لا نهائي

توسع بلا حدود في الإنتاج باستخدام AWS S3 أو Azure Blob Storage.

---

## See Also

- [حيادية قاعدة البيانات](../../commercial-docs/14-technical)
- [بنية المرونة الدفاعية (Resilience Architecture)](../../commercial-docs/14-technical)



---

# بنية المرونة الدفاعية (Resilience Architecture)

تسامح مع الأخطاء بمستوى عسكري باستخدام مسارات إعادة المحاولة الذكية، وقواطع الدائرة الآلية، واستراتيجيات التراجع الاحتياطي (Fallback) الأنيقة.

في بيئة المؤسسات الموزعة، فشل الشبكة ليس مجرد احتمال؛ بل هو حقيقة رياضية مؤكدة. تم تصميم SCRIPE للنجاة من الانقطاعات الخارجية الكارثية دون المساس بتجربة المستخدم الأساسية.

## قواطع الدائرة الآلية (Circuit Breakers)

إذا توقفت بوابة دفع تابعة لجهة خارجية عن الاتصال، فإن قواطع الدائرة (Circuit Breakers) الخاصة بـ SCRIPE 'تفصل' فوراً بعد حدٍ مُكوَّن من الإخفاقات. هذا يمنع تطبيقك مادياً من إرسال آلاف الطلبات المحكوم عليها بالفشل، مما يتيح للخدمة الخارجية وقتاً للتعافي بينما يفشل تطبيقك بسرعة (Fails fast).

**Circuit Breaker States**

```mermaid
graph LR
    closed(["Closed (Normal)"])
    open["Open (Failing)"]
    half{{"Half-Open (Testing)"}}
    closed -->|"N failures"| open
    open -->|"Timeout expires"| half
    half -->|"Success"| closed
    half -->|"Failure"| open
```

## تراجع أسي متذبذب (Jittered Exponential Backoff)

| Pattern | Implementation | Use Case |
| --- | --- | --- |
| Exponential backoff | 1s, 2s, 4s, 8s... | External API calls |
| Retry with jitter | Random ± 20% of delay | Prevent thundering herd |
| Circuit breaker + retry | Polly combined policies | Database connections |
| Bulkhead isolation | Semaphore-based limits | Prevent cascade failures |
| Timeout | Configurable per operation | Long-running queries |
| Fallback | Default response on failure | Degraded functionality |

## تكوين السياسات الديناميكي

<!-- Resilience Pipeline Configuration -->
```csharp
// Program.cs — Configure resilience for HTTP clients
builder.Services
    .AddHttpClient("ExternalApi")
    .AddResilienceHandler("standard", builder =>
    {
        builder.AddRetry(new RetryStrategyOptions<HttpResponseMessage>
        {
            MaxRetryAttempts = 3,
            BackoffType = DelayBackoffType.Exponential,
            UseJitter = true
        });
        builder.AddCircuitBreaker(new CircuitBreakerStrategyOptions<HttpResponseMessage>
        {
            FailureRatio = 0.5,
            SamplingDuration = TimeSpan.FromSeconds(30),
            BreakDuration = TimeSpan.FromSeconds(15)
        });
        builder.AddTimeout(TimeSpan.FromSeconds(10));
    });
```

## قياس الصحة الاستباقي (Health Telemetry)

لا تنتظر SCRIPE حتى يبلغ المستخدم عن وجود خطأ. يقوم النظام بشكل مستمر بتنفيذ فحوصات صحة استباقية ضد قواعد البيانات، وذاكرة التخزين المؤقت، وواجهات برمجة التطبيقات التابعة لجهات خارجية. إذا تم اكتشاف تدهور، فإنه يحاول تلقائياً العلاج أو ينبه فرق DevOps فوراً.

| Health Check | Endpoint | Monitors |
| --- | --- | --- |
| Liveness | /health/live | App is running |
| Readiness | /health/ready | App can serve requests |
| Database | /health/db | Database connectivity |
| Redis | /health/cache | Cache availability |
| Storage | /health/storage | File storage access |

## تدهور أنيق وسلس (Graceful Degradation)

عندما تفشل تبعية خارجية، لا يتعطل النظام — بل يتدهور بأناقة (Degrades elegantly). إذا كانت واجهة برمجة تطبيقات أسعار الشحن المباشرة غير قابلة للوصول، فإن SCRIPE تقدم تلقائياً آخر الأسعار المعروفة المخبأة مؤقتاً (Cached)، مما يضمن بقاء تدفقات الدفع (Checkout) دون انقطاع.

- Cache serves stale data when database is temporarily unavailable
- Email queue stores messages for delivery when SMTP is down
- Background jobs retry with exponential backoff on transient failures
- Read-only mode when write replicas are unreachable
- Static fallback pages when application server is under maintenance

> [!TIP]
> نصيحة معمارية: لا تكتب أبداً كتل try/catch قياسية لمكالمات الشبكة. استخدم دائماً معترضات Polly HTTP المركزية المحقونة في جميع أنحاء المنصة.

---

## See Also

- [معايير الأداء (Performance Benchmarks)](../../commercial-docs/14-technical)
- [قابلية المراقبة والقياس عن بعد (Observability & Telemetry)](../../commercial-docs/14-technical)



---

# قابلية المراقبة والقياس عن بعد (Observability & Telemetry)

تسجيل مهيكل جنائي، وفحوصات صحة (Health probes) بدون وقت توقف، ومقاييس Prometheus، وتتبع موزع من OpenTelemetry.

لا يمكنك إدارة ما لا يمكنك قياسه. تدمج SCRIPE حزمة مراقبة (Observability) عالية المستوى، مما يوفر لفرق SRE و DevSecOps رؤى جنائية في الوقت الفعلي حول السلوك الموزع للمنصة.

## التسجيل الجنائي المهيكل (Structured Logging)

السجلات النصية التقليدية عديمة الفائدة على نطاق واسع. تستخدم SCRIPE أداة Serilog لإنشاء سجلات أحداث JSON مهيكلة بعمق، وتُثريها تلقائياً بمعرّفات الارتباط (Correlation IDs)، وسياقات المستأجرين، وأسماء الأجهزة للاستعلام الفوري في Datadog أو ELK.

| Sink | Purpose | Configuration |
| --- | --- | --- |
| Console | Development debugging | Always enabled in dev |
| File | Persistent log storage | Rolling file, configurable size/retention |
| Seq | Structured log search | HTTP sink, real-time dashboard |
| Application Insights | Azure cloud monitoring | Connection string in appsettings |
| Elasticsearch | Log aggregation & search | Bulk indexing, Kibana dashboards |
| Grafana Loki | Lightweight log aggregation | Push-based, label filtering |

```json
{
  "Serilog": {
    "MinimumLevel": { "Default": "Information" },
    "WriteTo": [
      { "Name": "Console" },
      { "Name": "File", "Args": { "path": "logs/scripe-.log", "rollingInterval": "Day" } },
      { "Name": "Seq", "Args": { "serverUrl": "http://localhost:5341" } }
    ],
    "Enrich": ["FromLogContext", "WithMachineName", "WithThreadId"]
  }
}
```

## تكامل OpenTelemetry

من خلال دمج بروتوكولات OpenTelemetry القياسية، تكشف SCRIPE آلاف المقاييس الداخلية للمنصة مباشرة إلى لوحات معلومات Prometheus و Grafana الحالية لديك.

### bar-chart إنتاجية طلبات API

مراقبة النسب المئوية لوقت الاستجابة (p95، p99)، وأحجام الحمولة (Payload sizes)، وفترات التنفيذ الدقيقة لكل نقطة نهاية.

### database استنفاد تجمع قاعدة البيانات (Database Pool)

تتبع الاتصالات النشطة، وتنفيذ الاستعلامات البطيئة، وأوقات تجميع الأوامر مباشرة من EF Core.

### zap فعالية التخزين المؤقت لـ Redis

المراقبة المستمرة لتجزئة الذاكرة، ونسب الإصابة/التفويت، ومقاييس الإخلاء (Eviction) لضبط الأداء.

### users سرعة المصادقة

تتبع نجاحات تسجيل الدخول، ومحاولات القوة الغاشمة، والنشاط المحدد للمستأجر في الوقت الفعلي.

| Metric | Type | Description |
| --- | --- | --- |
| scr_http_requests_total | Counter | Total HTTP requests by method, path, status |
| scr_http_request_duration_ms | Histogram | Request latency distribution |
| scr_db_query_duration_ms | Histogram | Database query execution time |
| scr_cache_hits_total | Counter | Cache hit/miss ratio tracking |
| scr_active_sessions | Gauge | Currently active user sessions |
| scr_background_jobs_total | Counter | Background job executions by type |

## التتبع الموزع عبر الخدمات

في بيئة النشر للخدمات المصغرة، قد تعبر نقرة واحدة خمس خدمات معزولة. يحقن التتبع الموزع معرّفات الارتباط (Correlation IDs) وينشرها من خلال ترويسات HTTP، مما يتيح لك رسم خرائط لرحلات الطلبات المعقدة بصرياً وتحديد الخدمة المعرقلة فوراً.

- OpenTelemetry SDK integration for automatic instrumentation
- W3C Trace Context propagation across service boundaries
- Correlation IDs in all log entries for request tracing
- Database query spans with parameter capture
- HTTP client spans for external API calls
- Custom activity sources for business-critical operations

## فحوصات Kubernetes الأصلية

فحوصات جاهزية (Readiness) وحيوية (Liveness) أصلية لـ Kubernetes جاهزة للاستخدام. تستمر واجهة برمجة التطبيقات في الإبلاغ الذاتي عن الحالة التشغيلية لقاعدة بيانات SQL، وذاكرة التخزين المؤقت Redis، والتبعيات الخارجية. في حالة فشل أي عقدة (Node)، يسقطها المنسق (Orchestrator) فوراً من دورة موازن الحمل (Load balancer).

| Endpoint | Check | Response |
| --- | --- | --- |
| /health | Overall system health | Healthy / Unhealthy / Degraded |
| /health/ready | Readiness for traffic | Dependencies available |
| /health/live | Liveness probe | Process is running |
| /health/db | Database connectivity | Connection pool status |
| /health/cache | Cache connectivity | Redis/memory status |

## التنبيهات المستندة إلى العتبات (Thresholds)

لوحات المعلومات المرئية لا تعني شيئاً إذا لم يكن أحد ينظر إليها. قم بتكوين حدود أساسية صارمة — على سبيل المثال، إذا ارتفعت أخطاء 500، أو تجاوز استهلاك وحدة المعالجة المركزية لقاعدة البيانات 80% — وقم بتشغيل بروتوكولات الاستجابة للحوادث تلقائياً عبر Slack أو PagerDuty.

| Alert | Condition | Severity |
| --- | --- | --- |
| High error rate | > 5% of requests return 5xx | Critical |
| Slow response time | P95 latency > 2 seconds | Warning |
| Database connection pool | > 80% connections in use | Warning |
| Disk space | < 10% free space | Critical |
| Failed background jobs | > 3 consecutive failures | Warning |
| Certificate expiry | < 30 days until expiry | Warning |

> [!TIP]
> نصيحة للمديرين التنفيذيين: قم بتنفيذ التتبع الموزع (Distributed tracing) لتتبع طلب مستخدم واحد بسلاسة عبر جميع الخدمات المصغرة المنشورة.

---

## See Also

- [بنية المرونة الدفاعية (Resilience Architecture)](../../commercial-docs/14-technical)
- [معايير الأداء (Performance Benchmarks)](../../commercial-docs/14-technical)



---

# أدوات حتمية فائقة القوة

ضاعف إنتاجية الهندسة بشكل كبير. تقضي أداة SCRIPE CLI الخاصة بنا على احتكاك البنية المعمارية من خلال توليد طبولوجيا البنية النظيفة بدقة عند الطلب.

SCRIPE ليست مجرد إطار عمل للتطبيقات؛ بل هي مُضاعِف قدرات للمطورين على نطاق صناعي. تعمل أداة CLI المخصصة ومتعددة المنصات لدينا على إلغاء الأكواد النمطية (Boilerplate) بشكل دائم. من خلال ربط التبعيات المعقدة متعددة الطبقات بشكل فوري، ينتقل المهندسون فوراً من عمليات الربط المملة إلى تسليم ميزات الأعمال بقوة.

## المعجم التوليدي

| صيغة التنفيذ | مفهوم المؤسسة | مثال على الأمر |
| --- | --- | --- |
| Module | بناء سياق محدد (Bounded Context) كامل من البداية إلى النهاية بشكل فوري. | pnpm run cli module new HR |
| Entity | توليد كيانات (DDD Entities) وتكوينات سليمة برمجياً. | pnpm run cli entity new HR Employee |
| Command | إنشاء معالجات تغييرات (Create/Update/Delete) معزولة بنمط CQRS. | pnpm run cli command new HR CreateEmployee |
| Query | هندسة معالجات بحث CQRS محسنة للقراءة بشفافية. | pnpm run cli query new HR GetEmployees |
| Migration | تجميع ترحيلات قواعد البيانات المجردة (Migrations) عبر مزودين مختلفين بشكل مستقل. | pnpm run cli db migrations add HR Initial |
| Dev | تنفيذ البنية التحتية المصغرة والمحلية بالكامل عبر الحاويات. | pnpm run dev |

## محرك البناء الهيكلي الحتمي

القضاء على التدهور المعماري من المصدر. تنفذ أداة SCRIPE CLI بشكل حتمي عمليات بناء هيكلي معقدة ومتكاملة — بدايةً من تجميع كيانات Entity Framework المعزولة وصولاً إلى متاجر Next.js Zustand المكتوبة بدقة — في توافق مادي مطلق مع المبادئ الأولية الصارمة للتصميم المعماري النظيف.

### Step 1: 1. تحديد هدف النطاق

تزويد CLI بشكل صارم باسم السياق المحدد (Bounded Context). ستقوم فوراً بحساب الطبولوجيا الهيكلية متعددة الطبقات المطلوبة لاستضافة الميزة الجديدة.

### Step 2: 2. مرحلة تنفيذ Handlebars

يقيّم المحرك بشكل متسلسل 66 تخطيطاً مدمجاً لـ Handlebars. يقوم بتحليل مساحات الأسماء، وارتباطات الكيانات، وهياكل شجرة مكونات React ديناميكياً دون تدخل بشري.

### Step 3: 3. ربط التبعيات المطلق

يتم تسجيل كل مستودع C# ومخطط TypeScript Zod تم إنشاؤه بشكل مستقل داخل حاويات حقن التبعية (DI) العامة، مما يقضي تماماً على الانحراف في التكوين واستثناءات (NullReference) أثناء وقت التشغيل.

### Step 4: 4. الجاهزية الفورية للنشر

في غضون 0.8 ثانية، ينتهي CLI من العمل. أصبح السياق المحدد مكتملاً، ومُجَمَّعاً، ومؤمناً بنشاط. يمكن لمهندسيك البدء فوراً في كتابة منطق الأعمال الخام.

<!-- Continuous Deterministic Delivery (CDD) -->
```bash
$ pnpm run cli module new EnterpriseBilling

[SYS] Booting Deterministic Scaffolding Engine...
[SYS] Compiling 66 Handlebars Execution Matrices...

✓ Created Domain Layer [EnterpriseBilling.Domain]
  → Aggregates/BillingAccount.cs
  → ValueObjects/Currency.cs
  → Events/InvoiceGeneratedDomainEvent.cs
  
✓ Created Application Layer [EnterpriseBilling.Application]
  → Commands/GenerateInvoice/GenerateInvoiceCommand.cs
  → Commands/GenerateInvoice/GenerateInvoiceValidator.cs (FluentValidation)
  → Queries/GetAccountLedger/GetAccountLedgerQuery.cs
  
✓ Created Infrastructure Layer [EnterpriseBilling.Infrastructure]
  → Persistence/BillingAccountConfiguration.cs (EF Core)
  → Persistence/BillingAccountRepository.cs
  → Security/BillingPermissionSeeder.cs (RBAC Injection)

✓ Created Presentation Layer [EnterpriseBilling.Presentation]
  → Controllers/BillingController.cs (JWT Secured)
  
✓ Created Next.js Frontend [EnterpriseBilling.UI]
  → domain/entities/BillingAccount.ts (Zod Schema)
  → presentation/viewmodels/useBillingViewModel.ts (TanStack Query)
  → presentation/views/BillingDashboardView.tsx (Tailwind UI)
  
[VERIFY] Mathematical Clean Architecture Conformance: PASSED
[READY] Successfully generated 18 immutable artifacts in 0.8s.
```

## كمال معماري مثبت

| الحدود المعمارية | الطبولوجيا المولدة | القطع الأثرية الوظيفية المضمنة |
| --- | --- | --- |
| محرك النطاق (Domain) | ملفان أساسيان | فئة كيان غنية، واجهة مواصفات مستودع (Repository) محايدة. |
| مسار التطبيق (Application) | 4 ملفات للمسار | أمر الإنشاء + المعالج، استعلام القائمة + المعالج، تحقق صارم من الصحة (Fluent Validation). |
| طبقة البنية التحتية (Infrastructure) | 4 ملفات ملموسة | تنفيذ المستودع، تعيينات EF Core، حلول حقن التبعية (DI)، وبذر الصلاحيات. |
| واجهة العرض (Presentation) | 5 ملفات معيارية | مخطط Zod، تكامل TanStack Query، العرض (View)، منسق ViewModel، وسجل حقن التبعية. |
| توجيه الاتصال | نقطة إدخال واحدة | تخطيط Next.js App Router وموصل البيانات الديناميكي. |

## قابلية توسيع القوالب غير المقيدة

ترفض SCRIPE بشكل قاطع قيود التوليد الصارمة. يتم تشغيل المخطط الداخلي بالكامل بواسطة 66 قالب Handlebars قابلة للتكوين بعمق، مما يتيح لكبار المهندسين تجاوز سلوك العرض على مستوى دقيق. كل بايت يتم إنشاؤه يخضع لسيطرتك الكاملة.

- 66 ملف Handlebars مستقلاً تملي التخطيطات النحوية الدقيقة.
- يفرض البنية النظيفة رياضياً، ويقضي فعلياً على انحراف المطورين.
- يلغي العبء المعرفي لكتابة الأكواد النمطية (Boilerplate) بالكامل.
- يتم حقن نقاط النهاية REST بتشفير صارم يعتمد على المستأجر فوراً.
- تحكم دقيق عبر مخططات scripe.config.json الصارمة.

---

## See Also

- [البنية النظيفة (Clean Architecture)](../../commercial-docs/15-developer)
- [تصميم وبنية واجهة برمجة التطبيقات](../../commercial-docs/15-developer)



---

# البنية النظيفة (Clean Architecture)

استكشاف عميق للتبعيات المعزولة رياضياً، وأساسيات التصميم الموجه للمجال (DDD)، وأنماط SOLID التي تشغل محرك SCRIPE الأساسي.

قم بتحويل فوضى التبعيات إلى وضوح تنظيمي عميق. يمنع تنفيذ البنية النظيفة في SCRIPE مادياً التدهور الهيكلي، ويضمن بقاء الكود البرمجي الأصلي نقياً وقابلاً للقراءة وقابلاً للتوسع بشكل غير محدود على مدار عقود من التطوير المستمر.

## التقسيم المعماري الصارم للطبقات

| الطبقة | المسؤولية | التبعيات |
| --- | --- | --- |
| النطاق (Domain) | الكيانات، كائنات القيمة، أحداث النطاق، المواصفات | لا شيء (C# نقية) |
| التطبيق (Application) | الأوامر، الاستعلامات، أدوات التحقق، السلوكيات | النطاق فقط |
| البنية التحتية (Infrastructure) | المستودعات، EF Core، الخدمات الخارجية | النطاق + التطبيق |
| العرض (Presentation) | المتحكمات (Controllers)، البرمجيات الوسيطة، نقاط نهاية API | التطبيق |

## عمليات CQRS عالية الأداء

تحطيم اختناقات المعاملات (Transactional bottlenecks). من خلال فصل مسؤوليات الأوامر (الكتابة) والاستعلامات (القراءة) عبر مسار AstraFlow mediator، تتيح لك SCRIPE القياس المستقل والتخزين المؤقت وتحسين تدفقات إدخال البيانات الضخمة دون التأثير على سرعة استجابة القراءة (أقل من ثانية).

| المكون | الغرض | مثال |
| --- | --- | --- |
| الأمر (Command) | عملية كتابة (إنشاء، تحديث، حذف) | CreateUserCommand |
| الاستعلام (Query) | عملية قراءة (قائمة، تفاصيل، بحث) | GetUsersQuery |
| المعالج (Handler) | تنفيذ منطق الأعمال | CreateUserCommandHandler |
| أداة التحقق (Validator) | التحقق من صحة المدخلات (FluentValidation) | CreateUserValidator |
| السلوك (Behavior) | العمليات المشتركة (تسجيل، تحقق، تخزين مؤقت) | ValidationBehavior<T> |

## تصميم SOLID مثبت رياضياً

### layers المسؤولية الفردية

كل فئة تنسق عملية واحدة بالضبط، مما يقضي على الفئات الضخمة (God-classes) وتضارب الدمج بشكل دائم.

### zap مبدأ الفتح/الإغلاق

حقن ميزات مؤسسية جديدة باستمرار عبر الواجهات (Interfaces) دون تعديل المحرك الأساسي المُختبر في بيئات العمل.

### shield عكس التبعية (Dependency Inversion)

السياسة عالية المستوى تملي التفاصيل منخفضة المستوى. تخدم البنية التحتية نطاق الأعمال، وليس العكس.

### building فصل الواجهات (Interface Segregation)

عقود شديدة التركيز تضمن أن المكونات تعتمد فقط على الأساليب (Methods) الدقيقة التي تتطلبها للعمل.

## التكافؤ في التصميم الموجه للمجال (DDD)

سد الفجوة بين التنفيذ التقني واستراتيجية الأعمال. تضمن أساسيات DDD القوية لدينا — الكيانات الغنية (Rich Entities)، وكائنات القيمة (Value Objects)، وأحداث النطاق (Domain Events) — أن تعكس قاعدة التعليمات البرمجية الخاصة بك الواقع التشغيلي المعقد لمؤسستك، مما يجعل النظام مفهوماً فوراً لخبراء المجال والمهندسين على حد سواء.

## الحتمية في الواجهة الأمامية عبر SOLID

توسع SCRIPE الانضباط في الواجهة الخلفية (Backend) مباشرة في نظام React البيئي. من خلال الفصل الصارم بين العروض (Views) عديمة الحالة وسريعة التكرار، وبين نماذج العروض (ViewModels) الثقيلة بالمنطق، نضمن إمكانية التنبؤ المطلقة لواجهة المستخدم ونقضي بشكل دائم على سلوكيات العرض غير المنتظمة.

<!-- SOLID View/ViewModel Pattern -->
```typescript
// View — Pure UI (~60 lines, zero logic)
export function EmployeeListView() {
  const vm = useEmployeeListViewModel();
  return (
    <div>
      <FilterSection {...vm.filters} />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView crud={vm.table} columns={vm.columns} />
    </div>
  );
}

// ViewModel — All Logic (composing section ViewModels)
export function useEmployeeListViewModel() {
  const filters = useFilterViewModel();
  const statistics = useStatisticsViewModel();
  const table = useCrudViewModel(config);
  const columns = [...]; // Defined here, not in View
  return { filters, statistics, table, columns };
}
```

## العائد الاستثماري (ROI) الهائل للتصميم النظيف

| الفائدة | الأثر |
| --- | --- |
| قابلية الاختبار | كل طبقة قابلة للاختبار بمعزل، يمكن تحقيق تغطية تصل إلى +80% |
| قابلية الصيانة | لا تمتد التغييرات في إحدى الطبقات إلى الطبقات الأخرى |
| قابلية التوسع | سهولة استخراج الوحدات النمطية إلى خدمات مصغرة |
| إعداد الموظفين الجدد (Onboarding) | يفهم المطورون الجدد الهيكل على الفور |
| المرونة | تبديل قاعدة البيانات، أو إطار العمل، أو واجهة المستخدم بشكل مستقل |

---

## See Also

- [أدوات حتمية فائقة القوة](../../commercial-docs/15-developer)
- [تصميم وبنية واجهة برمجة التطبيقات](../../commercial-docs/15-developer)



---

# تصميم وبنية واجهة برمجة التطبيقات

اكتشف مبادئ تصميم واجهات برمجة التطبيقات (RESTful) الصارمة، وإدارة الإصدارات الدقيقة، والاصطلاحات المتوقعة التي تشغل منصة SCRIPE.

تم تصميم واجهة برمجة تطبيقات SCRIPE من أجل التوسع والموثوقية. بدءاً من اصطلاحات التسمية المتسقة إلى التقسيم الموحد للصفحات وتفاصيل مشكلات RFC 7807 لمعالجة الأخطاء، تضمن بنيتنا عديمة الحالة (Stateless) تكاملاً سلساً للمستهلكين النهائيين.

## الاصطلاحات المؤسسية

| Convention | Pattern | Example |
| --- | --- | --- |
| Resource naming | Plural nouns | /api/employees, /api/tenants |
| HTTP methods | Standard CRUD mapping | GET=Read, POST=Create, PUT=Update, DELETE=Remove |
| Pagination | page + pageSize query params | /api/employees?page=1&pageSize=20 |
| Filtering | Query parameters | /api/employees?department=eng&status=active |
| Sorting | orderBy query param | /api/employees?orderBy=name:asc |
| Search | search query param | /api/employees?search=john |
| Versioning | URL prefix (future) | /api/v1/employees |
| Nesting | Sub-resources | /api/tenants/{id}/users |

## نمط النتائج المتوقع

تقضي منصة SCRIPE على فوضى (try-catch) من خلال نمط نتائج موحد (Result Pattern). كل استجابة من واجهة برمجة التطبيقات مكتوبة بدقة ويمكن التنبؤ بها برمجياً، مما يضمن تلقي المستهلكين لرموز حالة HTTP القياسية التي تغلف بنية استجابة JSON متطابقة بغض النظر عن الوحدة التي يتم الوصول إليها.

<!-- Result Pattern — No Exceptions for Business Errors -->
```csharp
// Every handler returns Result<T>
public async Task<Result<EmployeeDto>> Handle(CreateEmployeeCommand cmd)
{
    // Validation happens in pipeline behavior (FluentValidation)
    
    var employee = Employee.Create(cmd.Name, cmd.Email);
    await _repository.AddAsync(employee);
    await _unitOfWork.SaveChangesAsync();
    
    return Result<EmployeeDto>.Success(_mapper.Map(employee));
}

// Controller auto-maps Result to HTTP response
// Result.Success → 200 OK
// Result.Failure → 400 Bad Request  
// Result.NotFound → 404 Not Found
// Result.Forbidden → 403 Forbidden
```

## رموز الحالة الدلالية

| Status Code | Meaning | When Used |
| --- | --- | --- |
| 200 OK | Success | GET, PUT, PATCH operations |
| 201 Created | Resource created | POST operations |
| 204 No Content | Success, no body | DELETE operations |
| 400 Bad Request | Validation error | Invalid input data |
| 401 Unauthorized | Not authenticated | Missing or invalid JWT |
| 403 Forbidden | Not authorized | Insufficient permissions |
| 404 Not Found | Resource missing | Non-existent entity |
| 409 Conflict | Duplicate resource | Unique constraint violation |
| 429 Too Many Requests | Rate limited | Exceeds rate limit |
| 500 Internal Error | Server error | Unhandled exceptions |

## معالجة الأخطاء الموحدة

<!-- Consistent Error Response Format -->
```json
{
  "isSuccess": false,
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Email is already in use" },
    { "field": "name", "message": "Name must be at least 2 characters" }
  ],
  "traceId": "abc-123-def"
}
```

## مسار طلبات قوي

تستخدم دورة حياة طلبات واجهة برمجة التطبيقات مكتبة AstraFlow mediator المحسنة بالكامل. ترث كل نقطة نهاية (Endpoint) تلقائياً عمليات التحقق من الصحة، وتتبع الأداء، والتخزين المؤقت، وتسجيل التدقيق قبل تنفيذ سطر واحد من منطق الأعمال.

1. Request received → Controller forwards to AstraFlow mediator via .Send()
2. LoggingBehavior → In-process request logging & timing start
3. ValidationBehavior → FluentValidation runs before handler
4. FeatureCheckBehavior → Tenant edition feature/quota checks
5. CachingBehavior → Redis query caching lookup
6. Handler execution → Business logic runs
7. Response mapped → Result<T> → HTTP status code

## واجهة Swagger التفاعلية

استكشف وثائق Swagger/OpenAPI 3.0 الحية للتفاعل الفوري مع أكثر من 400 نقطة نهاية مُعدة مسبقاً. نقوم بإنشاء مواصفات OpenAPI دقيقة، مما يتيح إنشاء حزم SDK بسلاسة لمنصات الويب والأجهزة المحمولة.

---

## See Also

- [البنية النظيفة (Clean Architecture)](../../commercial-docs/15-developer)
- [سطح واجهة برمجة التطبيقات (RESTful Surface)](../../commercial-docs/16-integration)



---

# أتمتة المرونة والاختبار

تحليل عميق لهرم اختبار SCRIPE: تأكيدات وحدة CQRS فائقة السرعة، تكامل قواعد بيانات Docker العابرة، وأتمتة واجهة المستخدم التي لا ترحم عبر Playwright.

يكلف الخطأ المؤسسي المتتالي مئات الآلاف من الدولارات في شكل تعطل واسع النطاق. تفرض SCRIPE استراتيجية اختبار رياضية قاسية ومحكمة تماماً. بدءاً من اختبارات المنطق المعزولة للبنية النظيفة إلى الأتمتة التدميرية للمتصفح (Headless)، يتم فحص واعتماد كل بايت من الكود البرمجي بقوة قبل دمجه.

## هرم اعتماد الكود المطبق (Stratified Pyramid)

### Step 1: محاكاة من النهاية إلى النهاية (E2E)

التحقق من الرحلة الكاملة (من واجهة المستخدم إلى قاعدة البيانات)

### Step 2: تكامل عابر (Ephemeral Integration)

نقاط نهاية واجهة برمجة التطبيقات و SQL المادي

### Step 3: منطق أعمال نقي

النطاق + طبقات التطبيق (Domain + Application)

### Step 4: تحليل الكود الثابت (Static Analysis)

التركيب النحوي، القواعد، والأنواع

## تنفيذ وحدة (Unit) معزول وفائق السرعة

من خلال الالتزام الصارم بمبادئ البنية النظيفة، يظل منطق الأعمال الخاص بـ SCRIPE معزولاً فيزيائياً عن سياقات HTTP ومخططات SQL. يمكن لفريقك الهندسي تنفيذ آلاف من مجموعات اختبار xUnit ضد المعالجات الأساسية وكيانات المجال على الفور في أجزاء من الألف من الثانية، مما يزيد من سرعة المطورين وثقة النشر.

<!-- Example Unit Test -->
```csharp
[Fact]
public async Task Authenticate_WithValidCredentials_ReturnsCryptographicTokenAndTriggersAudit()
{
    // Arrange
    var command = new AuthenticateTenantCommand("admin@enterprise.com", "S3cureP@ssword!");
    var handler = new AuthenticateTenantCommandHandler(
        _mockTenantRepository.Object, 
        _mockTokenGenerator.Object,
        _mockAuditLogger.Object
    );

    // Act
    var result = await handler.Handle(command, CancellationToken.None);

    // Assert
    result.IsSuccess.Should().BeTrue();
    result.Value.AccessToken.Should().NotBeNullOrWhiteSpace();
    
    // Mathematically certify that the Audit Trail was instantly invoked
    _mockAuditLogger.Verify(a => a.LogSecurityEventAsync(
        It.Is<SecurityEvent>(e => e.Type == SecurityEventType.TenantLoginSuccess)
    ), Times.Once);
}
```

## اختبار البنية التحتية العابرة (Ephemeral)

يؤدي تقليد (Mocking) قاعدة البيانات بشكل مفرط إلى إيجابيات كاذبة وخطيرة. تنشر SCRIPE حاويات Testcontainers لتوفير وتنفيذ وتدمير مثيلات (Instances) مادية حقيقية لـ PostgreSQL و Redis ديناميكياً خصيصاً لكل مجموعة اختبار. يضمن ذلك اختبار مخططات EF Core الخاصة بك ضد بنية تحتية حقيقية بدلاً من كائنات تقليدية هشة (Mocks) في الذاكرة.

- أداة WebApplicationFactory لاختبار مسار HTTP بشكل واقعي
- حاويات TestContainers لمثيلات (Instances) قواعد البيانات المؤقتة
- بذر (Seeding) بيانات الاختبار وتنظيفها تلقائياً
- تنفيذ اختبارات متوازية بقواعد بيانات معزولة
- محاكاة المصادقة باستخدام رموز JWT للاختبار

## أتمتة متصفح (E2E) قاسية من النهاية للنهاية

يجب ألا تعتمد اختبارات قبول المستخدم (UAT) على الخطأ البشري. نقوم بدمج Playwright لتشغيل مجموعات تنفيذ Chromium (Headless). تحاكي هذه المجموعات تفاعلات مستخدم ضخمة ومعقدة للغاية — وتنفيذ تدفقات إعداد متعددة المستأجرين بالكامل، والتحقق من صحة حالة مكونات React، والتأكد من بقاء واجهة المستخدم مرنة تماماً في ظل ظروف فوضوية وعنيفة قبل أن يلمسها فريق ضمان الجودة (QA) اليدوي.

## يقين الاختبار الرياضي

| نوع الاختبار | إطار العمل | هدف التغطية | تردد التشغيل (Run Frequency) |
| --- | --- | --- | --- |
| الوحدة (الواجهة الخلفية) | xUnit + FluentAssertions | النطاق + طبقات التطبيق | كل (Commit) |
| الوحدة (الواجهة الأمامية) | Vitest + Testing Library | نماذج العرض (ViewModels) + الأدوات (Utilities) | كل (Commit) |
| التكامل (Integration) | WebApplicationFactory | نقاط نهاية API + قاعدة البيانات | عند دمج (PRs) |
| E2E (من النهاية للنهاية) | Playwright | تدفقات المستخدم (User flows) الحرجة | ليلياً / قبل الإصدار |
| تحليل ثابت (Static) | ESLint + TypeScript + Roslyn | 100% من قاعدة الكود | كل عملية حفظ (Save) |
| الأداء | k6 / Artillery | اختبار الحمل (Load) لنقاط النهاية | قبل الإصدار |

## مسارات أمان وسلامة مستمرة

الاختبار بدون أتمتة مطلقة هو التزام محفوف بالمخاطر. يأتي المستودع المضمن مزوداً بشكل أصلي بمسار (CI) متوازٍ بشكل هائل عبر GitHub Actions / GitLab CI. فهو يحمي الفرع الرئيسي `main` بقوة، ويرفض فعلياً أي كود ينتهك حدود المجال، أو يفشل في التأكيدات (Assertions) الرياضية، أو يتسبب في تراجع (Regression).

### Step 1: 1. تهيئة بيئة عقيمة (Sterile Environment)

عزل بيئة التنفيذ بشكل مطلق. عند كل طلب سحب (Pull Request)، يحدد مسار CI بشكل حتمي سلاسل أدوات المترجم داخل حاوية Linux عقيمة ومغلقة بإحكام — مما يضمن التخلص التام من أعذار 'إنه يعمل على جهازي'.

### Step 2: 2. التحقق من المنطق النقي

تنفيذ حزمة xUnit فائقة السرعة باستخدام مستودعات (Repositories) مقلدة (Mocked) بذكاء. يضمن هذا أن منطق الأعمال في طبقة التطبيق (CQRS) يتم فحصه واعتماده في أجزاء من الثانية دون إنشاء اتصال فعلي بقاعدة بيانات.

### Step 3: 3. قياس التكامل العابر (Ephemeral Integration)

حقن قواعد بيانات Docker عابرة (Ephemeral) باستخدام Testcontainers. يضمن هذا أن استعلامات (LINQ) الخاصة بـ EF Core، وعوامل التصفية العامة، وترحيلات قاعدة البيانات الفعلية (Migrations) تُنفذ بشكل لا تشوبه شائبة ضد محركات SQL حقيقية قبل أن تدمر نفسها ذاتياً.

### Step 4: 4. أتمتة عبر المتصفحات (Cross-Browser Automation)

تشغيل مجموعات (Clusters) متصفح Playwright الضخمة. يعبث عمال Chromium (بدون واجهة - Headless) بواجهة Next.js المجمعة بلا هوادة، ويتفاعلون بقوة مع كل مكون من مكونات React للمصادقة بشكل قاطع على رحلة المستخدم من البداية إلى النهاية.

> [!TIP]
> توجيه معماري: لا تستهدف المقاييس التفاخرية. افرض خط أساس لتغطية الكود بنسبة 100% مطلقاً لكيانات المجال الأساسية (Domain Entities) ومعالجات (CQRS Handlers)، واستخدم مجموعات Playwright لتغطية سطح واجهة العرض (Presentation).

---

## See Also

- [البنية النظيفة (Clean Architecture)](../../commercial-docs/15-developer)
- [أتمتة CI/CD و DevOps](../../commercial-docs/16-integration)



---

# سطح واجهة برمجة التطبيقات (RESTful Surface)

واجهة برمجة تطبيقات RESTful نظيفة وموثقة بالكامل تتميز بتصفية ديناميكية (Dynamic filtering)، وتقسيم استناداً إلى المؤشر (Cursor-based pagination)، واستجابات HATEOAS الغنية.

الواجهة الخلفية ليست مجرد غلاف لقاعدة البيانات (Database wrapper)؛ إنها سطح HTTP مصنوع بدقة. تعرض SCRIPE واجهة برمجة تطبيقات RESTful أصلية تلتزم بصرامة بأفعال (Verbs) HTTP القياسية، ورموز الحالة، واصطلاحات الوسائط التشعبية (Hypermedia).

## طوبولوجيا متحكمات (Controllers) صارمة

| المتحكم (Controller) | نقاط النهاية (Endpoints) | الوصف |
| --- | --- | --- |
| AuthController | 8 | تسجيل الدخول، التسجيل، 2FA، إعادة تعيين كلمة المرور، الجلسات |
| UserController | 27 | CRUD، العمليات المجمعة، عمليات المؤسسات |
| RoleController | 12 | إدارة الأدوار، تعيين الأذونات |
| TenantController | 10 | دورة حياة المستأجر، الإعدادات، التنشيط |
| AuditController | 6 | الاستعلام عن سجل التدقيق، التصدير، البث |
| NotificationController | 5 | إشعارات الدفع (Push)، وضع علامة مقروء، التفضيلات |
| FileController | 4 | الرفع، التنزيل، الحذف، البيانات الوصفية |
| TemplateController | 5 | عمليات CRUD لقوالب البريد الإلكتروني/الرسائل، المعاينة |
| MenuController | 6 | إدارة القوائم الديناميكية، التجاوزات |
| SettingsController | 4 | إعدادات النظام، إعدادات المستأجر |
| DashboardController | 3 | بيانات KPI (مؤشرات الأداء)، بيانات المخططات، الملخصات |
| WebhookController | 5 | إدارة الاشتراكات، كتالوج الأحداث |
| RecycleBinController | 4 | العناصر المحذوفة بشكل ناعم، الاستعادة، الإفراغ التام |
| EditionsController | 11 | عمليات CRUD للإصدارات، الميزات، إدارة الإصدارات، النشر |
| FeaturesController | 5 | عمليات CRUD للميزات، أنواع القيم، ميزات النظام |
| SubscriptionsController | 12 | تعيين، ترقية، تخفيض، دورة الحياة، تحليل التأثير |
| TenantFeaturesController | 4 | تجاوزات لكل مستأجر، الميزات المحللة |

## حمولات بيانات موحدة ومتوقعة (Predictable Payloads)

لا مزيد من تحليل سلاسل الأخطاء العشوائية. كل استجابة لواجهة برمجة التطبيقات — سواء كانت ناجحة أو فشل كارثي — مغلفة بهيكل تفاصيل المشكلة الموحد الخاص بنا `Result<T>`، مما يضمن القدرة على التنبؤ المطلق للواجهة الأمامية ومستهلكي الطرف الثالث.

<!-- Standard API Response -->
```json
// Success response
{
  "succeeded": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error response
{
  "succeeded": false,
  "errors": ["Validation failed: Email is required"],
  "errorCode": "VALIDATION_ERROR"
}
```

## التقسيم باستخدام المؤشر والإزاحة (Cursor & Offset Pagination)

<!-- Paginated Response Format -->
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## تفويض تشفيري صارم

كل متحكم (Controller) مقفل افتراضياً. تستخدم SCRIPE التحقق القوي من رموز JWT المميزة، مما يتطلب أذونات دقيقة محددة ومطالبات مستأجر (Tenant claims) تم التحقق منها قبل إرجاع بايت واحد من JSON.

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## بوابات OpenAPI التفاعلية

نقوم بإنشاء وثائق Swagger (OpenAPI 3.0) شاملة ومشروحة بعمق مباشرة من الكود المصدري لـ C# في وقت التشغيل. يمكن للمطورين اختبار الحمولات (Payloads) المصادق عليها تفاعلياً مباشرة من متصفحهم لحظة إقلاع النظام.

- يتم إنشاؤه تلقائياً من سمات المتحكم (Attributes) ووثائق XML
- وضع (Try-it-out) لاختبار نقاط النهاية مباشرة
- دعم المصادقة عبر JWT في واجهة Swagger UI
- توثيق مخطط (Schema) الطلب/الاستجابة مع أمثلة
- مجمعة حسب المتحكم لتسهيل التنقل
- متاح على المسار /swagger في وضع التطوير (Development mode)

---

## See Also

- [إرسال Webhook بحجم ضخم](../../commercial-docs/16-integration)
- [تصميم وبنية واجهة برمجة التطبيقات](../../commercial-docs/15-developer)



---

# إرسال Webhook بحجم ضخم

مُرسل Webhook هائل المرونة، وغير متزامن، ومدفوع بالأحداث، يتيح مزامنة بيانات آمنة وفورية مع واجهات برمجة التطبيقات (APIs) الخارجية الضخمة.

يجب أن تتواصل أنظمة المؤسسات الحديثة. بدلاً من إجبار العملاء على إجراء استعلامات (Polling) متكررة وعنيفة على واجهة REST الخاصة بك، تتضمن SCRIPE مرسل Webhook خارجياً أصلياً وعالي الكفاءة. ادفع أحداث المجال الهامة على الفور إلى أي نظام خارجي بأمان عبر HTTPS.

## الأحداث المدعومة بالبث العالمي

| Event | Trigger | Payload |
| --- | --- | --- |
| user.created | New user registration | User details, tenant, role |
| user.updated | User profile change | Changed fields, before/after |
| user.deleted | User soft-deleted | User ID, tenant, timestamp |
| tenant.created | New tenant provisioned | Tenant settings, parent |
| tenant.deactivated | Tenant suspended | Tenant ID, reason, timestamp |
|  | Permission assignment | Role, added/removed permissions |
| entity.created/updated/deleted | Any entity CRUD | Entity type, ID, changes |
|  | Failed login attempt | Email, IP, attempt count |

## توقيعات تشفيرية (HMAC)

يتم توقيع كل حمولة صادرة (Outbound) بأمان باستخدام توقيع (HMAC-SHA256) تم إنشاؤه من المفتاح السري للمستأجر. يمكن لتكاملات الجهات الخارجية أن تتحقق بشكل قاطع من أن الـ webhook قد نشأ من خوادم SCRIPE الخاصة بك وأن الحمولة لم يتم اعتراضها أو تعديلها عالمياً.

<!-- Webhook Delivery Security -->
```text
POST /your-webhook-endpoint HTTP/1.1
Content-Type: application/json
X-Webhook-Signature: sha256=abc123...
X-Webhook-Id: evt_abc123
X-Webhook-Timestamp: 2026-02-20T12:00:00Z

{
  "event": "user.created",
  "timestamp": "2026-02-20T12:00:00Z",
  "tenantId": "tenant_123",
  "data": { ... }
}

// Verify: HMAC-SHA256(secret, body) == X-Webhook-Signature
```

## تراجع أسي مستمر (Exponential Persistent Backoff)

إذا توقف خادم المشترك عن الاتصال، فلن تتجاهل SCRIPE الحمولة (Payload). باستخدام نمط الصندوق الصادر (Outbox) المستمر والذكي ذي التراجع الأسي، يتم إعادة المحاولة رياضياً (على سبيل المثال، 5 ثوانٍ، 1 دقيقة، 1 ساعة، 1 يوم) حتى يتم تأكيد الاستلام عبر حالة HTTP 2xx.

| Attempt | Delay | Timeout |
| --- | --- | --- |
| 1st | Immediate | 30 seconds |
| 2nd | 1 minute | 30 seconds |
| 3rd | 5 minutes | 30 seconds |
| 4th | 30 minutes | 30 seconds |
| 5th | 2 hours | 30 seconds |
| 6th (final) | 12 hours | 30 seconds |

## تدقيق جنائي للإرسال (Dispatch Auditing)

| Log Field | Description |
| --- | --- |
| Event ID | Unique identifier for the webhook delivery |
| Status | Pending, Delivered, Failed, Retrying |
| HTTP Status | Response code from your endpoint |
| Duration | Time taken for delivery (ms) |
| Attempt # | Current retry attempt number |
| Response Body | First 500 chars of response (for debugging) |

## إدارة الاشتراكات الديناميكية

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/webhooks` | [List subscriptions] | Required | `Webhooks.View` |
| `POST` | `/api/webhooks` | [Create subscription] | Required | `Webhooks.Create` |
| `PUT` | `/api/webhooks/{id}` | [Update subscription] | Required | `Webhooks.Update` |
| `DELETE` | `/api/webhooks/{id}` | [Delete subscription] | Required | `Webhooks.Delete` |
| `POST` | `/api/webhooks/{id}/test` | [Send test event] | Required | `Webhooks.View` |
| `GET` | `/api/webhooks/{id}/logs` | [View delivery logs] | Required | `Webhooks.View` |

---

## See Also

- [سطح واجهة برمجة التطبيقات (RESTful Surface)](../../commercial-docs/16-integration)
- [بنية تحتية مرنة للبريد الإلكتروني](../../commercial-docs/16-integration)



---

# بنية تحتية مرنة للبريد الإلكتروني

تسليم بريد إلكتروني للمعاملات غير متزامن وقائم على قوائم الانتظار (Queues) مع قوالب Scriban الغنية والقابلة للتخصيص.

يجب ألا تعيق اتصالات المعاملات (Transactional Communications) طلبات واجهة برمجة التطبيقات أبداً. تتضمن SCRIPE نظام إرسال قائم على قوائم الانتظار (Outbox-pattern) يستفيد من عمليات العمال (Workers) في الخلفية لضمان تسليم بريد إلكتروني سريع للغاية وموثوق عبر SMTP القياسي أو واجهات برمجة التطبيقات المباشرة (REST) مثل SendGrid و Mailgun.

## مسار المعاملات (Transactional Pipeline)

**Email Delivery Pipeline**

```mermaid
graph LR
    trigger["Business Event"]
    resolve(["Resolve Template"])
    render(["Scriban Render"])
    queue{{"Channel Queue"}}
    send(["SMTP / SendGrid"])
    retry["Retry on Failure"]
    trigger --> resolve
    resolve --> render
    render --> queue
    queue --> send
    send -->|"Failed"| retry
```

## مزودو نقل محايدون

| Provider | Configuration | Use Case |
| --- | --- | --- |
| SMTP | Host, port, credentials | Self-hosted, on-premise |
| SendGrid | API key | Cloud, high-volume delivery |
| Mailgun | API key + domain | Developer-friendly API |
| Amazon SES | Access key + region | AWS infrastructure |
| Custom | Implement IEmailSender | Any provider via adapter |

## قوالب Scriban الذكية

اكتب المنطق مباشرة داخل تخطيطات البريد الإلكتروني الخاص بك. باستخدام لغة قوالب Scriban فائقة السرعة، يمكنك تنفيذ كتل شرطية (if/else)، والتكرار عبر العناصر (Loops)، وتنسيق التواريخ بشكل مثالي دون تسريب منطق الأعمال إلى طبقة التطبيق الخاصة بك.

| Feature | Description |
| --- | --- |
| Scriban engine | Full Liquid-compatible templating with loops, conditions, filters |
| Bilingual | Arabic and English templates with automatic language detection |
| Placeholder validation | Schema-validated variables prevent runtime template errors |
| Live preview | WYSIWYG editor with real-time rendering in the admin panel |
| Version history | Track template changes with rollback capability |

## ميزات تسليم البريد المؤسسي

### zap إرساليات الخلفية (Background Dispatches)

تستجيب واجهات برمجة التطبيقات في أقل من 50 مللي ثانية، بينما يتم تفويض معالجات السلاسل النصية الثقيلة ومكالمات الشبكة الخارجية إلى خدمات الخلفية المستمرة.

### globe توجيه القوالب ثنائي اللغة

اكتشاف اللغات المحلية للمستأجرين تلقائياً وإرسال رسائل بريد إلكتروني HTML مخصصة بعمق باللغة العربية (RTL) أو الإنجليزية (LTR) من قوالب مصنفة بدقة.

### shield التراجع الأسي (Exponential Backoff)

التعامل بأناقة مع انقطاعات الشبكة المؤقتة أو حدود المعدل (Rate-limits) من المزودين الخارجيين مع سياسات إعادة المحاولة المرنة والمدمجة والقابلة للتكوين.

### bar-chart تتبع التدقيق والتسليم

سجل مُعرّف الإرسال، والطابع الزمني الدقيق، واستجابة المزود لكل بريد إلكتروني يتم إرساله، مما ينشئ مسار تدقيق لا يمكن إنكاره.

## تكوينات SMTP ديناميكية

<!-- Email Configuration -->
```json
{
  "EmailSettings": {
    "Provider": "smtp",
    "FromEmail": "no-reply@scripe.org",
    "FromName": "SCRIPE Platform",
    "Smtp": {
      "Host": "smtp.office365.com",
      "Port": 587,
      "EnableSsl": true
    },
    "RetryPolicy": {
      "MaxRetries": 3,
      "BackoffSeconds": [30, 120, 600]
    }
  }
}
```

---

## See Also

- [إرسال Webhook بحجم ضخم](../../commercial-docs/16-integration)
- [قوالب الرسائل الديناميكية](../../commercial-docs/12-enterprise)



---

# أتمتة CI/CD و DevOps

تكوينات مسارات تكامل وتسليم مستمر (CI/CD) جاهزة ومختبرة في بيئات العمل.

تقضي SCRIPE على متلازمة "إنها تعمل على جهازي". من اليوم الأول، تتلقى تعريفات مسارات CI/CD بمستوى المؤسسات التي تؤتمت الاختبار، وإنشاء الحاويات، والنشر على AWS، أو Azure، أو GCP، أو الخوادم المادية.

## سير العمل الآلي

**CI/CD Pipeline**

```mermaid
graph LR
    push["Git Push"]
    lint(["Lint + Type Check"])
    test(["Unit Tests"])
    build{{"Build"}}
    int(["Integration Tests"])
    deploy["Deploy"]
    push --> lint
    lint --> test
    test --> build
    build --> int
    int --> deploy
```

## تكافؤ بيئات العمل

| Environment | Trigger | Purpose | Database |
| --- | --- | --- | --- |
| Development | Every commit | Developer testing | SQLite / Local SQL |
| Staging | PR merge to develop | QA testing | Staging SQL Server |
| UAT | Manual trigger | User acceptance | UAT database |
| Production | Tag release | Live deployment | Production cluster |

## تكوين حاويات Docker متعددة المراحل

يتم تضمين ملفات Dockerfiles الجاهزة للإنتاج فور الإنشاء. فهي تتميز ببناءات Alpine Linux متعددة المراحل التي تقلل بشكل كبير من أسطح الهجوم وتولد حاويات صغيرة جداً وسريعة التشغيل.

<!-- Docker Deployment Commands -->
```bash
# Build and run with Docker Compose
docker-compose up -d

# Scale specific services
docker-compose up -d --scale hr-service=3

# Health check
curl http://localhost:5000/health/ready
```

## استضافة محايدة للمنصات

| Platform | Support Level | Notes |
| --- | --- | --- |
| Azure App Service | Full | Recommended for Azure shops |
| AWS ECS / Fargate | Full | Container-based deployment |
| IIS (Windows) | Full | Traditional Windows hosting |
| Linux (systemd) | Full | Direct Kestrel hosting |
| Docker / Kubernetes | Full | Container orchestration |
| On-Premise | Full | Air-gapped environments |

---

## See Also

- [معماريات النشر](../../commercial-docs/11-platform)
- [أتمتة المرونة والاختبار](../../commercial-docs/15-developer)



---

# الترخيص التجاري وعائد الاستثمار (ROI)

هياكل ترخيص شفافة وقابلة للتنبؤ وقابلة للتطوير مصممة للمؤسسين التقنيين والكيانات المؤسسية الضخمة على حد سواء.

على عكس نماذج SaaS التي تعاقب نموك بفواتير لكل مقعد، توفر SCRIPE إمكانية التنبؤ المالي المطلق. أنت تشتري حقوقاً دائمة للملكية الفكرية المعمارية الأساسية، مما يسمح لك بالبناء والتوسع بشكل لا نهائي.

## ملكية تشغيلية واستقلال عن التراخيص

أصبح إرسال طلبات الخلفية وتحويلات DTO في SCRIPE منفذًا بكود مملوك لـ SCRIPE. لا تعتمد إصدارات الإنتاج على مفاتيح Lucky Penny أو تحقق ترخيص وقت التشغيل لمسارات الوسيط أو التحويل.

| المجال | بديل مملوك لـ SCRIPE | الأثر في الإنتاج |
| --- | --- | --- |
| إرسال الطلبات | ScripeMediator مع مفوضات مخزنة وسلوكيات مرتبة | لا يوجد خطر مفتاح ترخيص وسيط خارجي أو تغيير سياسة حزمة |
| تحويل DTO | قواعد تحويل صريحة مع EncryptedIdMapper | أشكال استجابة قابلة للتدقيق ومعرفات مشفرة محفوظة |
| توليد CLI | القوالب تصدر مساحات أسماء وسيط SCRIPE وقواعد التحويل | الوحدات الجديدة لا تعيد إدخال الحزم المحذوفة |
| التشغيل | لا توجد فحوص اتصال خارجي في هذه المسارات الأساسية | نشر أكثر أمانًا في البيئات غير المتصلة والمعزولة والمؤسسية |

## مستويات النشر الاستراتيجية

اختر المستوى الدقيق الذي يتوافق مع مسارك الحالي ومقياس المؤسسة المتوقع.

| الترخيص | الوصف | يتضمن |
| --- | --- | --- |
| المطور (Developer) | مطور واحد، مشاريع غير محدودة | الكود المصدري، تحديثات لمدة عام، دعم المجتمع |
| الفريق (Team) | حتى 10 مطورين، مؤسسة واحدة | كل شيء في مستوى المطور + دعم البريد الإلكتروني ذي الأولوية |
| المؤسسة (Enterprise) | مطورون غير محدودين، مؤسسات غير محدودة | كل شيء في مستوى الفريق + اتفاقية مستوى خدمة (SLA) مخصصة، تدريب في الموقع |
| الشركات المصنعة (OEM) | إعادة التوزيع كجزء من منتجك | كل شيء في المؤسسة + حقوق العلامة البيضاء (White-label) |

## مقارنة مستويات الترخيص

| الميزة | المطور | الفريق | المؤسسة | OEM |
| --- | --- | --- | --- | --- |
| الوصول للكود المصدري | ✓ | ✓ | ✓ | ✓ |
| الاستخدام التجاري | ✓ | ✓ | ✓ | ✓ |
| التحديثات والتصحيحات | سنة واحدة | سنة واحدة | مدى الحياة | مدى الحياة |
| قنوات الدعم | المجتمع | البريد الإلكتروني (24س) | مخصص (4س) | SLA مخصص |
| تطوير مخصص | ✗ | ✗ | متاح | مشمول |
| حقوق العلامة البيضاء (White-label) | ✗ | ✗ | ✗ | ✓ |
| مساعدة في النشر | الوثائق فقط | جلسة واحدة | غير محدود | غير محدود |
| التدريب | الوثائق فقط | جلستان | في الموقع | برنامج مخصص |
| ضمان SLA | ✗ | 99.5% | 99.9% | 99.99% |
| حد المستأجرين | 3 | غير محدود | غير محدود | غير محدود |

## الملكية المطلقة للكود

أنت لا تستأجر SCRIPE؛ بل تمتلكها. تتلقى كود المصدر (Source code) الكامل وغير المُبهم لـ TypeScript و C#. لك مطلق الحرية قانونياً في التدقيق والتعديل والاشتقاق (Fork) ودمج إطار العمل مباشرة في عروض SaaS التجارية الخاصة بك.

- كود مصدري كامل للواجهة الخلفية (.NET 10) والأمامية (Next.js 16)
- بدون تشويش (Obfuscation)، بدون مكتبات مجمعة فقط
- سجل Git كامل لفهم قرارات التصميم
- حرية التعديل، التوسيع، والتخصيص لكل شيء
- لا توجد فحوصات ترخيص وقت التشغيل (Runtime) أو آليات (Phone-home)
- النشر في أي مكان بدون التبعية لخادم التراخيص

## التسليم المعماري المستمر

يتضمن كل ترخيص 12 شهراً كاملاً من الوصول المباشر إلى مستودع GitHub الخاص بنا. تتلقى تحسينات معمارية مستمرة، وإصلاحات أسبوعية للأخطاء، وترقيات ضخمة للإصدارات (على سبيل المثال، الترحيل إلى .NET 10) مجاناً تماماً خلال هذه الفترة.

| الإجراء | العملية | الجدول الزمني |
| --- | --- | --- |
| تجديد سنوي | تلقائي أو يدوي عبر البوابة | 30 يوماً قبل الانتهاء |
| ترقية المستوى | يتم تطبيق رصيد تناسبي | تفعيل فوري |
| إضافة مطورين | تعديل لكل مقعد | نفس يوم العمل |
| خصم الكميات | +25 مقعد | اتصل بالمبيعات للحصول على عرض سعر |

## شروط تجارية واضحة

- ترخيص احتياطي دائم للإصدار وقت انتهاء التجديد
- ضمان استرداد الأموال لمدة 30 يوماً على أول عملية شراء
- لا يوجد احتكار للمزود — أنت تمتلك بياناتك وتخصيصاتك
- حقوق النقل متاحة لعمليات استحواذ الشركات
- تتوفر خصومات تعليمية وللمنظمات غير الربحية

## تمييز الخطط المدعوم بالصلاحيات

تدعم وحدة الصلاحيات المدمجة في SCRIPE التمييز الفعلي للخطط خلف كل مستوى ترخيص. تُعرّف الإصدارات الميزات التي تتضمنها كل خطة، وتربط الاشتراكات المستأجرين بالخطط، وتتيح التجاوزات الصفقات المخصصة — ويتم تطبيق كل ذلك تلقائيًا على مستوى واجهة برمجة التطبيقات (API).

### layers تجميع الميزات بناءً على الإصدار

حدد خططًا مسماة (أساسية، احترافية، شركات) تجمع قيم الميزات المنطقية (Boolean) والرقمية (Numeric) والنصية (String). يحدد الإصدار الذي يشترك فيه كل مستأجر تلقائيًا صلاحيات وصوله إلى الميزات.

### refresh-cw دورة حياة الاشتراك الكاملة

تعيين وترقية وتخفيض وتعليق وتجديد اشتراكات المستأجرين مع تتبع كامل للتدقيق. يدعم الفترات التجريبية والإضافات وسلوك الانتهاء التلقائي.

### sliders تجاوزات لكل مستأجر

تخصيص قيم الميزات للمستأجرين الفرديين بغض النظر عن خطتهم. مثالي لصفقات الشركات، أو العروض الترويجية، أو الاختبارات التجريبية — مع سجلات تدقيق كاملة.

### git-branch التحكم في الإصدارات والنشر

قم بإنشاء نسخ من الإصدارات مع لقطات للميزات وانشرها عبر استراتيجيات النشر الفوري أو التدريجي (canary) أو المجدول دون مقاطعة المستأجرين الحاليين.

> [!TIP]
> تتكامل وحدة الصلاحيات مباشرة في خط أنابيب AstraFlow mediator — حيث يتم التحكم تلقائيًا في الأوامر التي تنفذ IRequireFeature بواسطة قيم الميزات المحللة للمستأجر. لا حاجة إلى برمجيات وسيطة (middleware) مخصصة.

> [!TIP]
> إجراء تنفيذي: إذا لم تكن متأكداً من المستوى الذي يتناسب مع خارطة الطريق الخاصة بك لمدة 3 سنوات، فاتصل بفريق هندسة المبيعات لدينا لإجراء تقييم مخصص للمخاطر المعمارية.

---

## See Also

- [تحليل تنفيذي للعائد على الاستثمار (ROI) والتكلفة الإجمالية للملكية (TCO)](../../commercial-docs/17-pricing)
- [اتفاقيات مستوى الخدمة (SLAs) للمؤسسات والدعم](../../commercial-docs/17-pricing)



---

# تحليل تنفيذي للعائد على الاستثمار (ROI) والتكلفة الإجمالية للملكية (TCO)

تحليل مالي جنائي يقارن التكلفة الإجمالية للملكية (TCO) لـ SCRIPE مقابل بناء بنية مؤسسية مكافئة بالكامل من الصفر.

ربما تكون البنية المعمارية للمؤسسات هي المخاطرة الأغلى التي سيتخذها أي مؤسس تقني. تقضي SCRIPE على هذه المخاطر تماماً، مما يضمن عائداً هائلاً ومثبتاً رياضياً على الاستثمار (ROI) قبل كتابة سطر واحد من منطق الأعمال.

## نفقات رأسمالية (CapEx) متوقعة

من خلال شراء ترخيص دائم (Perpetual license)، تتجنب التكلفة المتراكمة والعقابية لاشتراكات PaaS/SaaS التي تتصاعد بقوة مع نجاحك.

| المُكون | بناء من الصفر | مع SCRIPE | التوفير |
| --- | --- | --- | --- |
| المصادقة + RBAC | $50,000 - $80,000 | $0 (مشمول) | $50-80K |
| تعدد المستأجرين | $60,000 - $120,000 | $0 (مشمول) | $60-120K |
| نظام التدقيق | $30,000 - $50,000 | $0 (مشمول) | $30-50K |
| البنية التحتية للبريد الإلكتروني | $15,000 - $25,000 | $0 (مشمول) | $15-25K |
| الوقت الفعلي (WebSockets) | $20,000 - $40,000 | $0 (مشمول) | $20-40K |
| إدارة الملفات | $15,000 - $20,000 | $0 (مشمول) | $15-20K |
| التعريب (i18n) + RTL | $25,000 - $40,000 | $0 (مشمول) | $25-40K |
| إعداد CI/CD + DevOps | $10,000 - $20,000 | $0 (مشمول) | $10-20K |
| **إجمالي البنية التحتية** | **$225K - $395K** | **تكلفة الترخيص** | **$200K+** |

## وقت مُسرَّع للوصول إلى السوق

| المرحلة | بدون SCRIPE | مع SCRIPE |
| --- | --- | --- |
| البنية التحتية (المصادقة، المستأجرون، التدقيق) | 3-6 أشهر | 0 (اليوم الأول) |
| وحدة الأعمال الأولى | 1-2 شهر | 1-2 أسبوع |
| إطلاق المنتج الأولي (MVP) | 6-12 شهراً | 1-3 أشهر |
| جاهزية الإنتاج (Production readiness) | 12-18 شهراً | 3-6 أشهر |
| **الإجمالي حتى الإنتاج** | **12-18 شهراً** | **3-6 أشهر** |

## مُضاعِف عدد المهندسين (Headcount Multiplier)

تسمح SCRIPE لفريق رشيق مكون من 3 مهندسين بتقديم الإنتاجية، والاستقرار، وقابلية التوسع لقسم مؤسسي تقليدي يضم 15 شخصاً، مما يزيد من كفاءة عدد الموظفين.

| الدور | بدون SCRIPE | مع SCRIPE |
| --- | --- | --- |
| مطور واجهة خلفية أول (Senior) | 3-4 | 1-2 |
| مطور واجهة أمامية أول | 2-3 | 1-2 |
| مهندس DevOps | 1-2 | 0-1 |
| أخصائي أمان | 1 | 0 |
| مهندس معماري للبنية التحتية | 1 | 0 |
| **إجمالي حجم الفريق** | **8-11** | **2-5** |

## صيانة مخفضة بشكل كبير

| الفئة | التكلفة السنوية بدون | التكلفة السنوية مع | التوفير السنوي |
| --- | --- | --- | --- |
| تصحيحات الأمان والتحديثات | $30-50K | مشمول | $30-50K |
| صيانة البنية التحتية | $40-60K | الحد الأدنى | $35-55K |
| التحضير لتدقيق الامتثال | $20-40K | $5-10K | $15-30K |
| إعداد المطورين الجدد (Onboarding) | $10-20K لكل موظف | $2-5K لكل موظف | $8-15K لكل موظف |
| إصلاح الأخطاء (البنية التحتية) | $20-30K | مغطى بالدعم | $20-30K |

## أثر مالي مثبت

انتقل عميل مؤسسي مؤخراً إلى SCRIPE بعد 18 شهراً من المعاناة مع بنية تحتية كارثية مخصصة البناء. في غضون 30 يوماً، ألغوا تماماً النفقات العامة لخدمة المصادقة الخاصة بهم، وقللوا بشكل دائم النفقات التشغيلية (OpEx) للبنية التحتية بنسبة 60%، وأعادوا توجيه 4 مهندسين كبار مباشرة إلى التطوير الهجومي للميزات. تم تأمين جولة التمويل (Series B) اللاحقة الخاصة بهم بناءً بشكل كبير على قابلية التوسع اللانهائية التي يمكن إثباتها لأساسهم المعماري الجديد.

> [!TIP]
> نصيحة حول ROI: أعد توجيه آلاف الساعات الهندسية من البنية التحتية التأسيسية مباشرة إلى التطوير الحصري للميزات (Proprietary features) والتمايز في السوق.

---

## See Also

- [الترخيص التجاري وعائد الاستثمار (ROI)](../../commercial-docs/17-pricing)
- [مقاييس نجاح المنصة](../../commercial-docs/10-why-scripe)



---

# اتفاقيات مستوى الخدمة (SLAs) للمؤسسات والدعم

اتفاقيات مستوى خدمة (SLAs) مخصصة، مراجعات معمارية، ودعم هندسي ذي أولوية مُصمم خصيصاً لعملاء المؤسسات.

تتطلب برامج المؤسسات ضمانات مؤسسية. نحن نقدم مستويات دعم مخصصة ومتخصصة للغاية تضمن دعم أنظمتك الحرجة بشكل مباشر من قبل المهندسين المعماريين الذين قاموا ببنائها.

## مستويات الدعم الفني

حدد مستوى الدعم الفني الدقيق الذي يتوافق تماماً مع نموذج التهديد لنشرك وحجم مؤسستك.

| الميزة | المجتمع | القياسي (Standard) | المتميز (Premium) | المؤسسات (Enterprise) |
| --- | --- | --- | --- | --- |
| وقت الاستجابة | أفضل جهد ممكن | 24 ساعة | 4 ساعات | 1 ساعة |
| القناة | GitHub Issues | البريد الإلكتروني | Slack + بريد إلكتروني | قناة مخصصة |
| التغطية | الإثنين-الجمعة | الإثنين-الجمعة | الإثنين-السبت | 24/7 |
| إصلاح الأخطاء (Bug fixes) | الإصدار القادم | Hotfix | Hotfix | Hotfix + تصحيح |
| طلبات الميزات | قائمة الانتظار (Backlog) | ذات أولوية | مسار سريع | تطوير مخصص |
| التدريب | الوثائق فقط | جلستان | جلسات شهرية | برنامج مخصص |
| مساعدة في النشر | الوثائق فقط | جلسة واحدة | غير محدود | متاح في موقع العمل |
| مراجعة البنية المعمارية | ✗ | ✗ | ربع سنوية | شهرية |
| مهندس مخصص | ✗ | ✗ | ✗ | 1 موظف بدوام كامل |
| SLA مخصصة | ✗ | ✗ | متاح | مشمول |
| وصول للكود المصدري | مستودع عام | مستودع عام | كود كامل | كود كامل + أولوية |

## اتفاقيات مستوى الخدمة (SLAs) المُلزمة

نحن نقف خلف الكود البرمجي. تعتبر اتفاقيات SLA الخاصة بنا ملزمة تعاقدياً وتضمن بشكل قاطع سرعة استجابتنا للحواجز المعمارية (Blockers) الحرجة.

| الخطورة (Severity) | P1 (حرج) | P2 (كبير) | P3 (صغير) | P4 (منخفض) |
| --- | --- | --- | --- | --- |
| التعريف | النظام معطل، لا يوجد حل بديل | ميزة أساسية معطلة | يوجد حل بديل | تجميلي / تحسين |
| استجابة المؤسسة (Enterprise) | 1 ساعة | 4 ساعات | يوم عمل واحد | يوما عمل |
| استجابة Premium | 4 ساعات | 8 ساعات | يوما عمل | 5 أيام عمل |
| الاستجابة القياسية (Standard) | 24 ساعة | 48 ساعة | 5 أيام عمل | الإصدار القادم |
| مسار التصعيد | نائب رئيس الهندسة | قائد الفريق | قائمة انتظار الدعم | Backlog |

## مصفوفة التضمين القياسية (Inclusion Matrix)

### zap توجيه تصحيحات الطوارئ (Hotfixes)

تجاوز دورات الإصدار القياسية للحصول على تصحيحات أمان واستقرار فورية.

### terminal تصحيح أخطاء عن بُعد (Hands-On)

نشاركك شاشتك لتفكيك اختناقات التكامل المعقدة (Bottlenecks) جنائياً في الوقت الفعلي.

### book قاعدة معرفية واسعة

مخططات معمارية عميقة، ومسارات ترحيل معروفة، ودروس تعليمية محددة.

### users وصول عالمي لـ Discord و GitHub

تعاون مباشرة مع مئات من كبار مهندسي البرمجيات الذين يبنون على SCRIPE.

## الاحتضان والإعداد (Onboarding)

### Step 1: 1. دعم المجتمع

أسئلة معمارية عامة، يتم التعامل معها بشكل غير متزامن عبر قنوات المجتمع الموحدة.

### Step 2: 2. اتفاقية مستوى الخدمة الاحترافية (Professional SLA)

مسارات استجابة مضمونة خلال 24 ساعة مباشرة من الفريق الهندسي الأساسي.

### Step 3: 3. اتفاقية مستوى الخدمة للمؤسسات (Enterprise SLA)

توجيه طوارئ فوري، قنوات Slack مخصصة، ومهندسون معماريون أساسيون مُعينون.

### Step 4: 4. دعم متميز ومخصص (White-Glove Support)

احتضان في الموقع وتطوير وحدات مخصصة (Bespoke) متخصصة للغاية.

## مساعدة في الترحيل للإصدارات الرئيسية

قد يكون الانتقال إلى الإصدارات الرئيسية الجديدة من .NET أو Next.js محفوفاً بالمخاطر. تتضمن مستويات Professional و Enterprise ساعات مراجعة فنية مخصصة لضمان تنفيذ ترقيات الإصدار الرئيسي الخاصة بك بشكل لا تشوبه شائبة ودون فترة توقف (Downtime).

> [!TIP]
> تأكد من اختيار مؤسستك للمستوى الذي يتطابق مع الأهمية التشغيلية (Operational criticality) لنشرك.

---

## See Also

- [الترخيص التجاري وعائد الاستثمار (ROI)](../../commercial-docs/17-pricing)
- [التوثيق والتدريب التقني](../../commercial-docs/18-support)



---

# قدرات النظام البيئي للمؤسسات

وحدات الميزات المتميزة، واتفاقيات مستوى الخدمة (SLAs) المخصصة، والمساعدة المتميزة (White-glove) في الترحيل.

بينما تتمتع SCRIPE بقوة هائلة بشكل افتراضي، فإن المؤسسات الكبرى غالباً ما تتطلب خدمات متميزة. توفر باقة المؤسسات (Enterprise Tier) ساعات هندسية مخصصة، ودعماً متقدماً لقواعد البيانات، ووحدات أعمال متخصصة.

## هندسة مخصصة ومكرسة

هل لديك مطالب تنظيمية محددة للغاية؟ يمكن لفريق هندسة SCRIPE أن يعمل كامتداد لفريقك، لتقديم وحدات مصممة خصيصاً ومدمجة مباشرة في التسلسل الهرمي للمستأجرين لديك بسرعة.

### building هندسة الوحدات المخصصة

نقوم ببناء وتوثيق واختبار سياقات محددة (Bounded Contexts) ومخصصة بدقة لتناسب سير عملك الفريد.

### zap وصول أولوية لخارطة الطريق

تجاوز قائمة الانتظار. أرسل طلبات الميزات الحرجة التي يتم دمجها مباشرة في مستودعنا الأساسي بواسطة كبار مهندسينا.

### users احتضان معماري

دمج كبار المهندسين المعماريين لدينا داخل سير عمل مؤسستك لضمان أقصى سرعة في تبني التقنية.

### shield المساعدة في اختبارات الاختراق (Penetration Testing)

نتفاعل بشكل مباشر مع مدققي الأمان التابعين لجهات خارجية خاصتك لتصحيح الثغرات فوراً أو إثبات الإيجابيات الكاذبة أثناء عمليات التدقيق الفني.

## خدمات الترحيل المتميزة (White-Glove)

يعد الانتقال من نظام قديم أحادي البنية المرحلة الأكثر خطورة في التحديث. يوفر فريقنا نصوص ETLA (استخراج، تحويل، تحميل، تدقيق) تم اختبارها في المعارك ومساعدة يدوية في رسم خرائط البيانات.

| الخدمة | الوصف | المُسَلَّمات (Deliverables) |
| --- | --- | --- |
| الترحيل من الأنظمة القديمة | الترحيل من النظام الحالي إلى SCRIPE | نصوص ترحيل البيانات، خطة تشغيل متوازية |
| مراجعة البنية المعمارية | تقييم النظام الحالي، وتصميم الترحيل | وثيقة البنية المعمارية، تحليل المخاطر |
| ضبط الأداء | التحسين ليناسب عبء العمل المحدد الخاص بك | المعايير القياسية (Benchmarks)، توصيات التكوين |
| تقوية الأمان | تدابير أمنية إضافية تتجاوز الافتراضيات | تقرير الأمان، التنفيذ |
| تكاملات مخصصة | الاتصال بأنظمتك الحالية | محولات التكامل، التوثيق |
| تنظيف البيانات | تنظيف وتطبيع البيانات القديمة قبل الترحيل | تقرير جودة البيانات، نصوص التحويل |

## عمليات التكامل مع الأنظمة القديمة (Legacy Systems)

هل تحتاج إلى مزامنة البيانات مع Salesforce أو SAP أو نظام AS400 القديم؟ نحن نوفر محولات تكامل جاهزة للاستخدام ومرنة للغاية باستخدام Apache Kafka أو Azure Service Bus لسد الفجوة بسلاسة.

| التكامل | النوع | التعقيد |
| --- | --- | --- |
| نظام SAP ERP | مزامنة ثنائية الاتجاه | عالٍ |
| نظام Salesforce CRM | تكامل واجهة برمجة التطبيقات (API) | متوسط |
| LDAP / Active Directory | تسجيل الدخول الموحد (SSO) + مزامنة المستخدمين | متوسط |
| نظام ERP مخصص | محول ترحيل البيانات | عالٍ |
| أدوات ذكاء الأعمال (Power BI, Tableau) | موصل للقراءة فقط | منخفض |
| بوابات الدفع | معالجة المعاملات | متوسط |

## خارطة طريق التكامل

### Step 1: 1. الاكتشاف المعماري

تحديد الحدود المعمارية الدقيقة ومتطلبات الامتثال للبيانات الخاصة بالتكامل المخصص.

### Step 2: 2. وضع اللمسات الأخيرة على SLA

إنشاء اتفاقيات مستوى خدمة واضحة ووتيرة التسليم المتوقعة.

### Step 3: 3. نمذجة المجال (Domain Modeling)

تحسين نموذج المجال وتعريفات السياق المحدد بشكل تعاوني.

### Step 4: 4. التنفيذ الرشيق (Agile)

تنفيذ موازٍ جنباً إلى جنب مع فرقك الداخلية لتسريع وقت الوصول إلى السوق.

### Step 5: 5. بروتوكول التحول المرحلي (Phased Cutover)

اختبارات قبول المستخدم الصارمة وعمليات طرح الإنتاج المرحلية.

## تسعير شفاف للإضافات

يتم تحديد نطاق الإضافات المؤسسية بشكل فردي لضمان أقصى عائد على الاستثمار (ROI). تواصل مع فريقنا المعماري لحجز جلسة اكتشاف تقني شاملة.

| الإضافة | نموذج التسعير | النطاق النموذجي |
| --- | --- | --- |
| وحدة مخصصة | سعر ثابت | بناءً على تقييم التعقيد |
| الترحيل | الوقت والمواد | يُحدد النطاق خلال مرحلة الاكتشاف |
| التكامل | لكل موصل (Connector) | يعتمد على تعقيد النظام |
| التدريب | لكل جلسة / حزمة | جدولة مرنة |
| تدقيق الأمان | سعر ثابت | سنوي أو لمرة واحدة |

## الصلاحيات وإدارة الخطط

حوّل منصتك إلى قوة SaaS حقيقية مع وحدة الصلاحيات المدمجة في SCRIPE. قم بتعريف الإصدارات (الخطط)، وإدارة دورات حياة الاشتراكات، وتخصيص الوصول إلى الميزات لكل مستأجر — مع تطبيق كل ذلك تلقائيًا على مستوى خط أنابيب CQRS.

### layers نطاق إصدارات الموزعين

يمكن للمستأجرين الموزعين إنشاء إصدارات التجزئة الخاصة بهم للمستأجرين التابعين لهم، مما يتيح إدارة خطط العلامة البيضاء (white-label) مع عزل كامل عن الموزعين الآخرين.

### git-branch نشر الإصدارات المُنظمة

قم بإنشاء نسخ من الإصدارات مع لقطات للميزات (snapshots) ونشر التغييرات عبر استراتيجيات النشر الفوري، أو التدريجي (canary)، أو المجدول — دون إزعاج المستأجرين المشتركين الحاليين.

### sliders تجاوزات دقيقة لكل مستأجر

تخصيص قيم الميزات للمستأجرين الفرديين بغض النظر عن الخطة المشتركين فيها. مثالي لصفقات الشركات المخصصة، والعروض الترويجية، والاختبارات التجريبية.

### bar-chart تطبيق الحصص التلقائي

يتم تطبيق الميزات الرقمية المرتبطة بكيانات QuotaCounter تلقائيًا عبر خط أنابيب FeatureCheckBehavior. لا حاجة لفحوصات يدوية — يتم رفض الأوامر عند تجاوز الحصص (الكوتا).

### eye النطاق الإداري الواعي بالسياق

تتكيف صفحات الميزات والإصدارات والأذونات تلقائياً مع سياق المسؤول. يرى مسؤولو النظام الكتالوج الكامل مع عمليات CRUD؛ يرى مسؤولو المستأجرين بياناتهم الفعلية فقط؛ جلسات الغوص تحدد النطاق حسب المستأجر المُغاص فيه — كل ذلك مدفوع من الخادم وليس تصفية من جانب العميل.

### refresh-cw دورة حياة الاشتراك الكاملة

من التعيين إلى التجديد، التعليق، الاستئناف، التخفيض، والإلغاء — تُدار دورة حياة الاشتراك بالكامل مع مسارات تدقيق بمستوى مؤسسي. كل دورة فوترة تُنتج صفاً غير قابل للتغيير في قاعدة البيانات (نمط Stripe).

### file-text مسار تدقيق إيرادات غير قابل للتغيير

تُنشئ التجديدات صفوف اشتراك جديدة بدلاً من الكتابة فوق السجلات القائمة. كل دورة تحفظ التسعير الثابت، مما يجعل تحليل اتجاهات MRR والتدقيق المالي دقيقين.

### clock انتهاء العروض الترويجية الذكي

تُتتبع العروض الترويجية المحددة بوقت تلقائياً عبر PromotionExpiresAt. عند التجديد، تُزال العروض المنتهية — ويسري التسعير الجديد بسلاسة.

### shield حماية من حالات التسابق

طوابع التزامن التفاؤلي على كل اشتراك تمنع التصادمات بين العمليات المتوازية. سلامة بيانات بمستوى مؤسسي بدون عقوبات أداء.

### check-circle التحقق على مستوى خط الأنابيب

جميع أوامر الاشتراك الثمانية محمية بمدققات FluentValidation مع رسائل خطأ مترجمة بالكامل بالإنجليزية والعربية.

### link التكامل عبر الوحدات مع إدارة المسؤولين

أحداث دورة حياة الاشتراك تُتتابع تلقائياً إلى إدارة الهوية. عند تعليق اشتراك، يتم تعطيل جميع مسؤولي المستأجر بأمان. عند الاستئناف، يُعاد تفعيل المعطلين بسبب التعليق فقط.

> [!TIP]
> هل تحتاج إلى وظيفة إضافية غير مدرجة هنا؟ فريق حلول المؤسسات لدينا متاح لإنشاء نماذج أولية للتكاملات المتخصصة بسرعة.

---

## See Also

- [اتفاقيات مستوى الخدمة (SLAs) للمؤسسات والدعم](../../commercial-docs/17-pricing)
- [الترخيص التجاري وعائد الاستثمار (ROI)](../../commercial-docs/17-pricing)



---

# التوثيق والتدريب التقني

مخططات معمارية شاملة، ودروس تفاعلية، ومسارات تدريب مدمجة.

سرعة الاعتماد تحدد العائد على الاستثمار. توفر SCRIPE وثائق عالمية المستوى، ودروساً تعليمية قابلة للتنفيذ الفوري، ومسارات تدريب منظمة مصممة لنقل المطورين المبتدئين إلى مهندسي مؤسسات (Enterprise Architects) في جزء بسيط من الوقت.

## الكتاب المرجعي للبنية المعمارية

موقع التوثيق الخاص بنا ليس مجرد مرجع لواجهة برمجة التطبيقات. إنه يتميز بتعمقات في نظرية البنية النظيفة، وأنماط CQRS، وأدلة خطوة بخطوة لتوسيع المنصة. كل قرار معماري مدعوم بسجل قرارات (ADR) يمكن الوصول إليه علناً.

| Documentation Type | Coverage | Format |
| --- | --- | --- |
| Technical docs | 100+ pages, full architecture guide | Interactive web portal |
| API reference | All 400+ endpoints documented | Swagger/OpenAPI + web portal |
| Commercial docs | 40+ pages, platform overview | Interactive web portal |
| Inline code docs | JSDoc + XML comments on all public APIs | IDE tooltips |
| Architecture diagrams | Module dependencies, data flow, deployment | Mermaid + ASCII |
| Changelog | Every release documented with migration guides | Markdown |
| Video tutorials | Key workflows and setup guides | MP4 / YouTube |

## ندوات تدريبية للمؤسسات

### book شهادات ذاتية التعلم

قم باعتماد أعضاء فريقك كمهندسي SCRIPE معماريين عبر نظام إدارة التعلم الشامل عبر الإنترنت الخاص بنا.

### users مسارات بمدرب مباشر

شارك في ورش عمل معمارية عملية ومباشرة يقودها كبار مهندسي .NET و Next.js.

### building احتضان في موقع العمل (On-Site)

نرسل مهندسينا الخبراء إلى مقرك الرئيسي لتسريع أطر العمل (Sprints) المخصصة لمدة أسبوع.

### zap استشارات مخصصة

وظف فريق SCRIPE المعماري الأساسي للمراجعات المعمارية العميقة، وتطوير الوحدات المخصصة، وتصميم أنظمة عالية التوافر.

## مسارات كفاءة المطورين

| Track | Audience | Duration | Topics |
| --- | --- | --- | --- |
| Developer Essentials | Backend / Frontend devs | 2 days | Architecture, module creation, CQRS, testing |
| Admin Operations | System administrators | 1 day | Deployment, configuration, monitoring, backups |
| Security Deep Dive | Security engineers | 1 day | Auth pipeline, RBAC, audit, compliance |
| Business User | End users / managers | Half day | Navigation, reports, workflows |
| Architecture Workshop | Tech leads / architects | 1 day | Design patterns, scalability, microservice readiness |

## مسرعات الإعداد المنظمة (Onboarding)

### Step 1: المسار 1: الأسس المعمارية

يعين المطورون الكيانات (Entities)، والمستودعات، وعناصر واجهة المستخدم الدقيقة خلال أسبوعهم الأول عبر دروس فيديو ذاتية التعلم.

### Step 2: المسار 2: التطوير السريع لواجهة المستخدم

أتقن نمط SOLID View/ViewModel في الواجهة الأمامية لبناء واجهات معقدة ومدفوعة بالحالة (State-driven) بسرعة دون كود React المعقد (Spaghetti).

### Step 3: المسار 3: قابلية توسعة الخدمات المصغرة

تعلم كيفية إنشاء حدود تعتمد على الأحداث الموزعة بين السياقات المحددة (Bounded Contexts) باستخدام CAP و RabbitMQ.

### Step 4: المسار 4: مسارات DevOps والمؤسسات (CI/CD)

افهم كيفية تطبيق عمليات ترحيل الكيانات بأمان، وتنفيذ عمليات نشر الأزرق/الأخضر (Blue/Green)، وإدارة الترقيات بدون فترات توقف.

## قاعدة معرفية واسعة

استكشف آلاف المقالات المصنفة في قاعدة المعرفة والتي تغطي كل شيء بدءاً من تكوين إبطال ذاكرة التخزين المؤقت الموزعة إلى كتابة اختبارات تكامل معقدة باستخدام Testcontainers.

- Searchable FAQ database with 100+ common questions
- Troubleshooting guides for common deployment issues
- Best practices library for performance and security
- Community forum with expert moderation
- Monthly newsletter with tips and new features

---

## See Also

- [دليل نشر المؤسسات](../../commercial-docs/18-support)
- [اتفاقيات مستوى الخدمة (SLAs) للمؤسسات والدعم](../../commercial-docs/17-pricing)



---

# دليل نشر المؤسسات

من نسخ الكود (Clone) إلى بيئة الإنتاج. دليل الماستركلاس الشامل والمُفصّل لنشر البنية التأسيسية لمنصة SCRIPE.

الوقت حتى تحقيق القيمة (Time to value) هو المقياس الوحيد الذي يهم. يعمل هذا الدليل الشامل على تسريع فريقك الهندسي من سحب المستودع إلى التنفيذ الناجح لأول استدعاء لواجهة برمجة تطبيقات مصادق عليه ضد قاعدة بيانات محملة بالبيانات (Seeded) في أقل من 15 دقيقة.

## متطلبات النظام

| الأداة | الإصدار | الغرض |
| --- | --- | --- |
| .NET SDK | 10.0+ | تطوير الواجهة الخلفية |
| Node.js | 20 LTS+ | تطوير الواجهة الأمامية |
| Git | 2.40+ | التحكم في الإصدارات + الوحدات الفرعية |
| بيئة التطوير (IDE) | VS Code / Rider / VS 2022 | تحرير الكود وتصحيح الأخطاء |
| Docker (اختياري) | 24+ | التطوير والنشر عبر الحاويات |
| قاعدة البيانات | SQL Server / PostgreSQL / Oracle | استمرار البيانات (SQLite للتطوير) |

## البدء السريع في 15 دقيقة

### Step 1: 1. التحقق من سلسلة الأدوات (Toolchain)

تأكد من تثبيت وتوفر .NET 9 SDK، و Node.js 20+، ومحرك Docker المفضل لديك بشكل عام على جهاز التطوير الخاص بك.

### Step 2: 2. التمهيد الآلي (Automated Bootstrapping)

قم بتشغيل نص التهيئة الخاص بـ SCRIPE. سيقوم تلقائياً بتوفير شهادات تطوير محلية (Certificates)، وتنفيذ عمليات ترحيل (Migrations) أولية لـ EF Core، وبذر (Seed) مستأجر (SuperAdmin) الجذري.

### Step 3: 3. إطلاق الخدمات المتزامن

قم بتشغيل واجهة برمجة تطبيقات الواجهة الخلفية (Backend) وواجهة Next.js الأمامية بشكل متزامن باستخدام طبولوجيا Docker Compose المتوفرة أو ملفات الإطلاق الخاصة ببيئة التطوير (IDE).

### Step 4: 4. مصادقة التشفير (Cryptographic Authentication)

قم بالمصادقة (Authenticate) ضد واجهة Swagger UI أو مجموعة Postman باستخدام بيانات اعتماد SuperAdmin التي تم إنشاؤها للحصول على أول رمز JWT خاص بك.

### Step 5: 5. إنشاء الوحدة النمطية

استخدم أداة SCRIPE CLI لإنشاء أول وحدة أعمال مخصصة لك على الفور، مما يوسع البنية المعمارية الأساسية بسلاسة.

## البناء الهيكلي لأول سياق محدد لك (Bounded Context)

<!-- Create Your First Module -->
```bash
# 1. Use SCRIPE CLI to scaffold
scripe new-module --name "MyFirstModule"

# 2. Run both backend and frontend
scripe dev

# 3. Navigate to http://localhost:3000/my-first-module
# Your new module is ready with full CRUD!
```

## طبولوجيا الحل (Solution Topography)

<!-- Repository Structure -->
```text
SCRIPE/
├── SCRIPE-Backend/          # .NET 10 backend
│   ├── src/
│   │   ├── Core/            # Domain + Application layers
│   │   ├── Infrastructure/  # EF Core, external services
│   │   └── Presentation/    # Controllers, middleware
│   └── appsettings.json     # Configuration
│
├── SCRIPE-Frontend/         # Next.js 16 frontend
│   ├── src/
│   │   ├── core/            # Shared UI, providers, stores
│   │   ├── modules/         # Feature modules
│   │   └── app/             # Next.js routing
│   └── package.json
│
└── tools/scripe-cli/        # CLI scaffolding tool
```

## تهيئة بيئة العمل

| الحقل | القيمة |
| --- | --- |
| البريد الإلكتروني للمسؤول | admin@scripe.org |
| كلمة المرور | P@ssw0rd |
| المستأجر الافتراضي | مستأجر الجذر (Root Tenant) |
| رابط API | http://localhost:5000 |
| رابط الواجهة الأمامية | http://localhost:3000 |
| Swagger | http://localhost:5000/swagger |

> [!WARNING]
> مهم: لا تقم أبداً بإيداع (Commit) سلاسل الاتصال (Connection strings) الحساسة أو أسرار JWT في نظام التحكم في الإصدارات (Source control). استخدم دائماً Azure Key Vault، أو AWS Secrets Manager، أو HashiCorp Vault لعمليات نشر الإنتاج.

## الخطوات المعمارية التالية

1. قم بتكوين مزود قاعدة البيانات الخاص بك في appsettings.json
2. إعداد إعدادات البريد الإلكتروني لتسليم الإشعارات
3. قم بإنشاء المستأجر (Tenant) الأول الخاص بك عبر لوحة الإدارة
4. إضافة أدوار وصلاحيات مخصصة
5. قم ببناء وحدة أعمالك الأولى باستخدام CLI
6. استكشف الوثائق التقنية الكاملة للتعمق

---

## See Also

- [التوثيق والتدريب التقني](../../commercial-docs/18-support)
- [الأسئلة الشائعة (FAQ)](../../commercial-docs/18-support)



---

# الأسئلة الشائعة (FAQ)

الأسئلة الشائعة حول SCRIPE.

إجابات على الأسئلة الأكثر شيوعاً حول البنية المعمارية لمنصة SCRIPE، وتراخيصها، ونشرها، وقدراتها.

## عام

### ما هي منصة SCRIPE؟

SCRIPE هي منصة ERP معيارية بمستوى المؤسسات مبنية على .NET 9 و Next.js 15. توفر أساساً جاهزاً للإنتاج مع بنية نظيفة (Clean Architecture)، وتعدد المستأجرين (Multi-tenancy)، والتحكم في الوصول القائم على الأدوار (RBAC)، والقدرات في الوقت الفعلي، وكتالوج متنامي لوحدات الأعمال — كل ذلك من قاعدة كود واحدة تدعم النشر كبنية أحادية (Monolith)، وبوابة (Gateway)، وخدمات مصغرة (Microservices).

### لمن صُممت SCRIPE؟

تم تصميم SCRIPE لفرق التطوير والمنظمات التي تحتاج إلى إطلاق تطبيقات مؤسسية بسرعة دون التضحية بالجودة المعمارية. سواء كنت شركة ناشئة تبحث عن أساس قابل للتوسع، أو دار برمجيات تقدم مشاريع للعملاء، أو مؤسسة تقوم بتحديث الأنظمة القديمة، فإن SCRIPE تقضي على شهور من الأكواد النمطية (Boilerplate) التأسيسية حتى تتمكن من التركيز على منطق الأعمال.

### كيف تختلف SCRIPE عن منصات ERP الأخرى؟

على عكس أنظمة ERP التقليدية التي تقيدك في سير عمل صارم، تمنحك SCRIPE حق الوصول الكامل إلى الكود المصدري (Source code) مع مبادئ البنية النظيفة. تحصل على عزل حقيقي للوحدات النمطية (يمكن استخراج كل وحدة إلى خدمة مصغرة خاصة بها)، وتعدد مستأجرين مدمج مع عزل بيانات على مستوى الصف، و 4 مزودي قواعد بيانات، و 7 لغات (i18n) مع دعم كامل لاتجاه RTL، وميزات أمان مؤسسية مثل نموذج الأمان المكون من 8 طبقات — وكلها مصممة لتكون قابلة للتوسيع (Extended)، وليس فقط للتكوين (Configured).

### ما هي الصناعات المناسبة لـ SCRIPE؟

تم تصميم SCRIPE لتكون غير مقيدة بصناعة معينة. تتيح بنيتها المعيارية بناء حلول للرعاية الصحية، والتمويل، والتصنيع، والخدمات اللوجستية، والتعليم، والحكومة، وتجارة التجزئة، والعقارات، والمزيد. توفر المنصة الأساسية البنية التحتية المشتركة (المصادقة، المستأجرون، التدقيق، الصلاحيات)، بينما يمكن إضافة وحدات مخصصة للأعمال أو بناؤها خصيصاً باتباع الأنماط المعمول بها.

### كم من الوقت يستغرق البدء؟

يمكنك تشغيل SCRIPE محلياً في أقل من 15 دقيقة. انسخ (Clone) المستودع، وقم بتكوين اتصال قاعدة البيانات الخاصة بك (SQL Server، أو Oracle، أو PostgreSQL، أو SQLite)، وقم بتشغيل الترحيلات (Migrations)، وابدأ تشغيل خادم التطوير. تعمل أداة scripe-cli على تسريع التطوير بشكل أكبر عن طريق البناء الهيكلي لوحدات وكيانات وأكواد نمطية جديدة في ثوانٍ. معظم الفرق تصبح منتجة خلال اليوم الأول.

## تقني

### ما هي حزمة التكنولوجيا (Tech Stack) التي تستخدمها SCRIPE؟

الواجهة الخلفية (Backend) مبنية على ASP.NET Core (.NET 9) مع Entity Framework Core، و AstraFlow mediator (لنمط CQRS)، و FluentValidation. تستخدم الواجهة الأمامية (Frontend) Next.js 15 مع TypeScript، و TanStack Query، و Zustand، ونظام تصميم مخصص مبني على Radix UI. يتم تشغيل ميزات الوقت الفعلي (Real-time) بواسطة SignalR WebSockets، وتدعم المنصة النشر عبر حاويات Docker.

### هل يمكن أن تتوسع SCRIPE من البنية الأحادية إلى الخدمات المصغرة؟

نعم — هذا مبدأ تصميم أساسي. تستخدم SCRIPE حدوداً صارمة للوحدات النمطية مع عدم وجود استيراد عبر الوحدات (Cross-module imports). تتبع كل وحدة بنية نظيفة مع نطاق (Domain)، وبيانات، وطبقات عرض خاصة بها. يمكنك البدء كبنية أحادية (Monolith) للتبسيط، ثم الانتقال إلى طبولوجيا بوابة (Gateway) لفصل الواجهة الأمامية/الخلفية، واستخراج الوحدات الفردية لاحقاً إلى خدمات مصغرة مستقلة — كل ذلك دون إعادة صياغة التعليمات البرمجية الخاصة بك.

### ما هي قواعد البيانات المدعومة؟

تدعم SCRIPE ثلاثة مزودي قواعد بيانات من خلال Entity Framework Core: SQL Server و Oracle و PostgreSQL. يتطلب التبديل بين المزودين تغييراً في التكوين فقط. بالإضافة إلى ذلك، يتحكم إعداد Database.Mode في عزل قاعدة البيانات: وضع 'Single' يضع جميع جداول الوحدات في قاعدة بيانات مشتركة واحدة، بينما وضع 'Multi' (الافتراضي) يسمح لكل وحدة بامتلاك قاعدة بياناتها الخاصة مع سلاسل اتصال منفصلة وحتى مزودين مختلفين. لكل مزود مجموعة ترحيل خاصة به، وتتعامل المنصة مع خصائص كل مزود بشفافية تامة.

### هل يمكننا تخصيص وحدات SCRIPE وتوسيعها؟

بالتأكيد. تحصل على حق الوصول الكامل إلى الكود المصدري، وتتبع كل وحدة نمط SOLID View/ViewModel مع فصل واضح للاهتمامات. يمكنك تعديل الوحدات النمطية الحالية، أو توسيعها بميزات جديدة، أو بناء وحدات نمطية جديدة تماماً باستخدام أداة scripe-cli للبناء الهيكلي (Scaffolding). يضمن مبدأ الفتح/الإغلاق (Open/Closed) إمكانية توسيع السلوك من خلال التكوين (Composition) دون تعديل الإطار الأساسي.

### كيف تتعامل SCRIPE مع ترحيلات قواعد البيانات (Migrations) عبر مزودين مختلفين؟

يحتوي كل مزود قاعدة بيانات على مجلد ترحيل مخصص يديره EF Core. عند إضافة كيانات أو تعديلها، تقوم بإنشاء ترحيلات خاصة بالمزود تراعي أنواع بيانات كل قاعدة بيانات وقيودها. تتضمن المنصة أدوات ترحيل مساعدة، ويمكن لـ CLI تصميم ترحيلات لجميع المزودين المكونين في وقت واحد، مما يضمن التناسق عبر البيئات المختلفة.

| قاعدة البيانات | الحالة | ملاحظات |
| --- | --- | --- |
| Oracle | ✅ مدعومة بالكامل | الهدف الأساسي، جاهزة للإنتاج |
| PostgreSQL | ✅ مدعومة بالكامل | مزود EF Core كامل |
| SQL Server | ✅ مدعومة بالكامل | تكافؤ كامل في الميزات |
| MySQL | 🔄 قيد التخطيط | طلب من المجتمع، على خارطة الطريق |
| SQLite | ⚙️ للتطوير فقط | للتطوير المحلي والاختبار |

## الترخيص

### ما هي خيارات الترخيص المتاحة؟

تقدم SCRIPE مستويات ترخيص مرنة مصممة للتوسع مع مؤسستك. تشمل الخيارات ترخيص المبتدئين (Starter) للفرق الصغيرة والمشاريع الفردية، وترخيص المحترفين (Professional) للشركات النامية ذات الميزات المتقدمة، وترخيص المؤسسات (Enterprise) لعمليات نشر غير محدودة، ودعم ذي أولوية، واتفاقيات مستوى الخدمة (SLAs) المخصصة. تتضمن جميع التراخيص وصولاً كاملاً إلى الكود المصدري وحق استخدام SCRIPE في بيئة الإنتاج.

### هل يوجد نموذج تسعير لكل مقعد أو لكل مستخدم؟

لا. تستخدم SCRIPE نموذج ترخيص لكل مشروع (Per-project)، وليس لكل مقعد (Per-seat). هذا يعني أن فريق التطوير لديك والمستخدمين النهائيين غير محدودين. أنت تدفع مقابل مستوى الترخيص بناءً على الميزات ومستوى الدعم، وليس على عدد المطورين أو مستخدمي التطبيق. هذا يجعل SCRIPE فعالة للغاية من حيث التكلفة للمؤسسات ذات الفرق الكبيرة أو أعداد المستخدمين المرتفعة.

### هل يمكننا استخدام SCRIPE لمشاريع عملاء متعددة؟

يعتمد هذا على مستوى الترخيص الخاص بك. يغطي ترخيص المبتدئين (Starter) مشروعاً واحداً، بينما تدعم تراخيص المحترفين والمؤسسات عمليات نشر متعددة. توفر طبقة المؤسسات عمليات نشر غير محدودة للمشاريع، مما يجعلها مثالية لشركات البرمجيات وشركات الاستشارات التي تبني حلولاً لعملاء متعددين. يمكن تخصيص كل عملية نشر بشكل مستقل.

### هل توجد فترة تجريبية أو تقييمية؟

نعم. تقدم SCRIPE فترة تقييم مدتها 30 يوماً مع وصول كامل إلى ميزات المنصة والوثائق ودعم المجتمع. خلال الفترة التجريبية، يمكنك بناء إثبات المفهوم (PoC)، واستكشاف البنية المعمارية، وتقييم ما إذا كانت SCRIPE تناسب متطلباتك التقنية. لا يشترط إدخال بطاقة ائتمان لبدء التقييم.

### ما هو مسار الترقية بين مستويات الترخيص؟

يمكنك ترقية مستوى الترخيص الخاص بك في أي وقت عن طريق دفع الفرق بين مستواك الحالي والمستوى الجديد. الترقيات فورية — ستحصل على وصول إلى ميزات إضافية، وقنوات دعم، وحقوق نشر بمجرد معالجة الترقية. لا توجد عقوبات أو فترات احتجاز. يتم التعامل مع تخفيض مستوى الترخيص في وقت التجديد.

## الأمان

### كيف تتعامل SCRIPE مع متطلبات إقامة البيانات (Data Residency)؟

SCRIPE تُستضاف ذاتياً (Self-hosted)، مما يعني أنك تتحكم بالكامل في مكان تخزين بياناتك. يمكنك النشر على بنيتك التحتية الخاصة — محلياً (On-premises)، أو في المنطقة السحابية المفضلة لديك (AWS, Azure, GCP)، أو في مركز بيانات خاص. يدعم نظام تعدد المستأجرين (Multi-tenancy) التكوين لكل مستأجر، لذا يمكنك حتى استضافة مستأجرين مختلفين في مناطق مختلفة للامتثال لقوانين GDPR، أو HIPAA، أو قوانين سيادة البيانات المحلية.

### ما هي قدرات التدقيق التي توفرها SCRIPE؟

تلتقط SCRIPE أحداث التدقيق من 4 مصادر: سجلات طلبات HTTP (كل استدعاء API مع التوقيت ورموز الاستجابة)، وتتبع تغييرات الكيان (من غيّر ماذا، ومتى، مع لقطات قبل/بعد)، والأحداث الأمنية (محاولات تسجيل الدخول، وتغييرات كلمات المرور، وتعديلات الصلاحيات)، وسجلات عمليات الأعمال. جميع بيانات التدقيق قابلة للبث في الوقت الفعلي عبر SignalR، وقابلة للتصدير إلى CSV/Excel، وتدعم سياسات احتفاظ قابلة للتكوين.

### هل تدعم SCRIPE تسجيل الدخول الموحد (SSO) ومزودي الهوية الخارجيين؟

تتضمن SCRIPE نظام مصادقة مدمجاً يعتمد على JWT مع دعم المصادقة الثنائية (2FA)، وإدارة الجلسات، وسياسات كلمات المرور القابلة للتكوين. تم تصميم البنية المعمارية للتكامل مع مزودي الهوية الخارجيين (OAuth2، OIDC، SAML) من خلال البرمجيات الوسيطة (Middleware) القياسية للمصادقة في ASP.NET Core. يمكن لعملاء المؤسسات أيضاً التكامل مع Active Directory، أو Azure AD، أو Okta لتسجيل الدخول الموحد.

## الدعم

### كم مرة يتم تحديث SCRIPE؟

تتبع SCRIPE إيقاع إصدار منتظم مع تحديثات طفيفة كل أسبوعين إلى 4 أسابيع، وإصدارات إصدار رئيسية تتماشى مع دورات إصدار .NET و Next.js. يتضمن كل إصدار سجلات تغيير تفصيلية (Changelogs)، وأدلة ترحيل، وملاحظات التوافق مع الإصدارات السابقة. يتم إصدار تصحيحات الأمان حسب الحاجة، عادةً في غضون 48 ساعة من الكشف عن الثغرة الأمنية. يتلقى عملاء باقة المؤسسات وصولاً مبكراً إلى الإصدارات المرشحة (Release candidates).

### كيف تتعامل SCRIPE مع التغييرات الجذرية (Breaking changes)؟

يتم تقليل التغييرات الجذرية من خلال التزام SCRIPE بمبدأ الفتح/الإغلاق — تتم إضافة ميزات جديدة عن طريق التوسيع (Extension)، وليس التعديل. عندما تكون التغييرات الجذرية حتمية (مثل ترقيات إطار العمل الرئيسية)، يتم توثيقها بوضوح مع أدلة الترحيل خطوة بخطوة، ونصوص الترحيل الآلية حيثما أمكن، وفترة إهلاك (Deprecation period) لا تقل عن دورة إصدار رئيسية واحدة. يتلقى عملاء باقة المؤسسات مساعدة مخصصة للترحيل.

### هل يمكننا الحصول على مساعدة في الترحيل من نظام حالي؟

نعم. يتمتع حاملو تراخيص المحترفين والمؤسسات بإمكانية الوصول إلى خدمات استشارات الترحيل. يمكن لفريق SCRIPE المساعدة في تخطيط ترحيل البيانات، وتعيين المخططات (Schema mapping)، ونصوص ETL، واستراتيجيات التحول المرحلي (Phased cutover). لعمليات الترحيل المعقدة، يتوفر دعم هندسي مخصص لتسريع الانتقال وتقليل فترات التوقف. تتوفر أيضاً موارد المجتمع وأدلة الترحيل لعمليات الترحيل بالخدمة الذاتية.

> [!TIP]
> هل لديك سؤال غير مشمول هنا؟ تواصل مع فريقنا على support@scripe.dev أو انضم إلى مجتمع Discord للحصول على مساعدة في الوقت الفعلي.

---

## See Also

- [دليل نشر المؤسسات](../../commercial-docs/18-support)
- [خارطة الطريق الهندسية (Engineering Roadmap)](../../commercial-docs/18-support)



---

# خارطة الطريق الهندسية (Engineering Roadmap)

نظرة عامة شفافة على مبادراتنا المعمارية الاستراتيجية، ووحدات الميزات القادمة، والمعالم الهندسية الرئيسية.

SCRIPE تتطور باستمرار. خارطة طريقنا الهندسية عامة وقابلة للتنبؤ وتركز بقوة على إزالة الأكواد النمطية (Boilerplate) لفرق التطوير المؤسسية الضخمة.

## الحقبة الحالية

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## هندسة نشطة

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## الأفق القادم

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |
|  |  |  |

## إيقاع إصدار يمكن التنبؤ به

|  |  |  |
| --- | --- | --- |
|  |  |  |
|  |  |  |
|  |  |  |

## الرؤية المعمارية طويلة المدى

نحن لا نلاحق الموضات (Trends). تركز خارطة الطريق الخاصة بنا حصرياً على مضاعفة العائد الاستثماري (ROI) لشركائنا من المؤسسات عن طريق أتمتة التعقيد المعماري وتوسيع كتالوج مجالات الأعمال المبنية مسبقاً.

### zap توليد الوحدات المدعوم بالذكاء الاصطناعي (Gen-AI)

توليد سياقات محددة (Bounded Contexts) كاملة (Full-stack) بمجرد وصف المجال باللغة الطبيعية.

### globe مناطق متعددة نشطة-نشطة (Active-Active Multi-Region)

معماريات مدعومة أصلياً لطبولوجيا قواعد بيانات موزعة عالمياً وبدون عقد رئيسية (Masterless).

### layers بنية المكونات الإضافية الديناميكية (Plugin Architecture)

تحميل ملفات (C# DLLs) ومكونات React المُجمعة مسبقاً في وقت التشغيل (Runtime) دون إعادة تشغيل العملية المضيفة.

> [!TIP]
> هل لديك متطلب حاسم؟ يحدد حاملو تراخيص Enterprise أولويات المهام المتراكمة (Backlog) لدينا. تواصل مع الفريق المعماري.

---

## See Also

- [الأسئلة الشائعة (FAQ)](../../commercial-docs/18-support)
- [لماذا تختار SCRIPE؟](../../commercial-docs/10-why-scripe)



---

# وحدة الامتثال

أتمتة مدمجة للامتثال للائحة العامة لحماية البيانات (GDPR) وقانون CCPA وقانون PDPA — احمِ حقوق بيانات عملائك دون الحاجة لتوظيف فريق من المهندسين القانونيين.

تمنح وحدة الامتثال في SCRIPE كل مستأجر على منصتك امتثالاً لحماية البيانات بمستوى المؤسسات بشكل افتراضي. من المعالجة المؤتمتة لطلبات حقوق البيانات إلى التتبع في الوقت الفعلي للموافقة والتقارير الجاهزة للتدقيق، يظل عملاؤك متوافقين دون بناء أي شيء.

## 

### zap 



### shield-check 



### trash-2 





---

# الامتثال للائحة GDPR

كيف يساعد SCRIPE منصتك ومستأجريك في تلبية التزامات اللائحة العامة لحماية البيانات (GDPR) عبر جميع مجالات الامتثال الستة.

تنطبق اللائحة العامة لحماية البيانات (GDPR) على أي مؤسسة تعالج البيانات الشخصية لسكان الاتحاد الأوروبي/المنطقة الاقتصادية الأوروبية. تعالج وحدة الامتثال في SCRIPE جميع التزامات GDPR الرئيسية من خلال أدوات مدمجة، مما يقلل من أعباء الامتثال عليك وعلى مستأجريك.

## 

|  |  |
| --- | --- |
| Article 15: Right of Access |  |
| Article 17: Right to Erasure |  |
| Article 30: Records of Processing |  |



---

# طلبات حقوق البيانات

كيف يتعامل SCRIPE مع طلبات حقوق البيانات من البداية إلى النهاية، للحفاظ على توافق عملائك مع المواد 15-22 من اللائحة العامة لحماية البيانات (GDPR) وحقوق CCPA.

طلبات حقوق البيانات (DSRs) هي طلبات حقوق رسمية من الأفراد. بموجب اللائحة العامة لحماية البيانات (GDPR)، يجب على مسؤولي البيانات الرد في غضون 30 يوماً. يعمل SCRIPE على أتمتة سير عمل طلبات حقوق البيانات بالكامل — من التقديم والتعيين إلى التنفيذ — مع تتبع اتفاقية مستوى الخدمة (SLA).

## 





---

# العائد على استثمار الامتثال

دراسة الجدوى للامتثال المدمج — توفير التكاليف، وتقليل المخاطر، والميزة التنافسية.

الامتثال التنظيمي لم يعد اختيارياً — وبناؤه من الصفر مكلف للغاية. تحول وحدة الامتثال المدمجة في SCRIPE المتطلبات التنظيمية إلى ميزة تنافسية.

## توفير التكاليف

|  |  |
| --- | --- |
|  |  |
|  |  |



---

# نظرة عامة على الصلاحيات

محرك صلاحيات متكامل بمستوى المؤسسات، يحول منصتك إلى منتج SaaS متميز مع إدارة الإصدارات والاشتراكات والتحكم في الميزات لكل مستأجر.

توقف عن كتابة شروط التحقق من الخطط (hardcoding) داخل الكود الخاص بك. توفر وحدة الصلاحيات من SCRIPE محرك تحكم بالميزات (feature gating) متكامل على مستوى واجهة برمجة التطبيقات، يفرض تلقائيًا ما يمكن لكل مستأجر القيام به وما لا يمكنه فعله — بناءً على الإصدار المشترك فيه، والتجاوزات النشطة، وعدادات الحصص (الكوتا) في الوقت الفعلي.

## لماذا الصلاحيات المدمجة؟

تضيف معظم منصات SaaS علامات الميزات (feature flags) كفكرة متأخرة. تقوم SCRIPE بدمج الصلاحيات مباشرة في خط أنابيب CQRS عبر واجهة IRequireFeature، مما يعني أن كل أمر (command) يمكن التحكم فيه تلقائيًا دون كتابة سطر واحد من البرمجيات الوسيطة (middleware) المخصصة.

### layers الإصدارات (الخطط)

حزم ميزات مسماة مثل الأساسية، والاحترافية، والشركات، والتي تحدد ما تتضمنه كل خطة.

### refresh-cw دورة حياة الاشتراك

قم بتعيين وترقية وتخفيض وتعليق وتجديد اشتراكات المستأجرين مع سجلات تدقيق كاملة.

### key كتالوج الميزات

أنواع الميزات المنطقية والرقمية والنصية مع قيم افتراضية يتم حقنها من النظام وقابلية للتوسع مخصصة.

### sliders تجاوزات لكل مستأجر

قم بتخصيص أي قيمة ميزة لمستأجرين فرديين — وهو أمر مثالي لصفقات الشركات أو وصول الإصدارات التجريبية (Beta).

### bar-chart تطبيق الحصص (الكوتا)

يتم تطبيق الميزات الرقمية المرتبطة بكيانات QuotaCounter تلقائيًا على مستوى خط الأنابيب.

### git-branch التحكم في الإصدارات والنشر

قم بنشر تغييرات الإصدار عبر استراتيجيات النشر الفوري، أو التدريجي (canary)، أو المجدول.

## كيف يعمل

كل أمر API ينفذ IRequireFeature يتم اعتراضه بواسطة خط أنابيب FeatureCheckBehavior. يحلل النظام قيم الميزات الفعلية للمستأجر (التجاوزات → الإصدار → القيم الافتراضية) ويسمح بالتنفيذ أو يعيد استجابة واضحة تفيد بأن 'الميزة معطلة'.

**Entitlements Resolution Flow**

```mermaid
graph LR
    req["API Request"]
    pipe(["AstraFlow Mediator Pipeline"])
    check(["IRequireFeature Check"])
    resolve{{"Resolve Tenant Features"}}
    allow(["Execute ✓"])
    deny["Feature Disabled ✗"]
    req --> pipe
    pipe --> check
    check --> resolve
    resolve -->|"Allowed"| allow
    resolve -->|"Blocked"| deny
```

## أولوية التحليل

عندما يقوم النظام بتحليل قيمة ميزة لمستأجر، فإنه يتحقق من المصادر بترتيب أولوية صارم. المصدر الأول الذي يوفر قيمة هو الفائز.

| الأولوية | المصدر | حالة الاستخدام |
| --- | --- | --- |
| 1 (الأعلى) | تجاوز المستأجر (Tenant Override) | صفقات الشركات المخصصة، العروض الترويجية، الاختبارات التجريبية |
| 2 | اشتراك نشط → إصدار | الوصول القياسي للميزات بناءً على الخطة |
| 3 | اشتراكات إضافية (Add-ons) | حزم ميزات اختيارية يتم شراؤها بشكل منفصل |
| 4 (الأدنى) | القيمة الافتراضية للميزة | خيار احتياطي (Fallback) عندما لا ينطبق أي مصدر آخر |

## قيمة الأعمال

| التحدي | بدون SCRIPE | مع صلاحيات SCRIPE |
| --- | --- | --- |
| تمييز الخطط | شروط if/else مبرمجة يدويًا ومبعثرة في كل مكان | تحكم تلقائي لكل إصدار على مستوى خط الأنابيب |
| صفقات الشركات المخصصة | نشر كود برمجي لكل حالة خاصة | تجاوزات للمستأجر عبر واجهة برمجة التطبيقات في ثوانٍ |
| حدود الاستخدام | عد وتحقق يدوي | تطبيق تلقائي لـ QuotaCounter |
| تغييرات الخطة | ترحيل قواعد بيانات محفوف بالمخاطر | ترقية/تخفيض في الوقت الفعلي مع تحليل التأثير |
| طرح الميزات الجديدة | نشر واسع النطاق يعرض جميع المستأجرين للخطر | استراتيجيات نشر تدريجية (Canary) ومجدولة |

> [!TIP]
> وحدة الصلاحيات مدمجة بالكامل في خط أنابيب AstraFlow mediator. يتم التحكم تلقائيًا في الأوامر التي تنفذ IRequireFeature — لتظل منطق أعمالك نظيفة ومركزة.

---

## See Also

- [الإصدارات والخطط](../../commercial-docs/19-modules/entitlements)
- [إدارة الميزات (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [الترخيص التجاري وعائد الاستثمار (ROI)](../../commercial-docs/17-pricing)



---

# ربط Stripe والعمولات

وثائق مفصلة لتأهيل المستأجرين، والحسابات المخصصة، وتقسيم المدفوعات، وإدارة عمولات المنصة.

حقق أرباحاً من معاملات منصتك فوراً باستخدام بوابة تقسيم المدفوعات وجمع العمولات المدمجة المدعومة بـ Stripe Connect.

## لماذا تقسيم المدفوعات؟

يوفر تمكين تقسيم المدفوعات عبر Stripe Connect قيمة تجارية هائلة.

### Globally فوترة سلسة

اسمح لمستأجريك بقبول مدفوعات العملاء عالمياً بينما تأخذ نسبتك تلقائياً وبأمان.

### Shield تقليل المخاطر المالية

تتدفق الأموال مباشرة عبر Stripe، متجنبة متطلبات الامتثال التنظيمي المعقدة أو شروط الحسابات الوسيطة.

### TrendingUp عمولات تلقائية

احسب الرسوم كنسبة مئوية أو قيمة ثابتة لكل معاملة، مما يخلق محرك إيرادات قوي لمنصتك.

## تقسيم رسوم المنصة

يمكن تقسيم كل معاملة يقوم بها مستأجروك على مستوى بوابة الدفع. على سبيل المثال، إذا باع مستأجر خدمة مقابل 100 دولار بعمولة 5%، فإن Stripe Connect يوزع 95 دولاراً للمستأجر و 5 دولارات مباشرة إلى حساب شركتك.

---

## See Also

- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)
- [المالية والربحية](../../commercial-docs/19-modules/marketplace)



---

# الإصدارات والخطط

قم بتحديد، وإدارة، وتنظيم خطط منتجات SaaS الخاصة بك باستخدام محرك إصدارات SCRIPE القوي.

تعتبر الإصدارات اللبنات الأساسية لاستراتيجية تسعير SaaS الخاصة بك. يجمع كل إصدار مجموعة محددة من قيم الميزات (مفاتيح تبديل منطقية، حدود رقمية، تكوينات نصية) في خطة مسماة يمكن تعيينها للمستأجرين عبر الاشتراكات.

## ما هي الإصدارات؟

الإصدار هو خطة مسماة (مثل 'الأساسية'، 'الاحترافية'، 'الشركات') تحدد مزيجًا محددًا من قيم الميزات. عندما يشترك مستأجر في إصدار ما، فإنه يحصل تلقائيًا على حق الوصول إلى الميزات التي يحددها هذا الإصدار بالضبط — لا أكثر ولا أقل.

<!-- Edition Example: Pro Plan -->
```json
{
  "name": "Pro",
  "scope": "System",
  "isDefault": false,
  "overflowEditionId": "enterprise-id",
  "features": [
    { "feature": "MaxUsers",     "value": "50" },
    { "feature": "ApiAccess",    "value": "true" },
    { "feature": "StorageGB",    "value": "100" },
    { "feature": "CustomDomain", "value": "true" },
    { "feature": "Priority",     "value": "Standard" }
  ]
}
```

## إصدارات النظام مقابل إصدارات التجزئة

| النطاق | تم إنشاؤه بواسطة | حالة الاستخدام |
| --- | --- | --- |
| النظام | مالك المنصة (المستأجر الجذري) | خطط عالمية متاحة لجميع المستأجرين (أساسية، احترافية، شركات) |
| التجزئة (Retail) | المستأجرون الموزعون | خطط مخصصة للمستأجرين التابعين (إعادة بيع بعلامة بيضاء) |

## سياسات التجاوز (Overflow Policies)

عندما يتجاوز المستأجر حدود إصداره، تحدد سياسة التجاوز سلوك النظام. يخلق هذا مسارات طبيعية للارتقاء بالمبيعات (upsell) دون كسر تجربة المستخدم.

### arrow-up اقتراح ترقية

عند الوصول إلى الحدود، يعيد النظام اقتراح ترقية يشير إلى الإصدار الذي يغطي التجاوز — مما يخلق مسار ترقية سلسًا.

### alert-triangle حظر صارم (Hard Block)

تطبيق الحد بشكل صارم. يتم رفض الأوامر برسالة خطأ واضحة تشير إلى أن الميزة وصلت إلى سعتها القصوى للخطة الحالية.

## التحكم في الإصدارات والنشر

تسمح لك إصدارات النسخ بتعديل ميزات الخطة دون إزعاج المشتركين الحاليين. قم بإنشاء نسخة جديدة بقيم ميزات محدثة، ثم اختر استراتيجية النشر الخاصة بك.

| الاستراتيجية | السلوك | الأفضل لـ |
| --- | --- | --- |
| فوري | يتم تحديث جميع المستأجرين المشتركين على الفور | إصلاح الأخطاء، تصحيحات الأمان |
| تدريجي (Canary) | نشر تدريجي قائم على النسبة المئوية | تجارب الميزات، تقليل المخاطر |
| مجدول | النشر في تاريخ/وقت محدد | عمليات إطلاق المنتجات المتوافقة، دورات الفوترة |

## نقاط نهاية واجهة برمجة التطبيقات (API)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/editions` | [List all editions] | Required | `Editions.View` |
| `POST` | `/api/editions` | [Create new edition] | Required | `Editions.Create` |
| `PUT` | `/api/editions/{id}` | [Update edition] | Required | `Editions.Update` |
| `DELETE` | `/api/editions/{id}` | [Delete edition] | Required | `Editions.Delete` |
| `POST` | `/api/editions/{id}/features` | [Set edition features] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions` | [Create edition version] | Required | `Editions.Update` |
| `POST` | `/api/editions/{id}/versions/{vId}/apply` | [Apply version (rollout)] | Required | `Editions.Update` |

> [!TIP]
> لا يتم حذف الإصدارات أبدًا من قاعدة البيانات — يتم حذفها بشكل برمجي (soft-delete) للحفاظ على سجل الاشتراكات وسجلات التدقيق. الاشتراكات النشطة تمنع حذف الإصدار تمامًا.

---

## See Also

- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)
- [إدارة الاشتراكات](../../commercial-docs/19-modules/entitlements)
- [الترخيص التجاري وعائد الاستثمار (ROI)](../../commercial-docs/17-pricing)



---

# إدارة الاشتراكات

إدارة كاملة لدورة حياة اشتراكات المستأجرين مع تسعير متعدد العملات، خصومات ترويجية، تحليل تأثير الترقية/التخفيض، فترات تجريبية، معالجة انتهاء الصلاحية، وتصدير تحليلات شامل.

الاشتراكات هي الجسر بين المستأجرين والإصدارات. فهي تحدد الخطة التي يتواجد عليها المستأجر، ومتى تبدأ وتنتهي، وكيف يتصرف النظام عندما تتغير دورة حياة الاشتراك. مع التسعير المدمج متعدد العملات وتتبع الخصومات الترويجية، توفر SCRIPE كل ما تحتاجه لتحقيق الدخل.

## دورة حياة الاشتراك

يتبع كل اشتراك آلة حالة محددة جيدًا (state machine). يفرض النظام تلقائيًا الانتقالات الصالحة ويصدر أحداث المجال (domain events) في كل مرحلة لأغراض التدقيق والتكامل.

**Subscription Status Lifecycle**

```mermaid
graph LR
    pending["Pending"]
    active(["Active"])
    trial(["Trial"])
    suspended{{"Suspended"}}
    expired["Expired"]
    cancelled["Cancelled"]
    pending -->|"Activate"| active
    pending -->|"Start trial"| trial
    trial -->|"Convert"| active
    trial -->|"Trial ends"| expired
    active -->|"Suspend"| suspended
    suspended -->|"Reactivate"| active
    active -->|"Expiry date"| expired
    active -->|"Cancel"| cancelled
```

## أنواع الاشتراكات

| النوع | المدة | حالة الاستخدام |
| --- | --- | --- |
| قياسي | فترة ثابتة مع تاريخ انتهاء | الاشتراكات التجارية العادية |
| تجريبي (Trial) | فترة تقييم قصيرة المدى | تجارب مجانية تتحول تلقائيًا أو تنتهي صلاحيتها |
| إضافي (Add-on) | مكمل للاشتراك الرئيسي | حزم ميزات إضافية (مثل مساحة تخزين إضافية) |

## العمليات الرئيسية

### plus-circle تعيين اشتراك

ربط مستأجر بإصدار مع تاريخ البدء والمدة والعملة وكود العرض الاختياري وتكوين التجديد التلقائي.

### arrow-up ترقية الخطة

نقل المستأجر إلى إصدار أعلى. الميزات الجديدة متاحة فورًا ويمكن تعديل فترة الاشتراك.

### arrow-down تخفيض الخطة

الانتقال إلى إصدار أقل. يوفر النظام تحليلًا كاملًا للتأثير يعرض الميزات التي سيتم فقدانها قبل التأكيد.

### alert-triangle تحليل التأثير

قبل أي عملية تخفيض، تُرجع واجهة برمجة التطبيقات تحليلًا تفصيليًا للميزات المتأثرة والاستخدام الحالي — مما يمنع فقدان البيانات المفاجئ.

## سلوك انتهاء الصلاحية

| السياسة | السلوك | حالة الاستخدام |
| --- | --- | --- |
| فترة سماح (Grace Period) | تظل الميزات نشطة لمدة N من الأيام بعد انتهاء الصلاحية | منح العملاء وقتًا للتجديد |
| حظر فوري | يتم تعطيل الميزات في اللحظة التي ينتهي فيها الاشتراك | تطبيق صارم للحصص (الكوتا) |
| إصدار احتياطي (Fallback) | تخفيض تلقائي إلى الإصدار الافتراضي (المجاني) | نماذج Freemium مع ترقيات مدفوعة |

## إدارة الاشتراكات المؤسسية

### file-text مسار تدقيق إيرادات غير قابل للتغيير

تُنشئ التجديدات صفوف اشتراك جديدة بدلاً من الكتابة فوق السجلات القائمة. كل دورة فوترة تحفظ التسعير الثابت لتحليل اتجاهات MRR الدقيق والتدقيق المالي.

### clock انتهاء العروض الترويجية الذكي

تُتتبع العروض الترويجية المحددة بوقت تلقائياً عبر PromotionExpiresAt. عند التجديد، تُزال العروض المنتهية — ويسري التسعير الجديد بسلاسة.

### shield حماية من حالات التسابق

طوابع التزامن التفاؤلي على كل اشتراك تمنع التصادمات بين العمليات المتوازية. سلامة بيانات بمستوى مؤسسي بدون عقوبات أداء.

### check-circle التحقق على مستوى خط الأنابيب

جميع أوامر الاشتراك الثمانية محمية بمدققات FluentValidation مع رسائل خطأ مترجمة بالكامل بالإنجليزية والعربية.

### link التكامل عبر الوحدات مع إدارة المسؤولين

أحداث دورة حياة الاشتراك تُتتابع تلقائياً إلى إدارة الهوية. عند تعليق اشتراك، يتم تعطيل جميع مسؤولي المستأجر بأمان. عند الاستئناف، يُعاد تفعيل المعطلين بسبب التعليق فقط.

## نقاط نهاية واجهة برمجة التطبيقات (API)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/subscriptions` | [List all subscriptions] | Required | `Subscriptions.View` |
| `POST` | `/api/subscriptions/assign` | [Assign subscription to tenant] | Required | `Subscriptions.Create` |
| `PUT` | `/api/subscriptions/{id}/upgrade` | [Upgrade subscription edition] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/downgrade` | [Downgrade subscription edition] | Required | `Subscriptions.Update` |
| `GET` | `/api/subscriptions/{id}/downgrade-impact` | [Analyze downgrade impact] | Required | `Subscriptions.View` |
| `PUT` | `/api/subscriptions/{id}/suspend` | [Suspend subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/reactivate` | [Reactivate subscription] | Required | `Subscriptions.Update` |
| `PUT` | `/api/subscriptions/{id}/cancel` | [Cancel subscription] | Required | `Subscriptions.Update` |

> [!TIP]
> تعتبر واجهة برمجة تطبيقات تحليل تأثير التخفيض أداة قوية للاحتفاظ بالمبيعات. أظهر للعملاء بالضبط ما سيفقدونه قبل تخفيض خطتهم — مما يخلق لحظات احتفاظ طبيعية.

---

## See Also

- [الإصدارات والخطط](../../commercial-docs/19-modules/entitlements)
- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)
- [تعدد المستأجرين للمؤسسات (Enterprise Multi-Tenancy)](../../commercial-docs/12-enterprise)



---

# إدارة الميزات (Feature Management)

قم بتعريف وتصنيف وتطبيق الميزات المنطقية والرقمية والنصية مع تتبع تلقائي للحصص وتخزين مؤقت عالي الأداء.

الميزات هي اللبنات الذرية لنظام الصلاحيات الخاص بك. يتم تعريف كل قدرة يمكن تبديلها أو تقييدها أو تكوينها لكل خطة على أنها 'ميزة'. يدعم النظام ثلاثة أنواع من القيم، والحقن التلقائي للبيانات، وتطبيق الحصص في الوقت الفعلي.

## أنواع قيم الميزات

كل ميزة لها نوع قيمة محدد يحدد كيفية تقييمها وتخزينها وتطبيقها عبر الإصدارات والتجاوزات.

| النوع | القيم | مثال | التطبيق (Enforcement) |
| --- | --- | --- | --- |
| منطقي (Boolean) | صحيح / خطأ (true / false) | ApiAccess, CustomDomain, SSO | بوابة الميزة: سماح أو حظر |
| رقمي (Numeric) | قيمة صحيحة (Integer) | MaxUsers: 50, StorageGB: 100 | QuotaCounter: رفض تلقائي عند التجاوز |
| نصي (String) | نص حر | SupportTier: 'Priority', Theme: 'dark' | قيمة تكوين، لا يوجد تطبيق صارم |

## ميزات النظام مقابل الميزات المخصصة

### lock ميزات النظام

محقونة مسبقًا عند بدء تشغيل التطبيق. غير قابلة للتغيير وموجودة دائمًا. تحدد القدرات الأساسية لمنصتك (مثل MaxUsers، ApiAccess).

### edit الميزات المخصصة

يتم إنشاؤها بواسطة المسؤولين في وقت التشغيل عبر واجهة برمجة التطبيقات (API). مثالية للميزات الخاصة بالوحدات التي تتطور مع نمو منتجك.

## تطبيق الحصص التلقائي

يمكن أن تحتوي الميزات الرقمية على كيانات QuotaCounter مرتبطة بها تتبع الاستخدام في الوقت الفعلي. عندما ينفذ أمر IRequireFeature لميزة رقمية، يقوم خط أنابيب FeatureCheckBehavior تلقائيًا بمقارنة العدد الحالي بالحد المسموح به.

**Quota Enforcement Flow**

```mermaid
graph LR
    cmd["Create Entity Command"]
    pipe(["FeatureCheckBehavior"])
    quota(["Check QuotaCounter"])
    pass(["Execute ✓"])
    fail["Quota Exceeded ✗"]
    cmd --> pipe
    pipe --> quota
    quota -->|"Under limit"| pass
    quota -->|"At limit"| fail
```

## تخزين مؤقت للميزات عالي الأداء

يتم تخزين قيم الميزات المحللة في ذاكرة التخزين المؤقت بقوة لكل مستأجر لضمان فحوصات التفويض بدون تأخير. يتم إبطال ذاكرة التخزين المؤقت تلقائيًا كلما تغيرت الإصدارات أو الاشتراكات أو التجاوزات.

### zap عمليات بحث في أقل من مللي ثانية

يتم تخزين الميزات المحللة في الذاكرة (in-memory) لكل مستأجر. تكتمل فحوصات خط الأنابيب في أجزاء من الميكروثانية، وليس بالميللي ثانية.

### refresh-cw إبطال تلقائي

يؤدي أي تغيير في الإصدارات أو الاشتراكات أو التجاوزات إلى إبطال ذاكرة التخزين المؤقت لميزات المستأجر المتأثر على الفور.

## نقاط نهاية واجهة برمجة التطبيقات (API)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/features` | [List all features] | Required | `Features.View` |
| `POST` | `/api/features` | [Create custom feature] | Required | `Features.Create` |
| `PUT` | `/api/features/{id}` | [Update feature] | Required | `Features.Update` |
| `DELETE` | `/api/features/{id}` | [Delete custom feature] | Required | `Features.Delete` |
| `GET` | `/api/features/resolved` | [Get resolved features for current tenant] | Required | `Features.View` |

> [!TIP]
> يتم حقن ميزات النظام تلقائيًا من الكود الخاص بك عند كل بدء تشغيل للتطبيق. هذا يعني أن كتالوج الميزات الخاص بك يظل متزامنًا تمامًا مع قاعدة الكود الفعلية — لا يلزم إدارة يدوية لقاعدة البيانات.

---

## See Also

- [الإصدارات والخطط](../../commercial-docs/19-modules/entitlements)
- [تجاوزات لكل مستأجر (Overrides)](../../commercial-docs/19-modules/entitlements)
- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)



---

# تجاوزات لكل مستأجر (Overrides)

تخصيص قيم الميزات للمستأجرين الفرديين بغض النظر عن الخطة المشتركين فيها، مع سجلات تدقيق كاملة وانتهاء صلاحية اختياري.

التجاوزات هي مخرج الطوارئ الذي يجعل نظام الصلاحيات الخاص بك مرنًا بما يكفي للعالم الحقيقي. تتطلب صفقات الشركات، والعروض الترويجية، والاختبارات التجريبية، والاستثناءات التنظيمية جميعها القدرة على تخصيص الميزات لكل مستأجر دون تغيير الخطة الأساسية.

## سلسلة أولوية التحليل

تقع التجاوزات في الجزء العلوي من سلسلة أولوية التحليل. عندما يحلل النظام قيمة ميزة لمستأجر، يفوز التجاوز دائمًا — بغض النظر عما يمليه الإصدار أو القيمة الافتراضية.

**Feature Resolution Priority**

```mermaid
graph TD
    override["1. Tenant Override (Highest)"]
    sub{{"2. Active Subscription → Edition Features"}}
    addon(["3. Add-on Subscriptions"])
    default["4. Feature Default Value (Lowest)"]
    override -->|"Not set? →"| sub
    sub -->|"Not set? →"| addon
    addon -->|"Not set? →"| default
```

## حالات الاستخدام في العالم الحقيقي

### briefcase صفقات الشركات المخصصة

يحتاج أحد عملاء Fortune 500 إلى 10,000 مستخدم في خطة Pro والتي عادة ما يكون حدها الأقصى 500. قم بتعيين تجاوز — لا توجد تغييرات في التعليمات البرمجية، ولا توجد إصدارات مخصصة.

### gift ترقيات ترويجية

امنح مستأجرًا ميزات Premium لمدة 30 يومًا كعرض ترويجي. قم بتعيين تجاوز منتهي الصلاحية يعود تلقائيًا بعد فترة العرض.

### code الوصول التجريبي للميزات (Beta)

قم بتمكين ميزة تجريبية لمستأجرين محددين قبل طرحها في جميع الخطط. قم بتجاوز الميزة لمستأجرين محددين أثناء الإصدار التجريبي.

### clock استثناءات محدودة بوقت

قد تتطلب المتطلبات التنظيمية وصولاً مؤقتًا إلى الميزات. قم بتعيين تجاوز مع تاريخ انتهاء صلاحية — يقوم النظام بالتراجع عنه تلقائيًا عندما تنتهي صلاحيته.

## تعيين التجاوز

يتم تعيين التجاوزات عبر استدعاء بسيط لواجهة برمجة التطبيقات. يتضمن كل تجاوز الميزة والقيمة المخصصة وتاريخ انتهاء الصلاحية الاختياري وسببًا لأغراض التدقيق.

<!-- Override Request Example -->
```json
POST /api/tenant-features/{tenantId}/override
{
  "featureId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "value": "500",
  "expiresAt": "2026-12-31T23:59:59Z",
  "reason": "Enterprise deal: Extended storage"
}
```

## سجل التدقيق (Audit Trail)

تخضع كل عملية تجاوز للتدقيق الكامل. يتتبع النظام من قام بتعيين التجاوز، ومتى تم تعيينه، والقيمة السابقة، والسبب المقدم.

| الحدث | البيانات المتتبعة | الغرض |
| --- | --- | --- |
| تم إنشاء تجاوز | الميزة، المستأجر، القيمة، السبب، الفاعل، الطابع الزمني | الامتثال والمساءلة |
| تم تحديث تجاوز | القيمة السابقة، القيمة الجديدة، السبب، الفاعل | تتبع سجل التغييرات |
| انتهت صلاحية التجاوز/تمت إزالته | الميزة، المستأجر، القيمة النهائية، الفاعل | التحقق من التراجع |

## نقاط نهاية واجهة برمجة التطبيقات (API)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenant-features/{tenantId}/resolved` | [Get resolved features for tenant] | Required | `Features.View` |
| `POST` | `/api/tenant-features/{tenantId}/override` | [Set feature override] | Required | `Features.Update` |
| `DELETE` | `/api/tenant-features/{tenantId}/override/{featureId}` | [Remove override] | Required | `Features.Update` |
| `GET` | `/api/tenant-features/{tenantId}/overrides` | [List all overrides for tenant] | Required | `Features.View` |

> [!TIP]
> تعد التجاوزات الأداة الأقوى في ترسانة مبيعاتك. إنها تتيح لفريق المبيعات لديك إبرام صفقات الشركات في دقائق — وليس في فترات التطوير (sprints).

---

## See Also

- [إدارة الميزات (Feature Management)](../../commercial-docs/19-modules/entitlements)
- [إدارة الاشتراكات](../../commercial-docs/19-modules/entitlements)
- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)



---

# [Billing & Payments]

### 💳 [Self-Service Checkout]

[Tenants subscribe and pay instantly via Stripe-hosted checkout — no manual invoice steps.]

### 📄 [Automated Invoicing]

[Every payment generates a numbered, downloadable invoice with line items and tax detail.]

### 🔁 [Smart Dunning]

[4-stage failed payment recovery with graduated emails, grace periods, and auto-fallback.]

### 📊 [Revenue Dashboard]

[Real-time MRR, ARR, churn rate, and platform health score from your billing data.]

### 🌍 [Multi-Currency]

[28 Stripe-supported currencies with zero-decimal and 3-decimal handling built in.]

### 🔗 [Payment Links]

[Enterprise sales? Generate Stripe Payment Links for custom deals without a checkout session.]

## [Three Checkout Modes]

| Mode | Best For | How It Works |
| --- | --- | --- |
| Self-Service | Standard SaaS subscriptions | Tenant clicks 'Subscribe', pays via Stripe Checkout, subscription activates automatically. |
| Contact Sales | Enterprise/custom pricing | Admin generates a Stripe Payment Link and sends it to the client. Same automatic activation on payment. |
| Manual Assignment | Free tiers, partnerships, trials | Admin assigns the plan directly — no payment required. Instant activation. |

## [Automated Invoice Management]

| Invoice Status | Meaning |
| --- | --- |
| Draft | Generated, not yet sent |
| Pending | Awaiting payment |
| Paid | Payment confirmed by Stripe |
| Void | Cancelled before payment |
| Refunded | Charge reversed |

## [4-Stage Dunning Recovery]

| Stage | Timing | Action |
| --- | --- | --- |
| Stage 1: Payment Failed | Day 0 | Immediate email with link to update payment method |
| Stage 2: Grace Warning | Mid grace period | Follow-up email, yellow warning banner in portal |
| Stage 3: Final Warning | ≤2 days before suspension | Urgent email with red banner |
| Stage 4: Suspend | Grace period expires | Access restricted, admins deactivated, auto-fallback to free tier |

## [Revenue Analytics]

| Metric | Description |
| --- | --- |
| MRR | Monthly Recurring Revenue — sum of all active monthly subscriptions |
| ARR | Annual Recurring Revenue — MRR × 12 |
| Total Revenue | All-time cumulative paid invoices |
| Churn Rate | % subscriptions cancelled in the last 30 days |
| Platform Health Score | Composite score: MRR trend + churn + trial conversion |

## [Export Options]

- CSV — importable into any spreadsheet or BI tool
- Excel (XLSX) — styled workbook with conditional formatting and multiple sheets
- PDF — branded print-ready report with cover page and data tables

---

## See Also

- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)
- [إدارة الاشتراكات](../../commercial-docs/19-modules/entitlements)



---

# [Tenant Plans]

### 🏗️ [Visual Plan Builder]

[Tenant admins build subscription plans through a clean UI — no code required.]

### 🔑 [Feature Bundling]

[Attach unlimited key/value feature flags to each plan to control user capabilities.]

### 💰 [Flexible Pricing]

[Monthly, Yearly, Lifetime, and Free billing cycles with per-plan currency control.]

### 👥 [User Limits]

[Set maximum subscribers per plan or allow unlimited growth with -1 configuration.]

### ⏳ [Free Trials]

[Configure trial periods per plan — users get a trial before committing to a paid plan.]

### 🔒 [Tenant-Scoped]

[Plans are fully isolated per tenant — no visibility across tenants.]

## [What are Tenant Plans?]

| Tier | Who Subscribes | What They Subscribe To | Managed By |
| --- | --- | --- | --- |
| Tier 1 | Tenants | Platform Editions (Free, Pro, Enterprise) | SCRIPE Platform Operator |
| Tier 2 | End Users | Tenant Plans (created by the tenant) | Tenant Administrators |

## [Plan Configuration]

| Setting | Options |
| --- | --- |
| Billing Cycle | Monthly, Yearly, Lifetime, Free |
| Price | Any decimal amount in the tenant's configured currency |
| Max Users | -1 (unlimited) or a specific number |
| Trial Days | 0 (no trial) or any number of days |
| Feature Flags | Unlimited key/value pairs (e.g. maxProjects=50, apiAccess=true) |

---

## See Also

- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)
- [[User Subscriptions]](../../commercial-docs/19-modules/entitlements)



---

# [User Subscriptions]

### 🔄 [Full Lifecycle]

[Free → Trial → Active → PastDue → Cancelled → Expired with automatic transitions.]

### 🤖 [Auto-Reconciliation]

[Daily background job handles trial expiry, auto-renewal, and expiration automatically.]

### 🎛️ [Feature Gating]

[UserFeatureCheckerService resolves which features each user can access based on their plan.]

### 👤 [Self-Service]

[Users can view their own subscription status via the /me endpoint.]

### 📋 [Audit Trail]

[Immutable Cancel+Replace pattern keeps a complete history per billing cycle.]

### 🔔 [Domain Events]

[Created, Cancelled, and Renewed events feed into webhook and notification systems.]

## [Subscription Lifecycle]

| Status | Description | Can Transition To |
| --- | --- | --- |
| Free | No billing, on free plan | Trial, Active |
| Trial | Trial period active | Active (auto-renew), Expired (no renew) |
| Active | Paid and current | PastDue, Cancelled, Expired |
| PastDue | Payment failed, grace period active | Active (recovered), Expired |
| Cancelled | Manually cancelled (terminal) | — |
| Expired | Period ended (terminal) | — |

## [Automatic Reconciliation]

| Job | Schedule | What it does |
| --- | --- | --- |
| UserSubscriptionReconciliationJob | Daily 5:00 AM UTC | Trial expiry, period expiry, auto-renewal |

---

## See Also

- [[Tenant Plans]](../../commercial-docs/19-modules/entitlements)
- [نظرة عامة على الصلاحيات](../../commercial-docs/19-modules/entitlements)
- [[Billing & Payments]](../../commercial-docs/19-modules/entitlements)



---

# المالية والربحية

حقق أرباحاً من تكاملات المطورين الخارجيين بنماذج تسعير مرنة.

يقوم متجر التطبيقات بتحقيق الأرباح من تكاملات الطرف الثالث عبر عمولات المنصة، ونماذج تسعير مرنة، وأتمتة دفعات التسوية المادية.

## نماذج الإيرادات

اختر الشروط التجارية التي تناسب استراتيجية منظومتك.

| تقسيم العمولات | مرونة التسعير |
| --- | --- |
| ✅ تكوين نسبة عمولة مخصصة على جميع التطبيقات المدفوعة. | ✅ دعم التطبيقات المجانية، أو الاشتراكات الشهرية الثابتة، أو التسعير حسب الاستخدام. |
| ✅ تطبيق رسوم معاملات ثابتة لكل عملية شراء. | ✅ دعم الفواتير متعددة العملات بشكل افتراضي وسلس. |
| ✅ جمع العمولات تلقائياً أثناء عملية دفع العميل. | ✅ إدارة كاملة لجلسات الدفع وإصدار الفواتير تلقائياً. |

## تقسيم المدفوعات والتسوية

باستخدام Stripe Connect، يتم تقسيم إيرادات المعاملات فورياً. تُرسل عمولة المنصة مباشرة إلى حساب شركتك، ويُودع الباقي في رصيد المطور، مما يلغي الحاجة للمحاسبة اليدوية المعقدة.

---

## See Also

- [متجر التطبيقات](../../commercial-docs/19-modules/marketplace)
- [ربط Stripe والعمولات](../../commercial-docs/19-modules/entitlements)



---

# متجر التطبيقات

نمِّ منظومة منصتك التقنية عبر متجر تطبيقات متكامل.

يتيح لك متجر تطبيقات SCRIPE إطلاق متجر ملحقات متكامل، حيث يمكن للعملاء اكتشاف وتثبيت وشراء عمليات التكامل الخارجية لزيادة فائدة المنصة.

## المزايا التجارية الرئيسية

يوفر إطلاق متجر التطبيقات فوائد تجارية هامة وقيمة مضافة.

### TrendingUp توسيع المنظومة

السماح للمطورين الخارجيين ببناء تكاملات، مما يزيد من فائدة منصتك وقيمتها.

### ShieldCheck مصدر إيرادات جديد

تحقيق أرباح من منظومة المطورين عن طريق أخذ عمولة منصة على التطبيقات المدفوعة.

### Zap الاحتفاظ بالعملاء

زيادة ارتباط العملاء بالمنصة حيث يدمجون أدوات عميقة في سير عملهم اليومي.

### Users أتمتة التأهيل

تأهيل المطورين ذاتياً ومراجعة التطبيقات في البيئة التجريبية يقلل من التكاليف الإدارية.

---

## See Also

- [المالية والربحية](../../commercial-docs/19-modules/marketplace)
- [كتالوج الوحدات المؤسسية](../../commercial-docs/11-platform)



---

# نظام الإضافات

قابليّة توسع بمستوى المؤسسات — قم بتثبيت إضافات داخلية معتمدة أو إضافات متجر معزولة مع إدارة كاملة لدورة الحياة.

يمنحك نظام الإضافات في SCRIPE قابلية توسيع لانهائية دون المساومة على الأمان. يمكن لفرق المنصة نشر إضافات معتمدة من الفئة 1 تعمل داخل العملية مع إمكانية الوصول الكامل إلى البنية التحتية. يمكن لمزودي الطرف الثالث نشر إضافات من الفئة 2 تعمل في بيئة حماية آمنة — معزولة عن بياناتك الأساسية، ومحددة بمعدل طلبات، ومخضعة للتدقيق.

## القيمة التجارية

### puzzle قابلية توسيع لانهائية

قم بتوسيع SCRIPE بأي قدرة — تكاملات CRM، المساعدين المعتمدين على الذكاء الاصطناعي، لوحات تحكم التحليلات — دون تشعيب الكود البرمجي الأساسي.

### shield-check بيئة حماية آمنة

يتم عزل إضافات الفئة 2 في بوابة REST. لا يمكنهم الوصول إلى قاعدة بياناتك أو خدماتك الداخلية أو المستأجرين الآخرين.

### store جاهز للمتجر التجاري

كتالوج إضافات مدمج، ودورة حياة التثبيت/إلغاء التثبيت، وتدفق الموافقة جاهز لمتجر تجاري.

### zap تكامل سريع

يمكن للإضافات حقن عناصر التنقل، وواجهات مستعمل الإعدادات، وخدمات الخلفية مع صفر تغييرات في التطبيق المضيف.

### bar-chart إمكانية تدقيق كاملة

يتم تسجيل كل مكالمة API تقوم بها إضافات الفئة 2 مع العنوان، والمدة، ورمز الحالة، والطابع الزمني.

### globe RTL & i18n جاهز

تدفع حزمة SDK للإضافات تلقائياً اتجاه لغة المضيف (LTR/RTL) ولون التأكيد إلى جميع الإطارات الفرعية (iframes) للإضافات.

## الفئة 1 مقابل الفئة 2

اختر الفئة المناسبة لكل حالة استخدام. الفئة 1 لإضافاتك المعتمدة؛ الفئة 2 لتكاملات متاجر الطرف الثالث.

| الفئة 1 — المعتمدة | الفئة 2 — المتجر |
| --- | --- |
| ✅ داخل العملية — صفر حمولة شبكة إضافية | ✅ معزولة — لا يمكنها الوصول إلى تفاصيل المضيف الداخلية |
| ✅ وصول كامل إلى DI وقاعدة البيانات والأحداث | ✅ محددة بمعدل طلبات (60 طلباً/دقيقة لكل تثبيت) |
| ✅ واجهة أمامية باتحاد الوحدات (حزمة React مشتركة) | ✅ واجهة أمامية عبر إطار فرعي مع حزمة postMessage SDK |
| ✅ عقد IPluginStartup لتسجيل نظيف | ✅ مخزن بيانات معزول بمفتاح وقيمة لكل تثبيت |

## من المستفيد

يخلق نظام الإضافات قيمة لكل صاحب مصلحة في منظومة SCRIPE.

| الدور | الفائدة |
| --- | --- |
| مشغل المنصة | توسيع المنصة دون تعديل النواة. انشر إضافات معتمدة من الفئة 1 لفريقك. |
| مدير المستأجر | تثبيت وتكوين إضافات المتجر في دقائق. التحكم في الإضافات النشطة لفريقك. |
| بائع طرف ثالث | انشر منتجك كإضافة من الفئة 2 واحصل على التوزيع، وإدارة دورة الحياة، وأحداث webhook مجاناً. |
| مطور المنصة | بناء الإضافات بعقود واضحة — IPluginStartup للفئة 1، ومجموعة أدوات postMessage SDK للفئة 2. لا توجد خطافات غير موثقة. |

## بنية الأمان

يفرض نظام الإضافات حدوداً أمنية صارمة في كل طبقة — التحقق من الأصل، وتشفير مفاتيح API، وعزل المستأجرين، وتحديد معدل الطلبات.

> [!NOTE]
> **الأمان بشكل افتراضي**
> 
> الإضافات من الفئة 2 لا تلمس قاعدة بياناتك أبداً. يتم تخزين جميع مفاتيح API بتعمية SHA-256. تمنع سمة sandbox للإطار الفرعي حقن البرمجيات الخبيثة. التحقق من الأصل في كل رسالة postMessage يمنع الانتحال.



---

