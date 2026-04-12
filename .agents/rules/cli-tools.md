---
trigger: always_on
---

# NEXORA CLI Tool Usage Rules (v3.0)

> Always use the `nexora` CLI for scaffolding, migrations, builds, and development.
> Run all commands from the **NEXORA root directory** (where `nexora.config.json` lives).
> **62 commands** across 14 categories.

---

## Module & Feature Lifecycle

### Creating a New Module
```bash
nexora new-module <ModuleName>                    # Full stack (backend + frontend)
nexora new-module <ModuleName> --backend-only     # Backend only
nexora new-module <ModuleName> --frontend-only    # Frontend only
nexora new-module <ModuleName> --with-no-entity   # Bare skeleton
nexora new-module <ModuleName> --dry-run          # Preview only
```
**Auto-wired:** `.sln`, `API.csproj`, `Program.cs`, `appsettings.json`, `docker-compose.yml`, `PermissionSeeder.cs`, `.env`, `api-factory.ts`, `permissions.ts`, `module-registry.ts`

### Adding a Feature (CRUD Entity)
```bash
nexora new-feature <Module> <Entity> -p "<properties>"
```
**Property syntax:** `Name:Type[:modifier1][:modifier2]`

Types: `string`, `int`, `long`, `decimal`, `double`, `float`, `bool`, `datetime`, `guid`, `FK:TargetEntity`, `enum(Val1|Val2)`

Modifiers: `required`, `max(N)`, `min(N)`, `maxLength(N)`, `minLength(N)`, `email`, `url`, `default(V)`

Nullable: `Type?` | Array: `Type[]`

**Example:**
```bash
nexora new-feature Products Invoice \
  -p "Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid):required:default(Draft)"
```

### Removing
```bash
nexora remove-module <Module> --confirm           # Full removal
nexora remove-feature <Module> <Entity> --confirm # Feature removal
nexora remove-module --last --confirm             # Last created module
```

---

## Granular Code Generators

```bash
nexora new-event <Module> <Event> -p "UserId:Guid,Email:string"    # Domain event + handler
nexora new-spec <Module> <Entity> --filter "search,status"         # Ardalis Specification
nexora new-validator <Module> <Command> -p "Title:required:maxLength(200)"  # FluentValidation
nexora new-enum <Module> <Name> "Draft,Sent,Paid,Cancelled"        # Domain enum
nexora new-middleware <Name> --wire                                 # ASP.NET middleware
nexora new-hook <Module> <useName>                                  # React hook (TanStack Query)
nexora new-component <Module> <Name> --type view                   # React component
nexora new-page <route> --permission "reports.view"                 # Next.js route page
```
All support `--dry-run` to preview files.

---

## Database Lifecycle

### Migrations
```bash
nexora db add-migration <Name> -m <Module>           # All 3 providers
nexora db add-migration <Name> -m <Module> -p Oracle # Specific provider
nexora db update -m <Module>                         # Single module, auto-detect
nexora db update --all                               # All modules
nexora db remove-migration -m <Module>               # Remove last migration
```

### Seeding, Reset, Status, Backup
```bash
nexora db seed                       # Run production seeders
nexora db seed --dev -m Identity     # Dev seeder for module
nexora db seed --reset               # Truncate + re-seed
nexora db status --all               # Applied vs pending migrations
nexora db reset -m <Module> --confirm  # Drop + recreate (destructive)
nexora db backup --all               # Backup databases
nexora db backup -m <Module> -o ./backups
```

---

## Build & Dev Commands

| Command | Purpose |
|---|---|
| `nexora build backend` | `dotnet build` — verify backend compiles |
| `nexora build frontend` | `pnpm run build` — verify frontend compiles |
| `nexora build all` | Build everything |
| `nexora build cli` | Rebuild CLI after source changes |
| `nexora dev frontend` | Start Next.js dev server + auto-open browser |
| `nexora dev backend` | Start .NET dev server |
| `nexora dev all` | Start **both** concurrently with labeled output |
| `nexora dev frontend --no-browser` | Dev server without auto-opening browser |
| `nexora install` | Install all dependencies |
| `nexora restore` | `dotnet restore` + `pnpm install` + `dotnet tool restore` |
| `nexora restore --frozen` | Frozen lockfile (CI) |

---

## Production Servers

| Command | Purpose |
|---|---|
| `nexora start frontend` | Start production frontend (`next start`) + auto-open browser |
| `nexora start backend` | Start production backend (`dotnet run --configuration Release`) |
| `nexora start backend --published` | Start from published DLL (faster, needs `nexora build` first) |
| `nexora start all` | Start both concurrently + auto-open browser |
| `nexora start all --published` | Both from pre-compiled builds |
| `nexora start frontend -p 3001` | Custom frontend port |
| `nexora start all --no-browser` | Start without opening browser |

---

## Studio (Visual Developer Dashboard)

| Command | Purpose |
|---|---|
| `nexora studio` | Launch Studio in production mode + auto-open browser |
| `nexora studio --dev` | Launch Studio in dev mode with hot-reload + auto-open browser |
| `nexora studio build` | Build Studio engine + UI (without starting) |
| `nexora studio --no-browser` | Start without opening browser |
| `nexora studio --port 4300` | Custom UI port (default: 4200) |
| `nexora studio --engine-port 4301` | Custom engine port (default: 4201) |

---

## Code Quality & CI

