---
name: scripe-verification-loop
description: SCRIPE Ironclad 5-Stage Verification Gate and Quality Assurance
---

# SCRIPE Ironclad Verification Gate

> Automated quality gate protocol that must be executed and passed with 0 errors before any task or branch is marked complete.

---

## 1. The 5-Stage Verification Protocol

```
Stage 1: Backend Compilation (0 Errors, 0 Warnings-as-Errors)
Stage 2: Frontend Production Build (0 TypeScript/Lint/Build Errors)
Stage 3: Database & Migration Consistency (No drift across SQL Server, Oracle, PG)
Stage 4: Automated Test Execution (Unit & Integration Tests Passing)
Stage 5: Universal Monorepo Check (`scripe check`)
```

---

## 2. Command Execution Checklist

Execute these commands sequentially. If any stage fails, the agent must halt, diagnose the error, fix the root cause, and re-run from Stage 1:

### Stage 1: Backend Verification
```powershell
dotnet build SCRIPE-Backend.slnx -c Release
```
- **Pass Criteria:** `0 Error(s)`.
- **Check for:** Missing dependencies, broken Result pattern types, nullability warnings.

### Stage 2: Frontend Verification
```powershell
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend typecheck
pnpm --dir SCRIPE-Frontend lint
```
- **Pass Criteria:** Run `pnpm routes:generate` in `SCRIPE-Frontend` and verify `git check-ignore src/routeTree.gen.ts` matches. `pnpm typecheck` and `pnpm test` regenerate the tree. Vitest checks route parity. Vite regenerates it on dev and build. Verify `dist/` and `build-server/host.mjs` after building.
- **Check for:** Broken `@core/ui/*` imports, DTO leaks in presentation layer, missing sub-module barrel exports.

### Stage 3: Database Migration Status
```powershell
node SCRIPE-Dev-Tools/scripe.js db status --all
```
- **Pass Criteria:** All migrations applied and up to date for target module.

### Stage 4: Test Suite Execution
```powershell
# Backend Tests
dotnet test SCRIPE-Backend.slnx --no-build

# Frontend Tests
pnpm --dir SCRIPE-Frontend test
```
- **Pass Criteria:** 100% test pass rate with 0 regressions.

### Stage 5: Universal Repository Gate
```powershell
node SCRIPE-Dev-Tools/scripe.js check
```
- **Pass Criteria:** Lint, format, build, test, and locale parity checks all green.

---

## 3. Anti-Rationalization Guard

- **NEVER** claim a task is "done" without executing the relevant build or test commands.
- **NEVER** assume code compiles because "the syntax looks correct".
- Always inspect the actual terminal stdout and exit code.
