---
description: How to add a new full-stack module (backend + frontend)
---
// turbo-all

## Steps

1. Run the CLI command from the SCRIPE root directory:
```bash
scripe new-module <ModuleName>
```
Options: `--backend-only`, `--frontend-only`, `--with-no-entity`, `--entity <name>`

2. Build backend to verify:
```bash
scripe build backend
```

3. Build frontend to verify:
```bash
scripe build frontend
```

4. Run database migration:
```bash
scripe db add-migration Initial -m <ModuleName>
scripe db update -m <ModuleName>
```

5. **Verify auto-wiring** — the CLI handles all of these automatically:
   - `.sln` project references
   - `API.csproj` ProjectReferences
   - `Program.cs` module registration
   - `appsettings.json` connection string + ServiceDiscovery
   - `docker-compose.yml` service block
   - `PermissionSeeder.cs` CRUD permissions
   - `.env` / `.env.example` API URL
   - `api-factory.ts` ENV_MAP entry
   - `permissions.ts` constants + route mapping
   - `module-registry.ts` eager locale imports (zero-flash loading)
   - `locales/` directory with EN + AR + barrel (module-scoped translations)
   - Next.js route page

6. **Locale architecture note:**
   - All module translations are **eagerly loaded** via `module-registry.ts` — zero flash on first render
   - `useModuleLocales()` is still safe to call but becomes a harmless no-op
   - The docs module uses a separate `DocsI18nProvider` with lazy-loaded per-page sections across 7 languages
   - See `/update-locales` workflow for details on both patterns

7. Start dev servers and verify:
```bash
scripe dev frontend
scripe dev backend
```
