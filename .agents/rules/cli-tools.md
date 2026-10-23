---
trigger: always_on
---

# SCRIPE CLI Reference (scripe.js)

For capability selection and module-owned security decisions, follow [Shared Foundations: Generation Decisions](shared-foundations-generation.md). Inspect the current CLI package entry points and templates before invoking or extending a command; the root `scripe.js` wrapper is not guaranteed in every checkout.

> Runner: scripe <cmd> (or node SCRIPE-Dev-Tools/scripe.js <cmd>). Run from repo root.
> Flags: --dry-run (preview), --confirm (skip prompts), --backend-only, --frontend-only, --json (CI).

---

## 1. Scaffolding & Code Generation

| Command & Syntax | Description |
|---|---|
| `new-module <Name> [--backend-only|--frontend-only]` | Scaffold module + DI wiring |
| `new-feature <Mod> <Entity> -p "<props>"` | CRUD stack (`Name:Type[:mod]`) |
| `remove-module <Mod> [--confirm|--last]` | Delete module & unbind wiring |
| `remove-feature <Mod> <Entity> [--confirm]` | Delete entity & UI |
| `new-event <Mod> <Event> -p "<props>"` | Domain event + AstraFlow handler |
| `new-spec <Mod> <Entity> --filter "<fields>"` | Ardalis specification filter |
| `new-validator <Mod> <Cmd> -p "<rules>"` | FluentValidation rules class |
| `new-enum <Mod> <Name> "<Val1,Val2>"` | Domain enum with integer indices |
| `new-middleware <Name> [--wire]` | ASP.NET Core middleware |
| `new-hook <Mod> <useName>` | TanStack Query React hook |
| `new-component <Mod> <Name> [--type view|comp]` | UI component via @core/ui/* |
| `new-page <route> [--permission <perm>]` | Next.js route page with PBAC |
| `sync-api <url> -m <Mod>` | Generate API client, TS & Zod |
| `add-bg-service <Mod>` / `remove-bg-service` | Manage IAutoRegisteredJob worker |

*Props:* `Name:Type[:mod]`. Types: string,int,decimal,bool,datetime,guid,enum(...). Mods: required,max(N),min(N),email,default(V). Array: Type[], Null: Type?.

---

## 2. Database Lifecycle (Multi-DB)

| Command & Syntax | Description |
|---|---|
| `db add-migration <Name> -m <Mod> [-p Provider]` | Multi-DB migration |
| `db update [-m <Mod> [--no-build] | --all]` | Apply pending EF migrations; single-module `--no-build` uses existing build outputs |
| `db remove-migration -m <Mod>` | Revert latest migration |
| `db seed [--dev -m <Mod> | --reset]` | Run seeders (prod, dev, reset) |
| `db status --all` | Applied vs pending migrations |
| `db reset -m <Mod> --confirm` | Development/local only: roll back and reapply the selected module's migrations, then run its reset seeder |
| `db backup [--all -e <env> | -m <Mod>]` | Backup DB to SQL/dump archive |
| `db restore <file> -e <env>` | Restore DB from backup file |
| `db list-backups` / `prune-backups` | List or prune backup files |

---

## 3. Build & Verification

| Command & Syntax | Description |
|---|---|
| `build <backend|frontend|docs|mobile|all>` | Compile backend, frontend, docs portal, mobile |
| `dev <backend|frontend|docs|all> [--no-browser]` | Launch dev servers with hot reload (docs on :3002) |
| `start <backend|frontend|all> [--published]` | Launch production release builds |
| `install` / `restore [--frozen]` | Restore NuGet & pnpm deps |
| `docs <sync|validate|coverage>` | Markdown generator & validation from TS models |
| `check [--quick|--fix]` | Gate: Lint+format+build+test+locales |
| `lint [frontend] [--fix]` / `format [--check]` | Monorepo lint & code formatting |
| `test [backend|frontend|--all] [--watch]` | Run backend & frontend test suites |
| `e2e [--headed|--ui] [suite]` | Run Playwright browser tests |
| `storybook [--build]` | Launch or build Storybook catalog |
| `arch-check [--target frontend] [--json]` | Validate Clean Architecture rules |
| `analyze frontend` | Webpack/Turbopack bundle visualizer |

---

## 4. Operations, Docker, Packages & Diagnostics

| Command & Syntax | Description |
|---|---|
| `info [--json]` / `doctor [--full]` | Diagnostics & toolchain validation |
| `clean [--deep] [--dry-run]` | Purge build artifacts (--deep: deps) |
| `list <modules|features|routes|permissions>` | Introspect platform entities |
| `docker <up|down|build|logs|status>` | Manage compose services & containers |
| `env <init|validate>` / `secrets generate` | Environment config & 256-bit secrets |
| `audit [frontend] [--fix] [--json]` | Vulnerability scan (pnpm + dotnet) |
| `health [--ready]` / `logs <backend>` | Probe /health or stream backend logs |
| `validate-locales [--docs] [--fix]` | Verify EN/AR key parity |
| `locale <add|sync> <lang> [-m <Mod>]` | Scaffold or sync translation files |
| `add` / `remove-pkg <frontend|backend> <pkgs>` | Add/remove NuGet or pnpm dependencies |
| `outdated` / `deps [frontend|backend]` | Inspect outdated packages & dep tree |
| `studio [build] [--dev] [--port 4200]` | Launch SCRIPE Studio visual UI |
| `release <patch|minor|major>` / `rebrand` | Release versioning or rebrand monorepo |

---

## 5. Execution Workflow

1. **Edit Code**
2. **Build Backend:** `scripe build backend` (0 errors)
3. **Build Frontend:** `scripe build frontend` (0 errors)
4. **Migrations:** `scripe db add-migration <Name> -m <Mod>` -> `scripe db update -m <Mod>`
5. **Universal Gate:** `scripe check` (lint + format + build + test + locales)
