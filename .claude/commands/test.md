# `/test` Slash Command — SCRIPE Test Runner

Execute focused, filtered, or full test suites across the SCRIPE monorepo.

## Target Options
- `backend [filter]`: Run .NET test suites with optional `--filter` expression.
- `frontend [pattern]`: Run Jest / Vitest test suites with optional test path pattern.
- `mobile`: Run Flutter unit and widget tests.
- `all`: Execute test suites across all projects.

## Execution Steps

1. Execute the specified test suite:
   - **Backend Tests:**
     ```powershell
     dotnet test SCRIPE-Backend.slnx --no-build --verbosity normal
     # With filter:
     # dotnet test SCRIPE-Backend.slnx --filter "FullyQualifiedName~Venue"
     ```
   - **Frontend Tests:**
     ```powershell
     pnpm --dir SCRIPE-Frontend test
     ```
   - **Mobile Tests:**
     ```powershell
     flutter test SCRIPE-Coach-App
     ```
   - **Unified CLI Runner:**
     ```powershell
     node SCRIPE-Dev-Tools/scripe.js test --all
     ```

2. Inspect test output for failures:
   - For failed assertions, isolate the failing test case, stack trace, and expected vs actual values.
   - Inspect recent changes in the tested module.
   - Fix regressions without bypassing test assertions.

3. Summarize test results: total passed, failed, skipped, and total execution duration.
