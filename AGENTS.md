# AGENTS.md

This file provides guidance to Codex (Codex.ai/code) when working with code in this repository.

## Project Overview

NEXORA is an enterprise-grade modular monolith platform featuring:
- **Backend**: .NET 10 with Clean Architecture (DDD, CQRS, MediatR)
- **Frontend**: Next.js 16 with Modular Clean Architecture (MVVM)
- **CLI**: Node.js-based code generator with 110+ commands
- **Studio**: Visual developer dashboard (Express + Socket.io + Next.js)

## Repository Structure

```
NEXORA/
├── NEXORA-Backend/          # .NET 10 backend (modular monolith)
├── NEXORA-Frontend/         # Next.js 16 frontend
├── tools/
│   ├── nexora-cli/          # Code generation CLI (v3.5)
│   └── nexora-studio/       # Visual developer dashboard
├── docs/                    # Technical documentation
└── nexora.config.json       # Monorepo configuration
```

## Common Commands

### Development

```bash
# Backend
cd NEXORA-Backend
dotnet restore
dotnet run --project src/Host/API/API.csproj

# Frontend
cd NEXORA-Frontend
pnpm install
pnpm dev

# Using CLI (from project root)
nexora dev backend          # Start backend
nexora dev frontend         # Start frontend
nexora dev all             # Start both
```

### Building

```bash
# Backend
cd NEXORA-Backend
dotnet build
dotnet build --configuration Release

# Frontend
cd NEXORA-Frontend
pnpm build

# Using CLI
nexora build backend
nexora build frontend
nexora build all
```

### Testing

```bash
# Backend tests
cd NEXORA-Backend
dotnet test                                    # All tests
dotnet test tests/Core.Domain.Tests           # Specific project
dotnet test --filter "FullyQualifiedName~EntityTests"  # Specific test

# Frontend tests
cd NEXORA-Frontend
pnpm test                  # Run tests
pnpm test:ui              # Vitest UI
pnpm test:coverage        # With coverage

# Using CLI
nexora test backend
nexora test frontend --coverage
nexora test all
```

### Database Migrations

```bash
# Add migration (all 3 providers: SQL Server, Oracle, PostgreSQL)
nexora db add-migration Initial -m Identity

# Add migration for specific provider
nexora db add-migration AddColumn -m Identity -p SqlServer

# Apply migrations (auto-detects provider from appsettings.json)
nexora db update -m Identity
nexora db update --all              # Update all modules

# Remove last migration
nexora db remove-migration -m Identity

# Database management
nexora db seed                      # Run production seeders
nexora db seed --dev               # Run dev seeders
nexora db reset -m Identity --confirm  # Drop and recreate
nexora db status --all             # Check migration status
```

### Code Generation

```bash
# Create new full-stack module
nexora new-module Products

# Create new entity/feature in existing module
nexora new-feature Products Invoice -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"

# Remove module or feature
nexora remove-module Products --confirm
nexora remove-feature Products Invoice --confirm
```

## Architecture Overview

### Backend Architecture (.NET 10)

The backend follows **Modular Monolith + Clean Architecture** with strict layer separation:

#### Core Layer (Shared Kernel)
- **Core.Domain**: Base entities (`Entity<TId>`, `AuditableEntity`), value objects, common interfaces
- **Core.Application**: MediatR pipeline, behaviors (validation, authorization, audit), `ICommand<T>`, `IQuery<T>`, Result pattern
- **Core.Infrastructure**: Database providers (SQL Server/Oracle/PostgreSQL), caching (Redis), background jobs, middleware

#### Module Structure (3-Project Pattern)
Each module follows DDD boundaries with 3 projects:

```
Modules/{ModuleName}/
├── {Module}.Domain/              # Business Logic (no dependencies)
│   ├── Entities/                # Rich domain entities
│   ├── ValueObjects/            # Value objects
│   ├── Interfaces/              # Repository interfaces
│   └── Specifications/          # Query specifications
├── {Module}.Application/         # Use Cases (depends on Domain only)
│   ├── Commands/                # Write operations (ICommand<Result<T>>)
│   ├── Queries/                 # Read operations (IQuery<T>)
│   ├── DTOs/                    # Data Transfer Objects
│   ├── Mapping/                 # AutoMapper profiles
│   └── Validators/              # FluentValidation
└── {Module}.Infrastructure/      # Implementation Details
    ├── Persistence/             # EF Core DbContext, repositories
    ├── Configurations/          # EF entity configurations
    └── BackgroundJobs/          # Scheduled jobs
```

