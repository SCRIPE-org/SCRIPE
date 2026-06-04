# 项目结构

SCRIPE Monorepo 的完整目录布局：根目录、后端、前端和模块解剖。

SCRIPE 被组织为一个包含三个主要部分的 Git 子模块 Monorepo：根仓库、后端子模块和前端子模块。了解这种结构对于在代码库中进行导航至关重要。

## 根 Monorepo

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

## 后端结构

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

## 前端结构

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

## 模块解剖

每个前端模块都遵循相同的结构。这种一致性使得只要您理解了一个模块，就很容易浏览任何其他模块。每层都有严格的职责和导入规则。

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

| 允许的导入 | 禁止的导入 |
| --- | --- |
| ✅ @core/* — Shared infrastructure | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files | ❌ ../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages | ❌ Embedding other module entities directly |

> [!WARNING]
> 模块边界是绝对的铁律。模块之间不能互相导入代码。如果需要共享代码，必须将其移动到 @core/ 下。跨模块数据只能通过路由参数 (URL) 或共享 ID 传递。

---

## See Also

- [概述](../../technical-docs/01-get-started)
- [模块系统](../../technical-docs/02-architecture)

