# `/verify` Slash Command — SCRIPE Pre-Commit Verification Pipeline

Execute the comprehensive pre-commit verification pipeline before committing or completing an agent task. Follows the sequence in `.agents/workflows/build-and-verify.md`.

## Execution Pipeline

### Phase 1: Code Linting & Static Analysis
```powershell
# Frontend linting
pnpm --dir SCRIPE-Frontend lint

# Mobile static analysis
flutter analyze SCRIPE-Coach-App
```

### Phase 2: Compilation & Type Checking
```powershell
# Backend compilation
dotnet build SCRIPE-Backend.slnx --configuration Release

# Frontend build & typecheck
pnpm --dir SCRIPE-Frontend build
pnpm --dir SCRIPE-Frontend typecheck
```

### Phase 3: Test Suite Execution
```powershell
# Backend test suite
dotnet test SCRIPE-Backend.slnx --no-build

# Frontend test suite
pnpm --dir SCRIPE-Frontend test
```

### Phase 4: Git Status & Diff Inspection
```powershell
git status
git diff --stat
```

## Acceptance Criteria
- Zero compiler warnings or errors across C# and TypeScript.
- Zero lint errors (`eslint`, `flutter analyze`).
- 100% passing tests with no regressions.
- No untracked temporary files, secrets, or broken dependencies in `git status`.
- All architecture invariants from `AGENTS.md` and `CLAUDE.md` maintained.
