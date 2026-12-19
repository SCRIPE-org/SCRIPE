# Cross-Repository PR Stack & Submodule Coordination

## Standard Multi-Repo Merge Order

When a feature or architectural hardening initiative spans multiple SCRIPE repositories, document and respect this canonical merge order inside every PR's **Cross-Repository PR Stack & Merge Order** table:

| Order | Repository | Rationale |
|---|---|---|
| **0 (Pre-Merge Blocker)** | Any `fix/repair-*` lockfile/CPM/CI unblock PR (e.g., `BE #234`, `FE #214`) | Restores green merge-preview CI for all downstream PRs |
| **1** | `SCRIPE-Dev-Tools` | CLI generators, `arch-check` scanners, and governance rules relied upon by code PRs |
| **2** | `SCRIPE-Backend` | Authoritative API contracts, DTOs, permissions, migrations, and security policies |
| **3** | `SCRIPE-Frontend` | React 19 and TanStack Router MVVM views, hooks, `@core/*` primitives consuming Backend contracts |
| **3 (Parallel)** | `SCRIPE-Coach-App` | Flutter mobile client consuming Backend contracts |
| **4** | `SCRIPE-Docs-Portal` | Synced API docs, technical guides, and `/archify` SSOT boards |
| **5 (Final)** | `SCRIPE` (Parent Meta-Repo) | Umbrella PR bumping submodule SHAs + root `.agents/` governance |

## Sibling Overlap Verification Command

Before writing the **Zero Scope Creep / Sibling Compatibility Guarantee**, inspect open PRs in the same repo so you can declare exact overlap truth:

```powershell
# List open PRs and their modified files in the target repo
gh pr list --repo SCRIPE-org/<Repo> --state open --json number,title,headRefName
gh pr view <num> --repo SCRIPE-org/<Repo> --json files --jq ".files[].path"
```

If an overlap exists, call it out explicitly in both **Zero Scope Creep** (as a disclosed conflict/rebase note) and **Human / Founder Review Checklist** (specifying merge order A → B).
