# SCRIPE Architecture Decision Records (ADR Ledger)

> Persistent immutable record of technical and architectural decisions for SCRIPE.

---

## ADR-001: 3-Project Module Boundary
- **Status:** ACCEPTED
- **Context:** Modular monolith architecture requires clear physical separation between Domain, Application, and Persistence logic.
- **Decision:** Every backend module must consist of `Scripe.Module.{Name}.Domain`, `Scripe.Module.{Name}.Application`, and `Scripe.Module.{Name}.Infrastructure`. Cross-module references are mediated strictly through events via Outbox or public application interfaces.

## ADR-002: Zero Business Exceptions (Result Pattern)
- **Status:** ACCEPTED
- **Context:** Exception-based flow control degrades performance and creates unpredictable stack traces.
- **Decision:** All CQRS command and query handlers return `Result<T>` or `Result`. Never throw business exceptions (`NotFoundException`, `ValidationException`) for expected logic branches.

## ADR-003: Sub-Module Structure & Zero Root Modules
- **Status:** ACCEPTED
- **Context:** Next.js frontend features were previously scattered, leading to namespace collisions and locale clutter.
- **Decision:** Every feature lives in `src/modules/{module}/{sub-module}/`. The module root contains only `di.ts`, `index.ts`, and sub-modules. No root-level `src/` or `locales/` directory is permitted in a module root.

## ADR-004: Centralized UI Primitives (@core/ui/*)
- **Status:** ACCEPTED
- **Context:** Inconsistent UI controls and form inputs reduce accessibility and visual polish.
- **Decision:** Native HTML form tags (`<input>`, `<button>`, `<select>`, `<textarea>`) are forbidden in application code. All presentation code must import from `@core/ui/*`.

## ADR-005: Multi-DB Engine Agnosticism
- **Status:** ACCEPTED
- **Context:** SCRIPE deployments must support SQL Server, Oracle, and PostgreSQL dynamically.
- **Decision:** EF Core migrations and queries must remain 100% dialect-agnostic. No raw SQL or vendor-specific column types.
