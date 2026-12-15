# UAT Capture Matrix & Pre-PR Convergence Checklist

## 1. Required Browser Screenshot Matrix (UI-Facing Slices)

Save files into `SCRIPE_UAT/EXECUTION_REPORTS/<TICKET>/screenshots/` with zero-padded names:

| Sequence | Filename Pattern | Viewport & Theme | What Must Be Visible |
|---|---|---|---|
| `01` | `01-navigation-and-workspace-en-dark.png` | Desktop (`1440x900`), EN (LTR), Dark | Sidebar/workspace menu showing newly seeded module route |
| `02` | `02-list-seeded-data-en-light.png` | Desktop (`1440x900`), EN (LTR), Light | Populated `TanStackCrudTable` / view proving dev seeder data & Nexus contrast |
| `03` | `03-create-edit-validation-en.png` | Desktop (`1440x900`), EN (LTR) | Dialog/form showing `@core/ui/*` controls and validation feedback |
| `04` | `04-hard-refresh-persisted-state.png` | Desktop (`1440x900`), EN (LTR) | Created/mutated record still visible after full page reload |
| `05` | `05-arabic-rtl-layout.png` | Desktop (`1440x900`), AR (RTL) | Full Arabic translation parity + mirrored RTL alignment (0 inline English leaks) |
| `06` | `06-mobile-responsive.png` | Mobile (`390x844`) | Zero horizontal overflow, readable actions and cards |
| `07` | `07-rbac-denied-or-empty-state.png` | Desktop (`1440x900`) | Clean `denied` / `confirmed-empty` / `403` handling for unauthorized user |

---

## 2. Pre-PR Core Convergence Quick Gate

Run before assembling final UAT report:
```powershell
scripe build backend
scripe build frontend
scripe arch-check
scripe validate-locales
scripe db diff --all-providers
scripe check --quick
```