**Key Patterns:**
- **CQRS**: Commands (write) and Queries (read) are separated via MediatR
- **Result Pattern**: No exceptions for business logic - use `Result<T>` everywhere
- **Repository Pattern**: Interfaces in Domain, implementations in Infrastructure
- **Unit of Work**: `IUnitOfWork` for transaction management
- **Soft Delete**: All entities use `IsDeleted` + `DeletedAt` (never hard delete)
- **Optimistic Concurrency**: `RowVersion` on all auditable entities
- **Specification Pattern**: Complex queries built using specifications

#### MediatR Pipeline Behaviors (in order)
1. **Validation** → FluentValidation checks
2. **Authorization** → Permission/role checks
3. **Audit** → Log changes for write operations
4. **Transaction** → Wrap handlers in UnitOfWork
5. **Handler Execution**

#### Database Support
The backend supports **three database providers** via configuration only (no code changes):
- **SQL Server** (default): `"Provider": "SqlServer"`
- **Oracle**: `"Provider": "Oracle"`
- **PostgreSQL**: `"Provider": "PostgreSql"`

Migrations are maintained separately for each provider in `Migrations/{Provider}/` folders.

**Database Modes:**
- **Single Mode**: All modules share one connection string (typical monolith)
- **Multi Mode**: Each module has its own database (microservice-ready)

Controlled by `appsettings.json`:
```json
{
  "Database": {
    "Mode": "Single",  // or "Multi"
    "Provider": "SqlServer"
  }
}
```

#### Module Registration (Monolith vs Microservice)
The backend supports both deployment modes via the `MODULE_NAME` environment variable:

- **Monolith** (default): `MODULE_NAME=""` → All modules load
- **Gateway**: `MODULE_NAME="Gateway"` → YARP proxy only (no modules)
- **Microservice**: `MODULE_NAME="Identity"` → Only Identity module loads

See `Program.cs` lines 66-100 for module conditional loading.

### Frontend Architecture (Next.js 16)

The frontend uses **Modular Clean Architecture** with SOLID principles and a strict **Sub-Module pattern**:

```
src/
├── app/                    # Next.js App Router (route connectors only)
│   ├── (auth)/            # Auth routes
│   └── (modules)/         # Protected module routes
├── core/                  # Shared Infrastructure
│   ├── common/            # Utilities (Result, sanitize, format)
│   ├── crud/              # Generic CRUD engine (DataTable, forms)
│   ├── locales/           # i18n dictionaries (en.ts, ar.ts, module-registry.ts)
│   ├── network/           # API service (Axios + interceptors)
│   ├── providers/         # React providers (auth, language, query)
│   ├── store/             # Zustand stores (auth, UI, toast)
│   └── ui/                # Shadcn/ui design system (65+ components)
└── modules/               # Feature Modules (sub-module architecture)
    └── {module}/
        ├── di.ts          # DI container (wires ALL sub-modules)
        ├── index.ts       # Public barrel exports
        ├── {sub-module-a}/         # Sub-module A
        │   ├── index.ts            # Sub-module barrel
        │   ├── locales/            # Sub-module-owned translations (en, ar)
        │   └── src/
        │       ├── domain/         # Business Logic (Pure TS)
        │       │   ├── entities/   # Rich domain entities
        │       │   └── interfaces/ # Repository contracts
        │       ├── data/           # Data Access
        │       │   ├── models/     # API DTOs
        │       │   ├── mappers/    # DTO ↔ Entity mappers
        │       │   ├── services/   # API call implementations
        │       │   └── repositories/ # Wraps service + mapper
        │       └── presentation/   # UI (SOLID)
        │           ├── viewmodels/ # Business logic + state
        │           ├── views/      # Pure UI components (~60 lines)
        │           └── components/ # Reusable sections
        └── {sub-module-b}/         # Sub-module B (same pattern)
```

**⚠️ NEVER create a root-level `src/` or `locales/` folder inside a module. All code and locales MUST live in named sub-modules.**

