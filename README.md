# SCRIPE

**Modular Monolith Platform** - enterprise-grade SCRIPE foundation for identity, tenancy, entitlements, compliance, docs, plugins, marketplace, and vertical-ready business applications.

Current strategic direction:

```text
SCRIPE is the platform.
Football Academy OS is the first vertical wedge.
```

Football Academy OS Release 1 planning lives under `SCRIPE-Vertical/` and must include Academy Web Portal, Flutter Coach App, SCRIPE horizontal foundation, Sports Core, and Football Intelligence Engine together. See `SCRIPE-Vertical/README.md` before starting any Football OS work.

## Repository Structure

```
SCRIPE/
├── SCRIPE-Backend/        ← ASP.NET Core 10 · DDD · AstraFlow · CQRS
├── SCRIPE-Frontend/       ← Next.js 15 · TypeScript · Modular Clean Architecture
├── SCRIPE-Vertical/       ← Vertical strategy, validation, showcase, and handoff material
├── tools/
│   ├── scripe-cli/        ← CLI v3.5 — 110+ commands across 14 categories
│   └── scripe-studio/     ← Visual Developer Dashboard v3.5 (Engine + UI)
├── docs/                  ← Legacy/exported reference; durable docs live in frontend docs portal source
├── docs-commercial/       ← Enterprise commercial documentation
├── helm/                  ← Kubernetes Helm charts
└── scripe.config.json     ← Monorepo configuration
```

## Quick Start

### Clone with Submodules

```bash
git clone --recurse-submodules https://github.com/SCRIPE-org/SCRIPE.git
cd SCRIPE
```

### CLI Setup (First Time)

```bash
node tools/setup.js
```

### Using the CLI (Recommended)

```bash
# Start everything (backend + frontend) in dev mode
scripe dev all

# Or start individually
scripe dev frontend
scripe dev backend
```

### Using SCRIPE Studio

```bash
# Launch the visual developer dashboard
scripe studio --dev

# Or production mode
scripe studio
```

### Manual Setup

```bash
# Backend
cd SCRIPE-Backend
dotnet restore
dotnet run --project src/Host/API

# Frontend
cd SCRIPE-Frontend
pnpm install
pnpm dev
```

## Production

```bash
# Build everything
scripe build all

# Start production servers (auto-opens browser)
scripe start all

# With pre-compiled backend DLL (faster startup)
scripe start all --published

# Without auto-browser (CI/headless)
scripe start all --no-browser
```

## Architecture

| Layer | Technology | Description |
|---|---|---|
| **Backend** | ASP.NET Core 10, EF Core, AstraFlow | Modular Monolith + DDD, Dynamic RBAC, Versioned API (v1) |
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
- 🛠️ **SCRIPE Studio** — Visual developer dashboard with module management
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
scripe --help           # See all 110+ commands
scripe info             # Platform diagnostics dashboard
scripe doctor           # Check prerequisites
```

## License

**Proprietary** — © 2025-2026 Seif Moustafa. All rights reserved. See [LICENSE](./LICENSE) for full terms.

## Community

- [Contributing Guide](./CONTRIBUTING.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)
- [Security Policy](./SECURITY.md)
- [Changelog](./CHANGELOG.md)
