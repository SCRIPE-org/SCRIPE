---
name: scripe-git-pr
description: Flagship SCRIPE Git branching, commit-as-you-go micro-slicing, and 12-part gold-standard Pull Request authoring skill modeled on FE #200, BE #221, BE #234, and BE #217. Use whenever creating branches, committing changes, pushing, opening or updating PRs, or coordinating cross-repo PR stacks.
metadata:
  version: "1.0.0"
  domain: "Delivery, Governance & Tracker Sync"
  author: "SCRIPE Engineering"
---

# SCRIPE Git Branching, Micro-Commits & Gold-Standard PR (`scripe-git-pr`)

> **BRANCH BY DOMAIN + ISSUE. COMMIT AS YOU GO IN COMPILING SLICES. WRITE PRS A HUMAN UNDERSTANDS IN ONE READ.**  
> Mandatory procedural skill for every branch, commit, push, and Pull Request across `SCRIPE`, `SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools`, `SCRIPE-Coach-App`, and `SCRIPE-Docs-Portal`.

---

## 1. Branch Naming Law

Never edit or commit directly on `main` or `development`. Before touching code, branch from `origin/development` using `<type>/<ISSUE-KEY>-<domain-slug>` (or `<type>/<domain-slug>` ONLY for un-ticketed hotfixes):

| Prefix | When to Use | Example |
|---|---|---|
| `feat/` | New domain feature or capability | `feat/SCRIPE-808-unified-query-state-contract` |
| `fix/` | Bug fix or runtime defect remediation | `fix/SCRIPE-807-navigation-and-runtime-blockers` |
| `security/` | Security hardening, RLS, PBAC, crypto | `security/SCRIPE-810-enterprise-multi-db-rls` |
| `refactor/` | Structural refactor preserving behavior | `refactor/SCRIPE-812-identity-token-service` |
| `perf/` | Query, caching, rendering, or bundle tuning | `perf/SCRIPE-809-auth-bootstrap-and-rolegraph-caching` |
| `docs/` | Docs portal, ADRs, Archify SSOT, runbooks | `docs/SCRIPE-815-rls-cutover-runbook` |
| `chore/` | Tooling, CI/CD, deps, or submodule sync | `chore/SCRIPE-842-cli-arch-check-rules` |

**Non-negotiable branch invariants:**
- **Cross-Repo Symmetry:** When an initiative spans multiple repos, use the **exact same branch name** in every touched repo.
- **Domain-First Naming:** Never embed `wave1`, `phase2`, `sprint3`, `task4`, or `milestone1` in branch names.
- **Un-ticketed Hotfixes:** Only omit `<ISSUE-KEY>` when fixing an emergency infra/build break with no Jira key (e.g., `fix/restore-csvhelper-package-parity`).

---

## 2. Commit-As-You-Go Micro-Slicing Law

**STRICTLY PROHIBITED:** Coding 30 files across multiple layers and trying to slice commits retroactively at the end of the session, or dumping everything into one monolithic commit.

1. **Immediate Slice Trigger:** As soon as one small, cohesive logical unit compiles with **0 errors** (and its unit/regression test passes), stage and commit it **immediately** before starting the next slice.
2. **Cohesive Layer Slicing Order:**
   - Core Domain / Contracts (`feat(domain): ...`)
   - Infrastructure / Runtime / Persistence (`feat(infra): ...` / `fix(caching): ...`)
   - Multi-DB Migrations (`feat(db): ...` — SqlServer + PostgreSql + Oracle grouped per bounded entity)
   - Application Handlers + Paired Tests (`feat(crm): ...` followed immediately by `test(crm): ...`)
   - Frontend Sub-Module Layer or Component + Paired Tests (`feat(query): ...` + `test(query): ...`)
   - CodeRabbit / Review Remediation (`fix(query): ...` + `test(query): ...` per review round)
   - Docs / Archify SSOT (`docs(archify): ...`)
   - Parent Monorepo Submodule Pointer Sync (`chore(submodules): ...` — ONLY after child branches are pushed)
