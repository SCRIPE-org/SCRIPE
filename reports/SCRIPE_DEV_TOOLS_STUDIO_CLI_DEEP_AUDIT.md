# SCRIPE SCRIPE Dev Tools & Studio Deep Architectural Audit & Gap Analysis

**Date:** 2026-10-19  
**Target Subsystems:**
1. `SCRIPE-Dev-Tools/scripe-cli` (Commander CLI, Scaffolding, Generators, Parsers, Wirers)
2. `SCRIPE-Dev-Tools/scripe-studio/ui` (Next.js 15 App Router Frontend, 20 Studio Routes)
3. `SCRIPE-Dev-Tools/scripe-studio/engine` (Express Engine, Command Executor, Sanitizers, Controllers)

---

## Executive Summary

A comprehensive, line-by-line investigation was performed on the SCRIPE Dev Tools (Studio and CLI). The audit examined all 20 Studio UI pages, all CLI commands, templates, engine controllers, input sanitization routines, and auto-wirers.

The investigation confirmed severe design gaps, multiple critical bugs blocking feature generation, anemic entity generation violating Domain-Driven Design (DDD), non-functioning enum generation, hardcoded icons, broken foreign key configurations, un-wired generators, and weak text-only inputs across Studio and CLI.

---

## 1. "Add Module" & Workspace Creation Deep Dive

### 1.1 The Missing Initial Entity Attributes Issue
- **Studio UI (`scripe-studio/ui/src/app/modules/page.tsx` L20–72, L171–254):**
  - The "Create New Module" modal provides inputs for:
    - `newModuleName` (Text input)
    - `createOption` (Full, Backend, Frontend buttons)
    - `withNoEntity` (Checkbox toggle)
    - `withWebhooks` (Checkbox toggle)
    - `entityName` (Text input for custom initial entity name)
  - **There is ZERO ability to specify attributes or properties for this initial entity.**
- **Backend Module Template (`scripe-cli/templates/backend/module/Entity.cs.hbs` L1–22):**
  ```csharp
  public class {{entity.name}} : AuditableEntity<Guid>, ITenantAwareEntity
  {
      [Required]
      [MaxLength(200)]
      public string Name { get; set; } = null!;

      [MaxLength(500)]
      public string? Description { get; set; }

      public Guid? TenantId { get; set; }
  }
  ```
  - The entity properties are hardcoded to `Name`, `Description`, and `TenantId`. There is no loop over properties. If a user creates a module with entity `Invoice` or `CustomerOrder`, it is created with `Name` and `Description`.
- **CLI Command (`scripe-cli/src/commands/new-module.ts` L40–100):**
  - The interactive Inquirer wizard only prompts for `workspaceType`, `contextScope`, `featureFlag`, and `colorHue`. It never prompts for an initial entity or properties.
  - There is no `-p` / `--properties` flag on `scripe new-module`.

### 1.2 The Menu Item & Workspace Hardcoded Icons Issue
- **Template Hardcoding (`scripe-cli/templates/backend/module/MenuProvider.cs.hbs`):**
  - **Line 29:** `Icon: "LayoutGrid"` (hardcoded for Workspace definition)
  - **Line 59:** `Icon: "LayoutGrid"` (hardcoded for Menu Group)
  - **Line 66:** `Icon: "List"` (hardcoded for initial entity menu item)
- **Feature Wirer Hardcoding (`scripe-cli/src/generators/backend/feature-wirers.ts` L652):**
  - `Route: "/${entity.kebabNamePlural}", Icon: "List", SortOrder: 5,`
  - Every single feature added to a module is hardcoded with `Icon: "List"`.
- **Studio UI Absence:**
  - Neither `src/app/modules/page.tsx` nor `src/app/modules/[name]/page.tsx` has an icon selector. There is no Lucide icon browser, no searchable combobox, and no preview of menu item appearance.

