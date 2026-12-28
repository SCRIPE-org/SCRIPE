---
name: scripe-scaffolding
description: Scaffolds SCRIPE monorepo modules, sub-modules, full-stack CRUD features, entity evolutions, and handles safe undos.
---

# SCRIPE Scaffolding & System Architecture Skill

> **CLI-FIRST MANDATE:** Always use `scripe new-module`, `scripe new-feature`, or `scripe evolve-entity` to scaffold architecture assets. Never create module directories or wire DI by hand.

---

## 1. Quick Invocation Reference

```bash
# 1. Scaffold a new module
scripe new-module <ModuleName> [--backend-only|--frontend-only]

# 2. Add an end-to-end CRUD feature
scripe new-feature <ModuleName> <EntityName> -p "<propertyDSL>"

# 3. Safely evolve an existing entity with new fields
scripe evolve-entity <ModuleName> <EntityName> -p "<newProperties>" [--migrate]

# 4. View or revert previous scaffolding runs
scripe undo --list
scripe undo --dry-run
scripe undo
```

For detailed option flags and generated file paths, consult [command-catalog.md](references/command-catalog.md).

---

## 2. Standard Feature Generation Workflow

### Step 1 — Check Existing Modules
Run discovery to ensure no naming collision:
```bash
scripe list modules
scripe list features <ModuleName>
```

### Step 2 — Formulate Property DSL
Define all entity properties with explicit types and constraints:
- Basic types: `string`, `int`, `decimal`, `bool`, `datetime`, `guid`
- Enums: `enum(Draft,Active,Archived)`
- Constraints: `required`, `max(N)`, `min(N)`, `email`, `default(V)`
- Search & Indexes: `searchable`, `index`, `unique`
- Nullable: `<Type>?` (e.g. `decimal?`, `datetime?`)

*Example:*
```bash
scripe new-feature Venue Court -p "Name:string:required:max(100):searchable Surface:enum(Clay,Hard,Grass):required HourlyRate:decimal:required IsIndoor:bool:default(false) Notes:string?:max(500)"
```

### Step 3 — Verification of Auto-Wiring
Verify that the CLI wired:
- Backend: `SCRIPE-Backend.slnx`, `ModuleRegistration.cs`, `{Mod}DbContext.cs`, and `InfrastructureDI.cs` (`AddModuleReceiptContext`)
- Backend Application Project (`Application.csproj.hbs`):
  - Pre-wired with `AstraFlow.Generators` analyzer:
    ```xml
    <PackageReference Include="AstraFlow.Generators" OutputItemType="Analyzer" ReferenceOutputAssembly="false" PrivateAssets="all" />
    ```
    This guarantees compile-time source generated mappings (`[AstraGenerateMapping]`) operate with zero reflection and prevents `error CS0121` compiler call ambiguity.
  - Central Package Management (CPM): Package versions are governed centrally in `SCRIPE-Backend/Directory.Packages.props`. Never specify hardcoded `Version="..."` in project files. Follow [Dependency upgrades](../../../AGENTS.md#dependency-upgrades) and keep generated dependencies aligned with the tested manifests and lockfiles.
- Frontend: `di.ts`, `module-registry.ts`, TanStack `createFileRoute` entry `src/routes/_modules/({workspace})/{route}.tsx`
- Run: `scripe build backend && scripe build frontend`

---

## 3. Destructive Scaffolding Safety Boundaries

The following operations are classified as **`DESTRUCTIVE`**:
- `scripe remove-module <Mod>`
- `scripe remove-feature <Mod> <Entity>`

> ⚠️ **MANDATORY POLICY:** Agents MUST request explicit user confirmation before executing any destructive removal command. Never pass `--confirm` or `-y` to destructive commands without prior user consent.

## Frontend generation checks

Dry-run a static path and a quoted parameter path such as `scripe new-page 'invoices/$id' --dry-run`. Inspect the generated route destination, page split, provider imports, permission metadata and locale ownership. The shell should register capabilities explicitly. Avoid cross-feature private imports and large dependencies in eager route definitions. Check that route-level split groups still include the component. Run `scripe arch-check --target frontend --rules FE-022` and `scripe build frontend --strict --json`. Compare login assets with the existing benchmark when the shell changes.

For generated CRUD features, pass typed configuration to the shared view. Avoid copying table state, authorization logic, import parsing or confirmation handlers into generated views. Keep route declarations small and separate presentation, query orchestration and pure transformations. Check both generated output and template changes. Run `scripe arch-check --target frontend --rules FE-020` on a populated fixture when changing templates and inspect any result above 300 lines. A dry run alone cannot verify the generated files.

Validate generated route bindings against the active manifest structure. Keep route declarations and lifecycle settings synchronized with the TanStack route tree and verify deep links with both language directions.
