# Sub-project A — Blueprint as the Single Contract & Truthful Live Preview

- **Status:** Approved design (brainstorming round, 2026-10-21)
- **Scope:** SCRIPE Dev Tools (`SCRIPE-Dev-Tools/scripe-cli`, `scripe-studio/ui`, `scripe-studio/engine`, new `scripe-codegen`) + the minimum backend wiring generated code needs to compile.
- **Follow-on sub-projects:** B (round-trip editing), C (UX: Simple/Pro mode, linter), D (per-file review + post-scaffold gate), E (prompt/industry blueprints), F (Core platform additions).

---

## 1. Problem

Evidence gathered before the design (2026-10-21):

1. **Preview ≠ output.** Studio 3.0 collects `compositeIndexes`, `customEndpoints`, `rbacMatrix`, `uiConfig`, `viewModes`, `formSurface`; `scripe-cli/src` references **none** of them. `handleAddFeature` sends only the property DSL, paradigm, state machine and a few enterprise flags. Page-level View Modes / Form Surface / Locales on `/modules/[name]` are never sent.
2. **Two code generators.** `scripe-studio/ui/src/lib/preview-codegen.ts` duplicates the CLI templates and drifts by construction.
3. **Preview emits code that cannot compile.** Backend has `IDistributedLock` (not `IDistributedLockProvider`), `IIdempotencyStore` (no `[IdempotentEndpoint]`), no `strict-write` / `public-read` rate-limit policies, no sequence generator, no owner-only row filter.
4. **`scripe new-spec` is broken outside Marketplace.** It emits `using Ardalis.Specification; … Query.Where(...)`, but Ardalis is referenced only by `Marketplace.Domain.csproj` (4 specs) and its `Specification<T>` clashes with Core's `Core.Domain.Abstractions.Specification<T>` (145 classes).
5. **Generator catalog promises unimplemented options.** ~20 fields added to `GENERATOR_CATALOG` (e.g. `asNoTracking`, `splitQuery`, `dispatchMode`, `flagsAttribute`, `persist`) are never passed by `runGenerator()`.
6. **Feature/Module previews show file names only** (`preview: "dry-run"`), not content.

## 2. Goals / Non-goals

**Goals**
- `.scripe/blueprints/{Module}.blueprint.json` is the single, versioned contract between Studio and the CLI.
- One renderer: Studio preview and CLI output come from the same pure package and are byte-identical.
- Studio never displays an option the generator cannot produce (strict truth).
- Multi-entity design with relations, auto join entities for N:M, and an interactive ERD canvas.
- Generated code compiles (proven automatically).

**Non-goals (other sub-projects)**
- Editing existing entities via blueprint diff → evolve + migration (B).
- Simple/Pro mode, best-practice linter (C).
- Per-file accept/reject, post-scaffold results panel (D).
- Natural-language → blueprint, industry blueprint library (E).
- New Core platform features: sequences, row ownership, idempotency attribute, filtered composite indexes, new rate-limit policies, `Result` multi-error + combinators, Ardalis repository extras (F).

## 3. Decisions log

| # | Decision | Choice |
|---|---|---|
| D1 | First sub-project | A — truthful preview |
| D2 | Preview mechanism | Shared pure `scripe-codegen` package; engine capture mode only for diffs of existing files |
| D3 | Unsupported options | Strict truth — hidden in Studio, rejected by CLI; implementation deferred to F |
| D4 | Blueprint persistence | Committed, JSON-Schema-versioned `.scripe/blueprints/{Module}.blueprint.json` |
| D5 | Verification | 3 layers: golden snapshots, preview/CLI parity, `scripe verify-codegen` compile gate |
| D6 | Relations | Separate `relations[]` list (no `FK` property type) |
| D7 | ErrorOr | Not adopted. Port multi-error + `Match/Map/Bind/Ensure` into existing `Result` (F) |
| D8 | Specifications | Ardalis for query specs; Core `Specification<T>` kept for in-memory business rules; no migration of existing 145 |
| D9 | ERD | Blueprint-driven ERD + interactive React Flow canvas in A |
| D10 | Layout engine | `elkjs` (EPL-2.0 accepted for a dev tool) |