**Key Patterns:**
- **MVVM**: Views are dumb UI, ViewModels handle all logic
- **Clean Architecture**: Domain → Data → Presentation (dependencies point inward)
- **Sub-Module Architecture**: Each feature/page is a self-contained sub-module
- **State Management**: TanStack Query (server state) + Zustand (client state)
- **Generic CRUD Engine**: Reusable table system with column helpers
- **Type Safety**: End-to-end TypeScript + Zod validation
- **Dependency Injection**: `di.ts` per module with `getModuleApiService()`
- **Locale Ownership**: Each sub-module owns its own locales, registered in `module-registry.ts`

**Module Boundaries:**
- Views NEVER import data layer directly
- ViewModels NEVER import IApiService directly (use repository abstractions)
- Each sub-module has isolated domain/data/presentation layers
- The primary sub-module absorbs shared locale keys (nav titles, statuses)

### CLI Tool (nexora-cli)

The CLI is a Node.js TypeScript tool with 110+ commands for scaffolding, database management, testing, and architecture intelligence.

**Location**: `tools/nexora-cli/`

**Build & Link:**
```bash
cd tools/nexora-cli
npm install
npm run build
npm link  # Makes 'nexora' available globally
```

**After modifying CLI source:**
```bash
nexora build cli  # or: cd tools/nexora-cli && npm run build
```

**Important**: Always run `nexora` commands from the **NEXORA root directory** (where `nexora.config.json` exists).

## Key Configuration Files

### Backend
- `NEXORA-Backend/src/Host/API/appsettings.json` - Main configuration
- `NEXORA-Backend/src/Host/API/appsettings.Development.json` - Dev overrides
- `NEXORA-Backend/NEXORA-Backend.sln` - Solution file
- `NEXORA-Backend/src/Host/API/Program.cs` - Application entry point

**Critical Config Sections:**
```json
{
  "Database": {
    "Mode": "Single",  // or "Multi" for microservices
    "Provider": "SqlServer",  // or "Oracle" or "PostgreSql"
    "ConnectionString": "..."
  },
  "Jwt": {
    "Secret": "CHANGE-THIS-IN-PRODUCTION",  // 32+ chars
    "Issuer": "...",
    "Audience": "..."
  },
  "IdEncryption": {
    "Key": "CHANGE-THIS-IN-PRODUCTION"  // 32+ chars
  }
}
```

### Frontend
- `NEXORA-Frontend/.env` - Environment variables (not in git)
- `NEXORA-Frontend/.env.example` - Template for .env
- `NEXORA-Frontend/package.json` - Dependencies
- `NEXORA-Frontend/next.config.ts` - Next.js configuration

**Key Environment Variables:**
```bash
NEXT_PUBLIC_API_URL=https://localhost:5001/api  # Backend API URL
NEXT_PUBLIC_ENTITLEMENTS_API_URL=              # Module-specific (optional)
```

### CLI
- `nexora.config.json` - Monorepo paths and settings
- `tools/nexora-cli/package.json` - CLI dependencies
- `tools/nexora-cli/src/config/nexora-config.ts` - Config loader

## Important Implementation Details

### Authentication & Authorization

**Backend:**
- JWT tokens with refresh token rotation
- Two authorization attributes:
  - `[AdminOnly]` - Requires admin JWT
  - `[UserOnly]` - Requires user (client) JWT
  - `[PermissionRequired("permission.key")]` - Dynamic permission check
- Permissions seeded at startup in `PermissionSeeder.cs`
- Multi-tenant: Current tenant resolved from JWT claims

**Frontend:**
- JWT stored in httpOnly cookie (server-side)
- Refresh token rotation handled automatically by API interceptor
- Permission checking: `usePermission("permission.key")` hook
- UI gating: `<PermissionGate permission="...">` component
- **Important**: Frontend permission checks are UX-only; backend is the security gatekeeper

### Localization (i18n)

**Backend:**
- JSON files: `src/Modules/{Module}/{Module}.Application/Locales/{lang}.json`
- Supported: `en`, `ar`
- Access via `ILocalizer` service

**Frontend:**
- Dictionary files: `src/core/locales/{lang}.ts`
- Hook: `const { t, language, direction, setLanguage } = Language()`
- Usage: `t('common.loading')` or `t('errors.minLength', { min: 5 })`
- RTL/LTR auto-switching based on language

