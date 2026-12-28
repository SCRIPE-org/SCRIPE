# OpenAI Codex Operating Adapter for SCRIPE (CODEX.md)

> Native adapter for OpenAI Codex runners and autonomous coding agents in the SCRIPE repository.
> Subordinate to `AGENTS.md` and repository constitution.

---

## 1. Operating Context & Start Order

OpenAI Codex operates as a headless, deterministic coding agent. Before modifying code:
1. Review `AGENTS.md` for platform architecture invariants and governance rules. Follow [Dependency upgrades](AGENTS.md#dependency-upgrades) for the latest compatible stable releases, tested pins and coordinated AstraFlow package and CLI upgrades. Never downgrade automatically.
2. Review active sprint scope and milestone targets in `reports/CURRENT_SPRINT.md`.
3. Read `.codex/instructions.md` for autonomous execution guidelines and Windows shell handling.
4. Check `.codex/config.json` for standard build and test targets.
5. Inspect repository state (`git status`, `git diff`) before executing changes.

---

## 2. Headless Execution & Determinism Protocol

- **Deterministic Execution:** Avoid speculative edits or unverified refactoring. Make targeted, minimal changes.
- **Non-Interactive Execution:** All commands must run non-interactively without prompting for user confirmation.
  - Pass non-interactive flags where applicable (`-y`, `--non-interactive`, `--no-restore`).
- **Verification Discipline:** Always verify before committing changes by executing the relevant build and test suite.
- **Diff Verification:** Check `git diff` after modifications to ensure no unintended edits or formatting churn.

---

## 3. Windows Shell & PowerShell Safety Rules

- **Working Directory Discipline:** Always execute commands from the appropriate directory or use explicit paths. Do NOT issue bare `cd` commands when the harness tracks `Cwd`.
- **PowerShell Quote Escaping:** Escape quotes properly in PowerShell (`\"` or single quotes for string literals). Avoid bash-specific syntax (`&&`, `export`, `rm -rf`). Use PowerShell equivalents (`Remove-Item -Recurse -Force`, `$env:VAR="val"`).
- **Output Overflow Protection:** Avoid commands that output unlimited streams. Use `--no-pager`, limit test output, or pipe to `Select-Object -First 50` when inspecting logs.
- **Process Management:** Never launch blocking background daemons without an asynchronous or detached runner flag.

---

## 4. Core Build & Verification Commands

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

## 5. Architectural & Security Invariants Summary

- **Result Pattern:** Always return `Result<T>` or `Result`. Never throw business exceptions for flow control.
- **3-Project Backend Boundary:** Clean Architecture (`.Domain`, `.Application`, `.Infrastructure`). CQRS via AstraFlow.
- **Strict Frontend Data Flow:** `View → ViewModel (hook) → Repository → Service → IApiService → HTTP`.
- **Mandatory Design System:** All UI must use `@core/ui/*` primitives. Native HTML controls (`<input>`, `<button>`, etc.) are prohibited.
- **React 19 & Compiler Optimization:** Avoid manual `useMemo` for lightweight derived values; never pass nested/optional property paths into dependency arrays.
- **UTC Timestamps:** All dates stored and computed in UTC (`DateTime.UtcNow`). Entities inherit `AuditableEntity`.
- **5-Layer Security & Tenant Isolation:** Strict `TenantId` query filters. Never bypass tenant context or commit credentials/secrets.

---

## 6. Pointers & Governance References

- **Constitutional Governance:** [AGENTS.md](AGENTS.md)
- **Codex Runner Config:** [.codex/config.json](.codex/config.json)
- **Codex Instructions:** [.codex/instructions.md](.codex/instructions.md)
- **Current Milestone & Scope:** [reports/CURRENT_SPRINT.md](reports/CURRENT_SPRINT.md)