## 4. Architecture

```mermaid
flowchart LR
  subgraph CG["scripe-codegen (browser-safe, no fs)"]
    S["Blueprint JSON Schema v1 + types + validate + upgrade"]
    CAP["PLATFORM_CAPABILITIES"]
    R["Pure renderers: blueprint → new files + wiring intents"]
    ERD["renderErd(blueprint) → Mermaid"]
  end
  UI["Studio UI"] -->|import| CG
  CLI["scripe-cli"] -->|import| CG
  UI -->|"POST /api/codegen/preview (debounced)"| ENG["Engine"]
  UI -->|"POST /api/codegen/apply"| ENG
  ENG -->|"CLI capture mode / run"| CLI
  CLI -->|"write files + apply intents + update blueprint"| REPO[("Repo")]
```

### 4.1 `SCRIPE-Dev-Tools/scripe-codegen` (new workspace package)
- Pure TypeScript, ESM, **no** `node:fs`, `node:path` I/O, or `loadConfig`.
- `schema/blueprint.v1.json` + generated TS types; `validateBlueprint(bp) → Problem[]`; `upgradeBlueprint(any) → BlueprintV1`.
- `capabilities.ts` — `PLATFORM_CAPABILITIES` (§6), consumed by Studio (hide) and CLI (reject).
- `render/` — `renderModule(bp, layout)` and `renderFeature(bp, entityName, layout)` return `{ files: { path, content }[], intents: WiringIntent[] }`. `layout` = relative paths resolved from `scripe.config`.
- `WiringIntent` union (declarative edits of existing files): `RegisterDi`, `AddPermissions`, `RegisterLocaleModule`, `AddProjectToSln`, `RegisterDbContext`, `AddMigrationHint`, `AddPackageReference`.
- `blueprint-ops.ts` — pure operations used by Studio and tests: `addEntity`, `addRelation`, `setRelationKind` (N:M ⇄ join entity), `removeRelation`, `renameEntity` (updates relation targets).
- `renderErd(bp) → string` (Mermaid `erDiagram`) for docs export.

### 4.2 `scripe-cli`
- Commands become: load config → read/merge blueprint (DSL `-p` is converted to a blueprint fragment; it is an input format only) → validate → `scripe-codegen` render → write files → apply intents via refactored wirers → save blueprint → undo journal.
- `new-module` and `new-feature` accept `--from-blueprint <file> [--entity <Name>]`.
- New: `scripe blueprint init -m <Module>`, `scripe blueprint validate [file]`, `scripe verify-codegen`.
- Generator migration is incremental behind unchanged command names: `feature`, `module` first, then the 24 smaller generators.

### 4.3 Engine
- `POST /api/codegen/preview { blueprint, target }` → `{ files, diffs, problems }` via CLI capture mode (wirers applied in memory).
- `POST /api/codegen/apply { blueprint, target, dryRun }` → streamed run through the existing command runner.

### 4.4 Studio UI
- Imports `scripe-codegen` via `transpilePackages`; **deletes `preview-codegen.ts`**.

## 5. Blueprint schema v1