### 1.3 Weak Tenancy & Workspace Text-Only Controls
- In `scripe-studio/ui/src/app/modules/page.tsx` L298–362:
  - `featureFlag`: Raw text input (`ModuleName.Access`) with no suggestions or catalog.
  - `colorHue`: Raw text input (0–360) with no color wheel, hue slider, or swatch preview.
  - `homeRoute`: Raw text input with no auto-suggestion based on kebab-case entity.
  - `platformHomeRoute`: Raw text input with no scope verification.
  - `requiredPermission`: Raw text input with no permission hierarchy picker (`{Module}.{Entity}.{Action}`).

---

## 2. "Add Feature" & Attributes / Property Definition Gaps

### 2.1 The `<textarea>` Disaster in Studio
- In `scripe-studio/ui/src/app/modules/[name]/page.tsx` (L265–274) and `scripe-studio/ui/src/app/generators/page.tsx` (L59, L284):
  ```tsx
  <textarea value={featureProps} onChange={e => setFeatureProps(e.target.value)}
    placeholder={"Title:string:required:max(200),Amount:decimal:required:min(0),\nStatus:enum(Draft|Sent|Paid):required:default(Draft)"}
    rows={3}
    className="w-full px-3 py-2 rounded-lg bg-[rgb(var(--surface-base))] border border-[rgb(var(--border-subtle))] font-mono resize-none" />
  ```
  - Developers are forced to hand-type string strings without syntax highlighting, validation, or autocompletion.
  - No type dropdown (`string`, `int`, `decimal`, `bool`, `datetime`, `guid`, `enum`, `FK`).
  - No validation builder (required toggle, min/max, minLength/maxLength, regex pattern, email, url, default values).
  - No Foreign Key target entity selector.
  - No enum value list manager.
  - No preview of generated C# entity, EF Core config, DTOs, or TypeScript models.

