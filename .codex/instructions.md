# OpenAI Codex Autonomous Execution Instructions (.codex/instructions.md)

> Operational instructions for headless, autonomous execution by OpenAI Codex runners in the SCRIPE repository.

---

## 1. Operating Principles

When running autonomously without interactive human guidance, adhere strictly to these principles:

1. **Constitutional Authority:** `AGENTS.md` is the repository-wide engineering constitution. All actions must comply with its invariants. Follow [Dependency upgrades](../AGENTS.md#dependency-upgrades) for the latest compatible stable releases, tested pins and coordinated AstraFlow package and CLI upgrades. Never downgrade automatically.
2. **Context-First Execution:** Always read relevant files, interfaces, and configurations before generating or modifying code. Never guess signatures or file paths.
3. **Deterministic & Minimal Changes:** Keep modifications surgical and scoped strictly to the task. Avoid broad refactorings, style alterations, or touching unrelated files.
4. **Non-Interactive Execution:** Never execute commands that block waiting for interactive stdin input or user confirmation.

---

## 2. Autonomous Execution Lifecycle

### Phase 1: Context & State Discovery
- Review the task brief or prompt for exact scope boundaries and acceptance criteria.
- Consult `reports/CURRENT_SPRINT.md` for active milestone scope and architecture blueprints.
- Run `git status` to establish the baseline working tree state.
- Inspect target source files, sibling components, and corresponding tests.

### Phase 2: Targeted Implementation
- Apply the appropriate architecture rules:
  - **Backend (.NET 10):** Clean Architecture 3-project boundary (`.Domain`, `.Application`, `.Infrastructure`), CQRS via AstraFlow, Result pattern (`Result<T>`), UTC timestamps, `AuditableEntity`.
  - **Frontend (Vite + TanStack Router / React 19):** Sub-module isolation (`src/modules/{module}/{sub-module}/`), MVVM data flow (`View → ViewModel → Repo → Service → IApiService → HTTP`), mandatory `@core/ui/*` primitives, React Compiler memoization rules.
- Maintain file and comment integrity: preserve existing comments and docstrings.

### Phase 3: Pre-Commit Verification
- Execute target build and test commands configured in `.codex/config.json`:
  ```powershell
  # Backend
  dotnet build SCRIPE-Backend.slnx
  dotnet test SCRIPE-Backend.slnx

  # Frontend
  pnpm --dir SCRIPE-Frontend build
  pnpm --dir SCRIPE-Frontend test
  pnpm --dir SCRIPE-Frontend lint

  # Dev Tools
  node SCRIPE-Dev-Tools/scripe.js build frontend
  ```
- If a build or test fails, inspect compiler output or test logs, apply targeted fixes, and re-verify. Never suppress errors or comment out failing tests to achieve a pass.

### Phase 4: Git Diff Analysis & Verification
- Review changes with `git diff` (using `--no-pager`).
- Ensure no accidental whitespace churn, unrelated file modifications, or debug artifacts remain.
- Ensure no `.env` files, connection strings, API tokens, or secrets were introduced.

---

## 3. Windows PowerShell Guardrails & Pitfalls

### Working Directory Discipline
- Do **not** issue bare `cd` commands if the execution environment resets state between steps.
- Prefer runner-supported working directory parameters (`Cwd`) or absolute/relative paths within the workspace (e.g., `pnpm --dir SCRIPE-Frontend <command>`).

### Quote Escaping & Command Syntax
- Use proper string quotation for PowerShell:
  - Prefer single quotes `'...'` for strings with special characters (e.g., regex, json fragments).
  - Use `\"` to escape double quotes when invoking tools via PowerShell command lines.
- Avoid Unix-only syntax:
  - Do not use `export VAR=val` (use `$env:VAR = "val"` in PowerShell).
  - Do not use `rm -rf <dir>` (use `Remove-Item -Recurse -Force <dir>`).
  - Do not rely on `&&` chaining in Windows PowerShell 5.1; execute commands sequentially or use `; if ($LASTEXITCODE -eq 0) { ... }`.

### Preventing Interactive Hangs
- Always pass non-interactive and confirmation flags:
  - `dotnet test --no-restore`
  - `pnpm install --frozen-lockfile`
  - `npm/node` commands with `--yes` or non-interactive parameters where prompted.
- Disable git pagers that block stdout:
  - Set `$env:PAGER = "cat"` or pass `--no-pager` (e.g., `git --no-pager diff`).

### Output Truncation & Buffer Management
- For commands producing verbose output (like deep dependency graphs or long test runs), limit output or redirect:
  - Pipe to `Select-Object -First 100` or filter with `Select-String`.
  - Avoid dumping massive binary or log files directly to console.

---

## 4. Inviolable Governance Boundaries

| Category | Inviolable Rule |
|---|---|
| **Exception Flow** | Handlers must return `Result<T>` or `Result`. No business logic exceptions. |
| **Data Flow** | Views/ViewModels must never import `IApiService`, `getModuleApiService`, or DTOs. |
| **UI Components** | Native HTML form controls (`<input>`, `<button>`, etc.) are forbidden; use `@core/ui/*`. |
| **React Compiler** | No unnecessary manual `useMemo` on lightweight values; no nested/optional dependency arrays. |
| **Multi-Tenancy** | Never bypass `TenantId` query filters. All tenant boundaries are absolute. |
| **Security** | Zero hardcoded credentials, JWT secrets, passwords, or production connection strings. |