```json
{
  "$schema": "../../SCRIPE-Dev-Tools/scripe-codegen/schema/blueprint.v1.json",
  "version": 1,
  "source": "studio",
  "module": { "name": "Billing", "stack": "full", "workspaceType": "Module", "contextScope": "TenantOnly", "icon": "Receipt",
              "featureFlag": null, "colorHue": null, "homeRoute": null, "platformHomeRoute": null, "requiredPermission": null },
  "entities": [{
    "name": "Invoice", "icon": "FileText", "paradigm": "ddd", "kind": "entity",
    "properties": [
      { "name": "Number", "type": "string", "required": true, "maxLength": 32, "unique": true,
        "labels": { "en": "Invoice No.", "ar": "رقم الفاتورة" },
        "ui": { "list": true, "form": true, "detail": true, "pin": "left", "colSpan": 1, "widget": "Input",
                "sortable": true, "filterable": true, "searchable": true } },
      { "name": "Total", "type": "decimal", "precision": [18, 2], "min": 0 }
    ],
    "relations": [
      { "name": "Customer", "target": { "entity": "Customer" }, "kind": "ManyToOne", "required": true,
        "onDelete": "Restrict", "displayField": "Name", "inverse": "Invoices" },
      { "name": "Owner", "target": { "module": "Identity", "entity": "User" }, "kind": "ManyToOne" }
    ],
    "indexes": [{ "columns": ["CustomerId", "Number"], "unique": true }],
    "stateMachine": { "field": "Status", "transitions": [{ "action": "Send", "from": ["Draft"], "to": "Sent" }] },
    "endpoints": [{ "name": "Refund", "method": "POST", "route": "{id}/refund",
                    "request": [{ "name": "Reason", "type": "string", "required": true }], "emitsEvent": "InvoiceRefunded" }],
    "security": { "rbac": { "Manager": ["View", "Create", "Update"] }, "rateLimitPolicy": "per-user", "distributedLock": true },
    "enterprise": { "webhooks": false, "cache": true, "customFields": true, "auditTrail": true, "softDelete": true,
                    "multiTenant": true, "outbox": true, "optimisticConcurrency": true },
    "ui": { "viewModes": ["Table"], "formSurface": "SlideOverDrawer", "bulk": { "csvExport": true } },
    "generation": { "seedRows": 10, "tests": { "unit": true, "integration": false, "e2e": false, "storybook": false } }
  }]
}
```

### 5.1 Relation semantics (generator-derived)
- **Intra-module** (`target.module` absent or equal to current module): `{Name}Id` column (`Guid`, nullable unless `required`), navigation `{Name}`, `HasOne/WithMany` (or `WithOne` for `OneToOne`), FK index, `onDelete` → `DeleteBehavior`.
- **Cross-module** (`target.module` ≠ current): `{Name}Id` `Guid` only — no navigation, no FK, no `onDelete` (validation error if set). Generated comment points to the target module's `Contracts` interface.
- **`OneToMany`**: inverse view of a `ManyToOne` declared on the target; rendered as `ICollection<T>` navigation.
- **`ManyToMany`** (intra-module only): normalized into an explicit **join entity** (`kind: "join"`, default name `{A}{B}`, editable), with composite unique index on both FKs, two `ManyToOne` relations, optional payload properties. Removing the N:M offers removal of the join entity.

### 5.2 Validation rules (errors block apply)
Schema validity · capability check (§6) · unique PascalCase entity names · relation target exists (in blueprint or workspace) · `{Name}Id` does not collide with a property · no `onDelete` on cross-module relations · `ManyToMany` only intra-module · state-machine field is an enum and transitions reference its values · index columns exist · endpoint names unique and do not collide with CRUD.
Problems are `{ path: "entities[0].relations[1].onDelete", message, severity }`.

## 6. Capability table

