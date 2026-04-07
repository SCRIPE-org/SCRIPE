---
trigger: always_on
---

# NEXORA CLI Tool Usage Rules

> Always use the `nexora` CLI for scaffolding, migrations, builds, and development.
> Run all commands from the **NEXORA root directory** (where `nexora.config.json` lives).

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

## Database Migrations

### Add Migration (generates for SqlServer, Oracle, PostgreSql)
```bash
nexora db add-migration <Name> -m <Module>           # All 3 providers
nexora db add-migration <Name> -m <Module> -p Oracle # Specific provider
```

### Apply Migration
```bash
nexora db update -m <Module>       # Single module, auto-detect provider
nexora db update --all             # All modules
nexora db update -m <Module> -p Oracle  # Force specific provider
```

### Remove Last Migration
```bash
nexora db remove-migration -m <Module>           # All 3 providers
nexora db remove-migration -m <Module> -p SqlServer  # Specific only
```

---

## Build & Dev Commands

| Command | Purpose |
|---|---|
| `nexora build backend` | `dotnet build` - verify backend compiles |
| `nexora build frontend` | `pnpm run build` - verify frontend compiles |
| `nexora build all` | Build everything |
| `nexora build cli` | Rebuild CLI after source changes |
| `nexora dev frontend` | Start Next.js dev server |
| `nexora dev backend` | Start .NET dev server |
| `nexora install` | Install all dependencies |

---

## API Sync (Swagger → TypeScript)
```bash
nexora sync-api <swagger-url> -m <module>
```
Generates typed API client, TypeScript interfaces, and Zod schemas in `src/modules/{module}/src/data/generated/`.

---

## Testing
```bash
nexora test                        # All tests
nexora test backend                # .NET tests
nexora test frontend --coverage    # Frontend with coverage
nexora test frontend --watch       # Watch mode
```

---

## Rebranding
```bash
nexora rebrand --name "NewBrand" --dry-run    # Preview
nexora rebrand --name "NewBrand" --confirm    # Execute
```

---

## Mandatory Workflow

When making **any** code changes, follow this order:

1. **Make changes** (code edits)
2. **Build backend:** `nexora build backend` → MUST be 0 errors
3. **Build frontend:** `nexora build frontend` → MUST compile
4. **Run migrations** (if entity/DB changes): `nexora db add-migration <Name> -m <Module>` then `nexora db update -m <Module>`

**NEVER skip the build step.** If it fails, fix all errors before proceeding.

---

## Background Jobs
```bash
nexora add-bg-service <Module>                # Add soft-delete cleanup job
nexora remove-bg-service <Module> --confirm   # Remove it
```
