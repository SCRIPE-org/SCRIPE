# Custom Fields — Phase 6 Implementation Plan: Generator & Studio Auto-Wiring

**Date:** 2026-08-11
**Status:** Ready for execution via subagent-driven-development
**Repo:** `SCRIPE-Dev-Tools` (branch `scaling/wave2`) for Tasks 1-3, plus one file each in `SCRIPE-Dev-Tools/scripe-cli/templates/frontend` (Task 4) and `SCRIPE-Dev-Tools/scripe-studio` (Tasks 5-6). No `SCRIPE-Backend`/`SCRIPE-Frontend` changes — Phase 6 only touches the generator/studio tooling that *produces* those repos' future code.
**Design authority:** `reports/SCRIPE_CustomFields_Platform_Capability_Design_2026-08-10.md` §"Phase 6 — Generator and studio auto-wiring (D4)". This plan implements that decision; where live investigation (below) refined or corrected the design doc's assumptions, this plan states the correction explicitly and that governs.

## 0. Why this plan differs from the design doc's framing, in three places

The design doc says Phase 6 follows "the `--with-webhooks` blueprint end to end." Direct investigation of the current `SCRIPE-Dev-Tools` tree (this session, 2026-08-11) found three corrections, all incorporated below:

1. **Flag polarity is the wrong blueprint for layer 1 (CLI flag definition).** `--with-webhooks` is opt-in (default off). `--no-custom-fields` is opt-out (default on) — a different commander.js shape. The real precedent for THIS polarity already exists in the same file: `--no-cache` / `--no-cleaner-bg-service` (`scripe-cli/src/registrars/scaffolding.ts`, both command blocks). Task 1 mirrors those, not `--with-webhooks`'s option definition. Everything downstream of the boolean's derivation (template context, conditional block, conditional file emission, idempotent wirer, tests) still mirrors `--with-webhooks`'s *structure* correctly, per the design doc.
2. **The catalog/checker registration site is `ApplicationDI.cs.hbs`, not `InfrastructureDI.cs.hbs`.** The design doc's item 2 says "register both in `InfrastructureDI.cs.hbs`." The real, hand-written precedent (`ResourceSchedulingBooking.Application/DependencyInjection.cs:26-27`, confirmed live) registers `IEntityTypeCatalog`/`IEntityExistenceChecker` inside `Add{Module}Application()` — the **Application**-layer DI method, templated by `ApplicationDI.cs.hbs`. `InfrastructureDI.cs.hbs` is uninvolved. This tracks: `IEntityTypeCatalog` is a `Core.Application.Abstractions` type with zero infrastructure dependency, and the entity-existence checker only needs the entity's repository interface (an Application-layer abstraction), not a concrete EF implementation.
3. **`new-feature` (adding entity #2+ to an existing module) needs a real idempotent splice-wirer, not just a template conditional.** The design doc's five-layer list doesn't separately call this out, but it's required: `{Module}EntityTypeCatalog.cs` holds *every* entity type key for that module (confirmed: `ResourceSchedulingBookingEntityTypeCatalog.cs` has 4 `registry.Register(...)` calls, one per entity). `new-module` only ever creates a module's *first* entity (or zero, via `--with-no-entity`); every subsequent entity arrives through `new-feature` on an *already-existing* module. So adding entity #2 must append a new key to an *already-generated* catalog file — exactly the "read existing file, idempotent-guard, splice before the closing brace" job `wireWebhookEvents`/`wireDbContext`/`wireDI` already do in `feature-wirers.ts` for their own targets. Task 3 is this wirer, modeled directly on those three functions (all read in full this session).

One naming gap also needs closing before any template can be written: the real entity-type-key convention is the **module name lowercased with no separator** (`"workmanagement.work-item"`, `"resourceschedulingbooking.schedulable-resource"`, `"facilityoperations.venue-profile"`, `"identity.admin"` — all four of Phase 5's real, hand-written modules). No existing `NamingContext` field produces this: `kebabName` hyphenates (`"work-management"`), `camelName` keeps internal capitals lowercase-first only (`"workManagement"`). `naming.ts`'s registered Handlebars helpers (`eq`, `neq`, `or`, `and`, `join`, `indent`, `lowerFirst`, `upperFirst`, `times`, `includes` — confirmed exhaustive list in `template-engine.ts:13-62`) include no whole-string lowercaser either. Tasks 2 and 3 both add one precomputed template variable, `entityTypeModulePrefix: naming.name.toLowerCase()`, rather than a new Handlebars helper — it's needed in exactly two templates and one wirer, a global helper would be unused surface area. (The two *older* three-letter-shortened prefixes, `party.*` for PartyKernel and `organization.*` for OrganizationCore, were human choices at Phase 1, not a mechanical rule — the generator cannot and should not try to guess a shortened domain word for an arbitrary future module name. Mechanical lowercase, matching all four of Phase 5's real modules, is the only defensible default.)

## Global Constraints (bind every task)

- **Positive-sense internal boolean is `withCustomFields`**, matching this codebase's existing `withWebhooks`/`withNoEntity`/`cacheable` naming style — even though the CLI flag itself (`--no-custom-fields`) is negative-polarity. Default-true derivation uses the same idiom as `cacheable` (`moduleOptions.cacheable !== false // default true`), not `withWebhooks`'s default-false idiom (`=== true`).
- **`DisplayNameAr` in generated catalogs is a known, explicit placeholder** — the same value as `DisplayNameEn`, with a `// TODO` comment directing the developer to translate it. A generator cannot translate an arbitrary user-supplied entity name (confirmed: no existing template — including `PermissionProvider.cs.hbs`'s own `DescriptionAr`/`NameAr` fields — actually translates the *entity name itself*; they only wrap it in generic pre-written Arabic sentence scaffolding). Do not attempt real translation in a template. Do not silently ship English text in an `Ar` field without the `// TODO` marker — that exact failure mode was a real, fixed bug in Phase 5 (`ResourceSchedulingBookingPermissionProvider.cs`) and must not be reintroduced silently here.
- **Every new file-creation call is guarded by `withCustomFields`** (module path: also `&& !withNoEntity && entityNaming`, since there's nothing to register without an entity). Every new splice-wirer call is guarded by `withCustomFields` alone (feature path always has an entity by definition).
- **Idempotency guard convention**: every wirer function's first real action after computing the content to insert is an early-return check (`if (content.includes(X)) return;`) — copy this from `wireDbContext`/`wireDI`/`wireWebhookEvents` exactly. This is what makes re-running a generator command safe.
- **No new npm/NuGet dependencies.** Everything needed (Handlebars, existing wirer file-I/O helpers) already exists in the tree.
- Use the `scripe` CLI wrapper for any backend/frontend build or test invocation referenced by a task's exit gate — never raw `dotnet`/`pnpm` (standing project rule).
- Work happens directly on the current checkout (`scaling/wave2`, both submodule and superproject) — no new git worktree, no `Agent`/`Workflow` dispatch with `isolation:"worktree"` (standing project rule; Phases 3-5 all worked this way).
- Commit messages: no AI-tool references, no `Co-Authored-By` naming an AI tool, normal prose (standing repo rule, `CLAUDE.md` §18).
- `SCRIPE-Dev-Tools` is its own git submodule (currently 1 local commit ahead of `origin/scaling/wave2`, clean working tree at plan time — HEAD `657f20e`). Commit inside it exactly like `SCRIPE-Backend`/`SCRIPE-Frontend` were committed in Phases 3-5, then bump the submodule pointer at the superproject level in the phase close-out commit.

---

## Task 1 — CLI flag plumbing: `--no-custom-fields` end to end through option parsing

**Objective:** A `withCustomFields: boolean` (default `true`) value reaches the Handlebars template context for both `new-module` and `new-feature`, with zero template or wirer changes yet (those are Tasks 2-3). This task is pure plumbing, mirroring an exact sibling flag already in every file it touches.

**Files:**
1. `scripe-cli/src/registrars/scaffolding.ts` — new-module block (~lines 17-55) and new-feature block (~lines 57-82).
2. `scripe-cli/src/commands/new-module.ts` — `NewModuleOptions` interface (lines 20-37, confirmed) and the body (confirmed: `cacheable`/`cleanerBgService` derived at lines 114-115, passed into `generateBackendModule`'s options object at lines 116-129).
3. `scripe-cli/src/commands/new-feature.ts` — equivalent interface and body (not read this session at this granularity — mirror `new-module.ts`'s exact structure once you've located the `noCache`/`noCleanerBgService` fields and derivation there).
4. `scripe-cli/src/generators/backend/module-generator.ts` — `BackendModuleOptions` interface (lines 26-44, confirmed) and body (`cacheable`/`withNoEntity`/`withWebhooks` derived at lines 63-66, confirmed; `templateContext` built at lines 102-116, confirmed).
5. `scripe-cli/src/generators/backend/feature-generator.ts` — `BackendFeatureOptions` interface (lines 16-26, confirmed) and body (derivation at lines 43-45, confirmed; `context` built at lines 81-89, confirmed).

**Exact changes:**

In `scaffolding.ts`, for **both** the new-module and new-feature command blocks: add `.option("--no-custom-fields", "Skip generating an entity-type-catalog registration for this entity")` immediately after the existing `.option("--no-cache", ...)` / `.option("--no-cleaner-bg-service", ...)` lines (confirmed at scaffolding.ts:24-25 for new-module, ~65-66 for new-feature), then add the corresponding mapping into the options object literal passed to `newModuleCommand`/`newFeatureCommand` — copy the exact existing `noCache`/`noCleanerBgService` mapping lines in the same file verbatim in shape, renamed to `noCustomFields`.

In `new-module.ts`: add `noCustomFields?: boolean;` to `NewModuleOptions` (alongside `noCache`/`noCleanerBgService`, line ~24). In the body, add:
```ts
const withCustomFields = !options.noCustomFields;
```
immediately after line 115 (`const cleanerBgService = !options.noCleanerBgService;`), and add `withCustomFields,` to the options object passed to `generateBackendModule` (alongside `withWebhooks: options.withWebhooks,` at line 121).

In `new-feature.ts`: same shape — locate the existing `noCache`/`noCleanerBgService` interface fields and derivation (present per the studio engine's confirmed destructure of `noCache, noCleanerBgService` for the add-feature request body, which round-trips through this file), add `noCustomFields?: boolean;` and `const withCustomFields = !opts.noCustomFields;` following the exact same pattern, and thread `withCustomFields` into the options object passed to `generateBackendFeature` (alongside `withWebhooks: opts.withWebhooks,` at line 89).

In `module-generator.ts`: add `withCustomFields?: boolean;` to `BackendModuleOptions` (doc comment: `/** Whether to register this module's entity with the cross-module entity-type catalog (default: true) */`). In the body, immediately after line 66 (`const withWebhooks = moduleOptions.withWebhooks === true; // default false`):
```ts
const withCustomFields = moduleOptions.withCustomFields !== false; // default true
```
Add `withCustomFields,` and `entityTypeModulePrefix: naming.name.toLowerCase(),` to `templateContext` (alongside `withWebhooks,` at line 107).

In `feature-generator.ts`: same additions — `BackendFeatureOptions` gets `withCustomFields?: boolean;`; body gets `const withCustomFields = featureOptions.withCustomFields !== false; // default true` after line 45; `context` gets `withCustomFields,` and `entityTypeModulePrefix: moduleNaming.name.toLowerCase(),` alongside `withWebhooks,` at line 88.

**Exit gate:** `withCustomFields` and `entityTypeModulePrefix` are present and correctly derived (default true; false only when `--no-custom-fields` was passed) in both generators' template contexts. No template consumes them yet — this task cannot be exit-gated by generator output, only by reading the derivation code and confirming it mirrors the `cacheable`/`withWebhooks` idioms already in each file. A quick unit check is acceptable: a small vitest asserting `moduleOptions.withCustomFields !== false` behaves as expected for `{}`, `{withCustomFields: true}`, `{withCustomFields: false}` — but do not block this task on a full template-render test; that belongs to Task 8.

---

## Task 2 — Backend templates: `EntityTypeCatalog.cs.hbs` + `EntityExistenceChecker.cs.hbs` (module-creation path)

**Objective:** `scripe new-module Widget --entity WidgetItem` (default flags) emits a working `WidgetEntityTypeCatalog.cs` and `WidgetEntityExistenceChecker.cs`, and registers both in the generated `Application/DependencyInjection.cs` — reproducing exactly the shape of the real, hand-written `WorkManagementEntityTypeCatalog.cs` / `WorkManagementEntityExistenceChecker.cs` (both single-entity, both confirmed read this session) for a templated entity instead of a hardcoded one.

**Files:**
1. New: `scripe-cli/templates/backend/module/EntityTypeCatalog.cs.hbs`
2. New: `scripe-cli/templates/backend/module/EntityExistenceChecker.cs.hbs`
3. `scripe-cli/templates/backend/module/ApplicationDI.cs.hbs` (full 37-line file confirmed read — modify)
4. `scripe-cli/src/generators/backend/module-generator.ts` (modify — add two `createProjectFile` calls)

**Exact changes:**

`EntityTypeCatalog.cs.hbs` (new — model: `WorkManagementEntityTypeCatalog.cs`, confirmed shape):
```hbs
using Core.Application.Abstractions;

namespace {{module.name}}.Application;

/// <summary>
/// Registers {{module.name}}'s entity type(s) with the cross-module entity-type
/// registry (see Core.Application.Abstractions.IEntityTypeRegistry). Consumed by
/// Custom Fields and other cross-module features that resolve entity types by key.
/// </summary>
public sealed class {{module.name}}EntityTypeCatalog : IEntityTypeCatalog
{
    public void Register(IEntityTypeRegistry registry)
    {
        // TODO: DisplayNameAr below is a placeholder (same text as DisplayNameEn) --
        // the generator cannot translate an arbitrary entity name. Replace with a
        // real Arabic translation before this entity type ships.
        registry.Register("{{entityTypeModulePrefix}}.{{entity.kebabName}}", "{{module.name}}", "{{entity.name}}", "{{entity.name}}", "{{entity.kebabNamePlural}}");
    }
}
```

`EntityExistenceChecker.cs.hbs` (new — model: `WorkManagementEntityExistenceChecker.cs`, confirmed shape):
```hbs
using Core.Application.Abstractions;
using {{module.name}}.Domain.Interfaces;

namespace {{module.name}}.Application.Services;

/// <summary>
/// Tenant scoping is handled by the repository's underlying DbContext (automatic
/// EF query filter on {{entity.name}}.TenantId) -- the explicit tenantId parameter
/// is accepted for interface consistency but the ambient filter already does the
/// real enforcement, the same pattern every CLI-generated existence checker uses.
/// </summary>
public sealed class {{module.name}}EntityExistenceChecker(
    I{{entity.name}}Repository {{entity.camelNamePlural}}
) : IEntityExistenceChecker
{
    public IReadOnlyList<string> HandledKeys { get; } = ["{{entityTypeModulePrefix}}.{{entity.kebabName}}"];

    public async Task<bool> ExistsAsync(string entityTypeKey, Guid entityId, Guid? tenantId, CancellationToken ct)
    {
        return entityTypeKey switch
        {
            "{{entityTypeModulePrefix}}.{{entity.kebabName}}" => await {{entity.camelNamePlural}}.GetByIdAsync(entityId, ct) is not null,
            _ => false,
        };
    }
}
```

`ApplicationDI.cs.hbs` — current full content confirmed (37 lines). Two changes:
1. Add a conditional `using` block after the existing `using Microsoft.Extensions.DependencyInjection;` (line 3): 
   ```hbs
   {{#if withCustomFields}}
   using Core.Application.Abstractions;
   {{/if}}
   ```
   (Guard against duplicate `using Core.Application.Abstractions;` if some future flag also needs it — at time of writing nothing else in this template does, so an unconditional add would also be safe, but keep it gated on `withCustomFields` for symmetry with the registration block it supports and to keep unrelated `--no-custom-fields` output textually minimal.)
2. Inside `Add{{module.name}}Application(...)`, add the registration block. Insert it as the **first** statement in the method body (before the existing `{{#unless withNoEntity}}` mapping-rule block at line 19) — matching where the real file places it (`ResourceSchedulingBooking...DependencyInjection.cs:25-27`, immediately after the method's opening, before any module-specific service registration):
   ```hbs
   {{#if withCustomFields}}
   {{#unless withNoEntity}}
        // ── Entity-Type Registry (cross-module entity-type catalog) ────────────
        services.AddSingleton<IEntityTypeCatalog, {{module.name}}EntityTypeCatalog>();
        services.AddScoped<IEntityExistenceChecker, {{module.name}}EntityExistenceChecker>();

   {{/unless}}
   {{/if}}
   ```

`module-generator.ts` — add two `createProjectFile` calls immediately after the existing webhook-catalog block (confirmed at lines 154-157), guarded on the same condition used for the rest of the entity-scoped Application-layer files:
```ts
// Entity-Type Catalog + Existence Checker (only when custom fields enabled and an initial entity exists)
if (withCustomFields && !withNoEntity && entityNaming) {
      await createProjectFile(appDir, `${naming.name}EntityTypeCatalog.cs`, "backend/module/EntityTypeCatalog.cs.hbs", templateContext, templatesDir, result, dryRun);
      await createProjectFile(join(appDir, "Services"), `${naming.name}EntityExistenceChecker.cs`, "backend/module/EntityExistenceChecker.cs.hbs", templateContext, templatesDir, result, dryRun);
}
```
Place this after the `WebhookEventCatalog.cs` block (line 157) and before the "Module-Specific Unit of Work Interface" block (line 160) — both are Application-layer, entity-scoped files, same placement tier.

**Exit gate:** `scripe new-module Widget --entity WidgetItem --backend-only` (real run, scratch/throwaway — see Task 9 for the actual verification task; this task's own exit gate can use `--dry-run` output plus a direct read of the rendered template via the test harness added in Task 8, since Task 8 doesn't exist yet at this point in sequence — acceptable to defer full-file assertion to Task 8 and gate this task on: file renders without a Handlebars error, and a manual visual diff against `WorkManagementEntityTypeCatalog.cs`/`WorkManagementEntityExistenceChecker.cs` shows only the expected templated substitutions).

---

## Task 3 — Idempotent splice-wirers: adding entity #2+ to an existing module's catalog (feature-creation path)

**Objective:** `scripe new-feature Widget WidgetVariant -p "..."` on a module that already has `WidgetEntityTypeCatalog.cs`/`WidgetEntityExistenceChecker.cs` (from Task 2, or hand-written pre-Phase-6) appends the new entity's key/case without disturbing existing entries, safely re-runnable. On a module that predates Phase 6 (no catalog file yet), the same command creates both files from scratch **and** patches the module's already-generated `Application/DependencyInjection.cs` to register them — since that file's `ApplicationDI.cs.hbs`-sourced content was written before Task 2 existed for this module and has no registration block to conditionally include.

**Files:**
1. `scripe-cli/src/generators/backend/feature-wirers.ts` (283 lines, confirmed full read — add three new exported functions)
2. `scripe-cli/src/generators/backend/feature-generator.ts` (316 lines, confirmed full read — add one new numbered auto-wiring step, step 7, after the existing webhook step at lines 271-292 and before the menu-wiring step at lines 294-312)

**Exact changes:**

Three new functions in `feature-wirers.ts`, each modeled directly on an existing function in the same file (cite the model inline as you write — this is not a from-scratch design, it's a direct structural copy):

**`wireEntityTypeCatalogEntry(catalogPath, module, entity)`** — models `wireWebhookEvents` (lines 172-226): if `catalogPath` exists, idempotent-guard on `` `"${entityTypeModulePrefix}.${entity.kebabName}"` `` already present (compute `entityTypeModulePrefix` inline as `module.name.toLowerCase()` — the wirer receives a `NamingContext`, not the generator's precomputed template variable, so derive it the same way Task 1/2 do), then splice a new `registry.Register(...)` line after the last existing one (mirror `wireWebhookEvents`' `lastIndexOf("registry.Register(")` + insert-after-that-line's-semicolon approach exactly — same registry method name, same file, directly reusable search string). If `catalogPath` does **not** exist, create it from scratch (single-entry version of Task 2's template, inlined as a string exactly like `wireWebhookEvents`' from-scratch branch does for `WebhookEventCatalog.cs`) — **then** call the third function below to patch DI, since a from-scratch catalog also means DI was never wired for it.

**`wireEntityExistenceCheckerEntry(checkerPath, module, entity)`** — models the same two-branch shape. Existing-file branch: idempotent-guard on the case label string already present, splice a new `switch` arm before the `_ => false,` default line, **and** add a new constructor parameter for the entity's repository (this is the one place this wirer is harder than its webhook model — `wireWebhookEvents` never needs to touch a constructor). Locate the primary-constructor parameter list (`public sealed class {Module}EntityExistenceChecker(\n    I...Repository ...,\n    ...\n) : IEntityExistenceChecker`) via regex bounded by the class name and the `) : IEntityExistenceChecker` marker, and insert `,\n    I{Entity}Repository {entity.camelNamePlural}` before the closing paren — guard this insert on the same idempotent check (a repository param already present for this entity type means the whole function already returned early). If `checkerPath` does not exist, create it from scratch (Task 2's single-entity template, inlined) — no DI patch needed here since `wireEntityTypeCatalogEntry`'s from-scratch branch already triggers the DI patch once per module.

**`wireEntityTypeRegistryDI(appDiPath, module)`** — models `wireWebhookRegistry` (lines 233-247) almost exactly: idempotent-guard on `content.includes("IEntityTypeCatalog")`, then insert the two registration lines (`services.AddSingleton<IEntityTypeCatalog, {module.name}EntityTypeCatalog>();` / `services.AddScoped<IEntityExistenceChecker, {module.name}EntityExistenceChecker>();`) before `return services;` (same insertion point `wireDI`/`wireApplicationMappingRule` already use for this exact file), and ensure `using Core.Application.Abstractions;` is present (same `if (!content.includes(...)) content = using + content` guard `wireDI` uses at lines 79-82).

In `feature-generator.ts`, add step **7** to the numbered Auto-Wiring sequence, after step 6 (menu wiring, lines 294-312) — guarded on `withCustomFields` alone (no `existsSync` pre-check the way step 5's webhook block checks for `appDiPath`/`infraDiPath` first, since these wirers must handle the file-does-not-exist case themselves, unlike the webhook wirers which assume the DI files always exist by the time a feature is added):
```ts
// 7. Wire entity-type catalog + existence checker entry (when custom fields enabled)
if (withCustomFields) {
      try {
            const catalogPath = join(appDir, `${moduleNaming.name}EntityTypeCatalog.cs`);
            wireEntityTypeCatalogEntry(catalogPath, moduleNaming, entityNaming);
            log.modified(`${moduleNaming.name}EntityTypeCatalog.cs (registered ${entityNaming.name})`);
            result.filesModified.push(catalogPath);
      } catch (e) {
            log.warn(`Could not wire entity-type catalog: ${(e as Error).message}`);
      }
      try {
            const checkerPath = join(appDir, "Services", `${moduleNaming.name}EntityExistenceChecker.cs`);
            wireEntityExistenceCheckerEntry(checkerPath, moduleNaming, entityNaming);
            log.modified(`${moduleNaming.name}EntityExistenceChecker.cs (added ${entityNaming.name} case)`);
            result.filesModified.push(checkerPath);
      } catch (e) {
            log.warn(`Could not wire entity existence checker: ${(e as Error).message}`);
      }
}
```
Add the three new function names to the existing import from `./feature-wirers.js` at line 9.

**Global Constraints reminder for this task specifically:** every splice must be re-run-safe (run `new-feature` twice for the same entity; second run must be a no-op on these two files, matching how `wireDbContext`/`wireDI` already behave for their own targets). Verify this explicitly, not just by code inspection — run the actual command twice against a scratch module and diff.

**Exit gate:** on a scratch module with an existing `{Module}EntityTypeCatalog.cs`/`{Module}EntityExistenceChecker.cs` (e.g., the one Task 2's exit gate produced), running `new-feature` for a second entity appends correctly (both files gain one key/case/ctor-param, existing entries untouched, file still compiles — check by eye, full build is Task 9). On a scratch module with **no** existing catalog (simulate a pre-Phase-6 module by deleting those two files and reverting `Application/DependencyInjection.cs`'s registration block from a Task-2-generated module, or by using a module generated with `--no-custom-fields` from Task 1), running `new-feature` **without** `--no-custom-fields` creates both files from scratch and patches DI. Re-running the identical `new-feature` command a second time produces zero additional changes to either file.

---

## Task 4 — Frontend: `entityTypeKey` in generated `CrudConfig`

**Objective:** A module/feature generated with default flags emits a frontend list-view whose `CrudConfig` includes `entityTypeKey: "{prefix}.{entity}"` — matching the hand-written pattern on all 14 live screens (confirmed: `PartyPersonListView.tsx:33-37`) — with zero manual follow-up step.

**Files:**
1. `scripe-cli/src/generators/frontend/module-generator.ts` (confirmed: `generateFrontendModule`, lines 24-68 — signature takes zero options today)
2. `scripe-cli/src/generators/frontend/feature-generator.ts` (confirmed: `generateFrontendFeature`, lines 42-86 — signature takes zero options today)
3. `scripe-cli/src/commands/new-module.ts` (confirmed: calls `generateFrontendModule(moduleName, config, options.dryRun, options.workspace)` at line 141)
4. `scripe-cli/src/commands/new-feature.ts` (confirmed: calls `generateFrontendFeature(moduleName, entityName, properties, config, opts.dryRun)` at lines 106-112)
5. `scripe-cli/templates/frontend/module/EntityListView.tsx.hbs` (confirmed: `resource:` line at 21-24)
6. `scripe-cli/templates/frontend/feature/FeatureListView.tsx.hbs` (confirmed: `resource:` line at 21-24)

**Design decision (signature collision, flagged by investigation, resolved here):** `generateFrontendModule` already has a 4th positional parameter, `workspaceName?: string`, occupying the slot the backend generators use for their options object. Rather than disturb every existing call site's positional argument order, add the options object as a **5th** parameter: `generateFrontendModule(moduleName, config, dryRun, workspaceName, moduleOptions: FrontendModuleOptions = {})`. `generateFrontendFeature` has no such collision — append `featureOptions: FrontendFeatureOptions = {}` as its 6th parameter, mirroring the backend feature generator's pattern exactly.

**Exact changes:**

`frontend/module-generator.ts`: add
```ts
export interface FrontendModuleOptions {
      /** Whether to set entityTypeKey on the generated CrudConfig (default: true) */
      withCustomFields?: boolean;
}
```
Change the signature to accept the 5th param (default `{}`), compute `const withCustomFields = moduleOptions.withCustomFields !== false;`, and add `withCustomFields` plus `entityTypeKey: `${entityNaming already lowercased? no — build it the same way as the backend: \`${moduleNaming.name.toLowerCase()}.${entityNaming.kebabName}\`}`` to the `context` object (lines 64-68) — only when `withCustomFields` is true; when false, omit the key from context entirely (template checks `{{#if entityTypeKey}}`, see below) rather than pass an empty string.

`frontend/feature-generator.ts`: same shape — `FrontendFeatureOptions { withCustomFields?: boolean }` as 6th param, same derivation, same conditional `entityTypeKey` in `context`.

`commands/new-module.ts` line 141: change to `generateFrontendModule(moduleName, config, options.dryRun, options.workspace, { withCustomFields })` (using the `withCustomFields` already derived in Task 1 for the backend call).

`commands/new-feature.ts` lines 106-112: change to pass `{ withCustomFields }` as the new 6th argument.

`EntityListView.tsx.hbs` and `FeatureListView.tsx.hbs`, both at their confirmed `resource:` line: add immediately after it —
```hbs
    resource: "{{entity.kebabNamePlural}}",
{{#if entityTypeKey}}
    entityTypeKey: "{{entityTypeKey}}",
{{/if}}
```
(Passing the fully-formed key as one context string — computed in the generator, per above — rather than reconstructing `{{entityTypeModulePrefix}}.{{entity.kebabName}}` inline in the template; the frontend templates have no access to the backend generator's `entityTypeModulePrefix` variable since the two generators run independently and build separate context objects, so recomputing `moduleNaming.name.toLowerCase()` directly in the frontend generator's own context-building code — not importing anything from the backend generator — is the correct, decoupled way to keep the two sides' keys byte-identical.)

**Exit gate:** a module generated with default flags produces a list-view file whose `CrudConfig` includes `entityTypeKey` matching exactly what the same command's backend generation registered in the entity-type catalog (Task 2). A module generated with `--no-custom-fields` produces a list-view with no `entityTypeKey` line at all (not an empty string — confirmed this is how the 6 unwired OrganizationCore screens already behave structurally, i.e. omission is the established "not integrated" signal, not `entityTypeKey: ""`).

---

## Task 5 — Studio engine: `noCustomFields` request/CLI-arg plumbing

**Objective:** Both `POST /modules/create` and `POST /modules/:name/add-feature` accept `noCustomFields` in the request body and forward `--no-custom-fields` to the CLI subprocess when true — mirroring `noCache`/`noCleanerBgService` exactly.

**Files:**
1. `scripe-studio/engine/src/controllers/modules.controller.ts` (confirmed: create handler destructure at lines 131-134, arg-push at 139-147; add-feature handler destructure at lines 177-180, arg-push at 184-189)
2. `scripe-studio/ui/src/lib/engine/modules-client.ts` (confirmed: `createModule` inline option type at lines 7-12, `addFeature` inline option type at lines 19-23)

**Exact changes:**

`modules.controller.ts` create handler: add `noCustomFields` to the destructure at line 132 (alongside `noCache, noCleanerBgService`), add `if (noCustomFields) args.push("--no-custom-fields");` immediately after line 147 (`if (noCleanerBgService) args.push("--no-cleaner-bg-service");`).

Add-feature handler: same — add `noCustomFields` to the destructure at line 178, add the matching `args.push` line after line 189.

`modules-client.ts`: add `noCustomFields?: boolean;` to both inline option types (after `noCleanerBgService?: boolean;` in each, lines ~9 and ~22). No changes needed to `engine-client.ts` or `engine/index.ts` — confirmed both re-export `modulesClient` as a facade/barrel with no per-field awareness.

**Exit gate:** `curl`/Postman-equivalent (or a quick Node one-liner) `POST` to `/modules/create` with `{"name": "ScratchTest", "noCustomFields": true, "dryRun": true}` shows `--no-custom-fields` in the engine's logged/returned CLI invocation; omitting the field (or `false`) shows it absent. Confirm both handlers, not just create.

---

## Task 6 — Studio UI: Create Module page toggle

**Objective:** A "No Custom Fields" pill toggle on the Create Module dialog, structurally identical to the existing "No Cache Boilerplate"/"No Cleanup Job" toggles (confirmed: `ui/src/app/modules/page.tsx`).

**Files:** `scripe-studio/ui/src/app/modules/page.tsx` — five confirmed insertion points, all modeled on the `noCache` state's exact five occurrences:
1. State (line 26-27 today): add `const [noCustomFields, setNoCustomFields] = useState(false);`
2. Reset #1, inside `handleCreate` post-submit (lines 78-79 today): add `setNoCustomFields(false);`
3. Reset #2, inside the dialog's `X` close handler (lines 152-153 today): add `setNoCustomFields(false);`
4. JSX pill toggle (lines 376-401 today, "No Cache Boilerplate"/"No Cleanup Job" block): add a third pill in the same `flex flex-wrap` row (line 362), same conditional gate (`createOption !== "frontend"` — **reconsider this gate**: custom-fields catalog registration is backend-only work like cache/cleanup, so gating out the toggle when generating frontend-only is correct and consistent, not an oversight to fix), same `cn(...)` active/inactive class pattern, an available lucide icon distinct from `Zap`/`Trash2` (e.g. `Tag` or `ListPlus` — pick one already imported elsewhere in this file if possible, else add the import), label text "No Custom Fields".
5. Payload (lines 61-62 today, inside `engineApi.createModule(...)`): add `noCustomFields: noCustomFields || undefined,`.
6. Summary string (line 408 today): add `${noCustomFields ? ", no custom fields" : ""}` following the exact `${noCache ? ...}${noCleanerBgService ? ...}` chain pattern.

**Exit gate:** load the Studio UI (`scripe-studio`'s own dev server — see Task 9 for how this is actually driven), open Create Module, confirm the new toggle renders in the Advanced Options row, toggling it changes the summary text, and (via network tab or engine log) confirm the payload carries `noCustomFields: true` only when checked.

---

## Task 7 — Studio UI: Add Feature page toggle

**Objective:** Same capability on the Add Feature page — **no existing negative-toggle precedent exists on this page** (confirmed by direct investigation: zero matches for `noCache|noCleanerBgService|backendOnly|frontendOnly|dryRun` in `ui/src/app/modules/[name]/page.tsx`). The only toggle precedent here is the positive `featureWithWebhooks` checkbox (lines 34, 158, 272-283, 151-153, confirmed). Mirror that one instead, since it's the only pattern this specific file has.

**Files:** `scripe-studio/ui/src/app/modules/[name]/page.tsx`

**Exact changes:**
1. State (near line 34, alongside `featureWithWebhooks`): `const [featureNoCustomFields, setFeatureNoCustomFields] = useState(false);`
2. Reset (line 158 today, the only reset point on this page — confirmed there's no second/dialog-close reset here the way the Create Module page has): add `setFeatureNoCustomFields(false);` alongside `setFeatureWithWebhooks(false);`.
3. JSX (lines 272-283 today): add a second plain `<input type="checkbox">` block in the same `flex items-center gap-2 py-1` style immediately after the existing webhooks checkbox, `id="feature-no-custom-fields"`, label "Skip Custom Fields Registration" (phrase it as the opt-out it is, not a mirror of the webhook checkbox's opt-in phrasing).
4. Payload (line 151-153 today): add `noCustomFields: featureNoCustomFields || undefined,` alongside `withWebhooks: featureWithWebhooks || undefined,`.

Do not invent a summary-string line for this page — confirmed none exists here for any option (not even the webhooks checkbox has one); adding one for just this toggle would be new, unrequested scope inconsistent with this page's own established pattern.

**Exit gate:** same manual check as Task 6, on the Add Feature page against an existing scratch module.

---

## Task 8 — Template test coverage (two-branch convention, real instance)

**Objective:** `scripe-cli/tests/templates.tenant-and-gating.test.ts` gains real assertions for the `withCustomFields` conditional — both the two new templates and `ApplicationDI.cs.hbs`'s registration block. Per the investigation finding: the *existing* `withWebhooks` two-branch loop in this file (lines 99-117) never actually asserts webhook-specific output, only an unrelated `IRequireFeature` gate that happens to share the same override object — so this task is establishing a genuine new instance of "render both branches, assert the flag-specific output differs correctly," not extending real existing webhooks coverage.

**Files:** `scripe-cli/tests/templates.tenant-and-gating.test.ts` (confirmed: `render()` helper at lines 22-32, fixture `moduleNaming = createNamingContext("Widget")` / `entityNaming = createNamingContext("WidgetItem")` at lines 19-20)

**Exact changes:** add `withCustomFields: true` and `entityTypeModulePrefix: "widget"` to the default context object in `render()` (line 28's sibling — since every other describe block in this file renders through the same shared default, adding `withCustomFields: true` here must not break any existing assertion; confirm none of the existing describe blocks assert on the *absence* of entity-type-catalog text before relying on this default).

Add a new `describe` block:
```ts
describe("EntityTypeCatalog.cs.hbs / EntityExistenceChecker.cs.hbs — withCustomFields gate", () => {
  it("registers the entity type when withCustomFields is true", () => {
    const catalog = render("EntityTypeCatalog.cs.hbs", { withCustomFields: true });
    expect(catalog).toContain('registry.Register("widget.widget-item", "Widget", "WidgetItem", "WidgetItem", "widget-items");');
    const checker = render("EntityExistenceChecker.cs.hbs", { withCustomFields: true });
    expect(checker).toContain('"widget.widget-item" => await widgetItems.GetByIdAsync(entityId, ct) is not null,');
  });
});

describe("ApplicationDI.cs.hbs — withCustomFields gate", () => {
  it("registers IEntityTypeCatalog/IEntityExistenceChecker when withCustomFields is true", () => {
    const di = render("ApplicationDI.cs.hbs", { withCustomFields: true, withNoEntity: false });
    expect(di).toContain("services.AddSingleton<IEntityTypeCatalog, WidgetEntityTypeCatalog>();");
    expect(di).toContain("services.AddScoped<IEntityExistenceChecker, WidgetEntityExistenceChecker>();");
  });
  it("omits the registration entirely when withCustomFields is false", () => {
    const di = render("ApplicationDI.cs.hbs", { withCustomFields: false, withNoEntity: false });
    expect(di).not.toContain("IEntityTypeCatalog");
    expect(di).not.toContain("IEntityExistenceChecker");
  });
  it("omits the registration when withNoEntity is true even if withCustomFields is true", () => {
    const di = render("ApplicationDI.cs.hbs", { withCustomFields: true, withNoEntity: true });
    expect(di).not.toContain("IEntityTypeCatalog");
  });
});
```
(`EntityTypeCatalog.cs.hbs`/`EntityExistenceChecker.cs.hbs` render calls above pass `entity` implicitly via the shared default context — confirm `entityTypeModulePrefix: "widget"` from the updated default is present; do not hardcode it a second time in the override unless a test specifically needs a different module name.)

**Exit gate:** `scripe test frontend` or the CLI package's own test command (confirm the correct `scripe` subcommand for `SCRIPE-Dev-Tools` — it may not be `scripe test frontend`; check `scripe.config.json`/this submodule's `package.json` scripts before assuming) runs this file and all new assertions pass, with no regression in the existing describe blocks in the same file.

---

## Task 9 — End-to-end verification (real generation, scratch location, cleaned up)

**Objective:** The design doc's actual exit gate: *"a module generated with defaults has working custom fields end to end, with no manual step; a module generated with `--no-custom-fields` has none and still builds."* This requires really running the CLI, not just reading template output.

**Approach:** Run `scripe new-module` (via whatever wrapper `SCRIPE-Dev-Tools` exposes — confirm the exact invocation, this may be `npm run scripe -- new-module ...` from inside `scripe-cli/`, or a linked global `scripe` binary; do not assume) against a throwaway module name unlikely to collide (e.g. `Zzztest6Scratch`) with **default flags**, confirm:
- `ZZZTest6ScratchEntityTypeCatalog.cs` and `...EntityExistenceChecker.cs` exist under the right `Application`/`Application/Services` paths.
- `Application/DependencyInjection.cs` contains both registration lines.
- Frontend `EntityListView` (if not `--backend-only`) contains `entityTypeKey`.
- `scripe build backend` (real build, not dry-run) succeeds with the new module included.

Then run `scripe new-feature Zzztest6Scratch SecondEntity -p "Name:string"` against the same module (no `--no-custom-fields`), confirm the catalog/checker files each gained a second key/case/ctor-param and the module still builds.

Then repeat the first step with `--no-custom-fields` on a second throwaway module name, confirm no catalog/checker files were created, `Application/DependencyInjection.cs` has no `IEntityTypeCatalog` reference, and the module still builds clean.

**Cleanup (required, not optional):** every file this task creates in `SCRIPE-Backend`/`SCRIPE-Frontend` is scratch output for verification only — delete all of it (`git status` in both repos must return to clean) and confirm neither repo's git history gained a commit for the scratch modules. This task must leave both product repos exactly as it found them; only `SCRIPE-Dev-Tools` (the generator/template code from Tasks 1-8) should have real, committed changes.

**Exit gate:** the design doc's own words, verified live: defaults → working custom fields end to end, no manual step. `--no-custom-fields` → none, still builds. Both scratch modules fully removed afterward, both product repos' git status clean.

---

## Self-review notes (before dispatch)

- **Task ordering is a dependency chain, not independent**: Task 2 must land before Task 3 (Task 3's "module predates custom fields" branch is easiest to test against a Task-2-generated module, though it must also work standalone). Task 1 must land before both. Task 4 is independent of Tasks 2-3 (frontend, separate files) but depends on Task 1's `withCustomFields` derivation existing in the backend commands only insofar as Task 4 mirrors the same pattern — it does not actually import anything from Tasks 1-3, so it could run in parallel with Task 2/3 if the skill's "never dispatch multiple implementation subagents in parallel" rule didn't already force strict sequencing anyway. Tasks 5-7 (studio) depend on nothing from Tasks 1-4 except the final flag name (`--no-custom-fields`) being stable — sequence them last regardless, simplest to reason about. Task 8 depends on Tasks 1-2 (needs the real templates to test). Task 9 depends on everything.
- **Known residual gap, intentionally out of scope**: per the design doc's own "Out of scope" section, this plan does not build a form-layout designer, does not handle non-`GenericCrudView` frontend surfaces, and does not add bulk import/export or audit history to generated code — consistent with Phases 1-5.
- **Known residual gap, in scope but worth flagging to the human before execution**: the `DisplayNameAr` placeholder (Global Constraints) means every module generated by this feature ships with an English string sitting in an `Ar` field until a developer manually fixes it. This is a real, permanent limitation of automated generation for arbitrary entity names — not a bug Task 2/3 can close, and not something later Phase 5-style "fix the translation" work can help with either, since the generator has no way to know the right words. Flagging this explicitly rather than letting the `// TODO` comment silently carry the whole burden of disclosure.
- **No conflicts found** between tasks or against Global Constraints on this pre-dispatch scan (per the subagent-driven-development skill's required check before Task 1 begins).
