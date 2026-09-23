---
trigger: always_on
---

# SCRIPE CLI Tool Usage Rules (v3.0)

> Always use the `scripe` CLI for scaffolding, migrations, builds, and development.
> Run all commands from the **SCRIPE root directory** (where `scripe.config.json` lives).
> **62 commands** across 14 categories.

---

## Module & Feature Lifecycle

### Creating a New Module
```bash
scripe new-module <ModuleName>                    # Full stack (backend + frontend)
scripe new-module <ModuleName> --backend-only     # Backend only
scripe new-module <ModuleName> --frontend-only    # Frontend only
scripe new-module <ModuleName> --with-no-entity   # Bare skeleton
scripe new-module <ModuleName> --dry-run          # Preview only
```
**Auto-wired:** `.sln`, `API.csproj`, `Program.cs`, `appsettings.json`, `docker-compose.yml`, `PermissionSeeder.cs`, `.env`, `api-factory.ts`, `permissions.ts`, `module-registry.ts`

### Adding a Feature (CRUD Entity)
```bash
scripe new-feature <Module> <Entity> -p "<properties>"
```
**Property syntax:** `Name:Type[:modifier1][:modifier2]`

Types: `string`, `int`, `long`, `decimal`, `double`, `float`, `bool`, `datetime`, `guid`, `FK:TargetEntity`, `enum(Val1|Val2)`

Modifiers: `required`, `max(N)`, `min(N)`, `maxLength(N)`, `minLength(N)`, `email`, `url`, `default(V)`

Nullable: `Type?` | Array: `Type[]`

**Example:**
```bash
scripe new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required:default(Draft)"
```

### Removing
```bash
scripe remove-module <Module> --confirm           # Full removal
scripe remove-feature <Module> <Entity> --confirm # Feature removal
scripe remove-module --last --confirm             # Last created module
```

---

## Granular Code Generators

```bash
scripe new-event <Module> <Event> -p "UserId:Guid,Email:string"    # Domain event + handler
scripe new-spec <Module> <Entity> --filter "search,status"         # Ardalis Specification
scripe new-validator <Module> <Command> -p "Title:required:maxLength(200)"  # FluentValidation
scripe new-enum <Module> <Name> "Draft,Sent,Paid,Cancelled"        # Domain enum
scripe new-middleware <Name> --wire                                 # ASP.NET middleware
scripe new-hook <Module> <useName>                                  # React hook (TanStack Query)
scripe new-component <Module> <Name> --type view                   # React component
scripe new-page <route> --permission "reports.view"                 # Next.js route page
```
All support `--dry-run` to preview files.

---

## Database Lifecycle

### Migrations
```bash
scripe db add-migration <Name> -m <Module>           # All 3 providers
scripe db add-migration <Name> -m <Module> -p Oracle # Specific provider
scripe db update -m <Module>                         # Single module, auto-detect
scripe db update --all                               # All modules
scripe db remove-migration -m <Module>               # Remove last migration
```

### Seeding, Reset, Status, Backup & Restore
```bash
scripe db seed                            # Run production seeders
scripe db seed --dev -m Identity          # Dev seeder for module
scripe db seed --reset                    # Truncate + re-seed
scripe db status --all                    # Applied vs pending migrations
scripe db reset -m <Module> --confirm     # Drop + recreate (destructive)
scripe db backup --all -e production      # Physical backup (.sql/.bak/.dump)
scripe db backup -m <Module> --format custom # Compressed dump format
scripe db restore <file> -e staging       # Restore database from backup
scripe db list-backups                    # Inventory of existing snapshots
scripe db prune-backups --keep 5 --confirm # Prune old backups
```

---

## Build & Dev Commands

| Command | Purpose |
|---|---|
| `scripe build backend` | `dotnet build` — verify backend compiles |
| `scripe build frontend` | `pnpm run build` — verify frontend compiles |
| `scripe build all` | Build everything |
| `scripe build cli` | Rebuild CLI after source changes |
| `scripe dev frontend` | Start Next.js dev server + auto-open browser |
| `scripe dev backend` | Start .NET dev server |
| `scripe dev all` | Start **both** concurrently with labeled output |
| `scripe dev frontend --no-browser` | Dev server without auto-opening browser |
| `scripe install` | Install all dependencies |
| `scripe restore` | `dotnet restore` + `pnpm install` + `dotnet tool restore` |
| `scripe restore --frozen` | Frozen lockfile (CI) |

---

## Production Servers

| Command | Purpose |
|---|---|
| `scripe start frontend` | Start production frontend (`next start`) + auto-open browser |
| `scripe start backend` | Start production backend (`dotnet run --configuration Release`) |
| `scripe start backend --published` | Start from published DLL (faster, needs `scripe build` first) |
| `scripe start all` | Start both concurrently + auto-open browser |
| `scripe start all --published` | Both from pre-compiled builds |
| `scripe start frontend -p 3001` | Custom frontend port |
| `scripe start all --no-browser` | Start without opening browser |

---

## Studio (Visual Developer Dashboard)

| Command | Purpose |
|---|---|
| `scripe studio` | Launch Studio in production mode + auto-open browser |
| `scripe studio --dev` | Launch Studio in dev mode with hot-reload + auto-open browser |
| `scripe studio build` | Build Studio engine + UI (without starting) |
| `scripe studio --no-browser` | Start without opening browser |
| `scripe studio --port 4300` | Custom UI port (default: 4200) |
| `scripe studio --engine-port 4301` | Custom engine port (default: 4201) |

---

## Code Quality & CI

