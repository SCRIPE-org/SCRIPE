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
├── SCRIPE-Frontend/       ← Next.js 16 · React 19 · TypeScript · Modular Clean Architecture
├── SCRIPE-Vertical/       ← Vertical strategy, validation, showcase, and handoff material
├── SCRIPE-Dev-Tools/      ← Developer Toolchain (v5.x)
│   ├── scripe-cli/        ← CLI v5.1.3 — 202 commands across 11 categories (111 templates)
│   ├── scripe-codegen/    ← @scripe/codegen v5.0.0 — Pure SSOT codegen & blueprint engine
│   └── scripe-studio/     ← Visual Developer Dashboard v5.1.0 (Engine + UI)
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
| **Frontend** | Next.js 16, React 19, TypeScript | Modular Clean Architecture, MVVM |
| **Database** | SQL Server, PostgreSQL, Oracle | Multi-tenant with RLS & data scoping |
| **Auth** | JWT + Refresh Tokens | 2FA, Session Management, Impersonation |
| **CLI** | Node.js, Commander, `@scripe/codegen` | 202 commands across 11 categories, 111 Handlebars templates |
| **Studio** | Express 5 + Socket.io + Next.js 16 | Visual dashboard (22 routes, 182 endpoints), real-time execution |

## Key Features

- 🔐 **Dynamic RBAC** — Role-based access with field-level restrictions
- 🏢 **Multi-Tenancy** — Hierarchical tenant tree with cascading permissions
- 🌍 **Localization** — Arabic + English with JSON-based locale engine
- 📊 **Audit System** — Full request/entity/security logging with SignalR
- 🔄 **API Versioning** — URL-based versioning (`/api/v1/...`)
- ♻️ **Recycle Bin** — Soft delete with bulk restore
- 🛠️ **SCRIPE Studio v5.1** — Visual developer dashboard with Relations Canvas, 26 generators, and real-time terminal
- ⚡ **CLI v5.1.3** — 202 commands for scaffolding, builds, Multi-DB & RLS, AstraFlow, crypto, docs, and 99 `arch-check` rules

## CLI Quick Reference

| Category | Commands |
|---|---|
| **Scaffolding** | `new-module`, `new-feature`, `new-event`, `new-spec`, `new-validator`, `new-enum`, `new-dto`, `new-mapper`, `new-repository`, `new-service`, `new-seeder`, `new-test`, `new-controller`, `new-job` |
| **Dev & Build** | `dev`, `build`, `start`, `check`, `lint`, `format`, `install`, `restore` |
| **Database & RLS** | `db add-migration`, `db update`, `db diff`, `db seed`, `db reset`, `db status`, `db backup`, `db restore`, `db rls status\|apply\|verify\|setup-dev-role`, `db outbox` |
| **Studio & AstraFlow** | `studio`, `studio --dev`, `studio build`, `astraflow status\|inspect\|validate\|graph\|baseline\|compare` |
| **Docker & Crypto** | `docker up\|down\|build\|logs\|status`, `crypto status\|verify\|rotate\|rewrap\|all` |
| **Quality & Docs** | `test`, `e2e`, `audit`, `analyze`, `validate-locales`, `arch-check` (99 rules), `docs sync\|validate\|export\|ci` |
| **Architecture** | `graph`, `stats`, `diff`, `inspect`, `unused`, `complexity`, `coverage merge`, `search` |
| **Enterprise** | `cache flush`, `cache stats`, `tenant list`, `webhook test`, `feature toggle`, `benchmark` |
| **Security** | `license check`, `secret-scan`, `cors check`, `permissions audit` |

```bash
scripe --help           # See all 202 commands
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
