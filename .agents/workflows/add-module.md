---
description: How to add a new full-stack module (backend + frontend)
---
// turbo-all

## Steps

1. Run the CLI command from the NEXORA root directory:
```bash
nexora new-module <ModuleName>
```
Options: `--backend-only`, `--frontend-only`, `--with-no-entity`, `--entity <name>`

2. Build backend to verify:
```bash
nexora build backend
```

3. Build frontend to verify:
```bash
nexora build frontend
```

4. Run database migration:
```bash
nexora db add-migration Initial -m <ModuleName>
nexora db update -m <ModuleName>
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
   - Next.js route page
   - **`locales/` directory** with `{module}.en.ts`, `{module}.ar.ts`, and `index.ts` barrel

6. Start dev servers and verify:
```bash
nexora dev frontend
nexora dev backend
```