### 2.2 The Critical Engine Sanitizer Blocker Bug
- **File:** `scripe-studio/engine/src/utils/sanitize.ts` L6, L12–23:
  ```ts
  const SHELL_METACHAR = /[;&|`$(){}!><\n\r\\]/;

  export function sanitizeArg(arg: string, label = "argument"): string {
    if (SHELL_METACHAR.test(arg)) {
      throw new Error(`Invalid characters in ${label}: "${arg}"`);
    }
    return arg.trim();
  }
  ```
- **File:** `scripe-studio/engine/src/controllers/modules.controller.ts` L184:
  ```ts
  const safeProps = sanitizeArg(String(properties), "properties");
  ```
- **Consequence:**
  - The suggested placeholder in the UI is:  
    `Title:string:required:max(200),Amount:decimal:required:min(0),Status:enum(Draft|Sent|Paid)`
  - This string contains `(`, `)`, and `|`.
  - Every single one of these triggers `SHELL_METACHAR`.
  - **Whenever a user tries to enter validations (`max(200)`) or enums (`Draft|Sent|Paid`) or multi-line text (`\n`) from Studio, the engine immediately throws HTTP 400 Bad Request!**
  - Studio cannot generate any feature with validations or enums!

### 2.3 CLI Non-Interactive Restriction
- **File:** `scripe-cli/src/registrars/scaffolding.ts` L63:
  `.requiredOption("-p, --properties <props>", 'Property definitions')`
- If a user runs `scripe new-feature Products Invoice`, Commander crashes with:  
  `error: required option '-p, --properties <props>' not specified`.
- There is no interactive step-by-step property prompt.

---

## 3. Domain-Driven Design (DDD) Entity Deficiencies

### 3.1 Anemic Data Class vs Encapsulated DDD Aggregate
- **File:** `scripe-cli/templates/backend/feature/FeatureEntity.cs.hbs` L8–16:
  ```csharp
  public class {{entity.name}} : AuditableEntity<Guid>
  {
  {{#each properties}}
      public {{csharpType}} {{name}} { get; set; }{{#if (eq csharpType "string")}} = null!;{{/if}}
      {{#if isForeignKey}}
      public virtual {{fkEntity}} {{fkEntity}}Navigation { get; set; } = null!;
      {{/if}}
  {{/each}}
  }
  ```
  - **Violations of DDD Principles:**
    1. **Public setters:** Allows external mutation from anywhere without business invariant checks.
    2. **No private parameterless constructor:** Entity cannot enforce controlled creation for EF Core.
    3. **No parameterized factory method (`Create(...)`):** Creation invariants cannot be enforced.
    4. **No domain behavior methods:** State transitions (`UpdateDetails(...)`, `ChangeStatus(...)`, `Archive()`) are absent.
    5. **Direct property mutation in handlers:**
       - `FeatureCreateHandler.cs.hbs` L36–41: `var entity = new Entity { Title = request.Title };`
       - `FeatureUpdateHandler.cs.hbs` L50–52: `entity.Title = request.Title;`
       - Handlers act as transaction scripts rather than domain orchestrators.

### 3.2 Missing `AggregateRoot<Guid>` & Domain Events
- In `SCRIPE-Backend/src/Core/Core.Domain/Primitives/AggregateRoot.cs` L19–29:
  ```csharp
  public abstract class AggregateRoot<TId> : AuditableEntity<TId>, IHasDomainEvents
  {
      private readonly List<IDomainEvent> _domainEvents = [];
      public IReadOnlyCollection<IDomainEvent> DomainEvents => _domainEvents.AsReadOnly();
      protected void AddDomainEvent(IDomainEvent domainEvent) => _domainEvents.Add(domainEvent);
      public void ClearDomainEvents() => _domainEvents.Clear();
  }
  ```
  - The platform already provides `AggregateRoot<TId>` and transactional outbox event dispatching.
  - However, the generator generates `AuditableEntity<Guid>`, not `AggregateRoot<Guid>`.
  - No domain event classes (`EntityCreatedEvent`, `EntityUpdatedEvent`, `EntityDeletedEvent`) are scaffolded.
  - Domain events are never raised inside the entity.

### 3.3 Hidden Inherited Properties
- Platform entities inherit two fundamental base classes:
  1. `Entity<TId>`: `Id`, `IsDeleted`, `IsActive`, `DeletedAt`, `DeletedBy`, `Notes`
  2. `AuditableEntity<TId>`: `CreatedAt`, `CreatedBy`, `ModifiedAt`, `ModifiedBy`
- Neither Studio nor CLI indicates what properties are already inherited. Users repeatedly define `Id`, `CreatedAt`, `Notes`, or `IsActive`, resulting in compiler naming collisions and duplicate columns.

### 3.4 Missing Value Objects Support
- No option to generate Value Objects (e.g., `Money` with amount and currency, `Address`, `DateRange`).

### 3.5 Frontend Entity Weakness
- **File:** `scripe-cli/templates/frontend/feature/FeatureEntity.ts.hbs`:
  - Contains basic getters for raw properties.
  - Missing `copyWith(updates: Partial<Data>): Entity` required by `frontend-architecture.md`.
  - Missing computed getters (e.g. `displayName`, `statusColor`).

---

## 4. Enum Generation Failures ("why the enum not works")

### 4.1 The Missing File Bug in `feature-generator.ts`
- **File:** `scripe-cli/src/generators/backend/feature-generator.ts` L65:
  `const enumCsharpType = p.isEnum ? `${entityNaming.name}${p.name}` : p.csharpType;`
- **Consequence:**
  - If entity is `Invoice` and property is `Status:enum(Draft|Sent|Paid)`, the C# type is computed as `InvoiceStatus`.
  - `FeatureEntity.cs.hbs`, `FeatureCommands.cs.hbs`, `FeatureUpdateRequest.cs.hbs`, and `FeatureCreateRequest.cs.hbs` all use `InvoiceStatus`.
  - **However, `feature-generator.ts` has ZERO code creating `Domain/Enums/InvoiceStatus.cs`!**
  - When the user runs `dotnet build`, the backend immediately fails compilation:  
    `CS0246: The type or namespace name 'InvoiceStatus' could not be found`.
  - **This is the exact reason why enums do not work.**

### 4.2 Broken Foreign Key Configuration in `FeatureEntityConfig.cs.hbs`
- **File:** `scripe-cli/templates/backend/feature/FeatureEntityConfig.cs.hbs` L14–23:
  ```hbs
  {{#if isRequired}}
  builder.Property(e => e.{{name}})
      .IsRequired(){{#each constraints}}{{#if (eq type "max")}}
      .HasMaxLength({{value}}){{/if}}{{/each}};
  {{else if isForeignKey}}
  builder.HasOne(e => e.{{fkEntity}}Navigation)
      .WithMany()
      .HasForeignKey(e => e.{{name}})
      .OnDelete(DeleteBehavior.Restrict);
  {{else}}
  ```
- **Consequence:**
  - If a foreign key is required (e.g., `ClientId:FK:Client:required`), `isRequired` evaluates to `true`.
  - The `{{#if isRequired}}` branch executes and generates `builder.Property(e => e.ClientId).IsRequired()`.
  - The `{{else if isForeignKey}}` branch is **SKIPPED ENTIRELY**!
  - Foreign key navigation and constraint are never generated if the FK is required!

### 4.3 Missing Decimal Precision Configuration
- The rules in `domain-modeling-and-performance.md` state:
  `// ALWAYS configure Precision for decimal properties: builder.Property(x => x.Amount).HasPrecision(18, 2);`
- `FeatureEntityConfig.cs.hbs` ignores decimal precision, causing EF Core warnings and database truncation errors.

### 4.4 Disconnected `new-enum` CLI Command
- `scripe new-enum` creates a standalone file `Domain/Enums/${enumName}.cs` from a comma-separated string, but:
  - It does not register the enum in any entity or DTO.
  - It does not generate a frontend TypeScript enum or Zod schema in the corresponding frontend sub-module.

---

## 5. Weak Generators & Pipeline Injection Failures

### 5.1 `new-middleware` Pipeline Injection
- **File:** `scripe-cli/src/commands/codegen.ts` L236–252:
  ```ts
  const pipelinePath = join(config.paths.backend.hostDir, "Extensions", "MiddlewarePipeline.cs");
  if (existsSync(pipelinePath)) {
    let pipelineContent = readFileSync(pipelinePath, "utf-8");
    const mapControllersLine = "        app.MapControllers();";
    if (pipelineContent.includes(mapControllersLine)) {
      pipelineContent = pipelineContent.replace(
        mapControllersLine,
        `        app.Use${name}();\r\n${mapControllersLine}`
      );
      writeFileSync(pipelinePath, pipelineContent, "utf-8");
    }
  }
  ```
- **Flaws Identified:**
  1. **Brittle String Match:** Relies on exact 8-space indentation `"        app.MapControllers();"`. Any variation in indentation, comments, or line endings fails to match.
  2. **Wrong Pipeline Position:** In ASP.NET Core, middleware order is critical. `MiddlewarePipeline.cs` has 29 documented ordered slots. Adding middleware right before `app.MapControllers()` means it runs *after* Authentication, Authorization, CSRF, and Rate Limiting—which is dangerous for logging, headers, or exception middleware.
  3. **Silent Failure in Studio UI:** In `scripe-studio/ui/src/app/generators/page.tsx`, the checkbox sends `{ wire: true }`. If the CLI emits a warning (`print.warn`), the Studio UI only displays a generic success notification ("Generation started!"). The user assumes it was injected, but the pipeline file was untouched.

### 5.2 Extended Generators Missing DI Auto-Wiring
In `scripe-cli/src/commands/codegen-extended.ts`:
- **`new-job` (L564–566):**
  Prints:
  ```
  print.warn(`Register BOTH lines in ${module}.Infrastructure/DependencyInjection.cs:`);
  print.warn(`  services.AddScoped<${name}Job>();`);
  print.warn(`  services.AddScoped<IAutoRegisteredJob>(sp => sp.GetRequiredService<${name}Job>());`);
  ```
  Does NOT wire DI! Per `backend-architecture.md`, without line 2 the job is never discovered by any provider.
- **`new-repository` (L215–217):**
  Prints: `Register in ${module}.Infrastructure/DependencyInjection.cs: services.AddScoped<I${entity}Repository...>` — does NOT wire DI!
- **`new-service` (L270):**
  Prints: `Register in DI: services.AddScoped<I${name}Service, ${name}Service>();` — does NOT wire DI!
- **`new-seeder` (L324):**
  Prints: `Wire into DatabaseSeeder.cs: await new ${name}Seeder(context, logger).SeedAsync();` — does NOT wire seeder!
- **`new-mapper` (L139–144):**
  Generates methods that literally throw `new NotImplementedException("Complete ${entity}Response mapping...")`!
- **`new-controller` (L438–482):**
  Generates controllers where the handler calls are commented out and endpoints return empty `return Ok();`!

---

## 6. Comprehensive Review of Every Studio Page

| # | Route | Current State & Capabilities | Identified Gaps & Bad UX | Needed Work / Recommendations |
|---|---|---|---|---|
| 1 | `/` (Dashboard) | Health gauge, service status cards, recent activities, quick commands, mini terminal. | Quick actions do not link to feature creation; no module search or jump-to; metrics are static if health endpoint is down. | Add quick feature launcher modal; add global search for modules & features; display real-time event bus & job scheduler heartbeat. |
| 2 | `/modules` | Grid of modules, backend/frontend tags, stats, Create Module modal. | Create Module has no entity attributes builder; raw text inputs for tenancy; no icon picker. | Implement step-by-step module creation wizard; Lucide icon selector; visual color picker; initial entity attribute list builder. |
| 3 | `/modules/[name]` | Tabs for entities, linked frontend submodules, actions, Add Feature modal. | Add Feature has raw `<textarea>`; crashes on `max(200)` / `enum(...)` due to engine sanitizer; no live code preview. | Interactive field builder table (Name, Type, Nullable, Required, Constraints, Default); chip editor for enums; FK entity picker; live C# & TS preview. |
| 4 | `/generators` | 18 generator cards + sidebar form. | All generators use raw text inputs; metacharacter sanitizer bug crashes properties; DTO, mapper, seeder generators create un-wired or incomplete stubs. | Replace raw text inputs with specialized visual builders: Cron scheduler builder, spec query filter builder, validator rule builder; auto-wire all generated code into DI. |
| 5 | `/architecture` | Circular score ring, module cards with critical/warning counts, export buttons. | Displays violations as a flat list; lacks an interactive graphical dependency graph of modules and schemas. | Add interactive Cytoscape/React Flow dependency graph; one-click "Auto-Fix" action for fixable clean architecture violations. |
| 6 | `/database` | Multi-DB module switcher, add migration form, seeders, reset DB, backup/restore. | Migration name is plain text with no diff preview; no SQL preview before running `update-database`; no multi-DB schema drift checker. | Add pending migration diff viewer; generate multi-provider SQL preview tab; add schema drift comparison between SQL Server, Oracle, and PostgreSQL. |
| 7 | `/devserver` | Cards for backend (:5001) and frontend (:3000), start/stop/restart/build buttons. | If process hangs, status indicator remains stale; no CPU/memory metrics; no port conflict detector. | Add real-time resource monitor (RAM/CPU); add port conflict resolver; add instant restart button on compilation errors. |
| 8 | `/docker` | Compose profiles, service filter, up/down/logs/destroy volume actions. | Service filter is a comma-separated text input; no interactive container inspection or volume browser. | Multi-select checkboxes for services; real-time container log terminal with search; container restart and resource usage table. |
| 9 | `/documentation` | Docs sync, coverage checker, markdown exporter. | Cannot view or edit markdown docs inline; documentation sync lacks preview of changed files. | Embedded Monaco markdown editor; live side-by-side docs preview; docs drift detector against backend endpoints. |
| 10 | `/environment` | Environment variables table, .env file selector, validate button. | Secret values can be accidentally exposed; no 256-bit secret generator integrated into UI. | Mask sensitive keys (`***`); one-click "Generate 256-bit Key" button for JWT & AES; validate missing keys against `.env.example`. |
| 11 | `/explorer` | File tree and project structure viewer. | Read-only; cannot preview code syntax with highlighting; lacks jump-to-definition. | Add Monaco code preview with syntax highlighting and quick navigation to generated CQRS files. |
| 12 | `/localization` | Parity checker, validate + fix, sync all, 7-language docs. | Lacks inline translation editor; cannot view which specific keys are missing without checking raw terminal output. | Visual side-by-side EN↔AR translation grid; inline key editor; filter by missing or placeholder `[MISSING]` keys. |
| 13 | `/monitoring` | Health check probes, logs viewer, diagnostics report. | Logs are not structured; no log level filter (Error, Warning, Info); no live stream pause/resume. | Structured OpenTelemetry log viewer with filter by level, correlation ID, and module name. |
| 14 | `/packages` | Frontend (pnpm) and backend (NuGet) tabs, install input, outdated checker. | Plain text input for package names; no package search or version autocomplete from npm/NuGet registries. | Autocomplete search for npm and NuGet packages; version selection dropdown; one-click package updater with changelog links. |
| 15 | `/quality` | Architecture audit, lint, format, type-check, clean build gates. | Runs full checks without stage breakdown; no selective check per module. | Modular quality gate pipeline with progress steps; one-click "Fix All Lints & Formatting" button. |
| 16 | `/settings` | Shortcuts reference, theme switcher, preferences key/value, webhook test, rebrand. | Preferences key and value are raw text inputs with no dropdown of recognized settings. | Structured preferences form with toggles; visual webhook tester with payload generator and status response viewer. |
| 17 | `/terminal` | Real-time command execution console with WebSocket streaming. | Lacks tabbed terminals; cannot run arbitrary interactive CLI commands; no log export. | Multi-tab terminal; command history search; ANSI color formatting; one-click export to `.log` or `.txt`. |
| 18 | `/testing` | Test runner tabs, coverlet coverage report, module breakdown bars. | Tests run for all or broad groups; cannot run a single test class or feature test from the UI; no failed test stack trace viewer. | Granular test tree (Module → Feature → Command/Query); click-to-run individual tests; inline error and assertion failure viewer. |
| 19 | `/themes` | 20 master design directions, preview swatches, glyphs, ASCII logo preview. | Theme is selected for Studio/CLI, but interactive CLI prompts do not dynamically adopt the theme palette. | Bridge theme configuration directly into CLI interactive prompts and Studio UI color variables. |
| 20 | `/crypto` | Cryptographic operations, platform keyring table, zero-downtime rewrap engine. | Lacks tenant-level BYOK key management; rewrap batch size is hardcoded to 500. | Add tenant BYOK key derivation panel; configurable rewrap batch slider and migration progress tracker. |

---

## 7. Recommended Architecture Redesign & Specifications

### 7.1 Interactive Property Builder Component (Studio UI)
Replace the plain `<textarea>` in `modules/[name]/page.tsx` and `generators/page.tsx` with a rich `PropertyBuilder` component:
- **Columns:**
  1. **Name:** Identifier validation (`PascalCase`, auto-sanitized).
  2. **Type:** Select dropdown (`string`, `int`, `long`, `decimal`, `bool`, `datetime`, `guid`, `enum`, `FK`).
  3. **Modifiers:**
     - Toggle: `Required` (vs `Nullable`).
     - Toggle: `Array` (`List<T>` / `T[]`).
  4. **Type-Specific Configurations:**
     - If `string`: `Max Length`, `Min Length`, format preset (`Email`, `Url`, `Phone`, `Regex`).
     - If `decimal` / `int`: `Min`, `Max`, `Precision` (default `18,2` for decimal).
     - If `enum`: Chip/tag input for enum values (e.g. `Draft`, `Pending`, `Approved`, `Rejected`), with default selection.
     - If `FK`: Select target entity from all scanned entities across modules, with relationship cardinality.
  5. **Inherited Base Properties Banner:**
     Visual badge list showing:  
     *Inherited automatically:* `Id (Guid)`, `CreatedAt (UTC)`, `CreatedBy`, `ModifiedAt`, `ModifiedBy`, `IsDeleted`, `IsActive`, `DeletedAt`, `DeletedBy`, `Notes`.  
     Prevents users from duplicating base properties.
  6. **Live Code Preview Tabs:**
     Real-time preview of:
     - Domain Entity (`.cs`)
     - EF Core Configuration (`.cs`)
     - CQRS Commands & Queries (`.cs`)
     - Frontend TypeScript Entity & Zod Schema (`.ts`)

### 7.2 Full Lucide Icon Selector Component (Studio UI)
- Interactive searchable grid of all Lucide icons (1,400+ icons):
  - Categories: Navigation, Commerce, Finance, Files, Communication, Shapes, System.
  - Search input with fuzzy matching.
  - Hover preview and selected state.
  - Applied to: Workspace Icon, Menu Group Icon, Feature/Entity Menu Item Icon.

### 7.3 Rich DDD Entity Scaffolding Engine
- In `FeatureEntity.cs.hbs`:
  - **Encapsulated Properties:** `public string Title { get; private set; } = null!;`
  - **Private Parameterless Constructor:** `private {{entity.name}}() { }` (for EF Core).
  - **Parameterized Factory Method:**  
    `public static Result<{{entity.name}}> Create(...)` enforcing domain validation.
  - **Domain Behavior Methods:**  
    `public Result UpdateDetails(...)`  
    `public void ChangeStatus({{entity.name}}Status newStatus)`
  - **AggregateRoot Inheritance & Domain Events:**  
    Inherit `AggregateRoot<Guid>`, scaffold `{{entity.name}}CreatedEvent`, and call `AddDomainEvent(new {{entity.name}}CreatedEvent(Id, ...))`.
  - **Update Handlers:**  
    Call entity methods: `entity.UpdateDetails(request.Title, ...)` instead of directly mutating properties.

### 7.4 Fixing Enum Generation & Engine Sanitizer
1. **Engine Sanitizer Fix:**
   - In `scripe-studio/engine/src/utils/sanitize.ts`, update `SHELL_METACHAR` to allow parentheses and pipes when validating property definitions, or pass arguments via JSON payload / structured parameters rather than raw shell strings.
2. **Backend Enum Generator:**
   - In `scripe-cli/src/generators/backend/feature-generator.ts`, add generation of `Domain/Enums/${entityNaming.name}${p.name}.cs` whenever `p.isEnum` is true.
3. **Frontend Enum Generator:**
   - Generate TypeScript `export enum` or union types and Zod `z.enum([...])` in the frontend sub-module.
4. **EF Core Configuration:**
   - Fix `FeatureEntityConfig.cs.hbs` so `isForeignKey` logic is not inside the `else` of `isRequired`.
   - Add `.HasPrecision(18, 2)` for decimal properties.
   - Add `.HasConversion<string>()` for enums.

### 7.5 CLI Interactive Prompts Upgrade
- Add `@clack/prompts` or rich Inquirer wizard to `scripe new-feature` when `-p` is omitted:
  - Prompt: "Add a property? [Yes / Done]"
  - Step through: Property name → Type → Required? → Constraints → Enum values/FK entity.
  - Dynamically style the prompt using the active CLI theme from `theme.ts`.

---

## 8. Remaining Questions & Gaps

1. **Custom Value Objects:** While standard primitive types, enums, and foreign keys are well-defined, should the property builder support composite Value Objects (e.g., `Money`, `Address`, `DateRange`) as reusable classes?
2. **Interactive CLI Library Selection:** Should the CLI interactive mode standardize on `@clack/prompts` (modern, aesthetic, minimal) or stick with `inquirer` (already in `package.json`) with custom theme formatting?
3. **AST-Based Pipeline Injection:** Should middleware and DI wiring move from regex/line matching to a C# Roslyn AST or TypeScript AST manipulator to guarantee 100% reliable code injection regardless of formatting?
4. **Next Steps for Next Investigator / Improvement Worker:**
   - Prioritize fixing the engine sanitizer metacharacter bug in `sanitize.ts` and the missing enum file generation in `feature-generator.ts`.
   - Design the UI mockups / prototype for the `PropertyBuilder` and `LucideIconPicker` components in Studio.