| Option | Status | Generates |
|---|---|---|
| Property types, constraints, unique/index, precision, PII encryption | ✅ | Entity, EF config, DTOs, FluentValidation, Zod |
| Intra-module N:1 / 1:1 / 1:N + `onDelete` | ✅ | Navigations, `HasOne`/`HasMany`, FK index |
| Cross-module reference | ✅ Guid only | `Guid` + contract hint |
| N:M | ✅ via explicit join entity | Join entity + configuration |
| Composite indexes | ✅ | `HasIndex(...).IsUnique()` |
| Composite index SQL filter | ⛔ → F | (provider-specific SQL) |
| State machine | ✅ | Transition table, domain actions, endpoints, UI buttons |
| Custom endpoints | ✅ | Command, `Result<T>` handler, validator, controller action, permission, frontend service/repository/hook |
| Distributed lock | ✅ | `IDistributedLock` |
| Rate limiting | ✅ existing policy names only | `[EnableRateLimiting]` |
| RBAC per-role grants | 🔍 audit | — |
| GDPR retention / anonymization | 🔍 audit (Core `Compliance` abstractions exist) | — |
| Kanban / Calendar / CardGrid / SplitPane views, bulk CSV import/export, PDF | 🔍 audit (CRUD framework support) | — |
| EN/AR locales, seed rows, test toggles | ✅ | Existing generators |
| Auto-numbering sequences, owner-only / department rows, idempotency attribute | ⛔ → F | — |

**Audit-first rule:** the first implementation task audits every 🔍 row against the backend and the frontend CRUD framework. Rows not genuinely supported become ⛔ → F. The 24 smaller generators' catalog fields go through the same audit: implemented in A or removed.

## 7. Studio UX (A scope)

1. **`useBlueprintStore` (Zustand)** — the edited blueprint, undo/redo history (Ctrl+Z / Ctrl+Shift+Z), localStorage draft autosave. All editors read/write it; the `PropertyItem` → DSL round-trip is removed from the Studio → CLI path.
2. **`<Capability id>`** wrapper hides every ⛔ control.
3. **Relations section** per entity (searchable grouped combobox), showing derived effects (`creates column CustomerId (Guid, indexed) · navigation Customer`); display-field suggestions from the target's real properties.
4. **Problems panel** — schema/validation errors, click-to-focus; Scaffold disabled while errors exist.
5. **One home per setting** — View Modes / Form Surface / Locales move from `/modules/[name]` page level into each entity's UI tab.
6. **Preview panel** — Code tab (instant, browser), Diff tab (engine; explicit offline state), NEW/MODIFIED counts, **Copy as CLI command**.
7. **Add Feature on an existing module** loads the committed blueprint; existing entities are read-only (editing = B).
8. **Generators page** — Module/Feature use the same store; small generators keep their forms with previews from `scripe-codegen` as they migrate.

## 8. Relations canvas & ERD

- **Single diagram surface:** the Model canvas (`@xyflow/react`) is editable in the designer and read-only in the Live Preview Diagram tab; both bound to `useBlueprintStore`. Mermaid is kept for the CQRS flow and docs export (`renderErd` → `docs/modules/{Module}.erd.md`).
- **Nodes:** entity cards with icon, badge (NEW / existing / join / external), property list (PK/FK markers, types, required/nullable); collapsible to header.
- **Edges:** crow's-foot SVG markers (1, 0..1, 0..*, 1..*), optionality from `required`; cross-module edges dotted and labelled "Guid · no FK"; click → popover (kind, `onDelete`, required, navigation names, inverse, delete).
- **Interactions:** drag handle → card creates relation (default `ManyToOne`, source holds FK); drop on empty space creates a linked entity; drag from the *Workspace entities* side panel (other modules + `Identity.User`, `Identity.Role`, `Identity.Tenant`, `Entitlements.Plan`, …) creates a cross-module reference; choosing N:M inserts the join entity card and reroutes edges.
- **Scale (10–50 entities):** `elkjs` layered layout with orthogonal routing (on first open + *Auto-arrange*), minimap, zoom-to-fit, Ctrl+F entity search, collapse-all.
- **Layout persistence:** `.scripe/blueprints/{Module}.layout.json` (committed; keeps blueprint diffs clean).
- **Problems integration:** invalid nodes/edges highlighted; clicking a problem focuses them.
- **Accessibility:** Delete, arrow-key nudge, store undo/redo; every canvas action also exists in the form view.
- **Export:** PNG, SVG, Copy as Mermaid.

## 9. Backend packages