### API Versioning
- URL-based: `/api/v1/{endpoint}`
- Version header: `X-API-Version: 1.0`
- Swagger UI: `https://localhost:5001/swagger`

### Rate Limiting
- DDoS protection: Global limits
- Per-user: `[EnableRateLimiting("per-user")]` on controllers (100 req/min)
- Auth endpoints: 10 req/5 min (stricter)

### Caching Strategy
- Redis (primary) with in-memory fallback
- Cache keys: `{tenant}:{module}:{entity}:{id}`
- Automatic invalidation on write operations
- Query result caching with TTL

### Background Jobs
- Multi-provider support: Native, Hangfire, Quartz.NET
- Configured via `appsettings.json`: `BackgroundJobs.Provider`
- Soft-delete cleanup jobs run daily at 3 AM
- Job registration is fully automatic via the `IAutoRegisteredJob` interface pattern in `BackgroundJobsConfiguration.cs`. Never manually register jobs; just implement the interface and register the factory delegate in DI.
- **New Rule:** When creating a new background job, it MUST follow the `IAutoRegisteredJob` lifecycle pattern and auto-discovery. Do NOT manually register jobs. Use `nexora add-bg-service <Module>` CLI command where applicable.

### Documentation Workflow (MANDATORY)
- **ALL technical documentation lives in the frontend docs portal.**
- **NEVER** create `.md` files in `docs/` or the project root for developer/architecture docs.
- **Location:** `NEXORA-Frontend/src/modules/docs/src/data/content/{category}/{page}.ts`
- **Translations:** Must be provided for all 7 languages in `locales/pages/{category}/{lang}.ts`.
- **Generation:** Use the `nexora docs sync` CLI command to automatically sync and generate the markdown files. **This is the ONLY way documentation should be updated.**
- **New Rule:** When you need to update docs, DO NOT edit markdown files directly. Instead, update the TypeScript source files and run `nexora docs sync`.

### Security Features
- CSRF protection: Double-submit cookie pattern
- Replay protection: Timestamp + nonce validation
- Encrypted IDs: AES encryption for all entity IDs in API transit
- Field-level security: Restricted fields per role per entity
- File upload validation: Extension whitelist, size limits, content-type checks

## Code Style & Conventions

### Backend (C#)
- **Naming**: PascalCase for classes/methods, camelCase for parameters/locals
- **Result Pattern**: Return `Result<T>` from handlers, not throw exceptions for business errors
- **Async**: All I/O operations must be async (`async Task<Result<T>>`)
- **Entity IDs**: Always `Guid` (never `int` or `long`)
- **Constructor Injection**: Use primary constructors where possible (.NET 10)
- **Records**: Use `record` for DTOs and immutable data
- **File Organization**: One class per file, file name matches class name

**Example Command Handler:**
```csharp
public sealed class CreateInvoiceCommandHandler : IRequestHandler<CreateInvoiceCommand, Result<Guid>>
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IInvoiceRepository _invoiceRepository;

    public async Task<Result<Guid>> Handle(CreateInvoiceCommand request, CancellationToken cancellationToken)
    {
        var invoice = Invoice.Create(request.Title, request.Amount);
        await _invoiceRepository.AddAsync(invoice, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result<Guid>.Success(invoice.Id);
    }
}
```

### Frontend (TypeScript)
- **Naming**: PascalCase for components/types, camelCase for variables/functions, kebab-case for files
- **Hooks**: Prefix custom hooks with `use` (e.g., `useAdminViewModel`)
- **Components**: Functional components only (no class components)
- **Props**: Use TypeScript interfaces, suffix with `Props`
- **Async**: Use `async/await` (not `.then()`)
- **Imports**: Absolute imports from `@/` (configured in tsconfig)
- **State**: TanStack Query for server state, Zustand for client state

**Example ViewModel:**
```typescript
export function useInvoiceViewModel() {
  const { data, isLoading } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => invoiceRepository.getAll(),
  });

  const mutation = useMutation({
    mutationFn: (invoice: Invoice) => invoiceRepository.create(invoice),
    onSuccess: () => {
      queryClient.invalidateQueries(['invoices']);
      toast.success('Invoice created');
    },
  });

  return { invoices: data, isLoading, createInvoice: mutation.mutate };
}
```

