# `/build` Slash Command — SCRIPE Build Runner

Execute targeted or comprehensive builds across SCRIPE monorepo components.

## Target Options
- `backend`: Build .NET 10 backend solution.
- `frontend`: Build Vite + TanStack Router frontend application.
- `mobile`: Build Flutter Coach App.
- `cli`: Validate Node.js dev-tools.
- `all`: Build all monorepo projects.

## Execution Steps

1. Parse the target argument (default to `all` or the current working context):
   - **Backend:**
     ```powershell
     dotnet build SCRIPE-Backend.slnx --configuration Release
     ```
   - **Frontend:**
     ```powershell
     pnpm --dir SCRIPE-Frontend build
     ```
   - **Mobile (Coach App):**
     ```powershell
     Push-Location SCRIPE-Coach-App; flutter build apk --debug; Pop-Location
     ```
   - **Unified Dev-Tools:**
     ```powershell
     node SCRIPE-Dev-Tools/scripe.js build frontend
     node SCRIPE-Dev-Tools/scripe.js build backend
     ```

2. Check compilation exit codes. If any compilation errors occur:
   - Identify the failing file path and line number.
   - Do not continue to downstream steps.
   - Propose or apply the fix and re-run compilation.

3. Report build status, elapsed time, and artifact output summary.
