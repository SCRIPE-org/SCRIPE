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

