# SCRIPE EGM Peanuts & Hay Module Mapping

| Repository / Layer | EGM Classification | Canonical `EGM.md` Location | Default `VerificationCommand` |
|---|---|---|---|
| **Backend Module Root** (`SCRIPE-Backend/src/Modules/<Mod>/`) | **Hay (Blueprint)** | `SCRIPE-Backend/src/Modules/<Mod>/EGM.md` | `dotnet test tests/Modules/<Mod>/<Mod>.Application.Tests/<Mod>.Application.Tests.csproj -c Release` |
| **Backend Domain / Application / Infrastructure** | **Peanut (Component)** | `.../<Mod>.{Domain,Application,Infrastructure}/EGM.md` | `scripe build backend && scripe arch-check --target backend` |
| **Frontend Module Root** (`SCRIPE-Frontend/src/modules/<mod>/`) | **Hay (Blueprint)** | `SCRIPE-Frontend/src/modules/<mod>/EGM.md` | `scripe build frontend && scripe arch-check --target frontend` |
| **Frontend Sub-Module / `@core/*` Package** | **Peanut (Component)** | `.../<sub-module>/EGM.md` or `src/core/query/EGM.md` | `pnpm --dir SCRIPE-Frontend vitest run <scoped-tests>` |
| **Dev-Tools CLI** (`SCRIPE-Dev-Tools/scripe-cli/`) | **Hay / Peanut** | `SCRIPE-Dev-Tools/scripe-cli/EGM.md` | `pnpm --dir SCRIPE-Dev-Tools/scripe-cli test` |
| **Coach App** (`SCRIPE-Coach-App/lib/`) | **Hay / Peanut** | `SCRIPE-Coach-App/lib/features/<feat>/EGM.md` | `scripe build mobile` |