```bash
nexora lint                     # ESLint + dotnet format (all)
nexora lint frontend --fix      # Auto-fix frontend lint
nexora format                   # Prettier + dotnet format (all)
nexora format --check           # Verify-only (CI mode)
nexora validate-locales         # EN↔AR parity check
nexora validate-locales --docs  # Include 7-language docs
nexora check                    # Full pre-push gate (lint+format+build+test+locales)
nexora check --quick            # Skip tests
nexora check --fix              # Auto-fix then verify
nexora analyze frontend         # Bundle size analysis
nexora arch-check               # Architecture compliance audit (30 rules, deep scan)
nexora arch-check --target frontend --depth quick  # Frontend structure-only check
nexora arch-check --export docx -o ./reports/      # Export branded DOCX report
nexora arch-check --json        # JSON output for CI (exit 1 if critical violations)
```

---

## Package Management

```bash
nexora add frontend <packages...>                         # pnpm add
nexora add frontend <packages...> -D                      # pnpm add --dev
nexora add backend <packages...> -m Identity              # dotnet add package
nexora add backend <packages...> -m Identity -l Domain    # Target layer
nexora remove-pkg frontend <packages...>                  # pnpm remove
nexora remove-pkg backend <packages...> -m Identity       # dotnet remove package
nexora outdated                                           # All targets
nexora outdated frontend                                  # Frontend only
nexora deps frontend                                      # Show dep list
nexora deps backend -m Identity --tree                    # Dependency tree
```

---

## Docker Management

```bash
nexora docker up                    # Start default compose (detached)
nexora docker up redis rabbitmq     # Specific services
nexora docker up --monolith         # Use docker-compose.monolith.yml
nexora docker up --all              # Merge all compose files
nexora docker down                  # Stop all services
nexora docker down -v               # Stop + remove volumes
nexora docker build                 # Build all images
nexora docker build --no-cache      # Force rebuild
nexora docker logs                  # All container logs
nexora docker logs -f gateway       # Follow specific service
nexora docker status                # Container health table
```

---

## Environment & Security

```bash
nexora env init              # Copy .env.example → .env
nexora env init --force      # Overwrite existing
nexora env validate          # Check .env + appsettings.json completeness
nexora env validate --json   # JSON output for CI

nexora secrets generate      # Generate JWT + AES + Refresh secrets
nexora secrets generate --apply  # Write to appsettings.json
nexora secrets generate --env    # Write to .env

nexora audit                 # Vulnerability scan (pnpm audit + dotnet --vulnerable)
nexora audit frontend --fix  # Auto-fix frontend
nexora audit --json          # CI output
```

---

## Diagnostics

```bash
nexora info           # Platform dashboard (versions, paths, modules, config)
nexora info --json    # JSON for CI
nexora doctor         # Prerequisite check (node, dotnet, pnpm, docker, redis, etc.)
nexora doctor --full  # Include connectivity + build checks
nexora list modules   # Discover modules
nexora list features Identity  # Features in a module
nexora list routes    # All Next.js routes
nexora list permissions  # Permission constants
nexora list endpoints    # API endpoints
nexora list events       # Domain events
nexora list middleware   # ASP.NET middleware
nexora list seeders      # Database seeders
nexora list bg-jobs      # Background jobs
nexora clean             # Remove bin/ obj/ .next/ .cache/
nexora clean --deep      # Also node_modules
nexora clean --dry-run   # Preview with sizes
```

---

## Localization

```bash
nexora validate-locales --fix         # Add missing keys with [MISSING] placeholder
nexora locale add fr                  # Scaffold new language files
nexora locale add de --docs           # Including docs pages
nexora locale sync                    # Sync missing keys across languages
nexora locale sync -m Identity        # Sync specific module
```

---

## Monitoring & Logs

```bash
nexora health                         # Check /health endpoint
nexora health --ready                 # Check /health/ready (readiness)
nexora health --watch                 # Live polling every 5s
nexora health http://prod.api.com     # Custom URL
nexora logs backend                   # Tail backend Serilog files
nexora logs backend --level Error     # Filter by level
nexora logs docker                    # Docker compose logs
nexora logs docker gateway --since 1h # Recent logs for service
```

---

## Testing & E2E

```bash
nexora test                        # All tests
nexora test backend                # .NET tests
nexora test frontend --coverage    # Frontend with coverage
nexora test frontend --watch       # Watch mode
nexora e2e                         # Playwright E2E tests
nexora e2e --headed                # Visible browser
nexora e2e --ui                    # Playwright UI mode
nexora e2e auth.spec.ts            # Specific suite
nexora storybook                   # Start Storybook
nexora storybook --build           # Build static output
```

---

## Release & Rebranding

```bash
nexora release patch               # Bump patch, update changelog
nexora release minor --tag         # Bump minor + git tag + push
nexora release major --dry-run     # Preview version bump
nexora release patch --changelog-only  # Update CHANGELOG.md only

nexora rebrand --name "NewBrand" --dry-run    # Preview
nexora rebrand --name "NewBrand" --confirm    # Execute
```

---

## API Sync (Swagger → TypeScript)
```bash
nexora sync-api <swagger-url> -m <module>
```
Generates typed API client, TypeScript interfaces, and Zod schemas in `src/modules/{module}/src/data/generated/`.

---

## Background Jobs
```bash
nexora add-bg-service <Module>                # Add soft-delete cleanup job
nexora remove-bg-service <Module> --confirm   # Remove it
```

---

## Mandatory Workflow

When making **any** code changes, follow this order:

1. **Make changes** (code edits)
2. **Build backend:** `nexora build backend` → MUST be 0 errors
3. **Build frontend:** `nexora build frontend` → MUST compile
4. **Run migrations** (if entity/DB changes): `nexora db add-migration <Name> -m <Module>` then `nexora db update -m <Module>`

Or use the **one-command quality gate:**
```bash
nexora check          # Runs lint + format + build + test + locales
```

**NEVER skip the build step.** If it fails, fix all errors before proceeding.
