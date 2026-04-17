# NEXORA

**Modular Monolith Platform** — Enterprise-grade Identity & Access Management with Dynamic RBAC, Multi-Tenancy, and Modular Architecture.

## Repository Structure

```
NEXORA/
├── NEXORA-Backend/        ← ASP.NET Core 10 · DDD · MediatR · CQRS
├── NEXORA-Frontend/       ← Next.js 15 · TypeScript · Modular Clean Architecture
├── tools/
│   ├── nexora-cli/        ← CLI v3.5 — 110+ commands across 14 categories
│   └── nexora-studio/     ← Visual Developer Dashboard v3.5 (Engine + UI)
├── docs/                  ← Technical documentation (60+ pages)
├── docs-commercial/       ← Enterprise commercial documentation
├── helm/                  ← Kubernetes Helm charts
└── nexora.config.json     ← Monorepo configuration
```

## Quick Start

### Clone with Submodules

```bash
git clone --recurse-submodules https://github.com/seifmoustafa/NEXORA.git
cd NEXORA
```

### Using the CLI (Recommended)

```bash
# Start everything (backend + frontend) in dev mode
nexora dev all

# Or start individually
nexora dev frontend
nexora dev backend
```

### Using NEXORA Studio

```bash
# Launch the visual developer dashboard
nexora studio --dev

# Or production mode
nexora studio
```

### Manual Setup

```bash
# Backend
cd NEXORA-Backend
dotnet restore
dotnet run --project src/Host/API

# Frontend
cd NEXORA-Frontend
pnpm install
pnpm dev
```

## Production

```bash
# Build everything
nexora build all

# Start production servers (auto-opens browser)
nexora start all

# With pre-compiled backend DLL (faster startup)
nexora start all --published

# Without auto-browser (CI/headless)
nexora start all --no-browser
```

## Architecture

| Layer | Technology | Description |
|---|---|---|
| **Backend** | ASP.NET Core 10, EF Core, MediatR | Modular Monolith + DDD, Dynamic RBAC, Versioned API (v1) |
| **Frontend** | Next.js 15, TypeScript | Modular Clean Architecture, MVVM |
| **Database** | SQL Server, PostgreSQL, Oracle | Multi-tenant with data scoping |
| **Auth** | JWT + Refresh Tokens | 2FA, Session Management, Impersonation |
| **CLI** | Node.js, Commander | 110+ commands, 66 Handlebars templates |
| **Studio** | Express + Socket.io + Next.js | Visual dashboard, real-time command execution |

## Key Features

- 🔐 **Dynamic RBAC** — Role-based access with field-level restrictions
- 🏢 **Multi-Tenancy** — Hierarchical tenant tree with cascading permissions
- 🌍 **Localization** — Arabic + English with JSON-based locale engine
- 📊 **Audit System** — Full request/entity/security logging with SignalR
- 🔄 **API Versioning** — URL-based versioning (`/api/v1/...`)
- ♻️ **Recycle Bin** — Soft delete with bulk restore
- 🛠️ **NEXORA Studio** — Visual developer dashboard with module management
- ⚡ **CLI v3.5** — 110+ commands for scaffolding, builds, migrations, architecture intelligence, and more

## CLI Quick Reference

| Category | Commands |
|---|---|
| **Scaffolding** | `new-module`, `new-feature`, `new-event`, `new-spec`, `new-validator`, `new-enum`, `new-dto`, `new-mapper`, `new-repository`, `new-service`, `new-seeder`, `new-test`, `new-controller`, `new-job` |
| **Dev & Build** | `dev`, `build`, `start`, `check`, `lint`, `format`, `install`, `restore` |
| **Database** | `db add-migration`, `db update`, `db seed`, `db reset`, `db status`, `db backup`, `db compare`, `db snapshot`, `db history`, `db export`, `db import` |
| **Studio** | `studio`, `studio --dev`, `studio build` |
| **Docker** | `docker up`, `docker down`, `docker build`, `docker logs`, `docker status` |
| **Quality** | `test`, `e2e`, `audit`, `analyze`, `validate-locales`, `arch-check` |
| **Architecture** | `graph`, `stats`, `diff`, `inspect`, `unused`, `complexity`, `coverage merge`, `search` |
| **Enterprise** | `cache flush`, `cache stats`, `tenant list`, `webhook test`, `feature toggle`, `benchmark` |
| **Security** | `license check`, `secret-scan`, `cors check`, `permissions audit` |

```bash
nexora --help           # See all 110+ commands
nexora info             # Platform diagnostics dashboard
nexora doctor           # Check prerequisites
```

## License

**Proprietary** — © 2025-2026 Seif Moustafa. All rights reserved. See [LICENSE](./LICENSE) for full terms.

## Community

- [Contributing Guide](./CONTRIBUTING.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)
- [Security Policy](./SECURITY.md)
- [Changelog](./CHANGELOG.md)