### CLI (TypeScript/Node.js)
- **Commands**: Use Commander.js pattern in `src/commands/`
- **Templates**: Handlebars files in `templates/{backend|frontend}/`
- **Naming Conversions**: Use `utils/naming.ts` for case conversions
- **File Operations**: Use `utils/file-ops.ts` (not raw fs)
- **Logging**: Use `utils/logger.ts` (colored output with chalk)

## Working with Modules

### Creating a New Backend Module

1. Use the CLI (recommended):
```bash
nexora new-module Products
```

This generates:
- 3 projects: `Products.Domain`, `Products.Application`, `Products.Infrastructure`
- Wires into: `.sln`, `API.csproj`, `Program.cs`, `appsettings.json`, `docker-compose.yml`
- Seeds permissions
- Creates initial entity (Product)

2. Manual steps if needed:
- Register module in `Program.cs` (conditional block)
- Add database connection string to `appsettings.json`
- Run migrations: `nexora db add-migration Initial -m Products`
- Update database: `nexora db update -m Products`

### Creating a New Frontend Module

1. Use the CLI:
```bash
nexora new-module Products --frontend-only
```

This generates:
- Module structure: `src/modules/products/`
- Route page: `src/app/(modules)/products/page.tsx`
- Wires into: `.env`, `api-factory.ts`, `permissions.ts`

2. Directory structure created (sub-module architecture):
```
src/modules/products/
├── di.ts                          # DI container (wires all sub-modules)
├── index.ts                       # Public barrel exports
└── products/                      # Primary sub-module (same name for single-feature modules)
    ├── index.ts                   # Sub-module barrel
    ├── locales/                   # Sub-module-owned translations
    │   ├── products.en.ts
    │   ├── products.ar.ts
    │   └── index.ts
    └── src/
        ├── domain/
        │   ├── entities/Product.ts
        │   └── interfaces/
        ├── data/
        │   ├── models/
        │   ├── mappers/
        │   ├── services/
        │   └── repositories/
        └── presentation/
            ├── viewmodels/
            ├── views/
            └── components/
```

### Adding a New Feature (Entity) to Existing Module

```bash
nexora new-feature Products Invoice -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"
```

This generates:
- **Backend** (18 files): Entity, Repository, Commands (3), Queries (2), DTOs (4), Mapper, EF Config, Controller
- **Frontend** (8 files): Entity, Repository, Model, Mapper, ViewModel, ListView, Route page
- Wires permissions, DbSet, DI registrations

## Troubleshooting

### Backend Build Errors
```bash
# Clean and rebuild
cd NEXORA-Backend
dotnet clean
dotnet restore
dotnet build
```

### Frontend Build Errors
```bash
# Clean node_modules and reinstall
cd NEXORA-Frontend
rm -rf node_modules .next
pnpm install
pnpm build
```

### Database Migration Errors
```bash
# Check migration status
nexora db status --all

# Remove bad migration and recreate
nexora db remove-migration -m ModuleName
nexora db add-migration FixedMigration -m ModuleName
nexora db update -m ModuleName
```

### CLI Not Found After Build
```bash
# Rebuild and relink
cd tools/nexora-cli
npm run build
npm link
```

### Port Already in Use
```bash
# Backend (default: 5001)
# Change in launchSettings.json or run with custom port:
dotnet run --project src/Host/API --urls "https://localhost:5002"

# Frontend (default: 3000)
pnpm dev -- -p 3001
```

## Additional Resources

- **Backend README**: `NEXORA-Backend/README.md` - Detailed backend documentation
- **Frontend README**: `NEXORA-Frontend/README.md` - Detailed frontend documentation
- **CLI README**: `tools/nexora-cli/README.md` - Complete CLI reference (110+ commands)
- **Docs**: `docs/` - Technical reference documentation
- **API Documentation**: Run backend and visit `https://localhost:5035/swagger`

## Default Credentials

**Development Environment:**
- **Super Admin**: `superadmin` / `P@ssw0rd`
- **Swagger UI**: `https://localhost:5035/swagger`
- **Frontend**: `http://localhost:3000`

**Production:** Always change default credentials and rotate secrets before deployment.
