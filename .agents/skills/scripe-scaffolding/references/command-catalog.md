# SCRIPE Scaffolding Reference Catalog

Detailed options, wiring behaviors, and generated file structures for SCRIPE scaffolding commands.

---

## 1. `scripe new-module`

Scaffolds a complete 3-project backend module and Vite + TanStack Router frontend sub-module.

```bash
scripe new-module <Name> [--backend-only|--frontend-only] [--dry-run]
```

### Generated Backend Artifacts (`SCRIPE-Backend/src/Modules/{Name}/`)
- `{Name}.Domain/Entities/{Name}.cs` (inherits `AuditableEntity`)
- `{Name}.Domain/Events/{Name}CreatedEvent.cs` (implements `AstraFlow.Contracts.INotification`)
- `{Name}.Application/{Name}.Application.csproj` (scaffolded from `Application.csproj.hbs` with `AstraFlow.Generators` analyzer and CPM dependencies)
- `{Name}.Application/Commands/Create{Name}Command.cs` (implements `ICommand<{Name}Response>` and `IIdempotentCommand`)
- `{Name}.Application/Queries/Get{Name}ByIdQuery.cs` (implements `IQuery<Result<{Name}Response>>` using `AsNoTracking()`)
- `{Name}.Application/Mapping/{Name}Mapper.cs` (compile-time source-generated mapping with `[AstraGenerateMapping]`)
- `{Name}.Application/DTOs/{Name}Response.cs`
- `{Name}.Infrastructure/Persistence/{Name}DbContext.cs` (isolated schema `{name}`)
- `{Name}.Infrastructure/Repositories/{Name}Repository.cs`

### Generated Frontend Artifacts (`SCRIPE-Frontend/src/modules/shared/{name}/`)
- `di.ts` (sub-module DI container)
- `index.ts` (public barrel exports)
- `core/` (primary sub-module directory)
  - `src/domain/entities/{Name}.ts`
  - `src/domain/interfaces/I{Name}Repository.ts`
  - `src/data/services/{name}.endpoints.ts`
  - `src/data/services/{Name}Service.ts`
  - `src/data/mappers/{Name}Mapper.ts`
  - `src/presentation/viewmodels/use{Name}ViewModel.ts`
  - `src/presentation/views/{Name}ListView.tsx`
  - `locales/{name}.en.ts` and `{name}.ar.ts`
  - `locales/index.ts`
- `src/routes/_modules/({workspace})/{name}.tsx` (protected route)

### Auto-Wiring Effects
- Appends projects to `SCRIPE-Backend.slnx`
- Configures `AstraFlow.Generators` with `OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all"` in `{Name}.Application.csproj`
- Registers DbContext in `ModuleRegistration.cs`
- Registers module receipt context `services.AddModuleReceiptContext<TContext>(ModuleName)` in `InfrastructureDI.cs` for ADR-040 durable idempotency
- Verify the native `createFileRoute` entry, menu and permission mapping. Commit source routes under `src/routes/`. Leave `src/routeTree.gen.ts` ignored and never edit or stage it. Vite generates the tree on dev and build. In `SCRIPE-Frontend`, `pnpm typecheck` and `pnpm test` regenerate it automatically. Use `pnpm routes:generate` for a standalone refresh. Verify parity with Vitest.
- Registers locales in `core/locales/module-registry.ts`
- Enforces Central Package Management (CPM) without hardcoded `Version` attributes
- Records touched files in `.scripe/undo/<id>/manifest.json`

---

## 2. `scripe new-feature`

Generates an end-to-end CRUD feature inside an existing module.

```bash
scripe new-feature <Mod> <Entity> -p "<properties>" [--backend-only|--frontend-only] [--state-machine <spec>] [--lookup-provider] [--from-blueprint <file>]
```

### Options
- `-p, --properties "<props>"`: Field definition DSL (e.g. `"Title:string:required:max(100) Price:decimal:required"`)
- `--from-blueprint <file>`: Generate deterministically from a validated `BlueprintV1` JSON file
- `--backend-only` / `--frontend-only`: Restrict generation to backend CQRS/API or frontend MVVM
- `--lookup-provider` (`--lookup-display-field`, `--lookup-search-fields`): Opt-in tenant-scoped `IEntityLookupProvider` adapter (see `SCRIPE-Dev-Tools/scripe-cli/docs/shared-foundations-generation.md`)
- `--idempotent`: Fail-closed intent flag (see `shared-foundations-generation.md`)
- `--state-machine <spec>`: Generate declarative state machine + xUnit tests for an enum field
- `--dry-run`: Preview file modifications without saving

---

## 3. `scripe evolve-entity`

Appends new properties to an existing entity and updates downstream layers.

```bash
scripe evolve-entity <Mod> <Entity> -p "<newProps>" [--migrate]
```

### Behaviors
1. Inserts properties into domain entity class.
2. Updates EF Core entity configuration mappings (`HasMaxLength`, `HasPrecision`).
3. Updates Application layer DTOs and mappers.
4. Updates TypeScript model and Zod validation schemas.
5. If `--migrate` is supplied, triggers `scripe db add-migration Add{Props}To{Entity} -m <Mod>`.

---

## 4. `scripe undo`

Reverts files touched during the most recent generator or scaffolding run using `.scripe/undo/<id>/manifest.json` and `.scripe/undo/<id>/blobs/`.

```bash
scripe undo --list             # View history of journaled operations
scripe undo --dry-run          # Preview files that will be deleted/restored
scripe undo                    # Undo the last operation
scripe undo --id <journalId>   # Undo a specific historical operation
scripe undo --force            # Revert even if files were modified after generation
```
