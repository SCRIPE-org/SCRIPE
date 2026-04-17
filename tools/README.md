# 🛠️ NEXORA Developer Tools

> **v3.5.0** — The complete developer toolchain for the NEXORA modular monolith platform.

This directory contains two interconnected tools that power the entire NEXORA development workflow — from scaffolding a new module, to running migrations across 3 database providers, to monitoring production health.

---

## Table of Contents

- [Overview](#overview)
- [How They Work Together](#how-they-work-together)
- [Quick Start](#quick-start)
- [CLI: Complete Command Reference](#cli-complete-command-reference)
  - [Module & Feature Lifecycle](#1-module--feature-lifecycle)
  - [Granular Code Generators](#2-granular-code-generators)
  - [Database Lifecycle](#3-database-lifecycle)
  - [Build & Dev Servers](#4-build--dev-servers)
  - [Production Servers](#5-production-servers)
  - [Code Quality & CI](#6-code-quality--ci)
  - [Architecture Intelligence](#7-architecture-intelligence)
  - [Enterprise & DevOps](#8-enterprise--devops)
  - [Security & Compliance](#9-security--compliance)
  - [Package Management](#10-package-management)
  - [Docker Management](#11-docker-management)
  - [Environment & Secrets](#12-environment--secrets)
  - [Diagnostics & Info](#13-diagnostics--info)
  - [Localization](#14-localization)
  - [Testing & E2E](#15-testing--e2e)
  - [Release & Rebranding](#16-release--rebranding)
- [Studio: Complete Feature Reference](#studio-complete-feature-reference)
  - [Pages & UI](#studio-pages--ui)
  - [Engine API Endpoints](#studio-engine-api-endpoints)
  - [Command Palette](#studio-command-palette)
  - [WebSocket Protocol](#studio-websocket-protocol)
- [Configuration System Deep Dive](#configuration-system-deep-dive)
  - [Backend Config Priority Chain](#backend-config-priority-chain)
  - [appsettings.json → .env Conversion](#appsettingsjson--env-conversion)
  - [Secret Detection (Auto-Masking)](#secret-detection-auto-masking)
- [Property Syntax DSL](#property-syntax-dsl)
- [Technology Stack](#technology-stack)
- [Build Verification](#build-verification)

---

## Overview

| Tool | Path | Description | Detailed Docs |
|---|---|---|---|
| **nexora-cli** | `tools/nexora-cli/` | Command-line interface with **110+ commands** across 14 categories for scaffolding, builds, migrations, architecture intelligence, enterprise ops, and security compliance | [nexora-cli/README.md](./nexora-cli/README.md) (2,132 lines) |
| **nexora-studio** | `tools/nexora-studio/` | Visual developer dashboard with **122 API endpoints**, real-time WebSocket command streaming, 19 route pages, and a premium Next.js 15 UI | [nexora-studio/README.md](./nexora-studio/README.md) (1,166 lines) |

---

## How They Work Together

```
┌─────────────────────────────────────────────────────────────────┐
│                    Developer Interaction                        │
│                                                                 │
│   Terminal (CLI)                  Browser (Studio UI)            │
│   ─────────────                  ──────────────────             │
│   $ nexora new-module Products   http://localhost:4200           │
│        │                              │                         │
│        ▼                              ▼                         │
│   nexora CLI binary              Studio Engine (Express)        │
│   (Commander.js)                 port 4201                      │
│        │                              │                         │
│        ▼                              ▼                         │
│   child_process.spawn ◄──────── executeCommand()                │
│        │                              │                         │
│        ▼                              ▼                         │
│   File system operations         Socket.io streaming            │
│   .NET / pnpm / docker          Real-time output → UI           │
│                                                                 │
│   Shared: nexora.config.json, appsettings.json, .env files     │
└─────────────────────────────────────────────────────────────────┘
```

### Architecture

- The **CLI** is the core engine — it performs all file operations, scaffolding, builds, migrations, and code generation directly.
- **Studio** wraps the CLI with a visual UI. Every button click in Studio translates to a CLI command execution via the Engine.
- The **Engine** (Express + Socket.io + SQLite) acts as a secure proxy: it validates session tokens, sanitizes inputs, and streams command output back to the UI in real-time.
- Both tools share the same `nexora.config.json` for project structure discovery.

### What You Can Do in Studio That You Can't in CLI

Studio adds these capabilities on top of the CLI:

| Feature | CLI | Studio |
|---|---|---|
| Execute any command | ✅ | ✅ (via Engine proxy) |
| Real-time streaming output | Terminal only | WebSocket to browser |
| Command history with search | `history` command | SQLite + searchable UI |
| Health score monitoring | — | Live 0-100 score with sparkline |
| Activity feed | — | Live-updating action stream |
| Confirmation dialogs | Terminal prompts | 3-tier visual system (Info/Warning/Critical) |
| Module dependency graph | Text output | Mermaid visualization |
| Command palette | — | Ctrl+K with 75 entries |

---

## Quick Start

### CLI Setup

```bash
cd tools/nexora-cli
npm install
npm run build
npm link          # Makes 'nexora' available globally
```

After linking, run `nexora --help` from anywhere inside the NEXORA project.

> **Important:** Always run `nexora` commands from the **NEXORA root directory** (where `nexora.config.json` lives).

### Studio Launch

```bash
# From the NEXORA root directory:
nexora studio --dev          # Dev mode with hot-reload for both engine + UI
nexora studio                # Production mode (pre-built, faster startup)
nexora studio build          # Build engine (tsc) + UI (next build) without starting
nexora studio --no-browser   # Start without opening browser
nexora studio --port 4300    # Custom UI port (default: 4200)
nexora studio --engine-port 4301  # Custom engine port (default: 4201)
```

### First Launch Checklist

1. Run `nexora studio --dev` from the project root
2. Wait for both engine (`:4201`) and UI (`:4200`) to start
3. Browser opens automatically to `http://localhost:4200`
4. Dashboard loads with live health score and activity feed
5. Use `Ctrl+K` to open Command Palette for quick actions

---

## CLI: Complete Command Reference

### 1. Module & Feature Lifecycle

#### `nexora new-module <Name>`

Create a new full-stack module (backend 3-project structure + frontend module).

| Option | Description |
|---|---|
| *(none)* | Full-stack: backend + frontend |
| `--backend-only` | Generate only the backend module (Domain + Application + Infrastructure) |
| `--frontend-only` | Generate only the frontend module |
| `--entity <name>` | Custom name for the first entity (default: singularized module name) |
| `--with-no-entity` | Create bare skeleton without initial CRUD entity |
| `--no-cache` | Skip Redis cache integration on queries/commands |
| `--no-cleaner-bg-service` | Skip soft-delete cleanup background job generation |
| `--dry-run` | Preview all files that would be created without writing them |

**What gets auto-wired (backend):**

| File Modified | What's Added |
|---|---|
| `NEXORA-Backend.sln` | 3 project references with VS GUIDs |
| `API.csproj` | `<ProjectReference>` entries for Domain/Application/Infrastructure |
| `Program.cs` | `using` + conditional module registration block |
| `appsettings.json` | `Database.Modules.{Module}` connection string + `ServiceDiscovery.Services.{Module}` URL |
| `docker-compose.yml` | Module service block + gateway `ServiceDiscovery__Services__` env var |
| `BackgroundJobsConfiguration.cs` | DI registration + recurring job schedule |
| `PermissionSeeder.cs` | 4 CRUD permissions (`View`, `Create`, `Update`, `Delete`) with `RequiredModule = "{Module}"` |

**What gets auto-wired (frontend):**

| File Modified | What's Added |
|---|---|
| `src/app/(modules)/{kebab-name}/page.tsx` | Next.js route page (server component) |
| `.env` / `.env.example` | `NEXT_PUBLIC_{MODULE}_API_URL=` env var |
| `src/core/services/api-factory.ts` | `ENV_MAP` entry mapping module key to env var |
| `src/core/common/types/permissions.ts` | `SYSTEM_PERMISSIONS` constants + `PAGE_PERMISSIONS` route mapping |
| `src/core/locales/module-registry.ts` | Import + merge for module locale files |

**Examples:**

```bash
nexora new-module Products                    # Full stack (backend + frontend)
nexora new-module HR --backend-only           # Backend only
nexora new-module Dashboard --frontend-only   # Frontend only
nexora new-module Products --entity Item      # First entity named "Item" not "Product"
nexora new-module Reporting --with-no-entity  # Bare skeleton, add entities later
nexora new-module Products --dry-run          # Preview without creating files
```

---

#### `nexora new-feature <Module> <Entity> -p "<properties>"`

Generate full CRUD files for a new entity within an existing module.

| Option | Description |
|---|---|
| `-p, --properties <props>` | **(Required)** Property definitions string (see [Property Syntax DSL](#property-syntax-dsl)) |
| `--backend-only` | Generate only backend files |
| `--frontend-only` | Generate only frontend files |
| `--no-controller` | Skip REST controller generation |
| `--no-cache` | Skip cache integration |
| `--no-cleaner-bg-service` | Skip adding entity to soft-delete cleanup job |
| `--dry-run` | Preview files without creating them |

**Generated file count:**

| Stack | Files | Count |
|---|---|---|
| **Backend** | Entity, IRepository, SearchSpec, Commands (3), Queries (2), DTOs (4), Mapping, Repository, EF Config, Controller | 18 |
| **Frontend** | Entity, IRepository, IService, Model, Mapper, Repository, Service, ViewModel, ListView, Route page | 10 |

**Examples:**

```bash
# Full CRUD feature with typed properties
nexora new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required"

# Backend only with foreign key
nexora new-feature Products LineItem \
  -p "InvoiceId:FK:Invoice:required,Description:string:required,Quantity:int:required:min(1)" \
  --backend-only

# Preview what will happen
nexora new-feature Products Invoice -p "Title:string:required" --dry-run
```

---

#### `nexora remove-module [Name]`

Remove a module and undo **all** auto-wiring — both backend and frontend. **Destructive.**

| Option | Description |
|---|---|
| `--last` | Auto-detect the most recently created module |
| `--backend-only` | Only remove backend module files and wiring |
| `--frontend-only` | Only remove frontend module files and wiring |
| `--dry-run` | Preview what will be removed without making changes |
| `--confirm` | Skip interactive confirmation prompt |

**Protected modules** (cannot be removed via `--last`): `Identity` (backend), `_template`, `auth`, `docs`, `home`, `profile`, `system` (frontend).

---

#### `nexora remove-feature <Module> [Entity]`

Remove a CRUD entity from an existing module. **Destructive.**

| Option | Description |
|---|---|
| `--last` | Auto-detect the most recently created entity |
| `--backend-only` | Only remove backend entity files |
| `--frontend-only` | Only remove frontend entity files |
| `--dry-run` | Preview what will be removed |
| `--confirm` | Skip confirmation prompt |

---

#### `nexora add-bg-service <Module>` / `nexora remove-bg-service <Module>`

Add or remove a soft-delete cleanup background service to/from a module.

| Option | Description |
|---|---|
| `--dry-run` | Preview files without creating them |
| `--confirm` | (remove only) Skip confirmation prompt |

---

### 2. Granular Code Generators

These commands generate individual code artifacts for fine-grained control. All support `--dry-run`.

| Command | Inputs | Output |
|---|---|---|
| `nexora new-event <Module> <Event> -p "<props>"` | Module, Event name, Properties | Domain event + notification handler |
| `nexora new-spec <Module> <Entity> --filter "search,status"` | Module, Entity, Filters | Ardalis Specification class |
| `nexora new-validator <Module> <Command> -p "<rules>"` | Module, Command, Validation rules | FluentValidation validator |
| `nexora new-enum <Module> <Name> "Val1,Val2,Val3"` | Module, Name, Values | C# enum file |
| `nexora new-middleware <Name> [--wire]` | Name, Wire toggle | ASP.NET middleware + optional DI wiring |
| `nexora new-hook <Module> <useName>` | Module, Hook name | React custom hook (TanStack Query) |
| `nexora new-component <Module> <Name> --type view` | Module, Name, Type | React component file |
| `nexora new-page <route> --permission "perm.view"` | Route path, Permission | Next.js route page |
| `nexora new-dto <Module> <Entity> [-p "<props>"]` | Module, Entity, Properties | 4 DTO files (Response, ListResponse, CreateRequest, UpdateRequest) |
| `nexora new-mapper <Module> <Entity>` | Module, Entity | AutoMapper profile |
| `nexora new-repository <Module> <Entity>` | Module, Entity | Interface (Domain) + Implementation (Infrastructure) |
| `nexora new-service <Module> <Name>` | Module, Service name | Application service class |
| `nexora new-seeder <Module> <Name>` | Module, Seeder name | Database seeder + auto-wiring |
| `nexora new-test <Module> <Entity> [-t unit\|integration]` | Module, Entity, Type | xUnit test class (AAA pattern) |
| `nexora new-controller <Module> <Entity>` | Module, Entity | REST API controller with security decorators |
| `nexora new-job <Module> <Name> [-s "0 3 * * *"]` | Module, Job name, Cron | Background job + BGJobsConfiguration registration |
| `nexora new-integration-test <Module>` | Module | Full integration test project (WebApplicationFactory + SQLite) |
| `nexora scaffold full <Module> <Entity> -p "<props>"` | Module, Entity, Props | **ALL of the above in one shot** |

---

### 3. Database Lifecycle

All database commands work identically in `Single` (shared database) and `Multi` (per-module database) modes.

#### Core Commands

| Command | Description |
|---|---|
| `nexora db add-migration <Name> -m <Module>` | Generate migration for all 3 providers (SqlServer, Oracle, PostgreSql) |
| `nexora db add-migration <Name> -m <Module> -p Oracle` | Generate for a specific provider only |
| `nexora db update -m <Module>` | Apply migrations (auto-detects provider from `appsettings.json`) |
| `nexora db update --all` | Update every module at once |
| `nexora db update --all -p SqlServer` | Force a specific provider |
| `nexora db update -m Products 20240101_Init` | Apply up to a specific migration |
| `nexora db remove-migration -m <Module>` | Remove last migration from all 3 providers |
| `nexora db remove-migration -m <Module> -p PostgreSql` | Remove from a specific provider only |
| `nexora db seed` | Run production seeders |
| `nexora db seed --dev -m Identity` | Run dev seeders for a specific module |
| `nexora db seed --reset` | Truncate all seeded data + re-seed |
| `nexora db status --all` | Show pending vs applied migrations per module |
| `nexora db reset -m <Module> --confirm` | **DESTRUCTIVE** — Drop + recreate database for module |
| `nexora db backup --all` | Backup all module databases |
| `nexora db backup -m <Module> -o ./backups` | Backup a specific module to a custom path |

#### Extended Commands (v3.5)

| Command | Description |
|---|---|
| `nexora db compare <source> <target> [-m <Module>]` | Compare two database schemas to detect drift |
| `nexora db snapshot [-m <Module>] [--output <dir>]` | Point-in-time backup (auto-triggered before `db reset`) |
| `nexora db history [-m <Module>]` | Timeline of all applied migrations with dates |
| `nexora db generate-seed <Module> <Entity> [--max-rows N]` | Auto-generate seeder class from current database rows |
| `nexora db anonymize [-m <Module>] [--dry-run]` | Scramble PII columns (names, emails, phones) for GDPR-safe dev |
| `nexora db export [-m <Module>] [--format sql\|json] [--output dir]` | Export module data as SQL or JSON dump |
| `nexora db import <file> [-m <Module>]` | Import data from SQL/JSON file (auto-detects format) |

---

### 4. Build & Dev Servers

| Command | What it does |
|---|---|
| `nexora build backend` | `dotnet build` in backend root |
| `nexora build frontend` | `pnpm run build` in frontend root |
| `nexora build cli` | `npx tsc` in `tools/nexora-cli/` |
| `nexora build all` | All three sequentially |
| `nexora dev frontend` | Start Next.js dev server (`pnpm dev`) |
| `nexora dev backend` | Start .NET dev server (`dotnet run`) |
| `nexora dev all` | Start both concurrently with labeled output |
| `nexora dev frontend --no-browser` | Dev server without auto-opening browser |
| `nexora install` | Install all dependencies (CLI + frontend) |
| `nexora install cli` | Install CLI dependencies only |
| `nexora install frontend` | Install frontend dependencies only |
| `nexora restore` | `dotnet restore` + `pnpm install` + `dotnet tool restore` |
| `nexora restore --frozen` | Frozen lockfile mode (CI) |

---

### 5. Production Servers

| Command | What it does |
|---|---|
| `nexora start frontend` | `next start` + auto-open browser |
| `nexora start frontend -p 3001` | Custom frontend port |
| `nexora start backend` | `dotnet run --configuration Release` |
| `nexora start backend --published` | Start from pre-built DLL (faster startup, needs `nexora build` first) |
| `nexora start all` | Start both + auto-open browser |
| `nexora start all --published` | Both from pre-compiled builds |
| `nexora start all --no-browser` | Start without opening browser |

---

### 6. Code Quality & CI

| Command | What it does |
|---|---|
| `nexora lint` | ESLint + dotnet format (all) |
| `nexora lint frontend --fix` | Auto-fix frontend lint issues |
| `nexora format` | Prettier + dotnet format (all) |
| `nexora format --check` | Verify-only mode for CI |
| `nexora check` | Full quality gate: lint + format + build + test + locales |
| `nexora check --quick` | Skip tests |
| `nexora check --fix` | Auto-fix then verify |
| `nexora analyze frontend` | Bundle size analysis |
| `nexora validate-locales` | EN↔AR key parity check |
| `nexora validate-locales --docs` | Include 7-language docs locales |
| `nexora arch-check` | Architecture compliance audit (see below) |

#### `nexora arch-check` — Architecture Compliance Auditor

Scans the codebase against **30 rules** covering Clean Architecture, CQRS, and DDD patterns.

| Option | Default | Description |
|---|---|---|
| `--target <target>` | `all` | Scan target: `all`, `frontend`, `backend` |
| `--depth <depth>` | `deep` | `quick` (structure), `standard` (+imports), `deep` (full validation) |
| `-m, --module <modules...>` | all | Scan specific module(s) only |
| `--exclude <modules...>` | `_template` | Exclude module(s) from scan |
| `--rules <rules...>` | all rules | Run only specific rule IDs (e.g. `FE-001 BE-007`) |
| `--export <format>` | — | Export report as `docx`, `html`, or `json` |
| `-o, --output <path>` | `./reports` | Output directory for exported report |
| `--json` | — | Raw JSON to stdout (exits with code 1 if critical violations) |

**Frontend Rules (16):** FE-001 to FE-016 — entity existence, layer separation, DI registration, barrel exports, etc.

**Backend Rules (14):** BE-001 to BE-014 — 3-project layout, entity inheritance, CQRS patterns, handler returns, etc.

**Health Score:** `max(0, 100 - (critical × 10) - (warning × 3) - (info × 1))`

```bash
nexora arch-check                                    # Full deep scan
nexora arch-check --target frontend --depth quick    # Quick frontend check
nexora arch-check --export docx -o ./reports/        # Generate DOCX report
nexora arch-check --json                             # CI mode (exit 1 if critical)
```

---

### 7. Architecture Intelligence

| Command | Description |
|---|---|
| `nexora graph [--format mermaid\|text\|json]` | Module dependency visualization |
| `nexora stats [--json]` | Codebase metrics (LOC, files, modules, entities, endpoints) |
| `nexora diff <Module> [--since <ref>]` | Git changes in module since tag/commit (default: HEAD~10) |
| `nexora inspect <Module>` | Deep module analysis (entities, enums, events, commands, queries, migrations, layer sizes) |
| `nexora unused [-t permissions\|endpoints\|imports\|css] [-m <Module>]` | Dead code / orphan permission detection |
| `nexora complexity [-m <Module>]` | Cyclomatic complexity report (top 20 files) |
| `nexora coverage merge [--output <dir>]` | Merge .NET + Jest coverage into unified HTML report |
| `nexora config show [--resolved] [--json]` | Display resolved CLI configuration with all defaults |
| `nexora search <query> [--scope backend\|frontend] [--max-results 25]` | Full-text codebase search (excludes node_modules, bin, obj) |
| `nexora open <target>` | Quick-open: `studio`, `swagger`, `frontend`, `dashboard`, or any module name |

---

### 8. Enterprise & DevOps

| Command | Description |
|---|---|
| `nexora cache flush [--all] [--tenant <id>] [--prefix <key>]` | Flush Redis cache (all, by tenant, or by prefix) |
| `nexora cache stats` | Redis memory usage, key count, hit rate, eviction policy |
| `nexora tenant list [--json]` | List all tenants with subscription status |
| `nexora tenant clone <id> [--target <name>]` | Deep clone tenant data for local debugging |
| `nexora tenant export <id> [--format json\|sql]` | GDPR data export for a specific tenant |
| `nexora webhook test <eventType> [--url <target>]` | Dispatch test webhook payload |
| `nexora feature toggle <name> [--enable] [--disable] [--tenant <id>]` | Enable/disable feature flags |
| `nexora feature list [--tenant <id>] [--json]` | List all feature flags with resolution chain |
| `nexora benchmark <url> [--rps 50] [--duration 10s]` | HTTP load testing with P50/P95/P99 latency |
| `nexora changelog [--since <ref>] [--output <file>]` | Auto-generate CHANGELOG from conventional commits |
| `nexora publish [-t docker\|zip\|azure]` | Build & package for deployment |
| `nexora init-contributor` | One-command setup for new developers |
| `nexora report [--format text\|json\|html]` | Full platform health report |
| `nexora ci-pipeline [-p github\|gitlab\|azure]` | Scaffold CI/CD pipeline config |
| `nexora upgrade` | Self-upgrade CLI from source (rebuild + re-link) |
| `nexora trace [--port <port>]` | Terminal-based OpenTelemetry trace viewer |

---

### 9. Security & Compliance

| Command | Description |
|---|---|
| `nexora audit` | Vulnerability scan: `pnpm audit` + `dotnet list --vulnerable` |
| `nexora audit frontend --fix` | Auto-fix frontend vulnerabilities |
| `nexora audit --json` | JSON output for CI |
| `nexora license check` | Scan all deps for approved licenses (MIT, Apache, BSD, ISC). Flags GPL/unknown. |
| `nexora secret-scan` | Detect leaked JWT secrets, API keys, connection strings, private keys in source |
| `nexora cors check [--url <url>]` | Validate CORS config against running backend (preflight + policy check) |
| `nexora permissions audit [-m <Module>]` | Cross-reference seeded vs used permissions in controllers |

---

### 10. Package Management

| Command | Description |
|---|---|
| `nexora add frontend <packages...>` | `pnpm add` |
| `nexora add frontend <packages...> -D` | `pnpm add --save-dev` |
| `nexora add backend <packages...> -m <Module>` | `dotnet add package` to module |
| `nexora add backend <packages...> -m <Module> -l Domain` | Target specific layer (Domain/Application/Infrastructure) |
| `nexora remove-pkg frontend <packages...>` | `pnpm remove` |
| `nexora remove-pkg backend <packages...> -m <Module>` | `dotnet remove package` |
| `nexora outdated` | Check outdated packages (all targets) |
| `nexora outdated frontend` | Frontend only |
| `nexora deps frontend` | Show dependency list |
| `nexora deps backend -m <Module> --tree` | Show dependency tree for module |

---

### 11. Docker Management

| Command | Description |
|---|---|
| `nexora docker up` | Start default compose services (detached) |
| `nexora docker up redis rabbitmq` | Start specific services |
| `nexora docker up --monolith` | Use `docker-compose.monolith.yml` |
| `nexora docker up --all` | Merge all compose files |
| `nexora docker down` | Stop all containers |
| `nexora docker down -v` | Stop + remove volumes (**data loss**) |
| `nexora docker build` | Build all images |
| `nexora docker build --no-cache` | Force rebuild without cache |
| `nexora docker logs` | Tail all container logs |
| `nexora docker logs -f gateway` | Follow specific service |
| `nexora docker status` | Health table with container status |

---

### 12. Environment & Secrets

| Command | Description |
|---|---|
| `nexora env init` | Copy `.env.example` → `.env` |
| `nexora env init --force` | Overwrite existing `.env` |
| `nexora env validate` | Check `.env` + `appsettings.json` completeness |
| `nexora env validate --json` | JSON output for CI |
| `nexora secrets generate` | Generate JWT secret + AES key + Refresh token secret |
| `nexora secrets generate --apply` | Write generated secrets directly to `appsettings.json` |
| `nexora secrets generate --env` | Write generated secrets to `.env` |

---

### 13. Diagnostics & Info

| Command | Description |
|---|---|
| `nexora info` | Platform dashboard (versions, paths, modules, config) |
| `nexora info --json` | JSON output for CI |
| `nexora doctor` | Check prerequisites (node, dotnet, pnpm, docker, redis) |
| `nexora doctor --full` | Include connectivity + build checks |
| `nexora list modules` | Discover all modules |
| `nexora list features <Module>` | List features/entities in a module |
| `nexora list routes` | All Next.js routes |
| `nexora list permissions` | All seeded permission constants |
| `nexora list endpoints` | All API endpoints |
| `nexora list events` | All domain events |
| `nexora list middleware` | ASP.NET middleware chain |
| `nexora list seeders` | Database seeder inventory |
| `nexora list bg-jobs` | Background job listing |
| `nexora clean` | Remove `bin/`, `obj/`, `.next/`, `.cache/` |
| `nexora clean --deep` | Also remove `node_modules` |
| `nexora clean --dry-run` | Preview with sizes |

---

### 14. Localization

| Command | Description |
|---|---|
| `nexora validate-locales` | Check EN↔AR key parity |
| `nexora validate-locales --fix` | Add `[MISSING]` placeholders for missing keys |
| `nexora validate-locales --docs` | Include 7-language docs locales |
| `nexora locale add <lang>` | Scaffold new language files (e.g. `fr`, `de`) |
| `nexora locale add <lang> --docs` | Including docs pages |
| `nexora locale sync` | Sync missing keys across all languages |
| `nexora locale sync -m <Module>` | Sync specific module |

---

### 15. Testing & E2E

| Command | Description |
|---|---|
| `nexora test` | Run all tests (backend + frontend) |
| `nexora test backend` | .NET tests only |
| `nexora test frontend` | Frontend tests only |
| `nexora test frontend --coverage` | Frontend with coverage report |
| `nexora test frontend --watch` | Watch mode |
| `nexora e2e` | Playwright E2E tests |
| `nexora e2e --headed` | Visible browser mode |
| `nexora e2e --ui` | Playwright UI mode |
| `nexora e2e auth.spec.ts` | Run specific test suite |
| `nexora storybook` | Start Storybook component explorer |
| `nexora storybook --build` | Build static Storybook output |

---

### 16. Release & Rebranding

| Command | Description |
|---|---|
| `nexora release patch` | Bump patch version + update changelog |
| `nexora release minor --tag` | Bump minor + git tag + push |
| `nexora release major --dry-run` | Preview version bump |
| `nexora release patch --changelog-only` | Update CHANGELOG.md only |
| `nexora rebrand --name "ACME" --dry-run` | Preview full platform rebrand |
| `nexora rebrand --name "ACME" --confirm` | Execute rebrand (30+ replacement patterns, file/dir renaming) |
| `nexora rebrand --name "ACME" --prefix "acme" --domain "acme.io"` | Full rebrand with custom prefix and domain |
| `nexora rebrand --name "ACME" --skip-rename --confirm` | Content only (keep old file names) |

---

## Studio: Complete Feature Reference

### Studio Pages & UI

| # | Page | Route | Description |
|---|---|---|---|
| 1 | **Dashboard** | `/` | Health score (0-100) with sparkline, activity feed, module overview, 8 quick action buttons |
| 2 | **Modules** | `/modules` | Create/delete modules, add/remove features, add/remove background services, view frontend mapping |
| 3 | **Generators** | `/generators` | Visual forms for all 18 code generators with `--dry-run` preview |
| 4 | **Servers** | `/devserver` | Start/stop dev and production servers, status indicators (🟢/🔴/🟡), port checks |
| 5 | **Database** | `/database` | Migrations, seeds, backups, resets, schema compare, snapshots, history, export/import |
| 6 | **Docker** | `/docker` | Compose up/down/build/logs/status with multi-select service checkboxes |
| 7 | **Environment** | `/environment` | Tabbed env file viewer with table layout, inline editing, secret masking, .env generation |
| 8 | **Packages** | `/packages` | Frontend (pnpm) and backend (NuGet) package management with outdated dashboard |
| 9 | **Quality** | `/quality` | Build, lint, format, check, arch-check with compliance scores and violation tables |
| 10 | **Testing** | `/testing` | Test runner with coverage toggle, watch mode, E2E (headed/UI), Storybook |
| 11 | **Localization** | `/localization` | Validate, fix, add language, sync keys across modules |
| 12 | **Monitoring** | `/monitoring` | Health check endpoints, log viewer with level filtering |
| 13 | **Security** | `/security` | Secret generation, vulnerability audit, license check, secret scan, CORS check, permissions audit |
| 14 | **Architecture** | `/architecture` | Dependency graph, codebase stats, module inspector, complexity report, dead code scan, coverage merge |
| 15 | **Enterprise** | `/enterprise` | Tenant management, cache management, feature flags, DevOps (changelog, CI, report) |
| 16 | **Explorer** | `/explorer` | Browse modules, permissions, endpoints, routes, events, middleware, seeders, background jobs |
| 17 | **Terminal** | `/terminal` | Embedded terminal with ANSI color rendering, command history, kill button, copy output |
| 18 | **Settings** | `/settings` | Platform info, doctor, diagnostics lists, clean project, preferences, config viewer |

### Studio Engine API Endpoints

The Studio Engine exposes **122 RESTful API endpoints** across 14 categories. All endpoints except `/api/health` require `Authorization: Bearer <token>`.

Full endpoint reference is in [nexora-studio/README.md](./nexora-studio/README.md#engine-api-reference).

### Studio Command Palette

Press **`Ctrl+K`** to access **75 commands** organized by category:

| Category | Count | Examples |
|---|---|---|
| Navigation | 15 | Go to Dashboard, Modules, Generators, Database, etc. |
| Build | 4 | Build All, Build Backend, Build Frontend, Build CLI |
| Dev/Prod Servers | 7 | Dev All, Start All (Prod), Start Backend (Published) |
| Quality & Lint | 15 | Lint, Format, Check, Complexity, Dead Code, Secret Scan, etc. |
| Database | 6 | Seed, Update, Snapshot, History, Export, Anonymize |
| Enterprise | 3 | Flush Cache, Cache Stats, List Features |
| DevOps | 5 | Changelog, CI Pipeline, Report, Upgrade, Init Contributor |
| Docker/Infra | 4 | Docker Up, Down, Status, Generate Secrets |
| General | 16 | Install, Restore, Clean, Test, Storybook, Health, etc. |

### Studio WebSocket Protocol

The engine uses **Socket.io** for real-time command output streaming:

**Server → Client Events:**

| Event | Payload | Description |
|---|---|---|
| `command:output` | `{ id, line }` | New output line from running command |
| `command:complete` | `{ id, exitCode }` | Command finished |
| `command:error` | `{ id, error }` | Command failed |
| `health:update` | `{ score, details }` | Health score changed |

**Client → Server Events:**

| Event | Payload | Description |
|---|---|---|
| `subscribe` | `{ commandId }` | Subscribe to command output |
| `unsubscribe` | `{ commandId }` | Stop receiving output |

---

## Configuration System Deep Dive

### Backend Config Priority Chain

The backend reads configuration from multiple sources with a **well-defined priority order** (higher wins):

```
Priority (highest wins):
  1. Environment Variables       (NEXORA_Database__Provider=Oracle)
  2. User Secrets                (dev only, via dotnet user-secrets)
  3. appsettings.Secrets.json    (ignored by git, deployed separately)
  4. appsettings.{Env}.json      (appsettings.Development.json)
  5. appsettings.json            (base defaults, committed to git)
```

From `Program.cs` lines 30-38:
```csharp
// S0.8: Secrets provider chain — override priority: UserSecrets > EnvVars > Secrets.json > appsettings.json
var brandingEnvPrefix = builder.Configuration["Branding:EnvironmentPrefix"] ?? "NEXORA_";
builder
    .Configuration.AddJsonFile("appsettings.Secrets.json", optional: true, reloadOnChange: true)
    .AddEnvironmentVariables(brandingEnvPrefix);
if (builder.Environment.IsDevelopment())
{
    builder.Configuration.AddUserSecrets<Program>(optional: true);
}
```

> **Key insight:** Environment variables **OVERRIDE** `appsettings.json` — they are NOT a fallback. If you set `NEXORA_Database__Provider=Oracle` as an env var, it wins over whatever is in `appsettings.json`.

### appsettings.json → .env Conversion

The Studio's "Generate .env from appsettings" feature converts `appsettings.json` into an `.env` file using ASP.NET Core's environment variable naming convention:

#### Conversion Rules

| JSON | .env |
|---|---|
| `{ "Database": { "Provider": "Oracle" } }` | `NEXORA_Database__Provider=Oracle` |
| Nested dots → double underscores | `__` separator |
| Arrays → indexed keys | `Key__0`, `Key__1`, `Key__2` |
| Array of objects → recursive flatten | `Key__0__SubKey=value` |
| Prefix from `Branding.EnvironmentPrefix` | Default: `NEXORA_` |

#### Array Handling Examples

```json
// appsettings.json
{
  "Cors": {
    "AllowedOrigins": [
      "https://app.nexora.com",
      "https://api.nexora.com"
    ]
  },
  "Serilog": {
    "WriteTo": [
      { "Name": "Console" },
      { "Name": "File", "Args": { "path": "Logs/log-.txt" } }
    ]
  }
}
```

```env
# Generated .env
NEXORA_Cors__AllowedOrigins__0=https://app.nexora.com
NEXORA_Cors__AllowedOrigins__1=https://api.nexora.com
NEXORA_Serilog__WriteTo__0__Name=Console
NEXORA_Serilog__WriteTo__1__Name=File
NEXORA_Serilog__WriteTo__1__Args__path=Logs/log-.txt
```

#### JSON Comment Safety

The conversion safely handles `//` comments in `appsettings.json` without corrupting URLs. The regex `("(?:[^"\\]|\\.)*")|\/\/.*$` preserves quoted strings (including URLs like `https://...`) while stripping comments.

---

### Secret Detection (Auto-Masking)

The Studio environment page automatically masks sensitive values. This uses a **pattern-based regex** — NOT per-key hardcoding. If you name your keys correctly, they are auto-masked with zero code changes.

#### The Regex

```typescript
// engine/src/routes/index.ts
const SENSITIVE_KEYS = /(secret|password|passwd|pwd|pass\b|connectionstring|apikey|accesskey|secretkey|token|credential|certificate|encryption|signing|authtoken|webhooksecret|sid\b)/i;
```

The regex tests against the **full key path** (e.g., `Jwt.Secret`, `Database.ConnectionString`). If any pattern matches as a substring, the value is flagged as `masked: true`.

> **Why substring matching?** Because `appsettings.json` keys use PascalCase (e.g., `SecretKey`, `ClientSecret`, `AwsAccessKey`). Word-boundary `\b` matching fails on camelCase — `\bsecret\b` does NOT match `ClientSecret`. Substring matching catches all forms.

---

#### Secret Key Naming Convention

When adding new configuration keys that contain sensitive values, **name them using one of the patterns below** to ensure they are automatically masked in the Studio UI:

| Pattern | When to Use | Examples |
|---|---|---|
| `Secret` | JWT secrets, API secrets, webhook secrets | `Jwt.Secret`, `Stripe.WebhookSecret` |
| `Password` | Database passwords, SMTP passwords | `EventBus.RabbitMqPassword` |
| `Pass` | Short form for password | `Email.Pass` |
| `ConnectionString` | Any database/cache connection string | `Database.ConnectionString`, `Cache.RedisConnectionString` |
| `ApiKey` | Third-party API keys | `SendGrid.ApiKey`, `Twilio.ApiKey` |
| `AccessKey` | Cloud provider access keys | `BlobStorage.AwsAccessKey`, `BlobStorage.MinIOAccessKey` |
| `SecretKey` | Cloud provider secret keys, signing keys | `Stripe.SecretKey`, `BlobStorage.AwsSecretKey` |
| `Token` | Auth tokens, refresh tokens | `Sms.AuthToken`, `Tenancy.TokenPrefix` |
| `Credential` | OAuth credentials | `OAuth.ClientCredential` |
| `Certificate` | TLS/SSL certificates | `Ssl.CertificatePath` |
| `Encryption` | Encryption keys | `IdEncryption.Key` |
| `Signing` | JWT signing keys | `Jwt.SigningKey` |
| `Sid` | Twilio-style account SIDs | `Sms.AccountSid` |

---

#### Complete Real Secret Key Inventory

These are **all secret keys** currently in `appsettings.json`, grouped by category:

##### 🔐 Core Authentication & Encryption

| Key Path | Description | Matched Pattern | Required to Change Per Deploy |
|---|---|---|---|
| `Jwt.Secret` | JWT signing secret (min 32 chars) | `secret` | ✅ **YES** |
| `IdEncryption.Key` | AES key for encrypting entity IDs in API transit | `encryption` | ✅ **YES** |

##### 🗄️ Database Connection Strings

| Key Path | Description | Matched Pattern | Required to Change Per Deploy |
|---|---|---|---|
| `Database.ConnectionString` | Shared database connection | `connectionstring` | ✅ **YES** |
| `Database.Modules.Identity.ConnectionString` | Identity module database | `connectionstring` | ✅ **YES** |
| `Database.Modules.Entitlements.ConnectionString` | Entitlements module database | `connectionstring` | ✅ **YES** |
| `Cache.RedisConnectionString` | Redis cache connection | `connectionstring` | ✅ **YES** (if Redis enabled) |
| `BlobStorage.ConnectionString` | Azure/S3 blob storage connection | `connectionstring` | ✅ **YES** (if cloud storage) |

##### 📧 Email & SMS

| Key Path | Description | Matched Pattern | Required to Change Per Deploy |
|---|---|---|---|
| `Email.Pass` | SMTP password (e.g. Gmail App Password) | `pass` | ✅ **YES** |
| `Sms.AccountSid` | Twilio Account SID | `sid` | ✅ **YES** (if SMS enabled) |
| `Sms.AuthToken` | Twilio Auth Token | `token` | ✅ **YES** (if SMS enabled) |

##### 🔑 External Auth Providers (OAuth)

| Key Path | Description | Matched Pattern | Required to Change Per Deploy |
|---|---|---|---|
| `ExternalAuth.Google.ClientSecret` | Google OAuth client secret | `secret` | ✅ **YES** (if Google auth enabled) |
| `ExternalAuth.Facebook.AppSecret` | Facebook OAuth app secret | `secret` | ✅ **YES** (if Facebook auth enabled) |
| `ExternalAuth.Microsoft.ClientSecret` | Microsoft OAuth client secret | `secret` | ✅ **YES** (if Microsoft auth enabled) |

> **Note:** `ClientId`, `AppId`, `TeamId` are **NOT secrets** — they are public identifiers and correctly left unmasked.

##### 💳 Stripe Billing

| Key Path | Description | Matched Pattern | Required to Change Per Deploy |
|---|---|---|---|
| `Stripe.SecretKey` | Stripe API secret key (`sk_test_...` / `sk_live_...`) | `secretkey` | ✅ **YES** |
| `Stripe.WebhookSecret` | Stripe webhook endpoint secret (`whsec_...`) | `webhooksecret` | ✅ **YES** |

> **Note:** `Stripe.PublishableKey` (`pk_test_...`) is intentionally **NOT masked** — it is designed by Stripe to be public and embedded in frontend code.

##### ☁️ Cloud Storage (S3/MinIO/Azure)

| Key Path | Description | Matched Pattern | Required to Change Per Deploy |
|---|---|---|---|
| `BlobStorage.AwsAccessKey` | AWS IAM access key | `accesskey` | ✅ **YES** (if AWS) |
| `BlobStorage.AwsSecretKey` | AWS IAM secret key | `secretkey` | ✅ **YES** (if AWS) |
| `BlobStorage.MinIOAccessKey` | MinIO access key | `accesskey` | ✅ **YES** (if MinIO) |
| `BlobStorage.MinIOSecretKey` | MinIO secret key | `secretkey` | ✅ **YES** (if MinIO) |

##### 🐇 Event Bus (RabbitMQ)

| Key Path | Description | Matched Pattern | Required to Change Per Deploy |
|---|---|---|---|
| `EventBus.RabbitMqPassword` | RabbitMQ password | `password` | ✅ **YES** (if RabbitMQ) |

---

#### How to Add New Secret Keys

**Option 1: Use a recognized naming pattern (recommended, ZERO code changes)**

```json
// ✅ Auto-masked — contains "Secret"
"Twilio": { "AuthSecret": "my-twilio-secret" }

// ✅ Auto-masked — contains "ApiKey"
"SendGrid": { "ApiKey": "SG.xxxxx" }

// ✅ Auto-masked — contains "ConnectionString"
"MongoDb": { "ConnectionString": "mongodb://..." }

// ✅ Auto-masked — contains "Password"
"LDAP": { "BindPassword": "admin123" }
```

**Option 2: Extend the regex (if your key uses a novel naming convention)**

```typescript
// engine/src/routes/index.ts — add your pattern to the regex:
const SENSITIVE_KEYS = /(secret|password|...|YOUR_NEW_PATTERN)/i;
```

Then rebuild: `nexora studio build`

---

#### Show/Hide Toggle

The UI sends `showSecrets` as client-side state. The engine always sends the **real value** — masking is purely visual in the browser.

---

## Property Syntax DSL

The `--properties` flag uses a compact DSL for defining entity properties:

```
Name:Type[:modifier1][:modifier2]...
```

Multiple properties are comma-separated.

### Types

| Type | C# | TypeScript | Zod | Form Input |
|---|---|---|---|---|
| `string` | `string` | `string` | `z.string()` | `text` |
| `int` | `int` | `number` | `z.number().int()` | `number` |
| `long` | `long` | `number` | `z.number().int()` | `number` |
| `decimal` | `decimal` | `number` | `z.number()` | `number` |
| `double` | `double` | `number` | `z.number()` | `number` |
| `float` | `float` | `number` | `z.number()` | `number` |
| `bool` | `bool` | `boolean` | `z.boolean()` | `switch` |
| `datetime` | `DateTime` | `Date` | `z.coerce.date()` | `date` |
| `guid` | `Guid` | `string` | `z.string().uuid()` | `text` |
| `FK:Entity` | `Guid` + FK | `string` | `z.string()` | `select` |
| `enum(A\|B\|C)` | C# enum | union type | `z.enum()` | `select` |

### Modifiers

| Modifier | Effect | Example |
|---|---|---|
| `required` | Non-optional | `Title:string:required` |
| `max(N)` | Maximum value/length | `Title:string:max(200)` |
| `min(N)` | Minimum value/length | `Amount:decimal:min(0)` |
| `maxLength(N)` | Max string length | `Code:string:maxLength(10)` |
| `minLength(N)` | Min string length | `Password:string:minLength(8)` |
| `email` | Email validation | `Email:string:required:email` |
| `url` | URL validation | `Website:string:url` |
| `default(V)` | Default value | `Status:enum(...):default(Draft)` |

### Nullable & Array

| Syntax | Effect |
|---|---|
| `Type?` | Nullable (`string?` → `string?` in C#, `.optional().nullable()` in Zod) |
| `Type[]` | Array (`string[]` → `List<string>` in C#, `z.array(z.string())` in Zod) |

### Full Examples

```bash
# E-commerce Invoice
-p "Title:string:required:max(200),Amount:decimal:required:min(0),DueDate:datetime:required,Status:enum(Draft|Sent|Paid|Overdue):required:default(Draft),ClientId:FK:Client:required,Notes:string?:max(1000)"

# User Profile
-p "FirstName:string:required:max(100),LastName:string:required:max(100),Email:string:required:email,Bio:string?:max(500),IsActive:bool:required,BirthDate:datetime?"

# Product with Tags
-p "Name:string:required:max(200),Price:decimal:required:min(0),SKU:string:required:maxLength(20),Tags:string[]?,CategoryId:FK:Category:required"
```

---

## Technology Stack

### CLI (`tools/nexora-cli/`)

| Component | Technology | Version |
|---|---|---|
| Runtime | Node.js | ≥ 20.0.0 |
| Language | TypeScript | 5.x |
| CLI Framework | Commander.js | 13.x |
| Template Engine | Handlebars | 4.x (66 templates) |
| Console Output | chalk | 5.x |
| Naming | pluralize | 8.x |
| GUID Generation | uuid | 11.x |

### Studio Engine (`tools/nexora-studio/engine/`)

| Component | Technology | Version |
|---|---|---|
| HTTP API | Express | 4.x (122 endpoints) |
| WebSocket | Socket.io | 4.x |
| Database | better-sqlite3 | 11.x |
| Security | Session token + 7 sanitization functions + command whitelist |
| Rate Limiting | 200 req/min sliding window |

### Studio UI (`tools/nexora-studio/ui/`)

| Component | Technology | Version |
|---|---|---|
| Framework | Next.js | 15.x (App Router) |
| Styling | Tailwind CSS | 4.x |
| Animations | Framer Motion | latest |
| Icons | Lucide React | 100+ SVGs |
| Charts | Recharts | 2.x |
| Notifications | Sonner | latest |
| Dialogs | Custom 3-tier | Info/Warning/Critical |

---

## Build Verification

After making changes to any tool, verify the build:

```bash
nexora build cli          # Rebuild CLI (TypeScript → JavaScript)
nexora studio build       # Rebuild Studio (engine tsc + UI next build)
```

Or use the full quality gate:

```bash
nexora check              # lint + format + build + test + locales
```

**Mandatory workflow after ANY code changes:**

1. Make changes (code edits)
2. `nexora build backend` → MUST be 0 errors
3. `nexora build frontend` → MUST compile
4. Run migrations if DB changes: `nexora db add-migration <Name> -m <Module>` then `nexora db update -m <Module>`
5. `nexora studio build` → MUST build (if Studio was changed)
