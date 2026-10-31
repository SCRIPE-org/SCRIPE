# SCRIPE Architecture Rules & Arch-Check Catalog

Deterministic architecture constraints validated by `scripe arch-check`.

---

## 1. Backend Architecture Rules (Validated by `scripe arch-check --target backend`)

| Rule ID | Name | Constraint Enforced |
|---|---|---|
| `ARCH-BE-001` | 3-Project Module Boundary | Module must strictly contain `.Domain`, `.Application`, `.Infrastructure`. |
| `ARCH-BE-002` | Domain Independence | Domain project must not reference Application, Infrastructure, EF Core, or Web libraries. |
| `ARCH-BE-003` | Application Boundaries | Application project may only reference Domain and framework CQRS interfaces (`AstraFlow`). |
| `ARCH-BE-004` | No Cross-Module FKs | No EF navigation properties pointing to entities outside the module's domain. |
| `ARCH-BE-005` | Result Pattern Enforcement | Command and Query handlers must return `Result<T>` or `Result`. No business exceptions. |
| `ARCH-BE-006` | Schema Isolation | All entity mappings in `DbContext` must specify an isolated schema (`builder.ToTable(..., "schema")`). |
| `ARCH-BE-007` | Auditable Entity Base | All persisted entities must inherit from `AuditableEntity`. |

---

## 2. Frontend Architecture Rules (Validated by `scripe arch-check --target frontend`)

| Rule ID | Name | Constraint Enforced |
|---|---|---|
| `ARCH-FE-001` | Sub-Module Directory Isolation | No root `src/` or `locales/` inside `src/modules/{module}/`. All code in sub-modules. |
| `ARCH-FE-002` | SOLID Data Flow | Views and ViewModels must never import `IApiService`, `getModuleApiService`, or DTO models. |
| `ARCH-FE-003` | Mandatory `@core/ui/*` | Feature views must not use native HTML form elements (`<input>`, `<button>`, `<select>`). |
| `ARCH-FE-004` | Nexus Token Invariant | No hardcoded dark colors (`bg-[#0c101a]`, `border-slate-*`). Surfaces must use `--nx-*` tokens. |
| `ARCH-FE-005` | Ink on Lime Contrast | Elements with Signal Lime background (`--nx-accent-fill`) must use `text-nx-on-fill`, never `text-white`. |
| `ARCH-FE-006` | Flat Matte Cards | Resting cards must not have box shadows (`shadow-sm`, `shadow-md`) or pseudo-gradient borders. |
