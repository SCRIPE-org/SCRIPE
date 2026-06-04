# Projektstruktur

Vollständiges Verzeichnislayout des SCRIPE-Monorepos – Root, Backend, Frontend und Modul-Aufbau.

SCRIPE ist als Git-Submodul-Monorepo organisiert und besteht aus drei Hauptteilen: dem Root-Repository, dem Backend-Submodul und dem Frontend-Submodul. Das Verständnis dieser Struktur ist entscheidend für die Navigation durch den Code.

## Root Monorepo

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

## Backend-Struktur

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

## Frontend-Struktur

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

## Anatomie eines Moduls

Jedes Frontend-Modul folgt einer identischen Struktur. Diese Konsistenz macht es einfach, in jedem Modul zu navigieren, sobald man eines verstanden hat. Jede Ebene hat strenge Zuständigkeiten und Importregeln.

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

| Erlaubte Importe | Verbotene Importe |
| --- | --- |
| ✅ @core/* — Shared infrastructure | ❌ @modules/{other}/* — NEVER import from other modules |
| ✅ @modules/{self}/* — Own module files | ❌ ../../modules/{other}/ — Relative paths to other modules |
| ✅ External npm packages | ❌ Embedding other module entities directly |

> [!WARNING]
> Modulgrenzen sind absolut verpflichtend. Module DÜRFEN NICHT voneinander importieren. Wenn Code geteilt werden muss, muss er nach @core/ verschoben werden. Modulübergreifende Daten werden nur über Routenparameter (URL) oder gemeinsame IDs übergeben.

---

## See Also

- [Übersicht](../../technical-docs/01-get-started)
- [Modul-System](../../technical-docs/02-architecture)