3. **Conventional Commits (`pr-lint.yml`):** `<type>(<scope>): <imperative summary>` using only `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
4. **Hygiene:** Never stage `.env`, `appsettings.local.json`, `appsettings.Secrets.json`, `.tsbuildinfo`, or unrelated pre-existing dirty files (`git add <explicit-paths>` — never blind `git add -A`).

See [references/branch-and-micro-commit-law.md](references/branch-and-micro-commit-law.md).

---

## 3. PR Title Formula (`pr-lint.yml` Compliant)

```text
<type>(<scope>): <imperative outcome summary> (<ISSUE-KEY>[ / <DECISION-ID>])
```

- **Exemplars:**
  - `feat(query): implement unified 10-state query UI contract (SCRIPE-808 / UX-DEC-02)`
  - `perf(identity): optimize RoleGraph/policy caching, NAT-safe token refresh, and zero-grace enforcement (SCRIPE-809)`
  - `fix(deps): restore CsvHelper 33.1.0 parity with central package management`
  - `fix(backend): resolve SCRIPE-807 lead StageKey sync, recycle bin scope, HRMS HomeRoute, and audit snapshots`
- **Hard Rule:** `security/` is valid for **branches**, NEVER for **PR titles** (`amannn/action-semantic-pull-request` rejects `security(...)` — use `feat(security): ...` or `fix(authz): ...`).

---

## 4. The 12-Part Gold-Standard PR Blueprint

Every PR body MUST be self-contained so a reviewer or founder understands the problem, solution, blast radius, verification truth, and rollback in **one read**:

1. **Merge-First Prerequisite Banner** *(when an Order-0 unblock PR like `BE #234` or `FE #214` must merge first)*.
2. **Executive Takeaway ("Read This First")** — Jira key, Parent Epic, WP-ID, exact frozen/latest HEAD SHA, core architectural/security invariant, and review/CodeRabbit convergence summary.
3. **Zero Scope Creep / Sibling Compatibility Guarantee** — Exact changed-file count, `+N / -M` delta, `0` unintended edits, explicit overlap check against active sibling PRs.
4. **What Changed at a Glance (Before vs. After)** — **Mandatory 3-column table** (`Dimension | Before This PR | After This PR (<HEAD>)`).
5. **Mermaid Diagrams & Visual Charts (Mandatory by Default)** — Include **at least 1 Mermaid diagram** (`flowchart TD/LR`, `stateDiagram-v2`, `sequenceDiagram`, `erDiagram`, `classDiagram`) showing architecture, precedence, state transitions, or fix flow (even 1-line fixes like `BE #234` include a `flowchart LR`; multi-state contracts like `FE #200` include 2 diagrams: `flowchart TD` + `stateDiagram-v2`). Omit only with `--allow-no-mermaid` for trivial 1-word typo edits.
6. **Grouped Commit Walkthrough** — Chronological commit list (`<sha9> — <message>`) grouped by capability/review round.
7. **File Inventory + Cross-Repository PR Stack & Merge Order Tables** — Structured File Inventory table + Cross-Repo Stack table (`Order | Repository | PR | Role | Status`) across all touched repos (at least 2–4 Markdown tables total across the PR).
8. **Repo-Specific Change Type & Architectural Checklist** — Checked honestly to match the repo's `.github/PULL_REQUEST_TEMPLATE.md`.
9. **Local Verification Evidence at Exact Final HEAD SHA** — Exact commands, exit codes, test counts (`X passed, 0 failed, Y skipped`), `arch-check` score, plus an honest **Local Parity Coverage Disclosure** for anything not run locally.
10. **Remote CI, GitHub Actions, Security & CodeRabbit Status** — Exact check results; disclose external blocks (e.g., billing limits or upstream lockfile breaks) and exact CodeRabbit comment counts truthfully — **never** claim unresolved comments are fixed.
11. **Independent Peer Review Verdicts** — Reviewer role, HEAD SHA, verdict, and evidence summary (if reviewed).
12. **Rollback Plan + Human / Founder Review Checklist** — Exact `git revert <first>^..<head>` command, DB migration reversibility note, and actionable merge/pair checkboxes.

Select the matching template from `templates/`:
- [templates/pr-backend.md](templates/pr-backend.md)
- [templates/pr-frontend.md](templates/pr-frontend.md)
- [templates/pr-devtools.md](templates/pr-devtools.md)
- [templates/pr-umbrella.md](templates/pr-umbrella.md)

Deep rubric & cross-repo rules: [references/pr-12-part-anatomy.md](references/pr-12-part-anatomy.md) and [references/cross-repo-stack-and-submodules.md](references/cross-repo-stack-and-submodules.md).

---

## 5. Mandatory Deterministic Validation Before Push & PR

Always run both bundled validators before pushing or running `gh pr create` / `gh pr edit`:

```powershell
# 1. Validate branch name, PR title, and micro-commit slicing
python .agents/skills/scripe-git-pr/scripts/validate_branch_and_commits.py --base origin/development --pr-title "<PR_TITLE>"

# 2. Validate 12-part PR body markdown (enforces Mermaid chart, >=2 tables, exact HEAD SHA, CI/CodeRabbit disclosure, rollback)
python .agents/skills/scripe-git-pr/scripts/validate_pr_body.py --file "<path-to-pr-body.md>"
# (Only for pure 1-word typo/whitespace fixes: pass --allow-no-mermaid)
```

Then immediately chain:
1. **`scripe-issue-sync`** — Link PR + branch + commit to Jira/Linear and transition issue to **`Code Review`** / **`In Review`** (NEVER `Done`).
2. **`scripe-coderabbit-triage`** — Once CodeRabbit/CI finishes, triage every inline thread and CI check honestly.