### 9.1 ErrorOr — not adopted
SCRIPE's `Result` / `Result<T>` / `Error(Code, Message, Type)` / `ErrorType` already implement the pattern (884 files, HTTP mapping in `ErrorResultExtensions`). Gains from ErrorOr (multiple errors, `Then/Else/Match/Switch/FailIf`) are ported into the existing `Result` additively in **F** (`Errors` list with `Error` = first; `Match/Map/Bind/Ensure` extensions). Generated code keeps using `Result<T>`.

### 9.2 Ardalis.Specification — query specs
- **A (minimum to compile generated code):** add `Ardalis.Specification` to central package management, reference from Core.Domain, EF Core evaluator in Core.Infrastructure, resolve the `Specification<T>` name clash (namespace/alias), fix `new-spec` and feature-generator spec output.
- **Rule:** Ardalis for query specifications (filter, include, ordering, paging, projection, AsNoTracking); Core `Specification<T>` remains for in-memory business rules (`IsSatisfiedBy`). Existing 145 Core specs are not migrated.
- **F:** repository extras beyond what generated code needs.
- `.agents/rules/domain-modeling-and-performance.md` updated to state this split.

## 10. Errors, undo, existing modules

- **Validate before write** (§5.2); structured problems to CLI text and engine JSON.
- **All-or-nothing apply:** render all files + intents in memory first; render failure writes nothing; writes + wiring recorded in the undo journal; a wiring failure triggers automatic journal rollback and reports the failing step.
- **Undo:** blueprint (and layout) file changes belong to the same journal entry — one `scripe undo` reverts code, wiring and blueprint.
- **Pre-existing modules:** `scripe blueprint init -m <Module>` imports names, scalar properties, enums and intra-module navigations from C# entities (`"source": "imported"`). Studio shows *"This module has no blueprint yet — Import from code"*; without import, existing entities appear as names only.

## 11. Testing

1. **Golden snapshots** (`scripe-codegen`) for 6 reference blueprints: minimal; all property types; FK / 1:1 / N:M relations; state machine + custom endpoints; RBAC + UI config; Arabic locales.
2. **Parity:** Studio preview output and CLI capture output byte-identical for every reference blueprint.
3. **`scripe verify-codegen`:** scaffold each reference blueprint into a throwaway repo copy → `dotnet build`, `next build`, `scripe arch-check` → delete. On demand + CI.
4. Unit tests: `validateBlueprint`, `upgradeBlueprint`, every validation rule, every `blueprint-ops` operation (incl. N:M ⇄ join entity, cross-module `onDelete` rejection), `renderErd` snapshots.
5. Engine tests for `/api/codegen/preview` and `/api/codegen/apply`.
6. Studio: `<Capability>` hides ⛔ options; edge popover component tests; one Playwright flow (3 entities → drag-link two → set N:M → join entity exists and appears in Code preview).

Layers 1–2 and unit tests run on every `npm test`.

## 12. Done criteria

1. `preview-codegen.ts` deleted; no rendering logic in `scripe-cli/src` outside `scripe-codegen`.
2. Every ✅ row of the audited capability table appears in generated code that compiles — proven by `verify-codegen` on all 6 reference blueprints.
3. Studio shows no ⛔ option; every catalog field is implemented or removed.
4. Existing 306 CLI tests + all new tests pass; Studio, engine, CLI and codegen build with 0 TypeScript errors and 0 oxlint errors.
5. Scaffolding from Studio or CLI writes/updates `.scripe/blueprints/{Module}.blueprint.json` (+ layout), and `scripe undo` reverts all of it.
6. `scripe new-spec` output compiles in every module.
7. Creating N entities at once with intra-module, cross-module and N:M relations on the canvas produces the join entity, correct ERD and compiling code.

## 13. Follow-on order (proposed)

A → B (round-trip editing) → D (review + post-scaffold gate) → F (Core platform additions, unlocks ⛔ rows) → C (Simple/Pro, linter) → E (prompt & industry blueprints).
