# Claude Code Operating Adapter for SCRIPE (CLAUDE.md)

> Native adapter for Claude Code in the SCRIPE repository. Subordinate to `AGENTS.md` and repository constitution.

---

## 1. Operating Context & Start Order

Before modifying code:
1. Review `AGENTS.md` for platform architecture invariants. Follow [Dependency upgrades](AGENTS.md#dependency-upgrades) for the latest compatible stable releases, tested pins and coordinated AstraFlow package and CLI upgrades. Never downgrade automatically.
2. Review active sprint scope and milestone targets in `reports/CURRENT_SPRINT.md`.
3. Check relevant modular rules in `.agents/rules/` and workflows in `.agents/workflows/`.
4. Inspect repository status with `git status`.
5. Execute targeted commands using native slash commands in `.claude/commands/`.

---

## 2. Essential Build & Verification Commands

```powershell
# Backend (.NET 10)
dotnet build SCRIPE-Backend.slnx
dotnet test SCRIPE-Backend.slnx

# Frontend (Vite + TanStack Router)
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend test
pnpm --dir SCRIPE-Frontend lint

# Unified CLI Runner
scripe build frontend
scripe build backend
scripe test --all

# Mobile (Flutter)
flutter test SCRIPE-Coach-App
flutter analyze SCRIPE-Coach-App
```

---

## 3. Critical "Never Do" Rules (Inviolable Guardrails)

- **NEVER** throw exceptions for business logic flow or validation errors (always return `Result<T>` or `Result`).
- **NEVER** collapse module schemas into a shared `dbo`/`public` schema in Single-DB mode (every module strictly enforces its own isolated schema).
- **NEVER** create cross-module physical foreign keys in EF Core (use `Guid` logical IDs only; cross-boundary queries use `Contracts`, updates use Outbox events).
- **NEVER** import `IApiService`, `getModuleApiService`, or DTO models into presentation code (Views/ViewModels).
- **NEVER** use native HTML form controls (`<input>`, `<button>`, `<select>`, `<textarea>`) — use shared `@core/ui/*` primitives.
- **NEVER** wrap lightweight derived values in manual `useMemo` or pass nested/optional-chained property paths (`[field?.id]`) into hook dependency arrays (preserves React Compiler optimization).
- **NEVER** hardcode secrets, API keys, JWT secrets, passwords, or connection strings in code or configuration.
- **NEVER** bypass multi-tenant isolation (`TenantId` query filters). Tenant context is an absolute boundary.

---

## 4. Code Style & Architectural Conventions

### Backend (.NET 10 / C#)
- Clean Architecture: 3 projects per module (`.Domain`, `.Application`, `.Infrastructure`).
- CQRS via AstraFlow; handlers return `Result<T>`; cross-module sync via domain events and Outbox pattern.
- Persistence: Dual-Mode Enterprise Persistence (Single-DB multi-schema vs Multi-DB multi-database) across SQL Server, Oracle, PostgreSQL.
- Every module `DbContext` declares its `ModuleName` and `Schema`, owning its dedicated `outbox_messages` and `inbox_messages` tables.
- Dates: Always store and compute timestamps in UTC (`DateTime.UtcNow`). All entities inherit `AuditableEntity`.

### Frontend (Vite + TanStack Router / TypeScript)
- Sub-Module Isolation: Code lives in `src/modules/{module}/{sub-module}/`. No root-level `src/` or `locales/` inside modules.
- Strict SOLID Data Flow: `View → ViewModel (hook) → Repository → Service → IApiService → HTTP`.
- Localization: Sub-modules own their `locales/`. Primary sub-module absorbs shared keys. Eagerly wired via `module-registry.ts`.
- Naming: PascalCase for components and classes, camelCase for variables, methods, and hooks.

---

## 5. Native Slash Commands

Claude Code commands are located in `.claude/commands/`:

| Command | File | Description |
|---|---|---|
| `/build` | [.claude/commands/build.md](.claude/commands/build.md) | Build backend, frontend, dev-tools, or coach app with target flags. |
| `/test` | [.claude/commands/test.md](.claude/commands/test.md) | Run unit, integration, or full-suite tests with filters. |
| `/verify` | [.claude/commands/verify.md](.claude/commands/verify.md) | Run pre-commit verification pipeline (lint, types, build, test). |
| `/migrate` | [.claude/commands/migrate.md](.claude/commands/migrate.md) | Generate and apply EF Core migrations across SQL Server, Oracle, and PG. |
| `/handoff` | [.claude/commands/handoff.md](.claude/commands/handoff.md) | Generate standardized agent handoff report and status summary. |

---

## 6. Active Sprint & Milestone Reference

For current milestone goals, Wave 2A–2E tasks, and the 8 governing blueprints, see [reports/CURRENT_SPRINT.md](reports/CURRENT_SPRINT.md).