```bash
scripe lint                     # ESLint + dotnet format (all)
scripe lint frontend --fix      # Auto-fix frontend lint
scripe format                   # Prettier + dotnet format (all)
scripe format --check           # Verify-only (CI mode)
scripe validate-locales         # EN↔AR parity check
scripe validate-locales --docs  # Include 7-language docs
scripe check                    # Full pre-push gate (lint+format+build+test+locales)
scripe check --quick            # Skip tests
scripe check --fix              # Auto-fix then verify
scripe analyze frontend         # Bundle size analysis
scripe arch-check               # Architecture compliance audit (30 rules, deep scan)
scripe arch-check --target frontend --depth quick  # Frontend structure-only check
scripe arch-check --export docx -o ./reports/      # Export branded DOCX report
scripe arch-check --json        # JSON output for CI (exit 1 if critical violations)
```

---

## Package Management

```bash
scripe add frontend <packages...>                         # pnpm add
scripe add frontend <packages...> -D                      # pnpm add --dev
scripe add backend <packages...> -m Identity              # dotnet add package
scripe add backend <packages...> -m Identity -l Domain    # Target layer
scripe remove-pkg frontend <packages...>                  # pnpm remove
scripe remove-pkg backend <packages...> -m Identity       # dotnet remove package
scripe outdated                                           # All targets
scripe outdated frontend                                  # Frontend only
scripe deps frontend                                      # Show dep list
scripe deps backend -m Identity --tree                    # Dependency tree
```

---

## Docker Management

```bash
scripe docker up                    # Start default compose (detached)
scripe docker up redis rabbitmq     # Specific services
scripe docker up --monolith         # Use docker-compose.monolith.yml
scripe docker up --all              # Merge all compose files
scripe docker down                  # Stop all services
scripe docker down -v               # Stop + remove volumes
scripe docker build                 # Build all images
scripe docker build --no-cache      # Force rebuild
scripe docker logs                  # All container logs
scripe docker logs -f gateway       # Follow specific service
scripe docker status                # Container health table
```

---

## Environment & Security

```bash
scripe env init              # Copy .env.example → .env
scripe env init --force      # Overwrite existing
scripe env validate          # Check .env + appsettings.json completeness
scripe env validate --json   # JSON output for CI

scripe secrets generate      # Generate JWT + AES + Refresh secrets
scripe secrets generate --apply  # Write to appsettings.json
scripe secrets generate --env    # Write to .env

scripe audit                 # Vulnerability scan (pnpm audit + dotnet --vulnerable)
scripe audit frontend --fix  # Auto-fix frontend
scripe audit --json          # CI output
```

---

## Diagnostics

```bash
scripe info           # Platform dashboard (versions, paths, modules, config)
scripe info --json    # JSON for CI
scripe doctor         # Prerequisite check (node, dotnet, pnpm, docker, redis, etc.)
scripe doctor --full  # Include connectivity + build checks
scripe list modules   # Discover modules
scripe list features Identity  # Features in a module
scripe list routes    # All Next.js routes
scripe list permissions  # Permission constants
scripe list endpoints    # API endpoints
scripe list events       # Domain events
scripe list middleware   # ASP.NET middleware
scripe list seeders      # Database seeders
scripe list bg-jobs      # Background jobs
scripe clean             # Remove bin/ obj/ .next/ .cache/
scripe clean --deep      # Also node_modules
scripe clean --dry-run   # Preview with sizes
```

---

## Localization

```bash
scripe validate-locales --fix         # Add missing keys with [MISSING] placeholder
scripe locale add fr                  # Scaffold new language files
scripe locale add de --docs           # Including docs pages
scripe locale sync                    # Sync missing keys across languages
scripe locale sync -m Identity        # Sync specific module
```

---

## Monitoring & Logs

```bash
scripe health                         # Check /health endpoint
scripe health --ready                 # Check /health/ready (readiness)
scripe health --watch                 # Live polling every 5s
scripe health http://prod.api.com     # Custom URL
scripe logs backend                   # Tail backend Serilog files
scripe logs backend --level Error     # Filter by level
scripe logs docker                    # Docker compose logs
scripe logs docker gateway --since 1h # Recent logs for service
```

---

## Testing & E2E

```bash
scripe test                        # All tests
scripe test backend                # .NET tests
scripe test frontend --coverage    # Frontend with coverage
scripe test frontend --watch       # Watch mode
scripe e2e                         # Playwright E2E tests
scripe e2e --headed                # Visible browser
scripe e2e --ui                    # Playwright UI mode
scripe e2e auth.spec.ts            # Specific suite
scripe storybook                   # Start Storybook
scripe storybook --build           # Build static output
```

---

## Release & Rebranding

```bash
scripe release patch               # Bump patch, update changelog
scripe release minor --tag         # Bump minor + git tag + push
scripe release major --dry-run     # Preview version bump
scripe release patch --changelog-only  # Update CHANGELOG.md only

scripe rebrand --name "NewBrand" --dry-run    # Preview
scripe rebrand --name "NewBrand" --confirm    # Execute
```

---

## API Sync (Swagger → TypeScript)
```bash
scripe sync-api <swagger-url> -m <module>
```
Generates typed API client, TypeScript interfaces, and Zod schemas in `src/modules/{module}/src/data/generated/`.

---

## Background Jobs
```bash
scripe add-bg-service <Module>                # Add soft-delete cleanup job
scripe remove-bg-service <Module> --confirm   # Remove it
```

---

## Mandatory Workflow

When making **any** code changes, follow this order:

1. **Make changes** (code edits)
2. **Build backend:** `scripe build backend` → MUST be 0 errors
3. **Build frontend:** `scripe build frontend` → MUST compile
4. **Run migrations** (if entity/DB changes): `scripe db add-migration <Name> -m <Module>` then `scripe db update -m <Module>`

Or use the **one-command quality gate:**
```bash
scripe check          # Runs lint + format + build + test + locales
```

**NEVER skip the build step.** If it fails, fix all errors before proceeding.
