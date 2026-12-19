# نظرة عامة على البنية

طبقات Clean Architecture ومسار الخلفية وتدفق SOLID في الواجهة وقواعد حدود الوحدات.

تتبع SCRIPE بنية Clean Architecture صارمة بأربع طبقات: العرض، التطبيق، المجال، والبنية التحتية. تضمن قاعدة الاعتماد ألا تعتمد الطبقات الداخلية على الطبقات الخارجية، ويطبق ذلك في الخلفية والواجهة.

## طبقات البنية النظيفة

**Clean Architecture Layers**

```mermaid
graph TD
    presentation(["Presentation Layer — Vite + TanStack Router Views + ViewModels"])
    application(["Application Layer — CQRS Commands/Queries + Behaviors"])
    domain{{"Domain Layer — Entities + Interfaces + Specifications"}}
    infrastructure["Infrastructure Layer — EF Core + Repos + External Services"]
    presentation -->|"Depends on"| application
    application -->|"Depends on"| domain
    infrastructure -->|"Implements"| domain
```

| Layer | Responsibility | Key Technologies | Dependency Rule |
| --- | --- | --- | --- |
| Presentation | UI rendering, user interaction, routing | Vite + TanStack Router, React, Shadcn/ui | → Application only |
| Application | Use cases, orchestration, validation | AstraFlow, FluentValidation, explicit DTO mapping | → Domain only |
| Domain | Business rules, entities, interfaces | Pure C# / TypeScript, no dependencies | → Nothing (innermost) |
| Infrastructure | Data access, external APIs, caching | EF Core, Redis, SignalR, Hangfire | → Domain (implements interfaces) |

## بنية الواجهة الخلفية

تتبع الواجهة الخلفية بنية مسار الطلبات حيث يتدفق كل طلب HTTP عبر البرمجيات الوسيطة (Middleware)، وحدات التحكم (Controllers)، سلوكيات SCRIPE mediator، وأخيراً معالج CQRS. يضمن هذا التحقق المتسق والتدقيق والتعامل مع الأخطاء.

**Backend Request Pipeline**

```mermaid
graph LR
    request["HTTP Request"]
    middleware(["Middleware Stack"])
    controller(["Controller"])
    astraflow(["AstraFlow Send"])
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

تستخدم الواجهة الأمامية نمط (View/ViewModel) المتوافق مع مبادئ SOLID حيث تكون المشاهد (Views) مجرد واجهة مستخدم نقية (بدون حالة أو منطق) وتحتوي ViewModels على جميع منطق الأعمال. يفصل نمط الموصل (Connector) توجيه Vite + TanStack Router (مكونات React) عن منطق التطبيق (مكونات العميل).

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

Modules have strict code boundaries. This supports future extraction, but extraction is not the same as proven production microservices readiness.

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

